// Framework-neutral authoritative round core. Keep role truth and hit resolution on the server;
// clients should send input intents, never role claims or hit results.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const randomIndex=n=>Math.floor(Math.random()*n);

export class RoundAuthority {
  constructor({bounds=16.5,knifeCooldown=1.6,shotCooldown=.52,wrongShotEndsRound=true}={}){
    this.bounds=bounds;this.knifeCooldown=knifeCooldown;this.shotCooldown=shotCooldown;this.wrongShotEndsRound=wrongShotEndsRound;
    this.players=new Map();this.phase='Lobby';this.round=0;this.gunDrop=null;this.lastAction=new Map();this.events=[];
  }
  join(id){if(this.players.has(id))return;this.players.set(id,{id,x:0,z:0,alive:true,role:null,ammo:6,coins:0,lastMoveAt:0});}
  leave(id){this.players.delete(id);}
  startRound(){const list=[...this.players.values()];if(list.length<3)throw new Error('At least three players are required.');this.round++;this.phase='Active';this.gunDrop=null;for(const p of list){p.alive=true;p.role='Innocent';p.ammo=6;}
    const murderer=list[randomIndex(list.length)];murderer.role='Murderer';const candidates=list.filter(p=>p!==murderer);candidates[randomIndex(candidates.length)].role='Sheriff';
    // Role assignment messages are privately routed by the websocket adapter.
    return list.map(p=>({playerId:p.id,privateRole:p.role}));
  }
  move(id,intent,now){const p=this.players.get(id);if(!p||!p.alive||this.phase!=='Active')return false;const dt=Math.min(.1,Math.max(0,(now-p.lastMoveAt)/1000));const maxTravel=(intent.sprint?5:3.35)*dt+.12;const x=clamp(Number(intent.x)||0,-this.bounds,this.bounds),z=clamp(Number(intent.z)||0,-this.bounds,this.bounds);if(distance(p,{x,z})>maxTravel)return false;p.x=x;p.z=z;p.lastMoveAt=now;return true;}
  slash(id,facing,now){const p=this.players.get(id);if(!p||p.role!=='Murderer'||!p.alive||this.phase!=='Active'||!this.cooldownReady(id,'slash',now,.7))return {ok:false};const fx=Number(facing.x)||0,fz=Number(facing.z)||1,len=Math.hypot(fx,fz)||1,ux=fx/len,uz=fz/len;let target=null,nearest=2.05;for(const other of this.players.values()){if(!other.alive||other.id===id||other.role==='Murderer')continue;const dx=other.x-p.x,dz=other.z-p.z,d=Math.hypot(dx,dz);if(d>0&&d<nearest&&(dx*ux+dz*uz)/d>.1){nearest=d;target=other;}}if(!target)return {ok:true,hit:null};this.eliminate(target.id,'slash');return {ok:true,hit:target.id};}
  throwKnife(id,aim,now){const p=this.players.get(id);if(!p||p.role!=='Murderer'||!p.alive||this.phase!=='Active'||!this.cooldownReady(id,'knife',now,this.knifeCooldown))return {ok:false};const angle=Math.atan2(Number(aim.x)||0,Number(aim.z)||1);const projectile={owner:id,x:p.x,z:p.z,vx:Math.sin(angle)*10,vz:Math.cos(angle)*10,remaining:14};return {ok:true,projectile};}
  resolveKnife(projectile,dt){if(this.phase!=='Active')return null;const old={x:projectile.x,z:projectile.z};projectile.x+=projectile.vx*dt;projectile.z+=projectile.vz*dt;projectile.remaining-=Math.hypot(projectile.x-old.x,projectile.z-old.z);let hit=null,best=Infinity;for(const p of this.players.values()){if(!p.alive||p.id===projectile.owner||p.role==='Murderer')continue;const along=(p.x-old.x)*projectile.vx+(p.z-old.z)*projectile.vz;const speed2=projectile.vx**2+projectile.vz**2;const t=clamp(along/speed2,0,dt);const near={x:old.x+projectile.vx*t,z:old.z+projectile.vz*t};const d=distance(p,near);if(d<.58&&d<best){best=d;hit=p;}}if(hit){this.eliminate(hit.id,'knife');return hit.id;}return null;}
  shoot(id,aim,now){const sheriff=this.players.get(id);if(!sheriff||sheriff.role!=='Sheriff'||!sheriff.alive||this.phase!=='Active'||sheriff.ammo<=0||!this.cooldownReady(id,'shot',now,this.shotCooldown))return {ok:false};sheriff.ammo--;const ax=Number(aim.x)||0,az=Number(aim.z)||1,len=Math.hypot(ax,az)||1,ux=ax/len,uz=az/len;let hit=null,closest=Infinity;for(const p of this.players.values()){if(!p.alive||p.id===id)continue;const dx=p.x-sheriff.x,dz=p.z-sheriff.z,along=dx*ux+dz*uz,side=Math.abs(dx*uz-dz*ux);if(along>0&&along<13&&side<.72&&along<closest){hit=p;closest=along;}}if(!hit)return {ok:true,hit:null,ammo:sheriff.ammo};if(hit.role==='Murderer'){this.eliminate(hit.id,'shot');return {ok:true,hit:hit.id,ammo:sheriff.ammo};}if(this.wrongShotEndsRound){this.eliminate(id,'wrong-shot');this.phase='End';}return {ok:true,hit:hit.id,penalty:'wrong-shot',ammo:sheriff.ammo};}
  eliminate(id,reason){const p=this.players.get(id);if(!p?.alive)return false;p.alive=false;if(p.role==='Sheriff'){this.gunDrop={x:p.x,z:p.z,ammo:p.ammo};p.role='Innocent';}if(p.role==='Murderer'){this.phase='End';}this.events.push({type:'eliminated',id,reason});return true;}
  pickupGun(id){const p=this.players.get(id);if(!p?.alive||p.role!=='Innocent'||!this.gunDrop||distance(p,this.gunDrop)>1.45)return false;p.role='Sheriff';p.ammo=this.gunDrop.ammo||6;this.gunDrop=null;return true;}
  cooldownReady(id,kind,now,duration){const key=`${id}:${kind}`,last=this.lastAction.get(key)||0;if(now-last<duration*1000)return false;this.lastAction.set(key,now);return true;}
}
