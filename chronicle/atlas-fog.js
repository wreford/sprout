// Uncharted space is the ink atlas itself, not a terrain suggestion. Nothing
// in this module reads map art, hidden tiles, resources, units, or simulation.
export const ATLAS_PAPER_SIZE=256,ATLAS_PAPER_BYTES=ATLAS_PAPER_SIZE**2*4;
export const ATLAS_PAPER_COLOR='#161f26';
const TAU=Math.PI*2,TILT=.80;
const vertices=Object.freeze(Array.from({length:6},(_,j)=>[Math.cos((j*60-90)*Math.PI/180),TILT*Math.sin((j*60-90)*Math.PI/180)]));
function hash(x,y){let n=Math.imul(x+131,0x45d9f3b)^Math.imul(y+977,0x119de1f3);n=Math.imul(n^(n>>>16),0x45d9f3b);return (n^(n>>>16))>>>0}
// Periodic manuscript mottling and sparse, faint drafting lines at a much
// larger scale than hexes. No per-hex stamp or fictional mountain contour.
export function atlasPaperPixel(x,y){
 const n=ATLAS_PAPER_SIZE;x=(x%n+n)%n;y=(y%n+n)%n;
 const u=TAU*x/n,v=TAU*y/n;
 const fiber=(hash(x,y)%7)-3;
 const tone=Math.round(2.2*Math.sin(u+v)+1.4*Math.cos(2*u-v)+1.3*Math.sin(3*v+u)+fiber*.6);
 const rule=x===0||y===0?3:0;
 return [22+tone+rule,31+tone+rule,38+tone+Math.round(rule*.6),255]
}
export function makeAtlasPaper(makeCanvas){
 const c=makeCanvas(ATLAS_PAPER_SIZE,ATLAS_PAPER_SIZE),g=c.getContext('2d'),a=g.createImageData(ATLAS_PAPER_SIZE,ATLAS_PAPER_SIZE);
 for(let y=0;y<ATLAS_PAPER_SIZE;y++)for(let x=0;x<ATLAS_PAPER_SIZE;x++)a.data.set(atlasPaperPixel(x,y),(y*ATLAS_PAPER_SIZE+x)*4);
 g.putImageData(a,0,0);return c
}
export function atlasPaperMatrix(x,y,r){
 const scale=r/40;return [scale,0,0,scale,x,y]
}
// Only the known side contributes an edge, and precisely where a valid
// uncharted neighbour exists. Unknown-to-unknown edges do not exist.
export function chartedEdges({visible,seen,pos,neighbors,r}){
 if(!seen.size)return [];
 const edges=[];
 for(const k of visible){
  if(!seen.has(k))continue;
  const [x,y]=pos(k),ns=neighbors(k);
  for(let j=0;j<6;j++){const n=ns[j];if(n<0||n===undefined||seen.has(n))continue;
   const [ax,ay]=vertices[j],[bx,by]=vertices[(j+1)%6];
   edges.push([x+r*ax,y+r*ay,x+r*bx,y+r*by])
  }
 }
 return edges
}
export function chartedEdgePath(edges){
 const path=new Path2D();for(const [x,y,bx,by] of edges){path.moveTo(x,y);path.lineTo(bx,by)}return path
}
// The soft stroke is placed before known tiles, which cover its inner half.
// The last hairline is a precise, light chart border without a dark moat.
export function shadeChartedEdge(ctx,path,r){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const [width,alpha] of [[Math.min(10,r*.22),.13],[Math.min(6,r*.13),.18],[Math.min(3,r*.07),.24]]){ctx.strokeStyle='rgba(5,11,14,'+alpha+')';ctx.lineWidth=Math.max(.6,width);ctx.stroke(path)}
 ctx.restore()
}
export function inkChartedEdge(ctx,path,r){
 ctx.save();ctx.strokeStyle='#a99c7655';ctx.lineWidth=Math.max(.6,Math.min(1.15,r*.025));ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(path);ctx.restore()
}
export function createAtlasFog(makeCanvas){
 let pattern=null,attempted=false;
 return {paint(ctx,{x,y,r,w,h}){
  if(!attempted){attempted=true;try{pattern=ctx.createPattern(makeAtlasPaper(makeCanvas),'repeat')}catch{}}
  if(pattern?.setTransform&&typeof DOMMatrix!=='undefined'){pattern.setTransform(new DOMMatrix(atlasPaperMatrix(x,y,r)));ctx.fillStyle=pattern}
  else ctx.fillStyle=ATLAS_PAPER_COLOR;
  ctx.fillRect(0,0,w,h)
 }}
}
