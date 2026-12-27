import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MAP_ART,MAP_ART_SIZE} from './map-art.js'
import {figureLayout} from './map-view.js'
test('every base, signature and advanced unit has a unique nonempty map art cell',()=>{
 const keys=[4,5,6,7,12,13,14,15,...Array.from({length:20},(_,i)=>i+16)]
 assert.equal(Object.keys(MAP_ART).length,keys.length)
 assert.equal(new Set(keys.map(k=>MAP_ART[k].i)).size,keys.length)
 for(const key of keys){
  const b=MAP_ART[key]
  assert(b.w>=24&&b.h>=70&&b.x>=0&&b.y>=0&&b.x+b.w<=MAP_ART_SIZE&&b.y+b.h<=MAP_ART_SIZE)
  const layout=figureLayout(b,56)
  assert.equal(layout.height,56*.84)
  assert(Number.isFinite(layout.left)&&Number.isFinite(layout.top)&&layout.scale>0)
 }
 assert.equal(readFileSync(new URL('./art/map-units-v47.webp',import.meta.url)).subarray(8,12).toString(),'WEBP')
})
