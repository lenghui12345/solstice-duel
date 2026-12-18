// Eighteen unique spells. Each effect record drives both the rules and the printed face.
export const suits = {
  Solar: ['#F59E0B','#EF4444','#ffdc78'],
  Tide: ['#38BDF8','#0284C7','#9bffff'],
  Verdant: ['#34D399','#059669','#b8ff98'],
  Umbra: ['#C084FC','#7C3AED','#f1cdff'],
};
export const deck = [
  ['Sunbolt','Solar',1,{hit:4}],
  ['Kindle','Solar',1,{hit:2,burn:2}],
  ['Firecrest','Solar',2,{hit:6,burn:2}],
  ['Daybreak','Solar',3,{hit:9,burn:3}],
  ['Phoenix','Solar',4,{hit:14,burn:3}],
  ['Mistfall','Tide',1,{shield:4,draw:1}],
  ['Frostbite','Tide',1,{hit:2,weak:3}],
  ['Breakwater','Tide',2,{shield:7,weak:2}],
  ['Riptide','Tide',2,{hit:5,draw:2}],
  ['Leviathan','Tide',3,{hit:8,weak:5}],
  ['Sprout','Verdant',1,{heal:2,mana:2}],
  ['Briar','Verdant',1,{shield:3,thorns:4}],
  ['Heartwood','Verdant',2,{heal:5,thorns:5}],
  ['Wild Hunt','Verdant',3,{hit:8,heal:5}],
  ['Nightfang','Umbra',1,{pierce:3}],
  ['Blood Moon','Umbra',2,{drain:5}],
  ['Twin Stars','Umbra',2,{pierce:4,echo:2}],
  ['Moonwolf','Umbra',4,{drain:10,pierce:4}],
].map(([name,suit,cost,effect])=>({name,suit,cost,effect}));

const verbs = {hit:'Hit',burn:'Burn',shield:'Guard',weak:'Chill',draw:'Draw',mana:'Mana',heal:'Heal',thorns:'Thorns',pierce:'Pierce',drain:'Drain',echo:'Echo'};
export function describe(effect) {
  return Object.entries(effect).map(([k,v])=>verbs[k]+' '+(k==='echo'?'×':'')+v).join(' · ');
}

const resonance = {Solar:{hit:3},Tide:{shield:4},Verdant:{mana:1},Umbra:{draw:1,pierce:2}};
export const reactions = [
  ['Solar','Tide','Steam Veil',{weak:2,shield:3}],
  ['Umbra','Solar','Eclipse',{pierce:5}],
  ['Verdant','Tide','Overgrowth',{heal:3,draw:1}],
  ['Verdant','Solar','Wildfire',{burn:3}],
  ['Umbra','Tide','Black Ice',{weak:4}],
  ['Verdant','Umbra','Nightshade',{drain:3}],
];
export function link(a,b) {
  if (!a) return null;
  if (a===b) return {name:'Resonance',effect:resonance[b]};
  const [,,name,effect] = reactions.find(([x,y])=>a===x && b===y || a===y && b===x);
  return {name,effect};
}

// Stained-glass miniatures. Shared sky, facets and constellations surround a hand-drawn motif.
export const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const svg=(body,box='0 0 100 100')=>`<svg viewBox="${box}" aria-hidden="true">${body}</svg>`;
const path=(d,c='currentColor',extra='')=>`<path d="${d}" fill="${c}" ${extra}/>`;
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const mirror=body=>body+'<g transform="translate(160 0) scale(-1 1)">'+body+'</g>';
const rays=(n,x,y,shape)=>repeat(n,i=>`<g transform="translate(${x} ${y}) rotate(${i*360/n})">${shape}</g>`);
const line=(d,c,w=1)=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round"`);
export function badge(suit) {
  const marks={
    Solar:circle(50,50,25,'currentColor')+rays(8,50,50,path('M-8 -29L0 -50 8 -29Z')),
    Tide:path('M50 3Q5 58 50 72Q95 58 50 3 M17 51Q-5 80 50 83Q105 80 83 51Q119 89 50 95Q-19 89 17 51'),
    Verdant:path('M11 89Q-1 23 91 9Q95 87 24 85L77 26Z'),
    Umbra:path('M59 4A46 46 0 1 0 96 62A37 37 0 0 1 59 4M74 8L79 26 95 31 79 36 74 54 69 36 53 31 69 26Z'),
  };
  return svg(marks[suit]);
}
function motif(name,bright,mid,deep) {
  const ink='#0a1023',white='#fffad1';
  const gem=path('M80 18L107 65 80 117 53 65Z',bright)+path('M80 24V108L58 65Z',deep)+path('M80 24L102 65H80Z',white);
  const flame=path('M78 122Q17 111 51 58Q51 78 62 75Q53 52 88 14Q78 45 101 64L107 49Q136 107 78 122',deep)+path('M79 116Q38 101 70 65L72 79Q86 63 82 49Q127 96 79 116',bright)+path('M79 114Q64 99 85 79Q97 104 79 114',white);
  const antlers=mirror(line('M68 61L47 42 41 18M47 42L24 32 19 21M54 47L56 27M41 34L29 17',bright,4));
  const blade=path('M80 7L94 40 85 91 75 91 66 40Z',white)+path('M80 8L80 90 68 40Z',mid)+path('M44 77L80 91 116 77 105 96 85 98 85 122 75 122 75 98 55 96Z',bright)+circle(80,94,7,deep);
  switch(name) {
    case 'Sunbolt':return '<g transform="rotate(36 80 67)">'+blade+'</g>'+line('M19 105L57 53M97 104L140 45',white,2);
    case 'Kindle':return flame+mirror(path('M36 94L25 81 29 68Z',bright));
    case 'Firecrest':return mirror(path('M80 109L46 95 19 43 51 64 46 26 80 71Z',bright)+path('M80 95L53 84 38 61 80 84Z',deep))+circle(80,70,23,ink)+rays(8,80,70,path('M0 -36L5 -19H-5Z',white))+circle(80,70,14,white);
    case 'Daybreak':return rays(16,80,73,path('M0 -64L6 -25H-6Z',bright))+circle(80,73,34,white)+path('M0 111L35 68 62 93 83 80 112 101 137 81 160 109V140H0Z',ink)+path('M3 109L35 68 26 91 34 88Z M83 80L72 102 58 99Z',bright);
    case 'Phoenix':return mirror(path('M83 83C47 72 58 27 4 14L26 36 5 27 29 54 8 47 32 71 18 69Q37 93 72 95L43 109 72 104 52 127 81 104Z','#9c1631')+
      path('M80 88C43 74 55 33 4 14Q18 34 35 46L8 31Q33 65 54 72L15 51Q38 79 68 86L28 72Q44 91 80 92Z',bright)+
      path('M17 21Q46 37 48 56L34 39Z M25 47L58 72 42 64Z M74 87L40 81 53 87Z',white))+
      path('M68 136L76 105Q54 79 78 59L71 58 83 52 66 44 93 48 104 56 90 56Q78 66 94 81L86 101 99 124 82 109Z',white)+path('M80 104Q61 82 86 62L80 78 88 85Z',mid)+circle(91,52,1.6,ink);
    case 'Mistfall':return repeat(4,i=>path(`M0 ${57+i*17}Q40 ${19+i*17} 80 ${58+i*17}T161 ${45+i*17}V140H0Z`,[white,mid,deep,ink][i]))+path('M80 14Q41 67 80 74Q119 67 80 14',bright)+path('M80 28Q50 65 80 68',white);
    case 'Frostbite':return rays(6,80,69,line('M0 0V-53M-14 -39L0 -27 14 -39',white,4)+path('M0 -35L9 -16 0 -6 -9 -16Z',mid))+circle(80,69,11,bright);
    case 'Breakwater':return path('M80 16Q100 34 126 32Q130 94 80 125Q30 94 34 32Q60 34 80 16',white)+path('M80 24L119 40Q117 92 80 116Q43 92 41 40Z',deep)+path('M80 24V116Q117 92 119 40Z',mid)+path('M80 37L86 63 108 68 86 73 80 101 74 73 52 68 74 63Z',white);
    case 'Riptide':return rays(3,80,69,path('M0 0C-51 -14 -47 -57 2 -59C-26 -40 22 -36 9 -10Q1 -36 -17 -32Q8 -24 0 0',bright)+line('M-6 -51Q-49 -28 -5 -4',white,2));
    case 'Leviathan':return path('M20 133Q158 71 85 49L49 68 32 53 67 39 79 21 102 37 143 22 122 50 155 47 133 71 159 77 126 100 135 116 104 136Z',bright)+
      path('M28 130Q162 71 85 49L52 66 32 53 70 35 77 14 91 32 120 12 109 41Q157 67 104 131Z',ink)+path('M36 52L74 37 93 36 71 46 100 43 82 51 63 50Z',mid)+path('M66 43L82 38 74 45Z M39 56L49 58 46 64Z',white)+
      repeat(6,i=>line(`M${98-i*i*2} ${54+i*12}q20 -2 26 13`,mid,2))+path('M0 93Q22 118 45 85L41 111Q62 121 91 91L85 108Q119 120 160 87V138H0Z',mid)+path('M0 115Q48 144 72 109Q113 144 160 104V138H0Z',deep);
    case 'Sprout':return path('M80 119Q79 55 119 34Q128 77 85 75L83 119 M81 92Q29 94 26 51Q72 52 81 92',bright)+line('M45 65L81 92 90 69 111 45',deep,3)+circle(80,35,9,white);
    case 'Briar':return rays(9,80,70,path('M-17 -32Q0 -28 30 -52L22 -36 38 -26 8 -30 -2 -17Z',bright)+line('M0 -35L25 -47',white,2))+circle(80,70,19,ink)+circle(80,70,12,mid);
    case 'Heartwood':return repeat(13,i=>circle(80+Math.sin(i*2.4)*i*3.4,53+Math.cos(i*2.4)*i*2.4,19-i*.5,[mid,deep,bright][i%3]))+mirror(path('M80 119L35 125 67 105 71 77 45 63 38 44 53 60 70 61 59 32 80 57Z',ink)+line('M79 85L69 69 54 66',bright,2))+circle(80,79,6,white);
    case 'Wild Hunt':return antlers+mirror(path('M80 47L62 56 35 50 59 76 70 105 80 115Z',ink)+path('M80 49L63 64 80 96Z',mid)+path('M62 73L74 79 69 80Z',white));
    case 'Nightfang':return '<g transform="rotate(-32 80 67)">'+blade+'</g>'+path('M19 37Q27 105 141 91Q39 134 19 37',bright);
    case 'Blood Moon':return circle(80,64,45,'#ff7093')+circle(88,55,36,'#551a60')+path('M80 66Q51 109 80 120Q109 109 80 66',bright)+path('M80 80Q60 107 80 112',white);
    case 'Twin Stars':return rays(2,80,67,'<g transform="translate(-24 8) scale(.76) translate(-80 -67)">'+gem+'</g>'+line('M-44 11Q-24 -65 36 -34',white,2));
    case 'Moonwolf':return circle(92,53,44,'#ffe4ff')+path('M11 140L32 86 51 74 41 66 56 62 56 27 73 48 92 43 117 18 125 24 111 55 128 44 119 62 100 78 115 101 105 97 130 140Z',ink)+path('M22 134L49 82 66 76 54 68 66 64 60 39 76 53 91 49 113 27 95 57 73 70 83 72 47 98 66 94Z',mid)+path('M76 58L91 54 83 61Z M95 81L120 57 100 84 106 95 83 87Z',white)+path('M55 137L79 88 75 111 94 99 106 137Z',deep);
  }
}
export function illustration(card,id) {
  const [mid,deep,bright]=suits[card.suit];
  const dark=card.suit==='Solar'?'#711432':'#10122d';
  return svg(`<defs><radialGradient id="${id}" cy="55%" r="65%">
    <stop stop-color="${bright}"/><stop offset=".35" stop-color="${mid}"/>
    <stop offset=".72" stop-color="${deep}"/><stop offset="1" stop-color="${dark}"/>
    </radialGradient></defs><rect width="160" height="136" fill="url(#${id})"/>`+
    '<g opacity=".28">'+rays(24,80,66,path('M0 0L-4 -110 6 -110Z',bright))+line('M13 68a67 67 0 1 1 134 0a67 67 0 1 1 -134 0',bright,2)+'</g>'+
    motif(card.name,bright,mid,deep)+
    repeat(35,i=>circle((i*61)%160,(i*i*7+11)%137,i%3*.55+.28,bright))+
    mirror(path('M0 136V82L14 109 11 92 33 125 50 120 78 136Z','#090e23')+line('M3 102L29 129 45 126 62 135',mid,1.2)+path('M22 59L24 66 29 68 24 70 22 78 20 70 15 68 20 66Z',bright)),'0 0 160 136');
}
