import test from 'node:test';
import assert from 'node:assert/strict';
import {compactCityLabel,resourceBadgeSlot,hexEdge} from './map-view.js';

function overlap(a,b,gap=0){return a.x+a.w+gap>b.x&&a.x-gap<b.x+b.w&&a.y+a.h+gap>b.y&&a.y-gap<b.y+b.h}
test('dense viewport preserves resource pins and bounded city labels',()=>{
 const obstacles=[{x:320,y:0,w:70,h:220},{x:0,y:0,w:390,h:45}],r=15;
 const pins=[];
 for(let row=4;row<23;row++)for(let col=1;col<14;col++){
  const x=(col+(row&1)*.5)*Math.sqrt(3)*r,y=row*1.2*r;
  if(x>370||y>500||(col+row)%3!==0)continue;
  const p=resourceBadgeSlot(x,y,r,6,x-r*.27,y+r*.22,obstacles);
  if(!p.mandatory)for(let j=0;j<6;j++){
   const [ax,ay,bx,by]=hexEdge(x,y,r,j);
   assert(Math.abs((bx-ax)*(p.y-ay)-(by-ay)*(p.x-ax))/Math.hypot(bx-ax,by-ay)>=p.br+1.99);
  }
  pins.push({x:p.x-p.br-1,y:p.y-p.br-1,w:p.br*2+2,h:p.br*2+2});
 }
 const occupied=[...obstacles,...pins];let full=0,compact=0;
 for(let row=5;row<23;row+=3)for(let col=2;col<13;col+=3){
  const x=(col+(row&1)*.5)*Math.sqrt(3)*r,y=row*1.2*r;
  const maxShift=22;
  let width=108,height=35,p=compactCityLabel(x,y,width,height,390,500,occupied,maxShift);
  if(p)full++;
  else{width=30;height=26;p=compactCityLabel(x,y,width,height,390,500,occupied,maxShift);if(p)compact++}
  if(!p)continue;
  assert(Math.hypot(p.x-x,p.y-y)<=maxShift);
  const box={x:p.x-width/2,y:p.y-height/2,w:width,h:height};
  assert(!occupied.some(o=>overlap(box,o,3.99)));
  occupied.push(box);
 }
 assert(full+compact>6,JSON.stringify({full,compact}));assert(compact>0);
});
test('labels never jump away from their city just to fit a crowded viewport',()=>{
 const clutter=[{x:10,y:10,w:220,h:220}];
 assert.equal(compactCityLabel(90,90,100,30,390,600,clutter,30),null);
 assert.deepEqual(compactCityLabel(280,280,80,30,390,600,clutter,30),{x:280,y:280});
});

import {unitMapSize,unitStackOffset,figureScreenBoxes,cityEmblemPath} from './map-view.js';
test('city labels reserve actual figure silhouettes and health bars without changing feet',()=>{
 let placed=0;
 for(const r of [15,22,40,70]){
  const x=195,y=318,crowd=[{type:'traveler',hp:100},{type:'warrior',hp:72},{type:'scout',hp:100}],n=[15,12,4],boxes=[];
  for(const [i,u] of crowd.entries()){
   const [ox,oy]=unitStackOffset(i,crowd.length,true),f={u,x:x+ox*r,y:y+oy*r,rr:Math.max(9,r*.29),size:unitMapSize(r,3,true,i===0),n:n[i],active:i===0,embarked:false};
   const a=figureScreenBoxes(f,r,false);assert.ok(a.every(q=>q.w>0&&q.h>0));boxes.push(...a);
   assert.ok(Math.abs(f.x-x)<=.48*r+1e-6&&Math.abs(f.y-y)<=.32*r+1e-6);
  }
  for(const tactical of [false,true]){
   const f={u:crowd[0],x,y:y+r*.32,rr:Math.max(9,r*.34),size:unitMapSize(r,1,true,true),n:15,active:true,embarked:false};
   const occupied=[...boxes,...figureScreenBoxes(f,r,tactical)];
   const full={w:110,h:35},compact={w:30,h:26};
   const max=Math.max(28,r*1.55),at=compactCityLabel(x,y-r*.97,full.w,full.h,390,550,occupied,max);
   const mark=at||compactCityLabel(x,y-r*.97,compact.w,compact.h,390,550,occupied,max);
   if(mark){placed++;const dim=at?full:compact,box={x:mark.x-dim.w/2,y:mark.y-dim.h/2,...dim};assert(!occupied.some(o=>overlap(box,o,3.99)))}
  }
 }
 assert.ok(placed>=2);
 assert.notEqual(cityEmblemPath(-1),cityEmblemPath(0));
 for(let j=1;j<=12;j++)assert.notEqual(cityEmblemPath(-1),cityEmblemPath(j));
});
test('resource icon remains inside hex and avoids a figure where space exists',()=>{
 const r=48,x=150,y=150,body=figureScreenBoxes({u:{type:'scout'},x,y:y+5,rr:15,size:70,n:4,active:false},r);
 const p=resourceBadgeSlot(x,y,r,10,x-r*.27,y+r*.22,body);
 assert(!p.mandatory);assert(!body.some(o=>overlap({x:p.x-p.br,y:p.y-p.br,w:p.br*2,h:p.br*2},o,.99)));
});

test('the playable camera stays local on phone, desktop and oversized screen',async()=>{
 const {localMapMinRadius}=await import('./map-view.js');
 for(const [w,h] of [[320,568],[393,852],[1280,800],[2560,1440],[3840,2160]]){
  const r=localMapMinRadius(w,h);assert(w/(Math.sqrt(3)*r)<=12.000001);assert(h/(1.2*r)<=14.000001);
  assert(w<Math.sqrt(3)*15*r&&h<19*1.2*r,'cannot fit the smallest entire world');
 }
});

test('regional zoom reaches several times the local area, still bounded by actual geography',async()=>{
 const {localMapMinRadius,regionalMapMinRadius,regionalDetail}=await import('./map-view.js');
 const large={w:106,h:66},compact={w:15,h:19};
 for(const [w,h] of [[393,852],[1440,900],[2560,1440],[3840,2160]]){
  const r=regionalMapMinRadius(w,h,large),battle=localMapMinRadius(w,h);
  assert(r<battle*.58);assert(regionalDetail(r,w,h));assert(!regionalDetail(battle,w,h));
  assert(w/(Math.sqrt(3)*r)<=36.0001);assert(h/(1.2*r)<=34.0001);
  const c=regionalMapMinRadius(w,h,compact);
  assert(w<Math.sqrt(3)*15*c||h<19*1.2*c);
 }
});
