import test from 'node:test';
import assert from 'node:assert/strict';
import {createMiniBaseCache} from './map-view.js';

test('stable immutable state reuses one overview surface across selection and camera paints',()=>{
 let creates=0,paints=0;
 const cache=createMiniBaseCache(()=>({number:++creates}),()=>paints++);
 const s=Object.freeze({}),m=[];
 const image=cache.read(s,m);
 for(let i=0;i<100;i++){cache.invalidate(s,m);assert.equal(cache.read(s,m),image)}
 assert.equal(creates,1);assert.equal(paints,1);
});
test('new state/map and mutable drafts always rebuild reused overview surface',()=>{
 let paints=0;
 const cache=createMiniBaseCache(()=>({}),()=>paints++);
 const a=Object.freeze({}),b=Object.freeze({}),m=[],n=[];
 const image=cache.read(a,m);
 cache.invalidate(b,m); // also when hidden: do not retain old snapshot
 assert.equal(cache.read(b,m),image);
 assert.equal(cache.read(b,n),image);
 const mutable={};cache.read(mutable,n);cache.read(mutable,n);
 assert.equal(paints,5);
});
