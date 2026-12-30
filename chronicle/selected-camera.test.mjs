import test from 'node:test';
import assert from 'node:assert/strict';
import {selectedCameraNudge,mountMap} from './map-view.js';
import * as G from './game-model.js';

test('the camera only nudges an already visible figure when its destination would be clipped',()=>{
 const old={x:100,y:100,w:30,h:48},width=320,height=568;
 const chrome=[{x:0,y:0,w:320,h:70},{x:0,y:480,w:320,h:88},{x:270,y:100,w:50,h:40}];
 assert.equal(selectedCameraNudge(old,{x:150,y:150,w:30,h:48},width,height,chrome),null);
 assert.deepEqual(selectedCameraNudge(old,{x:300,y:200,w:30,h:48},width,height,chrome),{dx:-15,dy:0});
 assert.deepEqual(selectedCameraNudge(old,{x:120,y:475,w:30,h:48},width,height,chrome),{dx:0,dy:-48});
 assert.equal(selectedCameraNudge(old,{x:300,y:200,w:30,h:48},width,height,chrome,true),null);
 assert.equal(selectedCameraNudge({...old,x:-100},{x:300,y:200,w:30,h:48},width,height,chrome),null);
 assert.equal(selectedCameraNudge({...old,y:490},{x:300,y:200,w:30,h:48},width,height,chrome),null);
 assert.equal(selectedCameraNudge(old,{x:300,y:200,w:400,h:48},width,height,chrome),null);
});

test('real renderer gently follows only selected Atlas, respects manual zoom and reduced motion',()=>{
 let now=100,reduced=false,labels=[];
 const ctx=new Proxy({fillText:(name,x,y)=>labels.push({name,x,y}),measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:320,height:568,left:0,top:0,right:320,bottom:568},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 const chrome=[{getBoundingClientRect:()=>({left:270,right:320,top:90,bottom:360,width:50,height:270})}];
 const globals={performance:{now:()=>now},Image:class{},Path2D:class{moveTo(){}lineTo(){}closePath(){}},matchMedia:()=>({get matches(){return reduced}}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>chrome,createElement:()=>canvas},requestAnimationFrame:()=>1};
 const saved=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const [a,b,c,d]=[5,6,7,8].map(x=>G.id(x,8)),before=G.clone(G.newWorld()),map=G.makeMap(before.seed).map(t=>({...t,terrain:'grass'}));
  before.explored=map.map(t=>t.i);before.units=[{id:901,type:'traveler',tile:a,mp:3,hp:100},{id:902,type:'builder',tile:a,mp:2}];before.rivals=[];
  const after=G.clone(before);after.units[0].tile=d;after.units[1].tile=b;
  const traces=[{unit:901,tiles:[a,b,c,d]},{unit:902,tiles:[a,b]}];
  const v=mountMap(canvas,{},null);v.setMode('tactical');
  const read=()=>{labels=[];v.draw();return labels.find(x=>x.name==='AT')};
  const prep=(selected=901)=>{v.clearMotion();v.update(before,map,a,selected);v.center(a);v.update(after,map,d,selected)};
  prep();const off=read();assert(off&&off.x>270);
  v.animateFriendlies(traces,before,false);assert(v.isAnimating());
  now+=200;const mid=read();assert(mid&&mid.x<off.x);
  now+=2000;const on=read();assert(!v.isAnimating());assert(on&&on.x>0&&on.x<270,'selected traveler clears map controls');assert(Math.abs(on.x-160)>10,'minimal pan, not recenter');
  prep();v.zoom(1);const manual=read();v.animateFriendlies(traces,before,false);now+=2000;assert.equal(read().x,manual.x,'user zoom stays in control');
  reduced=true;prep();const instantBefore=read();v.animateFriendlies(traces,before,false);assert(!v.isAnimating());assert(read().x<instantBefore.x);
  prep(902);const other=read();v.animateFriendlies(traces,before,false);assert.equal(read().x,other.x,'unselected traveler does not pull camera');
 }finally{for(const [k,v] of Object.entries(saved))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});
