import test from 'node:test';
import assert from 'node:assert/strict';
import { screenings, parseGeoJSON, exportGeoJSON, metresFromLonLat, lonLatFromMetres } from './site-gis-model.js';

const anchor={latitude:43.63,longitude:-79.36,turn:41};
test('rotated model anchor converts local metres both ways',()=>{
 const local=[-231,456], l=lonLatFromMetres(anchor,local), r=metresFromLonLat(anchor,l);
 assert.ok(r.every((v,i)=>Math.abs(v-local[i])<1e-6));
});
test('exports a standard WGS 84 collection; screening sample round-trips',()=>{
 const collection=exportGeoJSON(screenings,anchor);
 assert.equal(collection.type,'FeatureCollection');
 assert.equal(collection.features.length,13);
 assert.deepEqual(parseGeoJSON(collection,anchor).map(f=>f.name),collection.features.map(f=>f.properties.name));
});
test('keeps imported geometry unchanged and drops non-title attributes before storage',()=>{
 const g={type:'Feature',properties:{name:'Test',privateNote:'discard'},geometry:{type:'Point',coordinates:[...lonLatFromMetres(anchor,[40,50]),3]}};
 assert.deepEqual(parseGeoJSON(g,anchor),[{name:'Test',geometry:g.geometry}]);
 const l={imported:true,name:'Imported',source:'Synthetic',date:'2026-12-20',features:parseGeoJSON(g,anchor)};
 assert.deepEqual(exportGeoJSON([l],anchor).features[0].geometry,g.geometry);
});
test('rejects projected/far/invalid/malformed positions and CRS overrides',()=>{
 for(const coords of [[30000,40000],[0,0],['-79.36',43.63],[-79.36,90],[-79.36,43.63,0,0],[NaN,43.63]])
   assert.throws(()=>parseGeoJSON({type:'Point',coordinates:coords},anchor));
 assert.throws(()=>parseGeoJSON({type:'Point',coordinates:[-79.36,43.63],crs:{}},anchor));
 assert.throws(()=>parseGeoJSON({type:'Polygon',coordinates:[[[ -79.36,43.63 ]]]},anchor));
 const a=lonLatFromMetres(anchor,[0,0]),b=lonLatFromMetres(anchor,[2,0]),c=lonLatFromMetres(anchor,[0,2]);
 assert.throws(()=>parseGeoJSON({type:'Polygon',coordinates:[[a,b,c,b]]},anchor),/closed/);
 assert.throws(()=>parseGeoJSON({type:'MultiPolygon',coordinates:[]},anchor),/incomplete/);
});
