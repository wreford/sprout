import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import * as P from './atlas-pack.js';import {createEngine} from './engine.js';
import {backpackHtml,findLootControls,packTravelHtml,socketMenuHtml} from './atlas-pack-view.js';
import {beginSaga,advanceSaga} from './saga-engine.js';
import {readSave,saveText} from './world-saves.js';import {atlasJourneyAction} from './atlas-journey.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),hero=s=>s.units.find(u=>u.type==='traveler');
const opts={id:'random',equipmentMode:1,spacedGates:1,size:'compact',region:'nile',rivals:2,victory:'sandbox',openingPace:1,openingAdventure:1};
const make=()=>{const s=G.newLanding(824201,opts),map=G.campaignMap(s);return [go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}),map]};
function go(s,map,a){const out=G.transition(E,s,map,a);assert.equal(out.error,'',JSON.stringify(a));return out.state}
function item(type,id=type,more={}){return {type,id,charges:1,source:'Test discovery',...more}}
function stock(s,items){const n=G.clone(s);n.backpack.stash=items;return G.freeze(n)}
test('named wearable slots change actual Atlas movement, sight, defense and national science without giving free moves',()=>{
 let [s,map]=make();assert.equal(G.sightRadius(hero(s),E),2);assert.equal(P.packItems(s)[0].type,'wayfinder-hat');
 s=stock(s,[item('trail-boots'),item('warden-gloves'),item('traveller-coat'),item('scholar-brooch'),item('trail-boots','better',{rarity:'Rare'})]);
 const mp=hero(s).mp,def=G.combatStats(hero(s),E).defense;for(const key of ['trail-boots','warden-gloves','traveller-coat','scholar-brooch'])s=go(s,map,{type:'gear-equip',key});
 assert.equal(hero(s).mp,mp);assert.equal(G.movement(hero(s)),4);assert.equal(G.combatStats(hero(s),E).defense,def+10);
 assert.equal(G.equipmentScience(s,E),1);assert.equal(P.packItems(s).length,5);
 const g=G.clone(s);g.research=null;g.researchQueue=[];g.rivals.forEach(r=>{r.defeated=true;r.war=false});s=G.freeze(g);
 const expected=G.extraScience(s,E)+s.cities.reduce((n,c)=>n+G.economy(E,s,map,c).science,0),initial=s.science;
 s=go(s,map,{type:'turn'});assert.equal(hero(s).mp,4);assert.equal(s.science-initial,expected);
 s=go(s,map,{type:'gear-equip',key:'better'});assert.equal(G.movement(hero(s)),4);assert.equal(hero(s).mp,4);assert.equal(G.combatStats(hero(s),E).defense,def+11);assert(P.stashItems(s).some(x=>x.id==='trail-boots'));
 s=go(s,map,{type:'gear-discard',key:'better'});assert.equal(hero(s).mp,3);s=go(s,map,{type:'gear-equip',key:'better'});assert.equal(hero(s).mp,3);assert.equal(P.packItems(s).filter(x=>P.equipmentSlot(x)==='boots').length,1);
 s=go(s,map,{type:'gear-discard',key:'scholar-brooch'});assert.equal(G.equipmentScience(s,E),0);assert(G.transition(E,s,map,{type:'gear-use',key:'better'}).error);assert(G.transition(E,s,map,{type:'gear-autopack'}).error);
});
test('wearable loot preview, actual field reward, stored gear, explicit equip and genuine gem enchant are exact',()=>{
 let [s,map]=make();const n=G.clone(s),q={key:'ruin:171',kind:'workshop',turn:1,tile:171};n.fieldFinds=[q];s=G.freeze(n);
 const loot=P.fieldLoot(s,q),stats=P.gearStats(loot);assert.equal(loot.type,'warden-gloves');assert.match(findLootControls(s,q),/Equip/);
 s=go(s,map,{type:'opening-find',key:q.key,choice:0,loot:'keep'});assert(P.stashItems(s).some(x=>x.id===loot.id));assert(!P.packLoot(s).some(x=>x.id===loot.id));assert.deepEqual(P.bestEquipmentUpgrade(s),{type:'gear-equip',key:loot.id});
 s=go(s,map,{type:'gear-equip',key:loot.id});assert.deepEqual(P.packItems(s).find(x=>x.id===loot.id).rarity,loot.rarity);
 assert.equal(hero(s).equipment.defense,stats.passive.defense);
 const g=G.clone(s);g.backpack.gems=1;g.backpack.items=g.backpack.items.map(x=>x.id===loot.id?{...x,affix:undefined}:x);s=G.freeze(g);
 const old=P.chronoGems(s),options=P.socketOptions(s,loot.id);assert.deepEqual(options.map(x=>x.key),['potent']);assert.match(socketMenuHtml(s,loot.id),/Echo gem/);
 s=go(s,map,{type:'gear-socket',key:loot.id,socket:'potent'});assert.equal(P.chronoGems(s),old-1);assert.equal(P.gearStats(P.packItems(s).find(x=>x.id===loot.id)).socket,'potent');
 assert(G.transition(E,s,map,{type:'gear-socket',key:loot.id,socket:'compact'}).error);
 const html=backpackHtml(G,s,{engine:E,map,selected:'slot:gloves'});assert.match(html,/Atlas’s gear/);assert.match(html,/Warden gloves/);assert(!html.includes('pack-grid'));assert(!html.includes('Auto-pack'));assert(!html.includes('Use relic'));assert.match(packTravelHtml(s),/6 worn/);
});
test('actual gate entry awards passive, keeps receipt once, and legacy conversion preserves all prior items and charges',()=>{
 let [s,map]=make();const tile=G.knownGates(s,map)[0].tile;
 for(let i=0;i<20;i++){const a=atlasJourneyAction(E,s,map,tile);if(a?.type==='attune-gate')break;s=go(s,map,a?.type==='move'?a:{type:'turn'})}
 s=go(s,map,{type:'attune-gate',tile,unit:hero(s).id});for(let i=0;i<8&&!G.expeditionOptions(s,map).length;i++)s=go(s,map,{type:'turn'});
 const g=G.expeditionOptions(s,map)[0],p=G.expeditionChoice(E,s,g.world,0,tile),loot=P.expeditionLootPreview(s,g.world.id,0,p.artifact);assert(P.wearable(loot));
 s=go(s,map,{type:'expedition',tile,unit:hero(s).id,choice:0});assert(P.stashItems(s).some(x=>x.id===loot.id));assert(!P.packLoot(s).some(x=>x.id===loot.id));assert(P.chronoGems(s)>0);
 let old=G.newLanding(4,{id:'random'}),oldMap=G.campaignMap(old),before=P.packItems(old);old=go(old,oldMap,{type:'equipment-start'});
 assert.equal(old.equipmentMode,1);assert.equal(old.wearableLoot,undefined);for(const x of before)assert.deepEqual([...P.packItems(old),...P.stashItems(old)].find(y=>y.id===x.id),x);
 assert.equal(P.packItems(old).filter(x=>P.equipmentSlot(x)==='relic').length,1);
 assert(P.wearable(P.equippedGear(old).head));const salve=before.find(x=>x.type==='salve');old=go(old,oldMap,{type:'gear-equip',key:salve.id});assert.equal(P.equippedGear(old).relic.id,salve.id);
});
test('crossing and save preserve worn slots, stash and spent relic state, reject duplicate slots',()=>{
 let [s,map]=make();s=stock(s,[item('trail-boots'),item('trail-boots','other',{rarity:'Rare'}),item('salve','salve',{charges:1}),item('ward','ward'),item('warden-gloves'),item('traveller-coat'),item('scholar-brooch')]);
 for(const key of ['trail-boots','salve','warden-gloves','traveller-coat','scholar-brooch'])s=go(s,map,{type:'gear-equip',key});assert.equal(P.packItems(s).length,6);
 assert(P.packTravelPlan(s,['trail-boots','other']).error);assert(P.packTravelPlan(s,['salve','ward']).error);
 const plan=P.packTravelPlan(s),newWorld=G.clone(G.newLanding(7,opts));P.installTravelPack(newWorld,plan.items,plan.stash,plan.gems,plan.layout,plan.autoSellDuplicates,plan.sanctuary,plan.craftSerials);
 assert.deepEqual(P.packItems(newWorld),plan.items);assert.deepEqual(P.stashItems(newWorld),plan.stash);assert.equal(P.equippedGear(newWorld).relic.charges,1);
 assert.deepEqual(G.current(readSave(saveText(G.commit(G.newArchive(7,true,opts),G.freeze(newWorld))))),G.freeze(newWorld));
 // Real chapter transition, controlled completed milestone fixture (not a natural whole campaign).
 const a=beginSaga(G,G.newArchive(824201,true,opts)).archive,old=G.clone(s),tile=G.originTile(s);
 old.cities=[{id:1234,name:'First',tile,buildings:[]},{id:1235,name:'Second',tile:tile+1,buildings:[]}];
 old.techs=['writing','pottery','masonry','irrigation'];old.expeditions=[{world:'eloi',choice:2,artifact:'Eloi token',turn:20},{world:'roc',choice:2,artifact:'Guardian clasp',turn:24}];old.turn=27;old.sagaChapter='stranded';
 const previous=G.commit(a,G.freeze(old),true),exact=P.packTravelPlan(G.current(previous)),crossed=advanceSaga(G,E,previous,{equipmentMode:1});assert.equal(crossed.error,'');
 const future=G.current(crossed.archive);assert.equal(future.equipmentMode,1);assert.deepEqual(P.packItems(future),exact.items);assert.deepEqual(P.stashItems(future),exact.stash);assert.equal(P.equippedGear(future).relic.charges,1);assert.equal(G.movement(hero(future)),4);
 
});
test('sight changes actual move revelation and defence changes actual attack receipt, not just displayed numbers',()=>{
 let [s,map]=make();const without=go(s,map,{type:'gear-discard',key:P.equippedGear(s).head.id}),h=hero(s),plan=G.travelPlan(E,s,map,h.tile,{knownOnly:true});
 let more=false;for(const [tile,cost] of plan.dist){if(tile===h.tile||cost>h.mp)continue;const a={type:'move',unit:h.id,tile,knownOnly:true},x=G.transition(E,s,map,a),y=G.transition(E,without,map,a);if(!x.error&&!y.error&&x.state.explored.length>y.state.explored.length){more=true;break}}
 assert(more,'hat reveals additional actual hexes along a legal move');
 const n=G.clone(stock(s,[item('traveller-coat')]));n.rivals[0].war=true;const target=G.geometryOf(n).adjacent(hero(n).tile).find(k=>!['water','mountain'].includes(map[k].terrain));n.rivals[0].units=[{id:900,type:'warrior',tile:target,hp:100,mp:2}];n.explored=[...new Set([...n.explored,target])].sort((a,b)=>a-b);s=G.freeze(n);
 const armored=go(s,map,{type:'gear-equip',key:'traveller-coat'}),order={type:'attack',unit:hero(s).id,kind:'unit',rival:0,target:900};
 const before=G.transition(E,s,map,order),after=G.transition(E,armored,map,order);assert.equal(before.error,'');assert.equal(after.error,'');assert(after.battle.counter<before.battle.counter);assert(G.health(hero(after.state))>G.health(hero(before.state)));
});
