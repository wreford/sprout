// Visual-only biome diversity. No change to movement, yields, terrain or saves.
// Broad patches make neighbouring landscapes coherent; tiny seeded variations
// avoid a repeated checkerboard or a different world after a reload.
const dry=new Set(['nile','mesopotamia','sahel','anatolia','rift'])
// Regional art only: this choice is not a saved game rule.
export const regionalTerrainAtlas=region=>dry.has(region)?'terrain-ancient-river-v159.webp':null
// In dry river worlds retain real exposed sand, clay and parched scrub,
// without turning the living floodplain, woodland, sea and snow into ochre.
// Both sheets are existing original material art; choose per material once.
export const regionalMaterial=material=>material>=0&&[1,2,7,8,9,15].includes(material%16)
const tropical=new Set(['mekong','indus'])
const cool=new Set(['great-lakes','baltic','andes','thames'])
const mediterranean=new Set(['aegean','anatolia'])
const unit=(seed,x,y)=>{
 let n=(seed|0)^Math.imul(x|0,0x9e3779b1)^Math.imul(y|0,0x85ebca77)
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b)
 return ((n^(n>>>16))>>>0)/4294967296
}
const pick=(items,n)=>items[Math.min(items.length-1,Math.floor(n*items.length))]
function smoothPatch(seed,x,y){
 const gx=Math.floor(x/4),gy=Math.floor(y/4),u=(x/4-gx),v=(y/4-gy),a=u*u*(3-2*u),b=v*v*(3-2*v)
 const p=unit(seed,gx,gy)*(1-a)+unit(seed,gx+1,gy)*a,q=unit(seed,gx,gy+1)*(1-a)+unit(seed,gx+1,gy+1)*a
 return p*(1-b)+q*b;
}
export function landscapeNoise(seed,x,y){return {patch:smoothPatch(seed,x,y),detail:unit(seed^0x51f15e,x,y),offset:unit(seed^0x2918e1,x,y)}}
// One material-family ID, three independently painted sheets and four
// fixed world-coordinate phases. Phases never create a new bitmap.
export const MATERIAL_PHASES=Object.freeze([[0,0],[53,87],[137,31],[199,173]].map(Object.freeze));
export const materialBase=id=>id%16;
export const materialBitmap=id=>id%48;
export const materialSheet=id=>Math.floor(materialBitmap(id)/16);
export const materialPhase=id=>MATERIAL_PHASES[Math.floor(id/48)]??MATERIAL_PHASES[0];
export function materialSampleOrigin(id,wx,wy){const [dx,dy]=materialPhase(id);return [wx+dx,wy+dy]}
export const materialAppearance=(base,sheet,phase)=>base+16*sheet+48*phase;
export function terrainAppearance(base,seed,x,y,regional=false){
 // Smooth broad patches, independent of the biome selector. Avoid a tile
 // checkerboard while providing all 12 choices over larger explored maps.
 const sheet=Math.min(2,Math.floor(smoothPatch(seed^0x5a136d,x,y)*3));
 const phase=Math.min(3,Math.floor(smoothPatch(seed^0x1a2e67,x,y)*4));
 return materialAppearance(base,regional&&regionalMaterial(base)?0:sheet,phase);
}
export const isSeaTexture=i=>i>=0&&materialBase(i)>=12&&materialBase(i)<=14
export function terrainTexture({terrain,region,improvement,coastal=false,patch=.5,detail=.5}){
 if(improvement==='farm')return 15
 switch(terrain){
 case 'water':return coastal?14:patch<.46?12:13
 case 'grass':return dry.has(region)?patch<.66?0:1:patch>.82?1:0
 case 'forest':return tropical.has(region)?4:dry.has(region)?patch<.76?4:3:patch<.66?4:patch<.91?3:5
 case 'hill':return dry.has(region)&&patch>.55?2:patch<.48?7:2
 case 'mountain':return patch<.65?6:2
 case 'desert':return patch<.48?8:9
 case 'tundra':return patch<.55?10:11
 default:return 0
 }
}
export function terrainFeature({terrain,region,patch=.5,detail=.5,offset=.5}){
 let i=-1,scale=1,x=0,y=.28
 switch(terrain){
 case 'mountain':
  i=pick(cool.has(region)?[0,1,1,3]:dry.has(region)?[2,0,2,3]:tropical.has(region)?[3,0,3]:[0,1,3,0],patch)
  scale=1.92+(detail-.5)*.22; y=.29;break
 case 'hill':
  i=pick(dry.has(region)?[7,4,7,6]:[4,5,6,4],patch)
  scale=1.58+(detail-.5)*.20;y=.29;break
 case 'forest':
  i=pick(tropical.has(region)?[10,10,9]:mediterranean.has(region)?[11,9,11]:cool.has(region)?[8,9,8]:dry.has(region)?[9,10,9,11]:[9,8,9,11],patch)
  scale=1.50+(detail-.5)*.25;y=.24;break
 case 'desert':
  if(detail>.24){i=patch<.48?12:13;scale=1.15+detail*.22;y=.26}break
 case 'tundra':
  i=patch<.55?14:15;scale=1.28+(detail-.5)*.18;y=.27;break
 }
 if(i>=0)x=(offset-.5)*.20
 return {i,scale,x,y}
}

// Pure seasonal visual: only the renderer calls this on already-known tiles.
// Never modifies terrain, changes movement, or exposes fogged geography.
export function harvestFrost(state,tile){
 if(!state?.harvestCrisis||state.turn>state.harvestCrisis.ends||!tile||tile.terrain==='water')return 0;
 const n=unit(state.seed^0x1816,tile.i??0,7);
 return (tile.terrain==='tundra'||tile.terrain==='mountain')?.10+n*.07:.15+n*.18
}

// Measured alpha>=16 bounds relative to each 256px cell; new silhouettes
// use the old ground plane. A 10% taller allowance avoids giant hills.
const PROP_OLD_TOP=[.271,.245,.359,.312,.391,.380,.396,.396,.224,.255,.245,.214,.271,.323,.250,.385];
const PROP_NEW_BOUNDS=[[38,239],[50,238],[65,237],[45,237],[47,230],[43,230],[67,229],[45,230],[18,233],[24,233],[21,232],[19,233],[37,239],[45,236],[27,237],[63,234]];
// The third original sheet preserves its actual 320px cell sampling and
// measured alpha bounds. The old feature's foot plane and height cap still
// apply even when a different botanical/rock composition is selected.
export const PROP_THIRD_BOUNDS=Object.freeze([[29,293],[36,296],[39,291],[33,295],[61,286],[38,286],[54,286],[47,286],[16,291],[20,292],[18,288],[17,292],[47,289],[80,288],[19,293],[82,288]].map(Object.freeze));
export function terrainPropVariant(index,size,variant=1,cell=index){
 const dim=variant===2?320:256,bounds=variant===2?PROP_THIRD_BOUNDS[cell]:PROP_NEW_BOUNDS[index],top=bounds[0]/dim,base=bounds[1]/dim,oldBase=index===8?.922:.927;
 const adjusted=size*Math.min(1,(oldBase-PROP_OLD_TOP[index])/(base-top)*1.10);
 return {size:adjusted,top:size*(oldBase-.78)-adjusted*base};
}
// One seeded colour of the triangular hex lattice gets the third sheet.
// Exactly one third of cells can use it, never two adjacent cells, so the
// new large silhouettes do not produce duplicate neighbouring stamps.
// The other two-thirds retain their prior seeded choices exactly.
// The small portrait path retains the proven direct-sheet rendering.
// Wide views use separately cropped bitmaps when available, otherwise binary.
export const terrainThirdKitAllowed=(w,h)=>w<=600&&h>=w*.85;
export function terrainPropSheet(seed,x,y,allowThird=true){
 const prior=unit(seed^0x62a9cd,x,y)<.5?0:1;if(!allowThird)return prior;
 const color=((x-Math.floor(y/2)-y)%3+3)%3,chosen=Math.floor(unit(seed^0x754c3f,0,0)*3);
 return color===chosen?2:prior;
}
export function terrainPropCell(values,index,variant){
 if(variant!==2)return index;
 // The genuine willow/stream illustration belongs on a charted wooded
 // riverbank. A grassy hill must still look like a hill, not a false channel.
 if(index===5&&values.terrain==='hill')return 4;
 if(index===9&&values.terrain==='forest'&&values.riverBank)return 5;
 return index;
}

// Visual-only woodland composition. Keep the single foreground sprite for
// isolated trees and regional views; in already-charted connected woods,
// some tiles have an asymmetrical overlapping two-grove silhouette instead
// of another identical central stamp. Each component keeps its ground plane.
export function terrainComposition(values,feature,variant,knownForestNeighbors=0,regional=false){
 if(feature.i<0||regional||values.terrain!=='forest')return [{...feature,variant}];
 const {detail=.5,offset=.5}=values,side=offset<.5?-1:1,spread=Math.abs(offset-.5)*2;
 if(knownForestNeighbors>=2&&detail>.54){
  // Use a different existing original painting behind the front grove;
  // both represent this same actual forest tile, not a new terrain feature.
  return [
   {...feature,scale:feature.scale*(.58+spread*.10),x:side*.26,y:.10,variant:variant===2?(offset<.5?0:1):1-variant},
   {...feature,scale:feature.scale*(.78+spread*.08),x:-side*.13,y:.30,variant}
  ];
 }
 return [{...feature,scale:feature.scale*(.88+detail*.20),x:feature.x*1.35,y:feature.y+(offset-.5)*.075,variant}];
}

// A separate bitmap for each original 320px square avoids sampling the
// entire 1280px RGBA atlas in every wide-view draw operation.
export const THIRD_SCENERY_CELL_SIZE=320;
export const THIRD_SCENERY_PIXELS=16*THIRD_SCENERY_CELL_SIZE**2;
export function thirdSceneryCropPlan(width,height){
 const n=THIRD_SCENERY_CELL_SIZE;if(width!==4*n||height!==4*n)return [];
 return Array.from({length:16},(_,i)=>[(i%4)*n,Math.floor(i/4)*n,n,n]);
}
export async function cropThirdScenery(image,decode){
 const plan=thirdSceneryCropPlan(image?.naturalWidth,image?.naturalHeight);
 if(!plan.length||typeof decode!=='function')return null;
 // Decode every crop exactly once. Only activate new terrain choices when
 // all sixteen are ready; a partial failure must not change the world art.
 const results=await Promise.allSettled(plan.map(rect=>Promise.resolve().then(()=>decode(image,...rect))));
 if(results.some(r=>r.status!=='fulfilled'||r.value?.width!==THIRD_SCENERY_CELL_SIZE||r.value?.height!==THIRD_SCENERY_CELL_SIZE)){
  for(const r of results)if(r.status==='fulfilled')r.value?.close?.();
  return null
 }
 return results.map(r=>r.value)
}
