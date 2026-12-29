import test from 'node:test'
import assert from 'node:assert/strict'
import * as G from './game-model.js'
import {sagaHtml,travelHtml} from './saga-view.js'
import {sagaProgress,beginSaga} from './saga-engine.js'
import {chapterSettings} from './atlas-saga.js'

test('saga screen explicitly explains remaining discoveries and scaled peace goals',()=>{
 const a=G.newArchive(7,true,chapterSettings('roads')),s=G.clone(G.current(a))
 s.rivals.forEach((r,i)=>{r.defeated=i>1;r.treaty=i===0;r.war=false})
 const b={...G.commit(a,G.freeze(s)),saga:{active:'roads',worlds:{},completed:{}}}
 const html=sagaHtml(G,b,sagaProgress(G,b))
 assert.match(html,/4 more discoveries to learn/)
 assert.match(html,/Only 2 surviving rivals; peace with each is enough/)
 assert.match(html,/Chapter 3 of 6/)
 assert.match(html,/1 \/ 2/)
})
test('travel receipt shows the veteran portrait, carried XP and mastery explicitly',()=>{
 let a=beginSaga(G,G.newArchive(7,true,{id:'random'})).archive
 const s=G.clone(G.current(a)),tile=G.originTile(s)
 s.units.push({id:999,type:'warrior',companion:'roc',xp:9,mastered:true,tile,mp:0})
 s.units.push({id:1000,type:'warrior',companion:'roc',xp:1,tile,mp:0})
 a=G.commit(a,G.freeze(s))
 const html=travelHtml(G,a,sagaProgress(G,a))
 assert.equal((html.match(/value="roc"/g)||[]).length,1)
 assert.match(html,/Idris/);assert.match(html,/Shipwrecked guardian · 9 XP · A shield for the ages/)
 assert.match(html,/saga-companion-portrait/)
})
