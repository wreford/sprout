import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {watchStart,watchStep} from './watch-model.js';
import {beginSaga,advanceSaga,openSagaChapter,sagaSeed,sagaProgress} from './saga-engine.js';
import {saveText,readSave} from './world-saves.js';
import {chapterSettings} from './atlas-saga.js';
import {PARALLEL_HISTORIES,chooseParallel,parallelForChapter,parallelSummary,parallelMarks,parallelLegacy} from './parallel-histories.js';

const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const base={id:'random',era:'foundations',rivals:3,culture:true,pace:'marathon',cityStateDensity:'normal'};
const ordinary=G.newLanding(824201,base);
const settle=s=>{const r=G.transition(E,s,G.campaignMap(s),{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert.equal(r.error,'');return r.state};

test('all optional worlds are real deterministic starts with valid technology and unique inherited capital',()=>{
 for(const h of PARALLEL_HISTORIES){
  const options={...base,parallel:h.id},s=G.newLanding(824201,options),a=settle(s);
  assert.deepEqual(s,G.newLanding(824201,options));
  assert.deepEqual(s,G.newLanding(824201,{...s.scenario,culture:true}));
  if(h.region){assert.equal(s.scenario.region,h.region);assert.equal(s.arrival.region,h.region);assert.notDeepEqual(G.campaignMap(s),G.campaignMap(ordinary));}else assert.deepEqual(G.campaignMap(s),G.campaignMap(ordinary));
  assert.equal(parallelSummary(s),h);assert(existsSync(new URL('art/'+h.art,import.meta.url)));
  assert(h.techs.every(t=>s.techs.includes(t)));
  for(const tech of G.TECHS.filter(t=>s.techs.includes(t.id)))if(tech.req)assert(s.techs.includes(tech.req));
  if(h.era){assert.equal(s.scenario.era,h.era);assert.equal(s.arrival.year,h.year)}
  assert.equal(s.gold,Math.max(0,ordinary.gold+h.gold));assert.equal(s.science,h.science);
  if(h.unit)assert(s.units.some(u=>u.type===h.unit));
  assert.equal(s.culture.points,h.culture||0);
  assert(s.rivals.every((r,i)=>r.focus===(h.id==='roman-crossroads'?['commerce','science','industry'][i%3]:h.id==='broken-union'?['commerce','industry','military','growth'][i]||'commerce':h.focus)&&r.cities[0].buildings.includes(h.building)&&r.gold===ordinary.rivals[0].gold+h.rivalGold));
  assert(a.cities[0].buildings.includes(h.building));assert.equal(a.cities[0].buildings.filter(b=>b===h.building).length,1);
  assert.deepEqual(a,watchStart(E,824201,{scenario:options}).state);
  const map=G.campaignMap(a),e=G.economy(E,a,map,a.cities[0]);const b=G.clone(a);b.cities[0].buildings=[];
  if(h.building!=='monument'){const without=G.economy(E,b,map,b.cities[0]);assert(Object.keys(e).some(k=>typeof e[k]==='number'&&e[k]>without[k]),h.id+' must change real rates')}
  const step=watchStep(E,a,map,'balanced');assert.equal(step.state.turn,a.turn+1);assert.equal(step.state.scenario.parallel,h.id)
 }
});
test('ordinary starts and old explicit-off replays remain byte exact; invalid mode does not activate',()=>{
 assert.deepEqual(ordinary,G.newLanding(824201,{...base,parallel:'off'}));
 assert.deepEqual(ordinary,G.newLanding(824201,{...base,parallel:'not-a-world'}));
 assert.equal(parallelSummary(ordinary),null)
});
test('random world resolve is stable and the five later saga worlds never repeat',()=>{
 for(let i=0;i<15;i++){const h=chooseParallel(i,'random');assert(h);assert.equal(G.newLanding(i,{...base,parallel:'random'}).scenario.parallel,h.id)}
 const route=['first-gate','roads','archive','far-shore','home'];
 for(let seed=0;seed<10;seed++){const pick=route.map(c=>parallelForChapter(seed,c));assert.equal(new Set(pick).size,5);assert.deepEqual(pick,route.map(c=>parallelForChapter(seed,c)))}
 assert.notDeepEqual(route.map(c=>parallelForChapter(823330,c)),route.map(c=>parallelForChapter(9,c)))
});
function solve(a){
 const s=G.clone(G.current(a)),tile=G.originTile(s);
 s.landing=false;s.cities=[{id:9991,tile,name:'One',buildings:[]},{id:9992,tile:tile+1,name:'Two',buildings:[]}];s.techs=['irrigation','writing','masonry','pottery'];s.openingTechBase=0;s.expeditions=[{world:'eloi',choice:0,artifact:'Eloi',turn:12},{world:'roc',choice:1,artifact:'Roc',turn:22}];s.turn=42;s.ruleKey='test';
 return G.commit(a,G.freeze(s),true)
}
test('parallel saga crossing preserves artifacts, earns capped arrival legacy, does not award a replay twice',()=>{
 const original=G.newArchive(824201,true,base),start=beginSaga(G,original,{parallel:true}).archive;
 assert.equal(start.saga.parallel,true);assert.equal(original.saga,undefined);assert.deepEqual(original.branches[0].history[0].techs,start.branches[0].history[0].techs);
 const ready=solve(start);assert(sagaProgress(G,ready).complete);
 const c=advanceSaga(G,E,ready,{artifacts:['eloi']});assert.equal(c.error,'');
 const s=G.current(c.archive);assert.equal(s.scenario.parallel,parallelForChapter(start.saga.rootSeed,'first-gate'));
 assert(s.sagaCarryover.artifacts.some(a=>a.id==='eloi'));assert(!s.expeditions?.length);
 const legacy=parallelLegacy(c.archive.saga.completed);
 assert.equal(legacy.marks,9);assert.equal(legacy.rank,1);assert.equal(legacy.gold,2);assert.equal(legacy.science,2);
 const baseLanding=G.newLanding(s.seed,{...s.scenario,culture:true});assert(s.gold>=baseLanding.gold+legacy.gold);assert(s.science>=baseLanding.science+legacy.science);
 assert(s.sagaDiscoveryGoal>=Math.min(G.TECHS.length,s.techs.length+4));
 assert.deepEqual(readSave(saveText(c.archive)),c.archive);
 const prev=openSagaChapter(G,c.archive,'stranded').archive;const repeated=advanceSaga(G,E,prev,{artifacts:['roc']});
 assert.equal(repeated.error,'');assert.deepEqual(repeated.archive.saga.completed,c.archive.saga.completed);assert.deepEqual(G.current(repeated.archive),s);
 assert.equal(parallelLegacy(repeated.archive.saga.completed).marks,legacy.marks);
 assert.equal(beginSaga(G,original).archive.saga.parallel,undefined)
});
test('repeated marks are unique per completed chapter and arrival bonuses cap at rank five',()=>{
 const marks=parallelMarks({techs:['writing','writing'],openingTechBase:0,cities:[{tile:5},{tile:5}],expeditions:[{world:'eloi'},{world:'eloi'}]},'stranded');
 assert.equal(marks.length,4);
 assert.deepEqual(parallelLegacy({a:{parallelMarks:Array(40).fill('same')}}),{marks:1,rank:0,gold:0,science:0,next:6});
 const high=parallelLegacy({a:{parallelMarks:Array.from({length:90},(_,i)=>'mark'+i)}});
 assert.equal(high.rank,5);assert.equal(high.gold,10);assert.equal(high.science,10);assert.equal(high.next,null)
});

test('a lost parallel chapter banks its actual achievements and can move onward once, never skipping an active chapter',()=>{
 const ordinary=G.newArchive(824201,true,base),a=beginSaga(G,ordinary,{parallel:true}).archive
 assert(advanceSaga(G,E,a,{evacuate:true}).error)
 const s=G.clone(G.current(a));s.turn=12;s.landing=false;s.cities=[];s.units=[];s.victory='Defeat · capital captured';s.techs=['irrigation','writing'];s.expeditions=[{world:'eloi',turn:8,choice:0,artifact:'Seed'}]
 const lost=G.commit(a,G.freeze(s),true)
 assert(advanceSaga(G,E,lost).error)
 const crossing=advanceSaga(G,E,lost,{evacuate:true,artifacts:['eloi']});assert.equal(crossing.error,'')
 assert.equal(crossing.archive.saga.completed.stranded.lost,true)
 assert(crossing.archive.saga.completed.stranded.parallelMarks.includes('discovery:writing'))
 assert(crossing.archive.saga.completed.stranded.parallelMarks.includes('world:eloi'))
 assert.equal(G.current(crossing.archive).sagaChapter,'first-gate')
 const back=openSagaChapter(G,crossing.archive,'stranded').archive
 assert.equal(G.current(back).victory,s.victory)
 const repeat=advanceSaga(G,E,back,{evacuate:true});assert.deepEqual(repeat.archive.saga.completed,crossing.archive.saga.completed)
})

test('chosen micro and peril jumps persist; earned marks buy a real mastery before a subsequent crossing',async()=>{
 const {buyMastery,masteryStatus}=await import('./atlas-mastery.js')
 const start=beginSaga(G,G.newArchive(824201,true,base),{parallel:true,duration:'micro'}).archive
 assert.equal(start.saga.duration,'micro')
 const ready=solve(start),first=advanceSaga(G,E,ready,{jump:'peril',duration:'micro'})
 assert.equal(first.error,'');const firstState=G.current(first.archive);
 assert.equal(firstState.chronoJump.id,'peril');assert.equal(firstState.scenario.pace,'marathon')
 assert.equal(firstState.scenario.difficulty,'hard');assert.equal(G.sizeOf(firstState).id,'compact')
 assert(masteryStatus(first.archive).available>=1)
 const bought=buyMastery(first.archive,'field-notebook');assert.equal(bought.error,'')
 const s=G.clone(G.current(bought.archive));s.cities=[{id:2001,tile:G.originTile(s),name:'City 1',buildings:[]},{id:2002,tile:G.originTile(s)+1,name:'City 2',buildings:[]},{id:2003,tile:G.originTile(s)+2,name:'City 3',buildings:[]}];s.landing=false
 s.techs=G.TECHS.map(t=>t.id);s.expeditions=G.DIMENSIONS.slice(0,6).map((w,i)=>({world:w.id,turn:14+i,choice:0,artifact:w.choices[0].artifact}))
 const a=G.commit(bought.archive,G.freeze(s),true);assert(sagaProgress(G,a).complete)
 const next=advanceSaga(G,E,a,{jump:'shelter',duration:'session'});assert.equal(next.error,'')
 const landing=G.current(next.archive);assert.equal(landing.chronoJump.id,'shelter');assert.equal(next.archive.saga.duration,'session')
 assert(landing.sagaMasteryArrival.unlocked.includes('field-notebook'));assert.equal(landing.sagaMasteryArrival.science,8)
 assert.equal(next.archive.saga.completed['first-gate'].parallelMarks.filter(x=>x.includes(':peril:')).length,3)
 assert.deepEqual(readSave(saveText(next.archive)),next.archive)
})
