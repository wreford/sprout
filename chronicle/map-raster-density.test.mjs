import test from 'node:test';
import assert from 'node:assert/strict';
import {mapRasterDensity,mapNeedsDetailLayers,NATIVE_MAP_PIXELS} from './map-view.js';

test('portrait phone painting can use the actual screen pixel density',()=>{
 for(const [w,h] of [[393,700],[320,568],[393,852],[430,700]]){
  const d=mapRasterDensity(w,h,3);assert.equal(d,3);
  assert(Math.round(w*d)*Math.round(h*d)<=NATIVE_MAP_PIXELS);
  assert.equal(mapNeedsDetailLayers(d,3),false);
 }
 assert.equal(mapRasterDensity(393,700,2.5),2.5);
 assert.equal(mapRasterDensity(393,700,4),3);
});
test('larger surfaces retain the existing raster cap and native-detail fallback',()=>{
 for(const [w,h] of [[393,920],[500,900],[600,700],[780,550],[1280,800]]){
  assert.equal(mapRasterDensity(w,h,3),2);
  assert.equal(mapNeedsDetailLayers(2,3),true);
 }
 for(const d of [1,1.25,2]){assert.equal(mapRasterDensity(393,700,d),d);assert.equal(mapNeedsDetailLayers(d,d),false)}
});
test('continuous motion can retain its cheaper backing size, then settle to native without changing CSS geometry',()=>{
 for(const [w,h] of [[393,852],[393,700],[320,568]]){
  const sequence=[false,true,true,true,false].map(moving=>mapRasterDensity(w,h,3,moving));
  assert.deepEqual(sequence,[3,2,2,2,3]);
 }
 assert.equal(mapRasterDensity(1280,800,3,true),2);
 assert.equal(mapRasterDensity(393,700,1.5,true),1.5);
});
