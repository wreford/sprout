// Presentation of actual revealed gate ruins. A separate compositor layer
// breathes over the terrain; the main canvas never needs another frame.
import {dimensionFor,canRestoreGate,expeditionCooldown,travelerStatus} from './game-model.js?v=99-harvest';
const SQ=Math.sqrt(3),TILT=.80;
export const GATE_MIN_RADIUS=23,MAX_LIT_GATES=12;
const palettes=Object.freeze({dormant:'245,194,106',awakened:'87,242,225',waiting:'110,158,143',visited:'177,149,103',restoration:'237,184,125',restored:'194,157,251'});
export function gatePlaceState(s,tile){
 if(s.cityless?.version===2&&(s.cityless.refuge===tile||s.cityless.targets.some(t=>t.tile===tile)))return s.cityless.recovered.some(t=>t.tile===tile)?'field-cleared':'field';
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
const fieldArt=(s,tile)=>'field-'+(s.cityless.refuge===tile?'refuge':s.cityless.targets.find(t=>t.tile===tile).id)+'-v219.webp';
const fieldStatus=status=>status==='field'||status==='field-cleared';
const GEOMETRY=Object.freeze({
 ...Object.fromEntries(['sun-seal','star-lens','hourglass','refuge'].map(id=>['field-'+id+'-v219.webp',[320,314,160,175,120,120]])),
 'ancient-gate-map-v182.webp':[256,188,132,80,48,58],
 // Alpha bounds and aperture centres measured from the original cutouts.
 'gate-sandstone-v188.webp':[320,314,161,164,55,63],
 'gate-forest-v188.webp':[320,314,160,141,52,61],
 'ruin-chronolith-v188.webp':[320,314,160,196,42,34]
});
export function gatePlaceGeometry(x,y,r,art='ancient-gate-map-v182.webp',status='awakened'){
 const [pixels,base,apertureX,apertureY,halfW,halfH]=GEOMETRY[art]||GEOMETRY['ancient-gate-map-v182.webp'];
 const size=r*(fieldStatus(status)?1.24:status==='dormant'?1.08:status==='visited'?1.0:1.70),scale=size/pixels,left=x-apertureX*scale,top=y+r*.34-base*scale;
 return {x,y,r,size,left,top,cx:left+apertureX*scale,cy:top+apertureY*scale,rx:halfW*scale,ry:halfH*scale};
}
export function revealedGatePlaces({visible,seen,map,state,pos,r,w,h,adjacent}){
 const out=[];
 for(const tile of visible){
  if(!seen.has(tile)||!map[tile]?.site)continue;
  const [x,y]=pos(tile);if(x+r*1.7<0||x-r*1.7>w||y+r*1.7<0||y-r*1.7>h)continue;
  const status=gatePlaceState(state,tile),art=fieldStatus(status)?fieldArt(state,tile):gatePlaceArt(map[tile].terrain,status),clip=[tile,...adjacent(tile).filter(k=>seen.has(k))].map(pos);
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
 if(p.r<GATE_MIN_RADIUS||fieldStatus(p.status))return;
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
 if(p.r<GATE_MIN_RADIUS||p.status==='visited'||fieldStatus(p.status))return;
 const {cx,cy,rx,ry,status,r}=p,color=palettes[status],warm=status==='dormant'||status==='waiting';
 ctx.save();region(ctx,p);
 // Portal surface inside the measured oval. A dormant doorway still
 // shows through to the terrain; an awakened one has its own luminous veil.
 ctx.save();ctx.translate(cx,cy);ctx.scale(rx,ry);
 // Once active, the opening is a window to elsewhere, not transparent
 // ground. Cover the selection/grid/terrain behind its centre without
 // altering the stone rim. Dormant and waiting gates still show through.
 if(!warm&&!ambient){ctx.fillStyle=status==='restored'?'#292640':status==='restoration'?'#46301c':'#092e3d';ctx.beginPath();ctx.ellipse(0,0,.995,.995,0,0,Math.PI*2);ctx.fill()}
 const grad=ctx.createRadialGradient(0,0,0,0,0,1);
 grad.addColorStop(0,'rgba('+color+','+(warm?.09:ambient?.34:.56)+')');
 grad.addColorStop(.58,'rgba('+color+','+(warm?.03:ambient?.22:.26)+')');
 grad.addColorStop(.88,'rgba('+color+','+(warm?.12:ambient?.36:.49)+')');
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
 const nodes=places.filter(p=>!fieldStatus(p.status)&&p.status!=='visited'&&p.status!=='dormant'&&p.status!=='waiting'&&p.x+r*.9>=0&&p.x-r*.9<=w&&p.y+r*.9>=0&&p.y-r*.9<=h).sort((a,b)=>Math.hypot(a.x-w/2,a.y-h/2)-Math.hypot(b.x-w/2,b.y-h/2)||a.tile-b.tile).slice(0,MAX_LIT_GATES);
 if(!nodes.length)return null;
 const clear=obstacles.filter(o=>nodes.some(p=>o.x+o.w>p.x-r*1.7&&o.x<p.x+r*1.7&&o.y+o.h>p.y-r*1.7&&o.y<p.y+r*1.7));
 return {nodes,clear}
}
function createLegacyGateLightLayer(canvas){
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

// Modern browsers animate only tiny, clipped portal faces. The old single
// raster pulse is retained solely as an unsupported-DOM fallback.
const SVG_NS='http://www.w3.org/2000/svg';
export const MAX_ANIMATED_GATE_APERTURES=6;
const portalColors={
 awakened:{deep:'#0b4158',light:'#72e9d9',bright:'#ecfff4'},
 restoration:{deep:'#694023',light:'#f1bb70',bright:'#fff4cd'},
 restored:{deep:'#37335b',light:'#bc9df6',bright:'#f8ebff'}
};
const portalIntersect=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const round=x=>Math.round(x*100)/100;
export function gateApertureMask(p,clear){
 const w=p.rx*2,h=p.ry*2,left=p.cx-p.rx,top=p.cy-p.ry,box={x:left-2,y:top-2,w:w+4,h:h+4};
 // A fixed alpha-only SVG mask. Each actual revealed projected hex forms
 // white alpha; black obstruction rectangles cut alpha *inside* the SVG,
 // not a luminance mask dependent on browser quirks.
 const path=p.clip.map(([cx,cy])=>Array.from({length:6},(_,i)=>{const a=(i*60-90)*Math.PI/180;return (i?'L':'M')+round(cx-left+(p.r+.1)*Math.cos(a))+' '+round(cy-top+(p.r+.1)*TILT*Math.sin(a))}).join('')+'Z').join('');
 const cuts=clear.filter(o=>portalIntersect(box,o)).map(o=>'<rect x="'+round(o.x-left-2)+'" y="'+round(o.y-top-2)+'" width="'+round(o.w+4)+'" height="'+round(o.h+4)+'" fill="black"/>').join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+round(w)+'" height="'+round(h)+'" viewBox="0 0 '+round(w)+' '+round(h)+'"><defs><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="'+round(w)+'" height="'+round(h)+'"><ellipse cx="'+round(p.rx)+'" cy="'+round(p.ry)+'" rx="'+round(p.rx*.95)+'" ry="'+round(p.ry*.95)+'" fill="white"/>'+cuts+'</mask></defs><path d="'+path+'" fill="white" mask="url(#m)"/></svg>';
}
export function gateVeilFrames(){return [
 {transform:'translate3d(-5%,2%,0) rotate(-18deg) scale(1.06)',opacity:.65},
 {transform:'translate3d(3%,-4%,0) rotate(8deg) scale(1.12)',opacity:.95},
 {transform:'translate3d(6%,2%,0) rotate(22deg) scale(1.06)',opacity:.76},
 {transform:'translate3d(-5%,2%,0) rotate(-18deg) scale(1.06)',opacity:.65}
]}
export function gateMoteFrames(){return [
 {offset:0,transform:'translate3d(-3%,18%,0)',opacity:0},
 {offset:.19,transform:'translate3d(-1%,11%,0)',opacity:.92},
 {offset:.56,transform:'translate3d(2%,-4%,0)',opacity:.85},
 {offset:.88,transform:'translate3d(5%,-17%,0)',opacity:.35},
 {offset:1,transform:'translate3d(6%,-21%,0)',opacity:0}
]}
function veilMarkup(c,id){
 // A glassy, soft nebula instead of hard animated bands: every mist
 // lobe fades to clear at all edges. The tiny original SVG is rasterized
 // once per state palette, then translated/rotated as a compositor layer.
 return '<defs><radialGradient id="'+id+'d"><stop offset="0" stop-color="'+c.deep+'" stop-opacity=".84"/><stop offset=".42" stop-color="'+c.deep+'" stop-opacity=".54"/><stop offset=".82" stop-color="'+c.light+'" stop-opacity=".12"/><stop offset="1" stop-color="'+c.light+'" stop-opacity="0"/></radialGradient><radialGradient id="'+id+'f"><stop offset="0" stop-color="'+c.bright+'" stop-opacity=".62"/><stop offset=".34" stop-color="'+c.light+'" stop-opacity=".40"/><stop offset=".70" stop-color="'+c.light+'" stop-opacity=".15"/><stop offset="1" stop-color="'+c.light+'" stop-opacity="0"/></radialGradient><linearGradient id="'+id+'a"><stop offset="0" stop-color="'+c.bright+'" stop-opacity="0"/><stop offset=".42" stop-color="'+c.bright+'" stop-opacity=".50"/><stop offset=".67" stop-color="'+c.light+'" stop-opacity=".30"/><stop offset="1" stop-color="'+c.light+'" stop-opacity="0"/></linearGradient></defs><circle cx="50" cy="50" r="49" fill="url(#'+id+'d)"/><ellipse cx="31" cy="35" rx="36" ry="12" transform="rotate(27 31 35)" fill="url(#'+id+'f)"/><ellipse cx="60" cy="42" rx="34" ry="10" transform="rotate(-31 60 42)" fill="url(#'+id+'f)" opacity=".80"/><ellipse cx="62" cy="69" rx="41" ry="12" transform="rotate(18 62 69)" fill="url(#'+id+'f)" opacity=".68"/><ellipse cx="34" cy="64" rx="25" ry="8" transform="rotate(53 34 64)" fill="url(#'+id+'f)" opacity=".44"/><path d="M12 32Q32 23 48 40T88 45M16 69Q34 56 54 66T90 68" fill="none" stroke="url(#'+id+'a)" stroke-width=".85" stroke-linecap="round"/>';
}
function moteMarkup(c,id,tile){
 const points=[[19,29,1.6],[35,16,1.1],[61,20,1.8],[76,35,1.35],[27,51,1.4],[54,40,1.15],[72,60,1.6],[44,77,1.1],[30,83,.9],[64,85,1.4]];
 const shift=(tile%5-2)*2;
 return '<defs><radialGradient id="'+id+'m"><stop offset="0" stop-color="'+c.bright+'"/><stop offset=".35" stop-color="'+c.light+'" stop-opacity=".80"/><stop offset="1" stop-color="'+c.light+'" stop-opacity="0"/></radialGradient></defs>'+points.map(([x,y,r],i)=>'<circle cx="'+(x+shift)+'" cy="'+y+'" r="'+(r*(i%3===0?2.3:1.7))+'" fill="url(#'+id+'m)" opacity="'+(i%3===0?.92:.70)+'"/>').join('');
}
function createLocalGateLightLayer(canvas,doc){
 let layer=null,nodes=[],animations=[],lastKey='',shown=false;
 function hide(){if(!shown)return;shown=false;layer.style.visibility='hidden';for(const a of animations)a.pause()}
 function make(){
  layer=doc.createElement('div');layer.className='map-gate-light map-gate-apertures';layer.setAttribute('aria-hidden','true');
  Object.assign(layer.style,{position:'absolute',inset:'0',visibility:'hidden',pointerEvents:'none',overflow:'hidden'});canvas.insertAdjacentElement('afterend',layer)
 }
 function add(){
  const face=doc.createElement('div'),veil=doc.createElementNS(SVG_NS,'svg'),motes=doc.createElementNS(SVG_NS,'svg');face.className='map-gate-face';veil.classList.add('map-gate-veil');motes.classList.add('map-gate-motes');
  Object.assign(face.style,{position:'absolute',pointerEvents:'none',overflow:'hidden',borderRadius:'50%',maskRepeat:'no-repeat',maskSize:'100% 100%',webkitMaskRepeat:'no-repeat',webkitMaskSize:'100% 100%'});
  for(const svg of [veil,motes]){svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');Object.assign(svg.style,{position:'absolute',display:'block',pointerEvents:'none',opacity:'0'})}
  Object.assign(veil.style,{left:'-20%',top:'-20%',width:'140%',height:'140%'});Object.assign(motes.style,{left:'0',top:'0',width:'100%',height:'100%'});
  face.append(veil,motes);layer.append(face);const n={face,veil,motes};nodes.push(n);return n
 }
 function show(sample,w,h){
  if(!sample||doc.hidden){hide();return}
  const eligible=sample.nodes.filter(p=>portalColors[p.status]).slice(0,w>=720?MAX_ANIMATED_GATE_APERTURES:3);
  if(!eligible.length){hide();return}
  if(!layer)make();
  const key=JSON.stringify([eligible.map(p=>[p.tile,p.status,p.art,p.cx,p.cy,p.rx,p.ry,p.r,p.clip]),sample.clear.map(o=>[o.x,o.y,o.w,o.h])]);
  if(lastKey!==key){
   lastKey=key;for(const a of animations)a.cancel();animations=[];
   for(let i=0;i<Math.max(eligible.length,nodes.length);i++){
    const n=nodes[i]||add(),p=eligible[i];if(!p){n.face.style.display='none';continue}
    const {face,veil,motes}=n,color=portalColors[p.status],id='atlas-gate-'+i+'-',mask='url("data:image/svg+xml,'+encodeURIComponent(gateApertureMask(p,sample.clear))+'")';
    face.dataset.tile=String(p.tile);face.dataset.status=p.status;Object.assign(face.style,{display:'block',left:(p.cx-p.rx)+'px',top:(p.cy-p.ry)+'px',width:p.rx*2+'px',height:p.ry*2+'px',maskImage:mask,webkitMaskImage:mask});
    const artKey=p.status+':'+p.tile;if(n.artKey!==artKey){n.artKey=artKey;veil.innerHTML=veilMarkup(color,id);motes.innerHTML=moteMarkup(color,id,p.tile)}
    if(typeof veil.animate==='function'){const a=veil.animate(gateVeilFrames(),{duration:7600+(p.tile%5)*420,delay:-(p.tile%7)*700,iterations:Infinity,easing:'ease-in-out'});a.id='gate-veil-'+p.tile;animations.push(a)}
    if(typeof motes.animate==='function'){const a=motes.animate(gateMoteFrames(),{duration:4400+(p.tile%7)*320,delay:-(p.tile%5)*590,iterations:Infinity,easing:'linear'});a.id='gate-motes-'+p.tile;animations.push(a)}
   }
  }
  if(!shown){shown=true;layer.style.visibility='inherit';for(const a of animations)a.play()}
 }
 return {show,hide}
}
export function createGateLightLayer(canvas){
 const doc=canvas?.ownerDocument;
 return doc?.createElementNS&&canvas.insertAdjacentElement?createLocalGateLightLayer(canvas,doc):createLegacyGateLightLayer(canvas);
}
