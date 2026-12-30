import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MAP_ART,MAP_ART_SIZE} from './map-art.js'
import {figureLayout,figureHitRect,unitMapArtIndex,figureScreenBoxes,UNIT_GROUND_CONTACT,COMPANION_MAP_ART} from './map-view.js'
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


test('measured boot contact fixes asymmetric original sprites while mirrored art and hit targets agree',()=>{
 for(const [n,ground] of Object.entries(UNIT_GROUND_CONTACT)){
  const b={...(MAP_ART[n]||COMPANION_MAP_ART[n]||(n==='60'?{x:62,y:11,w:67,h:170}:n==='61'?{x:64,y:9,w:63,h:174}:{x:65,y:11,w:61,h:170})),...ground};
  for(const size of [26,51,78,100]){
   const l=figureLayout(b,size),x=177,y=226;
   assert(Math.abs(l.left+ground.groundX*l.scale)<1e-10);
   assert(Math.abs(l.top+(b.y+b.h)*l.scale)<1e-10);
   assert(ground.groundWidth*l.scale<size*.6,'narrow boot contact should not fill the former wide shadow');
   for(const flip of [false,true]){
    const r=figureHitRect(b,x,y,size,false,3,flip),left=(l.left+b.x*l.scale),right=left+b.w*l.scale;
    const expectedLeft=x+(flip?-right:left)-3;
    assert(Math.abs(r.x-expectedLeft)<1e-10);
    assert(Math.abs(r.w-(right-left+6))<1e-10);
    assert(r.x<x&&r.x+r.w>x&&r.y<y&&r.y+r.h>y);
    const boxes=figureScreenBoxes({u:{type:'scout'},x,y,size,rr:15,n:Number(n),active:false,embarked:false,flip},40);
    assert.deepEqual(boxes[0],r);
   }
  }
 }
 assert.equal(unitMapArtIndex({type:'field-physician'}),57);
});

test('only the actual named companions use their original dedicated map art irrespective of rank',()=>{
 assert.equal(unitMapArtIndex({type:'scout',companion:'plateau'}),58);
 assert.equal(unitMapArtIndex({type:'warrior',companion:'roc'}),59);
 assert.equal(unitMapArtIndex({type:'spearman',companion:'roc',mastered:true}),59);
 assert.equal(unitMapArtIndex({type:'scout'}),4);assert.equal(unitMapArtIndex({type:'warrior'}),12);
 assert.equal(unitMapArtIndex({type:'scout',companion:'other'}),4);
 for(const [i,file] of [[58,'mara'],[59,'idris']]){
  const b=COMPANION_MAP_ART[i];assert(b.x>=0&&b.y>=0&&b.x+b.w<=192&&b.y+b.h<=192);
  assert.equal(readFileSync(new URL('art/'+file+'-map-v169.webp',import.meta.url)).subarray(8,12).toString(),'WEBP');
 }
});
