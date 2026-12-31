import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import * as P from './atlas-pack.js';import {WEARABLE_ALTERNATIVES} from './equipment.js';import {wearableVariantArt} from './equipment-variant-art.js';
import {atlasJourneyAction} from './atlas-journey.js';
import {backpackHtml,packTravelHtml,findLootControls} from './atlas-pack-view.js';import {createEngine} from './engine.js';import {beginSaga,advanceSaga} from './saga-engine.js';import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),hero=s=>s.units.find(u=>u.type==='traveler'),opts={id:'random',equipmentMode:1,wearableBuilds:1,spacedGates:1,size:'compact',region:'nile',rivals:2,victory:'sandbox',openingPace:1,openingAdventure:1};
const item=(type,id=type,more={})=>({type,id,charges:1,source:'Test discovery',...more});
function go(s,map,a){const r=G.transition(E,s,map,a);assert.equal(r.error,'',JSON.stringify(a));return r.state}
function make(){let s=G.newLanding(824201,opts),map=G.campaignMap(s);s=go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});const n=G.clone(s);n.campaign={...n.campaign,freeplay:true,rivalGrace:10000};n.rivals.forEach(r=>{r.defeated=true;r.war=false});n.research=null;n.researchQueue=[];return [G.freeze(n),map]}
function stock(s,items){const n=G.clone(s);n.backpack.stash=items;return G.freeze(n)}
test('seeded alternate wearable choices have five distinct types, preserve every old receipt, and match original art',()=>{
 const kinds=['observatory','caravan','workshop','horizon','archive'],found=new Set(),base=new Set();
 for(let seed=1;seed<=20;seed++){
  const s=G.newLanding(seed,opts),legacy=G.clone(s);delete legacy.wearableBuilds;
  for(const [i,kind] of kinds.entries()){const q={key:'ruin:'+i,kind,turn:1,tile:i},x=P.fieldLoot(s,q),y=P.fieldLoot(legacy,q);assert.equal(x.id,y.id);assert.equal(P.equipmentSlot(x),P.equipmentSlot(y));assert.deepEqual(P.fieldLoot(s,q),x);assert.deepEqual(P.fieldLoot(legacy,q),y);if(x.type!==y.type){assert.equal(x.type,WEARABLE_ALTERNATIVES[y.type]);found.add(x.type)}else base.add(x.type)}
 }
 assert.deepEqual([...found].sort(),Object.values(WEARABLE_ALTERNATIVES).sort());assert.equal(base.size,5);
 assert(new Set([...found].map(type=>wearableVariantArt(type))).size===5);for(const type of found)assert.match(wearableVariantArt(type),/atlas-equipment-v196.webp/);
 const s=G.newLanding(824201,opts),legacy=G.clone(s);delete legacy.wearableBuilds;const world=G.DIMENSIONS[0],a=P.expeditionLootPreview(s,world.id,0,world.choices[0].artifact),b=P.expeditionLootPreview(legacy,world.id,0,world.choices[0].artifact);assert(P.wearable(a)&&P.wearable(b));assert.equal(a.id,b.id);assert.equal(P.equipmentSlot(a),P.equipmentSlot(b));
});
test('two named pairs provide real capped movement and science tradeoffs, no refill or hidden duplicate',()=>{
 let [s,map]=make();s=stock(s,[item('survey-gloves'),item('ironbound-boots'),item('archivist-hood'),item('scholar-brooch'),item('wanderer-charm'),item('trail-boots')]);
 const mp=hero(s).mp,baseDef=G.combatStats(hero(s),E).defense,offer=P.equipmentOffer(s,'survey-gloves');
 assert.deepEqual(offer.synergiesAfter.map(x=>x.id),['survey-pair']);assert.equal(offer.before.movement,0);assert.equal(offer.after.movement,1);
 s=go(s,map,{type:'gear-equip',key:'survey-gloves'});assert.equal(G.movement(hero(s)),4);assert.equal(hero(s).mp,mp);assert.equal(G.sightRadius(hero(s),E),2);
 s=go(s,map,{type:'gear-equip',key:'ironbound-boots'});assert.equal(G.combatStats(hero(s),E).defense,baseDef+6);assert.equal(G.movement(hero(s)),4);
 s=go(s,map,{type:'turn'});assert.equal(hero(s).mp,4);const hood=P.equipmentOffer(s,'archivist-hood');assert.equal(hood.before.movement,1);assert.equal(hood.after.movement,0);assert.equal(hood.after.sight,1);
 s=go(s,map,{type:'gear-equip',key:'archivist-hood'});assert.equal(hero(s).mp,3);assert.equal(G.movement(hero(s)),3);assert.equal(G.equipmentScience(s,E),2);
 s=go(s,map,{type:'gear-equip',key:'scholar-brooch'});assert.equal(G.equipmentScience(s,E),4);assert.deepEqual(P.equipmentSynergies(P.packItems(s)).map(x=>x.id),['scholar-pair']);
 const sci=s.science,expected=s.cities.reduce((n,c)=>n+G.economy(E,s,map,c).science,0)+G.extraScience(s,E);s=go(s,map,{type:'turn'});assert.equal(s.science-sci,expected);
 s=go(s,map,{type:'gear-equip',key:'wanderer-charm'});assert.equal(G.equipmentScience(s,E),2);assert.equal(G.movement(hero(s)),4);assert.equal(hero(s).mp,3);
 s=go(s,map,{type:'gear-equip',key:'trail-boots'});assert.equal(G.movement(hero(s)),4);assert.equal(hero(s).mp,3);assert(G.combatStats(hero(s),E).defense<baseDef+6);assert.equal(P.packItems(s).filter(x=>P.equipmentSlot(x)==='boots').length,1);
 assert(P.stashItems(s).some(x=>x.id==='ironbound-boots'));assert(P.stashItems(s).some(x=>x.id==='scholar-brooch'));
});
test('Pilgrim mantle heals exactly once on a real turn in friendly land, never on equip or while away',()=>{
 let [s,map]=make();let n=G.clone(stock(s,[item('pilgrim-mantle','mantle'),item('traveller-coat','coat')]));hero(n).hp=80;s=G.freeze(n);
 s=go(s,map,{type:'gear-equip',key:'coat'});const def=G.combatStats(hero(s),E).defense,q=P.equipmentOffer(s,'mantle');
 assert.equal(q.after.healing,6);assert.equal(q.before.defense-q.after.defense,6);
 s=go(s,map,{type:'gear-equip',key:'mantle'});assert.equal(hero(s).hp,80);assert.equal(G.combatStats(hero(s),E).defense,def-6);
 s=go(s,map,{type:'gear-discard',key:'mantle'});s=go(s,map,{type:'gear-equip',key:'mantle'});assert.equal(hero(s).hp,80);
 s=go(s,map,{type:'turn'});assert.equal(hero(s).hp,86);assert.equal(G.equipmentHealing(E,s,hero(s)),6);
 n=G.clone(s);hero(n).hp=98;s=go(G.freeze(n),map,{type:'turn'});assert.equal(hero(s).hp,100);
 n=G.clone(s);hero(n).hp=70;hero(n).tile=map.find(t=>!['water','mountain'].includes(t.terrain)&&G.owners(n)[t.i]!==0).i;s=G.freeze(n);
 assert.equal(G.equipmentHealing(E,s,hero(s)),0);s=go(s,map,{type:'turn'});assert.equal(hero(s).hp,70);
 assert.equal(E.runPolicy('equipment-healing',[20,96]),4);assert.equal(E.runPolicy('equipment-healing',[6,100]),0);
});
test('the alternative loadout and pair survive an actual crossing and keep exact stored gear; no phantom synergy from stash',()=>{
 let [s,map]=make();s=stock(s,[item('survey-gloves'),item('ironbound-boots'),item('pilgrim-mantle'),item('archivist-hood'),item('wanderer-charm')]);for(const key of ['survey-gloves','ironbound-boots','pilgrim-mantle','wanderer-charm'])s=go(s,map,{type:'gear-equip',key});
 assert.equal(P.equipmentSynergies(P.packItems(s)).length,1);assert.equal(P.equipmentSynergies(P.stashItems(s)).length,0);assert.equal(P.equipmentBonuses(s).movement,1);
 const html=backpackHtml(G,s,{engine:E,map,selected:'slot:body'});assert.match(html,/Pilgrim mantle/);assert.match(html,/HP each turn on friendly land/);assert.match(html,/atlas-equipment-v196.webp/);assert(!html.includes('pack-grid'));
 assert.match(packTravelHtml(s),/atlas-equipment-v196.webp/);
 const a=beginSaga(G,G.newArchive(824201,true,opts)).archive,old=G.clone(s),tile=G.originTile(s);
 old.cities=[{id:1234,name:'First',tile,buildings:[]},{id:1235,name:'Second',tile:tile+1,buildings:[]}];old.techs=['writing','pottery','masonry','irrigation'];old.expeditions=[{world:'eloi',choice:2,artifact:'Eloi token',turn:20},{world:'roc',choice:2,artifact:'Guardian clasp',turn:24}];old.turn=27;old.sagaChapter='stranded';
 const prev=G.commit(a,G.freeze(old),true),plan=P.packTravelPlan(G.current(prev)),result=advanceSaga(G,E,prev,{wearableBuilds:1});assert.equal(result.error,'');const n=G.current(readSave(saveText(result.archive)));assert.equal(n.wearableBuilds,1);assert.deepEqual(P.packItems(n),plan.items);assert.deepEqual(P.stashItems(n),plan.stash);assert.equal(hero(n).equipment.healing,6);assert.equal(G.movement(hero(n)),4);
});

test('actual Atlantis route returns its seeded alternate wearable once, then reuses exact receipt after reload',()=>{
 let [s,map]=make();const tile=G.knownGates(s,map)[0].tile;
 for(let i=0;i<20;i++){const a=atlasJourneyAction(E,s,map,tile);if(a?.type==='attune-gate')break;s=go(s,map,a?.type==='move'?a:{type:'turn'})}
 s=go(s,map,{type:'attune-gate',tile,unit:hero(s).id});for(let i=0;i<8&&!G.expeditionOptions(s,map).length;i++)s=go(s,map,{type:'turn'});
 const gate=G.expeditionOptions(s,map)[0],choice=G.expeditionChoice(E,s,gate.world,0,tile),preview=P.expeditionLootPreview(s,gate.world.id,0,choice.artifact);
 assert.equal(preview.type,'survey-gloves');s=go(s,map,{type:'expedition',tile,unit:hero(s).id,choice:0});assert(P.stashItems(s).some(x=>x.id===preview.id&&x.type===preview.type));assert(!P.packLoot(s).some(x=>x.id===preview.id));assert.equal(P.expeditionLootPreview(s,gate.world.id,0,choice.artifact),null);
 const n=G.current(readSave(saveText(G.commit(G.newArchive(s.seed,true,opts),s))));assert.deepEqual(P.stashItems(n),P.stashItems(s));assert.equal(P.expeditionLootPreview(n,gate.world.id,0,choice.artifact),null);
});
