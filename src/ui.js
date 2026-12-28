const $=id=>document.getElementById(id);
export class GameUI {
  constructor(){this.phase=$('phase-label');this.timer=$('timer');this.roster=$('roster');this.toastNode=$('toast');this.toastText=$('toast-text');this.toastTimeout=0;this.roleReveal=$('role-reveal');this.end=$('round-end');}
  updateHUD(s){const t=Math.max(0,Math.ceil(s.time));this.phase.textContent=s.phase==='Active'?'ROUND LIVE':s.phase==='Assigning'?'ROLES SET':s.phase==='End'?'ROUND OVER':'INTERMISSION';this.timer.textContent=`${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;$('alive-count').textContent=s.alive;$('round-coins').textContent=s.coins;$('wallet').textContent=String(s.wallet).padStart(3,'0');$('health-value').textContent=s.health;$('health-fill').style.width=`${s.health}%`;const progress=s.phase==='Active'?Math.max(0,Math.min(100,Math.round((1-s.time/140)*100))):0;$('round-progress').textContent=`${progress}%`;$('objective-fill').style.width=`${progress}%`;$('player-count').textContent=s.phase==='Lobby'?'7 IN LOBBY':`${s.alive} ALIVE`;
    const act=$('action-btn'),cool=$('action-cooldown');if(s.cooldown>0){cool.style.opacity='.8';cool.style.transform=`rotate(${(s.cooldown/1.6)*300}deg)`;act.classList.add('disabled');}else{cool.style.opacity='0';act.classList.remove('disabled');}
    if(s.role==='Sheriff'){if(this.weaponAmmo!==undefined&&this.weaponAmmo!==s.ammo)$('ammo-count').textContent=`${s.ammo}/${s.maxAmmo}`;this.weaponAmmo=s.ammo;}
  }
  setRole(status,detail){$('role-status').textContent=status;$('status-detail').textContent=detail;}
  setObjective(title,copy){$('objective-title').textContent=title;$('objective-copy').textContent=copy;}
  updateWallet(n){$('wallet').textContent=String(n).padStart(3,'0');}
  updateWeapon(title,subtitle,ammo){$('weapon-label').textContent=title;$('weapon-sub').textContent=subtitle;$('ammo-count').textContent=ammo;this.weaponAmmo=ammo;}
  setPlayerCount(text){$('player-count').textContent=text;}
  toast(message){this.toastText.textContent=message;this.toastNode.classList.add('visible');clearTimeout(this.toastTimeout);this.toastTimeout=setTimeout(()=>this.toastNode.classList.remove('visible'),1900);}
  showRole(role){$('reveal-role').textContent=role.toUpperCase();$('reveal-sub').textContent=role==='Murderer'?'The manor is yours. Leave no witnesses.':role==='Sheriff'?'Keep your aim steady. Do not shoot an innocent.':'Keep moving. Stay alive.';this.roleReveal.classList.add('show');setTimeout(()=>this.roleReveal.classList.remove('show'),2300);}
  renderRoster(actors){this.roster.innerHTML=actors.filter(a=>a.alive).map(a=>`<div class="roster-row ${a===actors.find(p=>p.isPlayer)?'you':''}"><span class="avatar-dot">${a.name.slice(0,1)}</span><span>${a.name}${a.isPlayer?' · YOU':''}</span><span class="roster-state">${a===actors.find(p=>p.isPlayer)?'YOU':'IN'}</span></div>`).join('');}
  showEnd(won,reason,earned){$('end-kicker').textContent=won?'YOU SURVIVED':'ROUND COMPLETE';$('end-title').textContent=won?'The manor is quiet.':'The night belongs to the shadows.';$('end-copy').textContent=reason;$('end-coins').textContent=earned;this.end.classList.add('show');}
  hideEnd(){this.end.classList.remove('show');}
  setAction(role,gunNearby=false){const glyph=$('action-glyph'),label=$('action-label');if(role==='Murderer'){glyph.textContent='➶';label.textContent='THROW';}else if(role==='Sheriff'){glyph.textContent='⌖';label.textContent='SHOOT';}else if(gunNearby){glyph.textContent='↥';label.textContent='PICK UP';}else{glyph.textContent='⌁';label.textContent='INTERACT';}}
}
