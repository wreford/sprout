import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {watchStart,watchStep,collectWatchEvents,sceneRecipe} from './watch-model.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src)
const world=id=>G.DIMENSIONS.find(w=>w.id===id)
const record=(id,choice)=>({world:id,choice,artifact:world(id).choices[choice].artifact,turn:1,tile:0});
function fixture(id,records=[]){
 const map=G.makeMap(824199),site=map.find(t=>t.site).i,s=G.clone(G.newLanding(824199));
 s.landing=false;s.cities=G.clone(G.newWorld().cities);s.explored=map.map(t=>t.i);
 s.units.find(u=>u.type==='traveler').tile=site;s.traveler.charge=3;s.attunedGates=[site];s.gatewayLinks={[site]:id};s.expeditions=records;
 return {s,map,site,hero:s.units.find(u=>u.type==='traveler')}
}
const go=(e,s,map,action)=>{const r=G.transition(e,s,map,action);assert.equal(r.error,'');return r.state}
test('all 24 original artifact choices have a collection; unique valid worlds only and immutable cached collections',()=>{
 for(const w of G.DIMENSIONS)for(let i=0;i<w.choices.length;i++){
  const p=G.expeditionChoice(E,{cities:[],expeditions:[]},w,i);
  assert(p.family);assert.equal(p.science,w.choices[i].science);assert.equal(p.hp,w.choices[i].hp)
 }
 const s=G.freeze({expeditions:[record('hollow',0),record('wonderland',0),record('hollow',0),{world:'oops',choice:0},{world:'eloi',choice:9}]});
 const list=G.relicCollections(s);assert.equal(list[0].count,2);assert.deepEqual(G.relicResonance(E,s),[1,0,0,0]);assert.strictEqual(list,G.relicCollections(s));assert(Object.isFrozen(list[0].artifacts));
 const mutable=G.clone(s);assert.equal(G.relicCollections(mutable)[0].count,2);mutable.expeditions.push(record('roc',0));assert.equal(G.relicCollections(mutable)[0].count,3)
})
test('second artifact awakens exactly once, pays charge back, uses actual effect on later gates, and keeps previous state unchanged',()=>{
 const {s,map,site}=fixture('wonderland',[record('hollow',0)]),p=G.expeditionChoice(E,s,world('wonderland'),0);
 assert(p.unlocks);assert.equal(p.family.id,'wayfinder');assert.equal(p.family.count,1);
 const r=go(E,s,map,{type:'expedition',tile:site,choice:0});assert.equal(r.traveler.charge,s.traveler.charge);assert.equal(r.science,s.science+p.science);assert.equal(r.relicMoments.length,1);assert.equal(s.relicMoments,undefined);assert.equal(r.relicMoments[0].family,'wayfinder');assert.equal(G.relicGadgetEffects(E,r).survey,4);assert.equal(G.relicGadgetEffects(E,r).gateCharge,3);
 const event=collectWatchEvents(s,r,map).find(q=>q.kind==='dimension'&&q.detail.includes('Wayfinder resonance'));assert(event);assert.equal(sceneRecipe(event,r).relic,0);assert.equal(sceneRecipe(event,r).variant,3);
 const next=fixture('barsoom',r.expeditions);next.s.relicMoments=G.clone(r.relicMoments);
 const p2=G.expeditionChoice(E,next.s,world('barsoom'),0);assert(!p2.unlocks);
 const n=go(E,next.s,next.map,{type:'expedition',tile:next.site,choice:0});assert.equal(n.traveler.charge,2);assert.equal(n.relicMoments.length,1);
 const another=G.clone(n),gate=map.find(t=>t.terrain==='grass'&&!another.attunedGates.includes(t.i));const nextMap=map.map(t=>t.i===gate.i?{...t,site:true}:t);another.units.find(u=>u.type==='traveler').tile=gate.i;another.units.find(u=>u.type==='traveler').mp=3;another.traveler.charge=0;
 const a=go(E,another,nextMap,{type:'attune-gate',tile:gate.i});assert.equal(a.traveler.charge,3)
})
test('scholar, guardian and artificer improve real choice preview, expedition outcomes and gadgets; legacy source fallback is exact',async()=>{
 const records=[record('plateau',0),record('atlantis',0),record('eloi',1),record('circe',0),record('hollow',1),record('wonderland',1)];
 const {s,map,site,hero}=fixture('selenite',records);
 assert.deepEqual(G.relicResonance(E,s),[0,1,1,1]);
 const p=G.expeditionChoice(E,s,world('selenite'),0);assert.equal(p.science,22);assert.equal(p.hp,2);assert.equal(p.production,8);
 const r=go(E,s,map,{type:'expedition',tile:site,choice:0});assert.equal(r.science-s.science,p.science);assert.equal(r.cities[0].production-s.cities[0].production,p.production);assert.equal(G.health(r.units.find(u=>u.id===hero.id)),98);
 const t=go(E,s,map,{type:'gadget',gadget:'archive'});assert.equal(t.science-s.science,18);
 hero.hp=20;const h=go(E,s,map,{type:'gadget',gadget:'medkit',unit:hero.id});assert.equal(G.health(h.units.find(u=>u.id===hero.id)),80);
 const old=await createEngine(src);old.replaceSource(src.split('-- Relics from separate')[0]);assert.deepEqual(G.expeditionChoice(old,s,world('selenite'),0),p);
 const mod=await createEngine(src);mod.replaceSource(src.replace('4 * scholar','9 * scholar'));const changed=G.expeditionChoice(mod,s,world('selenite'),0);assert.equal(changed.science,27);assert.equal(go(mod,s,map,{type:'expedition',tile:site,choice:0}).science-s.science,27)
})
test('real autonomous campaign collects resonant families and produces deterministic progression',()=>{
 const start=watchStart(E,824201,{story:true,scenario:{id:'maritime',region:'aegean',rivals:1,victory:'sandbox',difficulty:'easy'}});
 let s=start.state,events=[];while(s.turn<22&&!s.victory){const r=watchStep(E,s,start.map,'science');assert(r.state.turn>s.turn);s=r.state;events.push(...r.events)}
 assert((s.expeditions||[]).length>=3);assert((s.relicMoments||[]).length>=1);assert(events.some(q=>q.kind==='dimension'&&q.detail.includes('resonance awakened')));
 assert.equal(new Set(s.relicMoments.map(m=>m.family)).size,s.relicMoments.length)
})
