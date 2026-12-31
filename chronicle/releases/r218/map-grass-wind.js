// A few natural grass silhouettes, attached to the ground by their common
// root line. No texture sliding, random frames, tile rules, or map repaint.
const hash=n=>{n=Math.imul((n|0)^0x68bc21eb,0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296};
export const grassBudget=(w,h)=>w>=720?7:w>=360&&h>=600?4:2;
const crosses=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export function grassPatches({visible,seen,map,pos,r,w,h,excluded=new Set(),obstacles=[],seed=0}){
 if(r<30)return [];
 const candidates=[];
 for(const k of visible){
  if(!seen.has(k)||excluded.has(k))continue;
  const t=map[k];if(t?.terrain!=='grass'||t.resource||t.site||t.riverTo!=null&&t.riverTo>=0)continue;
  const [cx,cy]=pos(k),rank=hash(seed+k*683),side=rank<.5?-1:1,wid=Math.min(32,r*.46),ht=wid*.36;
  for(const [dx,dy] of [[side*.32,.31],[-side*.32,.31],[side*.29,.04],[-side*.29,.04],[0,.36],[0,.04],[side*.31,-.19],[-side*.31,-.19],[0,-.23]]){
   const x=cx+r*dx,y=cy+r*dy,box={x:x-wid/2-3,y:y-ht-3,w:wid+6,h:ht+5};
   // The entire swept patch is safely inside this known hex, away from
   // borders. No neighbouring terrain need be read, even at the fog edge.
   if(box.x<0||box.y<0||box.x+box.w>w||box.y+box.h>h||obstacles.some(o=>crosses(box,o)))continue;
   candidates.push({tile:k,x,y,w:wid,h:ht,box,rank,variant:Math.floor(hash(seed+k*793)*3),cycle:3900+Math.round(hash(seed+k*271)*2200),phase:Math.round(rank*2100)});break
  }
 }
 return candidates.sort((a,b)=>a.rank-b.rank||a.tile-b.tile).slice(0,grassBudget(w,h));
}
// Three asymmetrical groups of tapered blades, not icon shapes. Base
// coordinates share y=14; skew changes upper blades while roots stay put.
const blades=[
 'M5 14Q2 8 1 6Q5 7 7 14Z M7 14Q5 4 7 2Q9 6 9 14Z M9 14Q12 5 16 3Q13 9 11 14Z M18 14Q14 8 13 7Q18 8 20 14Z M20 14Q19 6 21 4Q23 8 22 14Z M24 14Q25 7 29 5Q28 10 26 14Z',
 'M3 14Q0 10 0 7Q5 8 6 14Z M6 14Q6 5 9 3Q8 9 9 14Z M9 14Q12 7 14 6Q13 11 11 14Z M15 14Q11 6 13 3Q17 7 17 14Z M18 14Q20 5 25 2Q21 9 20 14Z M23 14Q25 8 30 6Q28 11 25 14Z',
 'M3 14Q1 9 1 8Q5 9 6 14Z M6 14Q4 5 5 4Q8 7 8 14Z M9 14Q10 4 13 2Q12 8 11 14Z M17 14Q15 9 12 7Q18 7 19 14Z M19 14Q18 5 20 3Q22 7 21 14Z M23 14Q26 6 29 4Q28 10 25 14Z'
];
const fine='M6 14Q6 7 4 5Q8 7 8 14Z M11 14Q14 9 16 8Q15 12 13 14Z M19 14Q20 8 22 6Q21 10 21 14Z M25 14Q27 11 30 9Q29 13 27 14Z';
export const grassMarkup=variant=>'<path d="'+blades[variant%3]+'" fill="#425b32" fill-opacity=".80"/><path d="'+fine+'" fill="#8a9660" fill-opacity=".65"/>';
export function grassFrames(p){
 const a=8+(p.tile%4);return [0,.68,-.32,1,-.42,0].map((n,i)=>({offset:[0,.22,.39,.60,.83,1][i],transform:'skewX('+(a*n).toFixed(2)+'deg)'}))
}
export function createGrassWindLayer(canvas,{reduced,app,dialog}={}){
 const doc=canvas?.ownerDocument;
 if(!doc?.createElementNS||!canvas.insertAdjacentElement||typeof doc.defaultView?.Element?.prototype?.animate!=='function')return {show(){},hide(){}};
 let layer=null,nodes=[],key='',shown=false;
 const blocked=()=>doc.hidden||reduced?.matches||app?.inert||app?.dataset?.screen&&app.dataset.screen!=='orders'||dialog?.open;
 function hide(){if(!layer)return;shown=false;layer.style.visibility='hidden';for(const q of nodes)q.animation.pause()}
 function show(sample){
  if(blocked()||!sample.length){hide();return}
  if(!layer){layer=doc.createElement('div');layer.className='map-grass-wind';layer.setAttribute('aria-hidden','true');Object.assign(layer.style,{position:'absolute',inset:'0',overflow:'hidden',pointerEvents:'none',visibility:'hidden'});canvas.insertAdjacentElement('afterend',layer)}
  const next=JSON.stringify(sample);
  if(next!==key){key=next;for(const q of nodes){q.animation.cancel();q.element.remove()}nodes=[];
   for(const p of sample){const el=doc.createElement('div'),svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');el.className='map-grass-patch';el.dataset.tile=String(p.tile);
    Object.assign(el.style,{position:'absolute',left:p.x-p.w/2+'px',top:p.y-p.h+'px',width:p.w+'px',height:p.h+'px',pointerEvents:'none',transformOrigin:'50% 100%',willChange:'transform'});
    svg.setAttribute('viewBox','0 0 30 14');svg.setAttribute('preserveAspectRatio','none');svg.innerHTML=grassMarkup(p.variant);Object.assign(svg.style,{display:'block',width:'100%',height:'100%'});
    el.append(svg);layer.append(el);
    const a=el.animate(grassFrames(p),{duration:p.cycle,delay:-p.phase,iterations:Infinity,easing:'ease-in-out'});a.id='map-grass-wind-'+p.tile;nodes.push({element:el,animation:a});
   }shown=false;
  }
  if(!shown){shown=true;layer.style.visibility='visible';for(const q of nodes)q.animation.play()}
 }
 doc.addEventListener?.('visibilitychange',()=>{if(blocked())hide()});
 reduced?.addEventListener?.('change',()=>{if(blocked())hide()});
 const Observer=doc.defaultView?.MutationObserver;
 if(Observer&&app)new Observer(()=>{if(blocked())hide()}).observe(app,{attributes:true,attributeFilter:['data-screen','inert']});
 if(Observer&&dialog)new Observer(()=>{if(blocked())hide()}).observe(dialog,{attributes:true,attributeFilter:['open']});
 return {show,hide}
}
