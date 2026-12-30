// Original dialogue, first pilot: thirty lines and the check that each one is
// true when it shows. Nothing loads this file yet, and nothing here draws,
// notifies, plays a sound, or changes a state.
//
// To add a line: a new id that never changes, who speaks, a trigger from the
// event words of atlas-dialogue.js, and every fact the sentence leans on. If it
// needs a fact that isn't in FACTS, add the fact first: a line whose fact is
// unknown stays silent. `world` and `era` are optional limits. `source` names
// the old book a line answers; the wording is always our own.
const line=(id,speaker,trigger,facts,text,extra={})=>Object.freeze({id,speaker,trigger,facts:Object.freeze(facts),text,...extra});
const book=(world,title,year)=>({world,source:Object.freeze({title,year})});
export const DIALOGUE=Object.freeze([
 // Atlas, to herself
 line('atlas-arrival-ancestors','atlas','arrival',['arrived'],'Everyone I meet here is somebody’s ancestor, so I had better be polite.'),
 line('atlas-foundation-visitor','atlas','foundation',['cities:1'],'I was only ever a visitor in grander cities than this one.'),
 line('atlas-expansion-news','atlas','expansion',['cities:2'],'One city is always waiting for news of the other now.'),
 line('atlas-gate-marks','atlas','gate',['gates:1'],'Somebody cut these marks deep, as if they expected to be forgotten.'),
 line('atlas-gate-same','atlas','gate',['gates-from:2'],'Every gate opens the same way, and that is what worries me.'),
 line('atlas-medicine-child','atlas','research',['learned:medicine'],'No book will ever say which child lived because of this.'),
 line('atlas-writing-memoirs','atlas','writing',['learned:writing'],'My memoirs would make poor history here, since most of it has not happened.'),
 line('atlas-survival-sit','atlas','survival',['atlas-hurt'],'I told them it was nothing, and then I had to sit down.'),
 line('atlas-peace-quiet','atlas','peace',['truce','no-war'],'I keep listening for whatever is going to end this quiet.'),
 line('atlas-electricity-switch','atlas','electricity',['learned:electricity'],'One glowing wire was enough to make me homesick for a light switch.'),
 // The four people Atlas can bring home, each named by the world they came from
 line('elian-joins','companion:eloi','eloi',['road:2'],'We had all forgotten who mends things, so I decided it would be me.',book('eloi','The Time Machine',1895)),
 line('elian-mastery','companion:eloi','companion',['own-mastery'],'I would have stopped sooner if the first one had been any good.'),
 line('mara-joins','companion:plateau','plateau',['road:2'],'I counted the footprints going in and would rather not count them again.',book('plateau','The Lost World',1912)),
 line('mara-mastery','companion:plateau','companion',['own-mastery'],'My old maps only ever showed the way home.'),
 line('sera-joins','companion:barsoom','barsoom',['road:2'],'On my world no water is wasted, so forgive me for staring at rain.',book('barsoom','A Princess of Mars',1912)),
 line('sera-mastery','companion:barsoom','companion',['own-mastery'],'An engineer is only someone who has been wrong about water many times.'),
 line('idris-joins','companion:roc','roc',['road:2'],'The sea kept my ship and you kept me, so tell me where to stand.',book('roc','The Arabian Nights',null)),
 line('idris-peace','companion:roc','peace',['truce','no-war'],'I would sooner be bored beside you than brave on my own.'),
 // Another ruler, about what has just passed between the two civilizations
 line('rival-war-counted','rival','war',['they-declared'],'We counted your soldiers twice before we sent this, and then we counted ours.'),
 line('rival-war-conversation','rival','war',['you-declared'],'We had hoped for a longer conversation, but we can hear you clearly.'),
 line('rival-peace-mothers','rival','peace',['truce'],'Our mothers would have signed this on the first day.'),
 line('rival-peace-gold','rival','peace',['truce','paid-truce'],'We will take the gold, although the quiet was worth more to us.'),
 line('rival-trade-scholars','rival','trade',['treaty:knowledge'],'Send us the scholars who argue, because we have plenty who agree.'),
 line('rival-trade-merchants','rival','trade',['treaty:commerce'],'Our merchants trust you already, but the rest of us need longer.'),
 // What Atlas really brought back through a gate: each line needs its own road
 line('gate-hollow-coastline','atlas','hollow',['road:0'],'No sailor will ever believe the coastline I drew down there.',book('hollow','Journey to the Centre of the Earth',1864)),
 line('gate-wonderland-clock','atlas','wonderland',['road:2'],'The crooked clock was not broken, only badly outnumbered.',book('wonderland','Alice’s Adventures in Wonderland',1865)),
 line('gate-atlantis-grain','atlas','atlantis',['road:2'],'I carried the grain out first, since nobody has ever eaten bronze.',book('atlantis','Critias','fourth century BCE')),
 line('gate-selenite-lenses','atlas','selenite',['road:0'],'Their lenses all point at Earth, and I would like to know since when.',book('selenite','The First Men in the Moon',1901)),
 line('gate-erewhon-machines','atlas','erewhon',['road:0'],'Their book about machines made me look twice at everything I carry.',book('erewhon','Erewhon',1872)),
 line('gate-purple-readings','atlas','purple',['road:0'],'There was nobody left to check my copy of the readings.',book('purple','The Purple Cloud',1901))
]);

const foes=s=>(s.rivals||[]).filter(r=>r.war&&!r.defeated),rivalOf=(s,m)=>Number.isInteger(m.rival)?s.rivals?.[m.rival]:null;
const underTruce=(s,r)=>!!r&&!r.war&&!r.defeated&&(r.peaceUntil||0)>s.turn;
const PEOPLE=s=>new Set((s.units||[]).map(u=>u.companion).filter(Boolean));
const treaty=(s,m)=>{const r=rivalOf(s,m);return r?.treaty&&!r.war?r.tradeType||'standard':null};
const logged=(s,turn,test)=>(s.log||[]).some(l=>l.turn===turn&&test(l.text));
const crisis=(s,h,id)=>!!h&&(id==='begun'?s.turn<=h.ends:id==='over'?s.turn>h.ends:h.choice===id);
// What a line may lean on. Each is read from the player's own state and the
// moment itself, never from the map, another branch, or what a rival knows.
// A name can take one value after a colon.
export const FACTS=Object.freeze({
 arrived:s=>!!s.arrival,
 cities:(s,m,n)=>(s.cities||[]).length===Number(n),
 gates:(s,m,n)=>(s.attunedGates||[]).length===Number(n),
 'gates-from':(s,m,n)=>(s.attunedGates||[]).length>=Number(n),
 // The discovery of this very moment, earned here and not known on arrival.
 learned:(s,m,id)=>!s.landing&&m.tech===id&&(s.techs||[]).indexOf(id)>=(s.openingTechBase??0),
 'atlas-hurt':s=>(s.units||[]).some(u=>u.type==='traveler'&&(u.hp??100)<=35),
 // Which of a world's three choices Atlas took.
 road:(s,m,n,l)=>m.world===l.world&&(s.expeditions||[]).some(e=>e.world===l.world&&e.choice===Number(n)),
 'own-mastery':(s,m,_,l)=>m.companion===l.speaker.split(':')[1]&&(s.units||[]).some(u=>u.companion===m.companion&&u.mastered),
 truce:(s,m)=>underTruce(s,rivalOf(s,m)),
 // The newest armistice with this ruler had a price. The chronicle runs newest first.
 'paid-truce':(s,m)=>{const r=rivalOf(s,m),l=r&&(s.log||[]).find(l=>l.text.startsWith('Armistice with '+r.name+' · '));return !!l&&l.text.includes(' gold · ')},
 'no-war':s=>!foes(s).length,
 'they-declared':(s,m)=>{const r=rivalOf(s,m);return !!r?.war&&logged(s,r.warSince,t=>t===r.name+' declares war.')},
 'you-declared':(s,m)=>{const r=rivalOf(s,m);return !!r?.war&&logged(s,r.warSince,t=>t==='War declared on '+r.name+'.')},
 treaty:(s,m,kind)=>treaty(s,m)===kind,
 'treaty-any':(s,m)=>!!treaty(s,m),
 'at-war':s=>!!foes(s).length,
 'cities-from':(s,m,n)=>(s.cities||[]).length>=Number(n),
 'discoveries-from':(s,m,n)=>!s.landing&&!!m.tech&&(s.techs||[]).includes(m.tech)&&s.techs.length-(s.openingTechBase??0)>=Number(n),
 with:(s,m,id)=>PEOPLE(s).has(id),
 'mastery-of':(s,m,id)=>m.companion===id&&(s.units||[]).some(u=>u.companion===id&&u.mastered),
 built:(s,m,id)=>m.work===id&&(s.cities||[]).some(c=>c.buildings?.includes(id)),
 route:(s,m,kind)=>m.route===kind&&(kind==='sea'?!!s.maritimeTrade:!!s.domesticTrade&&(s.domesticTrade.kind==='rail')===(kind==='rail')),
 civic:(s,m,id)=>m.civic===id&&!!s.culture?.completed?.includes(id),
 kept:(s,m,id)=>{const v=s.vows?.last;return m.vow===id&&v?.kind===id&&v.kept===true},
 'vow-kept':(s,m)=>!!m.vow&&s.vows?.last?.kind===m.vow&&s.vows.last.kept===true,
 'vow-broken':(s,m)=>!!m.vow&&s.vows?.last?.kind===m.vow&&s.vows.last.kept===false,
 order:(s,m,mode)=>m.order===mode&&(s.commandMoments||[]).some(q=>q.mode===mode),
 // Taken by the ruler the moment names, and still theirs.
 'city-lost':(s,m)=>m.city!==undefined&&(s.cities||[]).length>0&&(s.rivals||[]).some(r=>r.cities?.some(c=>c.id===m.city)),
 won:s=>/victory/.test(s.victory||s.campaign?.achieved||''),
 earth:(s,m,id)=>s.scenario?.parallel===id,
 // The two dated crises: under way, past, or the choice the council made.
 harvest:(s,m,id)=>crisis(s,s.harvestCrisis,id),
 rome:(s,m,id)=>crisis(s,s.romanCrisis,id)
});
// Nobody speaks who isn't there: Atlas and her companions have to be alive in
// this timeline, and a ruler has to be the one the moment is about.
function present(l,s,m){
 if(l.speaker==='atlas')return (s.units||[]).some(u=>u.type==='traveler');
 if(l.speaker==='rival'){const r=rivalOf(s,m);return !!r&&!r.defeated&&!r.unavailable}
 const [kind,id]=l.speaker.split(':');return kind==='companion'&&(s.units||[]).some(u=>u.companion===id)
}
export function lineHolds(l,s,m){
 return l.trigger===m.trigger&&(!l.era||s.scenario?.era===l.era)&&(!l.world||m.world===l.world)&&present(l,s,m)&&
  l.facts.every(f=>{const [name,value]=f.split(':');return Object.hasOwn(FACTS,name)&&!!FACTS[name](s,m,value,l)})
}
function hash(text){let h=2166136261;for(const c of String(text))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,0x45d9f3b);return (h^h>>>16)>>>0}
// Lines by trigger, worked out once for a list.
export function indexLines(lines){const by=new Map();for(const l of lines){if(!by.has(l.trigger))by.set(l.trigger,[]);by.get(l.trigger).push(l)}return by}
const PILOT=indexLines(DIALOGUE);
export const QUIET_TURNS=3;
// At most one line for a moment, none for QUIET_TURNS after the last, and none
// twice. The caller keeps `seen` (line ids) and `lastTurn`. The world's seed
// decides, so a reload or a second device hears the same voice, and a new line
// in the list only ever changes a choice by winning it. `lines` is the pilot
// unless the caller has loaded more: indexLines([...DIALOGUE,...COMPANION_LINES]).
export function pickLine(s,m,{seen=new Set(),lastTurn=-Infinity,lines=PILOT}={}){
 if(!s||!m||m.turn-lastTurn<QUIET_TURNS)return null;
 let best=null,low=Infinity;
 for(const l of lines.get(m.trigger)||[]){if(seen.has(l.id)||!lineHolds(l,s,m))continue;const h=hash(s.seed+':'+l.id);if(h<low){low=h;best=l}}
 return best
}
// A moment is {trigger, turn} plus what it is about: tech, world, companion or
// rival (its place in s.rivals). This reads one from a Watch event. Routine
// events, and any this file has no word for, give null.
const TECH_WORDS=['writing','astronomy','electricity'];
export function momentOf(event,s){
 const {kind,turn}=event||{},about=()=>{const i=(s.rivals||[]).findIndex(r=>event.leader?r.leaderId===event.leader:event.title===r.name+' declares war'||!!event.title?.endsWith(' with '+r.name));return i<0?{}:{rival:i}};
 if(kind==='dimension')return {trigger:event.world,turn,world:event.world};
 if(kind==='research')return {trigger:TECH_WORDS.includes(event.tech)?event.tech:'research',turn,tech:event.tech};
 if(kind==='companion-mastery')return {trigger:'companion',turn,companion:event.companion};
 if(kind==='foundation')return {trigger:s.cities.length>1?'expansion':'foundation',turn};
 if(kind==='gate')return {trigger:'gate',turn};
 if(kind==='peace')return {trigger:'peace',turn,...about()};
 if(kind==='trade'||kind==='resource-accord')return {trigger:'trade',turn,...about()};
 if(kind==='rival'&&event.title?.endsWith(' declares war'))return {trigger:'war',turn,...about()};
 return null
}
