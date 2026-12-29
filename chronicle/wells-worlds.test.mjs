import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {DIMENSIONS,dimensionImage,dimensionFor,nextGatewayWorld,gatewayWorldCount,relicFamily} from './dimensions.js'
import {visitedNotes} from './field-notes.js'
import {collectWatchEvents,sceneRecipe} from './watch-model.js'

const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const wells=['porcelain','morlock','farther'],older=['flatland','blazing','borderland','purple']
const go=(s,map,a)=>{const r=G.transition(E,s,map,a);assert.equal(r.error,'',JSON.stringify(a));return r.state}
const link=(s,tile,w)=>{s.attunedGates=[...(s.attunedGates||[]),tile];s.gatewayLinks={...(s.gatewayLinks||{}),[tile]:w.id}}
test('new journeys reach all three Wells worlds and all four earlier expansions on twelve gates, while old worlds retain their exact pool',()=>{
 for(const seed of [1,5,824201,2147483647]){
  const s=G.clone(G.newLanding(seed,{id:'gateway',culture:true,region:'aegean'}))
  assert.equal(gatewayWorldCount({...s,scenario:{...s.scenario,moreWorlds:undefined}}),19);assert.equal(s.gateSites.length,12)
  assert.equal(gatewayWorldCount({...s,scenario:{expandedWorlds:true}}),16)
  assert.equal(gatewayWorldCount({...s,scenario:{}}),12)
  for(const [idx,tile] of s.gateSites.entries()){
   const w=nextGatewayWorld(s);assert(w);assert.equal(wells.includes(w.id),[1,4,7].includes(idx));assert.equal(older.includes(w.id),[2,5,8,10].includes(idx))
   link(s,tile,w)
  }
  const ids=s.attunedGates.map(t=>dimensionFor(s,t).id)
  assert.equal(new Set(ids).size,12);assert(wells.every(id=>ids.includes(id)));assert(older.every(id=>ids.includes(id)))
  const old=JSON.parse(JSON.stringify(s));delete old.scenario.wellsWorlds
  assert.deepEqual(old.attunedGates.map(t=>dimensionFor(old,t).id),ids)
 }
})
test('all nine Wells routes apply normal Sprout rewards, confer collection identity, and unlock illustrated journal entries',()=>{
 let s=G.clone(G.newLanding(824201,{id:'gateway',culture:true,victory:'sandbox',region:'aegean',difficulty:'easy'}))
 const map=G.campaignMap(s);s=go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id})
 const found=[]
 for(const tile of s.gateSites){
  s=G.clone(s);const hero=s.units.find(u=>u.type==='traveler');hero.tile=tile;hero.hp=75;hero.mp=3;s.traveler.charge=4
  s.explored=[...new Set([...s.explored,tile])]
  const a=go(s,map,{type:'attune-gate',tile,unit:hero.id}),w=dimensionFor(a,tile)
  if(wells.includes(w.id)){
   found.push(w.id)
   for(let choice=0;choice<3;choice++){
    const p=G.expeditionChoice(E,a,w,choice,tile);assert(p.affordable);assert.equal(p.family.id,relicFamily(w.id,choice))
    const out=go(a,map,{type:'expedition',tile,choice})
    assert.equal(out.gold-a.gold,p.gold);assert.equal(out.science-a.science,p.science)
    assert.equal(out.cities[0].production-a.cities[0].production,p.production)
    assert.equal(out.explored.length-a.explored.length,p.revealed)
    assert.equal(G.health(out.units.find(u=>u.type==='traveler')),G.health(a.units.find(u=>u.type==='traveler'))-p.hp+p.heal)
    assert.equal(out.expeditions.at(-1).artifact,p.artifact)
    const note=visitedNotes(DIMENSIONS,out.expeditions).find(n=>n.world.id===w.id);assert(note?.entry.note.length>100)
    const image=dimensionImage(w);assert.equal(image.file,'world-'+w.id+'-v100.webp');assert(existsSync(new URL('art/'+image.file,import.meta.url)))
    const e=collectWatchEvents(a,out,map).find(q=>q.kind==='dimension');assert.equal(e.world,w.id);assert.equal(sceneRecipe(e,out).art.file,image.file)
    const dup=G.clone(out);dup.units.find(u=>u.type==='traveler').mp=3;assert(G.transition(E,dup,map,{type:'expedition',tile,choice}).error)
   }
  }
  s=go(a,map,{type:'expedition',tile,choice:0})
 }
 assert.deepEqual(found.sort(),wells.slice().sort())
})
