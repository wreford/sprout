// Soft cloud shadows are painted by the compositor, never by the main map
// raster. A fixed vector alpha mask confines them to charted ground and cuts
// holes around real figures, labels and controls. No hidden terrain is read.
const SQ=Math.sqrt(3),TILT=.80,MIN_RADIUS=22,EDGE_PAD=2.5,CLEAR_PAD=5;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const round=n=>Math.round(n*10)/10;
const hash=n=>{n=(n|0)^0x7a2d94c1;n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296};
const boxGood=o=>o&&[o.x,o.y,o.w,o.h].every(Number.isFinite)&&o.w>0&&o.h>0;
const sortPoint=(a,b)=>a[1]-b[1]||a[0]-b[0];
export function cloudShadowSample({visible,seen,pos,r,w,h,obstacles=[],seed=0}){
 if(![r,w,h].every(Number.isFinite)||r<MIN_RADIUS||w<165||h<180)return null;
 const known=[],unknown=[];
 for(const k of visible){const [x,y]=pos(k);if(!Number.isFinite(x)||!Number.isFinite(y)||x+r*SQ/2+EDGE_PAD<0||x-r*SQ/2-EDGE_PAD>w||y+r*TILT+EDGE_PAD<0||y-r*TILT-EDGE_PAD>h)continue;
  (seen.has(k)?known:unknown).push([round(x),round(y)]);
 }
 if(known.length<3)return null;
 known.sort(sortPoint);unknown.sort(sortPoint);
 const clear=obstacles.filter(o=>boxGood(o)&&o.x+o.w+16>0&&o.x-16<w&&o.y+o.h+16>0&&o.y-16<h).map(o=>[round(o.x),round(o.y),round(o.w),round(o.h)]).sort((a,b)=>sortPoint(a,b)||a[2]-b[2]||a[3]-b[3]).filter((a,i,list)=>!i||a.some((n,j)=>n!==list[i-1][j]));
 const unblocked=([x,y])=>x>8&&x<w-8&&y>8&&y<h-8&&!clear.some(([a,b,bw,bh])=>x>=a-CLEAR_PAD&&x<=a+bw+CLEAR_PAD&&y>=b-CLEAR_PAD&&y<=b+bh+CLEAR_PAD);
 // The center of a tile can be occupied while its ground remains visible.
 // Try stable inset points as well, particularly on the tiny founding map.
 const free=known.flatMap(([x,y])=>[[x,y],[x-r*.42,y],[x+r*.42,y],[x,y-r*.41],[x,y+r*.41]]).filter(unblocked);
 if(!free.length)return null;
 // Stable placement over genuinely visible terrain rather than arbitrary
 // screen quadrants. At most one bank on a phone; two on a wide landscape.
 const clouds=[],count=w>=700?2:1,sw=round(clamp(w*.79,205,540)),sh=round(clamp(h*.36,128,250)),mean=free.reduce(([sx,sy],[x,y])=>[sx+x/free.length,sy+y/free.length],[0,0]);
 for(let i=0;i<count;i++){
  const candidates=free.filter(([x,y])=>!clouds.some(c=>Math.hypot(x-c.cx,y-c.cy)<sw*.54));
  if(!candidates.length)break;
  // Anchor over the cluster of free charted ground, not a random
  // edge tile. The bank remains near that cluster during its passage.
  const targetX=clamp(mean[0]+(count>1?(i?.19:-.19)*w:0),w*.20,w*.80),targetY=clamp(mean[1],h*.22,h*.76);
  const rank=([x,y])=>-Math.hypot((x-targetX)/sw,(y-targetY)/sh)+hash(seed+i*991+Math.round(x*13+y*37))*.035;
  let chosen=candidates[0],best=rank(chosen);for(const p of candidates.slice(1)){const value=rank(p);if(value>best){chosen=p;best=value}}
  const [x,y]=chosen,v=hash(seed+i*1777+Math.round(x+y)),duration=Math.round(16000+v*5000),direction=v<.5?-1:1;
  clouds.push({cx:x,cy:y,w:sw,h:sh,dx:round(sw*.60*direction),dy:round(sh*(v-.5)*.45),duration,delay:-Math.round(duration*(.31+v*.05))});
 }
 return {r:round(r),w,h,known,unknown,clear,clouds};
}
function hexPath([x,y],r){
 return Array.from({length:6},(_,i)=>{const a=(i*60-90)*Math.PI/180;return (i?'L':'M')+round(x+r*Math.cos(a))+' '+round(y+r*TILT*Math.sin(a))}).join('')+'Z';
}
// The outer white polygons are exactly the charted screen geometry; unknown
// neighbours erase a padded edge so anti-aliasing cannot cast onto ink.
export function cloudShadowMaskSvg(s){
 const {r,w,h,known,unknown,clear}=s,path=(cells,rad)=>cells.map(c=>hexPath(c,rad)).join('');
 let shapes='<path fill="white" d="'+path(known,r+.12)+'"/>';
 if(unknown.length)shapes+='<path fill="black" d="'+path(unknown,r+EDGE_PAD)+'"/>';
 // Feather the *outer* clearance contours. The actual silhouette rectangle
 // plus 5px remains entirely transparent at every animation phase.
 for(const [x,y,bw,bh] of clear){
  for(const [pad,alpha] of [[15,.16],[11,.28],[8,.45],[CLEAR_PAD,1]]){
   shapes+='<rect x="'+round(x-pad)+'" y="'+round(y-pad)+'" width="'+round(bw+2*pad)+'" height="'+round(bh+2*pad)+'" rx="'+Math.min(pad,8)+'" fill="black" opacity="'+alpha+'"/>';
  }
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><defs><mask id="ground" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="'+w+'" height="'+h+'" mask-type="luminance">'+shapes+'</mask></defs><rect width="'+w+'" height="'+h+'" fill="white" mask="url(#ground)"/></svg>';
}
const point=(x,y)=>'translate3d('+round(x)+'px,'+round(y)+'px,0)';
export function cloudShadowFrames(q){
 const x=q.cx-q.w/2-q.dx/2,y=q.cy-q.h/2-q.dy/2;
 return [[0,0],[.13,.72],[.28,.98],[.73,.94],[.90,.62],[1,0]].map(([offset,opacity])=>({offset,opacity,transform:point(x+q.dx*offset,y+q.dy*offset)}));
}
// Overlapping asymmetrical elliptical penumbrae form a broad, organic
// silhouette with a soft blue-grey tint, not an opaque moving dark circle.
export const CLOUD_SHADOW_PAINT=[
 'radial-gradient(ellipse 44% 43% at 38% 53%,rgba(12,25,37,.53) 0%,rgba(12,25,37,.41) 34%,rgba(12,25,37,.16) 69%,transparent 100%)',
 'radial-gradient(ellipse 30% 42% at 61% 43%,rgba(12,25,37,.39) 0%,rgba(12,25,37,.27) 42%,transparent 100%)',
 'radial-gradient(ellipse 25% 31% at 76% 63%,rgba(12,25,37,.33) 0%,rgba(12,25,37,.22) 40%,transparent 100%)',
 'radial-gradient(ellipse 24% 35% at 20% 40%,rgba(12,25,37,.30) 0%,rgba(12,25,37,.20) 42%,transparent 100%)'
].join(',');
// Sunlit openings at either shoulder of the same moving cloud bank. The
// cool shadow remains on top; warm grazing light never flattens its depth.
// Both are one pre-painted CSS surface, one animation, one charted mask.
export const SUNLIGHT_PAINT=[
 'radial-gradient(ellipse 30% 24% at 74% 19%,rgba(252,236,187,.27) 0%,rgba(252,236,187,.19) 35%,rgba(252,236,187,.075) 69%,transparent 100%)',
 'radial-gradient(ellipse 22% 27% at 17% 69%,rgba(249,233,192,.23) 0%,rgba(249,233,192,.14) 45%,transparent 100%)',
 'radial-gradient(ellipse 24% 14% at 49% 88%,rgba(244,229,197,.16) 0%,rgba(244,229,197,.10) 40%,transparent 100%)'
].join(',');
export const CLOUD_LIGHT_PAINT=CLOUD_SHADOW_PAINT+','+SUNLIGHT_PAINT;
const noLayer=()=>({show(){},hide(){}});
export function createCloudShadowLayer(canvas,{reduced,app,dialog}={}){
 const doc=canvas?.ownerDocument,css=doc?.defaultView?.CSS;
 if(!doc?.createElement||!canvas.insertAdjacentElement||!css?.supports?.('mask-image','url("x")')&&!css?.supports?.('-webkit-mask-image','url("x")'))return noLayer();
 let layer=null,banks=[],animations=[],maskKey='',planKey='',shown=false;
 const blocked=()=>doc.hidden||reduced?.matches||app?.inert||app?.dataset?.screen&&app.dataset.screen!=='orders'||dialog?.open;
 function hide(){if(!shown)return;shown=false;layer.style.visibility='hidden';for(const a of animations)a.pause()}
 function make(){
  layer=doc.createElement('div');layer.className='map-cloud-shadows';layer.setAttribute('aria-hidden','true');
  Object.assign(layer.style,{position:'absolute',inset:'0',pointerEvents:'none',overflow:'hidden',visibility:'hidden',maskMode:'alpha',maskSize:'100% 100%',maskRepeat:'no-repeat',webkitMaskSize:'100% 100%',webkitMaskRepeat:'no-repeat'});
  canvas.insertAdjacentElement('afterend',layer);
 }
 function show(s){
  if(!s||!s.clouds?.length||blocked()){hide();return}
  if(!layer)make();
  const nextMask=JSON.stringify([s.r,s.w,s.h,s.known,s.unknown,s.clear]);
  if(nextMask!==maskKey){maskKey=nextMask;const mask='url("data:image/svg+xml,'+encodeURIComponent(cloudShadowMaskSvg(s))+'")';layer.style.maskImage=mask;layer.style.webkitMaskImage=mask}
  const nextPlan=JSON.stringify(s.clouds);
  if(nextPlan!==planKey){planKey=nextPlan;for(const a of animations)a.cancel();animations=[];
   while(banks.length>s.clouds.length)banks.pop().remove();
   for(const [i,q] of s.clouds.entries()){
    let n=banks[i];if(!n){n=doc.createElement('div');n.className='map-cloud-shadow';Object.assign(n.style,{position:'absolute',left:0,top:0,pointerEvents:'none',backgroundImage:CLOUD_LIGHT_PAINT,willChange:'transform, opacity',opacity:'0'});layer.append(n);banks.push(n)}
    Object.assign(n.style,{width:q.w+'px',height:q.h+'px'});
    if(typeof n.animate==='function'){const a=n.animate(cloudShadowFrames(q),{duration:q.duration,delay:q.delay,iterations:Infinity,fill:'both',easing:'linear'});a.id='map-cloud-shadow-'+i;animations.push(a)}
   }
  }
  if(!shown&&animations.length){shown=true;layer.style.visibility='visible';for(const a of animations)a.play()}
 }
 // This layer never requests a frame. Existing map lifecycle listeners
 // redraw on return to the map; these observers only stop its compositor.
 doc.addEventListener?.('visibilitychange',()=>{if(blocked())hide()});
 reduced?.addEventListener?.('change',()=>{if(blocked())hide()});
 const Observer=doc.defaultView?.MutationObserver;
 if(Observer&&app)new Observer(()=>{if(blocked())hide()}).observe(app,{attributes:true,attributeFilter:['data-screen','inert']});
 if(Observer&&dialog)new Observer(()=>{if(blocked())hide()}).observe(dialog,{attributes:true,attributeFilter:['open']});
 return {show,hide}
}
