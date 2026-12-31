// Quiet, decorative shoals in already-charted, empty water. They do not imply
// fish resources or alter a tile. Plan once on an ordinary map draw; all
// movement is bounded transform/opacity animation, no map frame or timer.
const hash=n=>{n=Math.imul((n|0)^1234567,0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296};
const intersects=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export const MAX_SHOALS=3,MIN_SHOAL_RADIUS=32;
export function fishSchools({visible,seen,map,pos,r,w,h,excluded=new Set(),obstacles=[],seed=0}){
 if(r<MIN_SHOAL_RADIUS)return [];
 const schools=[];
 for(const k of visible){
  if(!seen.has(k)||excluded.has(k))continue;
  const t=map[k];if(t?.terrain!=='water'||t.site||t.resource)continue;
  const [x,y]=pos(k),size=Math.min(42,Math.max(28,r*.65)),travel=Math.min(r*.20,15);
  // Entire moving school stays well inside the central safe hex rectangle.
  const hx=size/2+travel+2,hy=size*.35+5;
  const box={x:x-hx,y:y-hy,w:2*hx,h:2*hy};
  if(box.x<0||box.y<0||box.x+box.w>w||box.y+box.h>h||obstacles.some(o=>intersects(box,o)))continue;
  const q=hash(k*613+seed),j=hash(k*1093+59);
  schools.push({tile:k,x,y,size,travel,direction:q>.5?1:-1,cycle:8300+Math.round(j*4900),phase:Math.round(q*3500),rank:j});
 }
 return schools.sort((a,b)=>a.rank-b.rank||a.tile-b.tile).slice(0,w>=720?MAX_SHOALS:2);
}
const position=(x,y,d)=>'translate3d('+x+'px,'+y+'px,0) scaleX('+d+')';
export function fishSchoolFrames(s){
 const d=s.direction,x=s.travel*d;
 return [
  {offset:0,opacity:0,transform:position(-x,0,d)},
  {offset:.12,opacity:.80,transform:position(-x*.75,-2,d)},
  {offset:.40,opacity:.93,transform:position(x,1,d)},
  {offset:.49,opacity:0,transform:position(x,3,d)},
  {offset:.52,opacity:0,transform:position(x,3,-d)},
  {offset:.63,opacity:.76,transform:position(x*.60,2,-d)},
  {offset:.86,opacity:.88,transform:position(-x,-1,-d)},
  {offset:.94,opacity:0,transform:position(-x,0,-d)},
  {offset:1,opacity:0,transform:position(-x,0,d)}
 ];
}
// Three tiny hand-drawn, differently sized fish, seen from above. Dark
// underwater bodies and a glint at the shoulder; no circles or icon badges.
const FISH='<path d="M3 0L-3 -2 -1 0 -3 2Z" fill="#244b54"/><path d="M0 0C3 -3.2 7 -3 9 0 7 3 3 3.2 0 0Z" fill="#0f2933"/><path d="M3 -.9Q5 -2 7 -.6" fill="none" stroke="#cee4dc" stroke-opacity=".91" stroke-width=".8" stroke-linecap="round"/>';
const SHAPES='<g transform="translate(18 4) scale(.95)">'+FISH+'</g><g transform="translate(2 12) scale(.86)">'+FISH+'</g><g transform="translate(16 18) scale(.72)">'+FISH+'</g><g transform="translate(31 13) scale(.61)">'+FISH+'</g>';
const SVG_NS='http://www.w3.org/2000/svg';
export function createFishLayer(canvas){
 const doc=canvas?.ownerDocument;
 if(!doc?.createElementNS||!canvas.insertAdjacentElement)return {show(){},hide(){}};
 let layer,shoals=[],anim=[],key='',shown=false;
 const hide=()=>{if(!shown)return;shown=false;layer.style.visibility='hidden';for(const a of anim)a.pause()};
 function show(sample){
  if(!sample.length||doc.hidden){hide();return}
  if(!layer){layer=doc.createElement('div');layer.className='map-fish';layer.setAttribute('aria-hidden','true');
   Object.assign(layer.style,{position:'absolute',inset:'0',pointerEvents:'none',visibility:'hidden',overflow:'hidden'});
   canvas.insertAdjacentElement('afterend',layer);
   for(let i=0;i<MAX_SHOALS;i++){
    const wrapper=doc.createElement('div'),svg=doc.createElementNS(SVG_NS,'svg');
    wrapper.className='map-shoal';svg.setAttribute('viewBox','-4 -2 45 24');svg.innerHTML=SHAPES;
    Object.assign(wrapper.style,{position:'absolute',pointerEvents:'none',display:'none'});
    Object.assign(svg.style,{position:'absolute',display:'block',pointerEvents:'none'});
    wrapper.append(svg);layer.append(wrapper);shoals.push({wrapper,svg});
   }
  }
  const next=JSON.stringify(sample);
  if(next!==key){key=next;for(const a of anim)a.cancel();anim=[];
   for(const [i,{wrapper,svg}] of shoals.entries()){
    const s=sample[i];if(!s){wrapper.style.display='none';continue}
    Object.assign(wrapper.style,{display:'block',left:s.x+'px',top:s.y+'px',opacity:'0'});
    Object.assign(svg.style,{width:s.size+'px',height:s.size*24/45+'px',left:-s.size/2+'px',top:-s.size*12/45+'px'});
    if(typeof wrapper.animate==='function'){const a=wrapper.animate(fishSchoolFrames(s),{duration:s.cycle,iterations:Infinity,delay:-s.phase,fill:'both',easing:'linear'});a.id='map-shoal-swim-'+i;anim.push(a)}
   }
  }
  if(!shown){shown=true;layer.style.visibility='inherit';for(const a of anim)a.play()}
 }
 return {show,hide};
}
