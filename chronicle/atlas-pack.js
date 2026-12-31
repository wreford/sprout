import {gearTreeMode,gearTreeBonuses} from './gear-tree.js';
import {WEARABLES,EQUIPMENT_SLOTS,equipmentSlot,wearable,equipmentMode,equipmentFits,passiveStats,sumEquipment,passiveDescription,WEARABLE_ALTERNATIVES,equipmentSynergies} from './equipment.js';
export {EQUIPMENT_SLOTS,equipmentSlot,wearable,equipmentMode,passiveDescription,equipmentSynergies};
// A pack holds six physical spaces, not an unlimited equipment ledger.
// Loot is grounded in immutable, already-completed discoveries. Its claim
// receipt lives in that world's snapshot; only chosen packed gear crosses.
import {FACILITIES,TROPHIES,normalizeSanctuary,sanctuaryProgress,hasSanctuary} from './sanctuary.js?v=114-sanctuary';
export {FACILITIES,TROPHIES} from './sanctuary.js?v=114-sanctuary';
import {relicFamily} from './dimensions.js?v=96-journeys';
import {RUIN_ENCOUNTERS,ruinEncounterReceipt} from './ruin-encounters.js';
export const PACK_WIDTH=3,PACK_HEIGHT=2,PACK_CAPACITY=PACK_WIDTH*PACK_HEIGHT;
export const GEAR=Object.freeze({
 ...WEARABLES,
 pulse:Object.freeze({name:'Emergency pulse',rarity:'Rare',size:2,max:2,power:60,icon:'✧',detail:'Deal 60 damage to a hostile unit within two hexes. No retaliation. One charge, all remaining moves.'}),
 salve:Object.freeze({name:'Healing kit',rarity:'Common',size:1,max:2,power:40,icon:'✚',detail:'Restore up to 40 Atlas HP. One charge and one move.'}),
 lens:Object.freeze({name:'Star lens',rarity:'Uncommon',size:1,max:2,power:4,icon:'◉',detail:'Reveal land within four hexes. One charge and one move.'}),
 folio:Object.freeze({name:'Scholar’s folio',rarity:'Rare',size:2,max:1,power:30,icon:'▤',detail:'Recover 30 science after settling a city. One charge and one move.'}),
 forge:Object.freeze({name:'Artificer’s tools',rarity:'Uncommon',size:2,max:2,power:24,icon:'⚒',detail:'Add 24 production to the capital. One charge and one move.'}),
 compass:Object.freeze({name:'Wayfarer compass',rarity:'Rare',size:2,max:2,icon:'✥',detail:'Restore Atlas’s movement for this turn. One charge.'}),
 seedvault:Object.freeze({name:'Seed vault',rarity:'Uncommon',size:1,max:1,power:24,icon:'✿',detail:'Add 24 food to the capital. One charge and one move.'}),
 condenser:Object.freeze({name:'Aether condenser',rarity:'Rare',size:2,max:1,power:2,icon:'◇',detail:'Restore up to 2 relic charges. One charge and one move.'}),
 surgeon:Object.freeze({name:'Field surgeon’s chest',rarity:'Rare',size:3,max:1,power:30,icon:'✚',detail:'Heal up to 30 HP each for three wounded friendly soldiers within two hexes. Excludes Atlas. One charge and one move.'}),
 hourglass:Object.freeze({name:'Courier’s hourglass',rarity:'Rare',size:2,max:2,power:2,icon:'⌛',detail:'Restore up to 2 movement to one exhausted adjacent friendly scout, builder or settler. One charge and one Atlas move.'}),
 patternwheel:Object.freeze({name:'Apprentice’s pattern wheel',rarity:'Rare',size:2,max:1,icon:'⚙',detail:'Build one legal land improvement on Atlas’s current tile. One charge and one move.'}),
 ward:Object.freeze({name:'Guardian charm',rarity:'Legendary',size:3,max:1,power:30,ward:24,icon:'◇',detail:'Protect Atlas through the next turn and restore 30 HP. One charge and one move.'}),
});
const RARITIES=Object.freeze(['Common','Uncommon','Rare','Legendary']);
export const CHRONO_SOCKETS=Object.freeze({
 charged:Object.freeze({name:'Time cell',detail:'+1 charge now and maximum capacity'}),
 compact:Object.freeze({name:'Fold crystal',detail:'Uses one fewer pack space'}),
 potent:Object.freeze({name:'Echo gem',detail:'Strengthens the item’s effect'}),
});
const modifiers=Object.keys(CHRONO_SOCKETS);
const potential=type=>!['compass','hourglass','patternwheel'].includes(type);
const legalAffix=(type,mod)=>WEARABLES[type]?mod==='potent':modifiers.includes(mod)&&(mod!=='compact'||GEAR[type]?.size>1)&&(mod!=='potent'||potential(type));
const affixOf=x=>legalAffix(x.type,x.affix)?x.affix:null;
const socketOf=x=>legalAffix(x.type,x.socket)&&x.socket!==affixOf(x)?x.socket:null;
// Each physical item has one optional native affix and one socket. Effects
// are derived, not stored twice or independently changed by an imported save.
export const travellingForge=x=>x?.type==='forge'&&['Rare','Legendary'].includes(x.rarity)&&x.trait==='travelling-forge'&&typeof x.id==='string'&&x.id.startsWith('loot:');
export function gearStats(x){
 const g=GEAR[x.type],affix=affixOf(x),socket=socketOf(x);
 if(wearable(x)){const rarity=RARITIES.includes(x.rarity)&&RARITIES.indexOf(x.rarity)>=RARITIES.indexOf(g.rarity)?x.rarity:g.rarity,passive=passiveStats({...x,rarity,affix,socket});return {...g,rarity,affix,socket,max:1,size:1,power:passive[g.stat],ward:passive.defense,passive,detail:passiveDescription(passive)}}
 const mods=[affix,socket],charged=mods.includes('charged'),compact=mods.includes('compact'),potent=mods.includes('potent');
 const max=g.max+Number(charged),size=Math.max(1,g.size-Number(compact)),power=(g.power||0)+(potent?({pulse:15,salve:15,lens:1,folio:10,forge:10,ward:15,seedvault:12,condenser:1,surgeon:10}[x.type]||0):0),ward=(g.ward||0)+(potent&&x.type==='ward'?8:0);
 const rarity=RARITIES.includes(x.rarity)&&RARITIES.indexOf(x.rarity)>=RARITIES.indexOf(g.rarity)?x.rarity:g.rarity;
 const portable=travellingForge(x),detail=({pulse:'Deal '+power+' damage to a hostile unit within two hexes. No retaliation. One charge, all remaining moves.',
 salve:'Restore up to '+power+' Atlas HP. One charge and one move.',
 lens:'Reveal land within '+power+' hexes. One charge and one move.',
 folio:'Recover '+power+' science after settling a city. One charge and one move.',
 forge:'Add '+power+' production to '+(portable?'any owned city you choose':'the capital')+'. One charge and one move.',
 seedvault:'Add '+power+' food to the capital. One charge and one move.',
 condenser:'Restore up to '+power+' relic charges. One charge and one move.',
 surgeon:'Heal up to '+power+' HP each for three wounded friendly military units within two hexes. Excludes Atlas. One charge and one move.',
 ward:'Protect Atlas through the next turn (+'+ward+' ward) and restore '+power+' HP. One charge and one move.'})[x.type]||g.detail;
 return {...g,rarity,max,size,power,ward,affix,socket,detail,...(portable?{name:'Travelling forge',trait:'travelling-forge'}:{})};
}
// Physical shapes are based on the original item's space cost, including
// a Fold crystal. 1×1, rotatable domino, and four orientations of an L.
// Every legal v1 capacity combination fits this 3×2 board; no old loot is lost.
export function gearFootprint(item,rot=0){
 const n=gearStats(item).size,rotations=n===1?1:n===2?2:4;
 if(!Number.isInteger(rot)||rot<0||rot>=rotations)return null;
 let cells=n===1?[[0,0]]:n===2?[[0,0],[1,0]]:[[0,0],[0,1],[1,1]];
 for(let i=0;i<rot;i++){
  const h=Math.max(...cells.map(c=>c[1]))+1;
  cells=cells.map(([x,y])=>[h-1-y,x]);
 }
 return {cells,width:Math.max(...cells.map(c=>c[0]))+1,height:Math.max(...cells.map(c=>c[1]))+1,rotations};
}
function cellIndices(item,p){
 if(!p||!Number.isInteger(p.x)||!Number.isInteger(p.y))return null;
 const shape=gearFootprint(item,p.rot);if(!shape)return null;
 const cells=shape.cells.map(([x,y])=>[x+p.x,y+p.y]);
 if(cells.some(([x,y])=>x<0||y<0||x>=PACK_WIDTH||y>=PACK_HEIGHT))return null;
 return cells.map(([x,y])=>y*PACK_WIDTH+x);
}
function positions(item){
 const out=[],n=gearFootprint(item).rotations;
 for(let rot=0;rot<n;rot++){const shape=gearFootprint(item,rot);
  for(let y=0;y<=PACK_HEIGHT-shape.height;y++)for(let x=0;x<=PACK_WIDTH-shape.width;x++)out.push({x,y,rot})
 }
 return out;
}
const placement=(layout,id)=>layout&&Object.hasOwn(layout,id)?layout[id]:null;
const samePosition=(a,b)=>!!a&&!!b&&a.x===b.x&&a.y===b.y&&a.rot===b.rot;
export function validPackLayout(items,layout){
 if(!layout||cellsUsed(items,layout)===null)return false;
 return true;
}
function cellsUsed(items,layout){
 const used=new Set();for(const item of items){
  const p=placement(layout,item.id),cells=cellIndices(item,p);if(!cells||cells.some(k=>used.has(k)))return null;
  for(const k of cells)used.add(k);
 }
 return used;
}
// Exact backtracking on at most six cells. Prefer the existing legal
// positions, then fall back to a fresh solution when they fragment the board.
export function fitPack(items,preferred={}){
 if(slotsUsed(items)>PACK_CAPACITY)return null;
 const sorted=items.map((item,index)=>({item,index})).sort((a,b)=>gearStats(b.item).size-gearStats(a.item).size||a.index-b.index).map(q=>q.item);
 function solve(lock){
  const occupied=new Set(),chosen=new Map(),remaining=[];
  for(const item of sorted){
   const p=placement(preferred,item.id),cells=cellIndices(item,p);
   if(lock&&cells&&!cells.some(k=>occupied.has(k))){chosen.set(item.id,{x:p.x,y:p.y,rot:p.rot});for(const k of cells)occupied.add(k)}
   else remaining.push(item);
  }
  function run(i){
   if(i===remaining.length)return true;
   const item=remaining[i],p=placement(preferred,item.id),candidates=positions(item);
   if(cellIndices(item,p))candidates.sort((a,b)=>Number(samePosition(b,p))-Number(samePosition(a,p)));
   for(const q of candidates){const cells=cellIndices(item,q);
    if(cells.some(k=>occupied.has(k)))continue;
    chosen.set(item.id,q);for(const k of cells)occupied.add(k);
    if(run(i+1))return true;
    chosen.delete(item.id);for(const k of cells)occupied.delete(k);
   }
   return false;
  }
  return run(0)?Object.fromEntries(items.map(x=>[x.id,chosen.get(x.id)])):null;
 }
 return solve(true)||solve(false);
}
export function packLayout(s){if(equipmentMode(s))return {};return fitPack(packItems(s),s.backpack?.layout)||{}}
// A combination is a physical edge between occupied cells, not a stored
// character buff. Rotation, moving, spending or storing a tool changes it
// immediately. One support per active tool, regardless of duplicate copies.
export const PACK_COMBINATIONS=Object.freeze({
 surgeon:Object.freeze({name:'Field clinic',support:'salve',detail:'Treat nearby soldiers and heal Atlas up to 15 HP.'}),
 seedvault:Object.freeze({name:'Garden workshop',support:'forge',detail:'Plant seeds and add 8 capital production.'}),
 lens:Object.freeze({name:'Aether survey',support:'condenser',detail:'Survey new land and recover 1 missing relic charge.'}),
 folio:Object.freeze({name:'Travelling scholar',support:'compass',detail:'Study without spending Atlas’s movement.'}),
 salve:Object.freeze({name:'Guardian aid',support:'ward',detail:'A real heal grants at least 8 ward through the enemy turn; stronger protection stays.',version:'guardianAid'}),
});
const touching=(a,b)=>a.some(i=>b.some(j=>Math.abs(i%PACK_WIDTH-j%PACK_WIDTH)+Math.abs(Math.floor(i/PACK_WIDTH)-Math.floor(j/PACK_WIDTH))===1));
export function packCombos(s){
 if(equipmentMode(s))return [];
 const items=packItems(s),layout=packLayout(s),out=[];
 for(const active of items){
  const rule=PACK_COMBINATIONS[active.type];if(!rule||(rule.version&&s[rule.version]!==1))continue;
  const occupied=cellIndices(active,placement(layout,active.id));if(!occupied)continue;
  const supports=items.filter(x=>x.type===rule.support).sort((a,b)=>a.id.localeCompare(b.id));
  const support=supports.find(x=>touching(occupied,cellIndices(x,placement(layout,x.id))||[]));
  if(support)out.push({active:active.id,support:support.id,type:active.type,name:rule.name,detail:rule.detail});
 }
 return out;
}
export function packComboHints(s,id){
 if(equipmentMode(s))return [];
 const items=packItems(s),item=items.find(x=>x.id===id);if(!item)return [];
 const active=packCombos(s),out=active.filter(c=>c.active===id||c.support===id).map(c=>({...c,adjacent:true,partner:items.find(x=>x.id===(c.active===id?c.support:c.active))?.type,using:c.active===id}));
 // Show a useful placement suggestion only when the partner is actually
 // packed; no extra menu listing nonexistent equipment.
 for(const [type,rule] of Object.entries(PACK_COMBINATIONS)){
  if(rule.version&&s[rule.version]!==1)continue;
  const using=type===item.type;if(!using&&rule.support!==item.type)continue;
  const partner=using?rule.support:type;
  if(items.some(x=>x.type===partner)&&!out.some(x=>x.type===type))out.push({type,name:rule.name,detail:rule.detail,adjacent:false,partner,using});
 }
 return out;
}
function comboEffect(G,s,gear){
 const c=packCombos(s).find(x=>x.active===gear.id);if(!c)return null;
 const h=s.units.find(u=>u.type==='traveler');
 if(c.type==='surgeon'){const hp=Math.max(0,Math.min(15,100-G.health(h)));return {...c,hp,preview:hp?'Atlas +'+hp+' HP':'Atlas already at full HP.'}}
 if(c.type==='seedvault')return {...c,production:8,preview:'+8 capital production'};
 if(c.type==='lens'){const t=G.travelerStatus(s),charge=Math.max(0,Math.min(1,t.max-t.charge));return {...c,charge,preview:charge?'+1 relic charge':'Relic charges already full.'}}
 if(c.type==='folio')return {...c,refund:1,preview:'Keep this move'};
 if(c.type==='salve'){const old=Math.max(0,Number(h.warded)||0),ward=Math.max(8,old);return {...c,ward,preview:ward>old?'Ward '+old+' → '+ward+' through the enemy turn':'Keep existing '+old+' ward through the enemy turn'}}
 return null;
}
export function packGridCells(items,layout){
 const cells=Array(PACK_CAPACITY).fill(null);for(const item of items){const p=placement(layout,item.id);for(const k of cellIndices(item,p)||[])cells[k]=item.id}
 return cells;
}
export function packMoveOptions(s,id,rot=null){
 const items=packItems(s),item=items.find(x=>x.id===id),layout=packLayout(s);if(!item)return [];
 const fixed=items.filter(x=>x.id!==id),used=cellsUsed(fixed,layout);if(!used)return [];
 const orientation=rot===null?layout[id].rot:rot;
 return positions(item).filter(p=>p.rot===orientation&&cellIndices(item,p).every(k=>!used.has(k)));
}
export function packMove(s,id,x,y){if(equipmentMode(s))return 'Equipment occupies named slots.';
 const items=packItems(s),layout=packLayout(s),p=packMoveOptions(s,id).find(q=>q.x===x&&q.y===y);
 if(!p)return 'Choose an open highlighted position.';
 store(s,items,claims(s),stashItems(s),chronoGems(s),{...layout,[id]:p});return '';
}
export function packRotate(s,id){if(equipmentMode(s))return 'Equipment occupies named slots.';
 const items=packItems(s),item=items.find(x=>x.id===id),layout=packLayout(s);
 if(!item)return 'Choose an item in the backpack.';
 const here=layout[id],count=gearFootprint(item).rotations;
 if(count===1)return 'This item does not need rotating.';
 const rot=(here.rot+1)%count,options=packMoveOptions(s,id,rot);
 if(!options.length)return 'No room to rotate here. Move another item or use Auto-pack.';
 options.sort((a,b)=>Math.abs(a.x-here.x)+Math.abs(a.y-here.y)-Math.abs(b.x-here.x)-Math.abs(b.y-here.y)||a.y-b.y||a.x-b.x);
 store(s,items,claims(s),stashItems(s),chronoGems(s),{...layout,[id]:options[0]});return '';
}
export function packAuto(s){if(equipmentMode(s))return 'Equipment occupies named slots.';
 const items=packItems(s);if(!items.length)return 'The backpack is empty.';
 const layout=fitPack(items);if(!layout)return 'These items do not fit.';
 store(s,items,claims(s),stashItems(s),chronoGems(s),layout);return '';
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
function rolledLoot(id,type,source,gate,firstGate,noFold=false){
 const tier=roll(id,'quality'),base=RARITIES.indexOf(GEAR[type].rarity),rolled=gate?(tier<.12?0:tier<.40?1:tier<.86?2:3):(tier<.50?0:tier<.80?1:tier<.96?2:3);
 const rarityIndex=Math.max(base,rolled),rarity=RARITIES[rarityIndex],options=modifiers.filter(m=>legalAffix(type,m)&&(!noFold||m!=='compact')),affix=roll(id,'affix-chance')<[0,.25,.55,1][rarityIndex]?options[Math.floor(roll(id,'affix-kind')*options.length)]:null;
 const x={id,type,source,rarity,...(affix?{affix}:{})};
 x.charges=gearStats(x).max;x.gemAward=!!(firstGate||roll(id,'gem')<(gate ? .36 : .15));return x;
}
// Independent seeded special trait, after final rarity; old worlds return the exact original object.
const lootTrait=(s,x)=>s.rareGear===1&&x?.type==='forge'&&['Rare','Legendary'].includes(x.rarity)&&roll(x.id,'travelling-forge-v1')<.25?{...x,trait:'travelling-forge'}:x;
const seed=s=>Number.isSafeInteger(s.seed)?s.seed:0;
const make=(id,type,source)=>({id,type,charges:GEAR[type].max,source});
export function firstPack(s){
 if(gearTreeMode(s))return [];
 if(equipmentMode(s))return [make('starter:'+seed(s)+':wayfinder-hat','wayfinder-hat','Original expedition')];
 return [make('starter:'+seed(s)+':pulse','pulse','Original expedition'),make('starter:'+seed(s)+':salve','salve','Original expedition')];
}
const claims=s=>Array.isArray(s.backpack?.claimed)?s.backpack.claimed:[];
const validId=id=>typeof id==='string'&&id.length>0&&id.length<=160;
const validItem=x=>x&&validId(x.id)&&typeof x.type==='string'&&Object.hasOwn(GEAR,x.type)&&Number.isInteger(x.charges)&&x.charges>0&&x.charges<=gearStats(x).max;
const cleanItem=x=>{const g=gearStats(x);return {id:x.id,type:x.type,charges:x.charges,source:typeof x.source==='string'?x.source.slice(0,160):'Recovered gear',...(RARITIES.includes(x.rarity)?{rarity:g.rarity}:{}),...(g.affix?{affix:g.affix}:{}),...(g.socket?{socket:g.socket}:{}),...(g.trait?{trait:g.trait}:{})}};
export function packItems(s){
 if(!s||!s.units?.some(u=>u.type==='traveler')&&!s.backpack&&!s.arrival)return [];
 const supplied=Array.isArray(s.backpack?.items)?s.backpack.items:firstPack(s),items=[],seen=new Set();
 let used=0;const slots=new Set();
 for(const x of supplied){if(!validItem(x)||seen.has(x.id)||(equipmentMode(s)?slots.has(equipmentSlot(x)):used+gearStats(x).size>PACK_CAPACITY))continue;slots.add(equipmentSlot(x));seen.add(x.id);used+=gearStats(x).size;items.push(cleanItem(x))}
 return items;
}
export function equippedGear(s){return equipmentMode(s)?Object.fromEntries(packItems(s).map(x=>[equipmentSlot(x),x])):{}}
export const equipmentBonuses=s=>gearTreeMode(s)?gearTreeBonuses(s):sumEquipment(equipmentMode(s)?packItems(s):[]);
function syncEquipment(s){
 if(!equipmentMode(s))return;
 const hero=s.units?.find(u=>u.type==='traveler');if(!hero)return;
 const stats=equipmentBonuses(s);hero.equipment=stats;
 // Removing boots clamps remaining moves; equipping never adds moves.
 hero.mp=Math.min(hero.mp??0,3+stats.movement)
}
export function enableEquipment(s){
 if(equipmentMode(s))return;
 const old=packItems(s),stash=stashItems(s),chosen=[],slots=new Set();
 for(const x of old){const slot=equipmentSlot(x);if(slots.has(slot))stash.push(x);else{chosen.push(x);slots.add(slot)}}
 s.equipmentMode=1;
 if(!slots.has('head'))chosen.push(firstPack(s)[0]);
 store(s,chosen,claims(s),stash,chronoGems(s));
}
export function initEquipment(s){if(equipmentMode(s)){if(!s.backpack)store(s,firstPack(s));else syncEquipment(s)}}
export function equipmentOffer(s,id){
 if(!equipmentMode(s)||gearTreeMode(s))return null;
 const incoming=packLoot(s).find(x=>x.id===id)||stashItems(s).find(x=>x.id===id);if(!incoming)return null;
 const slot=equipmentSlot(incoming),old=equippedGear(s)[slot]||null,items=packItems(s),next=[...items.filter(x=>x.id!==old?.id),incoming];
 return {incoming,old,slot,before:sumEquipment(items),after:sumEquipment(next),synergiesBefore:equipmentSynergies(items),synergiesAfter:equipmentSynergies(next),next}
}
export function equipGear(s,id){
 const q=equipmentOffer(s,id);if(!q)return 'Choose recovered or stored gear.';
 const found=packLoot(s).find(x=>x.id===id),stash=stashItems(s).filter(x=>x.id!==id);
 if(q.old)stash.push(q.old);
 store(s,q.next,found?[...claims(s),id]:claims(s),stash,chronoGems(s)+Number(!!found?.gemAward));return ''
}
// Spectator policy only: a strictly better passive item, never automatic
// spending, never swapping a limited-use relic or reducing another stat.
export function bestEquipmentUpgrade(s){
 if(!equipmentMode(s)||gearTreeMode(s))return null;
 const candidates=[...stashItems(s),...packLoot(s)].filter(wearable).map(x=>equipmentOffer(s,x.id)).filter(Boolean);
 const score=q=>{const d=Object.fromEntries([...new Set([...Object.keys(q.before),...Object.keys(q.after)])].map(k=>[k,(q.after[k]||0)-(q.before[k]||0)]));if(Object.values(d).some(n=>n<0))return 0;return 4*d.movement+3*d.sight+d.defense+3*d.science+(d.healing||0)};
 const best=candidates.map(q=>({id:q.incoming.id,value:score(q)})).filter(q=>q.value>0).sort((a,b)=>b.value-a.value||a.id.localeCompare(b.id))[0];return best?{type:'gear-equip',key:best.id}:null
}
export function keepGear(s,id){
 const x=packLoot(s).find(x=>x.id===id);if(!x)return 'That discovery is no longer available.';
 store(s,packItems(s),[...claims(s),id],[...stashItems(s),x],chronoGems(s)+Number(x.gemAward));return ''
}
export function stashItems(s){
 const items=[],seen=new Set(packItems(s).map(x=>x.id));
 for(const x of Array.isArray(s.backpack?.stash)?s.backpack.stash:[]){if(!validItem(x)||seen.has(x.id))continue;seen.add(x.id);items.push(cleanItem(x))}
 return items;
}
export const slotsUsed=items=>items.reduce((n,x)=>n+(Object.hasOwn(GEAR,x.type)?gearStats(x).size:0),0);
const fieldGear=Object.freeze({caravan:'salve',archive:'folio',workshop:'forge',observatory:'lens',crossroads:'compass',horizon:'forge',exchange:'folio',testament:'ward'});
const fieldWearable=Object.freeze({caravan:'trail-boots',archive:'scholar-brooch',workshop:'warden-gloves',observatory:'wayfinder-hat',crossroads:'trail-boots',horizon:'traveller-coat',exchange:'scholar-brooch',testament:'traveller-coat'});
const gateWearables=['wayfinder-hat','trail-boots','warden-gloves','traveller-coat','scholar-brooch'];
const variant=(s,type,id)=>s.wearableBuilds===1&&Object.hasOwn(WEARABLE_ALTERNATIVES,type)&&roll(id,'wearable-alternative-v1')<.5?WEARABLE_ALTERNATIVES[type]:type;
const fieldType=(s,q)=>s.wearableLoot===1?variant(s,fieldWearable[q.kind]||fieldGear[q.kind],'loot:'+seed(s)+':field:'+q.key):fieldGear[q.kind];
const expeditionGear=Object.freeze({guardian:'ward',artificer:'forge',scholar:'folio',wayfinder:'compass'});
// A ruin has exactly one receipt. Searching changes its recovery quality, not
// its ID; both preview and pack claim use this same seeded derivation.
export function ruinLoot(s,q,deep=false){
 if(!q||typeof q.key!=='string'||!q.key.startsWith('ruin:')||!Object.hasOwn(fieldGear,q.kind))return null;
 const id='loot:'+seed(s)+':field:'+q.key;if(!validId(id))return null;
 const basic=rolledLoot(id,fieldType(s,q),'Field discovery',false,false);
 if(!deep)return lootTrait(s,basic);
 const options=modifiers.filter(m=>legalAffix(basic.type,m)),affix=basic.affix||options[Math.floor(roll(id,'deep-affix')*options.length)];
 const found={...basic,rarity:RARITIES[Math.max(2,RARITIES.indexOf(basic.rarity))],affix,gemAward:true};
 found.charges=gearStats(found).max;return lootTrait(s,found);
}

// The alternate encounter changes the guaranteed gear/effect, never its ID.
// Existing ordinary and deeper-search receipts stay byte-for-byte unchanged.
export function encounterLoot(s,q){
 const route=RUIN_ENCOUNTERS[q?.kind],basic=ruinLoot(s,q);if(!route||!basic)return null;
 const item=rolledLoot(basic.id,s.wearableLoot===1?fieldType(s,q):route.type,'Ruin encounter · '+route.title,true,false);
 item.rarity=RARITIES[Math.max(2,RARITIES.indexOf(item.rarity))];
 item.affix=s.wearableLoot===1?'potent':route.affix;item.gemAward=roll(item.id,'encounter-gem:'+route.id)<.22;item.charges=gearStats(item).max;
 return item;
}

// A discovery preview and a recovery consume the same immutable loot receipt.
export function fieldLoot(s,q){
 if(!q||!q.key||!Object.hasOwn(fieldGear,q.kind))return null;
 const id='loot:'+seed(s)+':field:'+q.key;if(!validId(id))return null;
 const encounter=ruinEncounterReceipt(q);if(encounter&&(q.resolved??s.turn)>=encounter.ready)return encounterLoot(s,q);
 return ruinLoot(s,q,Number.isInteger(q.searchTurn)&&(q.resolved??s.turn)>q.searchTurn)||lootTrait(s,rolledLoot(id,fieldType(s,q),'Field discovery',false,false));
}
export function canPack(s,item){return !!item&&(equipmentMode(s)?!equippedGear(s)[equipmentSlot(item)]:!!fitPack([...packItems(s),item],packLayout(s)))}
export const autoSellDuplicates=s=>s.backpack?.autoSellDuplicates===true;
// Only NEW field finds can be considered. Packed gear, sanctuary gear,
// gate artifacts, gems, enhanced items and rare/unique gear are never sold.
export function duplicateQuote(s,item){
 if(!item||wearable(item)||!item.id.startsWith('loot:'+seed(s)+':field:')||item.gemAward||item.pinned)return null;
 const stats=gearStats(item);if(!['Common','Uncommon'].includes(stats.rarity)||stats.affix||stats.socket)return null;
 if([...claims(s),...packItems(s).map(x=>x.id),...stashItems(s).map(x=>x.id)].includes(item.id))return null;
 const other=[...packItems(s),...stashItems(s)].find(x=>x.id!==item.id&&x.type===item.type&&x.charges>=item.charges&&gearStats(x).power>=stats.power&&gearStats(x).ward>=stats.ward);
 if(!other)return null;
 return {gold:3+item.charges*2+stats.size,duplicate:other};
}
export function setAutoSellDuplicates(s,on){
 if(typeof on!=='boolean')return 'Choose whether to sell new ordinary duplicates.';
 store(s,packItems(s));if(on)s.backpack.autoSellDuplicates=true;else delete s.backpack.autoSellDuplicates;return '';
}
export function sellNewDuplicate(s,id){
 const loot=packLoot(s).find(x=>x.id===id),quote=duplicateQuote(s,loot);
 if(!autoSellDuplicates(s)||!quote)return 0;
 store(s,packItems(s),[...claims(s),id]);s.gold+=quote.gold;return quote.gold;
}
// A preview compares the exact prospective item against real owned copies.
// Packed copies are most relevant to the immediate space decision; sanctuary
// copies are also shown rather than pretending a duplicate is new to Atlas.
const effectLabel=Object.freeze({pulse:'Damage',salve:'Healing HP',lens:'Survey radius',folio:'Science',forge:'Production',seedvault:'Food',condenser:'Relic charges',surgeon:'HP per soldier',hourglass:'Movement restored',ward:'Healing HP'});
export function gearComparisonFacts(incoming,owned){
 if(!incoming||!owned||incoming.type!==owned.type)return null;
 const a=gearStats(owned),b=gearStats(incoming),effect=effectLabel[incoming.type];
 return {charges:[owned.charges,incoming.charges],max:[a.max,b.max],spaces:[a.size,b.size],rarity:[a.rarity,b.rarity],effect:effect?{label:effect,values:[a.power,b.power]}:null,
  ward:incoming.type==='ward'?[a.ward,b.ward]:null,...(a.trait||b.trait?{trait:[a.trait||null,b.trait||null]}:{}),affix:[a.affix,b.affix],socket:[a.socket,b.socket]};
}
export function ownedGearComparisons(s,incoming){
 if(!incoming)return [];
 const linked=packCombos(s),peers=[...packItems(s).map(item=>({item,location:'Backpack'})),...stashItems(s).map(item=>({item,location:'Sanctuary'}))];
 return peers.filter(q=>q.item.id!==incoming.id&&q.item.type===incoming.type).sort((a,b)=>{
  const x=gearStats(a.item),y=gearStats(b.item);return Number(b.location==='Backpack')-Number(a.location==='Backpack')||y.power-x.power||y.ward-x.ward||b.item.charges-a.item.charges||x.size-y.size||a.item.id.localeCompare(b.item.id)
 }).map(q=>({...q,facts:gearComparisonFacts(incoming,q.item),combos:linked.filter(c=>c.active===q.item.id||c.support===q.item.id).map(c=>c.name)}));
}
export function gearComparisons(s,id){
 if(equipmentMode(s)){const q=equipmentOffer(s,id);return q?.old?[{old:q.old,incoming:q.incoming}]:[]}
 const incoming=packLoot(s).find(x=>x.id===id);if(!incoming)return [];
 const items=packItems(s);
 return items.filter(x=>(x.type===incoming.type||!canPack(s,incoming))&&fitPack([...items.filter(q=>q.id!==x.id),incoming],packLayout(s))).map(x=>({old:x,incoming}));
}
export function packReplace(s,id,oldId){
 if(equipmentMode(s)){const q=equipmentOffer(s,id);return q?.old?.id===oldId?equipGear(s,id):'The equipped item changed.'}
 const pair=gearComparisons(s,id).find(q=>q.old.id===oldId);if(!pair)return 'Choose a packed item that makes room for the find.';
 store(s,[...packItems(s).filter(x=>x.id!==oldId),pair.incoming],[...claims(s),id],[...stashItems(s),pair.old],chronoGems(s)+Number(pair.incoming.gemAward));
 return '';
}
const gateLoot=(s,world,choice,artifact,firstGate)=>{
 const id='loot:'+seed(s)+':world:'+world;
 if(validId(id)&&s.wearableLoot===1&&(firstGate||roll(id,'equipment-relic')>=.12)){const type=variant(s,gateWearables[Math.floor(roll(id,'equipment-slot:'+choice)*gateWearables.length)],id+':'+choice);return rolledLoot(id,type,artifact||'Gate expedition',true,firstGate)}
 if(validId(id)&&s.patternGear===1&&world==='twain-court'&&choice===1)return {id,type:'patternwheel',source:artifact||'Gate expedition',rarity:'Rare',charges:1,gemAward:!!(firstGate||roll(id,'gem')<.36)};
 return validId(id)?lootTrait(s,rolledLoot(id,expeditionGear[relicFamily(world,choice)]||'lens',artifact||'Gate expedition',true,firstGate,s.wearableLoot===1)):null;
};
// Gate loot is deterministic even before the crossing. The preview is not a
// claim: ownership can only change after a successful expedition.
export function expeditionLootPreview(s,worldId,choice,artifact){
 if(!s?.units?.some(u=>u.type==='traveler')||!Number.isInteger(choice)||!relicFamily(worldId,choice)||(s.expeditions||[]).some(q=>q.world===worldId))return null;
 const id='loot:'+seed(s)+':world:'+worldId;
 if(!validId(id)||claims(s).includes(id)||packItems(s).some(x=>x.id===id)||stashItems(s).some(x=>x.id===id))return null;
 return gateLoot(s,worldId,choice,artifact,!(s.expeditions||[]).some(q=>q.world&&Number.isInteger(q.choice)));
}
export function packLoot(s){
 if(!s.units?.some(u=>u.type==='traveler')&&!s.arrival)return [];
 const seen=new Set([...claims(s),...packItems(s).map(x=>x.id),...stashItems(s).map(x=>x.id)]),out=[];
 for(const q of s.fieldFinds||[])if(q.resolved!==undefined){const item=fieldLoot(s,q);if(item&&!seen.has(item.id)){seen.add(item.id);out.push(item)}}
 let firstGate=true;for(const q of s.expeditions||[])if(q.world&&Number.isInteger(q.choice)){const item=gateLoot(s,q.world,q.choice,q.artifact,firstGate);if(item&&!seen.has(item.id)){seen.add(item.id);out.push(item)}firstGate=false}
 return out;
}
// Reading a completed expedition never awards gear. Owned items and pending
// finds are authoritative; only an actual claim ID permits a historic seed roll
// for a missing item. Unknown/imported records with no evidence get no receipt.
export function expeditionGearReceipts(s){
 const packed=new Map(packItems(s).map(item=>[item.id,item])),stored=new Map(stashItems(s).map(item=>[item.id,item])),available=new Map(packLoot(s).map(item=>[item.id,item])),claimed=new Set(claims(s)),seen=new Set(),out=new Map();
 let firstGate=true;
 for(const q of s.expeditions||[]){
  if(!q.world||!Number.isInteger(q.choice))continue;
  const id='loot:'+seed(s)+':world:'+q.world,wasFirst=firstGate;firstGate=false;
  if(seen.has(id))continue;seen.add(id);
  if(!validId(id)||!relicFamily(q.world,q.choice))continue;
  const held=packed.get(id)||stored.get(id),pending=available.get(id),status=packed.has(id)?'packed':stored.has(id)?'sanctuary':pending?'unclaimed':claimed.has(id)?'claimed':null;
  if(!status)continue;
  const item=held||pending||gateLoot(s,q.world,q.choice,q.artifact,wasFirst);
  if(item)out.set(q,{item,status,...(equipmentMode(s)?{equipment:true}:{})});
 }
 return out;
}
export const sanctuaryOf=s=>sanctuaryProgress(s,[...packItems(s),...stashItems(s)]);
export const canReforge=s=>s.worldsmith===1&&sanctuaryOf(s).trophies.includes('worldsmith');
// Only saga's successful chapter receipt can call this permanent award.
export function awardWorldsmith(s){const home=sanctuaryOf(s);if(home.trophies.includes('worldsmith'))return false;store(s,packItems(s));s.backpack.sanctuary=normalizeSanctuary({...home,trophies:[...home.trophies,'worldsmith']});return true}
export const CRAFT_RECIPES=Object.freeze({
 seedvault:Object.freeze({cost:1,facility:'supply'}),
 condenser:Object.freeze({cost:2,facility:'observatory'}),
 surgeon:Object.freeze({cost:2,trophy:'craft'}),
 hourglass:Object.freeze({cost:2,facility:'supply'}),
});
function cleanCraftSerials(raw){
 return Object.fromEntries(Object.keys(CRAFT_RECIPES).filter(k=>Number.isSafeInteger(raw?.[k])&&raw[k]>0).map(k=>[k,raw[k]]))
}
export const craftSerials=s=>cleanCraftSerials(s.backpack?.craftSerials);
export function craftOffer(s,key){
 if(!Object.hasOwn(CRAFT_RECIPES,key))return null;
 const recipe=CRAFT_RECIPES[key],home=sanctuaryOf(s),owned=[...packItems(s),...stashItems(s)],existing=owned.find(x=>x.type===key),serials=craftSerials(s);
 const required=recipe.facility?FACILITIES[recipe.facility].name:TROPHIES[recipe.trophy].name+' trophy';
 const known=recipe.facility?home.facilities.includes(recipe.facility):home.trophies.includes(recipe.trophy);
 // IDs belong to the sanctuary's physical inventory, with a serial carried
 // through every crossing. A consumed item can only be rebuilt at full cost.
 const serial=Math.max(serials[key]||0,...owned.filter(x=>x.id.startsWith('craft:')&&(x.id.split(':').at(-2)===key)).map(x=>Number(x.id.split(':').at(-1))||0))+1;
 const item=make('craft:'+seed(s)+':'+key+':'+serial,key,'Sanctuary workshop');
 const reason=!s.units.some(u=>u.type==='traveler')||s.factionName?'Atlas must be present.':!known?'Requires '+required+'.':existing?'One is already '+(packItems(s).some(x=>x.id===existing.id)?'packed.':'stored in the sanctuary.'):chronoGems(s)<recipe.cost?'Not enough Chrono gems.':!Number.isSafeInteger(serial)?'Crafting record is full.':'';
 return {key,recipe,item,required,known,serial,ready:!reason,reason,stored:!canPack(s,item)};
}
export function craftGear(s,key){
 const offer=craftOffer(s,key);if(!offer?.ready)return {error:offer?.reason||'Choose a known recipe.'};
 const {item,stored,serial,recipe}=offer,items=packItems(s),stash=stashItems(s);
 store(s,stored?items:[...items,item],claims(s),stored?[...stash,item]:stash,chronoGems(s)-recipe.cost);
 s.backpack.craftSerials={...craftSerials(s),[key]:serial};
 return {error:'',item,stored};
}
// A finite sanctuary resupply is an explicit gem trade, not a free refill
// on crossing. An exhausted item has already left the physical inventory.
export function restoreOffer(s,id){
 const packed=packItems(s),stored=stashItems(s),item=packed.find(x=>x.id===id)||stored.find(x=>x.id===id);
 if(!item)return null;
 const g=gearStats(item),cost=1,reason=!s.units.some(u=>u.type==='traveler')||s.factionName?'Atlas must be present.':!sanctuaryOf(s).facilities.includes('supply')?'Requires the Supply house.':item.charges>=g.max?'Already fully charged.':chronoGems(s)<cost?'Not enough Chrono gems.':'';
 return {item,cost,before:item.charges,after:Math.min(g.max,item.charges+1),max:g.max,stored:stored.some(x=>x.id===id),ready:!reason,reason};
}
export function restorationOffers(s){
 return [...packItems(s),...stashItems(s)].filter(x=>x.charges<gearStats(x).max).map(x=>restoreOffer(s,x.id));
}
export function restoreGear(s,id){
 const o=restoreOffer(s,id);if(!o?.ready)return {error:o?.reason||'That item is no longer in your collection.'};
 const recharge=x=>x.id===id?{...x,charges:o.after}:x;
 store(s,packItems(s).map(recharge),claims(s),stashItems(s).map(recharge),chronoGems(s)-o.cost);
 return {error:'',item:{...o.item,charges:o.after},stored:o.stored};
}
export function buildSanctuary(s,key){
 const facility=Object.hasOwn(FACILITIES,key)?FACILITIES[key]:null,home=sanctuaryOf(s);
 if(!facility)return 'Choose a sanctuary facility.';
 if(home.facilities.includes(key))return 'This facility is already built.';
 if(chronoGems(s)<facility.cost)return 'Not enough Chrono gems.';
 store(s,packItems(s),claims(s),stashItems(s),chronoGems(s)-facility.cost);
 s.backpack.sanctuary={...home,facilities:[...home.facilities,key]};
 return '';
}
function store(s,items,claimed=claims(s),stash=stashItems(s),gems=chronoGems(s),preferred=s.backpack?.layout){
 const layout=equipmentMode(s)?(equipmentFits(items)?{}:null):fitPack(items,preferred);if(!layout)throw Error('The gear has no legal arrangement.');
 const home=sanctuaryProgress(s,[...packItems(s),...stashItems(s),...items,...stash]),serials=craftSerials(s);
 s.backpack={version:1,items:items.map(cleanItem),stash:stash.map(cleanItem),claimed:[...new Set(claimed)].filter(validId),gems:Math.min(4096,Math.max(0,gems)),layout,...(autoSellDuplicates(s)?{autoSellDuplicates:true}:{}),...(hasSanctuary(home)?{sanctuary:home}:{}),...(Object.keys(serials).length?{craftSerials:serials}:{})};
 syncEquipment(s);
}
export function packTake(s,id){
 const items=packItems(s),loot=packLoot(s).find(x=>x.id===id);
 if(!loot)return 'That discovery is no longer available.';
 if(equipmentMode(s))return canPack(s,loot)?equipGear(s,id):'That equipment slot is occupied. Compare and equip explicitly.';
 if(slotsUsed(items)+gearStats(loot).size>PACK_CAPACITY)return 'The pack is full. Leave or use an item first.';
 store(s,[...items,loot],[...claims(s),loot.id],stashItems(s),chronoGems(s)+Number(loot.gemAward));return '';
}
export function packDiscard(s,id){
 const items=packItems(s);if(!items.some(x=>x.id===id))return 'That item is not in the pack.';
 const item=items.find(x=>x.id===id);store(s,items.filter(x=>x.id!==id),claims(s),[...stashItems(s),item]);return '';
}
// The reducer awards a single earned gem only after a real legendary route.
export function packEarnGem(s){store(s,packItems(s),claims(s),stashItems(s),chronoGems(s)+1)}
export function packSpend(s,id){
 const items=packItems(s),item=items.find(x=>x.id===id);if(!item||wearable(item))return false;
 item.charges--;store(s,items.filter(x=>x.charges>0));return true;
}
// Socketing never fabricates a physical item or refills depleted charges.
// A time cell adds exactly one current charge; other sockets change only the
// space/effect. Gems are earned by actual claim/crossing receipts.
export function socketOptions(s,id){
 const item=packItems(s).find(x=>x.id===id);if(!item||!chronoGems(s)||s.victory||!s.units.some(u=>u.type==='traveler')||s.factionName)return [];
 const prev=socketOf(item);if(prev&&!canReforge(s))return [];
 return modifiers.filter(m=>legalAffix(item.type,m)&&(!equipmentMode(s)||m!=='compact')&&m!==affixOf(item)&&m!==prev).map(key=>({key,...CHRONO_SOCKETS[key],stats:gearStats({...item,socket:key})}));
}
// A one-gem choice is quoted from the actual candidate, not the generic
// modifier name. The same fitter used by store predicts space and links.
export function socketPreviewOptions(s,id){
 const items=packItems(s),item=items.find(x=>x.id===id);if(!item)return [];
 const before=packLayout(s),used=slotsUsed(items),links=packCombos(s),key=c=>c.type+':'+c.active;
 return socketOptions(s,id).flatMap(option=>{
  const changed={...item,socket:option.key},reforge=!!socketOf(item);
  const incoming={...changed,charges:reforge?Math.min(item.charges,gearStats(changed).max):item.charges+Number(option.key==='charged')},next=items.map(x=>x.id===id?incoming:x),layout=equipmentMode(s)?{}:fitPack(next,before);
  if(!layout)return [];
  const future=packCombos({...s,backpack:{...s.backpack,items:next,layout}}),oldKeys=new Set(links.map(key)),newKeys=new Set(future.map(key));
  return [{...option,item:incoming,reforge,facts:gearComparisonFacts(incoming,item),pack:[used,slotsUsed(next)],layout,
   linked:future.filter(c=>!oldKeys.has(key(c))).map(c=>c.name),unlinked:links.filter(c=>!newKeys.has(key(c))).map(c=>c.name),retained:future.filter(c=>oldKeys.has(key(c))&&(c.active===id||c.support===id)).map(c=>c.name),
   rearranged:items.some(x=>{const a=before[x.id],b=layout[x.id];return a&&b&&(a.x!==b.x||a.y!==b.y||a.rot!==b.rot)})}]
 })
}
export function packSocket(s,id,key){
 const item=packItems(s).find(x=>x.id===id),option=socketPreviewOptions(s,id).find(o=>o.key===key);
 if(!item||!option)return socketOptions(s,id).some(o=>o.key===key)?'No room for this socket. Store another item first.':'Choose one compatible enhancement and have a Chrono gem.';
 const items=packItems(s).map(x=>x.id===id?option.item:x);
 store(s,items,claims(s),stashItems(s),chronoGems(s)-1,option.layout);return '';
}
// At each gate all discovered gear can be stored at the sanctuary. Choose
// which physical six spaces travel; a completed crossing does not refill.
export function packTravelOptions(s){
 return [...packItems(s).map(x=>({...x,packed:true})),...stashItems(s).map(x=>({...x,packed:false})),...packLoot(s).map(x=>({...x,packed:false}))];
}
export function packTravelPlan(s,selected){
 if(gearTreeMode(s)&&Array.isArray(selected)&&selected.length)return {error:'Physical gear remains stored; choose a Sanctuary blueprint.'};
 if(gearTreeMode(s))selected=[];
 const all=packTravelOptions(s),wanted=Array.isArray(selected)?new Set(selected):new Set(all.filter(x=>x.packed).map(x=>x.id));
 if([...wanted].some(id=>!all.some(x=>x.id===id)))return {error:'A chosen item is no longer available.'};
 const items=all.filter(x=>wanted.has(x.id)).map(cleanItem),stash=all.filter(x=>!wanted.has(x.id)).map(cleanItem),gems=chronoGems(s)+packLoot(s).filter(x=>x.gemAward).length;
 const layout=equipmentMode(s)?(equipmentFits(items)?{}:null):fitPack(items,packLayout(s));
 if(!layout)return {error:equipmentMode(s)?'Only one item per equipment slot can cross.':'Only six backpack spaces can cross the gate.'};
 const home=sanctuaryProgress(s,[...items,...stash]),serials=craftSerials(s);
 return {items,stash,gems,layout,error:'',...(autoSellDuplicates(s)?{autoSellDuplicates:true}:{}),...(hasSanctuary(home)?{sanctuary:home}:{}),...(Object.keys(serials).length?{craftSerials:serials}:{})};
}
export function installTravelPack(s,items,stash=[],gems=0,layout={},sell=false,home=null,serials=null){if(gearTreeMode(s)){stash=[...stash,...items];items=[];}if(equipmentMode(s)){const original=items,slots=new Set();items=[];stash=[...stash];for(const x of original){const k=equipmentSlot(x);if(slots.has(k))stash.push(x);else{slots.add(k);items.push(x)}}}store(s,items,[],stash,gems,layout);if(sell)s.backpack.autoSellDuplicates=true;else delete s.backpack.autoSellDuplicates;if(home&&hasSanctuary(normalizeSanctuary(home)))s.backpack.sanctuary=normalizeSanctuary(home);const craft=cleanCraftSerials(serials);if(Object.keys(craft).length)s.backpack.craftSerials=craft}
// Read-only, same conditions in preview and reducer. A pulse never targets
// cities, uncontacted enemies or civilians; it is a fictional emergency item.
export function packTargets(G,s,hero){
 if(!hero?.mp||s.victory)return [];
 const {distance}=G.geometryOf(s),seen=G.knownTiles(s);
 return s.rivals.flatMap((r,j)=>!r.war?[]:(r.units||[]).filter(u=>G.isMilitary(u)&&G.health(u)>0&&seen.has(u.tile)&&distance(hero.tile,u.tile)<=2).map(u=>({rival:j,id:u.id,tile:u.tile,name:G.unitTitle(u),hp:G.health(u)})));
}
function baseGearOffer(G,s,gear,context){
 if(gearTreeMode(s))return {ready:false,reason:'Choose passive gear in Sanctuary between journeys.'};
 if(wearable(gear))return {ready:false,reason:'Passive while equipped.'};
 const h=s.units.find(u=>u.type==='traveler');if(!h||s.victory||s.factionName)return {ready:false,reason:'Atlas must be present.'};
 if(gear.type==='compass')return {ready:h.mp<G.movement(h),reason:'Atlas already has full movement.'};
 if(!h.mp)return {ready:false,reason:'Atlas needs movement remaining.'};
 if(gear.type==='patternwheel'){
  const {engine,map}=context||{},tile=h.tile,t=map?.[tile];
  if(!engine||!t||!G.knownTiles(s).has(tile))return {ready:false,reason:'Stand on a discovered tile.'};
  if(G.owners(s)[tile]!==0)return {ready:false,reason:'Stand on land inside your border.'};
  if(t.site||(s.gateSites||[]).includes(tile)||[...s.cities,...s.rivals.flatMap(r=>r.cities||[]),...(s.cityStates||[])].some(c=>c.tile===tile))return {ready:false,reason:'Choose land away from cities and ruins.'};
  if(s.improvements[tile])return {ready:false,reason:'This tile already has an improvement.'};
  const targets=G.improvementPreviews(engine,s,map,tile).filter(q=>!t.resource||q.connects);
  return {ready:targets.length>0,reason:'No suitable improvement on this tile.',targets,preview:targets.length===1?'Build '+targets[0].name+' here · '+(targets[0].cover?'+'+targets[0].cover+' military cover':targets[0].delta.map((d,i)=>d?((d>0?'+':'')+d+' '+['food','production','gold'][i]):'').filter(Boolean).join(' · ')||'No direct yield change')+(targets[0].connects?' · Connects resource':''):'Choose a land improvement here.'};
 }
 if(gear.type==='pulse'){const targets=packTargets(G,s,h);return {ready:!!targets.length,reason:'No hostile unit within range.',targets}}
 if(gear.type==='salve')return {ready:G.health(h)<100,reason:'Atlas is already at full HP.'};
 if(gear.type==='lens'){const seen=G.knownTiles(s);return {ready:G.geometryOf(s).around(h.tile,gearStats(gear).power).some(k=>!seen.has(k)),reason:'No unexplored land in range.'}}
 if(gear.type==='seedvault'){const c=s.cities[0],gain=gearStats(gear).power;return {ready:!!c,reason:'Found a city first.',preview:c?'Capital food '+c.food+' → '+(c.food+gain)+'.':''}}
 if(travellingForge(gear)){const power=gearStats(gear).power,targets=s.cities.map(c=>({id:c.id,name:c.name,project:c.project||null,before:c.production||0,after:(c.production||0)+power,gain:power}));return {ready:!!targets.length,reason:'Found a city first.',targets,preview:targets.length===1?targets[0].name+' · production '+targets[0].before+' → '+targets[0].after:'Choose a city · +'+power+' production.'}}
 if(gear.type==='folio'||gear.type==='forge')return {ready:!!s.cities.length,reason:'Found a city first.'};
 if(gear.type==='condenser'){const t=G.travelerStatus(s),gain=Math.max(0,Math.min(t.max-t.charge,gearStats(gear).power));return {ready:gain>0,reason:'Relic charges are already full.',gain,preview:'Restore '+gain+' relic charge'+(gain===1?'':'s')+'.'}}
 if(gear.type==='surgeon'){
  const geo=G.geometryOf(s),power=gearStats(gear).power,targets=s.units.filter(u=>u.id!==h.id&&u.type!=='traveler'&&G.isMilitary(u)&&G.health(u)>0&&G.health(u)<100&&geo.distance(u.tile,h.tile)<=2).sort((a,b)=>G.health(a)-G.health(b)||geo.distance(a.tile,h.tile)-geo.distance(b.tile,h.tile)||a.id-b.id).slice(0,3).map(u=>({id:u.id,gain:Math.min(power,100-G.health(u)),name:G.unitTitle(u)}));
  const total=targets.reduce((n,u)=>n+u.gain,0);return {ready:targets.length>0,reason:'No wounded friendly military units within two hexes.',targets,preview:'Heal '+targets.length+' '+(targets.length===1?'unit':'units')+' · '+total+' HP total.'};
 }
 if(gear.type==='hourglass'){
  const geo=G.geometryOf(s),power=gearStats(gear).power,targets=s.units.filter(u=>['scout','builder','settler'].includes(u.type)&&!G.isMilitary(u)&&u.mp===0&&!u.held&&geo.distance(u.tile,h.tile)===1).sort((a,b)=>a.id-b.id).map(u=>({id:u.id,name:G.unitTitle(u),tile:u.tile,before:u.mp,max:G.movement(u),gain:Math.min(power,G.movement(u)-u.mp)})).filter(t=>t.gain>0);
  return {ready:targets.length>0,reason:'No exhausted adjacent scout, builder or settler.',targets,preview:targets.length===1?targets[0].name+' · '+targets[0].before+' → '+(targets[0].before+targets[0].gain)+' / '+targets[0].max+' moves.':'Choose one exhausted civilian · up to +'+power+' moves.'};
 }
 if(gear.type==='ward')return {ready:!h.warded,reason:'Atlas is already warded.'};
 return {ready:false,reason:'Unknown item.'};
}

export function gearOffer(G,s,gear,context){const offer=baseGearOffer(G,s,gear,context);if(!offer.ready)return offer;const combo=comboEffect(G,s,gear);return combo?{...offer,combo}:offer}
