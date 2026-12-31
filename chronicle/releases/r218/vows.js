import {urbanSitesEnabled,firstBuildingDeeds} from './urban-sites.js';
import {gamePace} from './pace.js?v=92-culture';
// Vows: one public promise at a time, sworn whenever a ruler likes and in the
// size they dare. Keep it and its gift lasts a while. Break it and every city
// feels it. Players, Watch and rivals share these functions; Sprout holds the numbers.
// State lives in one optional field, s.vows, so older saves need no change:
// {now:{kind,size,need,done,from,by,seen?}, gift:{kind,size,until}, recent:[kinds],
//  pace:{kind:n}, times:{kind:n}, renown, kept, broken, last:{kind,size,turn,kept,text},
//  mend:{total,given,from,by}} where mend is the cohesion a broken vow still owes back.
const vow=(name,deed,text,one,base,gift,extra={})=>Object.freeze({name,deed,text,one,base,gift,...extra});
export const VOWS=Object.freeze({
 soil:vow('Hands in the earth','Improve hexes','Improve # hexes','Improve a hex',3,'+1 food for every two improved hexes a city works, up to +3',{wide:true}),
 beams:vow('Roof beams','Finish buildings or megaprojects','Finish # buildings or megaprojects','Finish a building or megaproject',3,'+1 production for every three buildings in a city, up to +4',{wide:true}),
 kin:vow('A longer table','Grow your cities','Grow by # people','Grow by one person',4,'+1 gold for every three people in a city, up to +4',{wide:true}),
 doors:vow('New neighbours','Found cities','Found # cities','Found a city',1,'+3 production and +1 food in cities younger than {20} turns'),
 learn:vow('A question answered','Make discoveries','Make # discoveries','Make a discovery',1,'+1 science for each library, academy or printing house in a city, up to +3'),
 roads:vow('Open roads','Open trade with other civilizations','Open trade with # civilizations','Open trade with a civilization',1,'+2 gold in cities with a market or a harbor',{player:true}),
 edge:vow('The end of the map','Chart new hexes','Chart # new hexes','Chart a new hex',12,'+1 science for every two kinds of land beside a city, up to +3'),
 stones:vow('Through the stone','Return from other worlds','Return from # other worlds','Return from another world',1,'+1 science in the capital for each world visited, up to +6',{hero:true}),
 lamp:vow('A lamp in every window','Atlas calls on your cities','Atlas calls on # of your cities','Atlas calls on one of your cities',1.5,'+1 food and +1 science in every city',{hero:true}),
 drill:vow('Ready hands','Train companies of soldiers','Train # companies of soldiers','Train a company of soldiers',2,'+2 production in cities where a soldier stands'),
 watch:vow('The long watch','Keep a soldier in every city, turn after turn','Keep a soldier in every city for # turns','Keep a soldier in every city for a turn',3,'+2 gold in cities where a soldier stands'),
 hand:vow('Open hand','Give gold to other civilizations','Give # gold to other civilizations','Give gold to another civilization',0,'+2 gold in every city for each active treaty',{player:true})
});
export const VOW_SIZES=Object.freeze(['Small','Fair','Bold']);
const FIT={growth:['soil','kin'],industry:['beams','soil'],science:['learn','edge','stones'],expansion:['doors','edge'],commerce:['roads','hand','kin'],wonders:['beams','stones'],military:['drill','watch']};
// A slower campaign gets the same promise over a longer, calmer stretch.
export const vowScale=s=>gamePace(s).growth||1;
export const vowGiftText=(s,kind)=>VOWS[kind].gift.replace(/\{(\d+)\}/,(_,n)=>n*vowScale(s));
const young=(s,city)=>s.turn-(city.founded??0)<20*vowScale(s);
export const vowText=(kind,n)=>n===1?VOWS[kind].one:VOWS[kind].text.replace('#',n);
export const vowsOf=s=>s?.vows||{};
export const vowTimes=(s,kind)=>vowsOf(s).times?.[kind]||0;
export const activeVow=s=>VOWS[s?.vows?.now?.kind]?s.vows.now:null;
export const vowGift=(s,turn=s.turn+1)=>VOWS[s?.vows?.gift?.kind]&&s.vows.gift.until>=turn?s.vows.gift:null;
export function vowTerms(engine,s,kind,size){
 const [prestige,gift,kept,broken,term]=engine.runPolicy('vow-terms',size),scale=vowScale(s);
 return {prestige:engine.runPolicy('vow-fame',[prestige,vowTimes(s,kind)]),gift:gift*scale,kept,broken,term:term*scale}
}
// A wider world has more to chart: twice as much on Large, three times on Grand.
const worldSpan=s=>Math.max(1,Math.round((s.world?.w||15)/15));
export function vowNeed(engine,s,kind,size){
 return kind==='hand'?engine.runPolicy('vow-gold',[s.gold,size]):engine.runPolicy('vow-need',[VOWS[kind].base*(kind==='edge'?worldSpan(s):1),size,!!VOWS[kind].wide,s.cities.length])
}
const guardedBy=(s,city,military)=>s.units.some(u=>u.tile===city.tile&&u.type!=='traveler'&&military(u));
// What one city receives, from its own surroundings rather than a flat bonus.
export function vowGiftYield(engine,s,map,city,worked,near,treaties,military,kind){
 return engine.runPolicy('vow-gift',[kind,worked.filter(k=>s.improvements[k]).length,city.buildings.length,young(s,city),city.pop,
  new Set(near.map(k=>map[k].terrain)).size,city.id===s.cities[0]?.id,(s.expeditions||[]).length,guardedBy(s,city,military),treaties,
  ['library','academy','press'].filter(b=>city.buildings.includes(b)).length,city.buildings.includes('market')||city.buildings.includes('harbor')])
}
// Forecasts may reuse a city's economy only while the facts behind its gift hold.
export function vowGiftKey(s,city,military,atTurn=s.turn){
 const gift=vowGift(s,atTurn);return gift?[gift.kind,young(s,city),guardedBy(s,city,military)]:0
}
// Everything offered can still be done: room holds how much of each deed is left.
export function vowOffers(engine,s,room){
 if(!s.cities.length||s.victory||activeVow(s))return [];
 const hero=s.units.some(u=>u.type==='traveler'),{last,recent:made=[]}=vowsOf(s);
 // The last two wait their turn, unless a whole term has passed without a vow.
 const recent=last&&s.turn-last.turn>=vowTerms(engine,s,'soil',0).term?[]:made;
 return Object.keys(VOWS).filter(k=>!recent.includes(k)&&(!VOWS[k].hero||hero)&&(!VOWS[k].player||!s.factionName)).flatMap(kind=>{
  const sizes=VOW_SIZES.map((_,size)=>({size,need:vowNeed(engine,s,kind,size)})).filter((q,i,all)=>q.need<=(room[kind]??0)&&all.findIndex(v=>v.need===q.need)===i);
  return sizes.length?[{kind,sizes}]:[]
 })
}
export function swearVow(engine,s,room,kind,size){
 const pick=vowOffers(engine,s,room).find(q=>q.kind===kind)?.sizes.find(q=>q.size===size);if(!pick)return null;
 const {term}=vowTerms(engine,s,kind,size),now={kind,size,need:pick.need,done:0,from:s.turn,by:s.turn+term,...(kind==='lamp'?{seen:[]}:{})};
 s.vows={...vowsOf(s),now,recent:[kind,...(vowsOf(s).recent||[])].slice(0,2)};return now
}
const trading=r=>!!r?.treaty&&!r.war&&!r.defeated;
// Read deeds from the actual change between two snapshots. Captured cities,
// gifts of units and another civilization's work never count.
export function vowDeeds(old,s,action,military){
 const deeds={},add=(k,n)=>{if(n>0)deeds[k]=(deeds[k]||0)+n};
 if(action.type==='improve')add('soil',1);
 if(action.type==='settle')add('doors',1);
 if(action.type==='vow-give')add('hand',action.gold);
 add('learn',s.techs.length-old.techs.length);
 if(!s.factionName)add('roads',s.rivals.filter((r,j)=>trading(r)&&!trading(old.rivals[j])).length);
 add('edge',s.explored.length-old.explored.length);
 add('stones',(s.expeditions||[]).length-(old.expeditions||[]).length);
 if(action.type==='turn'||action.type==='buy-buildings'){
  const cities=new Map(old.cities.map(c=>[c.id,c])),units=new Set(old.units.map(u=>u.id));
  for(const c of s.cities){const before=cities.get(c.id);if(before){add('beams',urbanSitesEnabled(s)?firstBuildingDeeds(before,c):c.buildings.length-before.buildings.length);if(action.type==='turn')add('kin',c.pop-before.pop)}}
  if(action.type==='turn'){add('drill',s.units.filter(u=>!units.has(u.id)&&military(u)).length);
  if(s.cities.length&&s.cities.every(c=>guardedBy(s,c,military)))add('watch',1)}
 }
 return deeds
}
function atlasCalls(s){
 const hero=s.units.find(u=>u.type==='traveler'),city=hero&&s.cities.find(c=>c.tile===hero.tile);return city?.id??null
}
function cohesion(s,society,n){const b=society(s),next=Math.max(0,Math.min(100,b.cohesion+n));s.society={...b,cohesion:next};return next-b.cohesion}
// What a broken vow cost comes back a little each turn, all of it within one term.
function heal(s,v,society){
 const m=v.mend;if(!m)return;const due=Math.floor(m.total*Math.min(1,(s.turn-m.from)/(m.by-m.from)));
 if(due>m.given)cohesion(s,society,due-m.given);if(s.turn>=m.by)delete v.mend;else v.mend={...m,given:Math.max(due,m.given)}
}
// Mutates the working copy inside the shared transition. tell(text) logs.
export function advanceVows(engine,old,s,action,{military,society,tell}){
 const deeds=vowDeeds(old,s,action,military),turn=action.type==='turn',now=activeVow(s);
 if(now?.kind==='lamp'){const id=atlasCalls(s);if(id!==null&&!now.seen.includes(id)){now.seen=[...now.seen,id];deeds.lamp=1}}
 if(!s.vows&&!Object.keys(deeds).length)return;
 const v=s.vows={...vowsOf(s)},pace={...v.pace},fade=.15/vowScale(s);
 // A fading memory of the recent rate of each deed, for rulers who plan ahead.
 for(const k of Object.keys(deeds))if(k!=='hand')pace[k]=(pace[k]||0)+deeds[k]*fade;
 for(const k of Object.keys(pace)){pace[k]=Math.round((turn?pace[k]*(1-fade):pace[k])*1000)/1000;if(pace[k]<.02)delete pace[k]}
 v.pace=pace;
 if(turn&&v.gift&&v.gift.until<s.turn)v.gift=null;
 if(turn)heal(s,v,society);
 if(!now)return;
 now.done=Math.min(now.need,now.done+(deeds[now.kind]||0));
 const kept=now.done>=now.need;if(!kept&&s.turn<=now.by)return;
 const t=vowTerms(engine,s,now.kind,now.size),name=VOWS[now.kind].name,text=vowText(now.kind,now.need);
 v.now=null;v.last={kind:now.kind,size:now.size,turn:s.turn,kept,text};
 if(kept){
  v.kept=(v.kept||0)+1;v.times={...v.times,[now.kind]:vowTimes(s,now.kind)+1};v.renown=(v.renown||0)+t.prestige;v.gift={kind:now.kind,size:now.size,until:s.turn+t.gift};cohesion(s,society,t.kept);
  tell('A vow kept · '+name+' · +'+t.prestige+' prestige, +'+t.kept+' cohesion. '+vowGiftText(s,now.kind)+' for '+t.gift+' turns.')
 }else{
  const lost=-cohesion(s,society,-engine.runPolicy('vow-wound',[t.broken,now.done,now.need])),owed=v.mend?v.mend.total-v.mend.given:0;
  v.broken=(v.broken||0)+1;v.mend={total:owed+lost,given:0,from:s.turn,by:s.turn+t.term};
  tell('A vow broken · '+name+' · '+now.done+' of '+now.need+'. −'+lost+' cohesion, healed by turn '+v.mend.by+'.')
 }
}
export const vowRenown=s=>s?.vows?.renown||0;
export const vowWord=(engine,s)=>s?.vows?.kept||s?.vows?.mend?engine.runPolicy('vow-word',[s.vows.kept||0,s.vows.mend?1:0]):0;
// Rulers promise only what they already do often enough, or can spare. They let
// the opening pass in peace first.
// Every kind this ruler's own recent work could keep, with its best size, best first.
export function vowRanks(engine,s,room,focus,giftValue,training=0,posted=false){
 const scale=vowScale(s),ranks=[];if(activeVow(s)||s.turn<6*scale)return ranks;
 const pace=vowsOf(s).pace||{};
 for(const {kind,sizes} of vowOffers(engine,s,room)){
  let best=null;const value=giftValue(kind),fit=FIT[focus]?.includes(kind)?3:0;
  for(const {size,need} of sizes){
   const t=vowTerms(engine,s,kind,size),rate=kind==='hand'?Math.max(0,s.gold-150*scale)/t.term:kind==='lamp'?s.cities.length/t.term*1.25:kind==='drill'?Math.max(training,pace.drill||0):kind==='watch'&&posted?.9:pace[kind]||0;
   const worth=engine.runPolicy('vow-worth',[t.prestige,t.gift,value,rate,t.term,need,fit]);
   if(worth>0&&(!best||worth>best.worth))best={kind,size,need,worth}
  }
  if(best)ranks.push(best)
 }
 return ranks.sort((a,b)=>b.worth-a.worth)
}
