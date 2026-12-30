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

import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import {chronoJumpOptions,CHRONO_DURATIONS,jumpDiscoveryGoal} from './chrono-jumps.js'
import {routeGoalText,chronoRouteChoicesHtml} from './saga-view.js'
import {advanceSaga} from './saga-engine.js'
import {SAGA_CHAPTERS} from './atlas-saga.js'
test('route cards expose the selected goal counts and share the real map limits',()=>{
 for(const chapter of SAGA_CHAPTERS.slice(1))for(const duration of CHRONO_DURATIONS){
  for(const j of chronoJumpOptions(824201,chapter.id,undefined,duration.id,4)){
   const text=routeGoalText(j);
   assert(text.includes(j.goals.cities+' '+(j.goals.cities===1?'city':'cities')+' controlled'))
   if(j.goals.worlds)assert(text.includes(j.goals.worlds+' distinct gateway'))
   if(j.goals.pacts)assert(text.includes(j.goals.pacts+' peaceful'))
   if(j.goals.archive)assert(text.includes('Complete Archive'))
   if(j.goals.domestic)assert(text.includes('Establish domestic trade'))
   if(j.goals.maritime)assert(text.includes('Establish maritime trade'))
   if(j.goals.celestial)assert(text.includes('Complete Celestial Atlas'))
   if(j.goals.turns)assert(text.includes(j.goals.turns+' played turns'))
   assert(text.includes('At least '+j.fresh+' new '));assert(text.includes('(or all remaining)'))
  }
 }
});
test('actual short crossing uses the previewed route objectives, not a new world rule or invented target',async()=>{
 const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
 let a=beginSaga(G,G.newArchive(824201,true,{id:'gateway',victory:'sandbox'}),{parallel:true,duration:'micro',profile:4}).archive
 const s=G.clone(G.current(a)),tile=G.originTile(s);s.landing=false;s.cities=[{...G.newWorld().cities[0],id:123,name:'One',tile,buildings:[]},{...G.newWorld().cities[0],id:124,name:'Two',tile:tile+1,buildings:[]}];
 s.techs=G.techCatalog(s).map(t=>t.id);s.expeditions=[{world:'eloi',choice:0,artifact:'Eloi find',turn:20},{world:'roc',choice:0,artifact:'Roc find',turn:24}];s.turn=27;a=G.commit(a,G.freeze(s),true)
 const p=sagaProgress(G,a),before=E.hash(a);assert(p.complete);
 const html=travelHtml(G,a,p);assert.match(html,/Goals:.*controlled/);assert.match(html,/Research totals finalize on arrival/);
 const routes=chronoJumpOptions(a.saga.rootSeed,p.next.id,undefined,'micro',4),route=routes.find(j=>j.id==='shelter');
 const cards=chronoRouteChoicesHtml(a,p,'micro','shelter');assert(cards.includes(routeGoalText(route)));
 const result=advanceSaga(G,E,a,{jump:'shelter',duration:'micro'});assert.equal(result.error,'');
 const n=G.current(result.archive),actual=sagaProgress(G,result.archive),map=G.campaignMap(n);
 assert.deepEqual(n.chronoJump.goals,route.goals);assert.equal(actual.goals.find(g=>g.key==='cities').target,route.goals.cities);
 assert.equal(actual.goals.find(g=>g.key==='worlds').target,Math.min(route.goals.worlds,map.filter(t=>t.site).length));
 assert.equal(actual.goals.find(g=>g.key==='discoveries').target,jumpDiscoveryGoal(G,p.next,n,route.route));
 assert.equal(E.hash(a),before);assert.deepEqual(result.archive.saga.worlds.stranded.branches,a.branches);
 const landed=sagaHtml(G,result.archive,actual);assert.match(landed,/Next gate ·/);assert.match(landed,/Cities you control/);assert.match(landed,/Distinct gateway worlds explored/);assert.match(landed,/Technologies known/);
})
