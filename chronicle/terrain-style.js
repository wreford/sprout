// Visual-only biome diversity. No change to movement, yields, terrain or saves.
// Broad patches make neighbouring landscapes coherent; tiny seeded variations
// avoid a repeated checkerboard or a different world after a reload.
const dry=new Set(['nile','mesopotamia','sahel','anatolia','rift'])
// Regional art only: this choice is not a saved game rule.
export const regionalTerrainAtlas=region=>dry.has(region)?'terrain-ancient-river-v159.webp':null
// In dry river worlds retain real exposed sand, clay and parched scrub,
// without turning the living floodplain, woodland, sea and snow into ochre.
// Both sheets are existing original material art; choose per material once.
export const regionalMaterial=material=>[1,2,7,8,9,15].includes(material)
const tropical=new Set(['mekong','indus'])
const cool=new Set(['great-lakes','baltic','andes','thames'])
const mediterranean=new Set(['aegean','anatolia'])
const unit=(seed,x,y)=>{
 let n=(seed|0)^Math.imul(x|0,0x9e3779b1)^Math.imul(y|0,0x85ebca77)
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b)
 return ((n^(n>>>16))>>>0)/4294967296
}
const pick=(items,n)=>items[Math.min(items.length-1,Math.floor(n*items.length))]
export function landscapeNoise(seed,x,y){
 const gx=Math.floor(x/4),gy=Math.floor(y/4),u=(x/4-gx),v=(y/4-gy),a=u*u*(3-2*u),b=v*v*(3-2*v)
 const p=unit(seed,gx,gy)*(1-a)+unit(seed,gx+1,gy)*a,q=unit(seed,gx,gy+1)*(1-a)+unit(seed,gx+1,gy+1)*a
 return {patch:p*(1-b)+q*b,detail:unit(seed^0x51f15e,x,y),offset:unit(seed^0x2918e1,x,y)}
}
export const isSeaTexture=i=>i>=12&&i<=14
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
