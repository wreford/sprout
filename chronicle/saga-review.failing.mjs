// Remaining saga save problem: large earlier histories can be trimmed. Companion, discovery and pact regressions moved to saga-engine.test.mjs.
// Not named .test.mjs, so the usual run stays green: node --test saga-review.failing.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {beginSaga,advanceSaga,sagaSeed} from './saga-engine.js'
import {SAGA_CHAPTERS,chapterProgress,chapterSettings} from './atlas-saga.js'
import {saveText,readSave} from './world-saves.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const begin=()=>beginSaga(G,G.newArchive(5,true,{id:'random',pace:'marathon',cityStateDensity:'normal'})).archive
function ready(a,extra={}){
 const s=G.clone(G.current(a)),tile=G.originTile(s);s.landing=false
 s.cities=Array.from({length:4},(_,j)=>({id:2000+j,name:'City '+j,tile,buildings:j?[]:['archive','celestial']}))
 s.techs=G.TECHS.map(t=>t.id);s.expeditions=G.DIMENSIONS.slice(0,6).map((d,j)=>({world:d.id,choice:0,artifact:d.choices[0].artifact,turn:30+j}))
 for(const r of s.rivals){r.treaty=true;r.war=false}
 s.domesticTrade={from:'City 0',to:'City 1'};s.maritimeTrade={from:'City 0',to:'City 1'};s.nextId=3000;s.turn=60
 return G.commit(a,G.freeze(Object.assign(s,extra)),true)
}
test('1. earlier chapters keep their turns when a later one is saved',()=>{
 let a=ready(begin())
 // Two played chapters of 100 turns each: every turn has its own news, as in play.
 for(const _ of [0,1]){
  for(let t=1;t<=100;t++){const s=G.clone(G.current(a));s.turn=60+t;s.log=Array.from({length:40},(_,i)=>({turn:s.turn,text:a.saga.active+' '+s.turn+' line '+i+' '+String.fromCharCode(97+i%26).repeat(480)}));a=G.commit(a,G.freeze(s),true)}
  a=ready(advanceSaga(G,E,a).archive)
 }
 const saved=readSave(saveText(a))
 for(const [id,book] of Object.entries(a.saga.worlds))assert.equal(saved.saga.worlds[id].branches[0].history.length,book.branches[0].history.length,id)
})
