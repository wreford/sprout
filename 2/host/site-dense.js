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
  const o=new T.Object3D();
  if(Array.isArray(s)){
    o.position.copy(V(T,(s[0]+s[1])/2,(s[2]+s[3])/2,(s[4]+s[5])/2));
    o.scale.set(Math.max(.02,s[1]-s[0]),Math.max(.02,s[5]-s[4]),Math.max(.02,s[3]-s[2]));
  } else {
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
  if(!dense)return;for(const m of [...dense.meshes,...dense.outlines,...(dense.baseOutline?[dense.baseOutline]:[])]){group.remove(m);m.geometry.dispose()}
}
export function denseScene(T,group,rows,mat,previous) {
  // Group solid geometry by opacity. Faint planned solids remain transparent
  // with depthWrite=false and pick disabled; grouping them by colour and
  // local 200m cell preserves their local colour and coarse spatial sorting.
  // Transparent overlap is still a rendered approximation, never a change to
  // model geometry, state, opacity or the selection target.
  const key=JSON.stringify(rows.map(r=>[r.id,r.colour,r.state,r.context,r.shapes]));
  let d=previous;
  if(!d||d.key!==key){
    disposeDense(group,d);
    d={key,meshes:[],outlines:[],records:new Map(),outlineKey:null,shapes:0,baseOutline:null,fresh:true};
    const batches=new Map();
    for(const it of rows){
      const f=opacity(it), matrices=[];
      d.records.set(it.id,matrices);
      for(const s of it.shapes||[]){
        const matrix=solidMatrix(T,s);matrices.push(matrix);
        const pos=matrix.elements,key=f<.5?[f,it.colour,Math.floor(pos[12]/200),Math.floor(pos[14]/200)].join('/'):String(f);
        const batch=batches.get(key)||{f,items:[]};if(!batches.has(key))batches.set(key,batch);
        batch.items.push({id:pickable(it)?it.id:'',colour:it.colour,matrix});d.shapes++;
      }
    }
    for(const {f,items:batch} of batches.values())for(let start=0;start<batch.length;start+=512){
      const part=batch.slice(start,start+512);if(!part.length)continue;
      const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(0xffffff,f),part.length);
      mesh.userData.ids=part.map(p=>p.id);mesh.userData.pickable=mesh.userData.ids.some(Boolean);
      const colour=new T.Color();
      part.forEach((p,i)=>{mesh.setMatrixAt(i,p.matrix);mesh.setColorAt(i,colour.set(neutralHex(p.colour)))});
      mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
      mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;mesh.updateMatrix();group.add(mesh);d.meshes.push(mesh);
    }
    // One depth-tested outlined batch for all visible non-context solid parts.
    const base=rows.filter(it=>pickable(it)).flatMap(it=>d.records.get(it.id)||[]);
    if(base.length){const m=new T.LineSegments(outline(T,base),mat(0x454747,.55,true));m.matrixAutoUpdate=false;m.updateMatrix();group.add(m);d.baseOutline=m}
  } else d.fresh=false;
  const outlined=rows.filter(it=>!it.context&&(it.chosen||it.state==='going-in')), outlineKey=JSON.stringify(outlined.map(it=>[it.id,!!it.chosen]));
  if(d.outlineKey!==outlineKey){
    for(const m of d.outlines){group.remove(m);m.geometry.dispose()}d.outlines=[];d.outlineKey=outlineKey;
    for(const chosen of [false,true]){
      const matrices=outlined.filter(it=>!!it.chosen===chosen).flatMap(it=>d.records.get(it.id)||[]);
      if(!matrices.length)continue;
      const m=new T.LineSegments(outline(T,matrices),mat(chosen?0x111111:0xd2691e,1,true));m.matrixAutoUpdate=false;m.updateMatrix();group.add(m);d.outlines.push(m);
    }
  }
  return d;
}
