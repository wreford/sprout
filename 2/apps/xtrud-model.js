// XTRŮD conceptual laydown footprint: geometry derives from parameters, never updates published records.
import {localOf} from '../../engine/geo.js';
export const boxOf = r => Array.isArray(r?.box) && r.box.length >= 4 && r.box.slice(0,4).every(Number.isFinite) && r.box[0] < r.box[1] && r.box[2] < r.box[3] ? r.box.slice(0,4) : null;
export function lotOf(site) {
  if (!site || !Number.isFinite(site.latitude) || !Number.isFinite(site.longitude) || !Array.isArray(site.lot)) return [];
  return site.lot.every(p=>Array.isArray(p)&&p.length>=2&&p.slice(0,2).every(Number.isFinite)) ? site.lot.map(p=>{const [x,z]=localOf(site,...p.slice(0,2));return [x/1000,-z/1000]}) : [];
}
export function parameters(base) {
  const b=boxOf(base); return b ? {length:b[1]-b[0],width:b[3]-b[2],east:0,north:0} : {length:60,width:40,east:0,north:0};
}
export function footprint(base,p) {
  const b=boxOf(base), x=(b?(b[1]+b[0])/2:0)+p.east, y=(b?(b[3]+b[2])/2:0)+p.north;
  return [x-p.length/2,x+p.length/2,y-p.width/2,y+p.width/2];
}
export const area=b=>Math.max(0,b[1]-b[0])*Math.max(0,b[3]-b[2]);
export function intersection(a,b) {const r=[Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.min(a[3],b[3])];return area(r)>0?r:null}
export function polygonArea(p) {return Math.abs(p.reduce((sum,a,i)=>{const b=p[(i+1)%p.length];return sum+a[0]*b[1]-b[0]*a[1]},0))/2}
function clip(p,axis,e,sign) {
  let result=[]; for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],ai=sign*(a[axis]-e)>=0,bi=sign*(b[axis]-e)>=0;
    if(ai)result.push(a);if(ai!==bi){const f=(e-a[axis])/(b[axis]-a[axis]);result.push([a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])])}}
  return result;
}
export function fit(lot,b) {
  if(lot.length<3 || polygonArea(lot)<=0)return null;
  const inside=polygonArea([[0,b[0],1],[0,b[1],-1],[1,b[2],1],[1,b[3],-1]].reduce((poly,[axis,e,s])=>clip(poly,axis,e,s),lot));
  const outside=Math.max(0,area(b)-inside);
  return {inside,outside,within:outside<0.01};
}
// Contextual ground and water are rendered and reported independently, not silently omitted.
export const contextElement=r=>/^(Reclaimed Island|Harbour|Shoreline|Airfield Fill)(<|$)/i.test(r.element||'');
// Solid/beam plan envelope rectangles, with element box fallback. Union per element
// avoids reporting the empty interior of ring or multi-part objects as covered.
export function envelopes(r) {
  const out=(Array.isArray(r.shapes)?r.shapes:[]).flatMap(s=>{
    if(Array.isArray(s)) {const b=boxOf({box:s});return b?[b]:[]}
    if(!s||!Array.isArray(s.from)||!Array.isArray(s.to)||!Number.isFinite(s.size)||s.size<=0)return [];
    const b=boxOf({box:[Math.min(s.from[0],s.to[0])-s.size/2,Math.max(s.from[0],s.to[0])+s.size/2,Math.min(s.from[1],s.to[1])-s.size/2,Math.max(s.from[1],s.to[1])+s.size/2]});return b?[b]:[]
  });
  const fallback=boxOf(r);return out.length?out:fallback?[fallback]:[];
}
export function unionArea(boxes) {
  const edges=[...new Set(boxes.flatMap(b=>b.slice(0,2)))].sort((a,b)=>a-b);let total=0;
  for(let i=1;i<edges.length;i++){
    const [x0,x1]=edges.slice(i-1,i+1), spans=boxes.filter(b=>b[0]<x1&&b[1]>x0).map(b=>b.slice(2,4)).sort((a,b)=>a[0]-b[0]);
    let length=0,end=-Infinity;for(const [a,b] of spans){length+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b)}total+=(x1-x0)*length;
  }return total;
}
export function analyze(site,laydowns,elements,base,p) {
  const box=footprint(base,p),lot=lotOf(site);
  const overlaps=(rows,type)=>rows.flatMap(r=>{const bs=(type==='model'?envelopes(r):[boxOf(r)].filter(Boolean)).map(b=>intersection(box,b)).filter(Boolean);return bs.length?[{record:r,type,boxes:bs,area:unionArea(bs)}]:[]});
  const models=overlaps(elements,'model'), context=models.filter(x=>contextElement(x.record)), others=models.filter(x=>!contextElement(x.record));
  const pads=overlaps(laydowns.filter(r=>r.id!==base?.id),'laydown');
  return {box,lot,area:area(box),perimeter:2*(p.length+p.width),fit:fit(lot,box),overlaps:[...others,...pads].sort((a,b)=>b.area-a.area),context};
}
