// Presentation of actual revealed gate ruins. A separate compositor layer
// breathes over the terrain; the main canvas never needs another frame.
import {dimensionFor,canRestoreGate,expeditionCooldown,travelerStatus} from './game-model.js?v=99-harvest';
const SQ=Math.sqrt(3),TILT=.80;
export const GATE_MIN_RADIUS=23,MAX_LIT_GATES=12;
const palettes=Object.freeze({dormant:'245,194,106',awakened:'87,242,225',waiting:'110,158,143',visited:'177,149,103',restoration:'237,184,125',restored:'194,157,251'});
export function gatePlaceState(s,tile){
 if((s.restoredGates||[]).includes(tile))return 'restored';
 if(!(s.attunedGates||[]).includes(tile))return 'dormant';
 if(canRestoreGate(s,tile))return 'restoration';
 const world=dimensionFor(s,tile);
 if(world&&(s.expeditions||[]).some(e=>e.world===world.id))return 'visited';
 // A revealed unvisited portal is not lit as ready when the real shared
 // expedition cooldown or relic stock forbids entry. No route calculation.
 if(expeditionCooldown(s)>0||!s.units?.some(u=>u.type==='traveler')||s.victory||travelerStatus(s).charge<1)return 'waiting';
 return 'awakened'
}
export function gatePlaceArt(terrain,status){
 if(status==='visited')return 'ruin-chronolith-v188.webp';
 if(terrain==='desert')return 'gate-sandstone-v188.webp';
 if(terrain==='forest')return 'gate-forest-v188.webp';
 return 'ancient-gate-map-v182.webp';
}
const GEOMETRY=Object.freeze({
 'ancient-gate-map-v182.webp':[256,188,132,80,48,58],
 // Alpha bounds and aperture centres measured from the original cutouts.
 'gate-sandstone-v188.webp':[320,314,161,164,55,63],
 'gate-forest-v188.webp':[320,314,160,141,52,61],
 'ruin-chronolith-v188.webp':[320,314,160,196,42,34]
});
export function gatePlaceGeometry(x,y,r,art='ancient-gate-map-v182.webp',status='awakened'){
 const [pixels,base,apertureX,apertureY,halfW,halfH]=GEOMETRY[art]||GEOMETRY['ancient-gate-map-v182.webp'];
 const size=r*(status==='dormant'?1.08:status==='visited'?1.0:1.70),scale=size/pixels,left=x-apertureX*scale,top=y+r*.34-base*scale;
 return {x,y,r,size,left,top,cx:left+apertureX*scale,cy:top+apertureY*scale,rx:halfW*scale,ry:halfH*scale};
}
export function revealedGatePlaces({visible,seen,map,state,pos,r,w,h,adjacent}){
 const out=[];
 for(const tile of visible){
  if(!seen.has(tile)||!map[tile]?.site)continue;
  const [x,y]=pos(tile);if(x+r*1.7<0||x-r*1.7>w||y+r*1.7<0||y-r*1.7>h)continue;
  const status=gatePlaceState(state,tile),art=gatePlaceArt(map[tile].terrain,status),clip=[tile,...adjacent(tile).filter(k=>seen.has(k))].map(pos);
  out.push({...gatePlaceGeometry(x,y,r,art,status),tile,status,art,clip})
 }
 return out;
}
function hex(ctx,x,y,r){
 for(let i=0;i<6;i++){const a=(i*60-90)*Math.PI/180,px=x+r*Math.cos(a),py=y+r*TILT*Math.sin(a);if(!i)ctx.moveTo(px,py);else ctx.lineTo(px,py)}
 ctx.closePath()
}
function region(ctx,p){ctx.beginPath();for(const [x,y] of p.clip)hex(ctx,x,y,p.r+.1);ctx.clip()}
export function paintGateGround(ctx,p,{ambient=false}={}){
 if(p.r<GATE_MIN_RADIUS)return;
 const {x,y,r,status}=p,color=palettes[status],quiet=status==='dormant'||status==='visited',muted=quiet||status==='waiting';
 ctx.save();region(ctx,p);
 const gx=x,gy=y+r*.25,rad=r*(quiet?.72:1.45);
 const grad=ctx.createRadialGradient(gx,gy,0,gx,gy,rad);
 grad.addColorStop(0,'rgba('+color+','+(muted?.08:ambient?.16:.22)+')');
 grad.addColorStop(.48,'rgba('+color+','+(muted?.035:ambient?.09:.09)+')');
 grad.addColorStop(1,'rgba('+color+',0)');
 ctx.fillStyle=grad;ctx.fillRect(gx-rad,gy-rad,rad*2,rad*2);
 if(!muted){
  ctx.lineWidth=Math.max(1,r*.025);ctx.strokeStyle='rgba('+color+','+(ambient?.35:.46)+')';
  ctx.beginPath();ctx.ellipse(gx,gy,r*.76,r*.43,0,0,Math.PI*2);ctx.stroke();
  // An incomplete outer arc hints at the plaza, not a second selectable tile.
  ctx.strokeStyle='rgba('+color+',.22)';ctx.beginPath();ctx.ellipse(gx,gy,r*1.21,r*.67,0,.1,Math.PI*.88);ctx.stroke();
 }
 ctx.restore();
}
export function paintGateAperture(ctx,p,{ambient=false}={}){
 if(p.r<GATE_MIN_RADIUS||p.status==='visited')return;
 const {cx,cy,rx,ry,status,r}=p,color=palettes[status],warm=status==='dormant'||status==='waiting';
 ctx.save();region(ctx,p);
 // Portal surface inside the measured oval. A dormant doorway still
 // shows through to the terrain; an awakened one has its own luminous veil.
 ctx.save();ctx.translate(cx,cy);ctx.scale(rx,ry);
 const grad=ctx.createRadialGradient(0,0,0,0,0,1);
 grad.addColorStop(0,'rgba('+color+','+(warm?.09:ambient?.34:.72)+')');
 grad.addColorStop(.58,'rgba('+color+','+(warm?.03:ambient?.22:.44)+')');
 grad.addColorStop(.88,'rgba('+color+','+(warm?.12:ambient?.36:.60)+')');
 grad.addColorStop(1,'rgba('+color+','+(warm?.28:ambient?.50:.83)+')');
 ctx.fillStyle=grad;ctx.beginPath();ctx.ellipse(0,0,1,1,0,0,Math.PI*2);ctx.fill();ctx.restore();
 ctx.lineWidth=Math.max(1.15,r*.029);ctx.strokeStyle='rgba('+color+','+(warm?.58:ambient?.68:.86)+')';
 ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,.3,Math.PI*1.86);ctx.stroke();
 // A few original compass engravings, not labels or extra hit targets.
 for(let i=0;i<4;i++){const a=i*Math.PI/2,px=cx+Math.cos(a)*rx,py=cy+Math.sin(a)*ry,z=Math.max(1.2,r*.045);ctx.fillStyle='rgba('+color+',.85)';ctx.beginPath();ctx.moveTo(px,py-z);ctx.lineTo(px+z,py);ctx.lineTo(px,py+z);ctx.lineTo(px-z,py);ctx.closePath();ctx.fill()}
 ctx.restore();
}
export function gateApertureHit(p,x,y){return !!p&&((x-p.cx)/p.rx)**2+((y-p.cy)/p.ry)**2<=1}
export function gateLightSample(places,obstacles,r,w,h){
 if(r<GATE_MIN_RADIUS)return null;
 const nodes=places.filter(p=>p.status!=='visited'&&p.status!=='dormant'&&p.status!=='waiting'&&p.x+r*.9>=0&&p.x-r*.9<=w&&p.y+r*.9>=0&&p.y-r*.9<=h).sort((a,b)=>Math.hypot(a.x-w/2,a.y-h/2)-Math.hypot(b.x-w/2,b.y-h/2)||a.tile-b.tile).slice(0,MAX_LIT_GATES);
 if(!nodes.length)return null;
 const clear=obstacles.filter(o=>nodes.some(p=>o.x+o.w>p.x-r*1.7&&o.x<p.x+r*1.7&&o.y+o.h>p.y-r*1.7&&o.y<p.y+r*1.7));
 return {nodes,clear}
}
export function createGateLightLayer(canvas){
 let layer=null,ctx=null,animation=null,shown=false,lastKey='';
 function hide(){if(!shown)return;shown=false;layer.style.visibility='hidden';animation?.pause()}
 function show(sample,w,h,dpr){
  if(!sample||!canvas.insertAdjacentElement){hide();return}
  if(!layer){
   layer=document.createElement('canvas');ctx=layer.getContext('2d');if(!ctx){layer=null;return}
   layer.className='map-gate-light';layer.setAttribute('aria-hidden','true');layer.tabIndex=-1;
   Object.assign(layer.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',visibility:'hidden',opacity:'.58'});
   canvas.insertAdjacentElement('afterend',layer);
   if(typeof layer.animate==='function')animation=layer.animate([{opacity:.26},{opacity:.85},{opacity:.26}],{duration:3400,iterations:Infinity,easing:'ease-in-out'});
  }
  const scale=Math.min(1.5,dpr),pw=Math.max(1,Math.round(w*scale)),ph=Math.max(1,Math.round(h*scale));
  const key=JSON.stringify([w,h,scale,sample.nodes.map(p=>[p.tile,p.status,p.art,p.x,p.y,p.r,p.cx,p.cy,p.rx,p.ry,p.clip]),sample.clear.map(o=>[o.x,o.y,o.w,o.h])]);
  if(layer.width!==pw||layer.height!==ph){layer.width=pw;layer.height=ph;lastKey=''}
  if(key!==lastKey){
   ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
   for(const p of sample.nodes){paintGateGround(ctx,p,{ambient:true});paintGateAperture(ctx,p,{ambient:true})}
   // Mask actual occupied screen rectangles, including yield pips, city
   // labels, resource pins, HP, chrome. Nothing can be tinted over them.
   ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';
   for(const o of sample.clear)ctx.fillRect(o.x-2,o.y-2,o.w+4,o.h+4);
   ctx.restore();lastKey=key;
  }
  if(!shown){shown=true;layer.style.visibility='inherit';animation?.play()}
 }
 return {show,hide}
}
