import {makeMesh,deform,VERT,FRAG} from './body-rig.js?v=duality4';
import {readProfile,saveProfile,chooseIdentity,identityIndex,people,identities} from './character-profile.js?v=duality4';
import {sampleMotion} from './motion-score.js';
const profile=readProfile();
const $=id=>document.getElementById(id),canvas=$('body'),audio=$('music'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let cpuCache=null,cpuKey="",cpuLast=0,cpuBuffers=[];
let mix=profile.identity,pair=profile.pair.slice(),top=profile.top,bottom=profile.bottom,bend=0,reach=0,sway=0,playing=false,ready=false,raf=0,draws=0,gl=null,p=null,locations={},textures=[],fallback=null,images=[];
let mesh=makeMesh(64,128,pair.map(identityIndex)),cpuMesh=makeMesh(22,44,pair.map(identityIndex)),vb=null;const names=['flight','street','copper','nocturne','base'],avatars=identities,assets=avatars.flatMap(a=>names.map(n=>'body-'+a+'-'+n+'.webp'));let allImages=[];const galaAligned=()=>pair.join('|')==='android|cyborg';
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function setup(){
 gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:false});
 if(!gl){fallback=canvas.getContext('2d',{alpha:false});return}
 p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,VERT));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
 vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,2,gl.FLOAT,false,24,i*8)}
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
 for(const k of ['identity','bend','reach','sway','topOutfit','bottomOutfit','alignedGala'])locations[k]=gl.getUniformLocation(p,k);
 for(const [i,k] of ['vFlight','vStreet','vCopper','vNocturne','vBase','lFlight','lStreet','lCopper','lNocturne','lBase'].entries()){
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,images[i]);gl.uniform1i(gl.getUniformLocation(p,k),i);textures.push(t)
 }
}
function clothing(){
 const key=top+':'+bottom;if(cpuKey===key&&cpuCache)return cpuCache;
 cpuKey=key;
 cpuCache=[0,1].map(a=>{
  if(top===bottom)return images[a*5+top];
  const c=document.createElement('canvas');c.width=887;c.height=1774;
  const d=c.getContext('2d'),base=images[a*5],up=images[a*5+top],lo=images[a*5+bottom];
  d.drawImage(lo,0,0);
  // Sleeves extend beyond the waist. Polygon overlaps the intentional garment seam.
  d.save();d.beginPath();d.moveTo(0,0);d.lineTo(887,0);d.lineTo(887,842);d.lineTo(633,842);d.lineTo(571,647);d.lineTo(313,647);d.lineTo(251,842);d.lineTo(0,842);d.closePath();d.clip();d.drawImage(up,0,0);d.restore();
  d.drawImage(base,0,0,887,305,0,0,887,305);
  return c
 });return cpuCache
}
function triangle(ctx,img,src,dst,scale){
 const [a,b,c]=src,[A,B,C]=dst.map(p=>[p[0]*scale,p[1]*scale]);
 const x1=b[0]-a[0],y1=b[1]-a[1],x2=c[0]-a[0],y2=c[1]-a[1],det=x1*y2-x2*y1;
 if(Math.abs(det)<1e-7)return;
 const u=B[0]-A[0],v=B[1]-A[1],w=C[0]-A[0],z=C[1]-A[1];
 const m=(u*y2-w*y1)/det,n=(v*y2-z*y1)/det,o=(w*x1-u*x2)/det,q=(z*x1-v*x2)/det,tx=A[0]-m*a[0]-o*a[1],ty=A[1]-n*a[0]-q*a[1];
 ctx.save();ctx.beginPath();const cx=(A[0]+B[0]+C[0])/3,cy=(A[1]+B[1]+C[1])/3;
 for(const [i,p] of [A,B,C].entries()){const dx=p[0]-cx,dy=p[1]-cy,l=Math.hypot(dx,dy)||1;ctx[i?'lineTo':'moveTo'](p[0]+dx/l*.55,p[1]+dy/l*.55)}
 ctx.closePath();ctx.clip();ctx.setTransform(m,n,o,q,tx,ty);ctx.drawImage(img,0,0);ctx.restore()
}
function cpuRender(){
 const ctx=fallback,w=canvas.width,h=canvas.height,scale=w/887,tex=clothing();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#050507';ctx.fillRect(0,0,w,h);
 if((mix===0||mix===1)&&bend===0&&reach===0&&sway===0){ctx.drawImage(tex[mix],0,0,w,h);return}
 const src=[[],[]],dst=[],v=cpuMesh.vertices;
 for(let i=0;i<v.length;i+=6){const a=[v[i],v[i+1]],b=[v[i+2],v[i+3]],r=[v[i+4],v[i+5]];if(top===3&&galaAligned()){const x=Math.max(0,Math.min(1,(r[1]-300)/150)),t=.84*x*x*(3-2*x);b[0]+=(a[0]-b[0])*t;b[1]+=(a[1]-b[1])*t}src[0].push(a);src[1].push(b);dst.push(deform(a,b,r,mix,bend,reach,sway))}
 // Identity layers are first drawn opaque into separate buffers. Compositing
 // whole buffers avoids over-opacity at overlapping antialiased triangle edges.
 const renderLayer=(id,alpha)=>{
  if(alpha<=0)return;
  const buf=cpuBuffers[id]||(cpuBuffers[id]=document.createElement('canvas'));if(buf.width!==w||buf.height!==h){buf.width=w;buf.height=h;}const d=buf.getContext('2d',{alpha:false});d.fillStyle='#050507';d.fillRect(0,0,w,h);
  const inds=cpuMesh.indices;
  for(let i=0;i<inds.length;i+=3){const ids=[inds[i],inds[i+1],inds[i+2]];triangle(d,tex[id],ids.map(j=>src[id][j]),ids.map(j=>dst[j]),scale)}
  ctx.globalAlpha=alpha;ctx.drawImage(buf,0,0);ctx.globalAlpha=1
 };if(mix<1)renderLayer(0,1);if(mix>0)renderLayer(1,mix)
}
function render(){
 if(!ready)return;draws++;
 if(gl){
  gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.02,.02,.027,1);gl.clear(gl.COLOR_BUFFER_BIT);
  for(const [k,v] of Object.entries({identity:mix,bend,reach,sway}))gl.uniform1f(locations[k],v);
  gl.uniform1i(locations.topOutfit,top);gl.uniform1i(locations.bottomOutfit,bottom);gl.uniform1i(locations.alignedGala,Number(galaAligned()));gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0)
 }else{cpuRender()
 }
}
function resize(){
 const r=$('viewport').getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,playing&&!gl?2:3);
 const w=Math.min(r.width,r.height/2),pixels=Math.round(w*dpr);if(pixels<1)return;
 canvas.width=pixels;canvas.height=pixels*2;canvas.style.width=w+'px';canvas.style.height=w*2+'px';$('quality').textContent=canvas.width+' × '+canvas.height;render()
}
function updatePair(){
 images=pair.flatMap(id=>allImages.slice(identityIndex(id)*5,identityIndex(id)*5+5));
 mesh=makeMesh(64,128,pair.map(identityIndex));cpuMesh=makeMesh(22,44,pair.map(identityIndex));cpuCache=null;cpuKey='';
 if(gl&&vb){gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);
 for(let i=0;i<textures.length;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,images[i])}}
}
function setMix(v){mix=Math.max(0,Math.min(1,v));saveProfile({identity:mix,pair});$('blend').value=Math.round(mix*100);
 $('blend-left').textContent=people[pair[0]];$('blend-right').textContent=people[pair[1]];
 const one=mix===0?pair[0]:mix===1?pair[1]:null;
 $('identity-label').textContent=one?people[one].toUpperCase()+(one==='vale'?' / ANDROID':one==='android'?' / ANDROID':' / CYBORG'):people[pair[0]].toUpperCase()+' '+Math.round((1-mix)*100)+'% · '+people[pair[1]].toUpperCase()+' '+Math.round(mix*100)+'%';
 for(const b of document.querySelectorAll('[data-character]'))b.setAttribute('aria-pressed',String(b.dataset.character===one));render()
}
function stop(){const was=playing;playing=false;audio.pause();if(raf)cancelAnimationFrame(raf);raf=0;$('dance').textContent='Perform';sway=0;if(was){document.body.dataset.light=lights[lightIndex];resize()}else render()}
function loop(){if(!playing)return;const beat=audio.currentTime*86/60,q=sampleMotion(beat);bend=q.bend;reach=q.reach;sway=q.sway;
 $('bend').value=Math.round(bend*100);const light=lights[q.light];if(document.body.dataset.light!==light)document.body.dataset.light=light;
 if(gl||performance.now()-cpuLast>65){cpuLast=performance.now();render()}raf=requestAnimationFrame(loop)
}
const lights=['moon','ember','noir'];let lightIndex=profile.lighting;function updateLight(){document.body.dataset.light=lights[lightIndex];$('lighting').textContent=['Moonlight','Ember','Noir'][lightIndex];saveProfile({lighting:lightIndex})}updateLight();$('lighting').onclick=()=>{lightIndex=(lightIndex+1)%lights.length;updateLight()};
$('blend').oninput=e=>{if(ready)setMix(+e.target.value/100)};for(const b of document.querySelectorAll('[data-character]'))b.onclick=()=>{if(!ready)return;stop();const next=chooseIdentity(pair,mix,b.dataset.character),changed=next.pair.join('|')!==pair.join('|');pair=next.pair;if(changed)updatePair();setMix(next.identity)};
function outfit(key,n){
 if(n>=3||top>=3||bottom>=3){top=n;bottom=n}else if(key==='top')top=n;else bottom=n;
 saveProfile({top,bottom});for(const [id,v] of [['top',top],['bottom',bottom]])for(const x of $(id).querySelectorAll('button'))x.setAttribute('aria-pressed',String(+x.dataset.outfit===v));
 $('readout').textContent=top===3?'NOCTURNE · MATCHED GALA SET':top===4?'BASE · FITTING REFERENCE':'EXPERIMENT 01 · CHARACTER SYNTHESIS';render()
}
for(const key of ['top','bottom'])for(const b of $(key).querySelectorAll('button'))b.onclick=()=>outfit(key,+b.dataset.outfit);
$('bend').oninput=e=>{stop();bend=+e.target.value/100;render()};$('reach').onclick=()=>{stop();reach=reach?0:1;$('reach').setAttribute('aria-pressed',String(!!reach));render()};
$('reset').onclick=()=>{stop();bend=reach=sway=0;$('bend').value=0;$('reach').setAttribute('aria-pressed','false');render()};
$('dance').onclick=async()=>{if(playing){stop();return}if(!ready)return;try{await audio.play();playing=true;resize();$('dance').textContent='Pause';if(!reduce.matches)loop()}catch(e){$('readout').textContent='Tap again to start audio'}};
audio.onended=stop;document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();$('readout').textContent='GPU lost · reload to restore rig'});canvas.addEventListener('webglcontextrestored',()=>{location.reload()});
let drag=null;canvas.addEventListener('pointerdown',e=>{stop();drag={x:e.clientX,y:e.clientY,bend};canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!drag)return;bend=Math.max(-1,Math.min(1,drag.bend+(e.clientX-drag.x)/80));reach=Math.max(0,Math.min(1,Math.abs(e.clientY-drag.y)/100));$('bend').value=Math.round(bend*100);render()});for(const event of ['pointerup','pointercancel'])canvas.addEventListener(event,()=>{drag=null});
new ResizeObserver(resize).observe($('stage'));
async function init(){try{
 allImages=await Promise.all(assets.map(async src=>{const i=new Image();i.src=src;await i.decode();if(i.naturalWidth!==887||i.naturalHeight!==1774)throw Error('Unregistered body image');return i}));
 updatePair();setup();ready=true;$('loading').hidden=true;setMix(mix);for(const [id,v] of [['top',top],['bottom',bottom]])for(const x of $(id).querySelectorAll('button'))x.setAttribute('aria-pressed',String(+x.dataset.outfit===v));$('readout').textContent=top===3?'NOCTURNE · MATCHED GALA SET':top===4?'BASE · FITTING REFERENCE':'EXPERIMENT 01 · CHARACTER SYNTHESIS';resize()
 }catch(e){$('loading').textContent='Could not open the body rig. Reload to retry.';console.error(e)}}
window.bodyQA=()=>({ready,gpu:!!gl,dimensions:[canvas.width,canvas.height],assets:allImages.map(i=>[i.naturalWidth,i.naturalHeight]),pair:pair.slice(),blend:mix,top,bottom,bend,reach,draws,playing,meshVertices:(gl?mesh:cpuMesh).vertices.length/6,triangles:(gl?mesh:cpuMesh).indices.length/3});
init();
