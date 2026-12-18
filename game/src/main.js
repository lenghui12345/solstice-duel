// Coordinate the match lifecycle and route clicks, captured drags and keys through the same rules.
import {newMatch,play,endTurn,nextTurn,canPlay} from './engine.js';
import {$,icon,landscape,title,board,preview,rules,finishPanel} from './renderer.js';
import {unlock,toggle,sound} from './audio.js';
import {animate,resetEffects} from './animations.js';

let game,level=1,drag,scale;
function resize() {
  scale=Math.min(innerWidth/1280,innerHeight/800);
  $('stage').style.setProperty('--size',scale);
}
function start() {
  resetEffects();
  $('modal').hidden=true;
  game=newMatch(level);
  board(game,true);
  sound('shuffle');
}
function resolve() {
  board(game);
  animate(game.events);
  if(game.phase==='rival') {
    setTimeout(()=>{
      nextTurn(game);
      board(game,true);
      sound('shuffle');
    },850);
  } else if(game.phase!=='player') {
    setTimeout(()=>finishPanel(game),480);
  }
}
function cast(i) {
  if(play(game,i)) resolve();
}
function pass() {
  if(endTurn(game)) resolve();
}
function help() {
  if(drag||game && game.phase!=='player') return;
  if($('modal').hidden) rules();
  else $('modal').hidden=true;
}
function mute() {
  const muted=toggle();
  $('sound').innerHTML=icon(muted?'mute':'speaker');
  $('sound').setAttribute('aria-label',muted?'Unmute':'Mute');
}
function home() {
  game=null;
  resetEffects();
  $('modal').hidden=true;
  title(level);
}
const actions={start,again:start,title:home,end:pass,close:help,help,sound:mute};
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button||drag) return;
  if(!$('modal').hidden&&!$('modal').contains(button)) return;
  if(button.dataset.level!==undefined) {
    level=Number(button.dataset.level);
    title(level);
  } else if(button.matches('.slot')) {
    if(e.detail===0) cast(+button.dataset.index);
  } else actions[button.id]?.();
});
document.addEventListener('keydown',e=>{
  unlock();
  if(e.repeat||drag||e.metaKey||e.ctrlKey||e.altKey) return;
  const k=e.key.toLowerCase();
  if(k==='m') mute();
  else if(k==='h'||k==='escape'&&!$('modal').hidden) help();
  else if(game&&game.phase==='player'&&$('modal').hidden) {
    if(k===' '||k==='e') {e.preventDefault();pass();}
    if(/^[1-6]$/.test(k)) cast(+k-1);
  }
});
document.addEventListener('pointerover',e=>{
  const b=e.target.closest('.ready');
  if(!drag&&b) preview(game,game.hero.hand[+b.dataset.index]);
});
document.addEventListener('pointerout',e=>{
  const b=e.target.closest('.ready');
  if(!drag&&b&&!b.contains(e.relatedTarget)) preview(game);
});
document.addEventListener('pointerdown',e=>{
  unlock();
  const b=e.target.closest('.slot');
  if(!b||e.button!==0||drag||!$('modal').hidden) return;
  const i=+b.dataset.index;
  if(!canPlay(game,i)) return;
  b.setPointerCapture(e.pointerId);
  drag={i,b,id:e.pointerId,x:e.clientX,y:e.clientY};
});
function inside(e) {
  const r=$('arena').getBoundingClientRect();
  return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
}
document.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId) return;
  if(!drag.ghost) {
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6) return;
    const copy=drag.b.querySelector('.card').cloneNode(true);
    copy.classList.add('drag');
    $('stage').append(copy);
    drag.ghost=copy;
    drag.b.style.opacity=.18;
    preview(game,game.hero.hand[drag.i]);
  }
  const r=$('stage').getBoundingClientRect();
  drag.ghost.style.left=(e.clientX-r.left)/scale+'px';
  drag.ghost.style.top=(e.clientY-r.top)/scale+'px';
  $('arena').classList.toggle('target',inside(e));
});
function release(e) {
  if(!drag||drag.id!==e.pointerId) return;
  const {i,b,ghost}=drag;
  drag=null;
  ghost?.remove();
  b.style.opacity='';
  $('arena').classList.remove('target');
  preview(game);
  if(e.type==='pointerup'&&(!ghost||inside(e))) cast(i);
}
for(const type of ['pointerup','pointercancel','lostpointercapture']) document.addEventListener(type,release);
window.addEventListener('resize',resize);
resize();
landscape();
$('sound').innerHTML=icon('speaker');
home();
