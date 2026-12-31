import test from 'node:test';import assert from 'node:assert/strict';
import {settledGroundPlan} from './settled-ground.js';import {geometryFor} from './world-geometry.js';
const geo=geometryFor(15,19),home=geo.id(7,9),neighbors=geo.adjacent(home),map=Array.from({length:geo.n},(_,i)=>({i,terrain:'grass'})),owner=map.map(()=>0),seen=new Set(map.map(q=>q.i));
const urban={byTile:new Map(neighbors.map(k=>[k,{tile:k,center:home,kind:'housing'}]))};
test('lanes connect adjacent inhabited parcels only, cached render plan is deterministic',()=>{
 const p=settledGroundPlan(urban,map,geo,owner,seen),edges=[...p.links].flatMap(([a,bs])=>bs.map(b=>[a,b]));
 assert.equal(p.plots.size,7);assert.equal(edges.length,6);
 assert(edges.every(([a,b])=>geo.distance(a,b)===1&&p.plots.has(a)&&p.plots.has(b)));
 assert.deepEqual(settledGroundPlan(urban,map,geo,owner,seen),p);
});
test('no lanes or yards on fog, actual improvement, resource, river, ruin or enemy land',()=>{
 const m=map.map(q=>({...q})),o=[...owner],s=new Set(seen);const [a,b,c,d,e,f]=neighbors;
 s.delete(a);m[b].resource='grain';m[c].riverTo=d;m[d].site=true;o[e]=1;const p=settledGroundPlan(urban,m,geo,o,s,{[f]:'farm'});
 assert.equal(p.plots.size,0);assert.equal(p.links.size,0);
});
