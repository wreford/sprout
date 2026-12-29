import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {watchStart,watchStep,watchInvestment} from './watch-model.js';
const source=readFileSync(new URL('./game.sp',import.meta.url),'utf8'),E=await createEngine(source);
const create=()=>watchStart(E,824199,{scenario:{id:'random',size:'compact',rivals:2,pace:'standard',culture:true,openingPace:1,tacticalRules:2,turnLimit:80}});
test('Watch investment is lawful, uses real prices and never spends below its reserve',()=>{
 const {state,map}=create(),s=G.clone(state),c=s.cities[0];c.project='settler';c.production=0;s.units=s.units.filter(u=>u.type!=='settler');s.gold=200;
 const order=watchInvestment(E,s,map,'expansion');assert.deepEqual(order,{type:'buy',city:c.id});const cost=G.rushPrice(E,s,c);assert(cost>0);const out=G.transition(E,s,map,order);assert(!out.error);assert.equal(out.state.gold,s.gold-cost);assert.equal(out.state.cities[0].production,G.projectCost(E,s,'settler'));assert.equal(s.cities[0].production,0);
 s.gold=cost+24;assert.equal(watchInvestment(E,s,map,'expansion'),null);s.gold=200;c.production=G.projectCost(E,s,'settler')-1;assert.equal(watchInvestment(E,s,map,'expansion'),null);
});
test('No unit spam, no rush in freeplay, no ordinary projects purchased',()=>{
 const {state,map}=create(),s=G.clone(state),c=s.cities[0];s.gold=500;c.project='builder';assert.equal(watchInvestment(E,s,map,'science'),null);
 c.project='settler';s.units.push({...s.units[0],type:'settler',id:999},{...s.units[0],type:'settler',id:1000});assert.equal(watchInvestment(E,s,map,'expansion'),null);s.units=s.units.filter(u=>u.type!=='settler');s.campaign.freeplay=true;assert.equal(watchInvestment(E,s,map,'expansion'),null);
});
test('Adaptive Watch is deterministic and explicit legacy mode still gives identical states',()=>{
 const {state,map}=create();let a=state,b=state,c=state,d=state;for(let i=0;i<6;i++){a=watchStep(E,a,map,'science',{encounters:true,adaptive:true}).state;b=watchStep(E,b,map,'science',{encounters:true,adaptive:true}).state;c=watchStep(E,c,map,'science',{encounters:true}).state;d=watchStep(E,d,map,'science',{encounters:true,adaptive:false}).state;assert.equal(E.hash(a),E.hash(b));assert.equal(E.hash(c),E.hash(d))}
 assert.equal(a.turn,7);assert.equal(c.turn,7);
});
