import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
// An intentionally simple reference search, with the same deterministic distance
// and tile-index tie-break. It does not use either production storage strategy.
function reference(engine,s,map,from,{knownOnly=false,maxCost=Infinity,maxEdge=Infinity}={}){
 const g=G.geometryOf(s),seen=knownOnly?G.knownTiles(s):null,cost=G.travelCostReader(engine,s,map),blocked=new Set(s.rivals.flatMap(r=>[...r.cities.map(c=>c.tile),...(r.war?(r.units||[]).map(u=>u.tile):[])])),dist=new Map([[from,0]]),prev=new Map(),done=new Set(),queue=[[0,from]];
 while(queue.length){queue.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const [d,k]=queue.shift();if(done.has(k))continue;done.add(k);
  for(const n of g.adjacent(k)){if(done.has(n)||blocked.has(n)||seen&&!seen.has(n))continue;const c=cost(k,n),nd=d+c;if(c>=99||c>maxEdge||nd>maxCost)continue;if(nd<(dist.get(n)??Infinity)){dist.set(n,nd);prev.set(n,k);queue.push([nd,n])}}
 }
 return {dist,route(tile){if(!dist.has(tile))return null;const path=[];for(let p=tile;p!==from;p=prev.get(p))path.push(p);return path.reverse()}};
}
test('Huge bounded and fog-limited paths agree with an independent reference on varied seeded maps, including guarded edges and blocked cities',()=>{
 for(const seed of [824201,23151,17]){
  const landing=G.newLanding(seed,{id:'sandbox',size:'huge',rivals:12,tacticalRules:2}),map=G.campaignMap(landing),g=G.geometryOf(landing),f=G.transition(E,landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});assert.equal(f.error,'');
  const s=G.clone(f.state),from=s.cities[0].tile;
  const guard=g.adjacent(from).find(k=>!['water','mountain'].includes(map[k].terrain));assert.notEqual(guard,undefined);
  s.rivals[0].war=true;s.rivals[0].units=[{id:999,type:'spearman',hp:100,tile:guard,mp:0}];
  for(const fog of [g.around(from,3),map.map(t=>t.i)]){
   s.explored=[...fog];const state=G.freeze(G.clone(s));
   for(const opt of [{knownOnly:true,maxCost:3},{knownOnly:true,maxCost:12,maxEdge:3},{knownOnly:true,maxCost:3,maxEdge:1},...(fog.length<64?[{knownOnly:true}]:[])]){
    const p=G.travelPlan(E,state,map,from,opt),r=reference(E,state,map,from,opt);assert.deepEqual([...p.dist],[...r.dist]);const targets=[...r.dist.keys(),guard,g.id(g.w-1,g.h-1)];for(const k of targets)assert.deepEqual(p.route(k),r.route(k),seed+':'+k);
    const lazy=G.travelPlan(E,state,map,from,opt);for(const k of targets.slice().reverse())assert.deepEqual(lazy.route(k),r.route(k));
   }
  }
 }
});
test('sparse storage retains exact fractional costs for custom Sprout travel rules',()=>{
 const landing=G.newLanding(23151,{id:'sandbox',size:'huge',rivals:2}),map=G.campaignMap(landing),g=G.geometryOf(landing),s=G.clone(landing),from=s.units[0].tile;
 s.explored=[...g.around(from,3)];const e={source:'fractional-test',run:(name,args)=>name==='travel'?(args[0]==='mountain'?99:args[0]==='hill'?1.75:.625):E.run(name,args)};
 const state=G.freeze(s),opt={knownOnly:true,maxCost:3.5,maxEdge:2},p=G.travelPlan(e,state,map,from,opt),r=reference(e,state,map,from,opt);assert.deepEqual([...p.dist],[...r.dist]);for(const k of r.dist.keys())assert.deepEqual(p.route(k),r.route(k));assert([...r.dist.values()].some(x=>x%1!==0));
});
