// Presentation only: visible sea cells get restrained sun glints, and coastlines
// get cached wavelets on their water side. No simulation data is consulted for
// terrain that has not been explored. Animation is a single compositor opacity
// animation, never an additional map-rendering loop.
const SQ=Math.sqrt(3);
export const MAX_GLINT_TILES=40;
export const GLINT_MIN_RADIUS=26;
function hash(x){
 let n=x|0;n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
 return ((n^(n>>>16))>>>0)/4294967296
}
const intersects=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
// Segments normalized to an unprojected hex. The caller's terrain texture is
// already projected when it is blitted. Each segment lies wholly in the hex.
export function shorelineWavelets(tile,edges,r){
 const out=[];
 for(let j=0;j<6;j++){
  if(!edges[j])continue;
  const a=(j*60-60)*Math.PI/180,nx=Math.cos(a),ny=Math.sin(a),tx=-ny,ty=nx,base=SQ*r/2;
  for(let i=0;i<3;i++){
   const z=hash(tile*97+j*17+i*7919),middle=(-.33+i*.33+(z-.5)*.08)*r;
   // Two near-edge flecks and one quieter, longer outer breaker. The
   // cached coast keeps exactly three strokes per affirmative shore edge.
   const outer=i===1,half=(outer?.15+.055*z:.065+.055*z)*r,depth=(outer?.18+.035*hash(tile*127+j*131+i*379):.075+.04*hash(tile*127+j*131+i*379))*r;
   const line=(distance,t)=>[nx*distance+tx*t,ny*distance+ty*t];
   out.push({p:line(base-depth,middle-half),q:line(base-depth-(.016+.022*z)*r,middle),s:line(base-depth,middle+half),alpha:outer?.24+.12*z:.40+.36*z})
  }
 }
 return out
}
// Bounded sample of on-screen, known, empty, unannotated sea cells. The
// deterministic sample does not shift with time. Avoid hover/route highlights,
// ships, resource pins, labels, and interface chrome before making any mark.
export function waterGlints({visible,seen,map,pos,r,w,h,excluded=new Set(),obstacles=[]}){
 if(r<GLINT_MIN_RADIUS)return [];
 const eligible=[];
 for(const k of visible){
  if(!seen.has(k)||excluded.has(k))continue;
  const t=map[k];if(t?.terrain!=='water'||t.site||t.resource)continue;
  const [x,y]=pos(k);
  if(x+r*.75<0||x-r*.75>w||y+r*.56<0||y-r*.56>h)continue;
  // Whole central water patch is reserved, not just its tiny actual strokes.
  const box={x:x-r*.61,y:y-r*.35,w:r*1.22,h:r*.70};
  if(obstacles.some(o=>intersects(box,o)))continue;
  eligible.push({k,x,y,rank:hash(k*6029+59)})
 }
 // Stable ranks keep the brightest patches coherent while scrolling.
 eligible.sort((a,b)=>a.rank-b.rank||a.k-b.k);
 return eligible.slice(0,MAX_GLINT_TILES).map(({k,x,y})=>{
  const q=hash(k*1259+317),d=hash(k*4787+71),s=hash(k*2731+19);
  return {tile:k,x:x+(q-.5)*r*.26,y:y+(d-.5)*r*.32,r,length:r*(.18+.22*s),alpha:.12+.15*q}
 })
}
export function paintWaterGlints(ctx,glints){
 ctx.save();ctx.lineCap='round';
 for(const {x,y,r,length,alpha} of glints){
  for(let j=0;j<3;j++){
   const span=length*(1-j*.21),oy=(j-1)*r*.085,ox=(j-1)*r*.055;
   ctx.beginPath();ctx.moveTo(x+ox-span,y+oy);
   ctx.quadraticCurveTo(x+ox,y+oy-r*.032,x+ox+span,y+oy);
   ctx.lineWidth=Math.max(.6,r*.018);
   ctx.strokeStyle='rgba(196,246,233,'+(alpha*(j===1?1:.56))+')';ctx.stroke()
  }
 }
 ctx.restore()
}
// A sibling layer has no hit targets. It is rebuilt only when ordinary map
// rendering happens and composited at varying opacity by the browser. In
// reduced motion, tactical mode or during a movement/effect, hide it entirely.
export function createWaterLayer(canvas){
 let layer=null,ctx=null,animation=null,shown=false,lastGlints=null,lastW=0,lastH=0,lastScale=0;
 function hide(){
  if(!shown)return;
  shown=false;if(layer)layer.style.visibility='hidden';animation?.pause()
 }
 function show(glints,w,h,dpr){
  if(!glints.length||!canvas.insertAdjacentElement){hide();return}
  if(!layer){
   layer=document.createElement('canvas');ctx=layer.getContext('2d');
   if(!ctx){layer=null;return}
   layer.className='map-water-light';layer.setAttribute('aria-hidden','true');layer.tabIndex=-1;
   Object.assign(layer.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',visibility:'hidden',opacity:'.78'});
   canvas.insertAdjacentElement('afterend',layer);
   if(typeof layer.animate==='function')animation=layer.animate([{opacity:.35},{opacity:.9},{opacity:.35}],{duration:5300,iterations:Infinity,easing:'ease-in-out'})
  }
  const scale=Math.min(1.5,dpr),pw=Math.max(1,Math.round(w*scale)),ph=Math.max(1,Math.round(h*scale));
  const resized=layer.width!==pw||layer.height!==ph;
  if(resized){layer.width=pw;layer.height=ph}
  // The compositor owns the animation. A repeated ordinary redraw of the
  // exact same positions/opacity needs no new canvas painting.
  const same=!resized&&lastW===w&&lastH===h&&lastScale===scale&&lastGlints?.length===glints.length&&glints.every((g,i)=>{
   const p=lastGlints[i];return g.tile===p.tile&&g.x===p.x&&g.y===p.y&&g.r===p.r&&g.length===p.length&&g.alpha===p.alpha
  });
  if(!same){ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);paintWaterGlints(ctx,glints);lastGlints=glints.map(g=>({...g}));lastW=w;lastH=h;lastScale=scale}
  if(!shown){shown=true;layer.style.visibility='inherit';animation?.play()}
 }
 return {show,hide}
}
