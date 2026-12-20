// Orthographic cut geometry from the same meshes and assembly transforms used by Xtrůd.
// Millimetres; the cut intersects triangles, never their bounding boxes.
export const CUT_AXES = { y: {axis:1,u:0,v:2,labels:'X / Z'}, z:{axis:2,u:0,v:1,labels:'X / Y'}, x:{axis:0,u:2,v:1,labels:'Z / Y'} };
export function sectionModel(items, point){
  const bodies=[];const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(const body of items){const src=body.mesh?.pos, tri=body.mesh?.tri;if(!src||!tri)continue;
    const pos=new Float64Array(src.length);
    for(let i=0;i<src.length;i+=3){const p=point(body.place,[src[i],src[i+1],src[i+2]]);for(let k=0;k<3;k++){pos[i+k]=p[k];lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}}
    bodies.push({name:body.name,pos,tri});
  }
  return {bodies,lo,hi};
}
const eps=1e-6;
export function sliceModel(model,axis,value){
  const {axis:a,u,v}=CUT_AXES[axis];let segments=[];
  for(const body of model.bodies){
    const {pos,tri}=body,seen=new Set();
    const dot=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]];
    for(let i=0;i<tri.length;i+=3){
      const p=[dot(tri[i]),dot(tri[i+1]),dot(tri[i+2])],d=p.map(x=>x[a]-value);
      if(d.every(x=>Math.abs(x)<=eps)||d.every(x=>x>eps)||d.every(x=>x< -eps))continue;
      const hits=[];
      const push=q=>{const t=[q[u],q[v]];if(!hits.some(h=>Math.hypot(t[0]-h[0],t[1]-h[1])<=eps))hits.push(t)};
      for(let j=0;j<3;j++){const k=(j+1)%3;
        if(Math.abs(d[j])<=eps)push(p[j]);
        if((d[j]>eps&&d[k]<-eps)||(d[j]<-eps&&d[k]>eps)){const t=d[j]/(d[j]-d[k]);push(p[j].map((x,l)=>x+(p[k][l]-x)*t));}
      }
      if(hits.length!==2)continue;
      const key=hits.map(h=>h.map(x=>Math.round(x/eps)).join(',')).sort().join('/');
      if(!seen.has(key)){seen.add(key);segments.push({name:body.name,a:hits[0],b:hits[1]});}
    }
  }
  return segments;
}
const n=x=>Number(x.toFixed(6));
const xml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function sectionView(model,axis,segments){
  const {u,v}=CUT_AXES[axis],w=Math.max(1,model.hi[u]-model.lo[u]),h=Math.max(1,model.hi[v]-model.lo[v]),pad=Math.max(w,h)*.045;
  return {x:model.lo[u]-pad,y:-model.hi[v]-pad,w:w+2*pad,h:h+2*pad,paths:segments.map(s=>'M'+n(s.a[0])+','+n(-s.a[1])+'L'+n(s.b[0])+','+n(-s.b[1])).join(' ')};
}
export function sectionSVG(model,axis,value,segments){
  const r=sectionView(model,axis,segments);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+n(r.w)+'mm" height="'+n(r.h)+'mm" viewBox="'+[r.x,r.y,r.w,r.h].map(n).join(' ')+'"><title>'+xml('Xtrud '+axis.toUpperCase()+' section at '+value+' mm')+'</title><path fill="none" stroke="black" stroke-width="'+n(Math.max(r.w,r.h)/1000)+'" d="'+r.paths+'"/></svg>';
}
export function sectionDXF(segments){
  // CAD Y is positive up; use millimetres and independent LINE entities.
  const a=['0','SECTION','2','HEADER','9','$INSUNITS','70','4','0','ENDSEC','0','SECTION','2','ENTITIES'];
  for(const s of segments)a.push('0','LINE','8','SECTION','10',String(n(s.a[0])),'20',String(n(s.a[1])),'30','0','11',String(n(s.b[0])),'21',String(n(s.b[1])),'31','0');
  a.push('0','ENDSEC','0','EOF');return a.join('\n')+'\n';
}
