import test from 'node:test';import assert from 'node:assert/strict';import {createMapMotionPreference,MAP_MOTION_QUERY} from './map-motion-preference.js';
function fixture(initial=false){
 let display=initial?'none':'block',change,observe,observed,inserted;
 const media={matches:initial,addEventListener(type,fn){assert.equal(type,'change');change=fn}};
 class ResizeObserver{constructor(fn){observe=fn}observe(el){observed=el}}
 const doc={defaultView:{matchMedia(q){assert.equal(q,MAP_MOTION_QUERY);return media},ResizeObserver,getComputedStyle(){return {display}}},createElement(){return {style:{},setAttribute(){}}}};
 const canvas={ownerDocument:doc,insertAdjacentElement(where,sentinel){assert.equal(where,'afterend');inserted=sentinel}};
 return {canvas,media,native(value){media.matches=value;change({matches:value})},css(value){display=value?'none':'block';observe()},observed:()=>observed,inserted:()=>inserted};
}
test('one passive sentinel delivers missing media events, deduplicates native reports and restores',()=>{
 const f=fixture(),pref=createMapMotionPreference(f.canvas),seen=[],listener=e=>seen.push(e.matches);
 pref.addEventListener('change',listener);assert.equal(pref.matches,false);assert.equal(f.inserted(),f.observed());assert.equal(f.inserted().className,'map-motion-sentinel');
 f.css(true);assert.equal(pref.matches,true);f.native(true);f.css(true);assert.deepEqual(seen,[true]);
 f.css(false);assert.equal(pref.matches,false);f.native(false);assert.deepEqual(seen,[true,false]);pref.removeEventListener('change',listener);f.css(true);assert.equal(pref.matches,true);assert.deepEqual(seen,[true,false]);
});
test('initial reduced preference is honored before observer dispatch',()=>{const f=fixture(true),pref=createMapMotionPreference(f.canvas);assert.equal(pref.matches,true);f.css(true);assert.equal(pref.matches,true)});
