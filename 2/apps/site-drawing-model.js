// Plan/section projection of the published box and square-beam primitives.
// This is local illustrative geometry, not a surveyed or engineered section.
// Bounds exports/clearance remain explicitly bounding-box operations.
const finite=a=>Array.isArray(a)&&a.every(Number.isFinite);
const validBox=b=>finite(b)&&b.length===6&&[0,2,4].every(i=>b[i]<=b[i+1]);
const point=p=>finite(p)&&p.length===3;
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const d=Math.hypot(...a);return d>1e-9?a.map(v=>v/d):null};
const edges=[];for(let i=0;i<8;i++)for(let b=1;b<=4;b*=2)if(!(i&b))edges.push([i,i|b]);
function vertices(s){
 if(validBox(s))return Array.from({length:8},(_,i)=>[s[(i&1)?1:0],s[(i&2)?3:2],s[(i&4)?5:4]]);
 if(!point(s?.from)||!point(s?.to)||!Number.isFinite(s.size)||s.size<=0)return null;
 const d=norm(s.to.map((v,i)=>v-s.from[i]));if(!d)return null;
 // The 3D renderer constructs a square section perpendicular to the beam,
 // using +Z in site coordinates as the up direction (with vertical fallback).
 const u=norm(cross([0,0,1],d))||norm(cross([0,1,0],d)),v=norm(cross(d,u)),h=s.size/2;
 return Array.from({length:8},(_,i)=>{const p=(i&4)?s.to:s.from;return p.map((x,k)=>x+h*((i&1?1:-1)*u[k]+(i&2?1:-1)*v[k]))});
}
const signed=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function hull(ps){
 const pts=[...new Map(ps.map(p=>[p.map(x=>Math.round(x*1e8)).join(','),p])).values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(pts.length<3)return [];
 function half(points){const h=[];for(const p of points){while(h.length>=2&&signed(h.at(-2),h.at(-1),p)<=1e-10)h.pop();h.push(p)}return h}
 const lo=half(pts),hi=half([...pts].reverse()),out=[...lo.slice(0,-1),...hi.slice(0,-1)];return out.length>=3?out:[];
}
function parts(row){const source=(Array.isArray(row?.shapes)?row.shapes:[]).map(vertices).filter(Boolean);return source.length?source:validBox(row?.box)?[vertices(row.box)]:[];}
export function planPolygons(row){return parts(row).map(ps=>hull(ps.map(p=>p.slice(0,2)))).filter(p=>p.length>=3)}
export function sectionPolygons(row,axis,cut){
 if(!['x','y'].includes(axis)||!Number.isFinite(cut))return [];
 const k=axis==='x'?0:1,t=1-k;
 return parts(row).map(ps=>{
  const hits=[];
  for(const [i,j] of edges){const a=ps[i],b=ps[j],x=a[k]-cut,y=b[k]-cut;
   if(Math.abs(x)<1e-8)hits.push([a[t],a[2]]);if(Math.abs(y)<1e-8)hits.push([b[t],b[2]]);
   if((x<-1e-8&&y>1e-8)||(x>1e-8&&y<-1e-8)){const f=x/(x-y);hits.push([a[t]+(b[t]-a[t])*f,a[2]+(b[2]-a[2])*f])}
  }
  return hull(hits);
 }).filter(p=>p.length>=3);
}
export function polygonBounds(polys){const points=polys.flat();return points.length?[Math.min(...points.map(p=>p[0])),Math.max(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[1]))]:null}
