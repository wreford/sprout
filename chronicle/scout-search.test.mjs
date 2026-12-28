import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {watchStart,watchStep} from './watch-model.js';
import {unitOrder,knownReachable,DEFAULT_AUTO} from './automation.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),dry=t=>t!=='water'&&t!=='mountain';
// The long way round: mark all land that looks out on the unknown, then ask for a route to each such tile, nearest first.
function longWay(s,map,u){
 const geo=G.geometryOf(s),seen=new Set(s.explored),sight=G.sightRadius(u,E),edge=new Set(),reachable=knownReachable(E,s,map,u),plan=G.travelPlan(E,s,map,u.tile,{knownOnly:true});
 if([...reachable.keys()].some(k=>geo.around(k,sight).some(n=>!seen.has(n))))return 'near';
 for(let k=0;k<geo.n;k++)if(!seen.has(k))for(const q of geo.around(k,sight))edge.add(q);
 for(const k of [...seen].filter(k=>edge.has(k)&&dry(map[k].terrain)).sort((a,b)=>geo.distance(u.tile,a)-geo.distance(u.tile,b)||a-b)){
  const route=plan.route(k);if(!route)continue;let step=null;for(const n of route){if(!reachable.has(n))break;step=n}if(step!==null)return {type:'move',unit:u.id,tile:step,knownOnly:true}
 }
 return null
}
test('every scout heads where the long way round would send it, and stays put when nothing is left to find',()=>{
 const start=watchStart(E,824201,{scenario:{id:'random',size:'large',pace:'standard',rivals:3,victory:'sandbox'}}),map=start.map;let s=start.state,far=0,idle=0;
 for(let i=0;i<60&&!s.victory;i++){
  if(i%4===0)for(const view of [s,...s.rivals.map((r,j)=>r.defeated?null:G.freeze(G.clone(G.rivalPerspective(s,j)))).filter(Boolean)])for(const u of view.units)if(u.type==='scout'){
   const scout={...u,mp:i%8?G.movement(u):1,held:false,fortified:false,standingFortify:false},want=longWay(view,map,scout);if(want==='near')continue;
   assert.deepEqual(unitOrder(E,view,map,scout,'balanced',null,DEFAULT_AUTO),want);if(want)far++;else idle++
  }
  s=watchStep(E,s,map,'balanced').state
 }
 assert(far>20&&idle>5,far+' far, '+idle+' idle');
});
test('a scout too tired for the next hex waits without a search, and goes on when it is rested',()=>{
 const start=watchStart(E,824201,{scenario:{id:'random',size:'compact',pace:'standard',victory:'sandbox'}}),home=start.state.cities[0].tile;
 // Woods all round: every way out costs two.
 const map=start.map.map(t=>G.geometryOf(start.state).distance(t.i,home)===1?{...t,terrain:'forest'}:t),order=(mp,explored=start.state.explored)=>{const scout={id:9001,type:'scout',tile:home,mp};return unitOrder(E,G.freeze({...G.clone(start.state),explored,units:[...G.clone(start.state.units),scout]}),map,scout,'balanced',null,DEFAULT_AUTO)};
 assert.equal(order(1),null);assert.equal(order(3)?.type,'move');
 assert.equal(order(3,map.map(t=>t.i)),null,'nothing is left to find');
});
