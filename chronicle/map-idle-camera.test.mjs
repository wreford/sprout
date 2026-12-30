import test from 'node:test';import assert from 'node:assert/strict';
import {createMapIdleCamera} from './map-idle-camera.js';
test('ground stays anchored; a single scene parent supports independent overlays without animation',()=>{
 let animationCalls=0,listenerCalls=0,timerCalls=0;
 const scene={append(c){c.parentElement=this},animate(){animationCalls++}};
 const doc={createElement(){return scene},addEventListener(){listenerCalls++},defaultView:{setTimeout(){timerCalls++}}};
 const frame={classList:{contains:v=>v==='map-frame'},insertBefore(n,c){assert.equal(n,scene);assert.equal(c,canvas)}},canvas={parentElement:frame,ownerDocument:doc};
 const camera=createMapIdleCamera(canvas);assert.equal(canvas.parentElement,scene);assert.equal(scene.className,'map-scene');
 for(let i=0;i<60;i++){camera.activity();camera.refresh()}
 assert.equal(animationCalls,0);assert.equal(listenerCalls,0);assert.equal(timerCalls,0);
});
test('a nonmap canvas has a safe no-motion adapter',()=>{
 const c=createMapIdleCamera({});assert.doesNotThrow(()=>{c.activity();c.refresh()});
});
