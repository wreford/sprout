import test from 'node:test';
import assert from 'node:assert/strict';
import {mountMap,visibleMotionRoutes} from './map-view.js';
import * as G from './game-model.js';

test('routes join successive moves, never invent a crossing or expose fog',()=>{
 const trace=[{unit:1,tiles:[2,3,4]},{unit:2,tiles:[8,9]},{unit:1,tiles:[4,5]},{unit:3,tiles:[10,11]},{unit:3,tiles:[13,14]},{unit:4,tiles:[16,17]},{unit:5,tiles:[18,19]},{unit:6,tiles:[20,21]}];
 const units=[{id:1,tile:5},{id:2,tile:9},{id:3,tile:14},{id:4,tile:20},{id:5,tile:19}];
 const seen=new Set(Array.from({length:23},(_,i)=>i).filter(k=>k!==18));
 assert.deepEqual([...visibleMotionRoutes(trace,units,seen)],[[1,[2,3,4,5]],[2,[8,9]],[3,[13,14]]]);
 assert.deepEqual(trace[0].tiles,[2,3,4]);
});

test('phone-size map renderer animates both friendly movers and a rival independently',()=>{
 // The real canvas renderer runs with a controlled clock and draws its tactical
 // badges into a recording surface. No browser, account, or saved game needed.
 let now=100,reduced=false,labels=[];
 const ctx=new Proxy({fillText:(name,x,y)=>labels.push({name,x,y}),measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:390,height:844,left:0,top:0,right:390,bottom:844};
 const canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 const globals={performance:{now:()=>now},Image:class{},Path2D:class{moveTo(){}lineTo(){}closePath(){}ellipse(){}quadraticCurveTo(){}},matchMedia:()=>({get matches(){return reduced}}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const [a,b,c,d,e,f,g,h]=[[5,8],[6,8],[7,8],[7,10],[8,10],[8,9],[9,9],[7,11]].map(([x,y])=>G.id(x,y));
  const before=G.clone(G.newWorld()),map=G.makeMap(before.seed);
  before.explored=map.map(t=>t.i);before.units=[{id:901,type:'traveler',tile:a,mp:3,hp:100},{id:902,type:'builder',tile:d,mp:2},{id:903,type:'settler',tile:h,mp:2}];
  for(const r of before.rivals)r.units=[];
  before.rivals[0].units=[{id:904,type:'spearman',tile:f,mp:2,hp:100}];
  const after=G.clone(before);after.units[0].tile=c;after.units[1].tile=e;after.rivals[0].units[0].tile=g;
  const traces=[{unit:901,tiles:[a,b]},{unit:901,tiles:[b,c]},{unit:902,tiles:[d,e]}],rival=[{unit:904,tiles:[f,g]}];
  const view=mountMap(canvas,{},null);view.setMode('tactical');view.update(after,map,-1,null);
  const relative=()=>{
   labels=[];view.draw();
   const find=n=>{const xs=labels.filter(q=>q.name===n);assert.equal(xs.length,1,n);return xs[0]};
   const ref=find('F');return Object.fromEntries(['AT','B','SP'].map(n=>{const q=find(n);return [n,[q.x-ref.x,q.y-ref.y]]}))
  };
  const end=relative();view.animateFriendlies(traces,before);view.animateRivals(rival);
  assert(view.isAnimating());
  const start=relative();now+=210;const middle=relative();
  for(const k of Object.keys(end)){assert(start[k][0]<middle[k][0],k+' advances during animation');assert(middle[k][0]<end[k][0],k+' has not teleported to destination')}
  now+=2000;const settled=relative();assert(!view.isAnimating());
  for(const k of Object.keys(end))assert(Math.abs(settled[k][0]-end[k][0])<1e-7,k+' settles at the exact destination');
  reduced=true;view.animateFriendlies(traces,before);view.animateRivals(rival);
  assert(!view.isAnimating());assert(!view.isPresenting());
  const instant=relative();for(const k of Object.keys(end))assert(Math.abs(instant[k][0]-end[k][0])<1e-7)
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});

test('phone map lazily draws a completed astronomical landmark and railway with their own sprite quadrants',()=>{
 const imageRequests=[],draws=[];
 const ctx=new Proxy({drawImage:(im,...coords)=>{if(im.url?.includes('map-landmarks-v56'))draws.push(coords)},measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:390,height:844,left:0,top:0,right:390,bottom:844};
 const canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 class ImageFixture {set src(url){this.url=url;imageRequests.push(url);this.complete=url.includes('map-landmarks-v56');this.naturalWidth=this.complete?512:0;this.naturalHeight=this.naturalWidth}get src(){return this.url}}
 const globals={Image:ImageFixture,Path2D:class{moveTo(){}lineTo(){}closePath(){}ellipse(){}quadraticCurveTo(){}},matchMedia:()=>({matches:false}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld()),map=G.makeMap(s.seed),view=mountMap(canvas,{},null);
  view.update(s,map,s.cities[0].tile,null);assert(!imageRequests.some(url=>url.includes('map-landmarks-v56')));
  s.cities[0].buildings=['observatory','railway'];view.update(s,map,s.cities[0].tile,null);view.zoom(1.4);draws.length=0;view.draw();
  assert.equal(imageRequests.filter(url=>url.includes('map-landmarks-v56')).length,1);
  assert(draws.some(x=>x[0]===0&&x[1]===0&&x[2]===256));assert(draws.some(x=>x[0]===256&&x[1]===0&&x[2]===256));
  view.setMode('tactical');draws.length=0;view.draw();assert.equal(draws.length,0);
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});

test('phone renderer draws terrain-specific farms and actual timber camp atlas without loading it for an unimproved map',()=>{
 const requests=[],draws=[];
 const ctx=new Proxy({drawImage:(im,...coords)=>{if(im.url?.includes('map-land-use-v57'))draws.push(coords)},measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:390,height:844,left:0,top:0,right:390,bottom:844},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 class ImageFixture{set src(url){this.url=url;requests.push(url);this.complete=url.includes('map-land-use-v57');this.naturalWidth=this.complete?768:0;this.naturalHeight=this.complete?512:0}get src(){return this.url}}
 const globals={Image:ImageFixture,Path2D:class{moveTo(){}lineTo(){}closePath(){}ellipse(){}quadraticCurveTo(){}},matchMedia:()=>({matches:false}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld()),map=G.makeMap(s.seed).map(t=>({...t})),view=mountMap(canvas,{},null),city=s.cities[0].tile,[hill,forest,oasis]=G.adjacent(city);
  view.update(s,map,city,null);assert(!requests.some(url=>url.includes('map-land-use-v57')));
  map[hill].terrain='hill';map[forest].terrain='forest';map[oasis].terrain='desert';s.improvements[hill]='farm';s.improvements[forest]='timber';s.improvements[oasis]='farm';
  view.update(s,map,city,null);draws.length=0;view.draw();
  assert.equal(requests.filter(url=>url.includes('map-land-use-v57')).length,1);
  for(const [x,y] of [[512,0],[0,256],[256,256]])assert(draws.some(d=>d[0]===x&&d[1]===y&&d[2]===256&&d[3]===256));
  view.setMode('tactical');draws.length=0;view.draw();assert.equal(draws.length,0);
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});

test('phone renderer lazily draws real city districts in the correct quadrant, not an unbuilt or tactical district',()=>{
 const requests=[],draws=[];
 const ctx=new Proxy({drawImage:(im,...coords)=>{if(im.url?.includes('map-districts-v58'))draws.push(coords)},measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:390,height:844,left:0,top:0,right:390,bottom:844},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 class ImageFixture{set src(url){this.url=url;requests.push(url);this.complete=url.includes('map-districts-v58');this.naturalWidth=this.complete?512:0;this.naturalHeight=this.naturalWidth}get src(){return this.url}}
 const globals={Image:ImageFixture,Path2D:class{moveTo(){}lineTo(){}closePath(){}ellipse(){}quadraticCurveTo(){}},matchMedia:()=>({matches:false}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld()),map=G.makeMap(s.seed),view=mountMap(canvas,{},null),c=s.cities[0];c.pop=3;c.workPolicy='science';
  view.update(s,map,c.tile,null);view.zoom(1.4);view.draw();assert(!requests.some(url=>url.includes('map-districts-v58')));
  c.buildings=['library'];view.update(s,map,c.tile,null);view.draw();assert.equal(requests.filter(url=>url.includes('map-districts-v58')).length,1);
  assert(draws.some(d=>d[0]===256&&d[1]===256&&d[2]===256&&d[3]===256));
  c.buildings=['market'];c.workPolicy='commerce';view.update(s,map,c.tile,null);draws.length=0;view.draw();assert(draws.some(d=>d[0]===0&&d[1]===256));
  view.setMode('tactical');draws.length=0;view.draw();assert.equal(draws.length,0)
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});

test('phone renderer draws founding culture, retains it after conquest, and only requests it for visible mature cities',()=>{
 const requests=[],draws=[];
 const ctx=new Proxy({drawImage:(im,...coords)=>{if(im.url?.includes('map-city-heritage-v59'))draws.push(coords)},measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:390,height:844,left:0,top:0,right:390,bottom:844},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 class ImageFixture{set src(url){this.url=url;requests.push(url);this.complete=url.includes('map-city-heritage-v59');this.naturalWidth=this.complete?640:0;this.naturalHeight=this.naturalWidth}get src(){return this.url}}
 const globals={Image:ImageFixture,Path2D:class{moveTo(){}lineTo(){}closePath(){}ellipse(){}quadraticCurveTo(){}},matchMedia:()=>({matches:false}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld()),map=G.makeMap(s.seed),view=mountMap(canvas,{},null),c=s.cities[0];s.arrival={region:'mekong'};s.rivals=[];c.pop=1;
  view.update(s,map,c.tile,null);view.draw();assert(!requests.some(url=>url.includes('map-city-heritage-v59')));
  c.pop=4;c.buildings=['library'];view.update(s,map,c.tile,null);view.draw();assert.equal(requests.filter(url=>url.includes('map-city-heritage-v59')).length,1);
  assert(draws.some(d=>d[0]===320&&d[1]===0&&d[2]===320&&d[3]===320));
  c.heritage='andean';view.update(s,map,c.tile,null);draws.length=0;view.draw();assert(draws.some(d=>d[0]===0&&d[1]===320));
  c.buildings=['railway'];view.update(s,map,c.tile,null);draws.length=0;view.draw();assert.equal(draws.length,0);
  c.buildings=['library'];view.setMode('tactical');draws.length=0;view.draw();assert.equal(draws.length,0);
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});

test('phone map draws only selected-city routes or the opt-in network, not fog or a unit selection',()=>{
 const dashes=[],ctx=new Proxy({setLineDash:v=>dashes.push(v),measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:390,height:844,left:0,top:0,right:390,bottom:844},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 const globals={Image:class{},Path2D:class{moveTo(){}lineTo(){}closePath(){}ellipse(){}quadraticCurveTo(){}},matchMedia:()=>({matches:false}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld()),map=G.makeMap(s.seed).map(t=>({...t,terrain:'grass'})),view=mountMap(canvas,{},null),a=s.cities[0];
  s.explored=map.map(t=>t.i);s.rivals=[];a.buildings=['market'];const b={...a,id:999,tile:G.id(10,9),buildings:[]};s.cities.push(b);
  const routes=G.domesticNetwork(s,map);assert.equal(routes.routes.length,1);
  const count=()=>dashes.filter(q=>q[0]===8&&q[1]===5).length;
  view.update(s,map,-1,null,new Set(),new Set(),routes);dashes.length=0;view.draw();assert.equal(count(),0);
  view.update(s,map,a.tile,null,new Set(),new Set(),routes);dashes.length=0;view.draw();assert.equal(count(),1);
  view.update(s,map,a.tile,s.units[0].id,new Set(),new Set(),routes);dashes.length=0;view.draw();assert.equal(count(),0);
  view.setRoutes(true);dashes.length=0;view.draw();assert.equal(count(),1);
  view.update({...s,explored:s.explored.filter(k=>k!==routes.routes[0].tiles[1])},map,-1,null,new Set(),new Set(),routes);dashes.length=0;view.draw();assert.equal(count(),0);
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});

import {unitStackOffset,unitMapSize} from './map-view.js'
test('settled and traveling figures share one stable scale, selection never resizes units',()=>{
 assert.deepEqual(unitStackOffset(0,1,true),[0,.32]);
 assert.deepEqual(unitStackOffset(0,2,true),[-.24,.32]);
 assert.deepEqual(unitStackOffset(3,4,false),[0,.24]);
 // No ground point can cross the selected hex at any zoom, even a dense stack.
 for(const city of [false,true])for(let count=1;count<=24;count++)for(let i=0;i<count;i++){
  const [x,y]=unitStackOffset(i,count,city);
  assert(Math.abs(x)<Math.sqrt(3)*.95/2);
  assert(Math.abs(y)/.8+Math.abs(x)/Math.sqrt(3)<.95);
 }
 // Selection, settlement, and crowd size must never resize a person.
 for(const radius of [15,22,35,58,78])for(const city of [false,true])for(const active of [false,true])for(const count of [1,2,3,6,24])
  assert.equal(unitMapSize(radius,count,city,active),unitMapSize(radius,1,false,false));
 assert(unitMapSize(22,4,true,false)>=26);
});

test('phone renderer uses actual port and lighthouse quadrants and an optional ship only on an actual sea lane',()=>{
 const requests=[],draws=[],dashes=[];
 const ctx=new Proxy({setLineDash:v=>dashes.push(v),drawImage:(im,...coords)=>{if(im.url?.includes('map-maritime-v61'))draws.push(coords)},measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:390,height:844,left:0,top:0,right:390,bottom:844},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 class ImageFixture{set src(url){this.url=url;requests.push(url);this.complete=url.includes('map-maritime-v61');this.naturalWidth=this.complete?640:0;this.naturalHeight=this.naturalWidth}get src(){return this.url}}
 const globals={Image:ImageFixture,Path2D:class{moveTo(){}lineTo(){}closePath(){}ellipse(){}quadraticCurveTo(){}},matchMedia:()=>({matches:false}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld()),map=G.makeMap(s.seed).map(t=>({...t,terrain:G.xy(t.i)[0]===8?'water':'grass'})),view=mountMap(canvas,{},null),a=s.cities[0];
  s.explored=map.map(t=>t.i);s.rivals=[];a.tile=G.id(7,9);a.buildings=[];for(const u of s.units)u.tile=a.tile;
  const b={...a,id:999,tile:G.id(9,9),buildings:[]};s.cities.push(b);
  view.update(s,map,-1,null);view.draw();assert(!requests.some(r=>r.includes('map-maritime-v61')));
  a.buildings=['harbor'];b.buildings=['harbor','lighthouse'];s.techs=['navigation'];
  const network=G.domesticNetwork(s,map);assert.equal(network.routes[0].kind,'sea');
  view.update(s,map,a.tile,null,new Set(),new Set(),network);view.center(G.id(8,9));draws.length=0;dashes.length=0;view.draw();
  assert.equal(requests.filter(r=>r.includes('map-maritime-v61')).length,1);
  for(const [x,y] of [[0,0],[320,0],[320,320]])assert(draws.some(d=>d[0]===x&&d[1]===y&&d[2]===320));
  assert(dashes.some(d=>d[0]===4&&d[1]===5));
  view.update(s,map,-1,null);draws.length=0;view.draw();assert(!draws.some(d=>d[1]===320));
  const scout=s.units.find(u=>u.type==='scout');scout.tile=G.id(8,9);view.update(s,map,scout.tile,scout.id);draws.length=0;view.draw();assert(draws.some(d=>d[0]===320&&d[1]===320));
  s.techs=['sailing'];view.update(s,map,scout.tile,scout.id);draws.length=0;view.draw();assert(draws.some(d=>d[0]===0&&d[1]===320));
  scout.tile=a.tile;view.update(s,map,-1,null);draws.length=0;view.draw();assert(!draws.some(d=>d[1]===320));
  view.setMode('tactical');view.setRoutes(true);draws.length=0;view.draw();assert.equal(draws.length,0);
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});

test('selected city garrison actually draws its feet and selection ring inside the highlighted hex at every zoom',()=>{
 const feet=[],rings=[],transforms=[];let origin=[0,0];
 const ctx=new Proxy({
  save(){transforms.push(origin.slice())},restore(){origin=transforms.pop()||[0,0]},
  translate(x,y){origin=[origin[0]+x,origin[1]+y]},
  ellipse(x,y,rx,ry){if(ctx.strokeStyle==='#392b17b0')rings.push([x,y,rx,ry])},
  drawImage(im,...coords){if(im.url?.includes('map-units-v77'))feet.push({origin:origin.slice(),coords})},
  measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})
 },{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:390,height:844,left:0,top:0,right:390,bottom:844},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 class ImageFixture{set src(url){this.url=url;this.complete=url.includes('map-units-v77');this.naturalWidth=this.complete?1024:0;this.naturalHeight=this.naturalWidth}get src(){return this.url}}
 const globals={Image:ImageFixture,Path2D:class{moveTo(){}lineTo(){}closePath(){}ellipse(){}quadraticCurveTo(){}},matchMedia:()=>({matches:false}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>({getContext:()=>new Proxy({getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})})},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld()),map=G.makeMap(s.seed).map(t=>({...t,terrain:'grass'})),view=mountMap(canvas,{},null),city=s.cities[0];
  s.rivals=[];s.explored=map.map(t=>t.i);s.units=[{id:907,type:'warrior',tile:city.tile,hp:100,mp:0}];
  view.update(s,map,city.tile,907);
  for(const scale of [1,1.4,1.3,.4]){
   view.zoom(scale);view.center(city.tile);feet.length=rings.length=0;origin=[0,0];view.draw();
   assert.equal(feet.length,1);assert.equal(rings.length,1);
   const [fx,fy]=feet[0].origin,[rx,ry,rw,rh]=rings[0];
   assert.equal(fx,rx);assert.equal(fy,ry);
   assert.equal(fx,box.width/2);const radius=rw/1.23/.34;
   // r can be clamped by minimum badge size; that only loosens this test at tiny zoom.
   assert(fy-box.height*.46<=radius*.40);
   assert(fy+rh-box.height*.46<radius*.8*.95);
  }
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});

test('gem trading post requests once on visible finished trade, below figures and resources; fog and tactical do not request',()=>{
 const requests=[],draws=[];
 const ctx=new Proxy({drawImage:(im,...coords)=>{if(im.url)draws.push([im.url,...coords])},measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:320,height:568,left:0,top:0,right:320,bottom:568},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 class ImageFixture{set src(url){this.url=url;requests.push(url);this.complete=/gem-trading-post-v166|map-resources-v109|scenery.webp/.test(url);this.naturalWidth=this.complete?256:0;this.naturalHeight=this.naturalWidth}get src(){return this.url}}
 const globals={Image:ImageFixture,Path2D:class{moveTo(){}lineTo(){}closePath(){}ellipse(){}quadraticCurveTo(){}},matchMedia:()=>({matches:false}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const gemRequest=()=>requests.filter(url=>url.includes('gem-trading-post-v166'));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld(824201)),map=G.makeMap(s.seed),view=mountMap(canvas,{},null),t=map.find(t=>t.resource==='gems'&&s.explored.includes(t.i));assert(t);
  view.update(s,map,t.i,null);view.center(t.i);assert.equal(gemRequest().length,0);
  s.improvements[t.i]='trade';const explored=s.explored;s.explored=explored.filter(k=>k!==t.i);
  view.update(s,map,t.i,null);assert.equal(gemRequest().length,0);
  view.setMode('tactical');s.explored=explored;view.update(s,map,t.i,null);assert.equal(gemRequest().length,0);
  view.setMode('landscape');draws.length=0;view.draw();assert.equal(gemRequest().length,1);
  const index=draws.findIndex(d=>d[0].includes('gem-trading-post-v166'));assert(index>=0);const d=draws[index];assert.equal(d.length,5);assert.equal(d[3],d[4]);
  assert(draws.slice(index+1).some(d=>d[0].includes('map-resources-v109')));
  view.draw();assert.equal(gemRequest().length,1);view.setMode('tactical');draws.length=0;view.draw();assert(!draws.some(d=>d[0].includes('gem-trading-post-v166')));
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});


test('Celestial Atlas draws only as a completed known city landmark, lazily and without tactical clutter',()=>{
 const requests=[],draws=[];
 const ctx=new Proxy({drawImage:(im,...coords)=>{if(im.url?.includes('celestial-atlas-map-v171'))draws.push(coords)},measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:320,height:568,left:0,top:0,right:320,bottom:568},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 class ImageFixture{set src(url){this.url=url;requests.push(url);this.complete=url.includes('celestial-atlas-map-v171');this.naturalWidth=this.complete?256:0;this.naturalHeight=this.naturalWidth}get src(){return this.url}}
 const globals={Image:ImageFixture,Path2D:class{moveTo(){}lineTo(){}closePath(){}ellipse(){}quadraticCurveTo(){}},matchMedia:()=>({matches:false}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const count=()=>requests.filter(url=>url.includes('celestial-atlas-map-v171')).length;
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld()),map=G.makeMap(s.seed),view=mountMap(canvas,{},null),c=s.cities[0];
  c.project='celestial';c.production=80;c.buildings=['observatory'];
  view.update(s,map,c.tile,null);assert.equal(count(),0);
  const explored=s.explored;s.explored=explored.filter(k=>k!==c.tile);c.buildings.push('celestial');
  view.update(s,map,c.tile,null);assert.equal(count(),0);
  view.setMode('tactical');s.explored=explored;view.update(s,map,c.tile,null);assert.equal(count(),0);
  view.setMode('landscape');draws.length=0;view.draw();assert.equal(count(),1);assert.equal(draws.length,1);
  assert.equal(draws[0].length,4);assert.equal(draws[0][2],draws[0][3]);
  view.draw();assert.equal(count(),1);view.setMode('tactical');draws.length=0;view.draw();assert.equal(draws.length,0);
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});


test('promotion crest follows actual visible ground anchor, never blocks orders, and reduced motion paints once then expires',()=>{
 let now=100,reduced=false,raf=null,timer=null,strokes=0;
 const ctx=new Proxy({stroke(){if(String(this.strokeStyle).startsWith('rgba(239,209,142,'))strokes++},measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:320,height:568,left:0,top:0,right:320,bottom:568},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 const globals={performance:{now:()=>now},Image:class{},Path2D:class{moveTo(){}lineTo(){}closePath(){}ellipse(){}quadraticCurveTo(){}},matchMedia:()=>({get matches(){return reduced}}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:fn=>(raf=fn,1),setTimeout:fn=>(timer=fn,1),clearTimeout:()=>{timer=null}};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const frame=()=>{const f=raf;raf=null;if(f)f()};
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld()),map=G.makeMap(s.seed),tile=s.cities[0].tile,u={id:940,type:'warrior',tile,mp:2,hp:100,xp:6,specialty:'guardian'};
  s.units=[u];const view=mountMap(canvas,{},null);view.update(s,map,tile,u.id);view.center(tile);frame();
  view.animateEvents([{kind:'promotion',tile,unit:u.id}]);now+=280;strokes=0;frame();assert.equal(strokes,3);assert(raf);assert(!view.isAnimating()&&!view.isPresenting());
  const moved=G.clone(s);moved.units[0].tile=G.adjacent(tile)[0];view.update(moved,map,tile,u.id);strokes=0;frame();assert.equal(strokes,0);assert.equal(raf,null);
  view.update(s,map,tile,u.id);reduced=true;view.animateEvents([{kind:'promotion',tile,unit:u.id}]);strokes=0;frame();assert.equal(strokes,3);assert.equal(raf,null);
  now+=700;assert(timer);timer();strokes=0;frame();assert.equal(strokes,0);assert.equal(raf,null);
  const fog=G.clone(s);fog.explored=fog.explored.filter(k=>k!==tile);view.update(fog,map,tile,u.id);frame();view.animateEvents([{kind:'promotion',tile,unit:u.id}]);assert.equal(raf,null);
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});


test('ore mine requests once on visible finished mine, below figures and resources; fog and tactical do not request',()=>{
 const requests=[],draws=[];
 const ctx=new Proxy({drawImage:(im,...coords)=>{if(im.url)draws.push([im.url,...coords])},measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:320,height:568,left:0,top:0,right:320,bottom:568},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 class ImageFixture{set src(url){this.url=url;requests.push(url);this.complete=/ore-mine-map-v198|map-resources-v109|scenery.webp/.test(url);this.naturalWidth=this.complete?256:0;this.naturalHeight=this.naturalWidth}get src(){return this.url}}
 const globals={Image:ImageFixture,Path2D:class{moveTo(){}lineTo(){}closePath(){}ellipse(){}quadraticCurveTo(){}},matchMedia:()=>({matches:false}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const oreRequest=()=>requests.filter(url=>url.includes('ore-mine-map-v198'));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld(824203)),map=G.makeMap(s.seed),view=mountMap(canvas,{},null),t=map.find(t=>t.resource==='ore'&&s.explored.includes(t.i));assert(t);
  view.update(s,map,t.i,null);view.center(t.i);assert.equal(oreRequest().length,0);
  s.improvements[t.i]='mine';const explored=s.explored;s.explored=explored.filter(k=>k!==t.i);
  view.update(s,map,t.i,null);assert.equal(oreRequest().length,0);
  view.setMode('tactical');s.explored=explored;view.update(s,map,t.i,null);assert.equal(oreRequest().length,0);
  view.setMode('landscape');draws.length=0;view.draw();assert.equal(oreRequest().length,1);
  const index=draws.findIndex(d=>d[0].includes('ore-mine-map-v198'));assert(index>=0);const d=draws[index];assert.equal(d.length,5);assert.equal(d[3],d[4]);
  assert(draws.slice(index+1).some(d=>d[0].includes('map-resources-v109')));
  view.draw();assert.equal(oreRequest().length,1);view.setMode('tactical');draws.length=0;view.draw();assert(!draws.some(d=>d[0].includes('ore-mine-map-v198')));
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});
