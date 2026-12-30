import test from 'node:test'
import assert from 'node:assert/strict'
import {shorelineWavelets,waterGlints,paintWaterGlints,createWaterLayer,MAX_GLINT_TILES,fogMistSample,createFogMistLayer,MIST_DRIFT} from './map-atmosphere.js'
import {mountMap} from './map-view.js'
import * as G from './game-model.js'

test('irregular coast wavelets stay inside flat hex and only use affirmative known shore edges',()=>{
 const r=72,edges=[true,false,false,true,false,false],waves=shorelineWavelets(100,edges,r)
 assert.equal(waves.length,6)
 assert.deepEqual(waves,shorelineWavelets(100,edges,r))
 assert.notDeepEqual(waves,shorelineWavelets(101,edges,r))
 assert.equal(shorelineWavelets(100,Array(6).fill(false),r).length,0)
 const ap=Math.sqrt(3)*r/2
 for(let k=0;k<6;k++){
  const one=shorelineWavelets(100,Array.from({length:6},(_,j)=>j===k),r)
  for(const [i,{p,q,s,alpha}] of one.entries())for(const [x,y] of [p,q,s]){
   for(let j=0;j<6;j++){const a=(60*j-60)*Math.PI/180;assert(x*Math.cos(a)+y*Math.sin(a)<ap)}
   const a=(60*k-60)*Math.PI/180,d=x*Math.cos(a)+y*Math.sin(a);
   if(i===1){assert(d<ap-r*.17&&d>ap-r*.27);assert(alpha<.4)}else{assert(d>ap-r*.15);assert(alpha>=.4)}
  }
 }
})

test('visible water sample is bounded, deterministic, and never reads hidden map terrain',()=>{
 const seen=new Set(Array.from({length:900},(_,i)=>i).filter(k=>k!==30))
 const map=new Proxy(Array.from({length:900},(_,i)=>({terrain:'water',resource:i===42?'fish':null,site:i===44})),{get(a,k){
  if(k==='30')throw Error('read hidden terrain');return a[k]
 }})
 const visible=Array.from({length:900},(_,i)=>i),pos=k=>[30+(k%30)*65,30+Math.floor(k/30)*65],r=30,w=2048,h=2048,
 excluded=new Set([40,41]),obstacles=[{x:pos(43)[0]-12,y:pos(43)[1]-12,w:24,h:24}];
 const sample=waterGlints({visible,seen,map,pos,r,w,h,excluded,obstacles})
 assert.equal(sample.length,MAX_GLINT_TILES)
 assert.deepEqual(sample,waterGlints({visible:[...visible].reverse(),seen,map,pos,r,w,h,excluded,obstacles}))
 assert(!sample.some(g=>[30,40,41,42,43,44].includes(g.tile)))
 const limited=waterGlints({visible:[30,40,41,42,43,44,45],seen,map,pos,r,w,h,excluded,obstacles})
 assert.deepEqual(limited.map(g=>g.tile),[45])
 assert.deepEqual(waterGlints({visible,seen,map,pos,r:22,w,h,excluded,obstacles}),[])
 assert.deepEqual(waterGlints({visible:[45],seen,map,pos:()=>[-1000,-1000],r,w,h,excluded,obstacles}),[])
})

const recordingContext=()=>new Proxy({strokeCount:0,stroke(){this.strokeCount++},clearRect(){},measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})
test('compositor layer reuses its single canvas and animation, with a capped backing store and no frame scheduling',()=>{
 const ctx=recordingContext(),events=[],layer={style:{},getContext:()=>ctx,setAttribute(k,v){events.push([k,v])},animate(keys,options){events.push(['animate',keys,options]);return {play:()=>events.push(['play']),pause:()=>events.push(['pause'])}}};
 const canvas={insertAdjacentElement:(where,node)=>{assert.equal(where,'afterend');assert.equal(node,layer);events.push(['insert'])}};
 const declaration=Object.getOwnPropertyDescriptor(globalThis,'document')
 try{
  Object.defineProperty(globalThis,'document',{value:{createElement:()=>layer},configurable:true,writable:true})
  const water=createWaterLayer(canvas),sample=[{tile:1,x:120,y:70,r:35,length:10,alpha:.2}]
  water.show(sample,390,844,3)
  assert.equal(ctx.strokeCount,3);assert.equal(layer.width,585);assert.equal(layer.height,1266)
  assert.equal(layer.style.pointerEvents,'none');assert.equal(layer.style.visibility,'inherit');assert.equal(layer.tabIndex,-1)
  assert(events.some(e=>e[0]==='aria-hidden'&&e[1]==='true'))
  water.show(sample,390,844,3);assert.equal(ctx.strokeCount,3)
  water.show([{...sample[0],x:121}],390,844,3);assert.equal(ctx.strokeCount,6)
  water.show(sample,390,844,3);assert.equal(ctx.strokeCount,9)
  assert.equal(events.filter(e=>e[0]==='animate').length,1);assert.equal(events.filter(e=>e[0]==='insert').length,1)
  water.hide();assert.equal(layer.style.visibility,'hidden');assert.equal(events.at(-1)[0],'pause')
  water.show(sample,390,844,3);assert.equal(events.at(-1)[0],'play');assert.equal(ctx.strokeCount,9)
  water.show(sample,391,844,3);assert.equal(ctx.strokeCount,12)
  water.show([],390,844,3);assert.equal(layer.style.visibility,'hidden')
 }finally{if(declaration)Object.defineProperty(globalThis,'document',declaration);else delete globalThis.document}
})

test('actual renderer adds bounded pointer-transparent layer on visible water without additional map frames, hides it in tactical, fog and reduced motion',()=>{
 let reduced=false,rafCalls=0,layer=null,picked=null;const layers={};
 const ctx=recordingContext(),overlayCtx=recordingContext(),on={},box={width:390,height:844,left:0,top:0,right:390,bottom:844};
 let listener=null;const canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener:(k,f)=>{on[k]=f},setPointerCapture(){},insertAdjacentElement(where,n){assert.equal(where,'afterend');layers[n.className]=n;if(n.className==='map-water-light')layer=n}}
 const globals={Image:class{},Path2D:class{moveTo(){}lineTo(){}closePath(){}},matchMedia:()=>({get matches(){return reduced},addEventListener(k,f){listener=f}}),devicePixelRatio:2,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>({style:{},getContext:()=>overlayCtx,setAttribute(){},animate:()=>({play(){},pause(){}})})},requestAnimationFrame:()=>++rafCalls};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld()),map=G.makeMap(s.seed).map(t=>({...t,terrain:'water',resource:null,site:false})),view=mountMap(canvas,{select:k=>picked=k},null);
  s.explored=map.map(t=>t.i);s.rivals=[];s.units=[];
  const tile=G.id(5,9);view.update(s,map,-1,null);view.center(tile)
  assert(layer);assert.equal(layer.style.visibility,'inherit')
  assert(overlayCtx.strokeCount>0);assert(overlayCtx.strokeCount%3===0)
  // The overlay does not schedule any drawing frames of its own.
  const count=rafCalls;view.draw();assert.equal(rafCalls,count)
  const e={button:0,pointerId:1,pointerType:'touch',clientX:195,clientY:844*.46};on.pointerdown(e);on.pointerup(e)
  assert.equal(picked,tile)
  view.setMode('tactical');assert.equal(layer.style.visibility,'hidden')
  view.setMode('landscape');assert.equal(layer.style.visibility,'inherit')
  reduced=true;listener();assert.equal(layer.style.visibility,'hidden');view.draw();assert.equal(layer.style.visibility,'hidden')
  reduced=false;view.draw();assert.equal(layer.style.visibility,'inherit')
  s.explored=[];view.update(s,map,-1,null);assert.equal(layer.style.visibility,'hidden');assert.equal(layers['map-fog-mist'].style.visibility,'inherit');view.setMode('tactical');assert.equal(layers['map-fog-mist'].style.visibility,'hidden')
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
})

test('mist sample contains only projected fog and explored mask geometry, with no hidden map data or extra work when none is visible',()=>{
 const visible=[0,1,2,3],seen=new Set([0,2]),pos=k=>[[60,90],[120,90],[180,90],[900,900]][k],obstacles=[{x:110,y:75,w:50,h:22},{x:900,y:900,w:10,h:10}];
 const a=fogMistSample({visible,seen,pos,r:35,w:320,h:568,obstacles});
 assert.deepEqual(a,{r:35,unknown:[[120,90]],known:[[60,90],[180,90]],clear:[[110,75,50,22]]});
 assert.equal(fogMistSample({visible,seen:new Set(visible),pos,r:35,w:320,h:568,obstacles}),null);
 assert.equal(fogMistSample({visible,seen,pos,r:15,w:320,h:568,obstacles}),null);
 assert.deepEqual(fogMistSample({visible,seen,pos,r:35,w:320,h:568,obstacles,map:new Proxy({},{get(){throw Error('hidden terrain must not be queried')}})}),a);
});
test('one low-resolution mist raster is cached; only transform/opacity animate; expanded known and annotation mask is larger than drift',()=>{
 let paints=0,clears=[],events=[];
 const ctx=new Proxy({clearRect(){paints++},fillRect(...a){if(this.globalCompositeOperation==='destination-out')clears.push(a)},createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const layer={style:{},getContext:()=>ctx,setAttribute(k,v){events.push([k,v])},animate(keys,options){events.push(['animation',keys,options]);return {play(){events.push(['play'])},pause(){events.push(['pause'])}}}};
 const canvas={insertAdjacentElement:(where,node)=>{assert.equal(where,'afterend');assert.equal(node,layer);events.push(['insert'])}};
 const declaration=Object.getOwnPropertyDescriptor(globalThis,'document');
 try{
  const doc={hidden:false,createElement:()=>layer};Object.defineProperty(globalThis,'document',{value:doc,configurable:true,writable:true});
  const mist=createFogMistLayer(canvas),a={r:35,unknown:[[120,90]],known:[[60,90]],clear:[[110,75,50,22]]};
  mist.show(a,390,844,3);assert.equal(paints,1);assert.equal(layer.width,293);assert.equal(layer.height,633);
  assert.equal(layer.style.pointerEvents,'none');assert.equal(layer.tabIndex,-1);assert(events.some(e=>e[0]==='aria-hidden'&&e[1]==='true'));
  assert(clears.some(([x,y,w,h])=>110-x>MIST_DRIFT&&75-y>MIST_DRIFT&&x+w-160>MIST_DRIFT&&y+h-97>MIST_DRIFT));
  const anim=events.find(e=>e[0]==='animation');assert(anim[1].every(k=>Object.keys(k).sort().join(',')==='opacity,transform'));assert.equal(anim[2].iterations,Infinity);
  mist.show(a,390,844,3);assert.equal(paints,1);
  mist.show({...a,known:[[61,90]]},390,844,3);assert.equal(paints,2);
  mist.hide();assert.equal(layer.style.visibility,'hidden');assert.equal(events.at(-1)[0],'pause');
  mist.show({...a,known:[[61,90]]},390,844,3);assert.equal(paints,2);assert.equal(events.at(-1)[0],'play');
  doc.hidden=true;mist.show(a,390,844,3);assert.equal(layer.style.visibility,'hidden');assert.equal(paints,2);
  doc.hidden=false;mist.show(a,390,844,3);assert.equal(paints,3);mist.show(null,390,844,3);assert.equal(layer.style.visibility,'hidden');
  assert.equal(events.filter(e=>e[0]==='insert').length,1);assert.equal(events.filter(e=>e[0]==='animation').length,1);
 }finally{if(declaration)Object.defineProperty(globalThis,'document',declaration);else delete globalThis.document}
});
