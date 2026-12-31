import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {firstDestinationOptions,destinationJumpOptions} from './chrono-destinations.js';
import {beginSaga,restartAtDestination,sagaProgress,advanceSaga,sagaRetreatStatus,sagaSeed,emergencyRecovery} from './saga-engine.js';
import {closingGateStatus,closingGateMarks,CLOSING_GATE,CLOSING_GATE_LONG,CLOSING_DEADLINE} from './closing-gate.js';
import {ledgerOf,bankUnfinished,mergeTravelProfiles} from './legacy-profile.js';
import {masteryStatus,buyMastery} from './atlas-mastery.js';
import {routeGoalText} from './saga-view.js';
import {closingReturnOrder,atlasCompactJourney} from './atlas-journey.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),flags={openingAdventure:1,openingPace:1,frontierEncounters:1,frontierStories:1,frontierPressure:1,frontierTactics:1,frontierParley:1,tacticalRules:2,spacedGates:1,riverNetworks:1,regionalClimate:1,foundingCouncil:1,firstRuin:1,gearTreeMode:1,equipmentMode:1,worldLaws:1,culture:true,caravanRescue:1};
const prior=beginSaga(G,G.newArchive(1701,true,flags),{parallel:true,duration:'marathon'}).archive;
function expedition(root=824201,modern=false){
 const trial=modern?CLOSING_GATE_LONG:CLOSING_GATE,profile=modern?5:4,offers=firstDestinationOptions(G,root,profile),offer=offers.find(q=>q.route.trial===trial);assert(offer,'every new location menu offers one short challenge');assert.equal(offers.filter(q=>q.route.trial===trial).length,1);
 const next=G.newArchive(offer.seed,true,{...offer.settings,...flags}),start=restartAtDestination(G,prior,next,offer,{profileVersion:profile});assert.equal(start.error,'');
 let a=start.archive,s=G.current(a),map=G.campaignMap(s);
 const act=order=>{const r=G.transition(E,s,map,order);assert.equal(r.error,'',JSON.stringify(order)+' · '+r.error);s=r.state;a=G.commit(a,s,order.type==='turn');return s};
 return {offer,map,get s(){return s},get a(){return a},hero:()=>s.units.find(u=>u.type==='traveler'),act,turn:()=>act({type:'turn'})};
}
function found(x){x.act({type:'settle',unit:x.s.units.find(u=>u.type==='settler').id,councilChoice:0});return x}
function clearRealGuard(x){found(x);const q=x.s.closingGate,h=x.hero();assert.equal(q.guardTile,160);assert.equal(q.gate,159);x.act({type:'move',unit:h.id,tile:144,knownOnly:true});for(let i=0;i<4;i++){x.turn();x.act({type:'attack',unit:h.id,target:q.guard,rival:-1,kind:'hostile'})}x.turn();const offer=G.frontierParleyOffer(E,x.s,x.map,x.hero(),q.guard);assert(offer);assert.equal(x.hero().hp,73);assert.equal(x.s.frontierSites.find(t=>t.id===q.guard).hp,28);x.act({type:'frontier-parley',unit:h.id,target:q.guard,quote:offer.quote});return x}
function bank(x,escape=false){const p=sagaProgress(G,x.a),j=destinationJumpOptions(G,x.a.saga.rootSeed,p.next.id,sagaSeed(x.a.saga.rootSeed,p.next.id),x.a.saga.jumpProfileVersion).find(q=>q.id==='steady'),result=advanceSaga(G,E,x.a,{evacuate:escape,jump:j.id,duration:j.duration.id,destinationQuote:j.quote});assert.equal(result.error,'');return result.archive}
test('quoted location is explicit, short route does not modify ordinary pace and old unquoted campaigns are unchanged',()=>{
 const x=expedition();assert.equal(x.offer.duration.id,'micro');assert.equal(x.offer.settings.pace,'marathon');assert.equal(x.s.chronoJump.trial,CLOSING_GATE);assert.match(routeGoalText(x.offer),/Turn 16/);assert(!routeGoalText(x.offer).includes('new discoveries'));assert(!x.s.closingGate);assert.deepEqual(closingGateMarks(x.s),[]);
 const a=G.newArchive(x.offer.seed,true,{...x.offer.settings,...flags}),ordinary=G.transition(E,G.current(a),G.campaignMap(G.current(a)),{type:'settle',unit:G.current(a).units.find(u=>u.type==='settler').id,councilChoice:0});assert.equal(ordinary.error,'');assert(!ordinary.state.closingGate);
 found(x);assert.equal(x.s.frontierSites.length,ordinary.state.frontierSites.length);assert.equal(x.s.frontierSites.filter(t=>t.closingGateGuardian===1).length,1);
 assert.equal(x.map[x.s.closingGate.gate].site,true);assert.equal(G.caravanRescueOffer(x.s,x.s.closingGate.guard),null);
 assert.deepEqual(closingGateMarks(x.s),[]);
});
test('multi-seed actual landings create a reachable guarded gate without increasing camp count or altering map generation',()=>{
 for(const seed of [1,2,3,7,21,824201,824202,824207,824211,824239,824240,824241]){
  const x=found(expedition(seed)),q=x.s.closingGate,geo=G.geometryOf(x.s);assert(q?.guard&&Number.isSafeInteger(q.gate),'seed '+seed+' no guarded gate');
  assert.equal(x.map[q.gate].site,true);assert(geo.distance(q.gate,q.guardTile)<=2&&geo.distance(q.gate,q.guardTile)>=1);assert.equal(x.s.frontierSites.filter(t=>t.closingGateGuardian===1).length,1);
  assert(x.s.frontierSites.length<=6);assert.equal(x.s.chronoJump.trial,CLOSING_GATE);
  assert(x.s.explored.includes(q.gate),'seed '+seed+' gate should be visible on founding');
 }
});
test('actual combat, real relic and return yield exactly five marks; crossing makes a permanent mastery purchasable',()=>{
 const x=clearRealGuard(expedition()),q=x.s.closingGate;assert.deepEqual(closingGateMarks(x.s),['project:closing-gate-guard']);assert(!sagaProgress(G,x.a).complete);assert(advanceSaga(G,E,x.a,{}).error);
 x.turn();x.act({type:'attune-gate',tile:q.gate,unit:x.hero().id});x.act({type:'expedition',tile:q.gate,unit:x.hero().id,choice:0,loot:'keep'});assert.equal(x.s.expeditions[0].tile,q.gate);assert(!sagaProgress(G,x.a).complete);assert.equal(closingReturnOrder(E,x.s,x.map),null);
 x.turn();const order=closingReturnOrder(E,x.s,x.map);assert(order);assert.match(atlasCompactJourney(E,x.s,x.map),/Return to the first city/);x.act(order);
 assert.equal(x.s.turn,8);assert.equal(x.hero().tile,q.homeTile);assert.equal(x.hero().hp,73);assert(sagaProgress(G,x.a).complete);assert.deepEqual(closingGateMarks(x.s),['project:closing-gate-guard','project:closing-gate-return']);
 const a=bank(x),marks=Object.values(ledgerOf(a)).flat();assert.equal(marks.length,5);assert.equal(a.lastExpedition.masteryPoints,1);assert.equal(a.lastExpedition.recoveredCount,1);assert.equal(masteryStatus(a).available,1);const learned=buyMastery(a,'hard-lessons');assert.equal(learned.error,'');assert(learned.archive.saga.mastery.unlocked.includes('hard-lessons'));
 assert.equal(Object.values(mergeTravelProfiles(a,a).receipts).flat().length,5);
});
test('deadline and retreat lock actual play and bank only earned guard/city; failed run cannot mint success marks',()=>{
 const x=clearRealGuard(expedition());assert.equal(x.s.turn,6);while(x.s.turn<=CLOSING_DEADLINE)x.turn();
 assert.equal(x.s.turn,17);assert(closingGateStatus(x.s).failed);assert(!sagaProgress(G,x.a).complete);const old=x.s,late=G.transition(E,old,x.map,{type:'turn'});assert.equal(late.state,old);assert.match(late.error,/closed/);assert(sagaRetreatStatus(G,x.a).emergency);assert.equal(emergencyRecovery(G,x.a).closedGate,true);assert.equal(masteryStatus(x.a).pendingMarks,2);
 const banked=bank(x,true),marks=Object.values(ledgerOf(banked)).flat();assert.deepEqual(marks,['city:142','project:closing-gate-guard']);assert.equal(banked.lastExpedition.kind,'failed');assert.equal(banked.lastExpedition.newMarks,2);assert.equal(banked.lastExpedition.masteryPoints,0);
 assert.deepEqual(Object.values(bankUnfinished(x.a,x.s).receipts).flat(),marks);
});
test('leaving at landing pays no invented trial rewards; direct forged stage lacks real receipts',()=>{
 const x=expedition();assert.deepEqual(closingGateMarks(x.s),[]);assert.equal(masteryStatus(x.a).pendingMarks,0);
 const f=G.clone(x.s);f.closingGate={version:1,stage:'complete',home:20,homeTile:142,guard:22,guardTile:160,gate:159,founded:1,returned:{turn:1,home:20,tile:142,atlas:18}};
 assert.deepEqual(closingGateMarks(f),[]);assert(!closingGateStatus(f).complete);
});

test('modern short run cannot exit victorious after the former single-portal objective',()=>{
 const x=clearRealGuard(expedition(824201,true)),q=x.s.closingGate;
 assert.match(routeGoalText(x.offer),/Turn 48/);assert.equal(x.offer.goals.worlds,3);
 x.turn();x.act({type:'attune-gate',tile:q.gate,unit:x.hero().id});x.act({type:'expedition',tile:q.gate,unit:x.hero().id,choice:0,loot:'keep'});
 x.turn();x.act({type:'move',unit:x.hero().id,tile:q.homeTile,knownOnly:true});
 const status=closingGateStatus(x.s);
 assert(status.guard&&status.artifact);assert.equal(status.goals.find(g=>g.key==='worlds').value,1);assert.equal(status.goals.find(g=>g.key==='worlds').target,3);
 assert(!status.readyToReturn&&!status.complete);assert(!sagaProgress(G,x.a).complete);assert(advanceSaga(G,E,x.a,{}).error);
 assert(!closingGateMarks(x.s).includes('project:closing-gate-return'));
});
