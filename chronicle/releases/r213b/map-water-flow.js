// Surface movement only. A small, deterministic set of original vector water
// patches animates inside known sea or the actual curved river ribbon. Every
// patch reserves its entire sweep before being shown. No frame loop or raster
// repaints; the browser owns bounded translate/opacity animations.
import {riverSegments} from './river-view.js';
const SVG_NS='http://www.w3.org/2000/svg';
export const MAX_WATER_PATCHES=20,MIN_FLOW_RADIUS=26;
const hash=n=>{n=Math.imul((n|0)^93157,0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296};
const intersect=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const clean=(x,y,hx,hy,w,h,obstacles)=>{const box={x:x-hx,y:y-hy,w:2*hx,h:2*hy};return box.x>=0&&box.y>=0&&box.x+box.w<=w&&box.y+box.h<=h&&!obstacles.some(o=>intersect(box,o))};
const fixed=n=>Math.round(n*100)/100;
function curve(s,t){return [(1-t)**2*s.x+2*(1-t)*t*s.cx+t*t*s.ex,(1-t)**2*s.y+2*(1-t)*t*s.cy+t*t*s.ey]}
function tangent(s,t){return [2*((1-t)*(s.cx-s.x)+t*(s.ex-s.cx)),2*((1-t)*(s.cy-s.y)+t*(s.ey-s.cy))]}
export function waterFlowSample({visible,seen,map,pos,r,w,h,excluded=new Set(),obstacles=[],riverNetworks=false,seed=0,ownership=null}){
 if(r<MIN_FLOW_RADIUS)return [];
 const sea=[],river=[];
 // All terrain reads follow the explored predicate. No fog leakage.
 const known=[...visible].filter(k=>seen.has(k));
 for(const tile of known){
  if(excluded.has(tile))continue;
  const t=map[tile];if(t?.terrain!=='water'||t.site||t.resource)continue;
  const [x,y]=pos(tile),q=hash(tile*181+seed),z=hash(tile*4297+61),size=Math.min(39,r*.68);
  const dx=r*(.13+.06*q)*(z>.5?1:-1),dy=r*(.13+.04*z),angle=(z-.5)*20;
  // Central rectangle deliberately stays well clear of all six shore edges.
  const a=Math.abs(angle)*Math.PI/180,hx=size*.5+Math.abs(dx),hy=size*.205+dy;
  if(!clean(x,y,hx*Math.cos(a)+hy*Math.sin(a)+2,hy*Math.cos(a)+hx*Math.sin(a)+2,w,h,obstacles))continue;
  sea.push({kind:'sea',tile,x:fixed(x),y:fixed(y),angle:fixed(angle),size:fixed(size),dx:fixed(dx),dy:fixed(dy),cycle:Math.round(3900+z*2500),phase:Math.round(q*4900),rank:z})
 }
 if(riverNetworks){
  for(const s of riverSegments({map,visible:known,seen,pos,r})){
   if(excluded.has(s.from)||excluded.has(s.to)||ownership&&ownership[s.from]!==ownership[s.to])continue;
   const a=map[s.from],b=map[s.to];if(a.site||a.resource||b.site||b.resource)continue;
   const q=hash(s.from*173+seed),z=hash(s.from*329+15),t=s.mouth?.53:.50;
   const [x,y]=curve(s,t),[ux,uy]=tangent(s,t),n=Math.hypot(ux,uy);if(!n)continue;
   // The trail moves *downstream* along the same quadratic centreline.
   // The narrowest painted core is r*(.57+(flow-1)*.065)/2. This
   // narrow filament and its full sweep lie well inside even a headwater.
   const size=Math.min(29,r*.46),travel=Math.min(r*.20,n*.19),angle=Math.atan2(uy,ux)*180/Math.PI;
   const hx=(Math.abs(ux)/n*(size*.52+travel)+Math.abs(uy)/n*size*.18)+3;
   const hy=(Math.abs(uy)/n*(size*.52+travel)+Math.abs(ux)/n*size*.18)+3;
   if(!clean(x,y,hx,hy,w,h,obstacles))continue;
   river.push({kind:'river',tile:s.from,to:s.to,x:fixed(x),y:fixed(y),angle:fixed(angle),size:fixed(size),dx:fixed(travel),dy:0,cycle:Math.round(2900+z*1800),phase:Math.round(q*4000),rank:z})
  }
 }
 const sorted=(a,b)=>a.rank-b.rank||a.tile-b.tile;
 // Prefer both materials when available; a vast all-water view can consume
 // the spare budget. Bounded by 12/20 small elements, not by map size.
 const budget=w>=720?MAX_WATER_PATCHES:12,seaMax=w>=720?12:7,riverMax=budget-seaMax;
 sea.sort(sorted);river.sort(sorted);
 const a=sea.slice(0,seaMax),b=river.slice(0,riverMax);
 if(a.length+b.length<budget){const spare=[...sea.slice(a.length),...river.slice(b.length)].sort(sorted).slice(0,budget-a.length-b.length);return [...a,...b,...spare]}
 return [...a,...b]
}
const move=(x,y)=>'translate3d('+fixed(x)+'px,'+fixed(y)+'px,0)';
export function waterFlowFrames(s){
 const d=s.kind==='river'?1:.82;
 return [{offset:0,opacity:0,transform:move(-s.dx,-s.dy)},
  {offset:.17,opacity:.48,transform:move(-s.dx*.67,-s.dy*.67)},
  {offset:.48,opacity:.83,transform:move(0,0)},
  {offset:.80,opacity:.54,transform:move(s.dx*.64*d,s.dy*.64*d)},
  {offset:1,opacity:0,transform:move(s.dx*d,s.dy*d)}]
}
// Original small soft-edged crest details, not circles, icons or sprites.
// The river patch is longer than it is wide; the current runs along local X.
// Two differing ribbons and the dark water-side trace give a glint depth.
const GRADIENT='<defs><linearGradient id="WAVE" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#c8f4ec" stop-opacity="0"/><stop offset=".22" stop-color="#c8f4ec" stop-opacity=".32"/><stop offset=".53" stop-color="#d9f6ef" stop-opacity=".76"/><stop offset=".78" stop-color="#9edbd7" stop-opacity=".46"/><stop offset="1" stop-color="#9edbd7" stop-opacity="0"/></linearGradient></defs>';
const SEA=GRADIENT+'<path d="M1 10Q9 5 19 8T38 5Q31 10 22 9.6T1 10ZM11 16Q20 12 28 14T43 12Q36 16 27 15.5T11 16ZM5 3Q13 0.8 23 2L14 3Z" fill="url(#WAVE)"/><path d="M12 8.4Q18 8 23 8.8" stroke="#eefef5" stroke-opacity=".25" stroke-width=".75" fill="none" stroke-linecap="round"/>';
const RIVER=GRADIENT+'<path d="M1 6Q10 3.2 19 6T39 5Q30 8 20 7.4T1 6ZM9 12Q18 9 25 12T43 11Q35 14 24 13.3T9 12ZM19 1Q24 .7 33 1.4L26 2.1Z" fill="url(#WAVE)"/><path d="M7 5.2Q13 4.9 19 6" stroke="#e8fff9" stroke-opacity=".30" stroke-width=".7" fill="none" stroke-linecap="round"/>';
export function createWaterFlowLayer(canvas){
 const doc=canvas?.ownerDocument;
 if(!doc?.createElementNS||!canvas.insertAdjacentElement)return null;
 let layer,patches=[],animations=[],key='',shown=false;
 function hide(){if(!shown)return;shown=false;layer.style.visibility='hidden';for(const a of animations)a.pause()}
 function make(){
  layer=doc.createElement('div');layer.className='map-water-flow';layer.setAttribute('aria-hidden','true');Object.assign(layer.style,{position:'absolute',inset:'0',visibility:'hidden',pointerEvents:'none',overflow:'hidden'});canvas.insertAdjacentElement('afterend',layer);
 }
 function addPatch(){
  const anchor=doc.createElement('div'),motion=doc.createElement('div'),svg=doc.createElementNS(SVG_NS,'svg');
  anchor.className='map-water-patch';motion.className='map-water-sweep';svg.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 44 18');
  Object.assign(anchor.style,{position:'absolute',pointerEvents:'none',width:0,height:0});Object.assign(motion.style,{position:'absolute',pointerEvents:'none',opacity:'0'});Object.assign(svg.style,{position:'absolute',display:'block',pointerEvents:'none',overflow:'hidden'});
  motion.append(svg);anchor.append(motion);layer.append(anchor);const patch={anchor,motion,svg};patches.push(patch);return patch
 }
 function show(sample){
  if(!sample.length||doc.hidden){hide();return}
  if(!layer)make();
  const next=JSON.stringify(sample);
  if(key!==next){
   key=next;for(const a of animations)a.cancel();animations=[];
   for(let i=0;i<Math.max(sample.length,patches.length);i++){
    const p=patches[i]||addPatch(),s=sample[i];if(!s){p.anchor.style.display='none';continue}
    p.anchor.dataset.kind=s.kind;p.anchor.dataset.tile=String(s.tile);if(s.to!==undefined)p.anchor.dataset.to=String(s.to);else delete p.anchor.dataset.to;
    Object.assign(p.anchor.style,{display:'block',left:s.x+'px',top:s.y+'px',transform:'rotate('+s.angle+'deg)'});
    const h=s.size*(s.kind==='river'?.36:.41);Object.assign(p.svg.style,{width:s.size+'px',height:h+'px',left:-s.size/2+'px',top:-h/2+'px'});
    if(p.kind!==s.kind){p.kind=s.kind;p.svg.innerHTML=(s.kind==='river'?RIVER:SEA).replaceAll('WAVE','atlas-water-wave-'+i)}
    if(typeof p.motion.animate==='function'){const a=p.motion.animate(waterFlowFrames(s),{duration:s.cycle,delay:-s.phase,iterations:Infinity,easing:'linear'});a.id='map-water-'+s.kind+'-'+i;animations.push(a)}
   }
  }
  if(!shown){shown=true;layer.style.visibility='inherit';for(const a of animations)a.play()}
 }
 return {show,hide}
}
