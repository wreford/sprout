import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {foliagePatch,foliageBudget,foliagePolygon,foliageScreenBox,foliageClear,foliageNeighborBounds,foliageFrames,createFoliageWindLayer} from './map-foliage-wind.js';
test('twelve verified original canopy patches leave lower trunks/roots completely fixed',()=>{
 for(let variant=0;variant<3;variant++)for(let cell=8;cell<12;cell++){const p=foliagePatch(variant,cell);assert(p);assert(existsSync(new URL('art/'+p.file,import.meta.url)));assert(p.bounds[3]<=.60);assert(p.points.every(([x,y])=>x>=0&&x<=1&&y>=0&&y<=.60));assert.equal(p.hinge[1],p.bounds[3]);assert.match(foliagePolygon(p),/^polygon\(/)}
 for(let v=0;v<3;v++)assert.equal(foliagePatch(v,5),null,'no river/rock sprite animated');
 assert.equal(foliagePatch(3,9),null);assert.equal(foliageBudget(393,700),2);assert.equal(foliageBudget(320,568),1);assert.equal(foliageBudget(1280,800),3);
});
test('bounded canopy screen safety rejects overlaps and off-map shapes',()=>{
 const p=foliagePatch(1,9),b=foliageScreenBox(p,100,120,80);assert(b.x>100);assert(b.y>120);assert(foliageClear(b,393,700));assert(!foliageClear(b,393,700,[{x:b.x+1,y:b.y+1,w:4,h:4}]));assert(!foliageClear({...b,x:-1},393,700));assert(!foliageClear({...b,y:670},393,700));const n=foliageNeighborBounds(0,8,100,120,80);assert.equal(n.x,97);assert(n.y>130,'transparent sky is not scenery');assert.equal(n.w,86);
});
test('only small hinged shear animates, never transform translation or whole-tree scaling',()=>{
 const f=foliageFrames(123);assert.equal(f[0].transform,'skewX(0.000deg)');assert.equal(f.at(-1).transform,'skewX(0.000deg)');assert(f.every(q=>Object.keys(q).sort().join(',')==='offset,transform'));assert(f.every(q=>/^skewX\(-?\d+\.\d+deg\)$/.test(q.transform)));assert(f.some(q=>q.transform==='skewX(2.800deg)'));
});
test('map clips only the chosen leaf polygon and never drives an idle raster loop',()=>{
 const source=readFileSync(new URL('map-foliage-wind.js',import.meta.url),'utf8'),map=readFileSync(new URL('map-view.js',import.meta.url),'utf8');
 assert.match(source,/mask\.rect\(left,top,size,size\)/);assert.match(source,/ctx\.clip\(mask,'evenodd'\)/);assert(!/requestAnimationFrame\(|setInterval\(|setTimeout\(/.test(source));assert.match(map,/world\.geo\.around\(k,1\)\.every\(t=>world\.seen\.has\(t\)\)/);assert.match(map,/foliageWind\.show\(foliageFrame\?\.records\|\|\[\]\)/);assert.match(map,/i===group\.length-1\?k:null/);assert.match(map,/foliageFrame=\{budget:foliageBudget\(w,h\),obstacles,records:\[\]\}/);
});
