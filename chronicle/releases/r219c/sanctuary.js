import {ruinEncounterReceipt} from './ruin-encounters.js';
// Permanent structures belong to the sanctuary's physical carryover record.
// A single purchase per facility; landing benefits are delivered once per
// newly entered world, never on save/reopen, a fork, or a repeated function call.
export const FACILITIES=Object.freeze({
 observatory:Object.freeze({name:'Cartographer’s observatory',cost:2,art:0,benefit:'Reveal one additional ring of land on each new arrival.'}),
 archive:Object.freeze({name:'Sanctuary archive',cost:3,art:1,benefit:'Begin every new jump with 12 extra science.'}),
 supply:Object.freeze({name:'Supply house',cost:2,art:2,benefit:'Begin each jump with 18 extra gold; restore gear for gems.'}),
});
export const TROPHIES=Object.freeze({
 gate:Object.freeze({name:'Gatewalker',detail:'Completed a dimensional expedition.',icon:'gate'}),
 cache:Object.freeze({name:'Hidden chamber',detail:'Recovered a deeper cache or completed a ruin encounter.',icon:'cache'}),
 craft:Object.freeze({name:'Gemsmith',detail:'Enhanced a real item with a Chrono gem.',icon:'gem'}),
 star:Object.freeze({name:'Star Cartographer',detail:'Completed a Celestial Atlas.',art:'trophy-star-cartographer-v172.webp'}),
 worldsmith:Object.freeze({name:'Worldsmith',detail:'Completed two distinct worlds. Replace a gear socket for one gem; no charge refill.',art:'trophy-worldsmith-v183.webp'}),
});
const keys=(list,table)=>Array.isArray(list)?[...new Set(list.filter(k=>typeof k==='string'&&Object.hasOwn(table,k)))]:[];
export function normalizeSanctuary(home){
 return {facilities:keys(home?.facilities,FACILITIES),trophies:keys(home?.trophies,TROPHIES)};
}
// A receipt is earned by the real completion reducer, not inferred from a
// captured building, a queued project, a forecast or a final score.
export function starTrophyReceipt(s){
 const q=s?.sanctuaryStarReceipt;
 return s?.sanctuaryStar===1&&q?.project==='celestial'&&Number.isInteger(q.turn)&&q.turn>0&&q.turn<=s.turn&&Number.isInteger(q.tile)&&q.tile>=0&&typeof q.city==='string'&&!!q.city.trim()?q:null;
}
export function recordStarTrophy(s,c,project){
 if(project!=='celestial'||s.sanctuaryStar!==1||s.factionName||starTrophyReceipt(s)||s.backpack?.sanctuary?.trophies?.includes('star')||!c.buildings.includes(project))return false;
 s.sanctuaryStarReceipt={project,turn:s.turn,city:c.name,tile:c.tile};return true;
}
export function sanctuaryProgress(s,owned=[]){
 const home=normalizeSanctuary(s.backpack?.sanctuary),found=new Set(home.trophies);
 if(s.expeditions?.some(x=>typeof x.world==='string'&&typeof x.artifact==='string'&&x.artifact.length>0&&Number.isInteger(x.choice)&&x.choice>=0))found.add('gate');
 if(s.fieldFinds?.some(q=>q.key?.startsWith('ruin:')&&Number.isInteger(q.choice)&&Number.isInteger(q.turn)&&Number.isInteger(q.resolved)&&((Number.isInteger(q.searchTurn)&&q.searchTurn>=q.turn&&q.resolved>q.searchTurn)||(ruinEncounterReceipt(q)?.ready??Infinity)<=q.resolved)))found.add('cache');
 if(owned.some(x=>x.socket))found.add('craft');
 if(starTrophyReceipt(s))found.add('star');
 return {...home,trophies:Object.keys(TROPHIES).filter(k=>found.has(k))};
}
export const hasSanctuary=home=>!!(home?.facilities?.length||home?.trophies?.length);
export function applySanctuaryLanding(G,s){
 if(!s.landing&&![1,2].includes(s.cityless?.version)||s.turn!==1||s.sanctuaryArrival)return false;
 const home=normalizeSanctuary(s.backpack?.sanctuary);if(!home.facilities.length)return false;
 const effects={gold:0,science:0,revealed:0};
 if(home.facilities.includes('supply')){s.gold+=18;effects.gold=18}
 if(home.facilities.includes('archive')){s.science+=12;effects.science=12}
 if(home.facilities.includes('observatory')){
  const geo=G.geometryOf(s),tile=G.originTile(s),seen=new Set(s.explored);
  // Respect any mastery-derived larger initial radius. At most one additional
  // ring is added, around the actual landing, not the whole map.
  let radius=0;while(radius<geo.w+geo.h&&geo.around(tile,radius+1).every(k=>seen.has(k))){
   if(geo.around(tile,radius+1).length===geo.n)break;radius++;
  }
  const before=seen.size;for(const k of geo.around(tile,radius+1))seen.add(k);
  effects.revealed=seen.size-before;s.explored=[...seen].sort((a,b)=>a-b);
 }
 s.sanctuaryArrival={version:1,facilities:[...home.facilities],effects};return true;
}

// The restored courtyard is a visual receipt of the existing three permanent
// purchases. It is derived, not stored, so every old save and replay stays
// correct, any construction order works, and no new currency or upkeep exists.
const SANCTUARY_SCENES=Object.freeze([
 Object.freeze({title:'A quiet refuge',art:'atlas-sanctuary-v107.webp'}),
 Object.freeze({title:'The first restoration',art:'atlas-sanctuary-stage1-v142.webp'}),
 Object.freeze({title:'A growing haven',art:'atlas-sanctuary-stage2-v142.webp'}),
 Object.freeze({title:'The sanctuary restored',art:'atlas-sanctuary-stage3-v142.webp'})
]);
export function sanctuaryScene(home){const level=normalizeSanctuary(home).facilities.length;return {level,...SANCTUARY_SCENES[level]}}
