// A sanctuary blueprint is knowledge, not a reusable consumable or another
// item in the physical stash. Only banked immutable chapter marks buy one.
import {lifetimeMarks} from './legacy-profile.js?v=99-harvest';
import {WEARABLES,passiveStats,sumEquipment,passiveDescription} from './equipment.js';
export const MARKS_PER_GEAR_POINT=8;
const node=(type,cost,requires=[])=>Object.freeze({type,cost,requires:Object.freeze(requires),name:WEARABLES[type].name,benefit:passiveDescription(passiveStats({type,rarity:WEARABLES[type].rarity}))});
// Capstones are one selected outfit, assembled from two real passive pieces.
const setNode=(type,name,artType,pieces,requires)=>Object.freeze({type,name,artType,cost:3,requires:Object.freeze(requires),pieces:Object.freeze(pieces),benefit:passiveDescription(sumEquipment(pieces.map(t=>({type:t,rarity:WEARABLES[t].rarity}))))});
export const GEAR_TREE_BRANCHES=Object.freeze([
 Object.freeze({id:'explorer',name:'Explorer',nodes:Object.freeze([node('wayfinder-hat',1),node('trail-boots',2,['wayfinder-hat']),setNode('pathfinder-kit','Pathfinder kit','survey-gloves',['wayfinder-hat','survey-gloves'],['trail-boots'])])}),
 Object.freeze({id:'protector',name:'Protector',nodes:Object.freeze([node('warden-gloves',1),node('traveller-coat',2,['warden-gloves']),setNode('pilgrim-kit','Pilgrim kit','pilgrim-mantle',['warden-gloves','pilgrim-mantle'],['traveller-coat'])])}),
 Object.freeze({id:'scholar',name:'Scholar',nodes:Object.freeze([node('scholar-brooch',1),node('archivist-hood',2,['scholar-brooch']),setNode('archive-kit','Archive kit','archivist-hood',['archivist-hood','scholar-brooch'],['archivist-hood'])])})
]);
const nodes=GEAR_TREE_BRANCHES.flatMap(b=>b.nodes),byType=Object.freeze(Object.fromEntries(nodes.map(q=>[q.type,q])));
export const gearTreeMode=s=>s?.gearTreeMode===1;
const lookup=t=>Object.hasOwn(byType,t)?byType[t]:null;
function clean(raw,earned){
 const held=new Set();let spent=0;
 for(const type of Array.isArray(raw?.unlocked)?raw.unlocked:[]){
  const q=lookup(type);if(!q||held.has(type)||q.requires.some(t=>!held.has(t))||spent+q.cost>earned)continue;
  held.add(type);spent+=q.cost;
 }
 return {held,spent,tree:{version:1,unlocked:[...held],selected:held.has(raw?.selected)?raw.selected:null}}
}
export function gearTreeStatus(archive){
 const enabled=archive?.saga?.parallel===true,marks=lifetimeMarks(archive),earned=enabled?Math.floor(marks/MARKS_PER_GEAR_POINT):0,
 {held,spent,tree}=clean(enabled?archive.saga.gearTree??archive.legacyProfile?.gearTree:null,earned),available=earned-spent,
 s=archive?.branches?.[archive.active]?.history?.at(-1),preparation=enabled&&!archive.saga.completed?.[archive.saga.active]&&gearTreeMode(s)&&(s.landing||s.cityless?.version===2)&&s.turn===1&&!s.gearTreeLocked;
 const rows=nodes.map(q=>{
  const owned=held.has(q.type),missing=q.requires.filter(t=>!held.has(t)),reason=owned?'Learned':!enabled?'Bank an expedition first':missing.length?'Requires '+missing.map(t=>lookup(t).name).join(' + '):q.cost>available?'Need '+(q.cost-available)+' more gear point'+(q.cost-available===1?'':'s'):'Ready to unlock';
  return {...q,owned,eligible:enabled&&!owned&&!missing.length&&available>=q.cost,reason,selected:tree.selected===q.type}
 });
 return {enabled,marks,earned,spent,available,nextAt:(earned+1)*MARKS_PER_GEAR_POINT,tree,preparation,current:s?.gearTreeArrival?.type??null,nodes:rows};
}
export function gearTreeWearables(s){
 const q=gearTreeMode(s)?lookup(s.gearTreeArrival?.type):null;
 return q?(q.pieces||[q.type]).map(type=>({type,rarity:WEARABLES[type].rarity})):[];
}
export function gearTreeBonuses(s){return sumEquipment(gearTreeWearables(s))}
// Only the archive's validated permanent points can install an outfit. A
// landing can choose before its first real order, never after moving/settling.
export function applyGearTreeLanding(s,archive){
 if(!gearTreeMode(s)||!s.landing&&![1,2].includes(s.cityless?.version)||s.turn!==1||s.gearTreeLocked)return false;
 const hero=s.units?.find(u=>u.type==='traveler');if(!hero)return false;
 const type=gearTreeStatus(archive).tree.selected;s.gearTreeArrival={version:1,type};
 hero.equipment=gearTreeBonuses(s);hero.mp=Math.min(hero.mp??0,3+hero.equipment.movement);
 return true
}
function change(G,archive,type,learn){
 const status=gearTreeStatus(archive),q=status.nodes.find(n=>n.type===type),bad=error=>({archive,error});
 if(!status.enabled)return bad('Bank an expedition first.');
 if(learn&&(!q||!q.eligible))return bad(q?.reason||'Unknown gear blueprint.');
 if(!learn&&type!==null&&(!q||!q.owned))return bad('Learn this blueprint first.');
 if(!learn&&status.tree.selected===type)return {archive,error:''};
 const tree={version:1,unlocked:learn?[...status.tree.unlocked,type]:status.tree.unlocked,selected:type};
 let next={...archive,saga:{...archive.saga,gearTree:tree}};
 if(status.preparation){const n=G.clone(G.current(next));if(applyGearTreeLanding(n,next))next=G.commit(next,G.freeze(n))}
 return {archive:next,error:''};
}
export const learnGearTree=(G,archive,type)=>change(G,archive,type,true);
export const selectGearTree=(G,archive,type)=>change(G,archive,type,false);
