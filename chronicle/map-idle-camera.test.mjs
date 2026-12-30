import test from 'node:test';import assert from 'node:assert/strict';
import {createMapIdleCamera,IDLE_CAMERA_DELAY,IDLE_CAMERA_PERIOD} from './map-idle-camera.js';
function fixture(){
 const events=new Map(),timers=new Map();let serial=0,observer=null,blocked=false,plays=0,pauses=0,keys,options;
 const add=(scope)=>(name,fn)=>events.set(scope+':'+name,fn);
 const animation={id:'',playState:'idle',pending:false,currentTime:null,play(){plays++;this.playState='running'},pause(){pauses++;this.playState='paused'}};
 const scene={animate(k,o){keys=k;options=o;return animation},append(c){c.parentElement=this}};
 const win={setTimeout(fn,ms){assert.equal(ms,IDLE_CAMERA_DELAY);timers.set(++serial,fn);return serial},clearTimeout(i){timers.delete(i)},addEventListener:add('win'),MutationObserver:class{constructor(fn){observer=fn}observe(){}}};
 const doc={defaultView:win,hidden:false,createElement(){return scene},addEventListener:add('doc')};
 const frame={classList:{contains:v=>v==='map-frame'},insertBefore(node,c){assert.equal(node,scene);assert.equal(c,canvas)}},canvas={parentElement:frame,ownerDocument:doc};
 const app={inert:false,dataset:{screen:'orders',moving:'false',cameraBusy:'false'}},dialog={open:false},reduced={matches:false,addEventListener:add('reduce')};
 const camera=createMapIdleCamera(canvas,{app,dialog,reduced,blocked:()=>blocked}),fire=(scope,name,e={})=>events.get(scope+':'+name)(e),tick=()=>{for(const [id,fn] of [...timers]){timers.delete(id);fn()}};
 return {camera,animation,scene,canvas,doc,app,dialog,reduced,timers,fire,tick,observe:()=>observer(),block:v=>{blocked=v;camera.refresh()},keys,options,counts:()=>({plays,pauses})}
}
test('idle camera is bounded transform only and rests until delay, freezing exact offset through a touch/pinch',()=>{
 const f=fixture(),{animation}=f;assert.equal(f.canvas.parentElement,f.scene);assert.equal(animation.id,'map-idle-camera');assert.equal(animation.playState,'paused');assert.equal(f.options.duration,IDLE_CAMERA_PERIOD);assert.equal(f.options.iterations,Infinity);assert(f.keys.every(k=>/^translate3d\(/.test(k.transform)&&!k.opacity));
 assert.equal(f.timers.size,1);f.tick();assert.equal(animation.playState,'running');animation.currentTime=2980;
 f.fire('doc','pointerdown',{pointerId:1});assert.equal(animation.playState,'paused');assert.equal(animation.currentTime,2980);assert.equal(f.timers.size,0);
 f.fire('doc','pointerdown',{pointerId:2});f.fire('doc','pointerup',{pointerId:1});assert.equal(f.timers.size,0);f.tick();assert.equal(animation.playState,'paused');
 f.fire('doc','pointercancel',{pointerId:2});assert.equal(f.timers.size,1);f.tick();assert.equal(animation.playState,'running');assert.equal(animation.currentTime,2980);
});
test('ordering, dialogs, actual presentation, background, hidden views and reduced motion cannot restart drift',()=>{
 const f=fixture(),{animation,app,dialog,reduced,doc}=f;f.tick();
 for(const [set,unset] of [[()=>app.dataset.moving='true',()=>app.dataset.moving='false'],[()=>app.dataset.cameraBusy='true',()=>app.dataset.cameraBusy='false'],[()=>dialog.open=true,()=>dialog.open=false],[()=>app.dataset.screen='cities',()=>app.dataset.screen='orders'],[()=>app.inert=true,()=>app.inert=false]]){
  set();f.observe();assert.equal(animation.playState,'paused');assert.equal(f.timers.size,0);f.tick();assert.equal(animation.playState,'paused');unset();f.observe();f.tick();assert.equal(animation.playState,'running')
 }
 f.block(true);f.tick();assert.equal(animation.playState,'paused');f.block(false);f.tick();assert.equal(animation.playState,'running');
 doc.hidden=true;f.fire('doc','visibilitychange');assert.equal(animation.playState,'paused');doc.hidden=false;f.fire('doc','visibilitychange');f.tick();assert.equal(animation.playState,'running');
 animation.currentTime=10500;reduced.matches=true;f.fire('reduce','change');f.tick();assert.equal(animation.playState,'paused');assert.equal(animation.currentTime,0);assert.equal(f.timers.size,0)
});
