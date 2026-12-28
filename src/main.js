import { ManorWorld } from './world.js';
import { RoundGame } from './round.js';
import { MobileControls } from './controls.js';
import { GameUI } from './ui.js';

const canvas=document.getElementById('game');
const ui=new GameUI();
const world=new ManorWorld(canvas);
const game=new RoundGame(world,ui);
const controls=new MobileControls(canvas,world);
let last=performance.now(),elapsed=0;
let soundOn=false;

const act=()=>game.action();
document.getElementById('action-btn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();act();});
document.getElementById('slash-btn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();game.slash();});
document.getElementById('reload-btn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();game.reload();});
document.getElementById('jump-btn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();game.sprintStart(true);});
for(const type of ['pointerup','pointercancel','lostpointercapture'])document.getElementById('jump-btn').addEventListener(type,()=>game.sprintStart(false));
document.getElementById('continue-btn').addEventListener('click',()=>game.restart());
document.getElementById('sound-toggle').addEventListener('click',e=>{soundOn=!soundOn;e.currentTarget.classList.toggle('sound-on',soundOn);e.currentTarget.textContent=soundOn?'♫':'♪';ui.toast(soundOn?'Sound cues enabled.':'Sound cues muted.');});
window.addEventListener('keydown',e=>{
  if(e.repeat)return;
  if(e.code==='KeyE')game.action();
  if(e.code==='KeyQ')game.slash();
  if(e.code==='KeyR')game.reload();
  if(e.code==='Space'){game.sprintStart(true);setTimeout(()=>game.sprintStart(false),700);}
});
window.addEventListener('keyup',e=>{if(e.code==='Space')game.sprintStart(false);});
try{if(screen.orientation?.lock)screen.orientation.lock('landscape').catch(()=>{});}catch{}

function updateAction(){const role=game.role,near=Boolean(game.gun&&Math.hypot(game.player.x-game.gun.position.x,game.player.z-game.gun.position.z)<1.5);ui.setAction(role,near);document.getElementById('slash-btn').classList.toggle('role-visible',role==='Murderer');document.getElementById('reload-btn').classList.toggle('role-visible',role==='Sheriff');document.getElementById('jump-btn').classList.add('role-visible');}
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;elapsed+=dt;controls.update(game);game.update(dt,elapsed);updateAction();requestAnimationFrame(frame);}
requestAnimationFrame(frame);
