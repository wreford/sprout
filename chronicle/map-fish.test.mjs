import test from 'node:test';
import assert from 'node:assert/strict';
import {fishSchools,fishSchoolFrames,MAX_SHOALS,createFishLayer} from './map-fish.js';
const map=Array.from({length:12},()=>({terrain:'water'}));
const visible=map.map((_,i)=>i),seen=new Set(visible),pos=i=>[70+(i%4)*96,60+Math.floor(i/4)*80];
const cfg={visible,seen,map,pos,r:50,w:480,h:320,seed:42};
test('shoals are deterministic, bounded, and native-size silhouettes',()=>{
 const a=fishSchools(cfg);assert.equal(a.length,2);assert.deepEqual(a,fishSchools(cfg));
 assert.equal(fishSchools({...cfg,w:1280}).length,MAX_SHOALS);assert.equal(fishSchools({...cfg,r:22}).length,0);
 for(const s of a){assert(s.size<=42);assert(s.travel<=15);const frames=fishSchoolFrames(s);assert.equal(frames[0].opacity,0);assert.equal(frames.at(-1).opacity,0);assert(frames.some(f=>f.opacity>.7));assert(frames.some(f=>f.transform.includes('scaleX(-1)')))}
});
test('fish never sample unknown terrain or overlap ships, sites, resources or chrome',()=>{
 const local=map.map(t=>({...t}));local[0]={terrain:'grass'};local[1]={terrain:'water',resource:'fish'};local[2]={terrain:'water',site:'ruins'};
 const subset=new Set([0,1,2,3,4,5,6]);const proxy=new Proxy(local,{get(t,k){if(/^\d+$/.test(k)&&!subset.has(+k))throw Error('read unseen');return t[k]}});
 const a=fishSchools({...cfg,map:proxy,seen:subset,excluded:new Set([3]),obstacles:[{x:0,y:110,w:150,h:70},{x:150,y:110,w:45,h:70}]});
 assert(a.every(s=>s.tile===6));assert.equal(a.length,1);
});
test('missing DOM safely disables decoration',()=>{const l=createFishLayer({});l.show([]);l.hide()});
