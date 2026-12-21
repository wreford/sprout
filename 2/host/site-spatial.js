// Exact world-pixel-at-zoom-0 footprint index for SITE's 2D canvas.
// The projection stays unchanged when the camera moves. The grid is only a
// broad phase; candidate bounds are checked again and source draw order retained.
export const overlaps=(b,v)=>b[0]<=v[1]&&b[1]>=v[0]&&b[2]<=v[3]&&b[3]>=v[2];
export function beamBounds(s) {
  const [a,b]=[s.from,s.to],h=s.size/2;
  return [Math.min(a[0],b[0])-h,Math.max(a[0],b[0])+h,Math.min(a[1],b[1])-h,Math.max(a[1],b[1])+h,Math.min(a[2],b[2])-h,Math.max(a[2],b[2])+h];
}
function footprint(s,project) {
  const b=Array.isArray(s)?s:beamBounds(s);
  const q=[project(b[0],b[2]),project(b[1],b[2]),project(b[1],b[3]),project(b[0],b[3])];
  return {q,bounds:[Math.min(...q.map(p=>p[0])),Math.max(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[1]))]};
}
export function footprintIndex(rows,project,previous=null) {
  const cache=new Map(), keys=rows.map(r=>[r.id,JSON.stringify(r.shapes||[])]);
  if(previous?.keys.length===keys.length&&keys.every(([id,s],i)=>previous.keys[i][0]===id&&previous.keys[i][1]===s))return previous;
  const entries=[];
  rows.forEach((r,i)=>{
    const signature=keys[i][1], kept=previous?.cache.get(r.id);
    const shapes=kept?.signature===signature?kept.shapes:(r.shapes||[]).map(s=>footprint(s,project));
    cache.set(r.id,{signature,shapes});
    for(const shape of shapes)entries.push({row:i,...shape});
  });
  // Adaptive grid, sized from the real footprint extent. Oversized elements
  // stay in a small global bucket instead of occupying thousands of cells.
  const all=[Infinity,-Infinity,Infinity,-Infinity];
  for(const {bounds:b} of entries){all[0]=Math.min(all[0],b[0]);all[1]=Math.max(all[1],b[1]);all[2]=Math.min(all[2],b[2]);all[3]=Math.max(all[3],b[3])}
  const cell=Math.max(1e-9,(Math.max(all[1]-all[0],all[3]-all[2])||1)/Math.max(8,Math.min(96,Math.ceil(Math.sqrt(entries.length)))));
  const cellBounds=b=>[Math.floor((b[0]-all[0])/cell),Math.floor((b[1]-all[0])/cell),Math.floor((b[2]-all[2])/cell),Math.floor((b[3]-all[2])/cell)];
  const cells=new Map(),global=[];
  for(let i=0;i<entries.length;i++){
    const [x0,x1,y0,y1]=cellBounds(entries[i].bounds);
    if((x1-x0+1)*(y1-y0+1)>64){global.push(i);continue}
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=x+','+y,a=cells.get(k);if(a)a.push(i);else cells.set(k,[i])}
  }
  const visible=v=>{
    if(!entries.length||!overlaps(all,v))return [];
    const [x0,x1,y0,y1]=cellBounds(v);
    // Large overview: scanning cached bounds once is cheaper than collecting
    // repeated indices from virtually the whole grid.
    if((x1-x0+1)*(y1-y0+1)>Math.min(4096,cells.size*.55))return entries.filter(e=>overlaps(e.bounds,v));
    const candidates=new Set(global);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)for(const i of cells.get(x+','+y)||[])candidates.add(i);
    return [...candidates].sort((a,b)=>a-b).map(i=>entries[i]).filter(e=>overlaps(e.bounds,v));
  };
  return {cache,keys,entries,visible};
}
// Terrain is stored as a flat sequence of four coordinates per segment. Bound
// small runs so a close map view never walks every distant contour coordinate.
export function contourChunks(seg,project,step=64) {
  const coords=new Float64Array(seg.length), chunks=[];
  for(let from=0;from<seg.length;from+=step*4){
    const end=Math.min(seg.length,from+step*4),bounds=[Infinity,-Infinity,Infinity,-Infinity];
    for(let i=from;i<end;i+=2){
      const p=project(seg[i],seg[i+1]);coords[i]=p[0];coords[i+1]=p[1];
      bounds[0]=Math.min(bounds[0],p[0]);bounds[1]=Math.max(bounds[1],p[0]);bounds[2]=Math.min(bounds[2],p[1]);bounds[3]=Math.max(bounds[3],p[1]);
    }
    chunks.push({from,end,bounds});
  }
  return {coords,chunks};
}
