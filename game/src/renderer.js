// Compose the celestial table, spell previews, live counters, combat history and end screen.
import {deck,suits,badge,svg,repeat,illustration,describe,link,reactions} from './cards.js';
import {levels} from './ai.js';
import {canPlay,power} from './engine.js';

export const $=id=>document.getElementById(id);
const iconPaths={
  shield:'M50 4L91 19V43Q90 73 50 96Q10 73 9 43V19ZM50 18V80Q77 61 77 43V28Z',
  heart:'M50 94L11 54C-17 15 30 -9 50 21C70 -9 117 15 89 54Z',
  sword:'M13 91L6 84 26 64 12 50 22 41 35 54 73 10 96 4 90 27 46 65 59 78 50 88 36 70Z',
  crystal:'M50 1L89 49 50 99 11 49ZM50 16L24 49H50V84L76 49H50Z',
  deck:'M17 10H77V77H17ZM25 18V69H69V18ZM84 23H93V93H31V84H84Z',
  discard:'M17 22L77 6 94 73 34 89ZM29 30L42 77 82 66 69 18ZM9 37L24 94 14 96 0 39Z',
  speaker:'M5 35H24L52 12V88L24 65H5Z M63 33Q81 50 63 67L70 74Q94 50 70 26Z M77 19Q106 50 77 81L83 88Q118 50 83 12Z',
  mute:'M5 35H24L52 12V88L24 65H5Z M62 37L69 30 80 43 92 30 99 37 87 50 99 63 92 70 80 57 69 70 62 63 73 50Z',
};
export const icon=name=>svg(`<path d="${iconPaths[name]}" fill="currentColor" fill-rule="evenodd"/>`);
const tone=s=>`--s:${suits[s][0]};--d:${suits[s][1]};--l:${suits[s][2]}`;
const seal=s=>`<i class="seal" style="${tone(s)}">${badge(s)}</i>`;

function wheel() {
  return svg(`<g fill="none" stroke="currentColor" stroke-width=".32">
    ${[26,29,39,44,46,49].map(r=>`<circle cx="50" cy="50" r="${r}"/>`).join('')}
    ${repeat(96,i=>`<path transform="rotate(${i*3.75} 50 50)" d="M50 4V${i%4?6:10}"/>`)}
    ${repeat(12,i=>`<g transform="rotate(${30*i} 50 50)"><path d="M42 22L50 1 58 22 50 12Z M32 15L50 25 68 15M41 17Q50 44 59 17"/><path d="M50 6L48 13 50 11 52 13Z" fill="currentColor"/></g>`)}
    </g>`);
}
export function landscape() {
  const pine=(x,y,h)=>`<path transform="translate(${x} ${y}) scale(${h/100})" d="M0 -100L-12 -62 -6 -66 -18 -38 -9 -42 -22 -12 -5 -16 -5 0H5V-16L22 -12 9 -42 18 -38 6 -66 12 -62Z"/>`;
  const ridge=`<path d="M0 257L52 287 104 263 148 315 205 301 244 336 327 285 440 366 640 391V510H0Z" fill="#236466"/>
    <path d="M0 239L130 359 225 315 420 407 640 436V530H0Z" fill="#123e46"/>
    <g fill="#08292f"><path d="M0 300L342 441 622 479V580H0Z"/>
    ${repeat(62,i=>pine(i*8,365+i*2.4,(1+Math.sin(i*45)*.36)*(110-i*1.55)))}</g>
    <g fill="#04191e">${repeat(40,i=>pine(i*11,485+i*2,(1+Math.cos(i*97)*.25)*(240-i*5)))}</g>`;
  $('world').innerHTML=`<div class="sky">${svg(`
    ${repeat(152,i=>`<circle cx="${(i*317)%1280}" cy="${(i*i*79)%396}" r="${.35+(i%4)*.36}" fill="#ffe8ac" opacity=".65"/>`)}
    ${ridge}<g transform="translate(1280 0) scale(-1 1)">${ridge}</g>`,'0 0 1280 580')}</div>
    <div class="orbit">${wheel()}</div>
    ${svg('<defs><filter id="grain"><feTurbulence baseFrequency=".65" numOctaves="3" stitchTiles="stitch"/></filter></defs><rect width="1280" height="800" filter="url(#grain)" opacity=".075"/>','0 0 1280 800')}
    <div class="frame">${repeat(4,i=>`<i style="transform:rotate(${90*i}deg)">${svg('<path d="M2 93V2H93L56 8 40 22 22 22 22 40 8 56Z M10 10L34 14 15 33Z" fill="currentColor" fill-rule="evenodd"/><path d="M7 79L32 32 79 7M22 22L44 44" stroke="currentColor" fill="none"/><path d="M35 35L48 39 52 52 39 48Z" fill="currentColor"/>')}</i>`)}</div>`;
}
function face(c,id) {
  return `<div class="card" style="${tone(c.suit)}">
    <div class="art">${illustration(c,id)}</div>
    <b class="cost">${c.cost}</b>${seal(c.suit)}
    <div class="paper"><strong>${c.name}</strong>
      <small>${c.suit}</small><b>${describe(c.effect)}</b></div>
    <div class="filigree">✦</div></div>`;
}
export function title(level) {
  $('stage').className='title';
  $('screen').innerHTML=`
    <div class="crown">✧　✦　✧</div><h1>SOLSTICE DUEL</h1>
    <div class="gallery">${[17,4,9].map((i,j)=>face(deck[i],'title'+j)).join('')}</div>
    <section class="steps">
    <article>${icon('crystal')}<div><strong>Spend mana</strong>Click or drag a card to cast.</div></article>
    <article>${badge('Solar')}<div><strong>Link elements</strong>Chain spells for bonus effects.</div></article>
    <article>${icon('sword')}<div><strong>Read the rival</strong>Block attacks. Bring them to 0 HP.</div></article>
    </section>
    <div class="levels">${levels.map((l,i)=>`<button data-level="${i}" aria-pressed="${i===level}">${l}</button>`).join('')}</div>
    <button class="primary" id="start">PLAY MATCH</button>`;
}
function portrait(enemy) {
  const metal=enemy?'#f9be89':'#ffe099',cloth=enemy?'#a73551':'#139183';
  const half=`<path fill="${cloth}" d="M50 0L18 28 7 69 26 76 9 90 50 105Z"/>
    <path fill="#101627" d="M50 19L21 51 33 77 50 84Z"/>
    <path fill="${metal}" d="M50 10L29 24 12 58 31 34 50 23Z M50 78L31 65 6 78 32 76 50 98Z M50 61L25 50 34 63 50 77Z"/>
    <path fill="#fff7b0" d="M32 43L45 48 39 50Z"/>
    ${enemy?`<path fill="${metal}" d="M50 36L29 21 11 5 22 34 44 44 50 58Z"/>`:''}`;
  return `<div class="portrait">${svg(half+'<g transform="translate(100 0) scale(-1 1)">'+half+'</g><path fill="#fff7d7" d="M50 9L56 19 50 29 44 19Z"/>')}</div>`;
}
function stats(s,enemy) {
  const f=enemy?s.foe:s.hero;
  return `${portrait(enemy)}<div class="info"><label>${enemy?'Noctis':'You'} <small>${enemy?levels[s.level]:''}</small></label>
    <div class="vitals"><div class="hp" style="--pct:${100*f.hp/f.max}%">${icon('heart')}${f.hp} <span>/ ${f.max}</span></div>
    <div class="guard" title="Shield">${icon('shield')}${f.shield}</div></div>
    <div class="mana">${repeat(6,i=>`<i class="${i<f.mana?'lit':i<s.cap?'empty':''}"></i>`)}<b>${f.mana}/${s.cap}</b></div></div>
    ${f.burn||f.thorns?`<div class="status ${enemy?'red':'green'}">${enemy?'Burn '+f.burn:'Thorns '+f.thorns}</div>`:''}`;
}
export function preview(s,c) {
  const next=c && link(s.last?.suit,c.suit);
  const bonus=c?next:s.link;
  $('chain').innerHTML=`<div>${s.chain.map(seal).join('<span>›</span>')}${c?'<span>›</span>'+seal(c.suit):''}</div>
    <b>${bonus?(c?'Next · ':'')+bonus.name+' <em>· '+describe(bonus.effect)+'</em>':c?'Open with '+c.suit:s.last?'Link another spell':'Elemental chain'}</b>`;
}
function intent(s) {
  const n=power(s),name=s.intent.name;
  const hint={Shield:'Blocks hits next turn',Drain:'Heals for HP lost',Pierce:'Ignores your shield'};
  return `<div class="intent-icon">${icon(name==='Shield'?'shield':name==='Drain'?'heart':'sword')}</div>
  <div><small>${s.phase==='player'?'Rival intent':s.phase==='victory'?'Rival defeated':'Rival action'}</small>
  <strong>${name} ${name==='Shield'?'+':''}${n}</strong>
  <span>${s.weak?'Chilled  −'+Math.min(s.weak,s.intent.value)+'  ·  ':''}${hint[name]||'Block with guard'}</span></div>`;
}
export function board(s,dealing=false) {
  $('stage').className='match';
  const h=s.hero;
  const previous=new Set([...document.querySelectorAll('.slot')].map(el=>el.dataset.name));
  $('screen').innerHTML=`
    <section id="foe">${stats(s,true)}</section>
    <div id="backs">${repeat(s.foe.hand.length,i=>`<div class="back" style="--n:${i-(s.foe.hand.length-1)/2}">${badge('Umbra')}</div>`)}
    <b>${s.foe.hand.length} CARDS</b></div>
    <section id="intent">${intent(s)}</section>
    <div class="rail"></div>
    <aside class="record"><small>Turn</small><strong>${String(s.turn).padStart(2,'0')}</strong>
    <div><small>Score</small><b>${s.score}</b></div><div><small>Combo</small><b>×${s.combo}</b></div></aside>
    <section id="arena">
      <div class="wheel">${wheel()}</div>
      <div id="center">${s.last?face(s.last,'played'):`<div class="sun">${badge('Solar')}</div><strong>Your move</strong><span>Cast a card here</span>`}</div>
      <div id="chain"></div>
    </section>
    <aside id="history"><small>Battle log</small>${s.log.map(({text,color})=>`<div style="color:${suits[color]?.[2]||''}" class="${color}">${text}</div>`).join('')}</aside>
    <div class="rail lower"></div>
    <section id="hero">${stats(s,false)}</section>
    <div id="hand" class="${h.hand.length===6?'six':''}">${h.hand.map((c,i)=>{
      const n=i-(h.hand.length-1)/2;
      return `<button data-index="${i}" data-name="${c.name}" class="slot ${canPlay(s,i)?'ready':'dim'} ${dealing||!previous.has(c.name)?'deal':''}" aria-disabled="${!canPlay(s,i)}" ${h.mana<c.cost?"data-low":""}
        style="--tilt:${n*3}deg;--drop:${n*n*4}px;--delay:${i*55}ms">
        <div class="lift">${face(c,'hand'+i)}<kbd>${i+1}</kbd></div></button>`;
    }).join('')||'<b>No cards left · End your turn</b>'}</div>
    <aside class="controls"><div class="piles">
      <div>${icon('deck')}${h.pile.length}<small>Deck</small></div>
      <div>${icon('discard')}${h.discard.length}<small>Discard</small></div></div>
      <button class="primary" id="end" ${s.phase==='player'?'':'disabled'}>${s.phase==='player'?'END TURN':s.phase==='rival'?'RIVAL':'FINISHED'}</button>
      <small>Space / E</small></aside>`;
  preview(s);
}
export function finishPanel(s) {
  $('modal').hidden=false;
  $('modal').innerHTML=`<section class="panel result"><div class="crown">✧　✦　✧</div>
  <h2>${s.phase.toUpperCase()}</h2><small>${levels[s.level]} · Final score</small>
  <strong>${s.score}</strong><div class="totals">
  <div>Turns<b>${s.turn}</b></div><div>Best combo<b>×${s.peak}</b></div><div>Damage<b>${s.damage}</b></div></div>
  <button class="primary" id="again">PLAY AGAIN</button><button id="title">TITLE</button></section>`;
}
export function rules() {
  $('modal').hidden=false;
  $('modal').innerHTML=`<section class="panel rules"><button id="close" aria-label="Close">×</button>
    <h2>How to duel</h2>
    <p>Reduce Noctis to 0 HP. Cast in any order by clicking, dragging or pressing 1–6. Pay the crystal cost. Mana refills each turn, rising from 3 to 6. Sprout can overcharge up to 6.</p>
    <p>End turn to resolve burn, then the announced action. Guard blocks hits for one turn. Chill reduces intent. Survive an attack to return Thorns, even if blocked. Burn ignores guard and fades by 1 per turn.</p>
    <p>Drain heals for HP lost. Pierce bypasses guard. Echo repeats the printed spell. Keep up to 6 cards. Unused cards are discarded at turn end. Draw 5, reshuffling as needed.</p>
    <h3>Resonance · Repeat a suit</h3>
    <div class="pairs">${Object.keys(suits).map(a=>`<div>${seal(a)} ${a} <b>${describe(link(a,a).effect)}</b></div>`).join('')}</div>
    <h3>Catalyst reactions · Either order</h3>
    <div class="pairs">${reactions.map(([a,b,name,e])=>`<div>${seal(a)}${seal(b)} ${name} <b>${describe(e)}</b></div>`).join('')}</div>
    <p>Links persist across turns. Each cast raises this turn’s combo and awards 10 × combo. Earn 25 per link, 10 per damage and a victory bonus of 300 + 5 per remaining HP.</p>
    <small>1–6 Cast　 Space / E End turn　 H Rules　 M Sound</small></section>`;
}
