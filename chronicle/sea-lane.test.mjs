import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {chapterProgress} from './atlas-saga.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
// Two cities on one shore, near enough for a road and with open water beside both.
function shore(){
 let s=G.clone(G.newLanding(824201,{id:'random',pace:'marathon'}));const map=G.campaignMap(s),{adjacent,distance}=G.geometryOf(s)
 const coast=map.filter(t=>!['water','mountain'].includes(t.terrain)&&adjacent(t.i).some(k=>map[k].terrain==='water'))
 s.landing=false;s.explored=map.map(t=>t.i);for(const r of s.rivals){r.cities=[];r.units=[];r.defeated=true}
 for(const a of coast)for(const b of coast)if(distance(a.i,b.i)===3){
  const city=(id,name,tile,buildings)=>({id,name,tile,pop:3,food:0,production:0,buildings,project:null})
  s.cities=[city(1,'East',a.i,['market','harbor']),city(2,'West',b.i,['harbor'])]
  const n=G.domesticNetwork(s,map);if(n.lane&&n.routes[0]?.kind==='road')return {s,map}
 }
 throw Error('No such shore')
}
test('a road between two ports does not hide their sea lane, and earns what it did',()=>{
 const {s,map}=shore(),net=G.domesticNetwork(s,map)
 assert.equal(net.routes.length,1);assert.equal(net.seaCounts,undefined);assert.equal(net.lane.kind,'sea');assert.deepEqual([net.lane.from,net.lane.to].sort(),[1,2])
 const none=G.clone(s);none.cities[1].buildings=[];assert.equal(G.domesticNetwork(none,map).lane,undefined)
 for(const c of s.cities){const {lane,...plain}=net;assert.deepEqual(G.domesticBonus(E,net,c),G.domesticBonus(E,plain,c))}
})
test('the sea route milestone is met by two harbors on one coast, and stays met',()=>{
 const {s,map}=shore(),sea=q=>chapterProgress(q,'far-shore').goals.find(g=>g.key==='maritime')
 assert.equal(sea(s).done,false)
 let next=G.transition(E,G.freeze(s),map,{type:'turn'}).state;assert(next.maritimeTrade,'no sea route');assert(sea(next).done);assert.equal(next.maritimeTrade.kind,'sea')
 const first=next.maritimeTrade;next=G.transition(E,next,map,{type:'turn'}).state;assert.deepEqual(next.maritimeTrade,first)
})
