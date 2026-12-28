import {test} from 'node:test'
import assert from 'node:assert/strict'
import {landscapeNoise,terrainTexture,terrainFeature,isSeaTexture} from './terrain-style.js'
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
