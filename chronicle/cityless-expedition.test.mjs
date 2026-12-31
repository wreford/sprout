import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import * as G from './game-model.js';import {createEngine} from './engine.js';import {citylessProgress,citylessGoals,citylessMarks,CITYLESS_TURNS} from './cityless-expedition.js';import {endTurn} from './turn-flow.js';import {pendingOrders} from './turn-review.js';import {campaignBackupStats} from './campaign-backup.js';import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const opts={id:'random',size:'compact',rivals:3,region:'aegean',pace:'marathon',victory:'sandbox',culture:true,openingAdventure:1,frontierEncounters:1,riverNetworks:1,spacedGates:1,gearTreeMode:1,citylessContract:1,tacticalRules:2,frontierPressure:1,frontierTactics:1};
const initial=()=>G.newLanding(824207,opts),move=(unit,tile)=>({type:'move',unit,tile,knownOnly:true}),attack=(unit,target)=>({type:'attack',unit,target,kind:'hostile',rival:-1}),turn={type:'turn'};
const orders=[move(19,140),move(20,141),attack(20,21),move(18,140),turn,move(18,155),move(19,127),move(20,127),move(18,140),turn,move(19,112),move(20,112),move(18,127),turn,move(19,113),move(20,113),move(18,112),turn,attack(20,22),move(19,114),attack(19,22),move(18,114),turn,move(18,115),move(18,114),turn,move(18,113),turn,move(18,128),turn,move(18,142)];
function step(s,a,map=G.campaignMap(s)){const r=G.transition(E,s,map,a);assert.equal(r.error,'',JSON.stringify(a)+' '+r.error);assert.equal(r.state.cities.length,0);assert.equal(r.state.rivals.length,0);assert(!r.state.units.some(v=>v.type==='settler'));return r.state}
test('actual empty world, no ordinary city or research order, real guarded cache sites and turn control',()=>{
 const s=initial(),map=G.campaignMap(s),p=citylessProgress(s);
 assert.equal(s.landing,false);assert.equal(s.cities.length,0);assert.equal(s.rivals.length,0);assert.equal(s.cityStates.length,0);assert.deepEqual(s.units.map(v=>v.type),['traveler','warrior','archer']);assert.equal(s.cityless.deadline,CITYLESS_TURNS);assert.equal(p.remaining,14);
 assert.deepEqual(s.gateSites,[p.refuge,...p.targets.map(t=>t.tile)]);for(const t of p.targets){assert(map[t.tile].site);assert(s.explored.includes(t.tile));assert(s.frontierSites.some(q=>q.tile===t.tile&&q.hp>0))}
 for(const a of [{type:'settle',unit:19},{type:'attack',kind:'city',unit:19,target:1},{type:'research',tech:'writing'},{type:'opening-find',key:'ruin:155',choice:0},{type:'attune-gate',tile:155},{type:'expedition',tile:155,choice:0},{type:'bulk-order',kind:'buildings'}]){const r=G.transition(E,s,map,a);assert(r.error);assert.equal(r.state,s)}
 const backup={version:1,active:0,branches:[{name:'Origin',history:[s]}]};assert.equal(campaignBackupStats(backup).cityCount,0);const bad=G.clone(backup);bad.branches[0].history[0].cityless.targets[0].tile=-1;assert.throws(()=>campaignBackupStats(bad),/Invalid cityless expedition/);
 assert.equal(pendingOrders(s,undefined,new Set(),map).research,false);assert.equal(pendingOrders(s,undefined,new Set(),map).cities.length,0);
 const out=endTurn(E,s,map,{settings:{runOnNext:true,scouts:true,builders:true},overrides:{},skip:[]});assert.equal(out.error,'');assert.equal(out.state.turn,2);assert.equal(out.steps.length,0);assert.deepEqual(out.state.units.map(u=>u.tile),s.units.map(u=>u.tile));
 const ordinary=G.newLanding(824207,{...opts,citylessContract:0});assert(ordinary.landing);assert(ordinary.units.some(u=>u.type==='settler'));assert(ordinary.rivals.length>0);assert.equal(citylessProgress(ordinary),null)
});
test('real actions clear guardians, guards cannot pick up the artifact, Atlas returns both, one mark per actual receipt',()=>{
 let s=initial(),map=G.campaignMap(s);
 for(const a of orders.slice(0,5))s=step(s,a,map);
 assert(!s.frontierSites.find(q=>q.id===21).hp);assert.equal(citylessProgress(s).recovered,0);assert.deepEqual(citylessMarks(s,'roads'),[]);
 const guard=step(s,move(19,155),map);assert.equal(citylessProgress(guard).recovered,0);
 s=step(s,orders[5],map);assert.deepEqual(citylessMarks(s,'roads'),['field-cache:roads:sun-seal']);assert(s.cityless.recovered[0].turn===2);
 for(const a of orders.slice(6,-1))s=step(s,a,map);
 assert.equal(citylessProgress(s).recovered,2);assert.equal(citylessProgress(s).complete,false);assert.equal(citylessGoals(s)[1].done,false);
 s=step(s,orders.at(-1),map);const p=citylessProgress(s);assert(p.complete);assert.equal(s.turn,9);assert.equal(s.units.find(u=>u.type==='traveler').tile,p.refuge);
 assert.deepEqual(p.earned.map(r=>[r.id,r.turn]),[['sun-seal',2],['star-lens',6]]);assert.deepEqual(citylessMarks(s,'roads'),['field-cache:roads:sun-seal','field-cache:roads:star-lens','field-return:roads']);
 assert(G.transition(E,s,map,turn).error);const saved=readSave(saveText({version:1,active:0,branches:[{name:'Origin',history:[s]}]}));assert.deepEqual(citylessProgress(G.current(saved)),p);
});
test('deadline or Atlas falling ends this actual run; only earned cache marks survive',()=>{
 let s=initial(),map=G.campaignMap(s);for(const a of orders.slice(0,6))s=step(s,a,map);
 while(!s.victory)s=step(s,turn,map);
 assert.equal(s.turn,15);assert.match(s.victory,/Defeat.*field window/i);assert(citylessProgress(s).failed);assert.deepEqual(citylessMarks(s,'roads'),['field-cache:roads:sun-seal']);
 let weak=G.clone(initial());const wolf=weak.frontierSites[0],hero=weak.units.find(u=>u.type==='traveler');hero.tile=G.geometryOf(weak).adjacent(wolf.tile).find(k=>!['water','mountain'].includes(map[k].terrain));hero.hp=1;weak=step(weak,attack(hero.id,wolf.id),map);assert(citylessProgress(weak).failed);assert(!citylessProgress(weak).atlasAlive);assert.match(weak.victory,/Defeat.*Atlas fell/);assert.deepEqual(citylessMarks(weak,'roads'),[]);assert.equal(G.ensureHero(weak),weak)
});
test('multiple real authored regions yield accessible marked caches; no hypothetical unseen terrain',()=>{
 for(const region of ['nile','andes','great-lakes','baltic','mekong','sahel','rift','thames','italy','ohio','anatolia','indus']){
  const s=G.newLanding(824207,{...opts,region}),m=G.campaignMap(s),p=citylessProgress(s),dry=G.clone(s);dry.frontierSites=[];
  assert.equal(p.targets.length,2);assert.notEqual(p.targets[0].tile,p.targets[1].tile);for(const q of p.targets){assert(m[q.tile].site);const go=G.travelPlan(E,dry,m,p.refuge,{knownOnly:true,maxEdge:3}).route(q.tile),back=G.travelPlan(E,dry,m,q.tile,{knownOnly:true,maxEdge:3}).route(p.refuge);assert(go?.length&&back?.length,region+' inaccessible cache')}
 }
});
