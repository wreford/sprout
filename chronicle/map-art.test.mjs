import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MAP_ART,MAP_ART_SIZE} from './map-art.js'
import {figureLayout,figureHitRect,unitMapArtIndex} from './map-view.js'
test('every base, signature and advanced unit has a unique nonempty map art cell',()=>{
 const keys=[4,5,6,7,12,13,14,15,...Array.from({length:24},(_,i)=>i+16)]
 assert.equal(Object.keys(MAP_ART).length,keys.length)
 assert.equal(new Set(keys.map(k=>MAP_ART[k].i)).size,keys.length)
 for(const key of keys){
  const b=MAP_ART[key]
  assert(b.w>=24&&b.h>=70&&b.x>=0&&b.y>=0&&b.x+b.w<=MAP_ART_SIZE&&b.y+b.h<=MAP_ART_SIZE)
  const layout=figureLayout(b,56)
  assert.equal(layout.height,56*.84)
  assert(Number.isFinite(layout.left)&&Number.isFinite(layout.top)&&layout.scale>0)
 }
 assert.equal(readFileSync(new URL('./art/map-units-v77.webp',import.meta.url)).subarray(8,12).toString(),'WEBP')
 assert.equal(readFileSync(new URL('./art/map-signatures-v96.webp',import.meta.url)).subarray(8,12).toString(),'WEBP')
 assert.deepEqual(['tokugawa','saladin','ahuizotl','eleanor'].map(variant=>unitMapArtIndex({variant})),[36,37,38,39])
 assert.equal(unitMapArtIndex({variant:'cyrus',type:'cavalry'}),23)
 assert.equal(unitMapArtIndex({type:'spearman'}),28)
 for(const n of [36,37,38,39])assert.equal(MAP_ART[n].i,n-8)
})

test('full figure hit target includes head and feet at every scale, including mounted and settlers',()=>{
 for(const n of [4,5,6,7,12,13,14,15,31,32,34,36,37,38,39]){
  const b=MAP_ART[n]
  for(const z of [26,56,100]){
   const mounted=n===14||n===31||n===37,rect=figureHitRect(b,100,100,z,mounted)
   assert(rect.x<100&&rect.x+rect.w>100)
   assert(rect.y<100-figureLayout(b,z,mounted).height)
   assert(rect.y+rect.h>100)
  }
 }
})
