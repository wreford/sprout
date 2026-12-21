import assert from 'node:assert/strict';
import {placeModelMarkers} from './model-markers.js';
const points=Array.from({length:35},(_,i)=>({id:'obs-'+i,title:'Observation '+i,x:195,y:200}));
const p=placeModelMarkers([...points,{id:'off',x:-900,y:0},{id:'behind',x:100,y:100,visible:false}],390,400);
assert.deepEqual(p.flatMap(q=>[q.id,...(q.cluster||[]).map(r=>r.id)]).sort(),points.map(q=>q.id).sort());
for(let i=0;i<p.length;i++)for(let j=0;j<i;j++)assert.ok(Math.abs(p[i].x-p[j].x)>=44||Math.abs(p[i].y-p[j].y)>=44);
assert.ok(p.some(q=>q.cluster?.length));
assert.equal(placeModelMarkers(points,20,20).length,0);
console.log('All clustered reports retained exactly once, distinct touch targets separated, offscreen markers excluded.');
