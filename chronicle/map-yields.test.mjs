import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {mountMap,resourceArtCell,resourceArtGeometry,resourceBadgeSlot,preciseResourceHit,hexEdge,createTileYieldCache,yieldNumberRow,yieldNumberSlot,yieldReadableScale,YIELD_COLORS,YIELD_SHAPES,drawYieldMark} from './map-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
const inside=(cx,cy,r,b)=>[[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h],[b.x+b.w,b.y+b.h]].every(([x,y])=>Array.from({length:6},(_,j)=>hexEdge(cx,cy,r,j)).every(([ax,ay,bx,by])=>((bx-ax)*(y-ay)-(by-ay)*(x-ax))*((bx-ax)*(cy-ay)-(by-ay)*(cx-ax))>=-1e-7));
test('resource artwork atlas uses the exact four cells; missing and non-square sheets handled',()=>{
 assert.deepEqual(resourceArtCell('grain',800,600),{sx:0,sy:0,sw:400,sh:300});
 assert.deepEqual(resourceArtCell('ore',800,600),{sx:400,sy:0,sw:400,sh:300});
 assert.deepEqual(resourceArtCell('gems',800,600),{sx:0,sy:300,sw:400,sh:300});
 assert.deepEqual(resourceArtCell('fish',800,600),{sx:400,sy:300,sw:400,sh:300});
 assert.equal(resourceArtCell('unknown',800,600),null);assert.equal(resourceArtCell('__proto__',800,600),null);
 assert.equal(resourceArtCell('grain',0,0),null);
});
test('true resource square fits reserved hex; exact hit matches drawn art, tiny art retains expanded tap radius',()=>{
 for(const r of [15,22,35,48,78]){
  const cx=145,cy=240,spot=resourceBadgeSlot(cx,cy,r,Math.min(22,Math.max(7,r*.40)),cx-r*.27,cy+r*.16,[]);
  const g=resourceArtGeometry(spot.x,spot.y,spot.br);assert(inside(cx,cy,r,g.draw));
  assert(preciseResourceHit(g,spot.x,spot.y));assert(preciseResourceHit(g,g.draw.x,g.draw.y));
  assert(!preciseResourceHit(g,g.exact.x-1,g.exact.y-1));assert(g.r>=8);
 }
 const tiny=resourceArtGeometry(0,0,3);assert(tiny.draw.w<5);assert(tiny.r===8);assert(preciseResourceHit(tiny,0,0));assert(!preciseResourceHit(tiny,8,8));
});
test('map cache invokes actual G.yields once per seen tile, resets state/map/rule source, never requests fog',()=>{
 const s=G.newWorld(824199),map=G.campaignMap(s),seen=s.explored,unknown=map.find(t=>!seen.includes(t.i)).i,k=seen[0];
 let calls=0;const cache=createTileYieldCache((state,tiles,tile)=>{calls++;return G.yields(E,state,tiles,tile)});
 cache.update(s,map,E.source);
 assert.equal(cache.get(unknown),null);assert.equal(calls,0);
 const expected=G.yields(E,s,map,k);assert.deepEqual(cache.get(k),expected);assert.equal(calls,1);
 for(let frame=0;frame<120;frame++){cache.update(s,map,E.source);for(const t of seen)assert.deepEqual(cache.get(t),G.yields(E,s,map,t))}
 assert.equal(calls,seen.length);
 cache.update(s,map,E.source+' updated');assert.deepEqual(cache.get(k),expected);assert.equal(calls,seen.length+1);
 const changed=G.clone(s);changed.techs=[...changed.techs,'irrigation'];changed.improvements[k]='farm';
 cache.update(changed,map,E.source);assert.deepEqual(cache.get(k),G.yields(E,changed,map,k));assert.equal(calls,seen.length+2);
 const other=map.slice();cache.update(changed,other,E.source);cache.get(k);assert.equal(calls,seen.length+3);
});
test('one recognizable mark and exact numeric amount for each nonzero yield',()=>{
 assert.equal(new Set(YIELD_COLORS).size,3);assert.deepEqual(YIELD_SHAPES,['leaf','hammer','coin']);
 const simple=yieldNumberRow([3,2,1],40);assert.deepEqual(simple.entries.map(e=>[e.kind,e.text]),[[0,'3'],[1,'2'],[2,'1']]);
 assert.equal(yieldNumberRow([0,0,0],40).width,0);assert.deepEqual(yieldNumberRow([10,2.5,-1],40).entries.map(e=>e.text),['10','2.5','-1']);
 const s=G.newWorld(824199),map=G.campaignMap(s);
 for(const k of s.explored){const actual=G.yields(E,s,map,k),r=yieldNumberRow(actual,40);for(let i=0;i<3;i++){assert.equal(Number(r.entries.find(e=>e.kind===i)?.text??0),actual[i])}}
});
test('portrait scale hides low-zoom clutter but selected tile yields remain readable; labels stay inside and avoid artwork',()=>{
 assert(!yieldReadableScale(15));assert(!yieldReadableScale(22));assert(!yieldReadableScale(22,false,true));assert(yieldReadableScale(26,false,true));assert(yieldReadableScale(30,true));assert(yieldReadableScale(32));
 for(const r of [22,30,40,60,78]){
  const cx=193,cy=300,res={x:cx-13,y:cy+r*.3-10,w:26,h:20,resource:true};
  const slot=yieldNumberSlot(cx,cy,r,[3,2,1],[res]);if(r<=40&&!slot){assert(yieldNumberSlot(cx,cy,r,[1,0,0],[]));}else{assert(slot);assert(inside(cx,cy,r,slot));assert.equal(overlap(slot,res),0);}
  const crowded=yieldNumberSlot(cx,cy,r,[5,3,2],[{x:cx-r,y:cy-r,w:2*r,h:2*r}]);assert.equal(crowded,null,'omit yields rather than cover any occupied silhouette');
 }
 assert.equal(yieldNumberSlot(0,0,40,[0,0,0]),null);
});
test('actual map pointer events inspect food quantities, preserve resource taps and preview/move through artwork',async()=>{
 const calls=[],draws=[],fillColors=[],paintOrder=[],pips=[],orders=[],routes=[],contexts=[],on={};let picked=null;
 const ctx=new Proxy({
  fillStyle:'',arc(){},fill(){},fillText(text,x,y){paintOrder.push('text:'+text);if(YIELD_COLORS.includes(this.fillStyle)){paintOrder.push('yield');fillColors.push([this.fillStyle,text]);if(this.fillStyle===YIELD_COLORS[0])pips.push({x:x+2,y})}},drawImage(img,...args){if(img?.src?.includes('map-resources-v109'))draws.push(args)},
  measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})
 },{get:(o,k)=>k in o?o[k]:()=>{}});
 const overlay=new Proxy({measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:390,height:844,left:0,top:0,right:390,bottom:844};
 const canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener:(k,f)=>{on[k]=f},setPointerCapture(){},insertAdjacentElement(){}};
 class TestImage{set src(v){this.url=v;this.complete=v.includes('map-resources-v109');if(this.complete){this.naturalWidth=512;this.naturalHeight=512}}get src(){return this.url||''}}
 const globals={Image:TestImage,Path2D:class{moveTo(){}lineTo(){}closePath(){}},matchMedia:()=>({matches:true,addEventListener(){}}),devicePixelRatio:2,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>({style:{},getContext:()=>overlay,setAttribute(){},animate:()=>({play(){},pause(){}})})},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const s=G.clone(G.newWorld()),unit={...s.units[0],id:99,type:'scout'},known=G.id(5,9),hidden=G.id(6,9),map=G.makeMap(s.seed).map(t=>({...t,terrain:'grass',resource:t.i===known?'grain':t.i===hidden?'fish':null,site:false}));
  // Grass/no-resource must be represented by the exact empty string used by game rules.
  for(const t of map)if(!t.resource)t.resource='';
  s.explored=[known];s.rivals=[];s.cities=[];s.units=[];
  const view=mountMap(canvas,{resource:k=>picked=k,yield:k=>orders.push(['yield',k]),select:k=>orders.push(['move',k]),context:t=>contexts.push(t),route:k=>{routes.push(k);return [hidden,k]},tileYields:(snapshot,tiles,k)=>{calls.push(k);return G.yields(E,snapshot,tiles,k)},yieldVersion:()=>E.source},null);
  view.update(s,map,-1,null);view.center(known);view.zoom(1.45);draws.length=0;fillColors.length=0;pips.length=0;view.draw();
  assert.equal(view.getMode(),'landscape');assert.deepEqual(calls,[],'normal landscape performs no yield rule reads');assert.equal(draws.length,1,'resources remain visible');assert.equal(pips.length,0);
  view.setMode('yields');draws.length=0;fillColors.length=0;pips.length=0;view.draw();
  assert.deepEqual(calls,[known]);assert.equal(draws.length,1);assert.deepEqual(draws[0].slice(0,4),[0,0,256,256]);
  const expected=G.yields(E,s,map,known);assert.deepEqual(YIELD_COLORS.map(c=>Number(fillColors.find(x=>x[0]===c)?.[1]??0)),expected);
  const [, , , , x,y,w,h]=draws[0],event={button:0,pointerId:1,pointerType:'touch',clientX:x+w/2,clientY:y+h/2};
  on.pointerdown(event);on.pointerup(event);assert.equal(picked,known);
  assert(pips.length>0);const food={...event,clientX:pips[0].x,clientY:pips[0].y};
  on.pointerdown(food);on.pointerup(food);assert.deepEqual(orders,[['yield',known]]);
  // A real held pointer opens the ordinary tile context and does not click/move on release.
  on.pointerdown(food);await new Promise(r=>setTimeout(r,550));on.pointerup(food);
  assert.deepEqual(contexts,[{kind:'yield',tile:known}]);assert.deepEqual(orders,[['yield',known]]);
  view.draw();assert.deepEqual(calls,[known]);
  // Mouse hover and touch press over the visible resource now preview the same
  // legal destination; release dispatches the movement, not resource inspection.
  view.update(s,map,-1,null,new Map([[known,1]]));
  on.pointermove({...event,pointerType:'mouse',pointerId:2});
  assert.deepEqual(routes,[known]);on.pointerleave();
  on.pointerdown(event);assert.deepEqual(routes,[known,known]);
  on.pointerup(event);assert.deepEqual(orders.at(-1),['move',known]);
  on.pointerdown(food);assert.deepEqual(routes,[known,known,known]);on.pointerup(food);
  assert.deepEqual(orders.at(-1),['move',known]);
  // Non-reachable art still has the old inspect behaviour.
  view.update(s,map,-1,null,new Map([[hidden,1]]));
  routes.length=0;picked=null;on.pointermove({...event,pointerType:'mouse',pointerId:2});
  assert.deepEqual(routes,[]);on.pointerdown(event);on.pointerup(event);assert.equal(picked,known);
  // Moving and stationary miniatures always paint over the ground yields.
  const occupied=G.clone(s);occupied.units=[{...unit,tile:known}];occupied.explored=[known,hidden];
  view.update(occupied,map,known,unit.id);view.center(known);paintOrder.length=0;view.draw();
  const figure=paintOrder.indexOf('text:⌖'),lastYield=paintOrder.lastIndexOf('yield');
  assert(figure>=0,'unit fallback rendered');assert(lastYield>=0,'nearby visible yields rendered');assert(lastYield<figure,'all yield ground quantities precede the unit drawing');
  view.setMode('landscape');paintOrder.length=0;view.draw();assert(!paintOrder.includes('yield'),'switching back removes all quantities');
  view.setMode('tactical');paintOrder.length=0;view.draw();assert(!paintOrder.includes('yield'),'tactical movement view also stays clear');
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});

test('legend labels and shapes agree with the renderer and remain discoverable without opening the map key',()=>{
 const html=readFileSync(new URL('index.html',import.meta.url),'utf8'),css=readFileSync(new URL('style.css',import.meta.url),'utf8');
 assert.match(html,/id="yield-legend" hidden[^>]*>.*Food.*Production.*Gold/);assert.match(html,/id="yield-toggle"[^>]*aria-pressed="false"/);assert.match(css,/#yield-legend\{position:absolute;top:calc\(var\(--chrome-bottom, 120px\) \+ 5px\)/,'legend is below the measured mast/HUD/tabs, not on the absolute canvas origin');
 assert.match(html,/green leaf food, copper hammer production, gold coin gold/);
 for(const [name,color] of ['food','production','gold'].map((n,k)=>[n,YIELD_COLORS[k]]))assert(css.match(new RegExp('\\.yield-'+name+'\\{[^}]*'+color)));
 const marks=[];const ctx=new Proxy({fillStyle:'',strokeStyle:'',fill(){marks.push(this.fillStyle)},stroke(){marks.push(this.strokeStyle)},arc(){marks.push('coin')},quadraticCurveTo(){marks.push('leaf')},lineTo(){marks.push('hammer')}},{get:(o,k)=>k in o?o[k]:()=>{}});
 for(let i=0;i<3;i++)drawYieldMark(ctx,i,10,10,8);
 assert(marks.includes('leaf'));assert(marks.includes('hammer'));assert(marks.includes('coin'));for(const color of YIELD_COLORS)assert(marks.includes(color));
});

test('yield inspection reuses named game yields without new persistent chrome and keeps context orders',()=>{
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8');
 assert.match(js,/yield:inspectYieldTile/);
 assert.match(js,/function inspectYieldTile\(tile\)[\s\S]*?resourceSelection=tile;selected=tile;unitId=null;cityId=null;moving=false/);
 assert.match(js,/t.kind==='yield'\?'Tile yields: ':'/);
 assert.match(js,/y\[0\]\+' food · '\+y\[1\]\+' production · '\+y\[2\]\+' gold/);
 assert.match(js,/entry\('Move '\+G.unitTitle\(chosen\)\+' here/);
})

test('exact labelled selected tile and city income strips replace the always-on overlay',()=>{
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8');
 assert.match(js,/function yieldStrip\(values,city=false\)/);assert.match(js,/y\?yieldStrip\(y\)/);
 assert.match(js,/yieldStrip\(\[e.food,e.prod,e.gold,e.science\],true\)/);
 assert.match(js,/\$\('yield-legend'\).hidden=mapMode!=='yields'/);
 assert.match(js,/case 'toggle-yields':case 'map-style'/);
});

test('native-density vector labels use the same exact slot positions, shapes and quantities',async()=>{
 const {yieldVectorRow}=await import('./map-view.js');
 const slot=yieldNumberSlot(120,150,44,[3,2,0],[]);
 assert(slot);const markup=yieldVectorRow(slot),numbers=[...markup.matchAll(/<text x="([^"]+)" y="([^"]+)"[^>]*>([^<]+)<\/text>/g)];
 assert.deepEqual(numbers.map(x=>x[3]),slot.row.entries.map(e=>e.text));
 assert.deepEqual(numbers.map(x=>Number(x[1])),slot.row.entries.map(e=>slot.cx-slot.row.width/2+e.textX));
 assert(numbers.every(x=>Number(x[2])===slot.cy));assert(!markup.includes('<circle'));assert.match(markup,/<rect[^>]+fill-opacity=".70"/);assert(!markup.includes('paint-order'));assert(markup.includes(YIELD_COLORS[0])&&markup.includes(YIELD_COLORS[1]));
});
