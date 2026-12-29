import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {parallelHistory,parallelForChapter,proceduralHistory} from './parallel-histories.js'
import {chronoJumpOptions} from './chrono-jumps.js'
import {unifyRogueCampaign,advanceSaga,sagaProgress,openSagaChapter} from './saga-engine.js'
import {saveText,readSave} from './world-saves.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const ids=['first-gate','roads','archive','far-shore','home']
test('every new journey mixes authored and seeded worlds; fixed historical turning points and legacy plans stay intact',()=>{
 const variants=new Set(),names=new Set();
 for(let seed=1;seed<=80;seed++){
  const old=ids.map(id=>parallelForChapter(seed,id)),newer=ids.map(id=>parallelForChapter(seed,id,1));assert.deepEqual(newer,ids.map(id=>parallelForChapter(seed,id,1)));
  assert(newer.some(x=>parallelHistory(x).procedural));assert(newer.some(x=>!parallelHistory(x).procedural));
  for(let i=0;i<ids.length;i++){if(['quiet-atom','failed-summer'].includes(old[i]))assert.equal(newer[i],old[i]);if(newer[i].startsWith('wild-')){variants.add(newer[i]);names.add(parallelHistory(newer[i]).name)}}
 }
 assert(variants.size>80);assert(names.size>12);assert.equal(proceduralHistory('wild-99999999999'),null)
})
test('authored and generated jumps share real landing, milestones, city grants, travel receipt and deterministic reload',()=>{
 const seeds=[...Array(100)].map((_,i)=>i+1),wild=seeds.find(n=>parallelHistory(parallelForChapter(n,'first-gate',1)).procedural),scripted=seeds.find(n=>!parallelHistory(parallelForChapter(n,'first-gate',1)).procedural);
 assert(wild&&scripted)
 for(const seed of [wild,scripted]){
  let book=unifyRogueCampaign(G,G.newArchive(seed,true,{id:'random',culture:true,pace:'standard'})),s=G.clone(G.current(book)),tile=G.originTile(s)
  // Controlled completion fixture, not a claim to have played every turn.
  s.landing=false;s.cities=[{id:900,name:'First',tile,buildings:[]},{id:901,name:'Second',tile:tile+1,buildings:[]}];s.techs=G.TECHS.map(t=>t.id);s.expeditions=[{world:'eloi',choice:0,artifact:'Eloi token',turn:9}]
  book=G.commit(book,G.freeze(s),true);assert(sagaProgress(G,book).complete)
  const preview=chronoJumpOptions(seed,'first-gate',undefined,'micro',1)[1],q=advanceSaga(G,E,book,{jump:'steady',duration:'micro'});assert.equal(q.error,'');
  const landing=G.current(q.archive),h=parallelHistory(landing.scenario.parallel);
  assert.equal(h.id,preview.history.id);assert.equal(landing.seed,preview.seed);assert.equal(landing.scenario.region,preview.settings.region||'random');assert(landing.landing&&landing.campaign.freeplay)
  assert(h.techs.every(k=>landing.techs.includes(k)));assert(landing.rivals.every(r=>r.cities[0].buildings.includes(h.building)&&r.focus===h.focus))
  const r=G.transition(E,landing,G.campaignMap(landing),{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});assert.equal(r.error,'');assert(r.state.cities[0].buildings.includes(h.building));
  const restored=readSave(saveText(q.archive));assert.deepEqual(restored,q.archive);
  const prev=openSagaChapter(G,restored,'stranded').archive,again=advanceSaga(G,E,prev,{jump:'steady',duration:'micro'});assert.equal(again.error,'');assert.deepEqual(G.current(again.archive),landing)
 }
})
