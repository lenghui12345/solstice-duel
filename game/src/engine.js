// Duel state machine. Resolve casts, elemental links, then burn, a locked intent and retaliation.
import {deck,link,describe} from './cards.js';
import {plan,rivalDeck} from './ai.js';

function shuffle(cards,random) {
  for(let i=cards.length-1;i>0;i--) {
    const j=Math.floor(random()*(i+1));
    [cards[i],cards[j]]=[cards[j],cards[i]];
  }
  return cards;
}
function fighter(hp,cards,random) {
  return {hp,max:hp,shield:0,mana:3,burn:0,thorns:0,hand:[],pile:shuffle(cards,random),discard:[],cycles:0};
}
function draw(s,who,n) {
  while(n-- && who.hand.length<6) {
    if(!who.pile.length) {
      if(!who.discard.length) break;
      who.pile=shuffle(who.discard.splice(0),s.random);
      who.cycles++;
      s.events.push({type:'shuffle'});
    }
    who.hand.push(who.pile.pop());
  }
}
function note(s,text,color='') {
  s.log.unshift({text,color});
  s.log.length=Math.min(5,s.log.length);
}
function prepare(s) {
  s.cap=Math.min(6,s.turn+2);
  s.hero.mana=s.foe.mana=s.cap;
  s.combo=0;
  draw(s,s.hero,5);
  draw(s,s.foe,5-s.foe.hand.length);
  s.intent=plan(s);
  s.weak=0;
  s.phase='player';
  note(s,'Turn '+s.turn+'  ·  Your move','gold');
}
export function newMatch(level=1,random=Math.random) {
  const s={hero:fighter(30,[...deck],random),foe:fighter([78,110,128][level],rivalDeck(),random),
    turn:1,level,random,events:[],log:[],score:0,peak:0,damage:0,chain:[],last:null};
  prepare(s);
  return s;
}
export const power = s => Math.max(0,s.intent.value-s.weak);
export const canPlay = (s,i) => s.phase==='player' && s.hero.hand[i]?.cost<=s.hero.mana;

function change(s,target,type,value) {
  if(!value) return;
  s.events.push({side:target===s.foe?'foe':'hero',type,value});
}
function heal(s,target,n) {
  const gain=Math.min(n,target.max-target.hp);
  target.hp+=gain;
  change(s,target,'heal',gain);
}
function strike(s,target,n,piercing=false) {
  const block=piercing?0:Math.min(target.shield,n);
  target.shield-=block;
  const loss=Math.min(target.hp,n-block);
  target.hp-=loss;
  if(target===s.foe) {
    s.damage+=loss;
    s.score+=loss*10;
  }
  change(s,target,'block',block);
  change(s,target,'hit',loss);
  return loss;
}
function resolve(s,e) {
  const {hero:h,foe:f}=s;
  if(e.shield) { h.shield+=e.shield; change(s,h,'shield',e.shield); }
  if(e.heal) heal(s,h,e.heal);
  if(e.mana) {
    const gain=Math.min(6-h.mana,e.mana);
    h.mana+=gain;
    change(s,h,'mana',gain);
  }
  if(e.thorns) h.thorns+=e.thorns;
  if(e.burn) f.burn+=e.burn;
  if(e.weak) s.weak+=e.weak;
  if(e.hit) strike(s,f,e.hit);
  if(e.pierce) strike(s,f,e.pierce,true);
  if(e.drain) heal(s,h,strike(s,f,e.drain));
  if(e.draw) draw(s,h,e.draw);
}
function finish(s) {
  if(s.hero.hp && s.foe.hp) return false;
  s.phase=s.hero.hp?'victory':'defeat';
  if(s.hero.hp) s.score+=300+s.hero.hp*5;
  s.events.push({type:s.phase});
  return true;
}
export function play(s,index) {
  if(!canPlay(s,index)) return false;
  const h=s.hero;
  const [card]=h.hand.splice(index,1);
  h.mana-=card.cost;
  s.events=[{type:'cast'}];
  s.combo++;
  s.peak=Math.max(s.peak,s.combo);
  s.score+=s.combo*10;
  s.link=link(s.last?.suit,card.suit);
  s.last=card;
  s.chain=[...s.chain.slice(-3),card.suit];
  note(s,card.name+'  ·  '+describe(card.effect),card.suit);
  for(let i=0;i<(card.effect.echo||1);i++) resolve(s,card.effect);
  if(s.link) {
    resolve(s,s.link.effect);
    s.score+=25;
    s.events.push({type:'link',value:s.link.name});
  }
  h.discard.push(card);
  finish(s);
  return true;
}
export function endTurn(s) {
  if(s.phase!=='player') return false;
  const {foe:f,hero:h,intent}=s;
  s.events=[];
  s.phase='rival';
  if(f.burn) {
    note(s,'Burn  ·  '+f.burn+' damage','Solar');
    strike(s,f,f.burn--,true);
    if(finish(s)) return true;
  }
  // Remember public defenses before they expire, without peeking at the next deal.
  f.observedGuard=h.shield;
  f.observedThorns=h.thorns;
  f.shield=0;
  const n=power(s);
  f.last={name:intent.name,value:n};
  f.mana-=intent.card.cost;
  f.discard.push(...f.hand.splice(f.hand.indexOf(intent.card),1));
  note(s,'Rival  ·  '+intent.name+' '+n,'red');
  if(intent.name==='Shield') {
    f.shield=n;
    change(s,f,'shield',n);
  } else {
    const loss=strike(s,h,n,intent.name==='Pierce');
    if(intent.name==='Drain') heal(s,f,loss);
    if(n && h.thorns && h.hp) {
      strike(s,f,h.thorns,true);
      note(s,'Thorns  ·  '+h.thorns+' damage','Verdant');
    }
  }
  finish(s);
  return true;
}
export function nextTurn(s) {
  if(s.phase!=='rival') return false;
  const h=s.hero;
  s.events=[];
  h.discard.push(...h.hand.splice(0));
  h.thorns=h.shield=0;
  s.turn++;
  prepare(s);
  return true;
}
