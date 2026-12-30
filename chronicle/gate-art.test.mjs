import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {atlasJourneyAction} from './atlas-journey.js';
import {mountMap} from './map-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const go=(s,map,a)=>{const out=G.transition(E,s,map,a);assert.equal(out.error,'');return out.state};
function gateFixture(){
 const l=G.newLanding(824201,{id:'random',size:'compact',pace:'marathon',victory:'sandbox',rivals:1}),map=G.campaignMap(l);
 let s=go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}),tile=G.knownGates(s,map)[0].tile,order;
 for(let i=0;i<15;i++){
  order=atlasJourneyAction(E,s,map,tile);if(order?.type==='attune-gate')break;
  s=go(s,map,order?.type==='move'?order:{type:'turn'})
 }
 assert.equal(order?.type,'attune-gate');return {before:s,after:go(s,map,order),tile,map};
}
test('real gate art loads only at a visible known site, falls back while pending, and preserves attunement markers and draw order',()=>{
 const {before,after,tile,map}=gateFixture(),requests=[],draws=[],labels=[];let asset;
 const ctx=new Proxy({drawImage:(im,...p)=>{if(im.url)draws.push([im.url,...p])},fillText:(str,x,y)=>labels.push([str,x,y]),measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:320,height:568,left:0,top:0,right:320,bottom:568},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 class ImageFixture{
  set src(url){this.url=url;requests.push(url);if(url.includes('ancient-gate-map-v182'))asset=this;
   else if(url.includes('scenery.webp')){this.complete=true;this.naturalWidth=768;this.naturalHeight=576}
   else if(url.includes('map-resources-v109')){this.complete=true;this.naturalWidth=512;this.naturalHeight=512}}
  get src(){return this.url}
 }
 const globals={Image:ImageFixture,Path2D:class{moveTo(){}lineTo(){}closePath(){}},matchMedia:()=>({matches:false}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)])),
 count=()=>requests.filter(url=>url.includes('ancient-gate-map-v182')).length,uses=()=>draws.filter(d=>d[0].includes('ancient-gate-map-v182')),
 fallback=()=>draws.some(d=>d[0].includes('scenery.webp')&&d[1]===0&&d[2]===384);
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const view=mountMap(canvas,{},null);
  view.setMode('tactical');view.update(before,map,tile,null);view.center(0);view.setMode('landscape');assert.equal(count(),0,'known sites offscreen');
  view.setMode('tactical');view.center(tile);assert.equal(count(),0);
  view.update({...before,explored:before.explored.filter(k=>!map[k].site)},map,tile,null);view.setMode('landscape');assert.equal(count(),0,'unknown sites');
  view.setMode('tactical');view.update(before,map,tile,null);view.center(tile);view.setMode('landscape');assert.equal(count(),1);assert(fallback(),'existing ruins while loading');
  asset.complete=true;asset.naturalWidth=256;asset.naturalHeight=256;
  draws.length=0;labels.length=0;view.draw();assert(uses().length>0);assert(!fallback());const a=uses()[0];
  assert.equal(a.length,5);assert.equal(a[3],a[4]);assert(labels.some(l=>l[0]==='✧'));
  const first=draws.findIndex(d=>d[0].includes('ancient-gate-map-v182'));assert(draws.slice(first+1).some(d=>d[0].includes('map-resources-v109')));
  draws.length=0;labels.length=0;view.update(after,map,tile,null);assert.equal(count(),1);assert.deepEqual(uses()[0],a);assert(labels.some(l=>l[0]==='✦'));
  // At increased zoom the asset is the same grounded square, not a new marker.
  view.zoom(1.3);draws.length=0;view.draw();assert(uses()[0][3]>a[3]);assert.equal(count(),1);
  draws.length=0;view.setMode('tactical');assert.equal(uses().length,0);
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});
