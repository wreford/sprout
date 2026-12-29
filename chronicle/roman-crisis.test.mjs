import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {romanStatus,romanYield,chooseRomanPolicy,romanLegacy,ROME_ART} from './roman-crisis.js'
import {romanCard,romanDialog} from './roman-view.js'
import {parallelForChapter,parallelHistory,parallelMarks,parallelLegacy} from './parallel-histories.js'
import {chooseChronoJump} from './chrono-jumps.js'
import {watchStep,sceneRecipe} from './watch-model.js'
import {beginSaga,advanceSaga,sagaProgress,openSagaChapter} from './saga-engine.js'
import {travelHtml} from './saga-view.js'
import {readSave,saveText} from './world-saves.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const config={id:'sandbox',parallel:'roman-crossroads',rivals:3,pace:'standard',difficulty:'easy',culture:true};
const go=(s,order)=>{const q=G.transition(E,s,G.campaignMap(s),order);assert.equal(q.error,'');return q.state};
const landed=()=>go(G.newLanding(10477,config),{type:'settle',unit:G.newLanding(10477,config).units.find(u=>u.type==='settler').id});
const normal=s=>{const q=G.clone(s);delete q.romanCrisis;return G.economy(E,q,G.campaignMap(s),q.cities[0])};
test('Rome is an explicit dated Earth: Italian geography, market, shared crisis, legacy plan unchanged',()=>{
 const s=G.newLanding(10477,config);assert.equal(s.arrival.year,476);assert.equal(s.arrival.region,'italy');assert.equal(s.scenario.era,'classical');assert(s.rivals.every(r=>r.romanCrisis?.ends===13));assert.deepEqual(s.rivals.map(r=>r.focus),['commerce','science','industry']);assert(existsSync(new URL('art/'+ROME_ART,import.meta.url)));
 assert(!romanStatus(E,G.newLanding(s.seed,{...config,parallel:'off'})));assert(G.transition(E,s,G.campaignMap(s),{type:'roman-choice',key:'roads'}).error);
 const ids=['first-gate','roads','archive','far-shore','home'];for(let i=0;i<40;i++){const old=ids.map(id=>parallelForChapter(i,id,1)),fresh=ids.map(id=>parallelForChapter(i,id,2));assert(!old.includes('roman-crossroads'));assert.equal(fresh.filter(x=>x==='roman-crossroads').length,1);assert(fresh.some(x=>parallelHistory(x).procedural));assert.deepEqual(fresh,ids.map(id=>parallelForChapter(i,id,2)));const chapter=ids[fresh.indexOf('roman-crossroads')],route=chooseChronoJump(i,chapter,'steady',undefined,'micro',2);assert.equal(route.settings.region,'italy')}
})
test('real city yields and gold deltas diverge; choice is irreversible, persistent, and does not mutate the prior snapshot',()=>{
 const a=landed(),m=G.campaignMap(a),original=JSON.stringify(a),baseline=normal(a),econ=s=>G.economy(E,s,m,s.cities[0]);
 assert.equal(econ(a).gold,Math.max(0,baseline.gold-2));assert(romanCard(E,a).includes('Council decision'));assert.match(romanDialog(E,a),/Historical inspiration/);
 const roads=go(a,{type:'roman-choice',key:'roads'}),records=go(a,{type:'roman-choice',key:'records'});
 assert.equal(roads.gold,a.gold-10);assert.equal(records.gold,a.gold-8);assert.equal(econ(roads).gold,baseline.gold);assert.equal(econ(records).science,baseline.science+1);
 assert.equal(JSON.stringify(a),original);assert(G.transition(E,roads,m,{type:'roman-choice',key:'records'}).error);assert(G.transition(E,G.freeze({...a,gold:0}),m,{type:'roman-choice',key:'roads'}).error);
 assert.equal(romanLegacy(roads),null);const later=G.clone(roads);later.turn=14;assert.equal(econ(later).gold,normal(later).gold+1);assert.deepEqual(romanLegacy(later),{key:'roads',gold:8,science:0});assert.equal(romanCard(E,later),'');assert.match(romanDialog(E,later),/Carry 8 gold/);
 const lib=G.clone(records);lib.cities[0].buildings.push('library');assert.equal(econ(lib).science,normal(lib).science+2);lib.turn=14;assert.equal(econ(lib).science,normal(lib).science+1);assert.deepEqual(romanLegacy(lib),{key:'records',gold:0,science:8});assert(parallelMarks(lib,'roads').includes('project:rome-records'));
})
test('shared Sprout policy powers actual Watch and CPU decisions; forecast crosses recovery boundary',()=>{
 const a=landed(),m=G.campaignMap(a);assert.equal(chooseRomanPolicy(E,a,'commerce').key,'roads');assert.equal(chooseRomanPolicy(E,a,'science').key,'records');
 const w=watchStep(E,a,m,'science');assert.equal(w.state.romanCrisis.choice,'records');assert(w.state.rivals.every(r=>r.romanCrisis.choice||r.defeated));assert.equal(sceneRecipe({kind:'rome',turn:2,tile:G.originTile(a)},w.state).art.file,ROME_ART);
 const r=G.clone(go(a,{type:'roman-choice',key:'roads'}));r.turn=12;const forecast=G.forecastDevelopment(E,G.freeze(r),m,[],2).state;assert.equal(forecast.turn,14);assert.equal(forecast.romanCrisis.choice,'roads');assert.deepEqual(romanYield(E,forecast,forecast.cities[0],[8,8,8,8],14),[8,8,9,8]);
 const book=G.commit(G.newArchive(a.seed,true,config),w.state,true);assert.deepEqual(readSave(saveText(book)),book)
})
test('actual gate crossing carries only resolved historical legacy; reopening and returning cannot pay twice',()=>{
 let a=beginSaga(G,G.newArchive(10477,true,config),{parallel:true}).archive,s=G.clone(landed());s=G.clone(go(G.freeze(s),{type:'roman-choice',key:'records'}));s.turn=14;
 s.cities.push({...s.cities[0],id:9991,tile:s.cities[0].tile+1,name:'Second'});s.techs=G.TECHS.map(t=>t.id);s.expeditions=[{world:'eloi',artifact:'Eloi fragment',choice:0,turn:11}];s.sagaChapter='stranded';
 a=G.commit(a,G.freeze(s),true);const p=sagaProgress(G,a);assert(p.complete);assert.match(travelHtml(G,a,p),/Earned historical legacy: \+8 science/);
 const result=advanceSaga(G,E,a,{});assert.equal(result.error,'');const b=result.archive,arrival=G.current(b),fresh=G.newLanding(arrival.seed,{...arrival.scenario,culture:true});assert.deepEqual(b.saga.completed.stranded.historicalLegacy,{key:'records',gold:0,science:8});assert.equal(arrival.science,fresh.science+parallelLegacy(b.saga.completed).science+8);assert.deepEqual(readSave(saveText(b)),b);
 const back=openSagaChapter(G,b,'stranded').archive,again=advanceSaga(G,E,back,{});assert.equal(again.error,'');assert.deepEqual(G.current(again.archive),arrival);assert.deepEqual(again.archive.saga.completed,b.saga.completed)
})
