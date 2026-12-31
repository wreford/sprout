import test from 'node:test';
import assert from 'node:assert/strict';
import {gatePlaceState,gatePlaceArt,revealedGatePlaces,gateLightSample,createGateLightLayer,gatePlaceGeometry,gateApertureHit,paintGateGround,paintGateAperture,MAX_LIT_GATES} from './gate-places.js';
import {DIMENSIONS} from './dimensions.js';
test('actual known site state, deterministic biome variant, visited or restored receipts',()=>{
 const world=DIMENSIONS[0].id,s={turn:12,pace:'marathon',units:[{id:1,type:'traveler',tile:3}],cities:[],traveler:{charge:2,anchor:1},attunedGates:[3,4],gatewayLinks:{3:world,4:DIMENSIONS[1].id},expeditions:[{world}],restoredGates:[4]};
 assert.equal(gatePlaceState(s,1),'dormant');assert.equal(gatePlaceState(s,3),'visited');assert.equal(gatePlaceState(s,4),'restored');
 assert.equal(gatePlaceState({...s,expeditions:[]},3),'awakened');
 assert.equal(gatePlaceState({...s,expeditions:[{world:DIMENSIONS[2].id,turn:11}]},3),'waiting');
 assert.equal(gatePlaceState({...s,expeditions:[{world:DIMENSIONS[2].id,turn:4}]},3),'awakened');
 assert.equal(gatePlaceState({...s,expeditions:[],traveler:{...s.traveler,charge:0}},3),'waiting');assert.equal(gatePlaceState({...s,campaign:{gate:1,stages:['discovery','network']}},3),'restoration');
 assert.equal(gatePlaceArt('desert','dormant'),'gate-sandstone-v188.webp');assert.equal(gatePlaceArt('forest','awakened'),'gate-forest-v188.webp');
 assert.equal(gatePlaceArt('forest','visited'),'ruin-chronolith-v188.webp');
 const map=[{site:true,terrain:'forest'},{site:true,terrain:'desert'},{site:false},{site:true,terrain:'grass'}],state={attunedGates:[]};
 const nodes=revealedGatePlaces({visible:[0,1,2,3],seen:new Set([0,2,3]),map,state,pos:k=>[k*100,0],r:40,w:100,h:100,adjacent:()=>[1,2]});
 assert.equal(nodes.length,1);assert.equal(nodes[0].tile,0);assert.deepEqual(nodes[0].clip,[[0,0],[200,0]]);
 assert.equal(nodes[0].size,43.2);assert.equal(nodes[0].cx,nodes[0].x);assert(gateApertureHit(nodes[0],nodes[0].cx,nodes[0].cy));assert(!gateApertureHit(nodes[0],nodes[0].x+nodes[0].r,nodes[0].y));assert.equal(nodes[0].art,'gate-forest-v188.webp');
});
test('only visible unspent gates animate; sample capped and nearby actual overlays masked',()=>{
 const places=Array.from({length:30},(_,tile)=>({...gatePlaceGeometry(150+tile,130,30),tile,status:tile===0?'visited':tile===1?'waiting':tile===2?'dormant':'awakened',clip:[[150+tile,130]]}));
 const obstacles=[{x:145,y:125,w:20,h:30},{x:500,y:500,w:10,h:10}],sample=gateLightSample(places,obstacles,30,320,568);
 assert.equal(sample.nodes.length,MAX_LIT_GATES);assert(!sample.nodes.some(p=>p.tile<=2));assert.deepEqual(sample.clear,[obstacles[0]]);
 assert.equal(gateLightSample(places,obstacles,15,320,568),null);
 let paints=0,masks=0,plays=0,pauses=0,insertions=0,animates=0;
 const ctx=new Proxy({clearRect(){paints++},fillRect(){if(ctx.globalCompositeOperation==='destination-out')masks++},save(){},restore(){ctx.globalCompositeOperation='source-over'},createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const layer={style:{},width:0,height:0,getContext:()=>ctx,setAttribute(){},animate(){animates++;return {play(){plays++},pause(){pauses++}}}};
 const prior=globalThis.document;globalThis.document={createElement:()=>layer};
 try{
  const canvas={insertAdjacentElement(){insertions++}},fx=createGateLightLayer(canvas);
  fx.show(sample,320,568,2);fx.show(sample,320,568,2);
  assert.equal(paints,1);assert.equal(insertions,1);assert.equal(animates,1);assert.equal(masks,1);assert.equal(plays,1);
  assert.equal(layer.style.pointerEvents,'none');assert.equal(layer.width,480);assert.equal(layer.height,852);
  fx.hide();assert.equal(pauses,1);assert.equal(layer.style.visibility,'hidden');fx.show(sample,320,568,2);assert.equal(paints,1);assert.equal(plays,2);
  fx.show({...sample,clear:[]},320,568,2);assert.equal(paints,2)
 }finally{if(prior===undefined)delete globalThis.document;else globalThis.document=prior}
});

test('new field adventure shows three unique monuments and refuge, not portals or uncharted objects',()=>{
 const targets=[{tile:1,id:'sun-seal'},{tile:2,id:'star-lens'},{tile:3,id:'hourglass'}];
 const state={cityless:{version:2,refuge:0,targets,recovered:[targets[0]]}};
 const map=Array.from({length:4},()=>({site:true,terrain:'forest'}));
 const sample=seen=>revealedGatePlaces({visible:[0,1,2,3],seen:new Set(seen),map,state,pos:k=>[40+k*60,80],r:40,w:320,h:200,adjacent:()=>[]});
 const nodes=sample([0,1,2,3]);
 assert.deepEqual(nodes.map(p=>p.art),['field-refuge-v219.webp','field-sun-seal-v219.webp','field-star-lens-v219.webp','field-hourglass-v219.webp']);
 assert.deepEqual(nodes.map(p=>p.status),['field','field-cleared','field','field']);
 assert.equal(nodes[0].cx,nodes[0].x);
 assert(nodes.every(p=>gateApertureHit(p,p.cx,p.cy)));
 assert.equal(gateLightSample(nodes,[],40,320,200),null);
 for(const p of nodes){paintGateGround({},p);paintGateAperture({},p)}
 assert.deepEqual(sample([0,2]).map(p=>p.tile),[0,2]);
});
