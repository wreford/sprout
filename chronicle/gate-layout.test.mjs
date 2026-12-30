import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {watchStart,watchHeroOrder} from './watch-model.js';
import {beginSaga,advanceSaga} from './saga-engine.js';
import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const options={id:'random',region:'nile',rivals:2,culture:true,openingPace:1,spacedGates:1};
const go=(s,map,a)=>{const out=G.transition(E,s,map,a);assert.equal(out.error,'');return out.state};
test('actual world generation spaces six to twenty reachable gates and preserves real staged victory quotas',()=>{
 for(const [size,count,spacing,quota] of [['compact',6,3,[4,1,5,4,3]],['large',10,5,[5,2,9,5,5]],['grand',14,6,[6,3,14,6,7]],['huge',20,8,[8,4,20,8,9]]]){
  const s=G.newLanding(824201,{...options,size,rivals:size==='huge'?12:2}),map=G.campaignMap(s),geo=G.geometryOf(s),home=G.originTile(s),sites=s.gateSites,dist=sites.map(k=>geo.distance(home,k));
  assert.equal(sites.length,count,size);assert.deepEqual(sites,map.filter(t=>t.site).map(t=>t.i));
  assert.equal(dist.filter(d=>d<=3).length,1);assert(sites.every((k,i)=>sites.every((q,j)=>i===j||geo.distance(k,q)>=spacing)));
  assert(sites.every(k=>!['water','mountain'].includes(map[k].terrain)&&s.rivals.every(r=>r.cities.every(c=>geo.distance(k,c.tile)>1))));
  const reachable=new Set([home]),queue=[home];for(let i=0;i<queue.length;i++)for(const k of geo.adjacent(queue[i]))if(!reachable.has(k)&&!['water','mountain'].includes(map[k].terrain)){reachable.add(k);queue.push(k)}
  assert(sites.every(k=>reachable.has(k)));
  const p=G.gatewayStages(E,s,map).plan;assert.deepEqual([p.gates,p.far,p.reach,p.worlds,p.restored],quota);
  assert.deepEqual(G.campaignMap(G.current(readSave(saveText(G.newArchive(824201,true,{...options,size,rivals:size==='huge'?12:2}))))).filter(t=>t.site).map(t=>t.i),sites);
  console.log(size,count,'near',dist.filter(d=>d<=3).length,'within six',dist.filter(d=>d<=6).length,'far',dist.filter(d=>d>=p.reach).length,'gap',Math.min(...sites.flatMap((k,i)=>sites.slice(i+1).map(q=>geo.distance(k,q)))));
 }
});
test('twenty compact normal and coastal landings never cluster portals around home',()=>{
 for(let seed=1;seed<=20;seed++){
  const s=G.newLanding(seed,{...options,id:seed%2?'random':'maritime',size:'compact',rivals:3}),home=G.originTile(s),{distance}=G.geometryOf(s);
  assert.equal(s.gateSites.length,6);assert.equal(s.gateSites.filter(k=>distance(home,k)<=3).length,1);
  assert(s.gateSites.every((k,i)=>s.gateSites.every((q,j)=>i===j||distance(k,q)>=3)));
 }
});
test('authored twelve sites and markerless games retain exact old site layouts',()=>{
 const old=G.newLanding(824201,{id:'random',size:'compact',region:'nile',rivals:2,culture:true});assert.equal(old.gateSites.length,11);
 assert.equal(old.spacedGates,undefined);assert.deepEqual(old.gateSites,G.openingSiteLayout(old,G.makeMap(old.seed,old.arrival.region)));
 const s=G.newLanding(824201,{...options,id:'gateway'}),geo=G.geometryOf(s),home=G.originTile(s);
 assert.equal(s.gateSites.length,12);assert.equal(s.gateSites.filter(k=>geo.distance(home,k)<=3).length,1);assert.equal(G.staged(s),false);
 const goal=G.campaignProgress(E,s,G.campaignMap(s)).find(g=>g.name==='Gateway');assert.equal(goal.goals.at(-1).target,6);
});
test('Watch actually finds, visits, awakens and enters the same nearest genuine gate; no phantom portal',()=>{
 const {state,map}=watchStart(E,824201,{scenario:{...options,size:'compact',victory:'sandbox',pace:'standard'}});
 let s=state;const home=G.originTile(s),geo=G.geometryOf(s),tile=G.knownGates(s,map).find(g=>geo.distance(home,g.tile)<=3).tile;
 for(let i=0;i<22&&!s.expeditions?.length;i++){
  const order=watchHeroOrder(E,s,map,'balanced');s=go(s,map,order||{type:'turn'});
 }
 assert(s.attunedGates.includes(tile));assert(s.expeditions?.length);assert(s.expeditions.every(q=>s.gateSites.includes(q.tile)));
 const ordinary=geo.adjacent(s.units.find(u=>u.type==='traveler').tile).find(k=>!map[k].site),bad=G.transition(E,s,map,{type:'attune-gate',tile:ordinary,unit:s.units.find(u=>u.type==='traveler').id});assert(bad.error);
});
test('intentional future crossing propagates the marker without changing the previous world',()=>{
 const a=beginSaga(G,G.newArchive(824201,true,{...options,spacedGates:undefined})).archive,old=G.current(a),copy=G.clone(old),tile=G.originTile(old);
 copy.landing=false;copy.cities=[{id:1234,name:'First',tile,buildings:[]},{id:1235,name:'Second',tile:tile+1,buildings:[]}];
 copy.techs=['writing','pottery','masonry','irrigation'];copy.expeditions=[{world:'eloi',choice:2,artifact:'Eloi token',turn:20},{world:'roc',choice:2,artifact:'Guardian clasp',turn:24}];copy.turn=27;
 const previous=G.commit(a,G.freeze(copy),true),before=JSON.stringify(previous),next=advanceSaga(G,E,previous,{spacedGates:1});assert.equal(next.error,'');assert.equal(JSON.stringify(previous),before);
 const future=G.current(next.archive);assert.equal(future.spacedGates,1);assert.equal(future.world.size,'large');assert.equal(future.scenario.id,'gateway');assert.equal(future.gateSites.length,12);
});
