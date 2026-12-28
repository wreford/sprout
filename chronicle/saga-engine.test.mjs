import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {beginSaga,advanceSaga,openSagaChapter,sagaSeed,sagaProgress,enteredChapter,sagaFinished} from './saga-engine.js'
import {saveText,readSave} from './world-saves.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const make=()=>G.newArchive(824201,true,{id:'random',pace:'marathon',cityStateDensity:'normal',cityStateStrength:3,pantheonStrength:10})
test('adopting a save preserves all previous history and never travels before goals',()=>{
 const a=make(),before=JSON.stringify(a);const b=beginSaga(G,a).archive
 assert.equal(JSON.stringify(a),before);assert.equal(b.saga.active,'stranded');assert(G.current(b).campaign.freeplay)
 assert(advanceSaga(G,E,b).error);assert.equal(advanceSaga(G,E,b).archive,b);assert(openSagaChapter(G,b,'home').error)
})
function solved(a){
 const s=G.current(a),old=G.clone(s),tile=G.originTile(s)
 old.landing=false;old.cities=[{id:1234,name:'First',tile,buildings:[]},{id:1235,name:'Second',tile:tile+1,buildings:[]}]
 old.techs=['writing','pottery','masonry','irrigation'];old.expeditions=[{world:'eloi',choice:2,artifact:'Eloi token',turn:20},{world:'roc',choice:2,artifact:'Guardian clasp',turn:24}]
 old.units.push({id:9999,type:'warrior',companion:'roc',tile,mp:0,hp:12,xp:9,mastered:true,journeyProgress:3})
 old.gold=8000;old.ruleKey='abc';old.turn=27;return G.commit(a,G.freeze(old),true)
}
test('chapter travel is explicit, deterministic, carries modest rewards and independent remapped companions',()=>{
 let a=solved(beginSaga(G,make()).archive);assert(sagaProgress(G,a).complete)
 a=G.fork(a,0,1);const pre=JSON.stringify(a),q={artifacts:['eloi','roc','bad'],companions:['roc'],knowledge:['writing']}
 const b=advanceSaga(G,E,a,q);assert.equal(b.error,'');const s=G.current(b.archive)
 assert.equal(s.seed,sagaSeed(G.current(a).seed,'first-gate'));assert.equal(s.world.width??s.world.w,32)
 assert.equal(s.rivals.length,6);assert(s.landing&&s.campaign.freeplay);assert.equal(s.cities.length,0);assert(s.gold<100);assert.equal(s.expeditions?.length??0,0)
 assert.equal(s.sagaCarryover.artifacts.length,2);assert.equal(s.ruleKey,'abc')
 const companion=s.units.find(u=>u.companion==='roc');assert(companion&&companion.id!==9999&&companion.hp===100&&companion.mastered&&companion.xp===9)
 assert.equal(s.scenario.cityStateStrength,3);assert.equal(s.scenario.pantheonStrength,10);assert.equal(JSON.stringify(a),pre)
 assert.equal(JSON.stringify(b.archive),JSON.stringify(advanceSaga(G,E,a,q).archive))
 const packed=readSave(saveText(b.archive));assert.deepEqual(packed,b.archive)
 const prev=openSagaChapter(G,packed,'stranded');assert.equal(prev.error,'');assert.deepEqual(prev.archive.branches,a.branches)
 const repeat=advanceSaga(G,E,prev.archive,q);assert.equal(repeat.error,'');assert.deepEqual(G.current(repeat.archive),s)
})
test('a completed chapter can be revisited without cloning the active world, old forks remain intact',()=>{
 const a=solved(beginSaga(G,make()).archive),b=advanceSaga(G,E,a).archive
 assert(enteredChapter(b,'stranded'));assert(enteredChapter(b,'first-gate'));assert(!enteredChapter(b,'home'));assert(!sagaFinished(b))
 let c=openSagaChapter(G,b,'stranded').archive;assert(!c.saga.worlds.stranded&&c.saga.worlds['first-gate'])
 const z=readSave(saveText(c,10000));assert(z.saga.worlds['first-gate'].branches[0].history.length>=1);assert.equal(G.current(z).turn,27)
})
test('all six chapters can be entered, saved, completed and reopened independently',()=>{
 let a=beginSaga(G,make()).archive
 const ids=['stranded','first-gate','roads','archive','far-shore','home']
 for(let i=0;i<ids.length;i++){
  assert.equal(a.saga.active,ids[i]);const original=G.current(a),map=G.campaignMap(original)
  assert.equal(original.rivals.length,[3,6,12,8,12,12][i]);assert(original.campaign.freeplay)
  if(i>0){
   assert(original.landing)
   const settler=original.units.find(u=>u.type==='settler')
   const result=G.transition(E,original,map,{type:'settle',unit:settler.id})
   assert.equal(result.error,'');assert.equal(result.state.cities.length,1);assert.equal(result.state.sagaChapter,ids[i])
  }
  // Boundary fixture: force the legitimate milestone facts to test every
  // cross-world transaction, without pretending a full six-world campaign was played.
  const s=G.clone(original);s.landing=false
  s.cities=Array.from({length:4},(_,j)=>({name:'City '+j,id:2000+j,tile:G.originTile(s),buildings:j===0?['archive','celestial']:[]}))
  s.techs=G.TECHS.map(t=>t.id);s.expeditions=G.DIMENSIONS.slice(0,6).map((d,j)=>({world:d.id,choice:0,artifact:d.choices[0].artifact,turn:30+j}))
  for(const r of s.rivals){r.treaty=true;r.war=false;r.defeated=false}
  s.domesticTrade={from:'City 0',to:'City 1'};s.maritimeTrade={from:'City 0',to:'City 1'}
  a=G.commit(a,G.freeze(s),true);assert(sagaProgress(G,a,map).complete)
  const out=advanceSaga(G,E,a);assert.equal(out.error,'');a=out.archive
 }
 assert(sagaFinished(a));assert.equal(Object.keys(a.saga.completed).length,6)
 a=readSave(saveText(a));for(const id of ids){const out=openSagaChapter(G,a,id);assert.equal(out.error,'');assert.equal(out.archive.saga.active,id);a=out.archive}
 assert.equal(Object.keys(a.saga.worlds).length,5)
})
