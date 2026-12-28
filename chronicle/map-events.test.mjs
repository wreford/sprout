import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mapEventEffects,mapEventFrame,EVENT_DURATION} from './map-events.js'
test('only a real newly awakened gate or expedition artifact animates',()=>{
 const s={attunedGates:[5],expeditions:[{world:'eloi',tile:5}]}
 assert.deepEqual(mapEventEffects(s,s,'attune-gate'),[])
 assert.deepEqual(mapEventEffects(s,{...s,attunedGates:[5,8]},'attune-gate'),[{kind:'awaken',tile:8}])
 assert.deepEqual(mapEventEffects(s,{...s,expeditions:[...s.expeditions,{world:'laputa',tile:8}]},'expedition'),[{kind:'return',tile:8}])
 assert.deepEqual(mapEventEffects(s,s,'expedition'),[])
})
test('construction and growth use player city diffs, not queues or foreign events',()=>{
 const a={cities:[{id:1,tile:9,pop:2,buildings:[]},{id:2,tile:10,pop:1,buildings:[]}]}
 const b={cities:[{id:1,tile:9,pop:2,buildings:['library']},{id:2,tile:10,pop:2,buildings:[]}],rivals:[{cities:[{id:3,tile:12,buildings:['library']}]}]}
 assert.deepEqual(mapEventEffects(a,b,'turn'),[{kind:'construction',tile:9},{kind:'growth',tile:10}])
 assert.deepEqual(mapEventEffects(a,{cities:[{...a.cities[0],project:'library'},a.cities[1]]},'turn'),[])
})
test('each effect is finite, fades smoothly and stops in under one second',()=>{
 for(const [kind,d] of Object.entries(EVENT_DURATION)){assert(d<1000);assert.equal(mapEventFrame(kind,d),null);assert.equal(mapEventFrame(kind,0).fade,0);assert(mapEventFrame(kind,d/2).fade>.99);assert(mapEventFrame(kind,d-1).fade<.01)}
})
