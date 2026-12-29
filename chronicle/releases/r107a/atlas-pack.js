// A pack holds six physical spaces, not an unlimited equipment ledger.
// Loot is grounded in immutable, already-completed discoveries. Its claim
// receipt lives in that world's snapshot; only chosen packed gear crosses.
import {relicFamily} from './dimensions.js?v=96-journeys';
export const PACK_CAPACITY=6;
export const GEAR=Object.freeze({
 pulse:Object.freeze({name:'Emergency pulse',rarity:'Rare',size:2,max:2,power:60,icon:'✧',detail:'Deal 60 damage to a hostile unit within two hexes. No retaliation. One charge, all remaining moves.'}),
 salve:Object.freeze({name:'Healing kit',rarity:'Common',size:1,max:2,power:40,icon:'✚',detail:'Restore up to 40 Atlas HP. One charge and one move.'}),
 lens:Object.freeze({name:'Star lens',rarity:'Uncommon',size:1,max:2,power:4,icon:'◉',detail:'Reveal land within four hexes. One charge and one move.'}),
 folio:Object.freeze({name:'Scholar’s folio',rarity:'Rare',size:2,max:1,power:30,icon:'▤',detail:'Recover 30 science after settling a city. One charge and one move.'}),
 forge:Object.freeze({name:'Artificer’s tools',rarity:'Uncommon',size:2,max:2,power:24,icon:'⚒',detail:'Add 24 production to the capital. One charge and one move.'}),
 compass:Object.freeze({name:'Wayfarer compass',rarity:'Rare',size:2,max:2,icon:'✥',detail:'Restore Atlas’s movement for this turn. One charge.'}),
 ward:Object.freeze({name:'Guardian charm',rarity:'Legendary',size:3,max:1,power:30,ward:24,icon:'◇',detail:'Protect Atlas through the next turn and restore 30 HP. One charge and one move.'}),
});
const RARITIES=Object.freeze(['Common','Uncommon','Rare','Legendary']);
export const CHRONO_SOCKETS=Object.freeze({
 charged:Object.freeze({name:'Time cell',detail:'+1 charge now and maximum capacity'}),
 compact:Object.freeze({name:'Fold crystal',detail:'Uses one fewer pack space'}),
 potent:Object.freeze({name:'Echo gem',detail:'Strengthens the item’s effect'}),
});
const modifiers=Object.keys(CHRONO_SOCKETS);
const potential=type=>type!=='compass';
const legalAffix=(type,mod)=>modifiers.includes(mod)&&(mod!=='compact'||GEAR[type]?.size>1)&&(mod!=='potent'||potential(type));
const affixOf=x=>legalAffix(x.type,x.affix)?x.affix:null;
const socketOf=x=>legalAffix(x.type,x.socket)&&x.socket!==affixOf(x)?x.socket:null;
// Each physical item has one optional native affix and one socket. Effects
// are derived, not stored twice or independently changed by an imported save.
export function gearStats(x){
 const g=GEAR[x.type],affix=affixOf(x),socket=socketOf(x),mods=[affix,socket],charged=mods.includes('charged'),compact=mods.includes('compact'),potent=mods.includes('potent');
 const max=g.max+Number(charged),size=Math.max(1,g.size-Number(compact)),power=(g.power||0)+(potent?({pulse:15,salve:15,lens:1,folio:10,forge:10,ward:15}[x.type]||0):0),ward=(g.ward||0)+(potent&&x.type==='ward'?8:0);
 const rarity=RARITIES.includes(x.rarity)&&RARITIES.indexOf(x.rarity)>=RARITIES.indexOf(g.rarity)?x.rarity:g.rarity;
 const detail=({pulse:'Deal '+power+' damage to a hostile unit within two hexes. No retaliation. One charge, all remaining moves.',
 salve:'Restore up to '+power+' Atlas HP. One charge and one move.',
 lens:'Reveal land within '+power+' hexes. One charge and one move.',
 folio:'Recover '+power+' science after settling a city. One charge and one move.',
 forge:'Add '+power+' production to the capital. One charge and one move.',
 ward:'Protect Atlas through the next turn (+'+ward+' ward) and restore '+power+' HP. One charge and one move.'})[x.type]||g.detail;
 return {...g,rarity,max,size,power,ward,affix,socket,detail};
}
export const chronoGems=s=>Number.isSafeInteger(s.backpack?.gems)?Math.max(0,Math.min(4096,s.backpack.gems)):0;
// Seeded independently for quality, affix and gem. The receipt ID consists of
// the world seed and the actual discovery key: opening a dialog, saving,
// restoring or revisiting the same discovery cannot produce another roll.
function roll(id,salt){
 let n=0x811c9dc5;
 for(const c of id+'|'+salt){n=Math.imul(n^c.charCodeAt(0),0x01000193)>>>0}
 n^=n>>>16;n=Math.imul(n,0x45d9f3b)>>>0;n^=n>>>16;
 return (n>>>0)/4294967296;
}
function rolledLoot(id,type,source,gate,firstGate){
 const tier=roll(id,'quality'),base=RARITIES.indexOf(GEAR[type].rarity),rolled=gate?(tier<.12?0:tier<.40?1:tier<.86?2:3):(tier<.50?0:tier<.80?1:tier<.96?2:3);
 const rarityIndex=Math.max(base,rolled),rarity=RARITIES[rarityIndex],options=modifiers.filter(m=>legalAffix(type,m)),affix=roll(id,'affix-chance')<[0,.25,.55,1][rarityIndex]?options[Math.floor(roll(id,'affix-kind')*options.length)]:null;
 const x={id,type,source,rarity,...(affix?{affix}:{})};
 x.charges=gearStats(x).max;x.gemAward=!!(firstGate||roll(id,'gem')<(gate ? .36 : .15));return x;
}
const seed=s=>Number.isSafeInteger(s.seed)?s.seed:0;
const make=(id,type,source)=>({id,type,charges:GEAR[type].max,source});
export function firstPack(s){
 return [make('starter:'+seed(s)+':pulse','pulse','Original expedition'),make('starter:'+seed(s)+':salve','salve','Original expedition')];
}
const claims=s=>Array.isArray(s.backpack?.claimed)?s.backpack.claimed:[];
const validId=id=>typeof id==='string'&&id.length>0&&id.length<=160;
const validItem=x=>x&&validId(x.id)&&typeof x.type==='string'&&Object.hasOwn(GEAR,x.type)&&Number.isInteger(x.charges)&&x.charges>0&&x.charges<=gearStats(x).max;
const cleanItem=x=>{const g=gearStats(x);return {id:x.id,type:x.type,charges:x.charges,source:typeof x.source==='string'?x.source.slice(0,160):'Recovered gear',...(RARITIES.includes(x.rarity)?{rarity:g.rarity}:{}),...(g.affix?{affix:g.affix}:{}),...(g.socket?{socket:g.socket}:{})}};
export function packItems(s){
 if(!s||!s.units?.some(u=>u.type==='traveler')&&!s.backpack&&!s.arrival)return [];
 const supplied=Array.isArray(s.backpack?.items)?s.backpack.items:firstPack(s),items=[],seen=new Set();
 let used=0;
 for(const x of supplied){if(!validItem(x)||seen.has(x.id)||used+gearStats(x).size>PACK_CAPACITY)continue;seen.add(x.id);used+=gearStats(x).size;items.push(cleanItem(x))}
 return items;
}
export function stashItems(s){
 const items=[],seen=new Set(packItems(s).map(x=>x.id));
 for(const x of Array.isArray(s.backpack?.stash)?s.backpack.stash:[]){if(!validItem(x)||seen.has(x.id))continue;seen.add(x.id);items.push(cleanItem(x))}
 return items;
}
export const slotsUsed=items=>items.reduce((n,x)=>n+(Object.hasOwn(GEAR,x.type)?gearStats(x).size:0),0);
const fieldGear=Object.freeze({caravan:'salve',archive:'folio',workshop:'forge',observatory:'lens',crossroads:'compass',horizon:'forge',exchange:'folio',testament:'ward'});
const expeditionGear=Object.freeze({guardian:'ward',artificer:'forge',scholar:'folio',wayfinder:'compass'});
export function packLoot(s){
 if(!s.units?.some(u=>u.type==='traveler')&&!s.arrival)return [];
 const seen=new Set([...claims(s),...packItems(s).map(x=>x.id),...stashItems(s).map(x=>x.id)]),out=[];
 const add=(source,type,label,gate=false,firstGate=false)=>{if(!Object.hasOwn(GEAR,type))return;const id='loot:'+seed(s)+':'+source;if(!validId(id)||seen.has(id))return;seen.add(id);out.push(rolledLoot(id,type,label,gate,firstGate))};
 for(const q of s.fieldFinds||[])if(q.resolved!==undefined&&q.key&&Object.hasOwn(fieldGear,q.kind))add('field:'+q.key,fieldGear[q.kind],'Field discovery');
 let firstGate=true;for(const q of s.expeditions||[])if(q.world&&Number.isInteger(q.choice)){add('world:'+q.world,expeditionGear[relicFamily(q.world,q.choice)]||'lens',q.artifact||'Gate expedition',true,firstGate);firstGate=false}
 return out;
}
function store(s,items,claimed=claims(s),stash=stashItems(s),gems=chronoGems(s)){s.backpack={version:1,items:items.map(cleanItem),stash:stash.map(cleanItem),claimed:[...new Set(claimed)].filter(validId),gems:Math.min(4096,Math.max(0,gems))}}
export function packTake(s,id){
 const items=packItems(s),loot=packLoot(s).find(x=>x.id===id);
 if(!loot)return 'That discovery is no longer available.';
 if(slotsUsed(items)+gearStats(loot).size>PACK_CAPACITY)return 'The pack is full. Leave or use an item first.';
 store(s,[...items,loot],[...claims(s),loot.id],stashItems(s),chronoGems(s)+Number(loot.gemAward));return '';
}
export function packDiscard(s,id){
 const items=packItems(s);if(!items.some(x=>x.id===id))return 'That item is not in the pack.';
 const item=items.find(x=>x.id===id);store(s,items.filter(x=>x.id!==id),claims(s),[...stashItems(s),item]);return '';
}
export function packSpend(s,id){
 const items=packItems(s),item=items.find(x=>x.id===id);if(!item)return false;
 item.charges--;store(s,items.filter(x=>x.charges>0));return true;
}
// Socketing never fabricates a physical item or refills depleted charges.
// A time cell adds exactly one current charge; other sockets change only the
// space/effect. Gems are earned by actual claim/crossing receipts.
export function socketOptions(s,id){
 const item=packItems(s).find(x=>x.id===id);if(!item||!chronoGems(s)||socketOf(item)||s.victory||!s.units.some(u=>u.type==='traveler'))return [];
 return modifiers.filter(m=>legalAffix(item.type,m)&&m!==affixOf(item)).map(key=>({key,...CHRONO_SOCKETS[key],stats:gearStats({...item,socket:key})}));
}
export function packSocket(s,id,key){
 const item=packItems(s).find(x=>x.id===id),option=socketOptions(s,id).find(o=>o.key===key);
 if(!item||!option)return 'Choose one compatible enhancement and have a Chrono gem.';
 const items=packItems(s).map(x=>x.id===id?{...x,socket:key,charges:x.charges+Number(key==='charged')}:x);
 store(s,items,claims(s),stashItems(s),chronoGems(s)-1);return '';
}
// At each gate all discovered gear can be stored at the sanctuary. Choose
// which physical six spaces travel; a completed crossing does not refill.
export function packTravelOptions(s){
 return [...packItems(s).map(x=>({...x,packed:true})),...stashItems(s).map(x=>({...x,packed:false})),...packLoot(s).map(x=>({...x,packed:false}))];
}
export function packTravelPlan(s,selected){
 const all=packTravelOptions(s),wanted=Array.isArray(selected)?new Set(selected):new Set(all.filter(x=>x.packed).map(x=>x.id));
 if([...wanted].some(id=>!all.some(x=>x.id===id)))return {error:'A chosen item is no longer available.'};
 const items=all.filter(x=>wanted.has(x.id)).map(cleanItem),stash=all.filter(x=>!wanted.has(x.id)).map(cleanItem),gems=chronoGems(s)+packLoot(s).filter(x=>x.gemAward).length;
 if(slotsUsed(items)>PACK_CAPACITY)return {error:'Only six backpack spaces can cross the gate.'};
 return {items,stash,gems,error:''};
}
export function installTravelPack(s,items,stash=[],gems=0){store(s,items,[],stash,gems)}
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
 if(gear.type==='lens'){const seen=G.knownTiles(s);return {ready:G.geometryOf(s).around(h.tile,gearStats(gear).power).some(k=>!seen.has(k)),reason:'No unexplored land in range.'}}
 if(gear.type==='folio'||gear.type==='forge')return {ready:!!s.cities.length,reason:'Found a city first.'};
 if(gear.type==='ward')return {ready:!h.warded,reason:'Atlas is already warded.'};
 return {ready:false,reason:'Unknown item.'};
}
