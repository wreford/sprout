import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {cityStateOrder,cityStatePrice} from './city-states.js';
import {planAutomation,DEFAULT_AUTO} from './automation.js';
import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const start=(strength=1,density='normal',size='compact')=>{
 const landing=G.newLanding(824201,{id:'sandbox',rivals:1,cityStateStrength:strength,cityStateDensity:density,size}),map=G.campaignMap(landing);
 const q=G.transition(E,landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});assert.equal(q.error,'');return {s:q.state,map,landing}
};
const discover=(s,c)=>G.freeze({...s,explored:[...new Set([...s.explored,c.tile])].sort((a,b)=>a-b)});
test('deterministic independent settlements reserve land and never occupy gates, starts or water',()=>{
 for(const [size,n] of [['compact',4],['large',8],['grand',12],['huge',16]]){
  const {landing,map}=start(1,'normal',size);const geo=G.geometryOf(landing),states=G.cityStates(landing);
  assert.equal(states.length,n);assert.equal(landing.rivals.length,1);
  assert.deepEqual(states,start(10,'normal',size).landing.cityStates);
  for(const [i,c] of states.entries()){
   assert.ok(!map[c.tile].site&&!['water','mountain'].includes(map[c.tile].terrain));
   assert.ok([landing.units[0].tile,...landing.rivals.flatMap(r=>r.cities.map(q=>q.tile))].every(k=>geo.distance(c.tile,k)>=4));
   assert.ok(states.slice(i+1).every(q=>geo.distance(c.tile,q.tile)>=4));
  }
 }
});
test('density independent of strength; legacy and disabled campaigns retain original geometry',()=>{
 const legacy=G.newLanding(824201,{id:'sandbox',rivals:1});assert.equal(legacy.cityStates,undefined);
 const off=start(10,'off');assert.deepEqual(G.cityStates(off.s),[]);
 assert.ok(start(1,'sparse').s.cityStates.length<start(1,'normal').s.cityStates.length);
 assert.ok(start(1,'dense').s.cityStates.length>start(1,'normal').s.cityStates.length)
});
test('fog protects diplomacy; actual economy reflects independent 1x, 3x and 10x pacts',()=>{
 for(const strength of [1,3,10]){
  let {s,map}=start(strength);const c=s.cityStates[0];assert.equal(G.cityStateOffer(s,c.id),null);
  const denied=G.transition(E,s,map,{type:'city-state-pact',id:c.id});assert.ok(denied.error);assert.equal(denied.state,s);
  s=G.freeze({...s,gold:100});
  for(let i=0;i<s.cityStates.length;i++){
   const neutral=s.cityStates[i];s=discover(s,neutral);
   const base=G.economy(E,s,map,s.cities[0]),q=G.cityStateOffer(s,neutral.id);
   assert.deepEqual(q.reward,G.CITY_STATE_TYPES[neutral.type].reward.map(n=>n*strength));
   const out=G.transition(E,s,map,{type:'city-state-pact',id:neutral.id});assert.equal(out.error,'');
   assert.equal(out.state.gold,s.gold-cityStatePrice);
   const next=G.economy(E,out.state,map,out.state.cities[0]);
   assert.deepEqual(['food','prod','gold','science'].map(k=>next[k]-base[k]),q.reward);
   assert.ok(G.transition(E,out.state,map,{type:'city-state-pact',id:neutral.id}).error);
   s=out.state;
  }
 }
});
test('city-state requests earn free friendship, persist in save and rewind, and do not duplicate rewards',()=>{
 let {s,map}=start(3);const c=s.cityStates[1];
 s=discover(s,c);s=G.freeze({...s,gold:0,cities:[{...s.cities[0],buildings:['library']}]});
 const q=G.cityStateOffer(s,c.id);assert.equal(q.cost,0);assert.ok(q.available);
 const out=G.transition(E,s,map,{type:'city-state-pact',id:c.id});assert.equal(out.error,'');assert.equal(out.state.gold,0);
 assert.deepEqual(G.cityStateYield(out.state,out.state.cities[0]),[0,0,0,6]);
 const arch={version:1,active:0,branches:[{name:'Origin',history:[s,out.state]}]};
 assert.deepEqual(G.current(readSave(saveText(arch,3600000))),out.state);
 assert.deepEqual(G.cityStateYield(s,s.cities[0]),[0,0,0,0]);
});
test('settlers and political AI both respect independent sites; trade automation is opt-in',()=>{
 let {s,map}=start(3);const c=s.cityStates[0];
 const settler=G.freeze({...s,units:[...s.units,{id:999,type:'settler',mp:3,tile:c.tile}]});
 assert.match(G.transition(E,settler,map,{type:'settle',unit:999}).error,/independent city/);
 const r=discover(G.freeze({...s,gold:100}),c);assert.ok(cityStateOrder(r));
 const no=planAutomation(E,r,map,{...DEFAULT_AUTO,envoys:true,allowTrade:false},new Set(),{},1);
 assert.ok(!no.steps.some(q=>q.type==='city-state-pact'));
 const yes=planAutomation(E,r,map,{...DEFAULT_AUTO,envoys:true,allowTrade:true},new Set(),{},1);
 assert.equal(yes.steps[0].type,'city-state-pact');assert.ok(G.hasCityStatePact(yes.state,c.id));
 const p=G.rivalPerspective(r,0);assert.equal(p.cityStates,r.cityStates);assert.equal(G.cityStateStrength(p),3);assert.equal(G.hasCityStatePact(p,c.id),false);
});

import {watchStep,collectWatchEvents,sceneRecipe} from './watch-model.js';
test('Sprout rule and older source fallback agree; watch mode signs a real pact and depicts it',()=>{
 let {s,map}=start(10);const c=s.cityStates[0];
 s=discover(G.freeze({...s,gold:100}),c);
 const offer=G.cityStateOffer(s,c.id,E);assert.deepEqual(offer.reward,[0,0,20,0]);
 const out=G.transition(E,s,map,{type:'city-state-pact',id:c.id}).state;
 assert.deepEqual(G.cityStateYield(out,out.cities[0],E),G.cityStateYield(out,out.cities[0]));
 const events=collectWatchEvents(s,out,map),event=events.find(q=>q.kind==='city-state');
 assert.equal(event.title,c.name+' signs a compact');
 assert.equal(sceneRecipe(event,out).art.file,'city-'+G.cityStateSpecialty(out,map,c)+'-v93.webp');
 const turn=watchStep(E,s,map,'commerce');assert.ok(G.hasCityStatePact(turn.state,c.id));
 assert.equal(turn.state.turn,s.turn+1);
 assert.ok(turn.events.length<=2); // other higher-priority scenes may take precedence
});
