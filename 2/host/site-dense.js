import {neutralHex} from './model-palette.js';
// GPU instance batches for SITE's high-detail geometry. Every instance retains
// its original record ID and exactly the BoxGeometry/beam transform of the
// original mesh. No geometry, coordinates, status or quantity is approximated.
const V=(T,x,y,z)=>new T.Vector3(x,z,-y);
export const DENSE_LIMIT=120;
const opacity=it=>({built:1,'going-in':.85,there:.9,later:.18,gone:0}[it.state]??1);
export const batchable=it=>opacity(it)>0;
export const pickable=it=>it.state!=='later'&&opacity(it)>0&&!it.context;
export const hitId=hit=>hit?.object.userData.ids?.[hit.instanceId]??hit?.object.userData.id??'';
export function solidMatrix(T,s) {
  if(Array.isArray(s))return new T.Matrix4().makeScale(Math.max(.02,s[1]-s[0]),Math.max(.02,s[5]-s[4]),Math.max(.02,s[3]-s[2])).setPosition((s[0]+s[1])/2,(s[4]+s[5])/2,-(s[2]+s[3])/2);
  const o=new T.Object3D();
  {
    const p=V(T,...s.from),q=V(T,...s.to),len=p.distanceTo(q);
    o.position.copy(p.clone().add(q).multiplyScalar(.5));o.lookAt(q);o.scale.set(s.size,s.size,len);
  }
  o.updateMatrix();return o.matrix;
}
const corners=Array.from({length:8},(_,i)=>[(i&1)? .5:-.5,(i&2)? .5:-.5,(i&4)? .5:-.5]);
const edges=[];for(let i=0;i<8;i++)for(let k=1;k<=4;k*=2)if(!(i&k))edges.push(corners[i],corners[i|k]);
function outline(T,matrices) {
  const data=new Float32Array(matrices.length*edges.length*3),v=new T.Vector3();let i=0;
  for(const m of matrices)for(const p of edges){v.set(...p).applyMatrix4(m);data[i++]=v.x;data[i++]=v.y;data[i++]=v.z}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(data,3));return g;
}
export function disposeDense(group,dense){
  if(!dense)return;for(const m of [...dense.meshes,...dense.outlines,...(dense.baseOutline?[dense.baseOutline]:[])]){group.remove(m);m.dispose?.();m.geometry.dispose()}
}
// Compare the numeric inputs the renderer actually reads. Keep a snapshot,
// not the incoming arrays: an in-place placement edit must invalidate too.
const samePoint=(a,b)=>a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];
function sameGeometry(a,b){
  if(a.length!==b.length)return false;
  for(let i=0;i<a.length;i++){
    const x=a[i],y=b[i];
    if(Array.isArray(x)){
      if(!Array.isArray(y)||!samePoint(x,y)||x[3]!==y[3]||x[4]!==y[4]||x[5]!==y[5])return false;
    } else if(Array.isArray(y)||x.size!==y.size||!samePoint(x.from,y.from)||!samePoint(x.to,y.to))return false;
  }
  return true;
}
const snapshot=s=>Array.isArray(s)?s.slice(0,6):{from:s.from.slice(0,3),to:s.to.slice(0,3),size:s.size};
export function denseScene(T,group,rows,mat,previous) {
  // Group solid geometry by opacity. Faint planned solids remain transparent
  // with depthWrite=false and pick disabled; grouping them by colour and
  // local 200m cell preserves their local colour and coarse spatial sorting.
  // Transparent overlap is still a rendered approximation, never a change to
  // model geometry, state, opacity or the selection target.
  // Reuse per-record transforms and unchanged instance buffers across 4D
  // date changes. Comparison is by value (native messages may recreate arrays),
  // not only by object identity. LOD/placement edits therefore still rebuild
  // exactly the changed geometry. Only the currently visible rows are cached.
  const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const records=new Map(),rowKeys=new Array(rows.length);
  for(let i=0;i<rows.length;i++){
    const it=rows[i],shapes=it.shapes||[],prev=previous?.cache?.get(it.id);
    const same=!!prev&&sameGeometry(shapes,prev.geometry);
    const entry=same&&prev.colour===it.colour&&prev.state===it.state&&prev.context===it.context
      ?prev:{geometry:same?prev.geometry:shapes.map(snapshot),matrices:same?prev.matrices:shapes.map(s=>solidMatrix(T,s)),colour:it.colour,state:it.state,context:it.context};
    records.set(it.id,entry);rowKeys[i]=entry;
  }
  let d=previous;
  if(!d||!equal(rowKeys,d.rowKeys)){
    d={cache:records,rowKeys,meshes:[],outlines:previous?.outlines||[],records:new Map(),outlineKey:null,shapes:0,baseOutline:null,fresh:true,built:0,batches:new Map()};
    const batches=new Map();
    for(const it of rows){
      const f=opacity(it),matrices=records.get(it.id).matrices;
      d.records.set(it.id,matrices);
      for(const matrix of matrices){
        const pos=matrix.elements,key=f<.5?[f,it.colour,Math.floor(pos[12]/200),Math.floor(pos[14]/200)].join('/'):String(f);
        const batch=batches.get(key)||{f,items:[]};if(!batches.has(key))batches.set(key,batch);
        batch.items.push({id:pickable(it)?it.id:'',colour:it.colour,matrix});d.shapes++;
      }
    }
    const retained=new Set();
    for(const [key,{f,items:batch}] of batches)for(let start=0;start<batch.length;start+=512){
      const part=batch.slice(start,start+512),batchKey=key+'/'+start;
      if(!part.length)continue;
      const prior=previous?.batches?.get(batchKey);
      let mesh=prior?.mesh;
      if(prior&&prior.items.length===part.length&&prior.items.every((p,i)=>p.matrix===part[i].matrix&&p.id===part[i].id&&p.colour===part[i].colour)){
        retained.add(mesh);
      } else {
        mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(0xffffff,f),part.length);
        mesh.userData.ids=part.map(p=>p.id);mesh.userData.pickable=mesh.userData.ids.some(Boolean);
        const colour=new T.Color();
        part.forEach((p,i)=>{mesh.setMatrixAt(i,p.matrix);mesh.setColorAt(i,colour.set(neutralHex(p.colour)))});
        mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
        mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;mesh.updateMatrix();group.add(mesh);d.built++;
      }
      d.batches.set(batchKey,{mesh,items:part});d.meshes.push(mesh);
    }
    for(const mesh of previous?.meshes||[])if(!retained.has(mesh)){group.remove(mesh);mesh.dispose?.();mesh.geometry.dispose()}
    // Keep outline buffers when only colour or stage changes but geometry
    // and pickability do not. No change to line order, material or alpha.
    const base=rows.filter(it=>pickable(it)).flatMap(it=>d.records.get(it.id)||[]);
    d.baseMatrices=base;
    if(previous?.baseOutline&&equal(base,previous.baseMatrices||[]))d.baseOutline=previous.baseOutline;
    else {
      if(previous?.baseOutline){group.remove(previous.baseOutline);previous.baseOutline.geometry.dispose()}
      if(base.length){const m=new T.LineSegments(outline(T,base),mat(0x454747,.55,true));m.matrixAutoUpdate=false;m.updateMatrix();group.add(m);d.baseOutline=m}
    }
  } else {d.fresh=false;d.built=0;d.cache=records}
  const outlined=rows.filter(it=>!it.context&&(it.chosen||it.state==='going-in')), outlineKey=JSON.stringify(outlined.map(it=>[it.id,!!it.chosen]));
  if(d.outlineKey!==outlineKey){
    for(const m of d.outlines){group.remove(m);m.dispose?.();m.geometry.dispose()}d.outlines=[];d.outlineKey=outlineKey;
    for(const chosen of [false,true]){
      const matrices=outlined.filter(it=>!!it.chosen===chosen).flatMap(it=>d.records.get(it.id)||[]);
      if(!matrices.length)continue;
      const m=new T.LineSegments(outline(T,matrices),mat(chosen?0x111111:0xd2691e,1,true));m.matrixAutoUpdate=false;m.updateMatrix();group.add(m);d.outlines.push(m);
    }
  }
  return d;
}
