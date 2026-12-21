import test from 'node:test';
import assert from 'node:assert/strict';
import {trailContext,campContext,terrainElevation} from './model-context.js';
import {trailData} from '../demo/cedar-creek-trail/data.js';
import {campData} from '../demo/longlac-camp/data.js';
import {modelData,overviewRows} from './site-inspect-model.js';
import {campScene} from './camp-scene-model.js';
import {softwareLOD} from './camp-scene-software.js';
function verify(m){
 assert.ok(m.positions.length>0&&m.positions.length<20000);
 assert.equal(m.positions.length,m.colors.length);
 assert.ok(m.positions.every(Number.isFinite));assert.ok(m.colors.every(x=>x>=0&&x<=1));
 assert.equal(m.indices.length%3,0);assert.ok(m.indices.every(x=>Number.isInteger(x)&&x>=0&&x<m.positions.length/3));
 assert.ok(m.trees.every(x=>x.length===5&&x.every(Number.isFinite)));
 assert.equal('ids' in m,false);
}
test('Cedar scenery follows actual triangulated terrain and avoids crossing and water',()=>{
 const s=trailData()['surface-models'][0],a=trailContext(s);verify(a);assert.deepEqual(a,trailContext(s));
 assert.ok(a.trees.length>15&&a.trees.length<=60);
 for(const [x,y,z] of a.trees){assert.ok(Math.abs(y)>=13&&z>=s.waterLevel+1.05);assert.equal(z,terrainElevation(s,x,y));}
 // grid interpolation uses exact stored heights on the vertices
 const x=s.origin[0]+s.step*4,y=s.origin[1]+s.step*7;
 assert.equal(terrainElevation(s,x,y),s.z[7*s.nx+4]*.1);
});
test('Boreal scenery stays strictly beyond actual model boxes and bounded',()=>{
 const b=[-720,720,-320,320,0,24],m=campContext(b);verify(m);assert.equal(m.trees.length,66);
 for(const [x,y] of m.trees)assert.ok(x<b[0]-8||x>b[1]+8||y<b[2]-8||y>b[3]+8);
 assert.equal(campContext([0,5,0,5,0,5]),null);
});
test('Boreal software overview preserves meaningful tiers and material boundaries within 700 display envelopes',()=>{
 const db=campData(),m=modelData(db,db['model-sites'][0]),roots=overviewRows(m.rows),all=campScene(m.rows,roots,{stage:'design',wbs:db.wbs}).rects,s=softwareLOD(all);
 assert.equal(all.length,4621);assert.ok(s.length>65&&s.length<=700);
 const groups=new Map();for(const q of all){if(!groups.has(q.id))groups.set(q.id,[]);groups.get(q.id).push(q)}
 for(const q of s){assert.ok(groups.has(q.id));const originals=groups.get(q.id);for(let i=0;i<6;i++)assert.ok(i%2?q.box[i]<=Math.max(...originals.map(b=>b.box[i])):q.box[i]>=Math.min(...originals.map(b=>b.box[i])));assert.ok(originals.some(r=>r.colour===q.colour));}
 const housing=s.filter(q=>q.id==='lc-el-housing-A-01');
 assert.ok(housing.length>=9);assert.ok(new Set(housing.map(q=>q.colour)).size>=5);assert.ok(housing.some(q=>q.box[4]===8.1&&q.box[5]===8.6));
 console.log(all.length,'canonical solids ->',s.length,'bounded display envelopes; housing retains',housing.length,'tiers/side groups');
});
