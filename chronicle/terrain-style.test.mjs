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

test('three material sheets and four phases are deterministic and coherent, with at most 48 reusable bitmaps',async()=>{
 const {terrainAppearance,materialBase,materialBitmap,materialSheet,materialPhase,materialAppearance,materialSampleOrigin,MATERIAL_PHASES}=await import('./terrain-style.js');
 const images=new Set(),choices=new Set();for(let b=0;b<16;b++)for(let s=0;s<3;s++)for(let p=0;p<4;p++){
  const a=materialAppearance(b,s,p);assert.equal(materialBase(a),b);assert.equal(materialSheet(a),s);assert.deepEqual(materialPhase(a),MATERIAL_PHASES[p]);assert.equal(isSeaTexture(a),b>=12&&b<=14);assert.equal(regionalMaterial(a),regionalMaterial(b));images.add(materialBitmap(a));choices.add(a);
  // World-anchored phase: the same material has the same source coordinate
  // on either side of a shared edge, regardless of which tile paints it.
  const [dx,dy]=materialPhase(a),step=Math.sqrt(3)*72,worldX=500,worldY=350,originX=worldX-72,neighborX=originX+step,edgeX=originX+72+step/2,edgeY=worldY;
  const [ax,ay]=materialSampleOrigin(a,originX,worldY-72),[bx,by]=materialSampleOrigin(a,neighborX,worldY-72);
  assert(Math.abs((edgeX-originX)+ax-((edgeX-neighborX)+bx))<1e-9);assert.equal((edgeY-worldY+72)+ay,(edgeY-worldY+72)+by);assert.equal(ax,originX+dx);assert.equal(ay,worldY-72+dy);
 }
 assert.equal(images.size,48);assert.equal(choices.size,192);
 let same=0,n=0;const sampled=new Set();for(let y=0;y<72;y++)for(let x=0;x<96;x++){
  const a=terrainAppearance(0,824201,x,y);sampled.add(a);assert.equal(a,terrainAppearance(0,824201,x,y));if(a===terrainAppearance(0,824201,x+1,y))same++;n++;
  for(const base of [1,2,7,8,9,15])assert.equal(materialSheet(terrainAppearance(base,824201,x,y,true)),0);
 }
 assert.equal(sampled.size,12);assert(same/n>.5,'large material patches, not tile-white-noise');
});
test('fresh natural props preserve measured ground contact and avoid giant silhouettes',async()=>{
 const {terrainPropVariant,terrainPropSheet}=await import('./terrain-style.js');const bases=[239,238,237,237,230,230,229,230,233,233,232,233,239,236,237,234];
 for(let i=0;i<16;i++){const r=terrainPropVariant(i,100);assert(r.size>60&&r.size<=100);assert(Math.abs(r.top+r.size*bases[i]/256-100*((i===8?.922:.927)-.78))<1e-9);}
 const variants=new Set();for(let x=0;x<30;x++)variants.add(terrainPropSheet(824201,x,12));assert.equal(variants.size,3);
 for(const filename of ['terrain-variant-a-v191.webp','terrain-variant-b-v191.webp','scenery-variant-a-v191.webp']){const bytes=readFileSync(new URL('art/'+filename,import.meta.url));assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');assert(bytes.length<550000);}
});


test('connected known woodland composes stable grounded asymmetrical groves; isolated and regional remain simple',async()=>{
 const {terrainComposition}=await import('./terrain-style.js');let pairs=0,one=0;
 for(let x=0;x<60;x++)for(let y=0;y<15;y++){
  const values={terrain:'forest',region:'great-lakes',...landscapeNoise(824201,x,y)},feature=terrainFeature(values),variant=x%3;
  const isolated=terrainComposition(values,feature,variant,0),connected=terrainComposition(values,feature,variant,3),regional=terrainComposition(values,feature,variant,3,true);
  assert.equal(isolated.length,1);assert.deepEqual(regional,[{...feature,variant}]);assert.deepEqual(connected,terrainComposition(values,feature,variant,3));
  if(connected.length===2){pairs++;assert(connected[0].y<connected[1].y);assert(connected[0].x*connected[1].x<0);assert.notEqual(connected[0].variant,connected[1].variant);assert(connected.every(p=>p.variant>=0&&p.variant<=2));assert(connected.every(p=>p.scale<feature.scale&&p.i===feature.i));}else one++;
 }
 assert(pairs>200&&one>200);assert.deepEqual(terrainComposition({terrain:'hill'},{i:4,scale:1.5,x:0,y:.29},1,3),[{i:4,scale:1.5,x:0,y:.29,variant:1}]);
 const source=readFileSync(new URL('map-view.js',import.meta.url),'utf8');assert.match(source,/world\.seen\.has\(n\)&&world\.map\[n\]\?\.terrain==='forest'/);
});


test('third original scenery sheet keeps actual grounded cells and seeded one-third variety',async()=>{
 const {terrainPropVariant,terrainPropCell,terrainPropSheet,PROP_THIRD_BOUNDS,landscapeNoise}=await import('./terrain-style.js');
 const bytes=readFileSync(new URL('art/scenery-variant-b-v206.webp',import.meta.url));assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');assert.equal(bytes.subarray(12,16).toString(),'VP8X');assert.equal(1+bytes.readUIntLE(24,3),1280);assert.equal(1+bytes.readUIntLE(27,3),1280);assert(bytes.length<850000);
 assert.equal(PROP_THIRD_BOUNDS.length,16);
 for(let i=0;i<16;i++){const cell=i===5?4:i,r=terrainPropVariant(i,120,2,cell),bottom=PROP_THIRD_BOUNDS[cell][1]/320;assert(r.size>60&&r.size<=120);assert(Math.abs(r.top+r.size*bottom-120*((i===8?.922:.927)-.78))<1e-9)}
 const willow=terrainPropVariant(9,100,2,5);assert(Math.abs(willow.top+willow.size*PROP_THIRD_BOUNDS[5][1]/320-100*(.927-.78))<1e-9);
 assert.equal(terrainPropCell({terrain:'hill',riverBank:true},5,2),4);assert.equal(terrainPropCell({terrain:'forest',riverBank:false},9,2),9);assert.equal(terrainPropCell({terrain:'forest',riverBank:true},9,2),5);assert.equal(terrainPropCell({terrain:'forest',riverBank:true},9,1),9);assert.equal(terrainPropCell({terrain:'forest',riverBank:true},10,2),10);
 const count=[0,0,0];for(let x=0;x<100;x++)for(let y=0;y<80;y++){const v=terrainPropSheet(824201,x,y);assert.equal(v,terrainPropSheet(824201,x,y));count[v]++;if(v===2){const d=y&1,neighbors=[[x+d,y-1],[x+1,y],[x+d,y+1],[x+d-1,y+1],[x-1,y],[x+d-1,y-1]];assert(neighbors.every(([a,b])=>terrainPropSheet(824201,a,b)!==2));}}for(const n of count)assert(n>2400&&n<3000);
 const source=readFileSync(new URL('map-view.js',import.meta.url),'utf8');assert.match(source,/riverBank=part\.i===9&&values\.terrain==='forest'&&!!world\.map\[k\]\.riverBank&&edgeNeighbors\(k\)\.some\(n=>world\.seen\.has\(n\)&&riverChannel\(world\.map\[n\]\)\)/);assert.match(source,/naturalThird\.src='\.\/art\/scenery-variant-b-v206\.webp'/);
});


test('small portrait maps use the direct sheet; wide and rotated maps fall back to legacy choices before independent crops are ready',async()=>{
 const {terrainPropSheet,terrainThirdKitAllowed}=await import('./terrain-style.js');
 for(const [w,h] of [[393,852],[393,700],[320,568],[430,932]])assert(terrainThirdKitAllowed(w,h));
 for(const [w,h] of [[1280,800],[852,393],[700,900],[393,300]])assert(!terrainThirdKitAllowed(w,h));
 // The original two-sheet seeded function is preserved, not replaced by a
 // fixed fallback choice on the cells that would get the new kit.
 const original=(seed,x,y)=>{let n=((seed^0x62a9cd)|0)^Math.imul(x|0,0x9e3779b1)^Math.imul(y|0,0x85ebca77);n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return ((n^(n>>>16))>>>0)/4294967296<.5?0:1};
 for(let x=0;x<50;x++)for(let y=0;y<40;y++)assert.equal(terrainPropSheet(824201,x,y,false),original(824201,x,y));
 const source=readFileSync(new URL('map-view.js',import.meta.url),'utf8');assert.match(source,/portrait=terrainThirdKitAllowed\(w,h\),chosen=terrainPropSheet/);
 assert.match(source,/variant=portrait\|\|wideThirdCells\?chosen:terrainPropSheet\(world\.state\.seed,\.\.\.xy\(k\),false\)/);
 assert.match(source,/if\(wide\)\{if\(!wideThirdCells\)return false;/);
 assert.match(source,/left=x\+r\*feature\.x-size\/2,upper=y\+r\*feature\.y\+top,draw=\(\)=>ctx\.drawImage\(wideThirdCells\[cell\],left,upper,size,size\)/);
 assert.match(source,/feature\.i>=0&&chosen===2\)requestWideThird/);
});

test('wide scenery crops are exact aligned cells, bounded to 1.64M source pixels and atomic on decode failure',async()=>{
 const {thirdSceneryCropPlan,cropThirdScenery,THIRD_SCENERY_PIXELS}=await import('./terrain-style.js');
 const plan=thirdSceneryCropPlan(1280,1280);assert.equal(plan.length,16);assert.equal(THIRD_SCENERY_PIXELS,1638400);assert.deepEqual(plan[0],[0,0,320,320]);assert.deepEqual(plan[15],[960,960,320,320]);assert.deepEqual(thirdSceneryCropPlan(1280,1279),[]);
 const image={naturalWidth:1280,naturalHeight:1280},called=[],closed=[];
 const decode=async (src,...rect)=>{assert.equal(src,image);called.push(rect);return {width:320,height:320,close:()=>closed.push(rect)}};
 const good=await cropThirdScenery(image,decode);assert.equal(good.length,16);assert.deepEqual(called,plan);assert.equal(closed.length,0);
 const bad=await cropThirdScenery(image,async(src,...rect)=>{if(rect[0]===320&&rect[1]===0)throw Error('broken crop');return decode(src,...rect)});assert.equal(bad,null);assert.equal(closed.length,15);
 assert.equal(await cropThirdScenery(image,null),null);assert.equal(await cropThirdScenery({naturalWidth:99,naturalHeight:99},decode),null)
});
