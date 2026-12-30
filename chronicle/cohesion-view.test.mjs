import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {cohesionSummary,throneCohesionPreview} from './cohesion-view.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const w=G.clone(G.newWorld(824201)),m=G.makeMap(w.seed),city=w.cities[0]
const state=n=>G.freeze({...G.clone(w),society:{...G.society(w),cohesion:n}})
test('cohesion labels match real city yields exactly across both thresholds',()=>{
 const standard=G.economy(E,state(60),m,city)
 for(const value of [0,34,35,36,60,84,85,86,100]){
  const y=G.economy(E,state(value),m,city),description=cohesionSummary(value)
  if(value<=35){assert.equal(y.food,Math.max(0,standard.food-1));assert.match(description.effect,/−1 food/);assert.match(description.guidance,/Solidarity adds \+2/)}
  else if(value>=85){assert.equal(y.prod,standard.prod+1);assert.match(description.effect,/\+1 production/)}
  else{assert.equal(y.prod,standard.prod);assert.equal(y.food,standard.food);assert.match(description.effect,/no yield change/)}
 }
})
test('throne preview respects the 100 cap and actual effect of crossing each threshold',()=>{
 for(const value of [32,33,35,36,81,82,84,85,98,99,100]){
  const s=G.clone(state(value));s.cities[0].pop=3;
  const r=G.transition(E,G.freeze(s),m,{type:'upgrade-throne'});assert.equal(r.error,'');const next=Math.min(100,value+3);assert.equal(G.society(r.state).cohesion,next)
  const preview=throneCohesionPreview(value);assert.match(preview,value===100?/already at 100/:new RegExp('\\+'+(next-value)+' Unity'))
  assert.equal(preview.includes('+1 production per city'),value<85&&next>=85)
  assert.equal(preview.includes('food penalty removed'),value<=35&&next>=36)
 }
})
