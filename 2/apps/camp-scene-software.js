import {neutralHex} from '../host/model-palette.js';
import {campContext} from './model-context.js';
import {modelMarkers} from '../host/model-markers.js';
// Canvas 2D rendering of the same 3D coordinates when WebGL is unavailable.
// Overview uses one envelope per visible model part to keep drag responsive;
// picked assemblies below the limit render their actual individual solids.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function softwareLOD(rects,limit=700){
 if(rects.length<=limit)return rects;
 // Preserve floor/roof/base heights, material separation and thin facade
 // sides at overview. These are explicitly display envelopes of the same
 // source solids, not additional components or calculated quantities.
 const group=(keyOf)=>{
  const grouped=new Map();for(const r of rects){const key=keyOf(r),q=grouped.get(key);if(!q){grouped.set(key,{...r,source:r.id,box:[...r.box]});continue}for(let i=0;i<6;i++)q.box[i]=i%2?Math.max(q.box[i],r.box[i]):Math.min(q.box[i],r.box[i])}
  return [...grouped.values()];
 };
 const idState=r=>r.id+'|'+r.state;
 const level=r=>idState(r)+'|'+r.colour+'|'+r.box[4]+'|'+r.box[5];
 const side=r=>{const b=r.box,dx=b[1]-b[0],dy=b[3]-b[2];return dx<.4&&dy>dx?'x'+Math.round((b[0]+b[1])*2):dy<.4&&dx>dy?'y'+Math.round((b[2]+b[3])*2):''};
 const detailed=group(r=>level(r)+'|'+side(r));if(detailed.length<=limit)return detailed;
 const tiers=group(level);return tiers.length<=limit?tiers:group(idState);
}
const boundsOf=rows=>rows.length?[0,1,2,3,4,5].map(i=>(i%2?Math.max:Math.min)(...rows.map(r=>r.box[i]))):null;
const corners=b=>[[b[0],b[2],b[4]],[b[1],b[2],b[4]],[b[1],b[3],b[4]],[b[0],b[3],b[4]],[b[0],b[2],b[5]],[b[1],b[2],b[5]],[b[1],b[3],b[5]],[b[0],b[3],b[5]]];
const sides=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]];
const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
const shades=[.78,.58,.72,.92,1.15];
const cssColour=(hex,f)=>{const m=/^#([a-f\d]{6})$/i.exec(hex||'');if(!m)return '#91a6ac';const x=parseInt(m[1],16);return 'rgb('+[x>>16,(x>>8)&255,x&255].map(v=>clamp(Math.round(v*f),0,255)).join(',')+')'};
export function project3D(p,center,yaw,pitch,scale,width,height){const x=p[0]-center[0],y=p[1]-center[1],z=p[2]-center[2],c=Math.cos(yaw),s=Math.sin(yaw),depth=x*s+y*c;return [width/2+(x*c-y*s)*scale,height/2+(depth*Math.sin(pitch)-z*Math.cos(pitch))*scale,depth*Math.cos(pitch)+z*Math.sin(pitch)]}
const within=(p,poly)=>{let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit};
export function createSoftwareCampScene(host,onSelect=()=>{},onReport=()=>{},{pinRadius=4,pinHeight=16}={}){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('Canvas renderer unavailable');
 canvas.setAttribute('aria-label','Interactive 3D model, software renderer');canvas.tabIndex=0;canvas.style.cssText='width:100%;height:100%;display:block;touch-action:none';host.replaceChildren(canvas);const markers=modelMarkers(host,{onSelect:onReport});
 let data,rows=[],surface=null,surfaceFaces=[],surfaceTrees=[],surfaceKey='',boundary=null,pins=[],selected=null,center=[0,0,0],yaw=-.64,pitch=.66,scale=1,fitted=false,frame=0,alive=true,W=1,H=1,pickedFaces=[],key='',lastSize='';
 const buildSurface=(s,b)=>{const sig=b?.join(',')||'';if(s===surface&&sig===surfaceKey)return;surface=s;surfaceKey=sig;surfaceFaces=[];
  const context=s?.context||(!s?campContext(b):null);surfaceTrees=context?.trees||[];host.dataset.contextTrees=String(surfaceTrees.length);
  for(const [kind,m] of [['terrain',s?.terrain],['water',s?.water]]){if(!m?.indices)continue;const pos=m.positions,colors=m.colors;for(let i=0;i<m.indices.length;i+=3){const ids=m.indices.slice(i,i+3),ps=ids.map(j=>[pos[j*3],-pos[j*3+2],pos[j*3+1]]);
   let shade=1;
   if(kind==='terrain'){const [a,b,c]=ps,ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2],nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=Math.hypot(nx,ny,nz)||1;shade=clamp(.91+.22*(-nx*.52+ny*.15+nz*.84)/l,.68,1.13)}
   const colour=kind==='water'?'#668b9b':colors?'rgb('+[0,1,2].map(c=>Math.round(clamp(ids.reduce((sum,j)=>sum+colors[j*3+c],0)/3*255*shade,0,255))).join(',')+')':'#b1b4b2';surfaceFaces.push({ps,colour,kind})}}
 };
 const projected=p=>project3D(p,center,yaw,pitch,scale,W,H);
 function fit(box,keepAngle=true){if(!box)return;center=[(box[0]+box[1])/2,(box[2]+box[3])/2,(box[4]+box[5])/2];if(!keepAngle){yaw=-.64;pitch=.66}W=Math.max(1,host.clientWidth);H=Math.max(1,host.clientHeight);const projectedCorners=corners(box).map(p=>project3D(p,center,yaw,pitch,1,0,0));const dx=Math.max(1,...projectedCorners.map(p=>Math.abs(p[0])))*2,dy=Math.max(1,...projectedCorners.map(p=>Math.abs(p[1])))*2;scale=Math.min(W*.86/dx,H*.85/dy);fitted=true;render()}
 function zoom(f){scale=clamp(scale/f,.005,1200);render()}
 function draw(){frame=0;if(!alive||!host.clientWidth||!host.clientHeight)return;W=host.clientWidth;H=host.clientHeight;const ratio=Math.min(devicePixelRatio||1,1.5),size=[W,H,ratio].join(':');if(size!==lastSize){canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);lastSize=size}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#e7eae8';ctx.fillRect(0,0,W,H);const faces=[];
  const add=(ps,colour,state,r,layer=0,cull=false)=>{const top=ps.map(projected);if(cull&&top.reduce((a,p,i)=>a+p[0]*top[(i+1)%top.length][1]-p[1]*top[(i+1)%top.length][0],0)<=0)return;if(top.every(p=>p[0]<0)||top.every(p=>p[0]>W)||top.every(p=>p[1]<0)||top.every(p=>p[1]>H))return;faces.push({p:top,colour,state,r,z:top.reduce((n,p)=>n+p[2],0)/top.length,layer})};
  if(!surface&&boundary){const b=boundary,m=Math.max(b[1]-b[0],b[3]-b[2])*.15;add([[b[0]-m,b[2]-m,-.2],[b[1]+m,b[2]-m,-.2],[b[1]+m,b[3]+m,-.2],[b[0]-m,b[3]+m,-.2]],'#aeb9a8','solid',null,-2);add([[b[0]-8,b[2]-8,-.1],[b[1]+8,b[2]-8,-.1],[b[1]+8,b[3]+8,-.1],[b[0]-8,b[3]+8,-.1]],'#c2bbae','solid',null,-1)}
  for(const f of surfaceFaces)add(f.ps,f.colour,'solid',null,f.kind==='water'?1:0);
  // Peripheral illustrative vegetation uses camera-facing, layered
  // silhouettes in the CPU fallback instead of thousands of hidden faces.
  // Its projected anchor/height match the same GPU context mesh.
  for(const [x,y,z,h,r] of surfaceTrees){const vx=Math.cos(yaw),vy=-Math.sin(yaw),p=(offset,dz)=>[x+vx*offset,y+vy*offset,z+dz];
   add([p(-r*.075,0),p(r*.075,0),p(r*.05,h*.33),p(-r*.05,h*.33)],'#766957','solid',null,2);
   for(const [base,top,width,light,dark] of [[.18,.66,1,'#69846b','#546c56'],[.42,.9,.74,'#739076','#5e795f'],[.64,1,.47,'#81977d','#69856b']]){
    add([p(-r*width,h*base),p(0,h*base),p(0,h*top)],light,'solid',null,2);add([p(0,h*base),p(r*width,h*base),p(0,h*top)],dark,'solid',null,2)
   }
  }
  for(const r of rows){const ps=corners(r.box);for(let i=0;i<sides.length;i++)add(sides[i].map(j=>ps[j]),cssColour(r.state==='scheduled'?'#a88f62':neutralHex(r.colour),shades[i]),r.state,r,2,true)}
  faces.sort((a,b)=>a.layer<0||b.layer<0?a.layer-b.layer:a.z-b.z||a.layer-b.layer);pickedFaces=[];
  for(const f of faces){ctx.globalAlpha=f.state==='ghost'?.16:f.state==='scheduled'?.55:1;ctx.fillStyle=f.colour;ctx.beginPath();ctx.moveTo(f.p[0][0],f.p[0][1]);for(const p of f.p.slice(1))ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fill();if(!f.r&&f.layer>=0&&f.layer<2){ctx.strokeStyle=f.colour;ctx.lineWidth=.55;ctx.stroke()}if(f.r){pickedFaces.push(f);if(f.state!=='ghost'){ctx.strokeStyle='#293035dd';ctx.lineWidth=1;ctx.stroke()}}}
  ctx.globalAlpha=1;if(selected){const p=corners(selected).map(projected);ctx.strokeStyle='#f5c553';ctx.lineWidth=2;ctx.beginPath();for(const [i,j] of edges){ctx.moveTo(p[i][0],p[i][1]);ctx.lineTo(p[j][0],p[j][1])}ctx.stroke()}
  markers.update(pins.filter(p=>p.point&&p.id).map(p=>{const q=projected([p.point[0],p.point[1],Number.isFinite(p.elevation)?p.elevation:pinHeight]);return {...p,x:q[0],y:q[1]}}),W,H);
  host.dataset.renderer='canvas3d';host.dataset.rendered='true';host.dataset.instances=String(rows.length);host.dataset.drawCalls=String(faces.length);host.dataset.pins=String(pins.filter(p=>p.point).length)
 }
 function render(){if(!frame&&alive)frame=requestAnimationFrame(draw)}
 function set({data:d,reportPins=[],boundary:b,surface:s,reset=false,buildKey,selectedBox,fitBox}){data=d;boundary=b||boundsOf(d.rects);pins=reportPins;selected=selectedBox||d.selectedBox||null;if(buildKey!==key||!rows.length){key=buildKey;rows=softwareLOD(d.rects);buildSurface(s,boundary)}if(reset||!fitted)fit(fitBox||boundary,false);render()}
 let pointers=new Map(),down=null,dragged=false,pinch=null;
 const dist=()=>{const a=[...pointers.values()];return a.length>1?Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]):null};
 canvas.onpointerdown=ev=>{canvas.setPointerCapture?.(ev.pointerId);pointers.set(ev.pointerId,[ev.clientX,ev.clientY]);if(pointers.size===1){down=[ev.clientX,ev.clientY];dragged=false}else{dragged=true;pinch=dist()}};
 canvas.onpointermove=ev=>{const prev=pointers.get(ev.pointerId);if(!prev)return;pointers.set(ev.pointerId,[ev.clientX,ev.clientY]);if(pointers.size>1){const n=dist();if(pinch&&n)zoom(pinch/n);pinch=n;return}if(down&&Math.hypot(ev.clientX-down[0],ev.clientY-down[1])>5)dragged=true;if(dragged){yaw+=(ev.clientX-prev[0])*.009;pitch=clamp(pitch+(ev.clientY-prev[1])*.007,.12,1.45);render()}};
 canvas.onpointerup=ev=>{const solo=pointers.size===1;pointers.delete(ev.pointerId);if(solo&&!dragged){const b=canvas.getBoundingClientRect(),p=[ev.clientX-b.left,ev.clientY-b.top];{const hit=[...pickedFaces].reverse().find(f=>f.state!=='ghost'&&within(p,f.p))||[...pickedFaces].reverse().find(f=>within(p,f.p));if(hit)onSelect(hit.r.id,hit.r.source)}}if(!pointers.size){down=null;pinch=null}};
 canvas.onpointercancel=ev=>{pointers.delete(ev.pointerId);down=null;pinch=null};
 canvas.addEventListener('wheel',ev=>{ev.preventDefault();zoom(Math.exp(ev.deltaY*.001))},{passive:false});
 canvas.onkeydown=ev=>{if(ev.key==='+'||ev.key==='=')zoom(.8);else if(ev.key==='-')zoom(1.25);else if(ev.key==='Home')fit(boundary,false);else if(ev.key==='ArrowLeft')yaw-=.12;else if(ev.key==='ArrowRight')yaw+=.12;else if(ev.key==='ArrowUp')pitch=clamp(pitch+.1,.12,1.45);else if(ev.key==='ArrowDown')pitch=clamp(pitch-.1,.12,1.45);else return;ev.preventDefault();render()};
 const resize=new ResizeObserver(render);resize.observe(host);
 function dispose(){alive=false;cancelAnimationFrame(frame);resize.disconnect();markers.dispose();canvas.remove()}
 return {set,fit,zoom,render,dispose,debug:()=>({position:[yaw,pitch,scale],target:center,renderer:'canvas3d'})}
}
