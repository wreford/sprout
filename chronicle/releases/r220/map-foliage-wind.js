// Real original scenery, not a moving whole tree. Each measured polygon is
// a leafy crown/frond patch above the visible trunk; the raster retains
// everything outside it, including all trunks, roots and ground pixels.
const SHEETS=['scenery-variety-v75.webp','scenery-variant-a-v191.webp','scenery-variant-b-v206.webp'];
const crown=(x0,y0,x1,y1)=>Object.freeze([[x0,y0],[x1,y0],[x1,y1-.035],[x1-.07,y1],[x0+.05,y1],[x0,y1-.06]].map(Object.freeze));
const PATCHES=[
 [crown(.16,.19,.91,.43),crown(.45,.24,.97,.55),crown(.07,.13,.56,.43),crown(.53,.36,.97,.60)],
 [crown(.12,.04,.92,.43),crown(.38,.10,.97,.50),crown(.05,.04,.58,.38),crown(.52,.30,.98,.56)],
 [crown(.12,.04,.92,.42),crown(.40,.05,.97,.51),crown(.06,.04,.55,.35),crown(.46,.29,.97,.55)]
];
// The lower row of the cutout is the fixed hinge. No lower trunks or
// river-special cells are ever part of an animated patch.
export function foliagePatch(variant,cell){
 const points=PATCHES[variant]?.[cell-8];if(!points)return null;
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);return {file:SHEETS[variant],points,hinge:[(Math.min(...xs)+Math.max(...xs))/2,Math.max(...ys)],bounds:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}
}
// Measured alpha>=8 top edges of the same original sheets. A small
// extra safety pad protects later-painted neighbouring scenery without
// pretending the transparent sky of every sprite is occupied.
const PROP_TOPS=[
 [.2708,.2448,.3594,.3125,.3906,.3802,.3958,.3958,.224,.2552,.2448,.2135,.2708,.3229,.25,.3854],
 [.1484,.1953,.2539,.1758,.1836,.168,.2617,.1758,.0703,.0938,.082,.0742,.1445,.1758,.1055,.2383],
 [.0844,.1094,.1187,.1031,.1906,.1187,.1656,.1469,.05,.0625,.0531,.0531,.1469,.2437,.0594,.2531]
];
export function foliageNeighborBounds(variant,cell,left,top,size){
 const edge=PROP_TOPS[variant]?.[cell]??0;return {x:left-3,y:top+edge*size-3,w:size+6,h:(1-edge)*size+6}
}
const PAD=4;
export const foliageBudget=(w,h)=>w>=700?3:w>=360&&h>=600?2:1;
export function foliageScreenBox(p,left,top,size){
 const [x0,y0,x1,y1]=p.bounds;
 return {x:left+x0*size-PAD,y:top+y0*size-PAD,w:(x1-x0)*size+2*PAD,h:(y1-y0)*size+2*PAD};
}
const intersects=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export function foliageClear(box,w,h,obstacles=[]){
 return box.x>=0&&box.y>=0&&box.x+box.w<=w&&box.y+box.h<=h&&!obstacles.some(o=>o&&[o.x,o.y,o.w,o.h].every(Number.isFinite)&&intersects(box,o));
}
export function cutFoliagePath(ctx,p,left,top,size,draw){
 const mask=new Path2D();mask.rect(left,top,size,size);
 p.points.forEach(([x,y],i)=>i?mask.lineTo(left+x*size,top+y*size):mask.moveTo(left+x*size,top+y*size));mask.closePath();
 ctx.save();ctx.clip(mask,'evenodd');draw();ctx.restore()
}
const pct=n=>(n*100).toFixed(2)+'%';
export const foliagePolygon=p=>'polygon('+p.points.map(([x,y])=>pct(x)+' '+pct(y)).join(',')+')';
export function foliageFrames(tile){
 const a=2.8+(Math.abs(tile)%3)*.35;
 return [0,.75,-.30,1,-.65,0].map((n,i)=>({offset:[0,.18,.39,.58,.83,1][i],transform:'skewX('+(n*a).toFixed(3)+'deg)'}))
}
const noLayer=()=>({ready(){return false},show(){},pause(){}});
export function createFoliageWindLayer(canvas,{reduced,app,dialog,schedule=()=>{}}={}){
 const doc=canvas?.ownerDocument,css=doc?.defaultView?.CSS;
 if(!doc?.createElement||!canvas.insertAdjacentElement||!css?.supports?.('clip-path','polygon(0 0, 100% 0, 100% 100%)')||typeof doc.defaultView?.Element?.prototype?.animate!=='function')return noLayer();
 const loads=new Map(),nodes=new Map();let layer=null;
 const blocked=()=>doc.hidden||reduced?.matches||app?.inert||app?.dataset?.screen&&app.dataset.screen!=='orders'||dialog?.open;
 function ready(file){
  if(blocked())return false;
  if(!loads.has(file)){
   const img=new doc.defaultView.Image(),entry={img,ready:false};loads.set(file,entry);
   img.onload=async()=>{try{await img.decode?.();entry.ready=true;schedule()}catch{/* retain static tree */}};img.src='./art/'+file;
  }
  return loads.get(file).ready
 }
 function pause(){for(const {animation} of nodes.values())animation.pause()}
 function show(records){
  if(!records?.length){if(layer)layer.style.visibility='hidden';for(const {element,animation} of nodes.values()){animation.cancel();element.remove()}nodes.clear();return}
  if(!layer){layer=doc.createElement('div');layer.className='map-foliage-wind';layer.setAttribute('aria-hidden','true');Object.assign(layer.style,{position:'absolute',inset:'0',pointerEvents:'none',overflow:'hidden',visibility:'hidden'});canvas.insertAdjacentElement('afterend',layer)}
  // Keep it just above the main raster and below other composited effects.
  if(canvas.nextElementSibling!==layer)canvas.insertAdjacentElement('afterend',layer);
  for(const [key,node] of nodes)if(!records.some(r=>r.key===key)){node.animation.cancel();node.element.remove();nodes.delete(key)}
  for(const q of records){let node=nodes.get(q.key);
   if(!node){const element=doc.createElement('div');element.className='map-wind-canopy';element.dataset.tile=String(q.tile);Object.assign(element.style,{position:'absolute',pointerEvents:'none',backgroundRepeat:'no-repeat',willChange:'transform'});layer.append(element);
    const animation=element.animate(foliageFrames(q.tile),{duration:4700+Math.abs(q.tile%9)*233,delay:-Math.abs(q.tile%7)*350,iterations:Infinity,easing:'ease-in-out'});animation.id='map-wind-canopy-'+q.tile;node={element,animation};nodes.set(q.key,node)
   }
   const p=q.patch,size=q.size;Object.assign(node.element.style,{left:q.left+'px',top:q.top+'px',width:size+'px',height:size+'px',backgroundImage:'url("./art/'+p.file+'")',backgroundSize:size*4+'px '+size*4+'px',backgroundPosition:-q.cell%4*size+'px '+-Math.floor(q.cell/4)*size+'px',clipPath:foliagePolygon(p),transformOrigin:p.hinge.map(pct).join(' ')});
   if(blocked())node.animation.pause();else if(node.animation.playState!=='running')node.animation.play()
  }
  layer.style.visibility='visible'
 }
 // Pausing, rather than instantly removing a cutout, avoids any missing
 // canopy until the ordinary reduced-motion/dialog/state redraw restores it.
 doc.addEventListener?.('visibilitychange',()=>{if(blocked())pause()});
 reduced?.addEventListener?.('change',()=>{if(blocked())pause()});
 const Observer=doc.defaultView?.MutationObserver;
 if(Observer&&app)new Observer(()=>{if(blocked())pause()}).observe(app,{attributes:true,attributeFilter:['data-screen','inert']});
 if(Observer&&dialog)new Observer(()=>{if(blocked())pause()}).observe(dialog,{attributes:true,attributeFilter:['open']});
 return {ready,show,pause}
}
