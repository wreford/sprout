import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {waterKind,waterMaterialBase,wrapFade,WATER_ART,WATER_PERIOD,WATER_SOURCE_SIZE,WATER_OVERLAP,wrapWaterTexture} from './water-material.js';
test('new water periods are larger, deterministic and preserve real shallow/deep type',()=>{
 assert.equal(WATER_PERIOD,768);assert.equal(WATER_SOURCE_SIZE,WATER_PERIOD+2*WATER_OVERLAP);
 assert.equal(waterKind(12),'deep');assert.equal(waterKind(13),'deep');assert.equal(waterKind(14),'shallow');assert.equal(waterKind(0),null);assert.equal(waterKind(15),null);
 assert.equal(waterMaterialBase(12),13);assert.equal(waterMaterialBase(13),13);assert.equal(waterMaterialBase(14),14);
 assert.equal(wrapFade(0),.5);assert.equal(wrapFade(1),0);assert.equal(wrapFade(.5),.25);
 for(const file of Object.values(WATER_ART)){const b=readFileSync(new URL('art/'+file,import.meta.url));assert.equal(b.subarray(8,12).toString(),'WEBP');assert(b.length<150000)}
});
test('seam wrap uses one unmirrored central crop and four overlapping margins, no readback',()=>{
 const calls=[],makeCanvas=(w,h)=>({width:w,height:h,getContext:()=>({drawImage:(...args)=>calls.push(['draw',w,h,...args.slice(1)]),createLinearGradient:()=>({addColorStop:(t,v)=>calls.push(['stop',t,v])}),fillRect(){}})});
 const c=wrapWaterTexture({},makeCanvas);assert.equal(c.width,WATER_PERIOD);assert.equal(c.height,WATER_PERIOD);
 assert(calls.some(q=>q[0]==='draw'&&q[1]===768&&q[2]===1024&&q[3]===128&&q[5]===768));
 assert.equal(calls.filter(q=>q[0]==='stop').length,36);
 assert(calls.some(q=>q[0]==='stop'&&q[1]===0&&q[2]==='rgba(0,0,0,0.5)'));
});

test('actual renderer requests sea art only for known water in landscape, never tactical or hidden neighbours',async()=>{
 const {mountMap}=await import('./map-view.js'),G=await import('./game-model.js'),requests=[];
 const ctx=new Proxy({measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:320,height:568,left:0,top:0,right:320,bottom:568},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 class ImageFixture{set src(url){this.url=url;requests.push(url);this.complete=/terrain-variety|terrain-variant|scenery.webp/.test(url);this.naturalWidth=this.complete?768:0;this.naturalHeight=this.naturalWidth}get src(){return this.url}}
 const globals={Image:ImageFixture,Path2D:class{moveTo(){}lineTo(){}closePath(){}},matchMedia:()=>({matches:false}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld(824201)),map=G.makeMap(s.seed),geo=G.geometryOf(s),view=mountMap(canvas,{},null),land=map.find(t=>t.terrain!=='water'&&geo.adjacent(t.i).some(k=>map[k].terrain==='water')),sea=geo.adjacent(land.i).find(k=>map[k].terrain==='water'),water=()=>requests.filter(u=>/sea-(current|shallows)-v203/.test(u));
  s.explored=[land.i];view.update(s,map,land.i,null);view.center(land.i);assert.equal(water().length,0);
  view.setMode('tactical');s.explored=[land.i,sea];view.update(s,map,sea,null);view.center(sea);assert.equal(water().length,0);
  view.setMode('landscape');view.draw();assert.equal(water().length,1);assert.match(water()[0],/sea-shallows-v203/);
  view.draw();assert.equal(water().length,1);view.setMode('tactical');view.draw();assert.equal(water().length,1)
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});
