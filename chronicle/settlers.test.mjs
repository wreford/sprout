// Automatic settlers arrive. One step from the city, too tired for a hill on the way to the best
// site, they used to take the road to another one, which led back through the city: every turn.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {unitOrder} from './automation.js';import {watchStart,watchStep} from './watch-model.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),edit=(s,f)=>{const n=G.clone(s);f(n);return G.freeze(n)},settler=s=>s.units.find(u=>u.id===900);
// One settler in the capital, and the land around it known as far as `view` hexes, in patches.
function begin(seed,view,gaps=0){
 const {state,map}=watchStart(E,seed,{scenario:{id:'random',pace:'standard'}}),home=state.cities[0].tile;
 return {map,s:edit(state,s=>{s.units=s.units.filter(u=>u.type!=='settler');s.units.push({id:900,type:'settler',home:s.cities[0].id,tile:home,mp:2});s.explored=[...new Set([...s.explored,...G.geometryOf(s).around(home,view).filter(k=>G.rnd(seed+k*131)>=gaps)])].sort((a,b)=>a-b)})}
}
test('an automatic settler never steps on the same hex twice, and founds a second city',()=>{
 let walks=0;
 for(let seed=824201;seed<824201+37*24;seed+=37)for(const gaps of [0,.2,.35]){
  let {s,map}=begin(seed,7,gaps);const path=[settler(s).tile];let morning=true;
  while(settler(s)){
   const order=unitOrder(E,s,map,settler(s),'expansion');
   if(!order){if(morning)break;s=edit(s,n=>{settler(n).mp=2});morning=true;continue}
   morning=false;const r=G.transition(E,s,map,order);assert.equal(r.error,'');s=r.state;
   if(order.type==='move'){assert(!path.includes(order.tile),seed+' walks back: '+[...path,order.tile]);path.push(order.tile);assert(path.length<40)}
  }
  if(!settler(s)){assert.equal(s.cities.length,2);walks++}else assert.equal(path.length,1,'only a settler with no site to go to stays home')
 }
 assert(walks>=60,walks+' of 72 founded a city');
});
test('a settler too tired for the next step waits for the morning, and does not turn back',()=>{
 const {s,map:real}=begin(824201,6),home=s.cities[0].tile,{adjacent,distance}=G.geometryOf(s),[a,b]=[adjacent(home)[0],adjacent(home).find(k=>distance(k,adjacent(home)[0])===2)];
 // Two ways out of the city through the mountains, and hills beyond both.
 const map=real.map(t=>G.freeze({...t,terrain:[home,a,b].includes(t.i)?'grass':distance(t.i,home)===1?'mountain':'hill',resource:null,site:false}));
 const first=unitOrder(E,s,map,settler(s),'expansion');assert.equal(first.type,'move');assert([a,b].includes(first.tile));
 const out=G.transition(E,s,map,first).state;assert.equal(settler(out).mp,1);assert.equal(unitOrder(E,out,map,settler(out),'expansion'),null,'a hill takes two');
 const rested=edit(out,n=>{settler(n).mp=2}),next=unitOrder(E,rested,map,settler(rested),'expansion');assert.equal(distance(next.tile,home),2);
});
test('a Watch campaign whose settlers used to stay home now has a second city within twelve turns',()=>{
 let {state:s,map}=watchStart(E,824238,{scenario:{id:'random',size:'large',pace:'standard',pantheonStrength:10,cityStateDensity:'dense',cityStateStrength:10}});
 while(s.turn<12&&s.cities.length<2)s=watchStep(E,s,map,'expansion').state;assert.equal(s.cities.length,2)
});
