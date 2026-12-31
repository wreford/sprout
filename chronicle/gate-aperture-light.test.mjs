import test from 'node:test';
import assert from 'node:assert/strict';
import {gatePlaceGeometry,paintGateAperture,gateLightSample,gateApertureMask,gateVeilFrames,gateMoteFrames,createGateLightLayer,MAX_ANIMATED_GATE_APERTURES} from './gate-places.js';
const p={...gatePlaceGeometry(160,150,43,'gate-forest-v188.webp','awakened'),tile:37,status:'awakened',art:'gate-forest-v188.webp',clip:[[160,150],[160,98.4]]};
test('actual measured oval, known hexes and solid occupied rectangles form a fixed alpha mask',()=>{
 const o={x:p.cx-3,y:p.cy-2,w:6,h:4},far={x:500,y:500,w:20,h:20},m=gateApertureMask(p,[o,far]);
 assert(m.includes('maskUnits="userSpaceOnUse"'));assert(m.includes('fill="black"'));assert.equal((m.match(/<rect/g)||[]).length,1);
 assert.equal((m.match(/M/g)||[]).length>=2,true);
 assert(m.includes('width="10" height="8"'));assert(!m.includes('500'));
 assert.equal((gateApertureMask({...p,clip:[p.clip[0]]},[]).match(/Z/g)||[]).length,1);
 const samples=gateLightSample([p,{...p,tile:1,status:'dormant'},{...p,tile:2,status:'waiting'},{...p,tile:3,status:'visited'}],[o],p.r,320,568);
 assert.deepEqual(samples.nodes.map(n=>n.tile),[37]);assert.deepEqual(samples.clear,[o]);
});
test('aurora and luminous motes animate only compositable transforms/opacity without changing fixed mask',()=>{
 const veil=gateVeilFrames(),motes=gateMoteFrames();
 assert(veil.every(k=>Object.keys(k).sort().join(',')==='opacity,transform'));
 assert(motes.every(k=>Object.keys(k).sort().join(',')==='offset,opacity,transform'));
 assert.deepEqual(veil[0],veil.at(-1));assert.equal(motes[0].opacity,0);assert.equal(motes.at(-1).opacity,0);
 assert(new Set(veil.map(k=>k.transform)).size>=3);assert(new Set(motes.map(k=>k.transform)).size>=4);
});
test('bounded local faces reuse DOM, independent timings and clipped state palette; hide pauses and background stays quiet',()=>{
 const events=[],animations=[];
 const make=()=>({style:{},dataset:{},children:[],classList:{add(){}},setAttribute(k,v){this[k]=v},append(...n){this.children.push(...n)},animate(keys,options){const a={keys,options,state:'running',play(){this.state='running'},pause(){this.state='paused'},cancel(){this.state='cancelled'}};animations.push(a);return a}});
 const doc={hidden:false,createElement:make,createElementNS:make},canvas={ownerDocument:doc,insertAdjacentElement:(where,n)=>events.push([where,n])},fx=createGateLightLayer(canvas),many=Array.from({length:10},(_,i)=>({...p,tile:i, status:i%2?'restored':'awakened'})),s={nodes:many,clear:[]};
 fx.show(s,393,700,3);assert.equal(events.length,1);const layer=events[0][1];assert.equal(layer.style.pointerEvents,'none');assert.equal(layer['aria-hidden'],'true');
 assert.equal(layer.children.length,3);assert.equal(animations.length,6);assert(layer.children.every(n=>n.style.maskImage.includes('data:image/svg+xml')&&n.style.borderRadius==='50%'&&n.children.length===2));assert(layer.children[1].children[0].innerHTML.includes('#bc9df6'));
 fx.show(s,393,700,3);assert.equal(animations.length,6);fx.hide();assert(animations.every(a=>a.state==='paused'));assert.equal(layer.style.visibility,'hidden');
 fx.show(s,393,700,3);assert(animations.every(a=>a.state==='running'));
 doc.hidden=true;fx.show(s,393,700,3);assert(animations.every(a=>a.state==='paused'));doc.hidden=false;
 fx.show({...s,clear:[{x:p.cx,y:p.cy,w:5,h:5}]},1280,800,2);assert.equal(layer.children.length,MAX_ANIMATED_GATE_APERTURES);assert.equal(animations.length,6+MAX_ANIMATED_GATE_APERTURES*2);assert(animations.slice(0,6).every(a=>a.state==='cancelled'));assert(animations.slice(6).every(a=>a.state==='running'));
 assert(decodeURIComponent(layer.children[0].style.maskImage).includes('fill="black"'));
 fx.show({nodes:[{...p,status:'visited'}],clear:[]},1280,800,2);assert.equal(layer.style.visibility,'hidden');
});

test('only a ready gate has an opaque deep-space base; quiet ruins remain see-through',()=>{
 const fills=[],ctx=new Proxy({fill(){fills.push(this.fillStyle)},createRadialGradient(){return {addColorStop(){}}}},{get:(o,k)=>k in o?o[k]:()=>{}});
 paintGateAperture(ctx,p);assert.equal(fills[0],'#092e3d');
 fills.length=0;paintGateAperture(ctx,{...p,status:'restored'});assert.equal(fills[0],'#292640');
 fills.length=0;paintGateAperture(ctx,{...p,status:'restoration'});assert.equal(fills[0],'#46301c');
 fills.length=0;paintGateAperture(ctx,{...p,status:'dormant'});assert.equal(typeof fills[0],'object');
 fills.length=0;paintGateAperture(ctx,{...p,status:'waiting'});assert.equal(typeof fills[0],'object');
 fills.length=0;paintGateAperture(ctx,{...p,status:'visited'});assert.equal(fills.length,0);
});
