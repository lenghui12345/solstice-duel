// Synthesize paper noise, impact envelopes and musical cues after a user gesture.
let ctx,bus,muted=false;
export function unlock() {
  if(!window.AudioContext) return;
  if(!ctx) {
    ctx=new AudioContext();
    bus=ctx.createGain();
    bus.gain.value=.35;
    bus.connect(ctx.destination);
  }
  if(ctx.state==='suspended') ctx.resume();
}
export function toggle() {
  muted=!muted;
  if(bus) bus.gain.value=muted?0:.35;
  if(!muted) sound('link');
  return muted;
}
function note(hz,delay,duration,wave='sine',to=hz) {
  const t=ctx.currentTime+delay,osc=ctx.createOscillator(),amp=ctx.createGain();
  osc.type=wave;
  osc.frequency.setValueAtTime(hz,t);
  osc.frequency.exponentialRampToValueAtTime(to,t+duration);
  amp.gain.setValueAtTime(.001,t);
  amp.gain.linearRampToValueAtTime(.43,t+.008);
  amp.gain.exponentialRampToValueAtTime(.001,t+duration);
  osc.connect(amp).connect(bus);
  osc.start(t);
  osc.stop(t+duration);
}
function rustle(delay) {
  const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.105),ctx.sampleRate);
  const data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++) data[i]=(Math.random()-.5)*.19*Math.sin(i/data.length*Math.PI);
  const src=ctx.createBufferSource();
  src.buffer=buffer;
  src.connect(bus);
  src.start(ctx.currentTime+delay);
}
export function sound(type) {
  if(!ctx||muted) return;
  switch(type) {
    case 'shuffle':for(let i=0;i<5;i++) rustle(.07*i);break;
    case 'cast':rustle(0);note(220,0,.16,'triangle',48);break;
    case 'hit':note(113,.06,.32,'triangle',28);break;
    case 'block':case 'shield':note(875,.1,.4);note(1391,.1,.27);break;
    case 'heal':note(523,.1,.4,'sine',784);break;
    case 'link':[659,988,1318].forEach((f,i)=>note(f,.09+i*.07,.7));break;
    case 'victory':[392,523,659,784,1046].forEach((f,i)=>note(f,.15+i*.14,.96,'triangle'));break;
    case 'defeat':[262,247,196,131].forEach((f,i)=>note(f,i*.2,1.3,'triangle',f*.9));break;
  }
}
