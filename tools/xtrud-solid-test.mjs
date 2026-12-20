import assert from 'node:assert/strict';
import {defaults,deriveSolid,toSTL,validRevision} from '../2/apps/xtrud-solid-model.js';
const B=[-100,-90,15,23],base={...defaults(),height:2};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);
const boss=deriveSolid(B,base);
near(boss.volume,160);near(boss.surface,232);near(boss.removed,0);
const blind=deriveSolid(B,{...base,cut:'blind',wall:1,depth:1});
near(blind.volume,112);near(blind.surface,260);near(blind.removed,48);
const through=deriveSolid(B,{...base,cut:'through',wall:1});
near(through.volume,64);near(through.surface,192);near(through.removed,96);
const larger=deriveSolid([-100,-88,15,23],{...base,cut:'through',wall:1});
near(larger.volume,72);near(larger.removed,120);
near(deriveSolid(B,{...base,cut:'through',rollback:'boss'}).volume,160);
const sketch=deriveSolid(B,{...base,rollback:'sketch'});assert.equal(sketch.triangles.length,0);
assert.throws(()=>deriveSolid(B,{...base,cut:'through',wall:4}),/inset/);
assert.throws(()=>deriveSolid(B,{...base,cut:'blind',wall:1,depth:2}),/Blind cut depth/);
assert.throws(()=>deriveSolid(B,{...base,height:0}),/positive/);
assert.throws(()=>toSTL(sketch),/Rebuild/);
for(const s of [boss,blind,through,larger]){
  // Every unoriented triangle edge is shared by exactly two triangles.
  const edges=new Map();let signed=0;
  for(const {points:[a,b,c],normal:n} of s.triangles){
    for(const [p,q] of [[a,b],[b,c],[c,a]]){
      const k=[p.join(','),q.join(',')].sort().join('|');edges.set(k,(edges.get(k)||0)+1)
    }
    const u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]),cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    assert.ok(cross.reduce((m,x,i)=>m+x*n[i],0)>0,'outward face normal');
    signed+=a.reduce((m,x,i)=>m+x*cross[i],0)/6;
  }
  assert.ok([...edges.values()].every(v=>v===2),'watertight mesh');near(signed,s.volume);
}
const stl=toSTL(through);assert.ok(stl.startsWith('solid xtrud_concept_mm'));
assert.equal((stl.match(/facet normal/g)||[]).length,through.triangles.length);
assert.ok(stl.includes('vertex 10000 0 0'));
const revision={version:1,parameters:{length:10,width:8,east:0,north:0},features:{...base,cut:'through',wall:1}};
assert.ok(validRevision(revision));assert.ok(!validRevision({...revision,features:{...revision.features,square:true}}));
assert.ok(!validRevision({...revision,parameters:{...revision.parameters,width:0}}));
console.log('XTRŮD boss, blind/through pocket, rollback, dimension rebuild, watertight/outward mesh, STL and revision tests passed');
