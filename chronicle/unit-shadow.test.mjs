import test from 'node:test';
import assert from 'node:assert/strict';
import {groundShadowAlpha,shadowPlacement,frontierShadowContacts,createUnitShadowCache,SHADOW_WIDTH,SHADOW_HEIGHT,SHADOW_X,SHADOW_Y,SHADOW_SIZE,SHADOW_PROJECTION,SHADOW_CACHE_LIMIT,SHADOW_CACHE_BYTES} from './unit-shadow.js';
test('projection fixes the contact point and sends the top down/right without moving body geometry',()=>{
 const [a,b,c,d,e,f]=SHADOW_PROJECTION,project=(x,y)=>[a*x+c*y+e,b*x+d*y+f];
 assert.deepEqual(project(0,0),[SHADOW_X,SHADOW_Y]);const top=project(0,-60);assert(top[0]>SHADOW_X&&top[1]>SHADOW_Y);
 for(const size of [26,52,79,120]){const p=shadowPlacement(100,200,size);assert.equal(p.x+SHADOW_X*size/SHADOW_SIZE,100);assert.equal(p.y+SHADOW_Y*size/SHADOW_SIZE,200)}
});
test('actual alpha silhouette controls cast and contact; far shape softens and empty remains empty',()=>{
 const raw=new Uint8Array(SHADOW_WIDTH*SHADOW_HEIGHT),at=(x,y)=>y*SHADOW_WIDTH+x;
 for(let y=SHADOW_Y;y<SHADOW_Y+18;y++)for(let x=SHADOW_X+(y-SHADOW_Y);x<SHADOW_X+(y-SHADOW_Y)+5;x++)raw[at(x,y)]=255;
 const shade=groundShadowAlpha(raw);assert(shade[at(SHADOW_X+2,SHADOW_Y)]>shade[at(SHADOW_X+16,SHADOW_Y+14)]);assert(shade[at(SHADOW_X+17,SHADOW_Y+14)]>0);assert.equal(shade[at(0,0)],0);assert(Math.max(...shade)<220);
 const empty=groundShadowAlpha(new Uint8Array(raw.length));assert(empty.every(x=>x===0))
});
test('bounded cache builds once per loaded silhouette, never rereads reused art; unavailable art is retried',()=>{
 let builds=0,reads=0,paints=0;const factory=(w,h)=>{builds++;return {getContext(){return {setTransform(){},getImageData(){reads++;const data=new Uint8ClampedArray(w*h*4);data[(SHADOW_Y*w+SHADOW_X)*4+3]=255;return {data}},putImageData(){}}}}};
 const cache=createUnitShadowCache(factory),paint=()=>{paints++;return true};
 assert.equal(cache.get('pending',()=>false),null);const one=cache.get('pending',paint);assert(one);assert.equal(cache.get('pending',paint),one);assert.equal(reads,1);assert.equal(paints,1);
 for(let i=0;i<70;i++)assert(cache.get('figure-'+i,paint));assert.equal(cache.size,SHADOW_CACHE_LIMIT);assert.equal(SHADOW_CACHE_BYTES,64*128*56*4);assert(builds===72&&reads===71);
});

test('frontier groups contact the ground at each original measured paw depth',()=>{
 const points=frontierShadowContacts('frontier-wolves');assert.equal(points.length,7);assert(points.some(p=>p.y<SHADOW_Y-10));assert(points.every(p=>p.x>0&&p.x<SHADOW_WIDTH&&p.y>=0&&p.y<SHADOW_HEIGHT));
 const blank=new Uint8Array(SHADOW_WIDTH*SHADOW_HEIGHT),shade=groundShadowAlpha(blank,SHADOW_WIDTH,SHADOW_HEIGHT,SHADOW_Y,points);
 for(const p of points)assert(shade[Math.round(p.y)*SHADOW_WIDTH+Math.round(p.x)]>90);
 assert.equal(shade[0],0);assert.equal(frontierShadowContacts('unknown').length,0)
});
