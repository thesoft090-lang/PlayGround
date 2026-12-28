import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

const COLORS = { player: 0xcbb58b, bot: 0x7d9684, burgundy: 0x72554c, navy: 0x566976, gold: 0xc9a65f };
const mat = (color, roughness = .82) => new THREE.MeshStandardMaterial({ color, roughness });

export class ManorWorld {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x182321);
    this.scene.fog = new THREE.Fog(0x182321, 17, 47);
    this.camera = new THREE.PerspectiveCamera(54, 1, .1, 100);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = false;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.actors = [];
    this.coins = [];
    this.props = [];
    this.yaw = 0;
    this.cameraDistance = 8.3;
    this.build();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }
  addBox(x,y,z,w,h,d,material, parent=this.scene, ry=0) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
    mesh.position.set(x,y,z); mesh.rotation.y=ry; mesh.castShadow=false; mesh.receiveShadow=false; parent.add(mesh); return mesh;
  }
  build() {
    this.scene.add(new THREE.HemisphereLight(0xb7c7b9, 0x2a211c, 1.45));
    const ambient = new THREE.AmbientLight(0xe4cba3, .46); this.scene.add(ambient);
    const key = new THREE.DirectionalLight(0xffdfae, 2.25); key.position.set(-5,12,7); this.scene.add(key);
    const cool = new THREE.DirectionalLight(0x83a59c, .8); cool.position.set(6,7,-9); this.scene.add(cool);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(38,32), mat(0x625746)); floor.rotation.x=-Math.PI/2; floor.position.y=-.12; this.scene.add(floor);
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(11,17), mat(0x583f3b)); carpet.rotation.x=-Math.PI/2; carpet.position.set(0,-.095,-1); this.scene.add(carpet);
    for (let x=-18;x<=18;x+=2) for (let z=-15;z<=15;z+=2) {
      this.addBox(x,-.045,z,1.96,.07,1.96,mat(((x+z)/2)%2===0?0x71624e:0x685a48));
    }
    const wall=mat(0x3e4942), trim=mat(0x77664c), dark=mat(0x252c29), wood=mat(0x524132), gold=mat(0xb3905d), upholstery=mat(0x675048), green=mat(0x33483d), stone=mat(0x696453);
    // Enclosed manor walls and warm architectural trim.
    this.addBox(0,2.1,-15.4,36,4.2,.7,wall); this.addBox(0,2.1,15.4,36,4.2,.7,wall);
    this.addBox(-18.1,2.1,0,.7,4.2,31,wall); this.addBox(18.1,2.1,0,.7,4.2,31,wall);
    for(let x=-16;x<=16;x+=4){this.addBox(x,.22,-15,3.8,.22,.14,trim);this.addBox(x,.22,15,3.8,.22,.14,trim);}
    this.addBox(0,4.18,-15.1,35.5,.18,.55,trim);this.addBox(0,4.18,15.1,35.5,.18,.55,trim);
    // Recessed wall panels.
    for(let x=-15;x<=15;x+=3.8){this.addBox(x,2.05,-15.02,2.8,2.45,.09,dark);this.addBox(x,2.05,-14.95,2.55,2.18,.08,wood);this.addBox(x,2.05,15.02,2.8,2.45,.09,dark);this.addBox(x,2.05,14.95,2.55,2.18,.08,wood);}
    // Tall library partitions leave generous routes between rooms.
    for (const [x,z,w,d] of [[-8,-4, .45,7],[8,3,.45,8],[-1,-10,8,.35],[4,9,7,.35]]) {
      this.addBox(x,1.35,z,w,2.7,d,wall); this.addBox(x,2.76,z,w+.08,.16,d+.08,trim);
    }
    // Door frames, open archways.
    for(const [x,z] of [[-8,0],[8,-2],[0,-10],[2,9]]){
      this.addBox(x,2,z,.2,3.5,.2,trim);this.addBox(x,3.68,z,2.4,.2,.3,trim);
    }
    // Central chandelier and floor lamps use emissive accents, no expensive point shadows.
    this.addBox(0,3.95,-1,.12,.65,.12,gold);
    const chandelier=new THREE.Mesh(new THREE.CylinderGeometry(.56,.38,.14,8),mat(0xc5a46e));chandelier.position.set(0,3.55,-1);this.scene.add(chandelier);
    for(let i=0;i<5;i++){const bulb=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color:0xffd69a}));bulb.position.set(Math.cos(i*1.25)*.43,3.4,-1+Math.sin(i*1.25)*.43);this.scene.add(bulb);}
    const lamp=(x,z)=>{this.addBox(x,.75,z,.18,1.5,.18,wood);this.addBox(x,1.55,z,.52,.45,.52,gold);const l=new THREE.PointLight(0xffc984,17,8,2);l.position.set(x,1.8,z);this.scene.add(l);};
    for(const [x,z] of [[-13,-11],[13,-11],[-13,11],[13,11],[-3,5],[11,1]])lamp(x,z);
    // Lounge seating, tables, bookcases and planters.
    const sofa=(x,z,ry=0)=>{this.addBox(x,.48,z,3.15,.72,.95,upholstery,this.scene,ry);this.addBox(x,.98,z-.36,3.15,.85,.25,upholstery,this.scene,ry);for(const s of [-1,1])this.addBox(x+s*1.43,.68,z,.28,.84,.9,wood,this.scene,ry);};
    sofa(-12,-2);sofa(12,5,Math.PI);
    this.addBox(-11,.5,1,2,.8,1.25,wood);this.addBox(-11,.94,1,2.1,.1,1.35,trim);
    this.addBox(10,.5,-5,2,.8,1.25,wood);this.addBox(10,.94,-5,2.1,.1,1.35,trim);
    for(const [x,z] of [[-15,4],[15,-4],[-4,-12],[4,12]]){
      this.addBox(x,.55,z,.9,1.1,.9,green);this.addBox(x,.15,z,.95,.18,.95,wood);
      for(let j=0;j<3;j++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.42,.85,5),mat(j===1?0x47604a:0x3b5142));leaf.position.set(x+(j-1)*.18,1.25+j*.1,z);this.scene.add(leaf);}
    }
    // Small wall paintings.
    for(const [x,z,rot] of [[-12,-15.0,0],[4,-15,0],[-18,-7,Math.PI/2],[18,8,-Math.PI/2]]){
      const frame=this.addBox(x,2.6,z,1.35,1.75,.12,gold,this.scene,rot);this.addBox(x,2.6,z+(rot?-.08:-.08),1.08,1.48,.1,mat(0x52615b),this.scene,rot);
      this.addBox(x,2.63,z-.145*Math.cos(rot),.74,.94,.06,mat(0x8c7855),this.scene,rot);
    }
    // Doorway at far north, exit accent.
    this.addBox(-.2,1.25,-15.02,2.2,2.5,.18,wood);this.addBox(-.2,1.25,-14.89,1.82,2.22,.1,dark);this.addBox(.48,1.2,-14.8,.1,.1,.1,gold);
    this.camera.position.set(0,7,9);this.camera.lookAt(0,1,0);
  }
  makeActor(actor, isPlayer=false) {
    const root=new THREE.Group(); const colors=[COLORS.bot,0x806b88,0x788b9b,0x9c795f,0x777a64,0x85635e,0x798c79];
    const bodyMat=mat(isPlayer?COLORS.player:colors[(actor.index||0)%colors.length]);
    const skin=mat(isPlayer?0xd4ad8c:[0xd0a17f,0xb98970,0xd3b28d][(actor.index||0)%3]);
    const dark=mat(0x332b27); const torso=new THREE.Mesh(new THREE.BoxGeometry(.72,.9,.42),bodyMat);torso.position.y=1.05;root.add(torso);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.29,10,8),skin);head.position.y=1.73;root.add(head);
    const hair=new THREE.Mesh(new THREE.SphereGeometry(.3,9,6,0,Math.PI*2,0,Math.PI*.52),dark);hair.position.set(0,1.81,-.015);root.add(hair);
    for(const side of [-1,1]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.25,.55,.3),mat(0x343a35));leg.position.set(side*.2,.36,0);root.add(leg);const arm=new THREE.Mesh(new THREE.BoxGeometry(.2,.62,.22),skin);arm.position.set(side*.47,1.05,0);root.add(arm);}
    const shadow=new THREE.Mesh(new THREE.CircleGeometry(.46,12),new THREE.MeshBasicMaterial({color:0x101514,transparent:true,opacity:.38,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.02;root.add(shadow);
    root.position.set(actor.x,0,actor.z);this.scene.add(root);
    actor.mesh=root; actor.bodyMat=bodyMat; actor.alive=true; actor.isPlayer=isPlayer;
    return root;
  }
  removeActor(actor){if(actor.mesh){this.scene.remove(actor.mesh);actor.mesh=null;}}
  makeCoin(x,z){const g=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.055,12),new THREE.MeshStandardMaterial({color:0xe8c878,metalness:.65,roughness:.28,emissive:0x795515,emissiveIntensity:.3}));c.rotation.x=Math.PI/2;g.add(c);const ring=new THREE.Mesh(new THREE.TorusGeometry(.29,.025,5,14),new THREE.MeshBasicMaterial({color:0xe8c878,transparent:true,opacity:.24}));ring.rotation.x=Math.PI/2;ring.position.y=-.05;g.add(ring);g.position.set(x,.35,z);this.scene.add(g);const coin={mesh:g,x,z,phase:Math.random()*6.28,active:true};this.coins.push(coin);return coin;}
  makeGun(x,z){const g=new THREE.Group();const base=new THREE.Mesh(new THREE.BoxGeometry(.3,.08,.14),mat(0x454947));g.add(base);const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.3,6),mat(0x252b2a));barrel.rotation.x=Math.PI/2;barrel.position.z=-.16;g.add(barrel);const grip=new THREE.Mesh(new THREE.BoxGeometry(.09,.19,.1),mat(0x77583e));grip.position.set(0,-.1,.035);grip.rotation.x=-.25;g.add(grip);const halo=new THREE.Mesh(new THREE.RingGeometry(.34,.4,24),new THREE.MeshBasicMaterial({color:0xe4ca91,side:THREE.DoubleSide,transparent:true,opacity:.65}));halo.rotation.x=-Math.PI/2;halo.position.y=.03;g.add(halo);g.position.set(x,.18,z);this.scene.add(g);return g;}
  spawnTracers(a,b,color=0xeed6a4){const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a.x,a.y,a.z),new THREE.Vector3(b.x,b.y,b.z)]);const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color,transparent:true,opacity:.9}));this.scene.add(line);this.props.push({object:line,life:.13});}
  update(dt,player,actors,time){
    for(const coin of this.coins)if(coin.active){coin.mesh.position.y=.35+Math.sin(time*2.7+coin.phase)*.07;coin.mesh.rotation.y=time*.9+coin.phase;}
    for(const p of this.props){p.life-=dt;if(p.life<=0)this.scene.remove(p.object);}this.props=this.props.filter(p=>p.life>0);
    if(player?.mesh){const target=new THREE.Vector3(player.x,1.15,player.z);const dir=new THREE.Vector3(Math.sin(this.yaw),0,Math.cos(this.yaw));const cam=target.clone().add(new THREE.Vector3(dir.x*this.cameraDistance,4.4,dir.z*this.cameraDistance));this.camera.position.lerp(cam,.12);this.camera.lookAt(target);}
    this.resizeIfNeeded();this.renderer.render(this.scene,this.camera);
  }
  resize(){const w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight;this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();}
  resizeIfNeeded(){const w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight;if(this.canvas.width!==Math.floor(w*this.renderer.getPixelRatio())||this.canvas.height!==Math.floor(h*this.renderer.getPixelRatio()))this.resize();}
}
