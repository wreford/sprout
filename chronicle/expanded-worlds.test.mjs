import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {DIMENSIONS,dimensionFor,nextGatewayWorld,gatewayWorldCount,relicFamily} from './dimensions.js'
import {visitedNotes} from './field-notes.js'
import {watchStart,watchStep,collectWatchEvents,sceneRecipe} from './watch-model.js'

const source=readFileSync(new URL('game.sp',import.meta.url),'utf8')
const E=await createEngine(source)
const expanded=['flatland','blazing','borderland','purple']
const classic=DIMENSIONS.slice(0,12)
const mod=(n,d)=>((n%d)+d)%d
const link=(s,tile,w)=>{s.attunedGates=[...(s.attunedGates||[]),tile];s.gatewayLinks={...(s.gatewayLinks||{}),[tile]:w.id}}
function historicNext(s){
 const seen=new Set(s.attunedGates.map((t,i)=>s.gatewayLinks?.[t]||classic[mod(i+s.seed,6)].id))
 let available=classic.filter(w=>!seen.has(w.id));if(!available.length)return null;
 const idx=s.attunedGates.length,newWorlds=available.filter(w=>classic.indexOf(w)>=6)
 if(idx&&!s.gatewayLinks&&newWorlds.length)available=newWorlds;
 return available[mod(s.seed+idx*7,available.length)]
}
test('all old saves preserve exact twelve-world seeded order, including unlinked older gates and reloads',()=>{
 for(const seed of [0,7,824199,824201,2147483647]){
  for(const linkedBefore of [false,true]){
   const s={seed,attunedGates:linkedBefore?[]:[8,9],scenario:{id:'gateway'}}
   if(linkedBefore)s.gatewayLinks={}
   const before=s.attunedGates.map(t=>dimensionFor(s,t).id)
   assert.equal(gatewayWorldCount(s),12)
   while(s.attunedGates.length<12){
    const historical=historicNext(s),w=nextGatewayWorld(s);assert.equal(w.id,historical.id)
    link(s,100+s.attunedGates.length,w)
    assert.equal(nextGatewayWorld(JSON.parse(JSON.stringify(s)))?.id,nextGatewayWorld(s)?.id)
   }
   assert.equal(nextGatewayWorld(s),null)
   assert.deepEqual(s.attunedGates.slice(0,before.length).map(t=>dimensionFor(s,t).id),before)
   assert(s.attunedGates.every(t=>!expanded.includes(dimensionFor(s,t).id)))
  }
 }
})
test('expanded worlds are regularly spaced across reachable gates without replacing earlier links or changing physical map',()=>{
 for(const seed of [5,824199,824201,102312,52]){
  const old=G.newLanding(seed,{id:'gateway',region:'aegean'}),s=G.clone(old)
  s.scenario={...s.scenario,expandedWorlds:true};
  assert.equal(gatewayWorldCount(s),16)
  assert.deepEqual(G.campaignMap(s),G.campaignMap(old));assert.equal(s.gateSites.length,12)
  for(const [idx,tile] of s.gateSites.entries()){
   const w=nextGatewayWorld(s);assert(w)
   assert.equal(expanded.includes(w.id),[1,4,7,10].includes(idx))
   link(s,tile,w)
  }
  const ids=s.attunedGates.map(t=>dimensionFor(s,t).id)
  assert.equal(new Set(ids).size,12);assert(expanded.every(k=>ids.includes(k)))
  assert.deepEqual(ids,JSON.parse(JSON.stringify(s)).attunedGates.map(t=>dimensionFor(JSON.parse(JSON.stringify(s)),t).id))
  for(let i=0;i<4;i++){const w=nextGatewayWorld(s);assert(w);link(s,999+i,w)}
  assert.equal(new Set(s.attunedGates.map(t=>dimensionFor(s,t).id)).size,16);assert.equal(nextGatewayWorld(s),null)
 }
})
const transition=(s,map,action)=>{
 const r=G.transition(E,s,map,action);assert.equal(r.error,'',JSON.stringify(action));return r.state
}
test('expanded destinations use real gate awakening, expedition preview, permanent rewards and field notes',()=>{
 let s=G.clone(G.newLanding(824201,{id:'gateway',victory:'sandbox',region:'aegean',difficulty:'easy'}))
 const map=G.campaignMap(s)
 s.scenario.expandedWorlds=true
 s=transition(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id})
 const encountered=[]
 for(const tile of s.gateSites){
  // Controlled positioning/health fixture; destinations and rewards are generated
  // ONLY by actual actions. The game is not claiming this as a played walkthrough.
  s=G.clone(s);const hero=s.units.find(u=>u.type==='traveler');hero.tile=tile;hero.hp=75;hero.mp=3;s.traveler.charge=4
  s.explored=Array.from(new Set([...s.explored,tile]));
  const gate={type:'attune-gate',tile,unit:hero.id},a=transition(s,map,gate);assert.deepEqual(a,transition(s,map,gate))
  const g=G.expeditionOptions(a,map).find(q=>q.tile===tile);assert(g)
  const isNew=expanded.includes(g.world.id),choice=isNew?2:0,p=G.expeditionChoice(E,a,g.world,choice,tile);assert(p.affordable)
  const out=transition(a,map,{type:'expedition',tile,choice});assert.equal(out.science-a.science,p.science);assert.equal(out.gold-a.gold,p.gold)
  assert.equal(out.cities[0].food-a.cities[0].food,p.food);assert.equal(out.cities[0].production-a.cities[0].production,p.production)
  assert.equal(out.explored.length-a.explored.length,p.revealed)
  assert.equal(G.health(out.units.find(u=>u.type==='traveler')),G.health(a.units.find(u=>u.type==='traveler'))-p.hp+p.heal)
  assert.equal(out.expeditions.at(-1).artifact,p.artifact);assert.equal(relicFamily(g.world.id,choice),p.family.id)
  const copy=G.clone(out);copy.units.find(u=>u.type==='traveler').mp=3;assert(G.transition(E,copy,map,{type:'expedition',tile,choice}).error)
  if(isNew){
   encountered.push(g.world.id);assert.equal(p.charge,2)
   const e=collectWatchEvents(a,out,map).find(q=>q.kind==='dimension');assert(e?.title.includes(g.world.name));assert.equal(e.world,g.world.id)
   assert.equal(sceneRecipe(e,out).art.file,'world-'+g.world.id+'-v96.webp')
  }
  s=out
 }
 assert.deepEqual(encountered.slice().sort(),expanded.slice().sort())
 const notes=visitedNotes(DIMENSIONS,s.expeditions)
 assert.equal(notes.length,12);assert(expanded.every(id=>notes.some(n=>n.world.id===id)))
 assert.deepEqual(G.campaignMap(s),map)
})
test('real Watch recognizes expanded world routes and uses normal shared rules',()=>{
 const start=watchStart(E,824201,{story:true,scenario:{id:'gateway',region:'aegean',rivals:1,victory:'sandbox',difficulty:'easy'}})
 let s=G.freeze({...start.state,scenario:{...start.state.scenario,expandedWorlds:true}}),events=[]
 while(s.turn<30&&!s.victory){const r=watchStep(E,s,start.map,'industry');s=r.state;events.push(...r.events)}
 const record=s.expeditions.find(e=>expanded.includes(e.world));assert(record,'Watch should reach a new destination by ordinary autonomous orders')
 const event=events.find(q=>q.kind==='dimension'&&q.world===record.world);assert(event);assert.equal(sceneRecipe(event,s).art.file,'world-'+record.world+'-v96.webp')
 assert(s.traveler.charge>=0);assert.deepEqual(G.campaignMap(s),start.map)
})
