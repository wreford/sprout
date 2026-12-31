import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {SAGA_CHAPTERS} from './atlas-saga.js';
import {beginSaga,sagaProgress,advanceSaga,sagaSeed,sagaRetreatStatus} from './saga-engine.js';
import {destinationJumpOptions} from './chrono-destinations.js';
import {destinationRouteChoicesHtml,routeGoalText} from './saga-view.js';
import {parallelMarks} from './parallel-histories.js';
import {masteryStatus} from './atlas-mastery.js';
import {gearTreeStatus,learnGearTree,gearTreeBonuses} from './gear-tree.js';
import {lifetimeMarks,profileOf,mergeTravelProfiles} from './legacy-profile.js';
import {citylessProgress} from './cityless-expedition.js';
import {singleCityStatus} from './single-city.js';
import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const config={id:'random',size:'compact',rivals:2,culture:true,foundingCouncil:1,openingAdventure:1,gearTreeMode:1,worldLaws:1,tacticalRules:2,frontierPressure:1,frontierTactics:1,frontierEncounters:1,riverNetworks:1,spacedGates:1};
function prior(id,seed=824201){let a=beginSaga(G,G.newArchive(seed,true,config),{parallel:true,duration:'micro',profile:5}).archive;const s=G.clone(G.current(a));s.sagaChapter=id;s.units=s.units.filter(u=>u.type!=='traveler');s.victory='Defeat · Atlas fell';s.turn=5;a=G.commit({...a,saga:{...a.saga,active:id}},G.freeze(s));return a}
function jump(a,mode='steady'){const p=sagaProgress(G,a),o=destinationJumpOptions(G,a.saga.rootSeed,p.next.id,sagaSeed(a.saga.rootSeed,p.next.id),5).find(j=>j.id===mode),c={evacuate:true,jump:o.id,duration:o.duration.id,destinationQuote:o.quote,...config,gearTreeMode:1};delete c.id;delete c.size;delete c.rivals;const out=advanceSaga(G,E,a,c);assert.equal(out.error,'');return {o,a:out.archive,s:G.current(out.archive),choice:c}}
test('every third chapter has one genuinely different rule across all location choices, no old profile change',()=>{
 for(const seed of [42,824201,1336697060])for(const c of SAGA_CHAPTERS.slice(1)){
  const opts=destinationJumpOptions(G,seed,c.id,undefined,5),old=destinationJumpOptions(G,seed,c.id,undefined,4),special=c.id==='roads'?'one-city-v1':c.id==='home'?'cityless-v2':undefined;
  assert.deepEqual(opts,destinationJumpOptions(G,seed,c.id,undefined,5));
  assert(opts.every(o=>o.route.specialRule===special&&o.settings.pace==='marathon'));
  assert(old.every(o=>!o.route.specialRule));
  if(!special)for(const o of opts){const before=old.find(x=>x.id===o.id);if(o.duration.id!=='micro')assert.deepEqual(o,before);else{assert.deepEqual(o.settings,before.settings);assert.deepEqual(o.arrival,before.arrival);assert.deepEqual(o.history,before.history);assert.equal(o.seed,before.seed);assert(o.fresh>=5);assert(o.goals.cities>=2);if(before.goals.worlds)assert(o.goals.worlds>=2);assert.match(o.summary,/5 or more fresh discoveries/);assert(!before.route.freshFloor)}}
  else for(const o of opts){assert(o.quote.includes(special));assert(o.route.goals);assert.equal(o.duration.id,special==='one-city-v1'?'session':'micro');assert.match(routeGoalText(o),special==='one-city-v1'?/One-City Republic.*no extra Settlers/:/No cities or settlers.*Turn 36/)}
 }
});
test('real quoted third-chapter crossing enters one-city rule without applying it to earlier world',()=>{
 const a=prior('first-gate'),before=JSON.stringify(a),{o,a:b,s,choice}=jump(a);
 assert.equal(JSON.stringify(a),before);assert.equal(s.singleCity,1);assert.equal(s.chronoJump.specialRule,'one-city-v1');assert.equal(s.chronoJump.goals.cities,1);assert.equal(s.landing,true);
 const land=G.transition(E,s,G.campaignMap(s),{type:'settle',unit:s.units.find(u=>u.type==='settler').id,councilChoice:0});assert.equal(land.error,'');assert.equal(land.state.cities.length,1);assert(!land.state.units.some(u=>u.type==='settler'));assert(singleCityStatus(land.state));assert.equal(G.availableProject(land.state,land.state.cities[0],'settler',G.campaignMap(s)),false);
 const p=sagaProgress(G,G.commit(b,land.state));assert.equal(p.goals[0].target,1);assert(!p.complete);
 assert(advanceSaga(G,E,a,{...choice,destinationQuote:o.quote.replace('one-city-v1','cityless-v2')}).error);
});
test('real quoted sixth-chapter crossing has no settlers or cities, only earned cache goals and real failure banking',()=>{
 const a=prior('far-shore'),{o,a:b,s,choice}=jump(a);
 assert.equal(s.chronoJump.specialRule,'cityless-v2');assert.equal(s.scenario.parallel,o.history.id);assert.equal(s.landing,false);assert.equal(s.cities.length,0);assert.equal(s.rivals.length,0);assert(!s.units.some(u=>u.type==='settler'));
 assert.deepEqual(sagaProgress(G,b).goals.map(g=>g.key),['field-caches','field-refuge']);assert(!sagaProgress(G,b).complete);assert.equal(citylessProgress(s).remaining,36);
 assert.deepEqual(parallelMarks(s,'home'),[]);assert.equal(masteryStatus(b).pendingMarks,0);
 const html=destinationRouteChoicesHtml(G,a,sagaProgress(G,a));assert.match(html,/No cities or settlers.*Turn 36/);assert(!html.includes('0 discoveries'));
 assert(advanceSaga(G,E,a,{...choice,destinationQuote:o.quote.replace('cityless-v2','one-city-v1')}).error);
 let n=s;while(!n.victory){const step=G.transition(E,n,G.campaignMap(n),{type:'turn'});assert.equal(step.error,'');n=step.state}
 const lost=G.commit(b,n),p=sagaProgress(G,lost);assert(!p.complete);assert(sagaRetreatStatus(G,lost,p).emergency);
 const end=advanceSaga(G,E,lost,{evacuate:true});assert.equal(end.error,'');assert(end.archive.saga.completed.home.lost);assert.deepEqual(end.archive.saga.completed.home.parallelMarks,[]);assert.deepEqual(readSave(saveText(end.archive)),end.archive);
});
test('a real quoted cityless Home expedition can be won by ordinary orders and banks three artifacts exactly once',()=>{
 const a=prior('far-shore',824201),{a:b,s}=jump(a),map=G.campaignMap(s),geo=G.geometryOf(s);let n=s;
 const step=order=>{const r=G.transition(E,n,map,order);assert.equal(r.error,'',JSON.stringify(order));n=r.state};
 const hero=()=>n.units.find(u=>u.type==='traveler');
 for(let i=0;i<260&&!citylessProgress(n).complete&&!citylessProgress(n).failed;i++){
  const field=citylessProgress(n),target=field.nextTile,hostile=n.frontierSites.find(v=>v.tile===target&&v.hp>0);
  if(hostile){
   const attacker=n.units.filter(u=>G.isMilitary(u)&&u.mp).map(u=>({u,t:G.combatTargets(n,u).find(t=>t.id===hostile.id&&t.kind==='hostile')})).find(({u,t})=>t&&G.attackPreview(n,map,u,t,E).remainingHP>0);
   if(attacker){step({type:'attack',unit:attacker.u.id,target:attacker.t.id,kind:'hostile',rival:-1});continue}
   let moved=false;
   for(const u of [...n.units].filter(u=>G.isMilitary(u)&&u.mp).sort((a,b)=>Number(a.type==='traveler')-Number(b.type==='traveler'))){
    const plan=G.travelPlan(E,n,map,u.tile,{knownOnly:true,maxEdge:G.movement(u)}),range=G.MILITARY[u.type].range;
    const choices=[...plan.dist].filter(([k])=>k!==target&&geo.distance(k,target)<=range).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
    if(!choices.length||choices[0][0]===u.tile)continue;
    const to=plan.route(choices[0][0])?.filter(k=>plan.dist.get(k)<=u.mp).at(-1);
    if(to!==undefined){step({type:'move',unit:u.id,tile:to,knownOnly:true});moved=true;break}
   }
   if(moved)continue;
  }else if(hero()?.mp){
   const plan=G.travelPlan(E,n,map,hero().tile,{knownOnly:true,maxEdge:G.movement(hero())}),to=plan.route(target)?.filter(k=>plan.dist.get(k)<=hero().mp).at(-1);
   if(to!==undefined){step({type:'move',unit:hero().id,tile:to,knownOnly:true});continue}
  }
  step({type:'turn'});
 }
 assert(citylessProgress(n).complete,JSON.stringify(citylessProgress(n)));assert(n.turn<=36);assert.equal(n.cities.length,0);
 const completed=G.commit(b,n),p=sagaProgress(G,completed);assert(p.complete);
 const won=advanceSaga(G,E,completed);assert.equal(won.error,'');const receipt=won.archive.saga.completed.home;
 assert(!receipt.lost);assert.deepEqual(receipt.parallelMarks,['crossing:home','field-cache:home:hourglass','field-cache:home:star-lens','field-cache:home:sun-seal','field-return:home']);assert(receipt.memory.artifacts.some(r=>r.artifact==='Sun Seal'));assert(receipt.memory.artifacts.some(r=>r.artifact==='Ember Hourglass'));assert(receipt.memory.artifacts.some(r=>r.artifact==='Star Lens'));
 assert.equal(advanceSaga(G,E,won.archive).archive,won.archive);
 assert.equal(lifetimeMarks(won.archive)-lifetimeMarks(b),5);assert.equal(masteryStatus(won.archive).earned-masteryStatus(b).earned,1);const p2=profileOf(won.archive);assert(p2.receipts['earth:824201|home'].includes('field-return:home')&&p2.receipts['earth:824201|home'].includes('field-cache:home:hourglass'));assert.equal(mergeTravelProfiles(won.archive,won.archive).receipts['earth:824201|home'].length,5);
});

test('cityless v2 preparation can use banked gear before the first order, never after it',()=>{
 const a=prior('far-shore'),{a:b,s}=jump({...a,legacyProfile:{version:1,receipts:{'earth:11|stranded':Array.from({length:24},(_,i)=>'discovery:test-'+i)},mastery:{version:1,unlocked:[]}}});
 assert.equal(gearTreeStatus(b).preparation,true);
 assert.equal(masteryStatus(b).preparation,true);
 const ready=learnGearTree(G,b,'warden-gloves');assert.equal(ready.error,'');
 const n=G.current(ready.archive);assert.equal(gearTreeBonuses(n).defense,4);
 const map=G.campaignMap(n),hero=n.units.find(u=>u.type==='traveler'),plan=G.travelPlan(E,n,map,hero.tile,{knownOnly:true,maxEdge:G.movement(hero)}),to=[...plan.dist].find(([k,c])=>k!==hero.tile&&c<=hero.mp&&!n.frontierSites.some(f=>f.tile===k))?.[0];assert.notEqual(to,undefined);
 const step=G.transition(E,n,map,{type:'move',unit:hero.id,tile:to,knownOnly:true});assert.equal(step.error,'');assert.equal(step.state.turn,1);
 const underway=G.commit(ready.archive,step.state);assert.equal(G.current(underway).gearTreeLocked,true);
 assert.equal(gearTreeStatus(underway).preparation,false);assert.equal(masteryStatus(underway).preparation,false);
 const later=learnGearTree(G,underway,'scholar-brooch');assert.equal(later.error,'');
 assert.equal(gearTreeBonuses(G.current(later.archive)).defense,4);assert.equal(gearTreeBonuses(G.current(later.archive)).science,0);
});
