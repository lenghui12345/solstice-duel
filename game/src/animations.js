// One canvas clock for drifting embers, spell impacts, combat values and victory foil.
import {sound} from './audio.js';
const ctx=document.querySelector('canvas').getContext('2d');
const dots=Array.from({length:80},()=>[Math.random()*1280,Math.random()*800,Math.random()]);
let particles=[],last=0;
export function resetEffects(){particles=[];}
function frame(now) {
  const dt=Math.min(.04,(now-last)/1000);
  last=now;
  ctx.clearRect(0,0,1280,800);
  ctx.fillStyle='#ffe393';
  for(const [x,y,r] of dots) {
    ctx.globalAlpha=.26+.2*Math.sin(now*.002+x);
    ctx.beginPath();
    ctx.arc(x+8*Math.cos(now*.0007+y),800-(y+now*.012*(1+r))%800,.4+r*1.5,0,Math.PI*2);
    ctx.fill();
  }
  particles=particles.filter(p=>p.life>0);
  for(const p of particles) {
    p.life-=dt;
    p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=p.g*dt;
    ctx.globalAlpha=Math.min(1,Math.max(0,p.life*3));
    ctx.fillStyle=p.color;
    if(p.text) {
      ctx.font='bold 27px Georgia';
      ctx.textAlign='center';
      ctx.lineWidth=5;ctx.strokeStyle='#031316';
      ctx.strokeText(p.text,p.x,p.y);
      ctx.fillText(p.text,p.x,p.y);
    } else {
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.life*6);
      ctx.fillRect(-2,-2,p.size,p.size*(p.g>250?1.9:.8));
      ctx.restore();
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function burst(x,y,color,foil) {
  for(let i=0;i<(foil?165:27);i++) {
    const speed=Math.random()*220;
    particles.push({x:foil?Math.random()*1280:x,y:foil?-Math.random()*400:y,
      dx:Math.cos(i)*speed,dy:Math.sin(i)*speed-(foil?0:68),life:foil?3.7:.67,
      g:foil?340:216,size:foil?4+Math.random()*5:3,color:i%3?color:'#fff4bc'});
  }
}
export function animate(events) {
  const counts={hero:0,foe:0};
  for(const {type,value,side} of events) {
    sound(type);
    if(type==='victory') burst(0,0,'#ffc643',true);
    if(type==='cast') {
      document.querySelector('#center .card')?.animate([
        {transform:'perspective(600px) translateY(110px) rotateY(95deg) scale(1.3)'},
        {transform:'none'}],{duration:275,easing:'ease-out'});
      document.getElementById('screen').animate([{translate:'0 0'},{translate:'3px -3px'},{translate:'-2px 1px'},{translate:'0 0'}],155);
    }
    if(!value) continue;
    const x=side==='foe'?314:side==='hero'?155:640;
    const y=side?(side==='foe'?154:605)-counts[side]++*30:263;
    const color={hit:'#ff8d72',heal:'#75ffc5',shield:'#80eeff',mana:'#74cfff',block:'#96dcff'}[type]||'#ffe083';
    burst(x,y,color,false);
    const text=type==='link'?value:type==='hit'?'−'+value:'+'+value+' '+type;
    particles.push({x,y,color,text,life:1.1,dx:0,dy:-62,g:0});
  }
}
