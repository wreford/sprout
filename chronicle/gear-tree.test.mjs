import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {beginSaga,restartParallelSaga,advanceSaga} from './saga-engine.js';
import {gearTreeStatus,learnGearTree,selectGearTree,gearTreeBonuses,gearTreeWearables} from './gear-tree.js';
import {atlasOutfitIndex} from './atlas-equipment-art.js';
import {expeditionDebriefHtml} from './last-expedition.js';
import {gearTreeHtml} from './gear-tree-view.js';
import {packItems,stashItems} from './atlas-pack.js';
import {profileOf,mergeTravelProfiles} from './legacy-profile.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const options={id:'random',size:'compact',rivals:2,equipmentMode:1,gearTreeMode:1};
const fresh=(seed=824201,opts=options)=>beginSaga(G,G.newArchive(seed,true,opts),{parallel:true,duration:'micro',profile:4}).archive;
const receipt=(a,n)=>({...a,legacyProfile:{version:1,receipts:{'earth:11|stranded':Array.from({length:n},(_,i)=>'discovery:test-'+i)},mastery:{version:1,unlocked:[]}}});
test('fresh gear tree is empty, old equipment mode still has its genuine starter; no unbanked unlock',()=>{
 const a=fresh(),s=G.current(a),old=fresh(824201,{...options,gearTreeMode:0});
 assert.equal(packItems(s).length,0);assert(packItems(G.current(old)).length>0);
 assert.equal(gearTreeStatus(a).available,0);assert.equal(learnGearTree(G,a,'warden-gloves').archive,a);assert(learnGearTree(G,a,'warden-gloves').error);
 assert.match(gearTreeHtml(a),/next point at 8/);
 const denied=G.transition(E,s,G.campaignMap(s),{type:'gear-use',key:'fake'});
 assert.match(denied.error,/Sanctuary/);assert.equal(denied.state,s);
});
test('banked budget, dependency order, duplicate and malformed tree cannot manufacture a blueprint',()=>{
 const a=receipt(fresh(),24);assert.equal(gearTreeStatus(a).available,3);assert(learnGearTree(G,a,'trail-boots').error);
 const b=learnGearTree(G,a,'wayfinder-hat').archive;assert.equal(gearTreeStatus(b).available,2);assert.equal(atlasOutfitIndex(G.current(b).units.find(u=>u.type==='traveler'),G.current(b)),62);assert.equal(learnGearTree(G,b,'wayfinder-hat').archive,b);
 const c=learnGearTree(G,b,'trail-boots').archive;assert.equal(gearTreeStatus(c).available,0);assert.equal(gearTreeBonuses(G.current(c)).movement,1);assert.equal(G.current(c).units.find(u=>u.type==='traveler').mp,3);
 assert.equal(gearTreeBonuses(G.current(c)).sight,0);assert(learnGearTree(G,c,'scholar-brooch').error);
 const forged={...a,saga:{...a.saga,gearTree:{version:1,unlocked:['trail-boots','bogus','warden-gloves','warden-gloves','traveller-coat','scholar-brooch'],selected:'bogus'}}};
 assert.deepEqual(gearTreeStatus(forged).tree.unlocked,['warden-gloves','traveller-coat']);assert.equal(gearTreeStatus(forged).tree.selected,null);
});
test('actual founding seals passive for the world; selection changes only next landing, restore profile retains knowledge',()=>{
 let a=receipt(fresh(),24);a=learnGearTree(G,a,'warden-gloves').archive;a=learnGearTree(G,a,'scholar-brooch').archive;const s=G.current(a),out=G.transition(E,s,G.campaignMap(s),{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert.equal(out.error,'');
 a=G.commit(a,out.state);assert.equal(G.current(a).gearTreeLocked,true);assert.equal(gearTreeStatus(a).preparation,false);
 const b=selectGearTree(G,a,'warden-gloves').archive;assert.equal(G.current(b),G.current(a));assert.equal(gearTreeBonuses(G.current(b)).science,1);
 const next=restartParallelSaga(G,b,G.newArchive(824202,true,options),{duration:'micro',profileVersion:4});assert.equal(next.error,'');assert.equal(gearTreeBonuses(G.current(next.archive)).defense,4);assert.equal(gearTreeStatus(next.archive).tree.selected,'warden-gloves');
 assert.deepEqual(mergeTravelProfiles(b,fresh()).gearTree,profileOf(b).gearTree);assert.equal(packItems(G.current(next.archive)).length,0);
});
test('old actual physical equipment remains owned when crossing to new blueprint marker',()=>{
 let a=fresh(824201,{...options,gearTreeMode:0});const initial=G.current(a),item=packItems(initial)[0];assert(item);
 const s=G.clone(initial);s.units=s.units.filter(u=>u.type!=='traveler');s.victory='Defeat';a=G.commit(a,G.freeze(s));
 const next=advanceSaga(G,E,a,{evacuate:true,gearTreeMode:1,jump:'steady',duration:'micro'});assert.equal(next.error,'');const n=G.current(next.archive);assert.equal(packItems(n).length,0);assert(stashItems(n).some(x=>x.id===item.id&&x.charges===item.charges));
 assert.deepEqual(packItems(initial)[0],item);assert.equal(gearTreeStatus(next.archive).current,null);assert.match(expeditionDebriefHtml(next.archive),/Gear unlocks/);
});
test('visual blueprint tree presents all nine direct actions, real prerequisites, and earned links without changing state',()=>{
 const a=receipt(fresh(),8),before=JSON.stringify(a),html=gearTreeHtml(a),nodes=[...html.matchAll(/<button class="gear-tree-node ([^"]+)" data-do="([^"]+)" data-key="([^"]+)" data-tier="([123])"[^>]*>/g)];
 assert.deepEqual(nodes.map(x=>[x[1],x[3],x[4]]),[['ready','wayfinder-hat','1'],['ready','warden-gloves','1'],['ready','scholar-brooch','1'],['locked','trail-boots','2'],['locked','traveller-coat','2'],['locked','archivist-hood','2'],['locked','pathfinder-kit','3'],['locked','pilgrim-kit','3'],['locked','archive-kit','3']]);
 assert.equal((html.match(/class="gear-tree-link"/g)||[]).length,6);assert.match(html,/Requires Warden gloves/);assert.match(html,/science per turn with a city/);assert.equal(JSON.stringify(a),before);
 const b=learnGearTree(G,a,'warden-gloves').archive,after=gearTreeHtml(b);
 assert.match(after,/gear-tree-node selected" data-do="gear-tree-select" data-key="warden-gloves"[^>]*aria-pressed="true" disabled/);
 assert.equal((after.match(/class="gear-tree-link earned"/g)||[]).length,1);
 assert.match(after,/data-key="traveller-coat"[^>]*disabled/);assert.match(after,/Need 2 more gear points/);assert.match(after,/data-do="gear-tree-select" data-key="">Travel without a blueprint/);
});

test('branch capstones cost six real banked points total, equip only their two actual passives and persist on next arrival',()=>{
 for(const [root,mid,cap,want,art] of [['wayfinder-hat','trail-boots','pathfinder-kit',{movement:1,sight:1,defense:0,science:0},62],['warden-gloves','traveller-coat','pilgrim-kit',{movement:0,sight:0,defense:4,science:0,healing:6},63],['scholar-brooch','archivist-hood','archive-kit',{movement:0,sight:0,defense:0,science:4},null]]){
  let a=receipt(fresh(),48);assert(learnGearTree(G,a,cap).error);a=learnGearTree(G,a,root).archive;a=learnGearTree(G,a,mid).archive;assert.equal(gearTreeStatus(a).available,3);a=learnGearTree(G,a,cap).archive;assert.equal(gearTreeStatus(a).available,0);const s=G.current(a),hero=s.units.find(u=>u.type==='traveler');assert.equal(gearTreeWearables(s).length,2);assert.deepEqual(gearTreeBonuses(s),want);assert.deepEqual(hero.equipment,want);assert.equal(atlasOutfitIndex(hero,s),art);
  const landed=G.transition(E,s,G.campaignMap(s),{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert.equal(landed.error,'');a=G.commit(a,landed.state);
  const selected=selectGearTree(G,a,root).archive;assert.deepEqual(gearTreeBonuses(G.current(selected)),want);
  const next=restartParallelSaga(G,selected,G.newArchive(824202,true,options),{duration:'micro',profileVersion:4});assert.equal(next.error,'');assert.equal(gearTreeWearables(G.current(next.archive)).length,1);
 }
});
