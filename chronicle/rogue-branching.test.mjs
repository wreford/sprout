import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {SAGA_CHAPTERS,chapterSettings} from './atlas-saga.js'
import {parallelForChapter,parallelHistory} from './parallel-histories.js'
import {chooseChronoJump,chronoJumpOptions} from './chrono-jumps.js'
import {advanceSaga,beginSaga,sagaProgress,sagaRetreatStatus,unifyRogueCampaign,openSagaChapter} from './saga-engine.js'
import {chronoGems,packTravelPlan,packItems,stashItems} from './atlas-pack.js'
import {sagaHtml,travelHtml} from './saga-view.js'
import {watchStep} from './watch-model.js'
import {readSave,saveText} from './world-saves.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const profile3=(seed=824201)=>{const a=beginSaga(G,G.newArchive(seed,true,{id:'random',size:'compact',rivals:2,pace:'standard',culture:true,parallel:parallelForChapter(seed,'stranded',3)}),{parallel:true,duration:'micro',profile:3}).archive;return a}
const play=(a,turns)=>{let s=G.current(a),map=G.campaignMap(s);if(s.landing){const r=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert.equal(r.error,'');a=G.commit(a,r.state);s=r.state}
 for(let i=0;i<turns&&!s.victory;i++){s=watchStep(E,s,map,'expansion').state;a=G.commit(a,s,true)}
 return a
}
test('v3 offers distinct historical inheritances and preserves all previously saved profiles',()=>{
 for(const seed of [1,7,824201,19681])for(const chapter of SAGA_CHAPTERS.slice(1)){
  for(const profile of [0,1,2])assert(chronoJumpOptions(seed,chapter.id,undefined,'micro',profile).every(q=>q.history.id===parallelForChapter(seed,chapter.id,profile)))
  const opts=chronoJumpOptions(seed,chapter.id,undefined,'micro',3)
  assert.equal(new Set(opts.map(q=>q.history.id)).size,3);assert.equal(new Set(opts.map(q=>q.history.building)).size,3)
  assert.equal(opts[1].history.id,parallelForChapter(seed,chapter.id,2))
  assert.deepEqual(opts,chronoJumpOptions(seed,chapter.id,undefined,'micro',3))
  assert.deepEqual(opts.map(q=>q.history.id),chronoJumpOptions(seed,chapter.id,undefined,'epic',3).map(q=>q.history.id))
  assert(opts.every(q=>q.route.history===q.settings.parallel))
 }
})
test('real opening plays five turns before offering retreat; explicit one-time crossing toll and history receipt',()=>{
 let a=profile3(),s=G.current(a);assert.equal(unifyRogueCampaign(G,a),a)
 assert(!sagaRetreatStatus(G,a).allowed);assert(advanceSaga(G,E,a,{evacuate:true}).error)
 a=play(a,5);s=G.current(a);assert.equal(s.turn,6)
 const p=sagaProgress(G,a),retreat=sagaRetreatStatus(G,a,p);assert(retreat.voluntary);assert(!p.complete)
 const plan=packTravelPlan(s),keep=plan.items.map(x=>x.id),old=JSON.stringify(a)
 assert.equal(retreat.gemCost,Number(plan.gems>0));assert.equal(retreat.gemCost,1,'this real seed has recovered a gem before the voluntary crossing')
 const html=travelHtml(G,a,p,{escape:true});assert.match(sagaHtml(G,a,p),/Retreat from this world/);assert.match(html,/earns no crossing or peril victory marks/);assert.match(html,/Confirm retreat and cross/);assert(!html.includes('sanctuary-build'));assert(html.includes(retreat.gemCost?'consumes exactly 1 Chrono gem':'no Chrono gem toll'))
 const choices=chronoJumpOptions(a.saga.rootSeed,p.next.id,undefined,'micro',3)
 for(const j of choices){assert(html.includes(j.history.name));assert(html.includes('data-jump-art="'+j.history.art+'"'));assert(readFileSync(new URL('art/'+j.history.art,import.meta.url)).length>1000)}
 assert(html.includes('id="chrono-route-art"><img class="saga-painting" src="art/'+choices[1].history.art+'"'))
 const options={evacuate:true,jump:'peril',duration:'micro',gear:keep},out=advanceSaga(G,E,a,options)
 assert.equal(out.error,'');assert.equal(JSON.stringify(a),old)
 const q=out.archive,n=G.current(q),r=q.saga.completed.stranded,expected=choices[2]
 assert.equal(n.scenario.parallel,expected.history.id);assert.equal(n.chronoJump.history,expected.history.id);assert.equal(n.seed,expected.seed)
 assert(n.landing&&n.units.some(u=>u.type==='traveler'));assert(r.lost);assert.equal(r.retreat.kind,'voluntary');assert.equal(r.retreat.gemCost,retreat.gemCost)
 assert(!r.parallelMarks.some(k=>k.startsWith('crossing:')||k.startsWith('jump:')))
 assert(r.parallelMarks.includes('city:'+s.cities[0].tile));assert.deepEqual(packItems(n),plan.items);assert.deepEqual(stashItems(n),plan.stash)
 assert.equal(chronoGems(n),plan.gems-retreat.gemCost)
 const restored=readSave(saveText(q));assert.deepEqual(restored,q)
 const previous=openSagaChapter(G,restored,'stranded');assert.equal(previous.error,'')
 const again=advanceSaga(G,E,previous.archive,{...options,jump:'shelter'});assert.equal(again.error,'')
 assert.deepEqual(G.current(again.archive),n);assert.deepEqual(again.archive.saga.completed.stranded,r)
})
test('three actual landing maps inherit different normal game assets, no hidden victory or unearned goals',()=>{
 const choices=chronoJumpOptions(824201,'first-gate',undefined,'micro',3),landings=choices.map(q=>G.newLanding(q.seed,chapterSettings('first-gate',{...q.settings,culture:true})))
 for(let i=0;i<choices.length;i++){
  const q=choices[i],s=landings[i];assert.equal(s.scenario.parallel,q.history.id)
  const t=G.transition(E,s,G.campaignMap(s),{type:'settle',unit:s.units.find(u=>u.type==='settler').id})
  assert.equal(t.error,'');assert(t.state.cities[0].buildings.includes(q.history.building));assert(s.rivals.every(r=>r.cities[0].buildings.includes(q.history.building)))
 }
})
