import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {atlasPaperPixel,atlasPaperMatrix,chartedEdges,createAtlasFog,ATLAS_PAPER_BYTES,ATLAS_PAPER_SIZE} from './atlas-fog.js';
test('the opaque ink paper is seamless deterministic dark decoration, unrelated to geography',()=>{
 let min=255,max=0,seen=new Set();
 for(let y=0;y<256;y+=7)for(let x=0;x<256;x+=7){const a=atlasPaperPixel(x,y);assert.deepEqual(a,atlasPaperPixel(x+256,y-256));assert.equal(a[3],255);min=Math.min(min,...a.slice(0,3));max=Math.max(max,...a.slice(0,3));seen.add(a.join(','))}
 assert(min>10&&max<50);assert(seen.size>5);assert.equal(ATLAS_PAPER_BYTES,256*256*4);
 assert.deepEqual(atlasPaperMatrix(127,-65,40),[1,0,0,1,127,-65]);
 assert.deepEqual(atlasPaperMatrix(87,-85,20),[.5,0,0,.5,87,-85])
});
test('only explored-to-hidden edges are outlined, not any two uncharted or known neighbours',()=>{
 const visible=[0,1,2,3],pos=k=>[k*30,0],neighbors=k=>k===0?[1,2,-1,-1,-1,-1]:k===1?[0,3,-1,-1,-1,-1]:k===2?[0,3,-1,-1,-1,-1]:[1,2,-1,-1,-1,-1],r=10;
 const edges=seen=>chartedEdges({visible,seen:new Set(seen),pos,neighbors,r});
 assert.equal(edges([]).length,0);assert.equal(edges(visible).length,0);assert.equal(edges([0]).length,2);assert.equal(edges([0,1]).length,2);
 const first=edges([0]);assert(Math.max(...first.map(q=>Math.max(q[0],q[2])))<10,'hidden tile centers are never queried');
 const calls=[];chartedEdges({visible,seen:new Set([0]),pos:k=>{calls.push(k);return pos(k)},neighbors,r});assert.deepEqual(calls,[0])
});
test('one cached paper raster and pattern, no repeated texture construction on pan',()=>{
 let canvases=0,patterns=0,fills=0;const makeCanvas=(w,h)=>{canvases++;return{getContext:()=>({createImageData:()=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}})}},ctx={createPattern(){patterns++;return {}},fillRect(){fills++}};
 const fog=createAtlasFog(makeCanvas);for(let i=0;i<20;i++)fog.paint(ctx,{x:i,y:0,r:42,w:393,h:700});
 assert.equal(canvases,1);assert.equal(patterns,1);assert.equal(fills,20);assert.equal(ATLAS_PAPER_SIZE,256)
});
test('landscape unknown cells no longer invoke per-tile decoration; tactical grid stays explicit',()=>{
 const source=readFileSync(new URL('map-view.js',import.meta.url),'utf8');
 assert.doesNotMatch(source,/function fogTile\(/);assert.match(source,/atlasFog\.paint\(ctx/);assert.match(source,/if\(known\|\|tactical\)/);assert.match(source,/if\(known\)\{const t=world\.map\[k\]/);assert.match(source,/CARTOGRAPHY_PALETTE\.tacticalFog/);
});
