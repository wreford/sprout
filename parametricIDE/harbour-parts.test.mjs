import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { inventory,referenceMesh,editableSource } from './harbour-parts-model.js';
test('all source records stay browseable while links respect explicit or unique identity',()=>{
 const e=[{kind:'model-elements',id:'root-e',element:'T2'},{kind:'model-elements',id:'slab-e',element:'T2 slab',component:'slab-c',detailOf:'root-e'}],
 c=[{kind:'components',id:'root-c',name:'T2'},{kind:'components',id:'slab-c',name:'T2 slab',modelElement:'slab-e',detailOf:'root-c'},{kind:'components',id:'metadata',name:'Source only'}];
 const x=inventory(e.concat(c));
 assert.deepEqual(x.stats,[2,3]);
 assert.equal(x.pairs.get(e[0]),c[0]);
 assert.equal(x.pairs.get(c[1]),e[1]);
 assert.equal(x.pairs.get(c[2]),undefined);
 assert.deepEqual(x.list('model-elements','root-e',''),[e[1]]);
 assert.deepEqual(x.list('components','','slab'),[c[1]]);
 assert.equal(x.list('components','','',true).length,3);
 assert.equal(editableSource(c[1],e[1]),'');
 assert.equal(editableSource({cadSource:'part : 1'},e[1]),'part : 1');
});
test('reference mesh keeps recorded coordinates in CAD axes and units',()=>{
 const m=referenceMesh({shapes:[[10,12,20,23,3,4],{from:[0,0,0],to:[0,3,0],size:1}]});
 assert.equal(m.positions.length,48);assert.equal(m.triangles.length,72);
 assert.deepEqual(m.positions.slice(0,3),[10000,3000,-23000]);
 assert.equal(referenceMesh({}).triangles.length,0);
});
