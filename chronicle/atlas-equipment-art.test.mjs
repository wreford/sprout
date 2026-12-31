import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {ATLAS_OUTFIT_ART,atlasOutfitIndex} from './atlas-equipment-art.js';import {unitMapArtIndex,figureLayout,figureHitRect,figureDetailRaster,unitMapSize} from './map-view.js';
const hero={type:'traveler'},item=type=>({type}),state=(...items)=>({equipmentMode:1,backpack:{items:items.map(item)}});
test('map outfit changes only with an actually worn hat or coat, never in old saves or stash',()=>{
 assert.equal(unitMapArtIndex(hero),15);assert.equal(unitMapArtIndex(hero,{backpack:{items:[item('wayfinder-hat')]}}),15);assert.equal(atlasOutfitIndex(hero,{...state(),sanctuary:{items:[item('traveller-coat')]}}),null);
 assert.equal(unitMapArtIndex(hero,state('wayfinder-hat')),62);assert.equal(unitMapArtIndex(hero,state('traveller-coat')),63);assert.equal(unitMapArtIndex(hero,state('traveller-coat','wayfinder-hat','trail-boots')),64);assert.equal(unitMapArtIndex(hero,state('trail-boots','warden-gloves','scholar-brooch')),15);assert.equal(atlasOutfitIndex({type:'scout'},state('wayfinder-hat')),null);assert.equal(atlasOutfitIndex({...hero,faction:1},state('wayfinder-hat')),null);
});
test('measured outfit scale is constant, foot contact fixed, hit bounds and sparse detail include hats',()=>{
 for(const r of [35,51,78])for(const [id,a] of Object.entries(ATLAS_OUTFIT_ART)){
  const size=unitMapSize(r),layout=figureLayout(a,size);assert(Math.abs(layout.scale-size*.84/170)<1e-9);assert(Math.abs(layout.left+a.groundX*layout.scale)<1e-9);assert(Math.abs(layout.top+(a.y+a.h)*layout.scale)<1e-9);assert(layout.height>=size*.84);assert(layout.height<size*.86);
  const hit=figureHitRect(a,100,200,size);assert(hit.y<=200-layout.height);assert(hit.y+hit.h>=200);const h=figureDetailRaster(Number(id),100,200,size,false,3);assert(h&&h.area<=500000);
  const bytes=readFileSync(new URL('art/'+a.file,import.meta.url));assert(bytes.length<25000);assert.equal(bytes.subarray(8,12).toString(),'WEBP')
 }
 const bytes=readFileSync(new URL('art/atlas-equipment-v194.webp',import.meta.url));assert(bytes.length<150000);assert.equal(bytes.subarray(8,12).toString(),'WEBP')
});

test('paper doll portraits match the same actually worn map outfit and are bounded original assets',async()=>{
 const {atlasOutfitPortrait}=await import('./atlas-equipment-art.js');
 assert.equal(atlasOutfitPortrait(hero,state()),'atlas-jackson.webp');assert.equal(atlasOutfitPortrait(hero,state('wayfinder-hat')),'atlas-portrait-hat-v196.webp');assert.equal(atlasOutfitPortrait(hero,state('traveller-coat')),'atlas-portrait-coat-v196.webp');assert.equal(atlasOutfitPortrait(hero,state('wayfinder-hat','traveller-coat')),'atlas-portrait-hat-coat-v196.webp');assert.equal(atlasOutfitPortrait(hero,{backpack:{items:[item('wayfinder-hat')]}}),'atlas-jackson.webp');
 for(const name of ['hat','coat','hat-coat']){const bytes=readFileSync(new URL('art/atlas-portrait-'+name+'-v196.webp',import.meta.url));assert(bytes.length<90000);assert.equal(bytes.subarray(8,12).toString(),'WEBP')}
});
