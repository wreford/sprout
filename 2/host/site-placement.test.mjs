import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../demo/demo.js';
import {centre,family,preview,relocate,placedDemoRows} from './site-placement-model.js';
import {fineSceneItems} from './site-fine-model.js';
const data=fresh(),original=data['model-elements'],roots=original.filter(r=>!r.detailOf);
const apply=(rows,result)=>{const m=new Map(result.rows.map(r=>[r.id,r]));return rows.map(r=>m.get(r.id)||r)};
const restore=r=>{const {sitePlacement,...rest}=r;return rest};
test('each tower can move as an immutable, exact family; no unrelated rows touched',()=>{
 for(const root of roots.filter(r=>/^hi-tower-t/.test(r.id))){
  const o=centre(root.box),moves=[[5,0],[-5,0],[0,5],[0,-5]].map(d=>[o[0]+d[0],o[1]+d[1]]),target=moves.find(c=>!preview(roots,root.id,c,data.laydown).errors.length);
  assert(target);
  const result=relocate(original,root.id,target,{laydown:data.laydown}), map=new Map(original.map(r=>[r.id,r]));
  assert.equal(result.rows.length,family(original,root.id).length);
  for(const r of result.rows){const a=map.get(r.id),{box,shapes,...metadata}=restore(r),{box:ab,shapes:as,...am}=a;assert.deepEqual(metadata,am);assert(box.every((n,i)=>Math.abs(n-(i<2?result.preview.dx:i<4?result.preview.dy:0)-ab[i])<1e-8))}
  const changed=apply(original,result);assert.equal(changed.filter((r,i)=>r!==original[i]).length,result.rows.length);
  const reverted=apply(changed,relocate(changed,root.id,o,{laydown:data.laydown}));for(let i=0;i<original.length;i++)assert.deepEqual(restore(reverted[i]),original[i]);
 }
});
test('two moves then reset and undo; actual fixed model facts preserved',()=>{
 const id='hi-tower-t2',root=original.find(r=>r.id===id),a=apply(original,relocate(original,id,[10,-145],{laydown:data.laydown})),b=apply(a,relocate(a,id,[15,-160],{laydown:data.laydown})),m=b.find(r=>r.id===id);
 assert.deepEqual(m.sitePlacement,{origin:[10,-30],previous:[10,-145],center:[15,-160]});
 const u=apply(b,relocate(b,id,m.sitePlacement.previous,{laydown:data.laydown}));assert.deepEqual(u.find(r=>r.id===id).box,a.find(r=>r.id===id).box);
 const r=apply(b,relocate(b,id,m.sitePlacement.origin,{laydown:data.laydown}));assert.deepEqual(r.map(restore),original);
 assert.throws(()=>relocate(original,id,[-90,-10]),/overlap/i);assert.throws(()=>relocate(original,id,[750,500]),/Outside/);
 assert.throws(()=>relocate(b.map(x=>x.id===id?{...x,sitePlacement:{...x.sitePlacement,center:[1,2]}}:x),id,[10,-30]),/Invalid original/);
 const snapshot={elements:roots,activities:data.activities,components:data.components};const placed=placedDemoRows(snapshot,[{id,center:[15,-160]}]);
 assert.deepEqual(placed.elements.find(r=>r.id===id).box,m.box);assert.equal(placed.activities,snapshot.activities);assert.equal(placed.components,snapshot.components);assert.equal(snapshot.elements.find(r=>r.id===id),root);
});
