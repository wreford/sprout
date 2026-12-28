// Four faults found in saga-engine.js and its save, at 2aa64745. Each test says what should hold and fails today.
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
test('2. with the same companion twice, the one who earned mastery travels',()=>{
 const a=begin(),tile=G.originTile(G.current(a)),idris=x=>({type:'warrior',companion:'roc',tile,mp:0,hp:100,...x})
 const b=ready(a,{units:[...G.clone(G.current(a)).units,idris({id:2500,xp:9,mastered:true,journeyProgress:3}),idris({id:2600})]})
 const u=G.current(advanceSaga(G,E,b,{companions:['roc']}).archive).units.find(u=>u.companion==='roc')
 assert.equal(u.mastered,true);assert.equal(u.xp,9)
})
test('3. no chapter begins with its discovery goal already met',()=>{
 for(const c of SAGA_CHAPTERS.slice(1)){
  const s=G.newLanding(sagaSeed(5,c.id),chapterSettings(c.id)),goal=chapterProgress(s,c.id).goals.find(g=>g.key==='discoveries')
  assert(!goal.done,c.id+' starts at '+goal.value+' of '+goal.target)
 }
})
test('4. the pacts goal can still be met after rivals have fallen',()=>{
 const s=G.clone(G.newLanding(7,chapterSettings('roads')));s.rivals.forEach((r,i)=>{if(i>1)r.defeated=true;else r.treaty=true})
 const goal=chapterProgress(s,'roads').goals.find(g=>g.key==='pacts');assert(goal.done,goal.value+' of '+goal.target+' with '+s.rivals.filter(r=>!r.defeated).length+' rivals left')
})
