import test from 'node:test';import assert from 'node:assert/strict';
import {figureDetailRaster,figureScreenBoxes,FIGURE_DETAIL_PIXELS,unitMapSize} from './map-view.js';
test('settled sprite detail preserves exact square and figure footprint at native DPI, and limits allocated pixels',()=>{
 for(const n of [4,5,12,13,14,15,33,35,56,57,58,59,60,61])for(const r of [35,51,78])for(const flip of [false,true]){
  const x=124.75,y=308.4,size=unitMapSize(r),a=figureDetailRaster(n,x,y,size,flip,3),b=figureDetailRaster(n,x+25,y-15,size,flip,4);assert(a);assert(b);
  assert.equal(a.pixels,Math.ceil(a.side*3));assert.equal(a.area,a.pixels*a.pixels);assert(a.area<=FIGURE_DETAIL_PIXELS);assert.equal(a.side,b.side);assert.equal(a.pixels,b.pixels);assert(Math.abs(b.left-a.left-25)<1e-8);assert(Math.abs(b.top-a.top+15)<1e-8);
  const f={u:{type:'warrior',hp:100},x,y,size,rr:r*.34,n,flip,active:false,embarked:false},[box]=figureScreenBoxes(f,r,false);assert(box.x>=a.left-3-1e-8&&box.x+box.w<=a.left+a.side+3+1e-8);assert(box.y>=a.top-3-1e-8&&box.y+box.h<=a.top+a.side+3+1e-8);
 }
 assert.equal(figureDetailRaster(12,0,0,50,false,2),null);assert.equal(figureDetailRaster(12,0,0,1000,false,3),null);assert.equal(figureDetailRaster(900,0,0,40,false,3),null);
});


test('Sprout can lower the native figure budget without modifying map rules',async()=>{
 const {readFileSync}=await import('node:fs'),{createEngine}=await import('./engine.js'),source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),e=await createEngine(source);
 assert.equal(e.runPolicy('figure-detail-budget',1),0);assert.equal(e.runPolicy('figure-detail-budget',2),0);assert.equal(e.runPolicy('figure-detail-budget',3),500000);
 e.replaceSource(source.replace('if (density > 2) [500000, 0]','if (density > 2) [100000, 0]'));assert.equal(e.runPolicy('figure-detail-budget',3),100000);
});
