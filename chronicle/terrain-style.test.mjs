import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {landscapeNoise,terrainTexture,terrainFeature,isSeaTexture,regionalTerrainAtlas,regionalMaterial} from './terrain-style.js'
const terrains=['grass','forest','hill','mountain','desert','tundra','water']
test('new visual material sheet is deterministic, varied, regional and bounded',()=>{
 const variants=new Set(),features=new Set()
 for(const region of ['nile','mekong','baltic','aegean','andes','yellow-river'])for(let y=0;y<20;y++)for(let x=0;x<20;x++){
  const values={region,...landscapeNoise(824199,x,y)}
  assert.deepEqual(landscapeNoise(824199,x,y),landscapeNoise(824199,x,y))
  for(const terrain of terrains){const i=terrainTexture({terrain,...values}),f=terrainFeature({terrain,...values})
   assert(i>=0&&i<16);assert(f.i>=-1&&f.i<16);assert.equal(isSeaTexture(i),terrain==='water');variants.add(i);if(f.i>=0)features.add(f.i)
  }
 }
 assert(variants.size>=13);assert.equal(features.size,16)
 assert.equal(terrainTexture({terrain:'water',coastal:true}),14)
 assert.equal(terrainTexture({terrain:'grass',improvement:'farm'}),15)
 assert.notEqual(terrainTexture({terrain:'grass',resource:'grain'}),15)
 assert.equal(terrainFeature({terrain:'forest',region:'mekong',patch:.1}).i,10)
})
test('texture choice does not depend on time or UI; patch noise has local continuity',()=>{
 let delta=0,far=0,n=0
 for(let x=0;x<30;x++)for(let y=0;y<30;y++){const p=landscapeNoise(42,x,y).patch;delta+=Math.abs(p-landscapeNoise(42,x+1,y).patch);far+=Math.abs(p-landscapeNoise(42,x+12,y+12).patch);n++}
 assert(delta/n<far/n*.7)
})

test('dry river worlds select the new material sheet without changing other regions',()=>{
 const path=new URL('art/terrain-ancient-river-v159.webp',import.meta.url);
 for(const region of ['nile','mesopotamia','sahel','anatolia','rift'])assert.equal(regionalTerrainAtlas(region),'terrain-ancient-river-v159.webp');
 for(const region of ['mekong','andes','baltic','aegean','great-lakes',undefined])assert.equal(regionalTerrainAtlas(region),null);
 const bytes=readFileSync(path);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert(bytes.length<250000);
 assert.match(readFileSync(new URL('map-view.js',import.meta.url),'utf8'),/useRegionalTerrain\(s\.arrival\?\.region\)/)
})

test('arid districts keep dry raw materials while living land and water draw from the cooler original sheet',()=>{
 for(const k of [0,3,4,5,6,10,11,12,13,14])assert.equal(regionalMaterial(k),false);
 for(const k of [1,2,7,8,9,15])assert.equal(regionalMaterial(k),true);
 assert.equal(terrainTexture({terrain:'grass',region:'nile',patch:.4}),0);
 assert.equal(terrainTexture({terrain:'grass',region:'nile',patch:.9}),1);
 assert.equal(terrainTexture({terrain:'forest',region:'nile',patch:.4}),4);
 assert.equal(terrainTexture({terrain:'desert',region:'nile',patch:.2}),8);
 assert.equal(terrainTexture({terrain:'water',region:'nile',patch:.2}),12);
});
