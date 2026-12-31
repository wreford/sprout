import test from 'node:test';import assert from 'node:assert/strict';import {terrainBlendMasks,terrainBlendWeights} from './terrain-continuity.js';
const near=(a,b)=>assert(Math.abs(a-b)<1e-10,JSON.stringify([a,b]));
test('actual shared edge and three-tile corners have identical material weights',()=>{
 const r=72,d=Math.sqrt(3)*r,x=d/2;
 for(let y=-r/2;y<=r/2;y+=r/20){
  const a=terrainBlendWeights(x,y,r),b=terrainBlendWeights(x-d,y,r);
  near(a[0],b[5]);near(a[2],b[0]);near(a[1],b[6]);near(a[3],b[4]);
  near(a.reduce((n,v)=>n+v,0),1);near(b.reduce((n,v)=>n+v,0),1);
 }
 const v=terrainBlendWeights(x,r/2,r);near(v[0],1/3);near(v[2],1/3);near(v[3],1/3);
 const centre=terrainBlendWeights(0,0,r);near(centre[0],1);
});
test('unknown or opposite shore participants are omitted symmetrically and never contribute hidden texture',()=>{
 const r=72,d=Math.sqrt(3)*r,x=d/2,y=r/2;
 const a=terrainBlendWeights(x,y,r,63&~(1<<2)),b=terrainBlendWeights(x-d,y,r,63&~(1<<3));
 near(a[3],0);near(b[4],0);near(a[0],.5);near(b[0],.5);near(a[0],b[5]);near(a[2],b[0]);
 for(const bits of [0,1,12,63]){
  const m=terrainBlendMasks(144,bits);for(let k=0;k<144*144;k++){assert.equal(m.reduce((n,a)=>n+a[k],0),255);for(let i=1;i<7;i++)if(!(bits&(1<<(i-1))))assert.equal(m[i][k],0)}
 }
});
test('cached raster geometry reproduces the analytical weights and stable quantization',()=>{
 const size=144,r=size/2;
 for(const bits of [0,1,3,8,12,31,42,63]){
  const masks=terrainBlendMasks(size,bits);
  for(let y=0;y<size;y+=7)for(let x=0;x<size;x+=11){
   const w=terrainBlendWeights(x+.5-r,y+.5-r,r,bits),v=Array.from(w,n=>Math.floor(n*255)),max=w.indexOf(Math.max(...w));v[max]+=255-v.reduce((n,a)=>n+a,0);
   assert.deepEqual(masks.map(m=>m[y*size+x]),v);
  }
 }
});
