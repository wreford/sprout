// Exact stored prisms, same coordinate convention as SITE and Xtrůd:
// [east,north,up] metres -> [X,Y,-Z] millimetres in the CAD mesh.
import {referenceMesh} from '../../parametricIDE/harbour-parts-model.js';
export const TABLE_SIZE=1.2;
export function spatialModel(rows){
  const items=[],min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(const row of rows){
    const mesh=referenceMesh(row);
    if(!mesh.triangles.length)continue;
    for(let j=0;j<mesh.positions.length;j++){
      const axis=j%3,m=mesh.positions[j]/1000;
      min[axis]=Math.min(min[axis],m);max[axis]=Math.max(max[axis],m);
    }
    const match=/^#([a-f\d]{6})$/i.exec(row.colour||'');
    const colour=match?[0,2,4].map(i=>parseInt(match[1].slice(i,i+2),16)/255):[.58,.64,.68];
    items.push({name:row.element||row.id,mesh:{pos:mesh.positions,tri:mesh.triangles},colour});
  }
  if(!items.length)return null;
  const size=max.map((v,i)=>v-min[i]);
  const origin=[(min[0]+max[0])/2,min[1],(min[2]+max[2])/2];
  const tableRatio=Math.max(...size)/TABLE_SIZE;
  return {items,min,max,size,origin,tableScale:1/Math.max(1,tableRatio),tableRatio:Math.max(1,tableRatio)};
}
export function scenePoint(model,p,scale=1){return p.map((v,i)=>(v/1000-model.origin[i])*scale)}
export function scaleLabel(model,mode){
  return mode==='true'?'1:1 · one model metre = one physical metre':
    `Tabletop · 1:${new Intl.NumberFormat('en-CA',{maximumFractionDigits:1}).format(model.tableRatio)} · largest span at most 1.2 m`;
}
