import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {watchStart,watchStep} from './watch-model.js';
import {chooseDevelopment,DEFAULT_AUTO} from './automation.js';import {productionChoices} from './automation-policy.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),settings={...DEFAULT_AUTO,research:true,production:true,settlers:true,builders:true,train:true};
const start=watchStart(E,824201,{scenario:{id:'random',size:'large',pace:'standard',victory:'sandbox',pantheonStrength:10,cityStateDensity:'dense',cityStateStrength:10}}),map=start.map;
let s=start.state;while(s.cities.length<4&&s.turn<60)s=watchStep(E,s,map,'expansion').state;
const pick=(state,c,cache)=>chooseDevelopment(E,state,map,productionChoices(E,state,c,Object.entries(G.PROJECTS).filter(([k])=>G.availableProject(state,c,k,map)),settings),settings,cache);
const built=(i,...more)=>G.freeze({...G.clone(s),cities:G.clone(s).cities.map((c,j)=>j===i?{...c,buildings:[...c.buildings,...more]}:c)});
test('one memory shared by a whole plan gives every city the choice it would make with a fresh one',()=>{
 assert(s.cities.length>=4);const cache=new Map();
 // Another city's market, its megaproject, and the city's own library: each changes something else.
 for(const state of [s,built(1,'market'),built(1,'aqueduct'),built(0,'library'),built(2,'mint','greatlibrary'),s])for(const c of state.cities)assert.deepEqual(pick(state,c,cache),pick(state,c,new Map()));
});
test('cohesion crossing 85 or 35 is noticed, and moving in between is not mistaken for it',()=>{
 const cache=new Map();for(const cohesion of [60,61,84,85,36,35,34]){const state=G.freeze({...G.clone(s),society:{...G.society(s),cohesion}});for(const c of state.cities)assert.deepEqual(pick(state,c,cache),pick(state,c,new Map()))}
});
