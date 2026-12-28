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
