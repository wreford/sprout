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

import {researchUnlocks} from './map-events.js'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
test('loot and restored gate FX require a specific newly earned receipt, research uses the capital',()=>{
 const a={techs:['pottery'],cities:[{tile:9}],restoredGates:[5],fieldFinds:[{key:'ruin:8',tile:8},{key:'council',tile:9}]}
 const b={...a,fieldFinds:[{key:'ruin:8',tile:8,resolved:3},{key:'council',tile:9,resolved:3}]}
 assert.deepEqual(mapEventEffects(a,b,'opening-find'),[{kind:'loot',tile:8}])
 assert.deepEqual(mapEventEffects(b,b,'opening-find'),[])
 assert.deepEqual(mapEventEffects(a,{...a,restoredGates:[5,8]},'restore-gate'),[{kind:'restore',tile:8}])
 assert.deepEqual(mapEventEffects(a,{...a,techs:['pottery','writing']},'turn'),[{kind:'research',tile:9}])
 assert.deepEqual(mapEventEffects(a,a,'turn'),[])
})
test('real technology unlock differences include only eligible choices, without state mutation',async()=>{
 const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
 let land=G.newLanding(824201,{id:'gateway',pace:'standard'}),map=G.campaignMap(land)
 const settled=G.transition(E,land,map,{type:'settle',unit:land.units.find(u=>u.type==='settler').id});assert.equal(settled.error,'');
 const before=G.clone(settled.state);before.techs=[];const after={...before,techs:['bronze']},original=JSON.stringify(after)
 const q=researchUnlocks(before,after,map,G)
 assert.deepEqual(q.learned,['bronze']);assert(q.technologies.length+q.projects.length>0)
 for(const id of q.technologies){const t=G.TECHS.find(t=>t.id===id);assert(G.availableTech(after,t));assert(!G.availableTech(before,t))}
 for(const key of q.projects){const [id,p]=key.split(':'),c=after.cities.find(c=>c.id===Number(id));assert(G.availableProject(after,c,p,map));assert(!G.availableProject(before,c,p,map))}
 assert.equal(JSON.stringify(after),original);assert.equal(researchUnlocks(after,after,map,G),null)
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8'),css=readFileSync(new URL('style.css',import.meta.url),'utf8');
 assert.match(js,/rememberUnlocks\(old,state\)/);assert.match(js,/rememberUnlocks\(old,out.state\)/)
 assert.match(css,/@media\(prefers-reduced-motion:no-preference\)\{\s*\.new-unlock-glow\{animation:chrono-new-unlock 950ms ease-out 1\}/)
})
