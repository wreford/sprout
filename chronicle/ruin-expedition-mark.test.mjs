import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {readSave,saveText} from './world-saves.js';
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js';
import {ledgerOf,lifetimeMarks} from './legacy-profile.js';
import {ruinLootHtml} from './atlas-pack-view.js';
import {ruinExpeditionReceipt} from './ruin-encounters.js';
import {parallelForChapter,parallelMarks} from './parallel-histories.js';
import {nearbyRuinAction} from './atlas-journey.js';
import {discoverFind} from './opening.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const settings={id:'random',pace:'marathon',pantheonStrength:1,cityStateDensity:'normal',cityStateStrength:1,culture:true,openingPace:1,openingAdventure:1,expandedArms:1,expandedWorks:1,peacefulRefit:1,patternGear:1,worldsmith:1,worldLaws:1,legendaryRoutes:1,otherTraveller:1,rosterVersion:5,fieldCare:1,companionTravel:1,pavedRoads:1,mountainPass:1,fieldworks:1,sanctuaryStar:1,moreWorlds:G.MORE_WORLDS,guardianAid:1,rareGear:1,tacticalRules:2,pincerRules:1,regionalNames:1,openingArtisans:2,foundingCouncil:1,unityRules:1,deliberateEconomy:1,urbanSites:1,equipmentMode:1,wearableBuilds:1,riverNetworks:1,riverStories:1,spacedGates:1,relicRecharge:1,classicErrands:1,frontierEncounters:1,frontierStories:1,frontierParley:1};
function act(s,map,a){const r=G.transition(E,s,map,a);assert.equal(r.error,'');return r.state}
function visit(seed,marked,gearTreeMode=0){
 let s=G.newLanding(seed,{...settings,gearTreeMode,parallel:parallelForChapter(seed,'stranded',4),...(marked?{firstRuin:1}:{})}),map=G.campaignMap(s);
 s=act(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});
 const home=s.cities[0].tile,geo=G.geometryOf(s),goal=G.knownGates(s,map).map(g=>g.tile).sort((a,b)=>geo.distance(home,a)-geo.distance(home,b))[0];
 while(!s.sites.includes(goal)&&s.turn<=3){
  const u=s.units.find(v=>v.type==='traveler'),p=G.travelPlan(E,s,map,u.tile,{to:goal,knownOnly:true}),path=p.route(goal)||[],step=path.filter(k=>k!==u.tile&&p.dist.get(k)<=u.mp).at(-1);
  s=step===undefined?act(s,map,{type:'turn'}):act(s,map,{type:'move',unit:u.id,tile:step,knownOnly:true});
 }
 assert(s.sites.includes(goal));return {s,map,goal};
}

const mark='project:ruin-expedition';
test('actual new early ruin: ordinary immediate civilization reward unchanged, optional paid mark only on ready claim',()=>{
 const {s,map,goal}=visit(824201,true,1),key='ruin:'+goal,q=G.pendingFinds(s).find(q=>q.key===key),info=G.ruinAdventure(s,q),route=info.encounter;
 assert.equal(s.turn,2);assert(route.canStart);assert.equal(q.kind,'workshop');assert.equal(info.canSearch,false);
 const html=ruinLootHtml(info,key);assert.match(html,/Optional expedition · \+1 mark/);assert.match(html,/18 HP/);assert(!html.includes('Search deeper'));assert(!html.includes('ruin-loot'));
 const immediate=act(s,map,{type:'opening-find',key,choice:0,loot:'keep'});assert.equal(immediate.cities[0].production,s.cities[0].production+24);assert(!ruinExpeditionReceipt(immediate));assert(!parallelMarks(immediate,'stranded').includes(mark));
 const u=s.units.find(u=>u.type==='traveler'),started=act(s,map,{type:'ruin-encounter',key});
 assert.equal(started.units.find(v=>v.id===u.id).hp,u.hp-18);assert.equal(started.units.find(v=>v.id===u.id).mp,0);assert(!ruinExpeditionReceipt(started));assert(!parallelMarks(started,'stranded').includes(mark));assert(G.transition(E,started,map,{type:'opening-find',key,choice:0}).error);
 const ready=act(started,map,{type:'turn'});assert.equal(ready.turn,3);assert(!ruinExpeditionReceipt(ready));const won=act(ready,map,{type:'opening-find',key,choice:0,loot:'keep'});
 assert.equal(won.cities[0].production,ready.cities[0].production+24);assert.equal(ruinExpeditionReceipt(won).key,key);assert.equal(parallelMarks(won,'stranded').filter(m=>m===mark).length,1);assert(G.transition(E,won,map,{type:'opening-find',key,choice:0}).error);
 let a=beginSaga(G,G.newArchive(s.seed,true,{...settings,gearTreeMode:1,firstRuin:1}),{parallel:true,duration:'micro',profile:4}).archive;
 a=G.commit(a,won,true);assert.equal(lifetimeMarks(a),0);a=readSave(saveText(a));assert.equal(ruinExpeditionReceipt(G.current(a)).key,key);
 while(G.current(a).turn<6)a=G.commit(a,act(G.current(a),map,{type:'turn'}),true);
 const x=advanceSaga(G,E,a,{evacuate:true,gearTreeMode:1,jump:'steady',duration:'micro'});assert.equal(x.error,'');assert.equal(x.archive.lastExpedition.kind,'retreated');assert.equal(x.archive.saga.completed.stranded.parallelMarks.filter(m=>m===mark).length,1);assert(!x.archive.saga.completed.stranded.parallelMarks.some(m=>m.startsWith('crossing:')));
 const saved=readSave(saveText(x.archive)),reopened=openSagaChapter(G,saved,'stranded').archive,reenter=advanceSaga(G,E,reopened,{evacuate:true});assert.equal(reenter.error,'');assert.deepEqual(ledgerOf(reenter.archive),ledgerOf(saved));
});
test('legacy early ruin still exposes physical gear and does not award the new expedition mark',()=>{
 const {s,map,goal}=visit(824201,true,0),key='ruin:'+goal,q=G.pendingFinds(s).find(q=>q.key===key),info=G.ruinAdventure(s,q);
 assert.match(ruinLootHtml(info,key),/ruin-loot/);let n=act(s,map,{type:'ruin-encounter',key});n=act(n,map,{type:'turn'});n=act(n,map,{type:'opening-find',key,choice:0,loot:'keep'});assert(!parallelMarks(n,'stranded').includes(mark));
});
