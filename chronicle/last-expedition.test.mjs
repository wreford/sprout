import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';
import {beginSaga,advanceSaga,restartParallelSaga,openSagaChapter,sagaRetreatStatus,sagaProgress,emergencyRecovery} from './saga-engine.js';
import {ledgerOf,lifetimeMarks} from './legacy-profile.js';import {masteryStatus} from './atlas-mastery.js';
import {packItems,stashItems,chronoGems,packLoot,gearStats} from './atlas-pack.js';
import {lastExpeditionOf,expeditionDebriefHtml} from './last-expedition.js';
import {saveText,readSave} from './world-saves.js';import {sagaHtml} from './saga-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const landing=seed=>G.newArchive(seed,true,{id:'gateway',victory:'sandbox',rivals:1,size:'compact',pace:'marathon',culture:true});
const go=(s,map,a)=>{const r=G.transition(E,G.freeze(s),map,a);assert.equal(r.error,'');return r.state};
function landed(seed=824201){
 let a=beginSaga(G,landing(seed),{parallel:true,duration:'micro',profile:4}).archive,s=G.current(a),map=G.campaignMap(s);
 s=G.clone(go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}));
 // Boundary fixture: place the actual Atlas at an actual gate. The rewards
 // themselves are earned through normal expedition/gear reducers below.
 const tile=s.gateSites[0],hero=s.units.find(u=>u.type==='traveler');Object.assign(hero,{tile,mp:3,hp:60});s.attunedGates=[tile];s.gatewayLinks={[tile]:'eloi'};s.explored=[...new Set([...s.explored,...G.geometryOf(s).around(tile,3)])];s.traveler.charge=6;
 s=go(s,map,{type:'expedition',tile,choice:0});const found=packLoot(s).find(x=>x.id.endsWith(':world:eloi'));assert(found?.gemAward);
 s=go(s,map,{type:'gear-take',key:found.id});s=go(s,map,{type:'gear-discard',key:found.id});assert.equal(chronoGems(s),1);
 const draft=G.clone(s),h=draft.units.find(u=>u.type==='traveler');h.hp=40;h.mp=3;
 s=go(draft,map,{type:'gear-use',key:packItems(draft).find(x=>x.type==='salve').id});assert.equal(packItems(s).find(x=>x.type==='salve').charges,1);
 return {a:G.commit(a,s,true),map,found}
}
test('actual emergency exit banks existing rewards, retains spent gear charges, and does not award a victory mark',()=>{
 const {a,found}=landed(),s=G.clone(G.current(a));s.units=s.units.filter(u=>u.type!=='traveler');s.victory='Defeat · Atlas fell'; // explicit defeated boundary fixture
 const before=G.commit(a,G.freeze(s),true),snapshot=JSON.stringify(before),p=masteryStatus(before),charge=packItems(s).find(x=>x.type==='salve');
 const out=advanceSaga(G,E,before,{evacuate:true,gear:[charge.id]});assert.equal(out.error,'');
 const n=G.current(out.archive),q=lastExpeditionOf(out.archive);assert.equal(q.kind,'fallen');assert.equal(q.gemToll,1);assert.equal(q.gems,0);
 assert.equal(q.newMarks,lifetimeMarks(out.archive)-lifetimeMarks(before));assert.equal(q.masteryPoints,masteryStatus(out.archive).earned-p.earned);assert.equal(q.otherWorlds,1);
 assert(!out.archive.saga.completed.stranded.parallelMarks.some(m=>m.startsWith('crossing:')||m.startsWith('jump:')));
 assert.equal(q.packed[0].charges,1);assert.equal(q.packed.length,packItems(n).length);assert.equal(q.storedCount,stashItems(n).length);assert(stashItems(n).some(x=>x.id===found.id));assert(q.recovered.some(x=>x.name===gearStats(found).name));assert.equal(q.companions,0);
 assert.equal(JSON.stringify(before),snapshot);const restored=readSave(saveText(out.archive));assert.deepEqual(lastExpeditionOf(restored),q);
 const reopened=openSagaChapter(G,restored,'stranded').archive,repeated=advanceSaga(G,E,reopened,{evacuate:true});assert.equal(repeated.error,'');assert.deepEqual(lastExpeditionOf(repeated.archive),q);assert.deepEqual(ledgerOf(repeated.archive),ledgerOf(restored));
 assert.match(expeditionDebriefHtml(restored),/Atlas fell/);assert.match(expeditionDebriefHtml(restored),/1 gem spent crossing/);assert.equal((sagaHtml(G,restored,sagaProgress(G,restored)).match(/LAST EXPEDITION/g)||[]).length,1)
});
test('voluntary escape after five actual turns records real progress once; restarting retains earlier banked marks without double banking',()=>{
 let {a,map}=landed(),s=G.current(a);
 for(let i=0;i<5;i++){s=go(s,map,{type:'turn'});a=G.commit(a,s,true)}
 assert(sagaRetreatStatus(G,a).voluntary);const out=advanceSaga(G,E,a,{evacuate:true});assert.equal(out.error,'');const q=lastExpeditionOf(out.archive);assert.equal(q.kind,'retreated');assert.equal(q.newMarks,lifetimeMarks(out.archive)-lifetimeMarks(a));
 const fresh=landing(824202),next=restartParallelSaga(G,out.archive,fresh,{duration:'micro'});assert.equal(next.error,'');const r=lastExpeditionOf(next.archive);assert.equal(r.whole,true);assert.equal(r.newMarks,0);assert.equal(r.recordedMarks,lifetimeMarks(out.archive));assert.equal(lifetimeMarks(next.archive),lifetimeMarks(out.archive));assert.equal(r.gems,chronoGems(G.current(next.archive)));
});
test('older archives display only actual recorded facts, no fabricated delta or gear, and no receipt on mere render',()=>{
 const a=landing(9),before=JSON.stringify(a);assert.equal(expeditionDebriefHtml(a),'');assert.equal(JSON.stringify(a),before);
 const old={...a,saga:{parallel:true,rootSeed:9,active:'first-gate',completed:{stranded:{turn:8,lost:true,retreat:{kind:'voluntary',gemCost:1},memory:{arrival:{name:'Old Earth'}},parallelMarks:['world:eloi','city:3']}}}};
 const oldText=JSON.stringify(old),q=lastExpeditionOf(old);assert.equal(q.version,0);assert.equal(q.recordedMarks,2);assert.equal(q.gems,undefined);assert.match(expeditionDebriefHtml(old),/exact reward delta unavailable/);assert.equal(JSON.stringify(old),oldText)
});
test('successful crossing has actual milestone receipt and no toll; direct defeated restart banks only previously unbanked marks',()=>{
 const {a}=landed(),s=G.clone(G.current(a)),tile=G.originTile(s);
 // Boundary fixture for success; actual expedition, gear and crossing are
 // reducer actions, not a claim of playing the entire map.
 s.cities.push({id:9901,tile:tile+2,name:'Second',pop:1,food:0,production:0,project:null,buildings:[]});
 s.techs=G.TECHS.slice(0,10).map(t=>t.id);s.sagaDiscoveryGoal=4;s.chronoJump={id:'steady',duration:'micro',goals:{cities:2,worlds:1}};s.turn=20;
 const before=G.commit(a,G.freeze(s),true);assert(sagaProgress(G,before).complete);
 const out=advanceSaga(G,E,before,{jump:'steady',duration:'micro'});assert.equal(out.error,'');const q=lastExpeditionOf(out.archive);
 assert.equal(q.kind,'crossed');assert.equal(q.gemToll,0);assert.equal(q.gems,chronoGems(G.current(out.archive)));assert.equal(q.newMarks,lifetimeMarks(out.archive)-lifetimeMarks(before));assert.equal(q.masteryPoints,masteryStatus(out.archive).earned-masteryStatus(before).earned);
 assert(out.archive.saga.completed.stranded.parallelMarks.includes('crossing:stranded'));
 const failed=G.clone(s);failed.units=failed.units.filter(u=>u.type!=='traveler');failed.victory='Defeat · Atlas fell';const lost=G.commit(a,G.freeze(failed),true),reset=restartParallelSaga(G,lost,landing(825000),{duration:'micro'});assert.equal(reset.error,'');
 const r=lastExpeditionOf(reset.archive);assert.equal(r.kind,'fallen');assert(r.newMarks>0);assert.equal(r.masteryPoints,masteryStatus(reset.archive).earned-masteryStatus(lost).earned);assert(!Object.values(ledgerOf(reset.archive)).flat().some(m=>m.startsWith('crossing:')));
});


test('real fatal battle exposes exact emergency quote and direct safe default crossing once',()=>{
 const {a,map}=landed(),s=G.clone(G.current(a)),hero=s.units.find(u=>u.type==='traveler'),geo=G.geometryOf(s),target=geo.adjacent(hero.tile).find(k=>!['water','mountain'].includes(map[k].terrain)&&!s.units.some(u=>u.tile===k)&&!s.rivals.some(r=>r.cities.some(c=>c.tile===k)));
 hero.hp=1;hero.mp=3;const rival=s.rivals[0];rival.war=true;rival.treaty=false;rival.defeated=false;rival.units=[{id:9901,type:'warrior',tile:target,mp:2,hp:100}];
 const alive=G.commit(a,G.freeze(s),true);assert.equal(emergencyRecovery(G,alive),null,'injury alone is not defeat');
 const t=G.combatTargets(s,hero).find(t=>t.id===9901),v=G.attackPreview(s,map,hero,t,E);assert.equal(v.remainingHP,0);
 const dead=go(s,map,{type:'attack',unit:hero.id,target:t.id,rival:t.rival,kind:t.kind});assert(!dead.units.some(u=>u.type==='traveler'));assert.equal(dead.victory,'');
 const lost=G.commit(alive,dead,true),before=JSON.stringify(lost),q=emergencyRecovery(G,lost);assert(q.fallen&&q.ready&&q.destination);assert.equal(q.gemCost,1);
 const out=advanceSaga(G,E,lost,{evacuate:true,jump:q.destination.jump,duration:q.destination.duration,destinationQuote:q.destination.destinationQuote});assert.equal(out.error,'');assert.equal(JSON.stringify(lost),before);
 const receipt=lastExpeditionOf(out.archive),marks=out.archive.saga.completed.stranded.parallelMarks;assert.equal(receipt.kind,'fallen');assert.equal(receipt.newMarks,q.marks);assert.equal(receipt.masteryPoints,q.points);assert.equal(receipt.gemToll,q.gemCost);assert(!marks.some(m=>m.startsWith('crossing:')||m.startsWith('jump:')));
 assert.equal(emergencyRecovery(G,out.archive),null);assert.equal(emergencyRecovery(G,openSagaChapter(G,out.archive,'stranded').archive),null);
 const reloaded=readSave(saveText(out.archive));assert.deepEqual(ledgerOf(reloaded),ledgerOf(out.archive));assert.deepEqual(lastExpeditionOf(reloaded),receipt);
 const reopened=openSagaChapter(G,reloaded,'stranded').archive,again=advanceSaga(G,E,reopened,{evacuate:true});assert.equal(again.error,'');assert.deepEqual(ledgerOf(again.archive),ledgerOf(out.archive));assert.deepEqual(lastExpeditionOf(again.archive),receipt);
});

test('first-day receipt has three accurate visible reward counters and leaves item details optional',()=>{
 const {a}=landed(),s=G.clone(G.current(a));
 s.units=s.units.filter(u=>u.type!=='traveler');s.victory='Defeat · Atlas fell';
 const before=G.commit(a,G.freeze(s)),out=advanceSaga(G,E,before,{evacuate:true});assert.equal(out.error,'');
 const q=lastExpeditionOf(out.archive),html=expeditionDebriefHtml(out.archive);
 assert.match(html,/class="expedition-rewards-grid"/);
 assert(html.includes('<b>+'+q.newMarks+'</b><small>Travel marks</small>'));
 assert(html.includes('<b>+'+q.masteryPoints+'</b><small>Mastery points</small>'));
 assert(html.includes('<b>+'+(q.gearPoints||0)+'</b><small>Gear points</small>'));
 assert.match(html,/<details class="expedition-receipt-detail"><summary>What came home/);
 assert(!html.includes('<details open'));assert.match(html,/Atlas fell/);
});
