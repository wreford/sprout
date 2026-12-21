import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../parametricIDE/vendor/three.min.js';
import {footprintIndex,contourChunks,overlaps,beamBounds} from './site-spatial.js';
import {solidMatrix,denseScene,disposeDense,batchable,hitId,pickable} from './site-dense.js';
import {fresh} from '../demo/demo.js';

const data=fresh(),source=data['model-elements'],parents=new Set(source.map(e=>e.detailOf).filter(Boolean));
const rows=source.filter(e=>!parents.has(e.id)).map(e=>({id:e.id,colour:e.colour,shapes:e.shapes,box:e.box,state:'there',chosen:false}));
const project=(x,y)=>[x*.83-y*.22+1000,x*.37+y*.94-2000];
const reference=rows.flatMap((r,i)=>r.shapes.map(s=>{
 const b=Array.isArray(s)?s:beamBounds(s),q=[project(b[0],b[2]),project(b[1],b[2]),project(b[1],b[3]),project(b[0],b[3])];
 return {row:i,q,bounds:[Math.min(...q.map(p=>p[0])),Math.max(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[1]))]};
}));
test('all 3,960 real published leaf solids are indexed with exact geometry and draw order',()=>{
 const index=footprintIndex(rows,project);
 assert.deepEqual(index.entries,reference);
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};let seed=421;
 for(let i=0;i<100;i++){
   const x=rand()*5000-1500,y=rand()*5000-4000,w=rand()*2400,h=rand()*2000;
   const v=[x,x+w,y,y+h];
   assert.deepEqual(index.visible(v),reference.filter(e=>overlaps(e.bounds,v)));
 }
 const freshSelection=rows.map(e=>({...e,chosen:e.id===rows[0].id}));
 assert.equal(footprintIndex(freshSelection,project,index),index,'selection/date state does not rebuild the spatial index');
 const changed=rows.slice();changed[0]={...changed[0],shapes:[[1,2,3,4,5,6]]};
 const next=footprintIndex(changed,project,index);assert.notEqual(next,index);
 assert.equal(next.cache.get(rows[1].id).shapes,index.cache.get(rows[1].id).shapes,'unchanged projected geometry retained');
});
test('contour broad phase never culls a visible segment',()=>{
 const seg=Array.from({length:1000},(_,i)=>Math.sin(i*.05)*500+i);
 const {coords,chunks}=contourChunks(seg,project,16);
 for(let i=0;i<coords.length;i+=2)assert.deepEqual([...coords.subarray(i,i+2)],project(seg[i],seg[i+1]));
 const v=[900,1700,-1900,-900],visible=[];
 for(const c of chunks)if(overlaps(c.bounds,v))for(let i=c.from;i<c.end;i+=4)visible.push(i);
 for(let i=0;i<coords.length;i+=4){
  const b=[Math.min(coords[i],coords[i+2]),Math.max(coords[i],coords[i+2]),Math.min(coords[i+1],coords[i+3]),Math.max(coords[i+1],coords[i+3])];
  if(overlaps(b,v))assert.ok(visible.includes(i));
 }
});
const V=(x,y,z)=>new T.Vector3(x,z,-y);
function meshOf(s){
 let m;
 if(Array.isArray(s)){m=new T.Mesh(new T.BoxGeometry(Math.max(.02,s[1]-s[0]),Math.max(.02,s[5]-s[4]),Math.max(.02,s[3]-s[2])));m.position.copy(V((s[0]+s[1])/2,(s[2]+s[3])/2,(s[4]+s[5])/2))}
 else {const p=V(...s.from),q=V(...s.to);m=new T.Mesh(new T.BoxGeometry(s.size,s.size,p.distanceTo(q)));m.position.copy(p.clone().add(q).multiplyScalar(.5));m.lookAt(q)}
 m.updateMatrixWorld(true);return m;
}
test('unit-box instance transforms match every original box and beam vertex',()=>{
 const g=new T.BoxGeometry(1,1,1),p=g.attributes.position,v=new T.Vector3(),w=new T.Vector3();
 for(const row of rows)for(const s of row.shapes){
  const m=meshOf(s),original=m.geometry.attributes.position,mat=solidMatrix(T,s);
  for(let i=0;i<p.count;i++)assert.ok(v.fromBufferAttribute(p,i).applyMatrix4(mat).distanceTo(w.fromBufferAttribute(original,i).applyMatrix4(m.matrixWorld))<.0001,'same transformed vertex');
  m.geometry.dispose();
 }
 g.dispose();
});
test('instanced hit resolves canonical record ID, selected outlines and geometry retention',()=>{
 const group=new T.Group(),a=Array.from({length:230},(_,i)=>({id:'component-'+i,colour:'#7ea6c8',state:'there',chosen:false,shapes:[[i*3,i*3+1,0,1,0,1]]}));
 const mat=(colour,f,line)=>line?new T.LineBasicMaterial({color:colour}):new T.MeshLambertMaterial({color:colour,transparent:f<1,opacity:f,depthWrite:f>=.5});
 let d=denseScene(T,group,a,mat,null);group.updateMatrixWorld(true);
 assert.equal(d.shapes,230);assert.equal(d.meshes.length,1);assert.equal(d.baseOutline.geometry.attributes.position.count,230*24);
 for(const i of [0,12,120,229]){
   const ray=new T.Raycaster(new T.Vector3(i*3+.5,10,-.5),new T.Vector3(0,-1,0));
   assert.equal(hitId(ray.intersectObjects(d.meshes,false)[0]),'component-'+i);
 }
 const mesh=d.meshes[0],edge=d.baseOutline;a[12]={...a[12],chosen:true};d=denseScene(T,group,a,mat,d);
 assert.equal(d.meshes[0],mesh);assert.equal(d.baseOutline,edge);assert.equal(d.fresh,false);assert.equal(d.outlines.length,1);
 assert.equal(d.outlines[0].geometry.attributes.position.count,24);
 assert.equal(batchable({...a[0],state:'later'}),true);assert.equal(batchable({...a[0],state:'gone'}),false);
 assert.equal(pickable({...a[0],state:'later'}),false);assert.equal(pickable({...a[0],context:true}),false);
 const ghost=[{...a[0],state:'later'},{...a[1],context:true}];
 const gd=denseScene(T,group,ghost,mat,d);assert.equal(gd.meshes.length,2);assert.equal(gd.baseOutline,null);assert.ok(gd.meshes.every(m=>!m.userData.pickable));
 assert.equal(gd.meshes.find(m=>m.material.opacity<.5).material.depthWrite,false);
 disposeDense(group,gd);assert.equal(group.children.length,0);

});

test('full-model date update reuses exact transforms and unaffected buffers; placement/LOD still rebuild',()=>{
 const group=new T.Group(),mat=(colour,f,line)=>line?new T.LineBasicMaterial({color:colour}):new T.MeshLambertMaterial({color:colour,transparent:f<1,opacity:f,depthWrite:f>=.5});
 const a=rows.map((r,i)=>({...r,state:i<1400?'built':'there'}));
 let d=denseScene(T,group,a,mat,null);
 const original=d,oldMeshes=new Set(d.meshes),outline=d.baseOutline,record=d.records.get(a[0].id);
 const selected=structuredClone(a);selected[0].chosen=true;
 d=denseScene(T,group,selected,mat,d);
 assert.equal(d,original);assert.equal(d.built,0);
 const stage=structuredClone(selected);stage[1401].state='built';
 d=denseScene(T,group,stage,mat,d);
 assert.ok(d.meshes.some(m=>oldMeshes.has(m)),'at least one unchanged batch remains');
 assert.ok(d.built<d.meshes.length,'only changed batches allocate new geometry');
 assert.equal(d.baseOutline,outline,'unchanged visible geometry keeps its outline buffer');
 assert.equal(d.records.get(a[0].id),record,'transforms survive value-equivalent native data');
 const visible=structuredClone(stage);visible[0].state='later';
 d=denseScene(T,group,visible,mat,d);
 assert.notEqual(d.baseOutline,outline);
 assert.ok(d.meshes.every(m=>!m.userData.ids.includes(a[0].id)),'future geometry cannot be selected');
 const shifted=structuredClone(visible);const s=shifted[0].shapes[0];if(Array.isArray(s)){s[0]+=1;s[1]+=1;}else{s.from[0]+=1;s.to[0]+=1}
 const prev=d.records.get(a[0].id);
 d=denseScene(T,group,shifted,mat,d);
 assert.notEqual(d.records.get(a[0].id),prev,'changed placement rebuilds its transform');
 assert.notDeepEqual(d.records.get(a[0].id)[0].elements,prev[0].elements);
 disposeDense(group,d);assert.equal(group.children.length,0);
});

test('geometry snapshots detect in-place box and beam edits without rebuilding for metadata',()=>{
 const group=new T.Group(),mat=(c,a,line)=>line?new T.LineBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c});
 const box=[0,1,0,1,0,1],beam={from:[0,0,0],to:[0,0,4],size:.5};
 const rows=[{id:'box',colour:'#aaa',state:'there',shapes:[box]},{id:'beam',colour:'#aaa',state:'there',shapes:[beam]}];
 let d=denseScene(T,group,rows,mat,null);
 const original=d,boxMatrices=d.records.get('box'),beamMatrices=d.records.get('beam');
 beam.label='metadata only';d=denseScene(T,group,rows,mat,d);assert.equal(d,original);
 box[1]=4;beam.to[2]=8;d=denseScene(T,group,rows,mat,d);
 assert.notEqual(d.records.get('box'),boxMatrices);assert.notEqual(d.records.get('beam'),beamMatrices);
 assert.deepEqual(d.records.get('box')[0].elements,solidMatrix(T,box).elements);
 assert.deepEqual(d.records.get('beam')[0].elements,solidMatrix(T,beam).elements);
 disposeDense(group,d);
});
