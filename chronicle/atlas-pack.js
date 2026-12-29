// A pack holds six physical spaces, not an unlimited equipment ledger.
// Loot is grounded in immutable, already-completed discoveries. Its claim
// receipt lives in that world's snapshot; only chosen packed gear crosses.
import {relicFamily} from './dimensions.js?v=96-journeys';
export const PACK_CAPACITY=6;
export const GEAR=Object.freeze({
 pulse:Object.freeze({name:'Emergency pulse',rarity:'Rare',size:2,max:2,icon:'✧',detail:'Deal 60 damage to a hostile unit within two hexes. No retaliation. One charge, all remaining moves.'}),
 salve:Object.freeze({name:'Healing kit',rarity:'Common',size:1,max:2,icon:'✚',detail:'Restore up to 40 Atlas HP. One charge and one move.'}),
 lens:Object.freeze({name:'Star lens',rarity:'Uncommon',size:1,max:2,icon:'◉',detail:'Reveal land within four hexes. One charge and one move.'}),
 folio:Object.freeze({name:'Scholar’s folio',rarity:'Rare',size:2,max:1,icon:'▤',detail:'Recover 30 science after settling a city. One charge and one move.'}),
 forge:Object.freeze({name:'Artificer’s tools',rarity:'Uncommon',size:2,max:2,icon:'⚒',detail:'Add 24 production to the capital. One charge and one move.'}),
 compass:Object.freeze({name:'Wayfarer compass',rarity:'Rare',size:2,max:2,icon:'✥',detail:'Restore Atlas’s movement for this turn. One charge.'}),
 ward:Object.freeze({name:'Guardian charm',rarity:'Legendary',size:3,max:1,icon:'◇',detail:'Protect Atlas through the next turn and restore 30 HP. One charge and one move.'}),
});
const seed=s=>Number.isSafeInteger(s.seed)?s.seed:0;
const make=(id,type,source)=>({id,type,charges:GEAR[type].max,source});
export function firstPack(s){
 return [make('starter:'+seed(s)+':pulse','pulse','Original expedition'),make('starter:'+seed(s)+':salve','salve','Original expedition')];
}
const claims=s=>Array.isArray(s.backpack?.claimed)?s.backpack.claimed:[];
const validId=id=>typeof id==='string'&&id.length>0&&id.length<=160;
const validItem=x=>x&&validId(x.id)&&typeof x.type==='string'&&Object.hasOwn(GEAR,x.type)&&Number.isInteger(x.charges)&&x.charges>0&&x.charges<=GEAR[x.type].max;
export function packItems(s){
 if(!s||!s.units?.some(u=>u.type==='traveler')&&!s.backpack&&!s.arrival)return [];
 const supplied=Array.isArray(s.backpack?.items)?s.backpack.items:firstPack(s),items=[],seen=new Set();
 let used=0;
 for(const x of supplied){if(!validItem(x)||seen.has(x.id)||used+GEAR[x.type].size>PACK_CAPACITY)continue;seen.add(x.id);used+=GEAR[x.type].size;items.push({id:x.id,type:x.type,charges:x.charges,source:typeof x.source==='string'?x.source.slice(0,160):'Recovered gear'})}
 return items;
}
export function stashItems(s){
 const items=[],seen=new Set(packItems(s).map(x=>x.id));
 for(const x of Array.isArray(s.backpack?.stash)?s.backpack.stash:[]){if(!validItem(x)||seen.has(x.id))continue;seen.add(x.id);items.push({id:x.id,type:x.type,charges:x.charges,source:typeof x.source==='string'?x.source.slice(0,160):'Recovered gear'})}
 return items;
}
export const slotsUsed=items=>items.reduce((n,x)=>n+(GEAR[x.type]?.size||0),0);
const fieldGear=Object.freeze({caravan:'salve',archive:'folio',workshop:'forge',observatory:'lens',crossroads:'compass',horizon:'forge',exchange:'folio',testament:'ward'});
const expeditionGear=Object.freeze({guardian:'ward',artificer:'forge',scholar:'folio',wayfinder:'compass'});
export function packLoot(s){
 if(!s.units?.some(u=>u.type==='traveler')&&!s.arrival)return [];
 const seen=new Set([...claims(s),...packItems(s).map(x=>x.id),...stashItems(s).map(x=>x.id)]),out=[];
 const add=(source,type,label)=>{if(!Object.hasOwn(GEAR,type))return;const id='loot:'+seed(s)+':'+source;if(!validId(id)||seen.has(id))return;seen.add(id);out.push(make(id,type,label))};
 for(const q of s.fieldFinds||[])if(q.resolved!==undefined&&q.key&&Object.hasOwn(fieldGear,q.kind))add('field:'+q.key,fieldGear[q.kind],'Field discovery');
 for(const q of s.expeditions||[])if(q.world&&Number.isInteger(q.choice))add('world:'+q.world,expeditionGear[relicFamily(q.world,q.choice)]||'lens',q.artifact||'Gate expedition');
 return out;
}
function store(s,items,claimed=claims(s),stash=stashItems(s)){s.backpack={version:1,items,stash,claimed:[...new Set(claimed)].filter(validId)}}
export function packTake(s,id){
 const items=packItems(s),loot=packLoot(s).find(x=>x.id===id);
 if(!loot)return 'That discovery is no longer available.';
 if(slotsUsed(items)+GEAR[loot.type].size>PACK_CAPACITY)return 'The pack is full. Leave or use an item first.';
 store(s,[...items,loot],[...claims(s),loot.id]);return '';
}
export function packDiscard(s,id){
 const items=packItems(s);if(!items.some(x=>x.id===id))return 'That item is not in the pack.';
 const item=items.find(x=>x.id===id);store(s,items.filter(x=>x.id!==id),claims(s),[...stashItems(s),item]);return '';
}
export function packSpend(s,id){
 const items=packItems(s),item=items.find(x=>x.id===id);if(!item)return false;
 item.charges--;store(s,items.filter(x=>x.charges>0));return true;
}
// At each gate all discovered gear can be stored at the sanctuary. Choose
// which physical six spaces travel; a completed crossing does not refill.
export function packTravelOptions(s){
 return [...packItems(s).map(x=>({...x,packed:true})),...stashItems(s).map(x=>({...x,packed:false})),...packLoot(s).map(x=>({...x,packed:false}))];
}
export function packTravelPlan(s,selected){
 const all=packTravelOptions(s),wanted=Array.isArray(selected)?new Set(selected):new Set(all.filter(x=>x.packed).map(x=>x.id));
 if([...wanted].some(id=>!all.some(x=>x.id===id)))return {error:'A chosen item is no longer available.'};
 const clean=({packed,...item})=>item,items=all.filter(x=>wanted.has(x.id)).map(clean),stash=all.filter(x=>!wanted.has(x.id)).map(clean);
 if(slotsUsed(items)>PACK_CAPACITY)return {error:'Only six backpack spaces can cross the gate.'};
 return {items,stash,error:''};
}
export function installTravelPack(s,items,stash=[]){store(s,items,[],stash)}
// Read-only, same conditions in preview and reducer. A pulse never targets
// cities, uncontacted enemies or civilians; it is a fictional emergency item.
export function packTargets(G,s,hero){
 if(!hero?.mp||s.victory)return [];
 const {distance}=G.geometryOf(s),seen=G.knownTiles(s);
 return s.rivals.flatMap((r,j)=>!r.war?[]:(r.units||[]).filter(u=>G.isMilitary(u)&&G.health(u)>0&&seen.has(u.tile)&&distance(hero.tile,u.tile)<=2).map(u=>({rival:j,id:u.id,tile:u.tile,name:G.unitTitle(u),hp:G.health(u)})));
}
export function gearOffer(G,s,gear){
 const h=s.units.find(u=>u.type==='traveler');if(!h||s.victory||s.factionName)return {ready:false,reason:'Atlas must be present.'};
 if(gear.type==='compass')return {ready:h.mp<G.movement(h),reason:'Atlas already has full movement.'};
 if(!h.mp)return {ready:false,reason:'Atlas needs movement remaining.'};
 if(gear.type==='pulse'){const targets=packTargets(G,s,h);return {ready:!!targets.length,reason:'No hostile unit within range.',targets}}
 if(gear.type==='salve')return {ready:G.health(h)<100,reason:'Atlas is already at full HP.'};
 if(gear.type==='lens'){const seen=G.knownTiles(s);return {ready:G.geometryOf(s).around(h.tile,4).some(k=>!seen.has(k)),reason:'No unexplored land in range.'}}
 if(gear.type==='folio'||gear.type==='forge')return {ready:!!s.cities.length,reason:'Found a city first.'};
 if(gear.type==='ward')return {ready:!h.warded,reason:'Atlas is already warded.'};
 return {ready:false,reason:'Unknown item.'};
}
