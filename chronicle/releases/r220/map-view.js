import {createMapMotionPreference} from './map-motion-preference.js';
import {grassPatches,createGrassWindLayer} from './map-grass-wind.js';
import {createAtlasHairLayer,HAIR_ART} from './atlas-hair-wind.js';
import {foliagePatch,foliageBudget,foliageScreenBox,foliageClear,foliageNeighborBounds,cutFoliagePath,createFoliageWindLayer} from './map-foliage-wind.js';
import {fishSchools,createFishLayer} from './map-fish.js';
import {waterFlowSample,createWaterFlowLayer} from './map-water-flow.js';
import {cloudShadowSample,createCloudShadowLayer} from './map-cloud-shadows.js';
import {birdFlightSample,createBirdLayer} from './map-birds.js';
import {createAtlasFog,chartedEdges,chartedEdgePath,shadeChartedEdge,inkChartedEdge} from './atlas-fog.js';
import {WATER_ART,waterKind,waterMaterialBase,wrapWaterTexture} from './water-material.js';
import {terrainBlendMasks} from './terrain-continuity.js';
import {createUnitShadowCache,shadowPlacement,frontierShadowContacts,SHADOW_SIZE} from './unit-shadow.js';
import {createMapIdleCamera} from './map-idle-camera.js';
import {physicalUrbanMap,physicalBuildingGeometry,urbanCategoryArt,buildingHit} from './urban-map.js';
import {riverChannel} from './rivers.js';
import {paintRivers,bankPosition,paintRiverBridge} from './river-view.js';
import {frontierType,frontierVisible} from './frontier-encounters.js';
import {revealedGatePlaces,gatePlaceGeometry,gateApertureHit,paintGateGround,paintGateAperture,gateLightSample,createGateLightLayer,GATE_MIN_RADIUS} from './gate-places.js';
import {settledGroundPlan} from './settled-ground.js';
import {CITY_NEIGHBORHOOD_ART,HOUSING_ART,housingVariant,neighborhoodDetail,planCityNeighborhoods,neighborhoodOpacity} from './city-neighborhood.js';
import {BATTLE_DURATION,BATTLE_LIMIT,visibleBattles,battlePriority,battleFrame,battleSparks} from './battle-presentation.js';
import {shorelineWavelets,waterGlints,createWaterLayer,fogMistSample,createFogMistLayer} from './map-atmosphere.js?v=96-journeys';
import {EVENT_DURATION,mapEventFrame,gateEventFrame,GATE_EVENT_KINDS,promotionEventFrame} from './map-events.js?v=92-culture';
import {landscapeNoise,terrainTexture,terrainFeature,isSeaTexture,harvestFrost,regionalTerrainAtlas,regionalMaterial,terrainAppearance,materialBase,materialBitmap,materialSheet,materialSampleOrigin,terrainPropVariant,terrainPropSheet,terrainThirdKitAllowed,cropThirdScenery,terrainPropCell,terrainComposition} from './terrain-style.js?v=99-harvest';
import {MAP_ART,MAP_ART_SIZE} from './map-art.js?v=96-journeys';
import {MAP_CIVILIZATION_ART} from './map-civilization-art.js';
import {MAP_EXPANSION_ART} from './map-expansion-art.js';
import {ATLAS_OUTFIT_ART,atlasOutfitIndex} from './atlas-equipment-art.js';
// Measured opaque lower-footprint bounds (bottom 13% of figure; alpha >=180).
// Long props/clothing displace the full-art centre; anchor the feet instead.
// Keep the original art and its full silhouette available to the hit solver.
export const UNIT_GROUND_CONTACT=Object.freeze({4:{groundX:111.5,groundWidth:81},33:{groundX:79,groundWidth:86},35:{groundX:79,groundWidth:76},57:{groundX:98,groundWidth:54},58:{groundX:95.5,groundWidth:47},59:{groundX:91,groundWidth:46},60:{groundX:97,groundWidth:50},61:{groundX:96,groundWidth:46}});
export const COMPANION_MAP_ART=Object.freeze({58:{i:0,x:66,y:12,w:59,h:168},59:{i:0,x:61,y:11,w:69,h:170}});
const ALL_MAP_ART={...MAP_ART,...MAP_EXPANSION_ART,...MAP_CIVILIZATION_ART,...ATLAS_OUTFIT_ART,56:{i:0,x:64,y:13,w:64,h:170},57:{i:0,x:65,y:11,w:61,h:170},...COMPANION_MAP_ART,60:{i:0,x:62,y:11,w:67,h:170},61:{i:0,x:64,y:9,w:63,h:174}};
for(const [n,ground] of Object.entries(UNIT_GROUND_CONTACT))ALL_MAP_ART[n]={...ALL_MAP_ART[n],...ground};
import {ARM_KEYS,EXPANDED_ARM_KEYS,ALL_ARM_KEYS,ARM_MARKERS} from './military.js?v=92-culture';
import {LEGACY_LEADERS,NEW_LEADERS,ADDED_LEADERS} from './leaders.js?v=96-journeys';
import {mapStyle,TACTICAL_PALETTE,movementCostLabel,cityArtStage,cityLandmarks,cityGrowthLayout,gemTradingPostArt,oreMineArt,landUseArt,cityHeritageArt} from './map-options.js?v=96-journeys';
import {UNIT_MARKERS} from './map-symbols.js?v=92-culture';
import {geometryOf,cityStates,hasCityStatePact,rivalLook,TERRAIN,rnd,owners,originTile,isMilitary,health,veteranRank,combatTargets,cityDistrict,domesticNetwork,PROJECTS} from './game-model.js?v=99-harvest';
const SQ=Math.sqrt(3), TILT=.80, ART={grass:0,forest:1,hill:2,mountain:3,desert:4,water:6,tundra:7};
const unitArtIndex={...Object.fromEntries(ARM_KEYS.map((k,i)=>[k,i+28])),...Object.fromEntries(EXPANDED_ARM_KEYS.map((k,i)=>[k,i+40])),traveler:15,warrior:12,archer:13,cavalry:14,scout:4,settler:5,builder:6,'field-physician':57};
// Old signature IDs remain 16–27; advanced units stay 28–35.
const signatureArtIndex=Object.freeze(Object.fromEntries([...LEGACY_LEADERS.map((k,i)=>[k,16+i]),...NEW_LEADERS.map((k,i)=>[k,36+i]),...ADDED_LEADERS.map((k,i)=>[k,52+i]),['amanirenas',56],['harald',60],['mamun',61]]));
// A companion keeps the same identity when recruited, moved, or upgraded.
const companionMapArt=Object.freeze({plateau:58,roc:59});
export const unitMapArtIndex=(u,state)=>atlasOutfitIndex(u,state)??(Object.hasOwn(companionMapArt,u.companion)?companionMapArt[u.companion]:Object.hasOwn(signatureArtIndex,u.variant)?signatureArtIndex[u.variant]:unitArtIndex[u.type]);
const unitGlyph={...Object.fromEntries(ALL_ARM_KEYS.map(k=>[k,ARM_MARKERS[k][0]])),traveler:"✧",warrior:'⚔',archer:'➶',cavalry:'♞',scout:'⌖',settler:'⚑',builder:'⚒','field-physician':'✚'};
const MINI_W=190,MINI_H=234;
// Engraved dark-map palette: unknown terrain alone uses these cached ink
// textures. Real terrain, borders, resources, routes and unit art stay intact.
export const CARTOGRAPHY_PALETTE=Object.freeze({ink:'#101820',fogLight:'#26333c',fogMid:'#202a32',fogDark:'#172028',fogStroke:'#586b7465',tacticalFog:'#202a32',label:'#14232bf8',badge:'#162029',mini:'#19252d',engraving:'#8faab546'});
// Decoration is a pure function of map index, never hidden terrain.
// One rare compass stamp, four quiet ink grains, all cached.
export function fogDecoration(k){const h=Math.imul((k|0)+1,0x9e3779b1)>>>0;return h%17===0?0:1+((h>>>16)&3)}
const mapX=(x,y,r)=>(x+(y&1)*.5)*SQ*r, mapY=(y,r)=>y*1.5*r*TILT;
// Default battlefield framing remains local. Zoom out into a lightweight
// regional strategy surface, without ever fitting an entire expedition map.
export const localMapMinRadius=(w,h)=>Math.max(22,w/(SQ*12),h/(1.5*TILT*14));
export function regionalMapMinRadius(w,h,geo){
 const avoidWhole=Math.min(w/(SQ*Math.max(1,geo.w-2)),h/(1.5*TILT*Math.max(1,geo.h-2)));
 return Math.max(10,w/(SQ*36),h/(1.5*TILT*34),avoidWhole);
}
export const regionalDetail=(r,w,h)=>r<28||w/(SQ*r)>22||h/(1.5*TILT*r)>24;

// A phone-sized portrait map can spend its pixel budget on the *whole*
// painting rather than a few detached sprites. Continuous gestures and
// map animations keep the cheaper 2x path; their final frame is native.
// Larger canvases and the separate effect layers retain their old caps.
export const NATIVE_MAP_PIXELS=3200000;
export function mapRasterDensity(w,h,density,moving=false){
 const base=Math.min(2,density||1),native=Math.min(3,density||1);
 if(moving||native<=base||w>600||h<w*.85)return base;
 return Math.round(w*native)*Math.round(h*native)<=NATIVE_MAP_PIXELS?native:base;
}
export function mapNeedsDetailLayers(raster,density){return raster<Math.min(3,density||1)&&density>2}


// One miniature placement for both animation endpoints and settled groups.
export function unitStackOffset(index,count,isCity){
 // Coordinates are the actual ground contact, not the centre of a sprite.
 // City units stand in the foreground without crossing the southern edge.
 const rows=Math.ceil(count/3),row=Math.floor(index/3),columns=Math.min(3,count-row*3);
 const x=(index%3-(columns-1)/2)*.48;
 const y=rows===1?(isCity?.32:.11):(isCity?.10:-.24)+(row/(rows-1))*(isCity?.24:.48);
 return [x,y];
}
// Standing figures have one geographic scale. Selection, city occupancy and
// entering/leaving a stack change only the marker and ground contact.
export function unitMapSize(radius){
 return Math.max(26,radius*1.35);
}
// Alpha bounds use the actual figure, not the varying transparent atlas padding.
export function figureBounds(bytes,width,height,threshold=100){
 let x0=width,y0=height,x1=-1,y1=-1;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(bytes[4*(y*width+x)+3]>=threshold){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 return x1<0?{x:0,y:0,w:width,h:height}:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}
}
export function figureLayout(bounds,size,mounted=false){
 const body=size*(mounted?1.05:.84),scale=body/Math.max(1,bounds.bodyHeight??bounds.h);
 // A hat can extend above the existing head; never shrink Atlas's body to
 // accommodate it. The same physical foot anchor applies to all outfits.
 return {scale,height:bounds.bodyHeight?bounds.h*scale:body,left:-(bounds.groundX??(bounds.x+bounds.w/2))*scale,top:-(bounds.y+bounds.h)*scale}
}
// In the illustrated view the actual silhouette is the touch target, from
// head to feet, rather than a tiny letter coin next to it.
export function figureHitRect(bounds,x,y,size,mounted=false,padding=5,flip=false){
 const layout=figureLayout(bounds,size,mounted),width=bounds.w*layout.scale,foot=y,left=layout.left+bounds.x*layout.scale;
 return {x:x+(flip?-left-width:left)-padding,y:foot-layout.height-padding,w:width+padding*2,h:layout.height+padding*2}
}
// The label solver reserves these actual projected figure silhouettes before
// placing city banners or resource markers. Keep draw and hit geometry aligned.
const mountedFigure=n=>[14,23,31,37,43,49,50].includes(n);
export const FIGURE_DETAIL_PIXELS=500000;
export function figureDetailRaster(n,x,y,size,flip,dpr){
 const cell=ALL_MAP_ART[n];if(!cell||dpr<=2)return null;
 const b=figureLayout(cell,size,mountedFigure(n)),side=MAP_ART_SIZE*b.scale;
 if(!Number.isFinite(side)||side<=0)return null;
 const pixels=Math.ceil(side*Math.min(3,dpr)),area=pixels*pixels;if(area>FIGURE_DETAIL_PIXELS)return null;
 return {side,left:x+(flip?-b.left-side:b.left),top:y+b.top,pixels,area};
}

function frontierFigureRect(u,x,y,size,padding=3){
 const [a,b,w,h]=frontierType(u).bounds,k=size*1.2/512;
 return {x:x+(a-256)*k-padding,y:y+(b-409.6)*k-padding,w:w*k+2*padding,h:h*k+2*padding}
}
export function figureScreenBoxes(f,r,tactical=false){
 const {u,x,y,size,rr,n,active,embarked}=f;
 const br=Math.max(10,rr*.92);
 const body=frontierType(u)&&!tactical?frontierFigureRect(u,x,y,size):tactical?{x:x-br-2,y:y-br-2,w:2*br+4,h:2*br+4}:embarked||!ALL_MAP_ART[n]?{x:x-size*.48,y:y-size*.48,w:size*.96,h:size*.96}:figureHitRect(ALL_MAP_ART[n],x,y,size,mountedFigure(n),3,!!f.flip);
 const boxes=[body];
 if((isMilitary(u)||frontierType(u))&&(tactical||active||health(u)<(frontierType(u)?.maxHP??100))){
  const bw=Math.max(19,r*.56),py=tactical?y-rr-8:y-size*(mountedFigure(n)?1.05:.84)-7,rank=veteranRank(u),chevrons=rank&&r>=28&&(active||tactical)?7:0;
  boxes.push({x:x-bw/2-1,y:py-chevrons-1,w:bw+2,h:6+chevrons});
 }
 return boxes
}
// Keep map labels visible around floating controls without changing their world
// position or hit target. Candidate locations are ranked by displacement.
export function placeMapLabel(x,y,width,height,w,h,obstacles=[]){
 const gap=5,hw=width/2,hh=height/2;
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 if(w<width+2*gap||h<height+2*gap)return null;
 const xs=[clamp(x,hw+gap,w-hw-gap)],ys=[clamp(y,hh+gap,h-hh-gap)];
 for(const o of obstacles){xs.push(clamp(o.x-hw-gap,hw+gap,w-hw-gap),clamp(o.x+o.w+hw+gap,hw+gap,w-hw-gap));ys.push(clamp(o.y-hh-gap,hh+gap,h-hh-gap),clamp(o.y+o.h+hh+gap,hh+gap,h-hh-gap))}
 let best=null,score=Infinity;
 for(const nx of xs)for(const ny of ys){
   if(obstacles.some(o=>nx+hw+gap>o.x&&nx-hw-gap<o.x+o.w&&ny+hh+gap>o.y&&ny-hh-gap<o.y+o.h))continue;
   const cost=(nx-x)**2+1.5*(ny-y)**2;if(cost<score){score=cost;best={x:nx,y:ny}}
 }
 return best
}
// Follow only a figure the player was already looking at. Reuse the same
// rectangle solver as map labels so the smallest camera shift takes the
// actual painted silhouette out of browser edges and floating controls.
export function selectedCameraNudge(before,after,w,h,obstacles=[],manual=false){
 if(manual||!before||!after||w<=1||h<=1||after.w<=0||after.h<=0)return null;
 const clear=(x,y)=>x>=0&&x<=w&&y>=0&&y<=h&&!obstacles.some(o=>x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h);
 let visible=0;
 for(const a of [.2,.5,.8])for(const b of [.2,.5,.8])if(clear(before.x+before.w*a,before.y+before.h*b))visible++;
 if(visible<3)return null; // Do not pull a browsed-away map back to Atlas.
 const x=after.x+after.w/2,y=after.y+after.h/2,fit=placeMapLabel(x,y,after.w,after.h,w,h,obstacles);
 if(!fit||Math.hypot(fit.x-x,fit.y-y)<1)return null;
 return {dx:fit.x-x,dy:fit.y-y};
}
// Bounded city labels keep their own territory identifiable in busy zoomed-out
// worlds. Pins have first claim, then selected and player cities. A compact
// insignia is preferable to a distant name that looks like another city.
export function compactCityLabel(x,y,width,height,w,h,obstacles,maxShift){
 const gap=4,hw=width/2,hh=height/2;
 if(w<width+gap*2||h<height+gap*2)return null;
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const cx=clamp(x,hw+gap,w-hw-gap),cy=clamp(y,hh+gap,h-hh-gap);
 const candidates=[[cx,cy]];
 for(const f of [.33,.66,1])for(let j=0;j<12;j++){
  const a=j*Math.PI/6;
  candidates.push([clamp(x+Math.cos(a)*maxShift*f,hw+gap,w-hw-gap),clamp(y+Math.sin(a)*maxShift*f,hh+gap,h-hh-gap)]);
 }
 let best=null,score=Infinity;
 // Cull everything outside the bounded search envelope once.
 const near=obstacles.filter(o=>o.x<x+maxShift+hw+gap&&o.x+o.w>x-maxShift-hw-gap&&o.y<y+maxShift+hh+gap&&o.y+o.h>y-maxShift-hh-gap);
 for(const [nx,ny] of candidates){
  const d=(nx-x)**2+(ny-y)**2,cost=(nx-x)**2+1.5*(ny-y)**2;
  if(d>maxShift**2||cost>=score)continue;
  if(near.some(o=>nx+hw+gap>o.x&&nx-hw-gap<o.x+o.w&&ny+hh+gap>o.y&&ny-hh-gap<o.y+o.h))continue;
  best={x:nx,y:ny};score=cost;
 }
 return best
}
// The same twelve slot shapes as the faction insignia sheet, rendered at
// canvas resolution so they remain legible even when a name is collapsed.
const FACTION_PATHS=[
 'M16 3v5m0 16v5M3 16h5m16 0h5M7 7l4 4m10 10 4 4M7 25l4-4m10-10 4-4M21 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 'M7 5h5v5h8V5h5v10l-3 3v9H10v-9l-3-3zM16 27v-7',
 'M16 3 22 13 16 17 10 13 16 3zM16 17v12M8 22h16',
 'M3 12c5-8 9-8 13 0s8 8 13 0M3 22c5-8 9-8 13 0s8 8 13 0',
 'M6 26C3 13 14 6 27 5c-1 15-9 24-21 21zM6 26 23 9',
 'M4 9l7 8 5-10 5 10 7-8-3 17H7zM8 22h16',
 'M16 3 29 16 16 29 3 16zM3 16h26M16 3v26',
 'M3 26 12 7l6 10 4-5 7 14zM9 14l3 3 3-3',
 'M24 5A13 13 0 1 0 26 26 11 11 0 0 1 24 5z',
 'M16 29V5M16 12c-7 0-9-5-9-8 5 0 9 3 9 8zm0 7c-7 0-9-5-9-8 5 0 9 3 9 8zm0 7c-7 0-9-5-9-8 5 0 9 3 9 8zM16 12c7 0 9-5 9-8-5 0-9 3-9 8zm0 7c7 0 9-5 9-8-5 0-9 3-9 8zm0 7c7 0 9-5 9-8-5 0-9 3-9 8z',
 'M4 18C4 5 20 2 26 12c7 13-10 22-16 11-4-8 7-13 11-6 2 4-3 7-5 3',
 'M5 16h22M16 5v22M5 16l4-4m-4 4 4 4m18-4-4-4m4 4-4 4M16 5l-4 4m4-4 4 4m-4 18-4-4m4 4 4-4'
];
const playerPath='M16 3 19 12 29 16 19 20 16 29 13 20 3 16 13 12z';
const neutralPath='M3 12 16 4 29 12H3zm3 3h20M8 15v10m8-10v10m8-10v10M4 27h24';
export const cityEmblemPath=faction=>faction<0?neutralPath:FACTION_PATHS[faction-1]||playerPath;
const emblemPaths=new Map();
function cityEmblem(ctx,faction,x,y,size,color){
 if(!emblemPaths.has(faction))emblemPaths.set(faction,new Path2D(cityEmblemPath(faction)));
 ctx.save();ctx.translate(x-size/2,y-size/2);ctx.scale(size/32,size/32);ctx.strokeStyle=color;ctx.lineWidth=2.8;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(emblemPaths.get(faction));ctx.restore()
}

export function hexEdge(x,y,r,j){
 const a=(j*60-90)*Math.PI/180,b=a+Math.PI/3;
 return [x+r*Math.cos(a),y+r*TILT*Math.sin(a),x+r*Math.cos(b),y+r*TILT*Math.sin(b)]
}
// A marker's whole circle must stay inside the projected hex. Try only
// interior points, choosing the one closest to its intended position and
// penalizing overlap with existing labels. The border itself is never a slot.
const badgeSlots=new Map();
function slotsFor(r,br){
 const key=r+':'+br;if(badgeSlots.has(key))return badgeSlots.get(key);
 const candidates=[[0,0]];for(const f of [.18,.30,.43,.55])for(let j=0;j<12;j++){const a=j*Math.PI/6;candidates.push([r*f*Math.cos(a),r*TILT*f*Math.sin(a)])}
 const edges=Array.from({length:6},(_,j)=>hexEdge(0,0,r,j));
 const valid=candidates.filter(([x,y])=>edges.every(([ax,ay,bx,by])=>Math.abs((bx-ax)*(y-ay)-(by-ay)*(x-ax))/Math.hypot(bx-ax,by-ay)>=br+2));
 badgeSlots.set(key,valid);if(badgeSlots.size>32)badgeSlots.delete(badgeSlots.keys().next().value);return valid
}
export function badgeInHex(cx,cy,r,br,wantX,wantY,occupied=[]){
 let best={x:cx,y:cy},score=Infinity;
 for(const [dx,dy] of slotsFor(r,br)){const x=cx+dx,y=cy+dy;
   let cost=(x-wantX)**2+(y-wantY)**2;
   for(const o of occupied){if(x+br+1>o.x&&x-br-1<o.x+o.w&&y+br+1>o.y&&y-br-1<o.y+o.h)cost+=r*r*2}
   if(cost<score){score=cost;best={x,y}}
 }
 return best
}
// Never choose a position which visually overlaps an occupied annotation.
// Shrink first, and only use a tiny fallback when a whole tile is occluded.
export function resourceBadgeSlot(cx,cy,r,preferredRadius,wantX,wantY,occupied=[]){
 const free=openBadgeSlot(cx,cy,r,preferredRadius,wantX,wantY,occupied)||openBadgeSlot(cx,cy,r,2,wantX,wantY,occupied);
 if(free)return {...free,mandatory:false};
 const pos=badgeInHex(cx,cy,r,3,wantX,wantY,occupied);return {...pos,br:3,mandatory:true}
}
export function openBadgeSlot(cx,cy,r,preferredRadius,wantX,wantY,occupied=[]){
 for(const br of [...new Set([preferredRadius,Math.max(6,preferredRadius-2),5,4])]){
  let best=null,score=Infinity;
  for(const [dx,dy] of slotsFor(r,br)){
   const x=cx+dx,y=cy+dy;
   if(occupied.some(o=>x+br+1>o.x&&x-br-1<o.x+o.w&&y+br+1>o.y&&y-br-1<o.y+o.h))continue;
   const cost=(x-wantX)**2+(y-wantY)**2;if(cost<score){score=cost;best={x,y,br}}
  }
  if(best)return best
 }
 return null
}
// The final contiguous path is all we can truthfully animate after a reducer
// discontinuity (a gate, removal, etc.). Never invent a segment through fog.
export function visibleMotionRoutes(traces,units,seen){
 const routes=new Map(),final=new Map(units.map(u=>[u.id,u.tile]));
 for(const {unit,tiles} of traces||[]){
  if(!final.has(unit)||!Array.isArray(tiles)||tiles.length<2)continue;
  const prior=routes.get(unit);
  routes.set(unit,prior?.at(-1)===tiles[0]?[...prior,...tiles.slice(1)]:[...tiles]);
 }
 for(const [id,tiles] of routes)if(tiles.at(-1)!==final.get(id)||!tiles.every(k=>seen.has(k)))routes.delete(id);
 return routes
}
// Direct resource artwork, not a coin over the landscape. The sprite sheet
// has grain, ore, gems, fish in row-major order; its square destination fits
// inside the radius reserved by the existing collision solver.
export const RESOURCE_ART_INDEX=Object.freeze({grain:0,ore:1,gems:2,fish:3});
export function resourceArtCell(kind,width,height){
 if(!Object.hasOwn(RESOURCE_ART_INDEX,kind)||!(width>0&&height>0))return null;const i=RESOURCE_ART_INDEX[kind];
 const sw=width/2,sh=height/2;return {sx:i%2*sw,sy:Math.floor(i/2)*sh,sw,sh};
}
export function resourceArtGeometry(x,y,br){
 const size=Math.max(1,Math.SQRT2*br),half=size/2;
 return {draw:{x:x-half,y:y-half,w:size,h:size},exact:{x:x-half-1,y:y-half-1,w:size+2,h:size+2},r:Math.max(8,br)};
}
export function preciseResourceHit(target,x,y){const b=target.exact;return !!b&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h}
// Cache the real game rule's output once per visible tile in the current
// immutable snapshot. Rule source changes also invalidate it. No reveal of
// unknown terrain and no calls during animations, pan or zoom redraws.
export function createTileYieldCache(read){
 let state=null,map=null,version=null,seen=new Set(),values=new Map();
 return {
  update(s,m,v=null){if(s!==state||m!==map||v!==version){state=s;map=m;version=v;seen=new Set(s?.explored||[]);values.clear()}},
  get(tile){if(!read||!state||!seen.has(tile)||!map?.[tile])return null;
   if(!values.has(tile)){const a=read(state,map,tile);values.set(tile,Array.isArray(a)&&a.length>=3&&a.slice(0,3).every(Number.isFinite)?Object.freeze(a.slice(0,3)):null)}
   return values.get(tile);
  }
 };
}
export const YIELD_COLORS=Object.freeze(['#c6e6a1','#efd0b6','#f4d581']);
export const YIELD_SHAPES=Object.freeze(['leaf','hammer','coin']);
// Tiny silhouettes, not piles of outlined beads. Each has one exact number.
export function drawYieldMark(ctx,kind,x,y,size){
 const a=size/2;ctx.fillStyle=YIELD_COLORS[kind];ctx.beginPath();
 if(kind===0){ctx.moveTo(x-a,y+a*.85);ctx.quadraticCurveTo(x-a*1.08,y-a*.85,x+a,y-a*.85);ctx.quadraticCurveTo(x+a*.85,y+a*.70,x-a,y+a*.85);ctx.closePath();ctx.fill();}
 else if(kind===1){ctx.moveTo(x-a,y-a*.78);ctx.lineTo(x+a,y-a*.78);ctx.lineTo(x+a,y-a*.12);ctx.lineTo(x+a*.24,y-a*.12);ctx.lineTo(x+a*.24,y+a*.88);ctx.lineTo(x-a*.24,y+a*.88);ctx.lineTo(x-a*.24,y-a*.12);ctx.lineTo(x-a,y-a*.12);ctx.closePath();ctx.fill();}
 else{ctx.arc(x,y,a*.80,0,Math.PI*2);ctx.lineWidth=Math.max(1,size*.15);ctx.strokeStyle=YIELD_COLORS[kind];ctx.stroke();}
}
// Retain vector quantities at native display density without
// increasing the terrain canvas. Geometry comes from the exact same slot.
export function yieldVectorRow({row,cx,cy}){
 const left=cx-row.width/2;
 const background='<rect x="'+(cx-row.width/2-1)+'" y="'+(cy-row.height/2)+'" width="'+(row.width+2)+'" height="'+row.height+'" rx="3" fill="#090f12" fill-opacity=".70"/>';
 return background+row.entries.map(q=>{
  const a=row.size/2,color=YIELD_COLORS[q.kind],x=left+q.markX,y=cy;
  const mark=q.kind===0?'<path d="M '+(-a)+' '+(a*.85)+' Q '+(-a*1.08)+' '+(-a*.85)+' '+a+' '+(-a*.85)+' Q '+(a*.85)+' '+(a*.70)+' '+(-a)+' '+(a*.85)+' Z" fill="'+color+'"/>':q.kind===1?'<path d="M '+(-a)+' '+(-a*.78)+' H '+a+' V '+(-a*.12)+' H '+(a*.24)+' V '+(a*.88)+' H '+(-a*.24)+' V '+(-a*.12)+' H '+(-a)+' Z" fill="'+color+'"/>':'<circle r="'+(a*.80)+'" fill="none" stroke="'+color+'" stroke-width="'+Math.max(1,row.size*.15)+'"/>';
  return '<g transform="translate('+x+' '+y+')">'+mark+'</g><text x="'+(left+q.textX)+'" y="'+cy+'" dominant-baseline="central" font-family="system-ui, sans-serif" font-weight="700" font-size="'+row.font+'" fill="'+color+'">'+q.text+'</text>';
 }).join('');
}
export const yieldReadableScale=(r,tactical=false,selected=false)=>r>=(selected?26:tactical?30:32);
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function yieldNumberRow(values,r,compact=false){
 const font=clamp(r*(compact?.21:.24),10,13),size=clamp(font*.85,8,10),gap=compact?3:4.5;
 let width=0;const entries=[];
 for(let kind=0;kind<3;kind++){
  const value=values?.[kind];if(!Number.isFinite(value)||value===0)continue;
  if(width)width+=gap;
  const text=String(value),textWidth=text.length*font*.64;
  entries.push({kind,text,markX:width+size/2,textX:width+size+1.4});
  width+=size+1.4+textWidth;
 }
 return {entries,size,font,width,height:font+3};
}
const overlapArea=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
function rowInHex(cx,cy,r,box){
 const x=Math.abs(box.x+box.w/2-cx)+box.w/2+1,y=Math.abs(box.y+box.h/2-cy)+box.h/2+1;
 return x<=SQ*r/2&&y<=TILT*(r-x/SQ);
}
export function yieldNumberSlot(cx,cy,r,values,obstacles=[]){
 // Low in the tile by default. Try neighbouring interior sites before
 // resorting to a smaller exact-count row on densely occupied hexes.
 const spots=[[0,.48],[0,.37],[0,.57],[-.25,.44],[.25,.44],[0,.24],[-.38,.22],[.38,.22],[0,.08],[0,-.12],[-.24,-.20],[.24,-.20],[0,-.28],[0,-.36],[0,-.48],[-.24,-.35],[.24,-.35]];
 for(const compact of [false,true]){
  const row=yieldNumberRow(values,r,compact);if(!row.width)return null;
  for(const [i,[dx,dy]] of spots.entries()){
   const x=cx+dx*r,y=cy+dy*r,box={x:x-row.width/2-1,y:y-row.height/2-1,w:row.width+2,h:row.height+2};
   if(!rowInHex(cx,cy,r,box))continue;
   let overlap=0;for(const o of obstacles)overlap+=overlapArea(box,o)*(o.resource?5:1);
   const candidate={...box,cx:x,cy:y,row,compact,overlap};
   if(!overlap)return candidate;

  }
 }
 // A crowded hex can be inspected when tapped; never paint yield numbers over a figure.
 return null;
}
// A focused attack can be a known approach target outside current range.
// Match exact faction/kind/id; never highlight an unrelated stack-mate.
export function combatTargetMarks(legal,focused,seen){
 const targets=(focused?[focused]:legal).filter(t=>seen.has(t.tile));
 return {targets,keys:new Set(targets.map(t=>(t.rival+1)+':'+t.kind+':'+t.id))}
}
// Retain only one bounded overview backing surface. A changing snapshot
// must repaint; a new selection/camera on the same frozen snapshot must not.
export function createMiniBaseCache(make,paint){
 let image=null,state=null,map=null;
 return {
  invalidate(s,m){if(s!==state||m!==map){state=null;map=null}},
  read(s,m){
   image??=make();
   if(s!==state||m!==map||!Object.isFrozen(s)){paint(image);state=s;map=m}
   return image;
  }
 };
}
export function mountMap(canvas,callbacks,mini){
 // Every tile question goes to the world on screen, whatever its size.
 const xy=k=>world.geo.xy(k),id=(x,y)=>world.geo.id(x,y),distance=(a,b)=>world.geo.distance(a,b),adjacent=k=>world.geo.adjacent(k);
 const ctx=canvas.getContext('2d',{alpha:false});let view={r:40,x:0,y:0},w=1,h=1,dpr=1,chromeBoxes=[],world=null,selection=-1,selectedUnit=null,mode='landscape',lastCentre=null,showRoutes=false,manualView=false,aimTarget=null;
 let atlas=new Image(),atlasVariety=true;atlas.onload=()=>{terrainCache.clear();patternTiles.clear();clearTerrainFacts();schedule()};atlas.onerror=()=>{if(atlasVariety){atlasVariety=false;clearTerrainFacts();atlas.src='./art/terrain-atlas.webp?v=7'}};atlas.src='./art/terrain-variety-v75.webp';
 // Use a second texture material atlas only for the dry river-basin palette.
 // Never invalidate simulation data or load both regional assets repeatedly.
 let regionalAtlas=new Image(),regionalRequested=false,regionalActive=false;
 function useRegionalTerrain(region){
  const file=regionalTerrainAtlas(region);
  if(file&&!regionalRequested){regionalRequested=true;regionalAtlas.src='./art/'+file}
  const enabled=!!(file&&regionalAtlas.complete&&regionalAtlas.naturalWidth);
  if(enabled!==regionalActive){regionalActive=enabled;terrainCache.clear();patternTiles.clear();clearTerrainFacts()}
 }
 regionalAtlas.onload=()=>{useRegionalTerrain(world?.state.arrival?.region);schedule()};
 regionalAtlas.onerror=()=>{regionalActive=false;terrainCache.clear();patternTiles.clear();clearTerrainFacts();schedule()};
 const variantAtlases=new Map();
 function variantAtlas(sheet){if(!sheet)return null;if(!variantAtlases.has(sheet)){const image=new Image();variantAtlases.set(sheet,image);image.onload=()=>{terrainCache.clear();patternTiles.clear();clearTerrainFacts();schedule()};image.src='./art/terrain-variant-'+(sheet===1?'a':'b')+'-v191.webp'}return variantAtlases.get(sheet)}
 function readyAppearance(id){const sheet=materialSheet(id);if(!sheet)return id;const image=variantAtlas(sheet);return image.complete&&image.naturalWidth?id:id-sheet*16}
 const terrainSource=material=>{
  if(regionalActive&&(material===undefined||regionalMaterial(material)||!atlasVariety||!atlas.complete||!atlas.naturalWidth))return regionalAtlas;
  const sheet=material===undefined?0:materialSheet(material),image=sheet?variantAtlases.get(sheet):null;return image?.complete&&image.naturalWidth?image:atlas;
 },hasTerrainVariety=()=>regionalActive||atlasVariety;
 let sprites=new Image();sprites.onload=()=>schedule();sprites.src='./art/sprites.webp?v=7';let scenery=new Image();scenery.onload=()=>schedule();scenery.src='./art/scenery.webp?v=7';let landmarks=new Image();landmarks.onload=()=>schedule();let landmarksRequested=false;function landmark(k,x,y,size){const fresh={observatory:0,railway:1,gardens:2,powergrid:3},legacy={pyramid:8,greatlibrary:9,aqueduct:10,canal:11};const i=fresh[k];if(i!==undefined&&!landmarksRequested){landmarksRequested=true;landmarks.src='./art/map-landmarks-v56.webp'}if(i!==undefined&&landmarks.complete&&landmarks.naturalWidth){const n=landmarks.naturalWidth/2;ctx.drawImage(landmarks,(i%2)*n,Math.floor(i/2)*n,n,n,x-size/2,y-size/2,size,size);return true}return legacy[k]!==undefined&&sprite(legacy[k],x,y,size)}function sprite(n,x,y,size){if(!sprites.complete||!sprites.naturalWidth)return false;let sw=sprites.naturalWidth/4,sh=sprites.naturalHeight/3;ctx.drawImage(sprites,(n%4)*sw,Math.floor(n/4)*sh,sw,sh,x-size/2,y-size/2,size,size);return true}let districts=new Image();districts.onload=()=>schedule();let districtsRequested=false;
 function district(k,x,y,size){if(!districtsRequested){districtsRequested=true;districts.src='./art/map-districts-v58.webp'}if(!districts.complete||!districts.naturalWidth)return false;const n=districts.naturalWidth/2;ctx.drawImage(districts,(k%2)*n,Math.floor(k/2)*n,n,n,x-size/2,y-size/2,size,size);return true}
 let heritageArt=new Image(),heritageRequested=false;heritageArt.onload=()=>schedule();
 function heritage(k,x,y,size){if(k<0)return false;if(!heritageRequested){heritageRequested=true;heritageArt.src='./art/map-city-heritage-v59.webp'}if(!heritageArt.complete||!heritageArt.naturalWidth)return false;const n=heritageArt.naturalWidth/2;ctx.drawImage(heritageArt,(k%2)*n,Math.floor(k/2)*n,n,n,x-size/2,y-size/2,size,size);return true}
 // A completed final project gets its own original silhouette, without
 // replacing the city's central architecture or adding a map badge.
 let celestialArt=null;
 function celestialLandmark(x,y,r){
  // 256px original alpha: [44,28] to [211,220]. Place the midpoint
  // of its plinth at the existing city ground plane and reserve only art.
  const size=r*1.02,scale=size/256,left=x+r*.48-127.5*scale,top=y+r*.16-220*scale;
  const bounds={x:left+44*scale,y:top+28*scale,w:167*scale,h:192*scale};
  if(bounds.x<w&&bounds.x+bounds.w>0&&bounds.y<h&&bounds.y+bounds.h>0){
   if(!celestialArt){celestialArt=new Image();celestialArt.onload=()=>schedule();celestialArt.src='./art/celestial-atlas-map-v171.webp'}
   if(celestialArt.complete&&celestialArt.naturalWidth)ctx.drawImage(celestialArt,left,top,size,size);
  }
  return bounds;
 }
 // Tall original miniatures share a measured ground anchor; they are loaded
 // only when a completed matching building is actually visible at map zoom.
 const neighborhoodImages=new Map();
 let housingImage=null;
 function housingArt(variant,x,foot,size){
  if(!housingImage){housingImage=new Image();housingImage.onload=()=>schedule();housingImage.src='./art/'+HOUSING_ART}
  if(!housingImage.complete||!housingImage.naturalWidth)return prop(7,x,foot,size,ctx.globalAlpha);
  const sw=housingImage.naturalWidth/3,sh=housingImage.naturalHeight/2;
  ctx.drawImage(housingImage,(variant%3)*sw,Math.floor(variant/3)*sh,sw,sh,x-size*.5,foot-size*.78,size,size);return true;
 }
 function neighborhoodArt(piece,x,y,r,figureBoxes){
  const placement=piece.physical?physicalBuildingGeometry(piece,x,y,r):null;if(placement){x=placement.x;y=placement.y;}
  const art=CITY_NEIGHBORHOOD_ART[piece.kind]||(piece.physical&&piece.kind==='celestial'?'celestial-atlas-map-v171.webp':null),sz=r*(placement?.scale??(piece.kind==='housing'?1.25:1.72)),foot=y+r*.13,left=x-sz*.5,top=foot-sz*.78;
  const bounds={x:left+sz*.14,y:top+sz*.10,w:sz*.72,h:sz*.68};
  ctx.save();ctx.globalAlpha=neighborhoodOpacity(bounds,figureBoxes,piece.tile===selection);
  // Union of the parcel and safe surrounding land clips taller roofs without
  // covering unknown geography or real map objects. The ground stays anchored.
  const clip=new Path2D();for(const tile of [piece.tile,...piece.overhang]){const [cx,cy]=pos(tile);for(let i=0;i<6;i++){const a=(i*60-90)*Math.PI/180,px=cx+Math.cos(a)*(r+.15),py=cy+Math.sin(a)*(r+.15)*TILT;i?clip.lineTo(px,py):clip.moveTo(px,py)}clip.closePath()}ctx.clip(clip);
  let drawn=false;if(art){let img=neighborhoodImages.get(art);if(!img){img=new Image();img.onload=()=>schedule();img.src='./art/'+art;neighborhoodImages.set(art,img)}if(img.complete&&img.naturalWidth){ctx.drawImage(img,left,top,sz,sz);drawn=true}else drawn=district(urbanCategoryArt(piece.kind,PROJECTS[piece.kind]),x,foot-sz*.26,sz*.91)}
  else if(piece.kind==='housing')drawn=housingArt(piece.variant,x,foot,sz);
  else if(piece.physical&&(piece.kind==='harbor'||piece.kind==='lighthouse'))drawn=maritime(piece.kind==='lighthouse'?1:0,x,foot-sz*.25,sz*.94);
  else drawn=landmark(piece.kind,x,foot-sz*.24,sz*.94)||(piece.physical&&district(urbanCategoryArt(piece.kind,PROJECTS[piece.kind]),x,foot-sz*.25,sz*.94));
  if(!drawn){ctx.fillStyle='#b5a58a';ctx.strokeStyle='#4b483d';ctx.lineWidth=1;ctx.fillRect(x-r*.29,foot-r*.37,r*.58,r*.37);ctx.strokeRect(x-r*.29,foot-r*.37,r*.58,r*.37);ctx.fillStyle='#685b49';ctx.beginPath();ctx.moveTo(x-r*.35,foot-r*.37);ctx.lineTo(x,foot-r*.63);ctx.lineTo(x+r*.35,foot-r*.37);ctx.fill()}
  ctx.restore();if(piece.physical){const hit={x:bounds.x-2,y:bounds.y-2,w:bounds.w+4,h:bounds.h+4,cx:x,cy:foot-sz*.34,clips:[piece.tile,...piece.overhang].map(pos),radius:r,tilt:TILT,slot:piece.slot,city:piece.city,faction:piece.faction,tile:piece.tile,center:piece.center,key:piece.key};buildingTargets.push(hit)}
 }
 let maritimeArt=new Image(),maritimeRequested=false;maritimeArt.onload=()=>schedule();
 function maritime(i,x,y,size,paint=ctx){if(!maritimeRequested){maritimeRequested=true;maritimeArt.src='./art/map-maritime-v61.webp'}if(!maritimeArt.complete||!maritimeArt.naturalWidth)return false;const n=maritimeArt.naturalWidth/2;paint.drawImage(maritimeArt,(i%2)*n,Math.floor(i/2)*n,n,n,x-size/2,y-size/2,size,size);return true}
 const pointers=new Map();let drag=null,pin=null,dirty=false;const staticCache=new Map();let unitTargets=[],cityTargets=[],resourceTargets=[],yieldTargets=[],gateTargets=[],buildingTargets=[],reachable=new Set(),settlementHint=null,waiting=new Set(),previewTile=-1,previewPath=[],raf=0;
 const reduced=createMapMotionPreference(canvas),waterFlowLayer=createWaterFlowLayer(canvas),waterLayer=waterFlowLayer||createWaterLayer(canvas),mistLayer=createFogMistLayer(canvas),gateLayer=createGateLightLayer(canvas),birdLayer=createBirdLayer(canvas),fishLayer=createFishLayer(canvas);let motion=null,work=null,battleFX=[],battleExpiryTimer=null,eventFX=[],eventExpiryTimer=null,friendMotion=new Map(),rivalMotion=new Map();
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})};
 // Target selection belongs to the miniature itself. One cached alpha-mask
 // canvas, pulsed by the compositor only; no extra map frames or new hit-boxes.
 let aimLayer=null,aimCtx=null,aimAnimation=null,aimPainted=false;
 function hideAim(){if(!aimLayer)return;aimLayer.style.visibility='hidden';aimAnimation?.pause()}
 function beginAim(enabled){
  aimPainted=false;if(!enabled){hideAim();return false}
  if(!aimLayer){aimLayer=document.createElement('canvas');aimCtx=aimLayer.getContext('2d');if(!aimCtx){aimLayer=null;return false}
   aimLayer.className='map-target-pulse';aimLayer.setAttribute('aria-hidden','true');aimLayer.tabIndex=-1;
   Object.assign(aimLayer.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',visibility:'hidden',opacity:'.24'});
   canvas.parentElement.append(aimLayer);
   if(typeof aimLayer.animate==='function'){aimAnimation=aimLayer.animate([{opacity:.10},{opacity:.32},{opacity:.10}],{duration:3200,iterations:Infinity,easing:'ease-in-out'});aimAnimation.id='map-target-pulse';aimAnimation.pause()}
  }
  const scale=Math.min(1.5,dpr),pw=Math.max(1,Math.round(w*scale)),ph=Math.max(1,Math.round(h*scale));
  if(aimLayer.width!==pw||aimLayer.height!==ph){aimLayer.width=pw;aimLayer.height=ph}
  aimCtx.setTransform(scale,0,0,scale,0,0);aimCtx.clearRect(0,0,w,h);return true
 }
 function finishAim(){
  if(!aimPainted){hideAim();return}
  aimCtx.save();aimCtx.globalCompositeOperation='source-in';aimCtx.fillStyle='#ff966f';aimCtx.fillRect(0,0,w,h);aimCtx.restore();
  aimLayer.style.visibility='inherit';
  if(reduced.matches){aimAnimation?.pause();if(aimAnimation)aimAnimation.currentTime=800;aimLayer.style.opacity='.24'}
  else if(aimAnimation&&aimAnimation.playState!=='running')aimAnimation.play()
 }

 const yieldCache=createTileYieldCache(callbacks.tileYields);
 const resourceArt=new Image();let resourceRequested=false;resourceArt.onload=()=>schedule();
 function resourceSprite(kind,x,y,br){
  if(!resourceRequested){resourceRequested=true;resourceArt.src='./art/map-resources-v109.webp'}
  const {draw}=resourceArtGeometry(x,y,br),cell=resourceArtCell(kind,resourceArt.naturalWidth,resourceArt.naturalHeight);
  if(!resourceArt.complete||!cell||draw.w<8)return false;
  ctx.save();ctx.shadowColor='#19160c';ctx.shadowBlur=Math.min(2,br*.17);
  ctx.drawImage(resourceArt,cell.sx,cell.sy,cell.sw,cell.sh,draw.x,draw.y,draw.w,draw.h);ctx.restore();return true;
 }

 reduced.addEventListener?.('change',()=>{waterLayer.hide();mistLayer.hide();gateLayer.hide();birdLayer.hide();fishLayer.hide();hideAim();clearBattleFX();schedule()});
 // A hidden page or non-map game pane must not run a background compositor.
 const app=canvas.closest?.('#app'),mapVisible=()=>!document.hidden&&!app?.inert&&(!app?.dataset.screen||app.dataset.screen==='orders');
 const idleCamera=createMapIdleCamera(canvas,{app,dialog:document.getElementById?.('dialog'),reduced,blocked:()=>!world||!!aimTarget||!!motion||!!work||friendMotion.size>0||rivalMotion.size>0||battleFX.length>0||eventFX.some(e=>!e.still)});
 document.addEventListener?.('visibilitychange',()=>{if(mapVisible())schedule();else{waterLayer.hide();mistLayer.hide();gateLayer.hide();birdLayer.hide();fishLayer.hide();hideAim();clearBattleFX()}});
 if(app&&typeof MutationObserver!=='undefined'){let visible=mapVisible();new MutationObserver(()=>{const next=mapVisible();if(next===visible)return;visible=next;if(next)schedule();else{waterLayer.hide();mistLayer.hide();gateLayer.hide();birdLayer.hide();fishLayer.hide();hideAim();clearBattleFX()}}).observe(app,{attributes:true,attributeFilter:['data-screen','inert']})}

 const mapDialog=document.getElementById?.('dialog');
 const cloudShadowLayer=createCloudShadowLayer(canvas,{reduced,app,dialog:mapDialog}),hairLayer=createAtlasHairLayer(canvas,schedule,{reduced,app,dialog:mapDialog});
 const foliageWind=createFoliageWindLayer(canvas,{reduced,app,dialog:mapDialog,schedule});let foliageFrame=null;const grassWind=createGrassWindLayer(canvas,{reduced,app,dialog:mapDialog});let grassScenery=null;
 if(mapDialog&&typeof MutationObserver!=='undefined')new MutationObserver(()=>{if(mapDialog.open){birdLayer.hide();fishLayer.hide();waterLayer.hide();gateLayer.hide()}else if(mapVisible())schedule()}).observe(mapDialog,{attributes:true,attributeFilter:['open']});

 let landArt=new Image(),landArtRequested=false;landArt.onload=()=>schedule();
 let gemTradingPost=null,fortArt=null,oreMine=null;
 function landProp(kind,tile,x,y,size,alpha=1){
  grassScenery?.push({x:x-size/2-3,y:y-size*.78-3,w:size+6,h:size+6});
  if(kind==='fort'){
   if(!fortArt){fortArt=new Image();fortArt.onload=()=>schedule();fortArt.src='./art/frontier-fort-map-v178.webp'}
   ctx.save();ctx.globalAlpha=alpha;
   if(fortArt.complete&&fortArt.naturalWidth)ctx.drawImage(fortArt,x-size/2,y-size*.78,size,size);
   else{ctx.fillStyle='#967650';ctx.strokeStyle='#291c12';ctx.lineWidth=Math.max(1,size*.025);ctx.beginPath();ctx.ellipse(x,y-size*.15,size*.25,size*.16,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#4f3927';ctx.beginPath();ctx.ellipse(x,y-size*.18,size*.16,size*.085,0,0,Math.PI*2);ctx.fill()}
   ctx.restore();return true;
  }

  // The 256-square alpha asset has bottom bounds at 199px, matching the
  // existing .78 ground anchor. Draw under units and final resource markers.
  if(gemTradingPostArt(kind,tile)&&x+size*.4375>0&&x-size*.4375<w&&y+size*(199/256-.78)>0&&y+size*(43/256-.78)<h){
   if(!gemTradingPost){gemTradingPost=new Image();gemTradingPost.onload=()=>schedule();gemTradingPost.src='./art/gem-trading-post-v166.webp'}
   if(gemTradingPost.complete&&gemTradingPost.naturalWidth){ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(gemTradingPost,x-size/2,y-size*.78,size,size);ctx.restore();return true}
  }
  // A worked ore deposit has a distinctive iron-rich adit, while an ordinary
  // hill mine keeps its existing stone quarry. Measured alpha bounds (23,81)
  // to (233,214) in the 256-square sprite, with ground at y=214.
  const oreGround=214/256;
  if(oreMineArt(kind,tile)&&x+size*(233/256-.5)>0&&x+size*(23/256-.5)<w&&y>0&&y+size*(81/256-oreGround)<h){
   if(!oreMine){oreMine=new Image();oreMine.onload=()=>schedule();oreMine.src='./art/ore-mine-map-v198.webp'}
   if(oreMine.complete&&oreMine.naturalWidth){ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(oreMine,x-size/2,y-size*oreGround,size,size);ctx.restore();return true}
  }
  const n=landUseArt(kind,tile,world.state.arrival?.region);
  if(n>=0){if(!landArtRequested){landArtRequested=true;landArt.src='./art/map-land-use-v57.webp'}
   if(landArt.complete&&landArt.naturalWidth){const cw=landArt.naturalWidth/3,ch=landArt.naturalHeight/2;ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(landArt,(n%3)*cw,Math.floor(n/3)*ch,cw,ch,x-size/2,y-size*.78,size,size);ctx.restore();return true}
  }
  return prop(({farm:4,mine:5,trade:6,timber:3})[kind],x,y,size,alpha)
 }
 // Actual known sites have grounded art, lazy-loaded by the visible biome.
 const gateImages=new Map();
 function gateImage(file){
  if(!gateImages.has(file)){const img=new Image();img.onload=()=>schedule();img.onerror=()=>schedule();gateImages.set(file,img);img.src='./art/'+file}
  return gateImages.get(file)
 }
 function ancientGateProp(p){
  const {left,top,size}=p;if(left+size<=0||left>=w||top+size<=0||top>=h)return p;
  const field=p.status==='field'||p.status==='field-cleared';
  const image=gateImage(p.art),fallbackFile=field?'ruin-chronolith-v188.webp':'ancient-gate-map-v182.webp',fallback=p.art===fallbackFile?image:gateImage(fallbackFile);
  const art=image.complete&&image.naturalWidth?image:fallback;
  if(!art.complete||!art.naturalWidth)return false;
  if(art===fallback&&image!==fallback)Object.assign(p,gatePlaceGeometry(p.x,p.y,p.r,fallbackFile,p.status),{art:fallbackFile});
  ctx.drawImage(art,p.left,p.top,p.size,p.size);return p;
 }
 let naturalArt=new Image(),naturalRequested=false;naturalArt.onload=()=>schedule();let naturalVariant=null,naturalThird=null,wideThirdRequested=false,wideThirdCells=null
 // Wide maps use separately decoded 320px crops, never direct draws from a
 // large RGBA sheet. The entire kit is bounded to 1.64 million source pixels.
 // While loading (or on error) retain exact prior two-sheet choices.
 function requestWideThird(){
  if(wideThirdRequested)return;wideThirdRequested=true;
  if(typeof createImageBitmap!=='function')return;
  const img=new Image();img.onload=async()=>{
   const cells=await cropThirdScenery(img,(image,...rect)=>createImageBitmap(image,...rect));
   if(cells){wideThirdCells=cells;schedule()}
  };
  img.src='./art/scenery-variant-b-v206.webp'
 }
 function windCanopy(k,variant,cell,left,top,size,draw){
  const f=foliageFrame,r=view.r;if(!f||k===null||f.records.length>=f.budget||!world.geo.around(k,1).every(t=>world.seen.has(t)))return false;
  const patch=foliagePatch(variant,cell);if(!patch)return false;
  const box=foliageScreenBox(patch,left,top,size);if(!foliageClear(box,w,h,f.obstacles))return false;
  // Later-painted neighbouring scenery must not be crossed by the raised
  // leaf patch. Earlier scenery retains the same intended depth overlap.
  for(const n of world.geo.adjacent(k)){if(n<=k||!world.seen.has(n)||!['forest','mountain','hill','desert','tundra'].includes(world.map[n].terrain))continue;
   const [x,y]=pos(n),values=landscape(n),feature=terrainFeature(values);if(feature.i<0)continue;
   if(riverChannel(world.map[n])){const [bx,by]=bankPosition(world.map[n],pos,r);if(!foliageClear(box,w,h,[{x:bx-r*.4,y:by-r*.35,w:r*.8,h:r*.65}]))return false;continue}
   const neighbors=values.terrain==='forest'&&values.detail>.54?edgeNeighbors(n).filter(t=>world.seen.has(t)&&world.map[t]?.terrain==='forest'&&!world.state.improvements[t]).length:0;
   for(const v of [0,1,2])for(const part of terrainComposition(values,feature,v,neighbors,false)){
    const cell=terrainPropCell({...values,riverBank:!!world.map[n].riverBank},part.i,part.variant),base=r*part.scale,g=part.variant?terrainPropVariant(part.i,base,part.variant,cell):{size:base,top:-base*.78},left=x+r*part.x-g.size/2,top=y+r*part.y+g.top;
    if(!foliageClear(box,w,h,[foliageNeighborBounds(part.variant,cell,left,top,g.size)]))return false
   }
  }
  if(!foliageWind.ready(patch.file))return false;
  cutFoliagePath(ctx,patch,left,top,size,draw);f.records.push({key:k+':'+variant+':'+cell,tile:k,patch,cell,left,top,size});f.obstacles.push(box);return true
 }
 function naturalProp(feature,x,y,r,variant=0,windTile=null){
  if(feature.i<0)return true
  if(!naturalRequested){naturalRequested=true;naturalArt.src='./art/scenery-variety-v75.webp'}
  if(variant===1&&!naturalVariant){naturalVariant=new Image();naturalVariant.onload=()=>schedule();naturalVariant.src='./art/scenery-variant-a-v191.webp'}
  const wide=variant===2&&!terrainThirdKitAllowed(w,h),cell=variant===2?feature.sheetIndex??feature.i:feature.i;
  if(wide){if(!wideThirdCells)return false;const {size,top}=terrainPropVariant(feature.i,r*feature.scale,2,cell),left=x+r*feature.x-size/2,upper=y+r*feature.y+top,draw=()=>ctx.drawImage(wideThirdCells[cell],left,upper,size,size);grassScenery?.push(foliageNeighborBounds(2,cell,left,upper,size));if(!windCanopy(windTile,2,cell,left,upper,size,draw))draw();return true}
  if(variant===2&&!naturalThird){naturalThird=new Image();naturalThird.onload=()=>schedule();naturalThird.onerror=()=>schedule();naturalThird.src='./art/scenery-variant-b-v206.webp'}
  const active=variant===2&&naturalThird?.complete&&naturalThird.naturalWidth?2:variant===1&&naturalVariant?.complete&&naturalVariant.naturalWidth?1:0,art=active===2?naturalThird:active===1?naturalVariant:naturalArt;
  if(!art.complete||!art.naturalWidth)return false
  const sourceCell=active===2?cell:feature.i,sw=art.naturalWidth/4,sh=art.naturalHeight/4,original=r*feature.scale,{size,top}=active?terrainPropVariant(feature.i,original,active,sourceCell):{size:original,top:-original*.78};
  const left=x+r*feature.x-size/2,upper=y+r*feature.y+top,draw=()=>ctx.drawImage(art,(sourceCell%4)*sw,Math.floor(sourceCell/4)*sh,sw,sh,left,upper,size,size);grassScenery?.push(foliageNeighborBounds(active,sourceCell,left,upper,size));if(!windCanopy(windTile,active,sourceCell,left,upper,size,draw))draw()
  return true
 }
 function naturalPart(part,values,k,x,y,r,sheet,windTile=null){
  if(sheet!==2)return naturalProp(part,x,y,r,sheet,windTile);
  // The willow is drawn only by a real neighbouring revealed river. Do not
  // query hidden geography or modify the ground material/phase pipeline.
  const riverBank=part.i===9&&values.terrain==='forest'&&!!world.map[k].riverBank&&edgeNeighbors(k).some(n=>world.seen.has(n)&&riverChannel(world.map[n]));
  return naturalProp({...part,sheetIndex:terrainPropCell({...values,riverBank},part.i,sheet)},x,y,r,sheet,windTile);
 }
 function naturalLandscape(k,x,y,r,regional){
  const values=landscape(k),feature=terrainFeature(values),portrait=terrainThirdKitAllowed(w,h),chosen=terrainPropSheet(world.state.seed,...xy(k),true);
  if(!portrait&&!wideThirdCells&&feature.i>=0&&chosen===2)requestWideThird();
  const variant=portrait||wideThirdCells?chosen:terrainPropSheet(world.state.seed,...xy(k),false);
  // Only charted, unimproved nearby woodland may affect forest composition.
  // Fogged geography never influences the silhouette or requests extra art.
  if(regional||values.terrain!=='forest')return naturalPart(feature,values,k,x,y,r,variant);
  const neighbors=values.detail>.54?edgeNeighbors(k).filter(n=>world.seen.has(n)&&world.map[n]?.terrain==='forest'&&!world.state.improvements[n]).length:0;
  const group=terrainComposition(values,feature,variant,neighbors,regional);
  let drawn=false;for(const [i,part] of group.entries())drawn=naturalPart(part,values,k,x,y,r,part.variant,i===group.length-1?k:null)||drawn;
  return drawn;
 }

 let passArt=null;
 function mountainPassProp(x,y,r){
  if(!passArt){passArt=new Image();passArt.onload=()=>schedule();passArt.onerror=()=>schedule();passArt.src='./art/mountain-pass-map-v170.webp'}
  if(!passArt.complete||!passArt.naturalWidth)return false;
  const size=r*1.75;ctx.drawImage(passArt,x-size/2,y-size*.72,size,size);return true
 }
 function prop(n,x,y,size,alpha=1){grassScenery?.push({x:x-size/2-3,y:y-size*.78-3,w:size+6,h:size+6});if(!scenery.complete||!scenery.naturalWidth)return false;const sw=scenery.naturalWidth/4,sh=scenery.naturalHeight/3;ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(scenery,(n%4)*sw,Math.floor(n/4)*sh,sw,sh,x-size/2,y-size*.78,size,size);ctx.restore();return true}
 function unitOffset(s,id,tile){
  const seen=new Set(s.explored),peers=[...s.units,...s.rivals.flatMap(q=>(q.units||[]).filter(u=>seen.has(u.tile)))].filter(u=>u.tile===tile),ix=peers.findIndex(u=>u.id===id);
  if(ix<0)return [0,.11];return unitStackOffset(ix,peers.length,s.cities.some(c=>c.tile===tile)||s.rivals.some(q=>q.cities.some(c=>c.tile===tile))||cityStates(s).some(c=>c.tile===tile));
 }
 function friendlyRoute(id,tiles,before,start,follow=false){
  const destination=tiles.at(-1),[tx,ty]=xy(destination);
  return {id,tiles,offset:unitOffset(before,id,tiles[0]),start,duration:Math.min(1350,Math.max(520,(tiles.length-1)*390)),fromX:view.x,fromY:view.y,toX:w/2-mapX(tx,ty,view.r),toY:h*.46-mapY(ty,view.r),follow}
 }
 function animateUnit(id,tiles){
  previewTile=-1;previewPath=[];if(tiles.length<2||reduced.matches){center(tiles.at(-1));return}
  lastCentre=tiles.at(-1);motion=friendlyRoute(id,tiles,world.state,performance.now(),true);schedule()
 }
 function selectedTravelerNudge(routes,before){
  if(manualView||pointers.size||!world)return null;
  const u=world.state.units.find(x=>x.id===selectedUnit&&x.type==='traveler'),old=before.units.find(x=>x.id===selectedUnit);
  if(!u||!old||old.tile===u.tile||!routes.has(u.id))return null;
  refreshChrome();
  const rect=(s,person)=>{
   const tile=person.tile,[cx,cy]=pos(tile),seen=new Set(s.explored),peers=[...s.units,...s.rivals.flatMap(q=>(q.units||[]).filter(v=>seen.has(v.tile)))].filter(v=>v.tile===tile);
   const city=s.cities.some(c=>c.tile===tile)||s.rivals.some(q=>q.cities.some(c=>c.tile===tile))||cityStates(s).some(c=>c.tile===tile);
   const [ox,oy]=unitStackOffset(Math.max(0,peers.findIndex(v=>v.id===person.id)),Math.max(1,peers.length),city),r=view.r;
   const f={u:person,x:cx+ox*r,y:cy+oy*r,size:unitMapSize(r,peers.length,city,true),rr:Math.max(9,r*(peers.length>1?.29:.34)),n:visualUnitIndex(person),active:true,embarked:world.map[tile].terrain==='water'};
   // The marked hex is part of the selection, so retain its outline too,
   // not only the body. Its extents match the 0.95r highlight in draw().
   const hx=r*.95*SQ/2+3,hy=r*.95*TILT+3,boxes=[...figureScreenBoxes(f,r,mode==='tactical'),{x:cx-hx,y:cy-hy,w:2*hx,h:2*hy}];
   const x=Math.min(...boxes.map(b=>b.x)),y=Math.min(...boxes.map(b=>b.y));
   return {x,y,w:Math.max(...boxes.map(b=>b.x+b.w))-x,h:Math.max(...boxes.map(b=>b.y+b.h))-y};
  };
  const d=selectedCameraNudge(rect(before,old),rect(world.state,u),w,h,chromeBoxes,manualView);
  return d?{...d,id:u.id,tile:u.tile}:null;
 }
 function animateFriendlies(traces,before=world.state,follow=true){
  motion=null;friendMotion.clear();previewTile=-1;previewPath=[];
  const routes=visibleMotionRoutes(traces,world.state.units,world.seen);
  const focus=[...traces].reverse().find(t=>routes.has(t.unit))?.unit;
  if(focus===undefined)return;
  // Automatic orders leave the map where you put it. Only the selected,
  // already visible traveller may receive the minimal safe-area pan.
  if(!follow){
   const nudge=selectedTravelerNudge(routes,before);
   if(reduced.matches){if(nudge){view.x+=nudge.dx;view.y+=nudge.dy;lastCentre=nudge.tile;draw()}return}
   const start=performance.now();
   for(const [id,tiles] of routes){
    const route=friendlyRoute(id,tiles,before,start);
    if(nudge&&id===nudge.id){motion={...route,follow:true,toX:view.x+nudge.dx,toY:view.y+nudge.dy};lastCentre=nudge.tile}
    else friendMotion.set(id,route);
   }
   schedule();return
  }
  lastCentre=routes.get(focus).at(-1);
  if(reduced.matches){center(lastCentre);return}
  const start=performance.now();
  for(const [id,tiles] of routes){
   const route=friendlyRoute(id,tiles,before,start,id===focus);
   if(id===focus)motion=route;else friendMotion.set(id,route);
  }
  schedule()
 }
 function clearBattleFX(){battleFX=[];if(battleExpiryTimer!==null){clearTimeout(battleExpiryTimer);battleExpiryTimer=null}}
 function animateBattles(events){
  if(!world||!mapVisible())return;
  const r=view.r,onscreen=k=>{const [x,y]=pos(k);return x>=-r&&x<=w+r&&y>=-r&&y<=h+r},still=reduced.matches;
  const selected=visibleBattles(events,world.seen).filter(e=>onscreen(e.from)&&onscreen(e.to)).sort((a,b)=>battlePriority(b)-battlePriority(a)).slice(0,BATTLE_LIMIT);
  if(!selected.length)return;
  clearBattleFX();battleFX=selected.map(e=>({...e,start:null,end:null,still,hitShown:false}));
  // Start the clock with the first actual paint, not while a busy browser
  // is still finishing the committed turn or loading the map.
  schedule()
 }
 function advanceBattleFX(now){
  if(!battleFX.length)return;
  let changed=false;
  battleFX=battleFX.filter(e=>world.seen.has(e.from)&&world.seen.has(e.to));
  for(const e of battleFX){
   if(e.start===null){e.start=now;e.end=now+BATTLE_DURATION;changed=true}
   else if(now>=e.end&&!e.hitShown&&!e.still){
    // A severely throttled browser may skip the whole impact phase. Show
    // one brief still receipt rather than flash nothing or replay the fight.
    e.still=true;e.start=now;e.end=now+180;changed=true
   }
  }
  battleFX=battleFX.filter(e=>now<e.end);
  if(!battleFX.length){clearBattleFX();return}
  if(changed){if(battleExpiryTimer!==null)clearTimeout(battleExpiryTimer);const end=Math.max(...battleFX.map(e=>e.end));
   battleExpiryTimer=setTimeout(()=>{battleExpiryTimer=null;schedule()},Math.max(1,end-now+20))}
  if(battleFX.some(e=>!e.still)&&!reduced.matches)schedule()
 }
 function battleLunge(u,tile,now,r){
  for(const event of battleFX){
   const attacker=event.presentation?.attackerId===u.id&&event.from===tile&&!event.presentation.attackerLost,
    defender=event.presentation?.defenderKind!=='city'&&event.presentation?.defenderId===u.id&&event.to===tile&&!event.presentation.defenderLost;
   if(!attacker&&!defender)continue;
   const frame=battleFrame(event,now-event.start,event.still||reduced.matches);if(!frame)continue;
   const offset=attacker?frame.lunge-frame.counterRecoil:frame.recoil;
   if(!offset)continue;
   const [ax,ay]=pos(event.from),[bx,by]=pos(event.to),d=Math.hypot(bx-ax,by-ay)||1;
   return [(bx-ax)*r*offset/d,(by-ay)*r*offset/d]
  }
  return [0,0]
 }
 function paintBattleGround(r,now,tactical){
  for(const e of battleFX){
   const f=battleFrame(e,now-e.start,e.still||reduced.matches);if(!f)continue;if(f.damage)e.hitShown=true;
   const [ax,ay]=pos(e.from),[bx,by]=pos(e.to),y=by-r*.12;
   ctx.save();ctx.globalAlpha=f.fade;ctx.lineCap='round';ctx.lineJoin='round';
   // Only an actual ranging action sends an abstract bright arc; melee is
   // represented by the attacker's short forward nudge and ground sparks.
   if(f.shot!==null&&!tactical){
    const at=t=>[ax+(bx-ax)*t,ay+(by-ay)*t-r*(.17+.54*4*t*(1-t))],p=at(f.shot),tail=at(Math.max(0,f.shot-.20));
    ctx.strokeStyle='#f7df9b';ctx.lineWidth=Math.max(1.8,r*.055);ctx.beginPath();ctx.moveTo(...tail);ctx.lineTo(...p);ctx.stroke();
    ctx.fillStyle='#fff0b4';ctx.beginPath();ctx.arc(...p,Math.max(2,r*.065),0,Math.PI*2);ctx.fill()
   }
   // Still receipts keep the exact damage numbers and combatants readable.
   // Motion mode plays directional contact sparks once; no red/amber ring
   // sits on a miniature. The existing lunge/projectile owns the draw clock.
   if(!tactical&&!f.settled){
    const style=e.presentation?.style||'melee',land=f.ranged?.37:.24;
    const paintBurst=(from,to,progress,seed,lost)=>{
     const sparks=battleSparks({from,to,r,progress,seed,style,lost});
     if(!sparks.length)return;
     const color=style==='relic'?'#a5e9ff':style==='ranged'?'#f0c38c':'#ffd086';
     ctx.lineWidth=Math.max(1.7,r*.048);ctx.strokeStyle=color;
     for(const q of sparks){ctx.globalAlpha=f.fade*q.alpha;ctx.beginPath();ctx.moveTo(q.tx,q.ty);ctx.lineTo(q.x,q.y);ctx.stroke()}
     ctx.lineWidth=Math.max(.8,r*.021);ctx.strokeStyle='#fff2cb';
     for(const q of sparks)if(q.core){ctx.globalAlpha=f.fade*q.alpha;ctx.beginPath();ctx.moveTo(q.tx,q.ty);ctx.lineTo(q.x,q.y);ctx.stroke()}
    };
    if(e.damage>0)paintBurst([ax,ay],[bx,by],(f.t-land)/.34,e.to,!!e.presentation?.defenderLost);
    if(e.counter>0)paintBurst([bx,by],[ax,ay],(f.t-land-.18)/.29,e.from,!!e.presentation?.attackerLost);
   }
   ctx.restore()
  }
 }
 function paintBattleNumbers(r,now,obstacles){
  for(const e of battleFX){
   const f=battleFrame(e,now-e.start,e.still||reduced.matches);if(!f)continue;
   const add=(tile,damage,lost,capture,color,breach=false)=>{if(!(damage>0))return;
    const [x,y]=pos(tile),size=Math.max(12,Math.min(17,r*.34)),plain='−'+damage,full=plain+(lost?' · Fallen':capture?' · Captured':breach?' · Breached':'');
    ctx.save();ctx.font='bold '+size+'px system-ui';
    const bh=size+7,cy=y-r*(.37+(f.settled?0:.25*f.hit)),maxShift=Math.max(38,Math.min(85,r*1.65));
    // Fixed-size local search, even on a zoomed-out map with hundreds of
    // figures. If a longer loss label will not fit, keep the exact number.
    for(const text of new Set([full,plain])){const bw=ctx.measureText(text).width+8,spot=compactCityLabel(x,cy,bw,bh,w,h,obstacles,maxShift);
     if(spot){ctx.globalAlpha=f.fade;label(text,spot.x,spot.y,size,color);obstacles.push({x:spot.x-bw/2,y:spot.y-bh/2,w:bw,h:bh});break}}
    ctx.restore()
   };
   if(f.damage)add(e.to,e.damage,e.presentation?.defenderLost,!!e.capture,'#ffba91',!!e.presentation?.breach);
   if(f.counter)add(e.from,e.counter,e.presentation?.attackerLost,false,'#ffe0a1')
  }
 }

 function animateEvents(events,{afterTravel=false}={}){
  if(!world||!events?.length)return;
  const now=performance.now(),still=reduced.matches,hero=world.state.units.find(u=>u.type==='traveler');
  const travel=afterTravel&&hero?(motion?.id===hero.id?motion:friendMotion.get(hero.id)):null;
  const visible=events.filter(e=>{
   if(!world.seen.has(e.tile)||!EVENT_DURATION[e.kind]||still&&!GATE_EVENT_KINDS.includes(e.kind)&&e.kind!=='promotion'&&!e.kind.startsWith('field-'))return false;
   if(e.kind!=='promotion')return true;
   const u=world.state.units.find(u=>u.id===e.unit&&u.tile===e.tile),[x,y]=pos(e.tile),r=view.r;
   return !!u&&x>=-r&&x<=w+r&&y>=-r&&y<=h+r;
  }).map(e=>{
   const gate=GATE_EVENT_KINDS.includes(e.kind),field=e.kind.startsWith('field-'),promotion=e.kind==='promotion',actor=field?travel:promotion&&afterTravel?(motion?.id===e.unit?motion:friendMotion.get(e.unit)):null,arrival=gate?travel:actor;
   const start=arrival?Math.max(now,arrival.start+arrival.duration):now;
   return {...e,start,duration:EVENT_DURATION[e.kind],still:still&&(gate||promotion||field)}
  });
  eventFX=[...eventFX,...visible].slice(-3);if(!eventFX.length)return;
  if(eventExpiryTimer!==null)clearTimeout(eventExpiryTimer);
  // A reduced-motion marker gets one paint and one expiry paint, no RAF loop.
  const expires=Math.max(...eventFX.map(e=>e.start+e.duration));
  eventExpiryTimer=setTimeout(()=>{eventExpiryTimer=null;schedule()},Math.max(1,expires-now+20));
  schedule()
 }
 function animateWork(tile){if(!reduced.matches){work={tile,start:performance.now(),duration:850};schedule()}}
 function animateRivals(traces,before=world.state){
  if(reduced.matches)return;
  const routes=visibleMotionRoutes(traces,world.state.rivals.flatMap(r=>r.units||[]),world.seen),start=performance.now();
  for(const [id,tiles] of routes)rivalMotion.set(id,{id,tiles,offset:unitOffset(before,id,tiles[0]),start,duration:Math.min(1100,Math.max(350,(tiles.length-1)*220))});
  if(rivalMotion.size)schedule()
 }
 function clearMotion(){hairLayer.pause();cloudShadowLayer.hide();fishLayer.hide();waterLayer.hide();mistLayer.hide();gateLayer.hide();motion=null;work=null;clearBattleFX();eventFX=[];if(eventExpiryTimer!==null){clearTimeout(eventExpiryTimer);eventExpiryTimer=null;}friendMotion.clear();rivalMotion.clear();previewTile=-1;previewPath=[]}
 function friendlyPosition(m,t){
  const f=t*t*(3-2*t),z=t*(m.tiles.length-1),i=Math.floor(z),p=pos(m.tiles[i]),q=pos(m.tiles[i+1]),v=z-i;
  const end=unitOffset(world.state,m.id,m.tiles.at(-1)),sx=m.offset[0]+(end[0]-m.offset[0])*f,sy=m.offset[1]+(end[1]-m.offset[1])*f;
  return {x:p[0]+(q[0]-p[0])*v+sx*view.r,y:p[1]+(q[1]-p[1])*v+sy*view.r-Math.abs(Math.sin(z*Math.PI*5))*view.r*.06,flip:q[0]<p[0],gait:Math.sin(z*Math.PI*8)*.025,tile:m.tiles[i+(v>=.5?1:0)]}
 }
 function frameMotion(){
  const now=performance.now(),friends=new Map(),rivals=new Map();advanceBattleFX(now);eventFX=eventFX.filter(e=>now-e.start<e.duration&&(e.kind!=='promotion'||world.state.units.some(u=>u.id===e.unit&&u.tile===e.tile)));if(!reduced.matches&&eventFX.some(e=>!e.still))schedule();
  if(motion){const t=Math.min(1,(now-motion.start)/motion.duration),f=t*t*(3-2*t);
   if(motion.follow){view.x=motion.fromX+(motion.toX-motion.fromX)*f;view.y=motion.fromY+(motion.toY-motion.fromY)*f}
   if(t>=1)motion=null;else{friends.set(motion.id,friendlyPosition(motion,t));schedule()}
  }
  for(const [id,m] of friendMotion){const t=Math.min(1,(now-m.start)/m.duration);if(t>=1){friendMotion.delete(id);continue}friends.set(id,friendlyPosition(m,t));schedule()}
  for(const [id,m] of rivalMotion){const t=Math.min(1,(now-m.start)/m.duration);if(t>=1){rivalMotion.delete(id);continue}rivals.set(id,friendlyPosition(m,t));schedule()}
  let build=1;if(work){build=Math.min(1,(now-work.start)/work.duration);if(build>=1)work=null;else schedule()}
  return {friends,build,rivals,now}
 }

 // Cache composited, world-aligned material tiles. Each known border fades to the adjoining
 // material at the shared edge, and elevation differences add subtle directional relief.
 const TEX=144,TR=TEX/2,AP=SQ*TR/2,LAND_HEIGHT={water:0,grass:.13,forest:.25,desert:.12,tundra:.18,hill:.60,mountain:1};
 const terrainCache=new Map(),patternTiles=new Map(),riverPatternCache=new WeakMap(),riverPathCache={};let lastTerrainMap=null,paintBudget=Infinity,terrainScratch=null;
 // A wide view shows thousands of small tiles: keep them small, and paint a few per frame.
 const smallTiles=()=>!world.geo.compact&&(regionalDetail(view.r,w,h)||view.r*dpr*2<76);
 function makeCanvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 // Prepare silhouettes once from the actual unit art. The cached dark keyline
 // keeps intricate figures readable over trees, cities, hills and highlighted hexes.
 // All cast shadows share the terrain's upper-left sun direction.
 const unitSheet=new Image();
 unitSheet.onload=()=>schedule();
 unitSheet.onerror=()=>schedule();
 unitSheet.src='./art/map-units-v77.webp';
 let signatureSheet=null,expansionSheet=null,civilizationSheet=null,kushSheet=null,physicianSheet=null,norseSheet=null,courierSheet=null;
 const companionSheets=new Map(),outfitSheets=new Map();
 function visualUnitIndex(u){const n=unitMapArtIndex(u,world.state);if(!ATLAS_OUTFIT_ART[n])return n;const sheet=spriteSheet(n);return sheet.complete&&sheet.naturalWidth?n:15}
 function spriteSheet(n){
   if(ATLAS_OUTFIT_ART[n]){if(!outfitSheets.has(n)){const sheet=new Image();sheet.onload=()=>schedule();sheet.onerror=()=>schedule();sheet.src='./art/'+ATLAS_OUTFIT_ART[n].file;outfitSheets.set(n,sheet)}return outfitSheets.get(n)}
   if(n<36)return unitSheet;
   if(n===61){if(!courierSheet){courierSheet=new Image();courierSheet.onload=()=>schedule();courierSheet.onerror=()=>schedule();courierSheet.src='./art/baghdad-courier-map-v182.webp'}return courierSheet}
   if(n===60){if(!norseSheet){norseSheet=new Image();norseSheet.onload=()=>schedule();norseSheet.onerror=()=>schedule();norseSheet.src='./art/norse-surveyor-map-v170.webp'}return norseSheet}
   if(n===58||n===59){if(!companionSheets.has(n)){const sheet=new Image();sheet.onload=()=>schedule();sheet.onerror=()=>schedule();sheet.src='./art/'+(n===58?'mara':'idris')+'-map-v169.webp';companionSheets.set(n,sheet)}return companionSheets.get(n)}
   if(n===57){if(!physicianSheet){physicianSheet=new Image();physicianSheet.onload=()=>schedule();physicianSheet.onerror=()=>schedule();physicianSheet.src='./art/field-physician-v167.webp'}return physicianSheet}
   if(n===56){if(!kushSheet){kushSheet=new Image();kushSheet.onload=()=>schedule();kushSheet.onerror=()=>schedule();kushSheet.src='./art/kushite-archer-v164.webp'}return kushSheet}
   if(n>=52){if(!civilizationSheet){civilizationSheet=new Image();civilizationSheet.onload=()=>schedule();civilizationSheet.onerror=()=>schedule();civilizationSheet.src='./art/map-signatures-v148.webp'}return civilizationSheet}
   if(n>=40){if(!expansionSheet){expansionSheet=new Image();expansionSheet.onload=()=>schedule();expansionSheet.onerror=()=>schedule();expansionSheet.src='./art/map-arms-expansion-v133.webp'}return expansionSheet}
   // Don't download the added art until a new signature actually enters view.
   if(!signatureSheet){signatureSheet=new Image();signatureSheet.onload=()=>schedule();signatureSheet.onerror=()=>schedule();signatureSheet.src='./art/map-signatures-v96.webp'}
   return signatureSheet
 }
 function ellipseShade(x,y,rx,ry,alpha){
   ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const grad=ctx.createRadialGradient(0,0,.13,0,0,1);
   grad.addColorStop(0,'rgba(5,15,20,'+alpha+')');grad.addColorStop(.58,'rgba(5,15,20,'+(alpha*.63)+')');grad.addColorStop(1,'rgba(5,15,20,0)');
   ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 const unitShadowCache=createUnitShadowCache(makeCanvas);
 function unitShadow(f,regional){
   const {u,x,y,size,n,flip}=f,cell=ALL_MAP_ART[n],hostile=frontierType(u);
   // Details at strategic overview scales need no long silhouette. At the
   // ordinary map zoom the actual source casts light consistently even when
   // the figure flips while marching. A new sprite loads its shadow lazily.
   if(!regional){
    const key=hostile?'frontier:'+u.type:'unit:'+n+':'+Number(!!flip);
    const shade=unitShadowCache.get(key,paint=>hostile?drawEncounter(u,0,0,SHADOW_SIZE,paint):drawUnitArt(n,0,0,SHADOW_SIZE,flip,true,0,paint),hostile?frontierShadowContacts(u.type):[]);
    if(shade){const q=shadowPlacement(x,y,size);ctx.drawImage(shade,q.x,q.y,q.w,q.h);return}
   }
   const width=cell?.groundWidth&&!hostile?cell.groundWidth*figureLayout(cell,size,mountedFigure(n)).scale:null;
   // Conservative small contact while art is loading, or at overview scale.
   // Never substitute a long or weapon-wide cast blob for a missing figure.
   ellipseShade(x,y,width?width*.58:size*.25,size*.075,.40);
 }
 const encounterArt=new Map();
 function drawEncounter(u,x,y,size,paint=ctx){
  const def=frontierType(u);let img=encounterArt.get(u.type);
  if(!img){img=new Image();img.onload=()=>schedule();img.src='./art/'+def.file;encounterArt.set(u.type,img)}
  const side=size*1.2;if(!img.complete||!img.naturalWidth)return false;
  paint.drawImage(img,x-side*.5,y-side*.8,side,side);return true
 }
 function drawUnitArt(n,x,y,size,flip,ready,gait=0,paint=ctx){
   const cell=ALL_MAP_ART[n],sheet=spriteSheet(n);if(!cell||!sheet.complete||!sheet.naturalWidth)return false;
   const b=figureLayout(cell,size,mountedFigure(n)),side=MAP_ART_SIZE*b.scale;
   if(!Number.isFinite(side)||side<=0)return false;
   paint.save();paint.translate(x,y);if(gait)paint.rotate(gait);if(flip)paint.scale(-1,1);
   // Spent figures stay opaque. The inspector and next-action control show readiness.
   const i=n>=40?cell.i:n>=36?cell.i-28:cell.i;if(n>=56)paint.drawImage(sheet,0,0,sheet.naturalWidth,sheet.naturalHeight,b.left,b.top,side,side);else paint.drawImage(sheet,(i%4)*MAP_ART_SIZE,Math.floor(i/4)*MAP_ART_SIZE,MAP_ART_SIZE,MAP_ART_SIZE,b.left,b.top,side,side);
   paint.restore();return true
 }
 // Fallback native-DPI bitmap per unobstructed settled figure, used only
 // when the main painting cannot afford native resolution.
 const detailFigures=new Map();let detailFigureLimit=FIGURE_DETAIL_PIXELS,detailFigureLayer=null,detailUsed=new Set(),detailPixels=0,budgetSource=null,budgetDPR=0;
 function startDetailFigures(){
  detailUsed.clear();detailPixels=0;
  const density=mapNeedsDetailLayers(dpr,devicePixelRatio||1)?devicePixelRatio:0,source=callbacks.yieldVersion?.();
  if(density===budgetDPR&&source===budgetSource)return;
  budgetDPR=density;budgetSource=source;const value=callbacks.figureBudget?.(density);
  detailFigureLimit=density>2?(Number.isFinite(value)?Math.min(FIGURE_DETAIL_PIXELS,Math.max(0,Math.floor(value))):FIGURE_DETAIL_PIXELS):0;
  let allocated=[...detailFigures.values()].reduce((sum,q)=>sum+q.area,0);
  for(const [key,item] of detailFigures){if(allocated<=detailFigureLimit)break;item.canvas.remove();detailFigures.delete(key);allocated-=item.area}
 }
 function finishDetailFigures(keep){
  for(const [key,item] of detailFigures){if(detailUsed.has(key))continue;item.canvas.style.visibility='hidden';if(!keep){item.canvas.remove();detailFigures.delete(key)}}
 }
 function detailFigure(u,n,x,y,size,flip,ready){
  const raster=figureDetailRaster(n,x,y,size,flip,devicePixelRatio);if(!raster)return false;
  const {side,left,top,pixels,area}=raster;if(left>=w||left+side<=0||top>=h||top+side<=0)return false;
  const key=(u.faction||0)+':'+u.id,signature=n+':'+side+':'+Number(!!flip)+':'+pixels;
  if(detailPixels+area>detailFigureLimit)return false;
  let item=detailFigures.get(key);if(!item||item.signature!==signature){
   // Evict hidden entries first to bound the allocated, not just visible,
   // bitmaps. Keep old geometry in the normal renderer if memory is tight.
   let allocated=[...detailFigures.values()].reduce((sum,q)=>sum+q.area,0)-(item?.area||0);
   for(const [k,q] of detailFigures){if(allocated+area<=detailFigureLimit)break;if(k===key||detailUsed.has(k))continue;q.canvas.remove();detailFigures.delete(k);allocated-=q.area}
   if(allocated+area>detailFigureLimit)return false;
   const image=item?.canvas||document.createElement('canvas');image.width=pixels;image.height=pixels;const paint=image.getContext('2d');if(!paint)return false;
   paint.setTransform(pixels/side,0,0,pixels/side,0,0);
   if(!drawUnitArt(n,x-left,y-top,size,flip,ready,0,paint)){if(item){image.remove();detailFigures.delete(key)}return false}
   if(!detailFigureLayer){detailFigureLayer=document.createElement('div');detailFigureLayer.className='map-figure-detail';detailFigureLayer.setAttribute('aria-hidden','true');Object.assign(detailFigureLayer.style,{position:'absolute',inset:'0',pointerEvents:'none'});canvas.insertAdjacentElement('afterend',detailFigureLayer)}
   if(!item){Object.assign(image.style,{position:'absolute',inset:'auto',pointerEvents:'none'});detailFigureLayer.append(image)}
   item={canvas:image,signature,area};detailFigures.set(key,item);
  }
  Object.assign(item.canvas.style,{left:left+'px',top:top+'px',width:side+'px',height:side+'px',visibility:'visible'});detailUsed.add(key);detailPixels+=area;return true;
 }
 const atlasFog=createAtlasFog(makeCanvas);
 const edgeLayer=makeCanvas(TEX),edgeCtx=edgeLayer.getContext('2d');
 // A small bounded cache of alpha stencils, independent of terrain identities
 // and camera. Each one is reused across all tiles with the same known,
 // same-family neighbour mask. No per-tile pixel readback.
 const blendMaskCache=new Map(),blendMaskLayer=makeCanvas(TEX),blendMaskCtx=blendMaskLayer.getContext('2d');
 function blendMasks(bits){
  if(blendMaskCache.has(bits)){const hit=blendMaskCache.get(bits);blendMaskCache.delete(bits);blendMaskCache.set(bits,hit);return hit}
  if(typeof blendMaskCtx.createImageData!=='function'||typeof blendMaskCtx.putImageData!=='function'||!blendMaskCtx.createImageData(1,1)?.data)return null;
  const arrays=terrainBlendMasks(TEX,bits),masks=arrays.map((alpha,i)=>{
   if(i&&!(bits&(1<<(i-1))))return null;
   const c=makeCanvas(TEX),g=c.getContext('2d'),image=g.createImageData(TEX,TEX);
   for(let p=0;p<alpha.length;p++){image.data[p*4+3]=alpha[p]}
   g.putImageData(image,0,0);return c
  });
  blendMaskCache.set(bits,masks);if(blendMaskCache.size>10)blendMaskCache.delete(blendMaskCache.keys().next().value);return masks
 }
 function paintContinuous(g,mt,adj,wx,wy){
  let bits=0;const groups=new Map([[mt,[0]]]),sea=seaMaterial(mt);
  for(let i=0;i<6;i++){const a=adj[i];if(a<0||seaMaterial(a)!==sea)continue;bits|=1<<i;const slots=groups.get(a)||[];slots.push(i+1);groups.set(a,slots)}
  if(groups.size===1){paintMaterial(g,mt,wx,wy);return true}
  const masks=blendMasks(bits);if(!masks)return false;
  g.clearRect(0,0,TEX,TEX);g.globalCompositeOperation='lighter';
  for(const [material,slots] of groups){
   edgeCtx.clearRect(0,0,TEX,TEX);paintMaterial(edgeCtx,material,wx,wy);
   let mask=masks[slots[0]];
   if(slots.length>1){blendMaskCtx.clearRect(0,0,TEX,TEX);blendMaskCtx.globalCompositeOperation='lighter';for(const i of slots)blendMaskCtx.drawImage(masks[i],0,0);blendMaskCtx.globalCompositeOperation='source-over';mask=blendMaskLayer}
   edgeCtx.globalCompositeOperation='destination-in';edgeCtx.drawImage(mask,0,0);edgeCtx.globalCompositeOperation='source-over';g.drawImage(edgeLayer,0,0)
  }
  g.globalCompositeOperation='source-over';return true
 }

 function edgeNeighbors(k){const [x,y]=xy(k),d=y&1;return [[x+d,y-1],[x+1,y],[x+d,y+1],[x+d-1,y+1],[x-1,y],[x+d-1,y-1]].map(p=>id(...p))}
 // Terrain facts are view-independent and remain fixed as the camera pans.
 // Clear them on every world update and on any asynchronous change in art
 // availability; keep the existing bitmap LRU and exact fog/shoreline keys.
 const visualFrame=new Map(),materialFrame=new Map(),terrainFacts=new Map();
 function clearTerrainFacts(){visualFrame.clear();materialFrame.clear();terrainFacts.clear()}
 let appearanceSeed=null,appearanceGeometry=null,appearanceChoices=null;
 function appearance(k,base){
  if(appearanceSeed!==world.state.seed||appearanceGeometry!==world.geo){appearanceSeed=world.state.seed;appearanceGeometry=world.geo;appearanceChoices=new Uint8Array(world.geo.n)}
  let value=appearanceChoices[k];if(!value){const [x,y]=xy(k);value=terrainAppearance(0,appearanceSeed,x,y)+1;appearanceChoices[k]=value}
  const choice=value-1;return base+choice-(regionalActive&&regionalMaterial(base)?16*materialSheet(choice):0);
 }
 function landscape(k){if(visualFrame.has(k))return visualFrame.get(k)
   const t=world.map[k],[x,y]=xy(k),v={terrain:t.terrain,region:world.state.arrival?.region,resource:t.resource,improvement:world.state.improvements[k],...landscapeNoise(world.state.seed,x,y)}
   // Only known neighbours can reveal a coastline, even in a mostly fogged world.
   if(t.terrain==='water')v.coastal=edgeNeighbors(k).some(n=>world.seen.has(n)&&world.map[n]?.terrain!=='water')
   visualFrame.set(k,v);return v
 }
 function material(k){if(materialFrame.has(k))return materialFrame.get(k)
   const t=world.map[k];let m;if(hasTerrainVariety()){const base=terrainTexture(landscape(k));m=waterSurface(base,true)?waterMaterialBase(base):readyAppearance(appearance(k,base))}else m=world.state.improvements[k]==='farm'?8:t.terrain==='water'?6:['forest','hill','mountain'].includes(t.terrain)?0:ART[t.terrain];
   materialFrame.set(k,m);return m
 }
 const seaMaterial=a=>hasTerrainVariety()?isSeaTexture(a):a===6
 // New sea art is requested only when rendering known water or a known
 // neighbour that actually contributes to its shoreline. Keep fallback art
 // while loading; once a texture is wrapped, no source-image reference or
 // mirrored sea bitmap is retained here.
 const waterSurfaces=new Map(),waterRequested=new Set();
 function waterSurface(base,request=false){
  const kind=waterKind(base);if(!kind||!hasTerrainVariety())return null;
  if(waterSurfaces.has(kind))return waterSurfaces.get(kind);
  if(request&&!waterRequested.has(kind)){
   waterRequested.add(kind);const image=new Image();
   image.onload=()=>{try{const surface=wrapWaterTexture(image,makeCanvas);if(surface){waterSurfaces.set(kind,surface);
    // Retain only the old canonical water pair used by rivers. The variant
    // sea stamps are no longer needed once this long surface is present.
    for(const key of patternTiles.keys())if(key!==13&&key!==14&&waterKind(materialBase(key))===kind)patternTiles.delete(key);
    terrainCache.clear();clearTerrainFacts();schedule()}}catch{/* retain existing atlas fallback */}};
   image.src='./art/'+WATER_ART[kind]
  }
  return null
 }
 // Homogeneous water needs no intermediary 144px tile. A native pattern
 // sampled directly by the map canvas preserves the original painting's
 // small details and exactly matches blended coastal tile world coordinates.
 function directSea(k,a){
  return (a===13||a===14)&&!!waterSurface(a)&&edgeNeighbors(k).every(n=>n<0||!world.seen.has(n)||material(n)===a)
 }
 function materialSource(a,river=false){const sea=!river&&(a===13||a===14)?waterSurface(a):null;if(sea)return sea;const key=materialBitmap(a);if(patternTiles.has(key))return patternTiles.get(key);let c=makeCanvas(288),g=c.getContext('2d'),stamp=makeCanvas(144),b=stamp.getContext('2d');const source=terrainSource(a),columns=hasTerrainVariety()?4:3,base=materialBase(a),sw=source.naturalWidth/columns,sh=source.naturalHeight/columns;b.drawImage(source,(base%columns)*sw+2,Math.floor(base/columns)*sh+2,sw-4,sh-4,0,0,144,144);for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.save();g.translate(x?288:0,y?288:0);g.scale(x?-1:1,y?-1:1);g.drawImage(stamp,0,0);g.restore()}patternTiles.set(key,c);return c}
 function riverWaterMaterials(){const src=terrainSource();if(!src.complete||!src.naturalWidth)return null;const scale=view.r/TR,pattern=a=>{const material=materialSource(a,true);let p=riverPatternCache.get(material);if(!p){p=ctx.createPattern(material,'repeat');if(p)riverPatternCache.set(material,p)}if(p?.setTransform)p.setTransform(new DOMMatrix([scale,0,0,scale*TILT,view.x,view.y]));return p};return {shallow:pattern(hasTerrainVariety()?14:6),deep:pattern(hasTerrainVariety()?13:6)}}
 function paintMaterial(g,a,wx,wy){const source=materialSource(a),[sx,sy]=materialSampleOrigin(a,wx,wy);const pat=g.createPattern(source,'repeat');g.save();g.translate(-sx,-sy);g.fillStyle=pat;g.fillRect(sx,sy,TEX,TEX);g.restore()}
 function terrainImage(k){
   let facts=terrainFacts.get(k);
   if(!facts){const mt=material(k),ns=edgeNeighbors(k),adj=ns.map(n=>n>=0&&world.seen.has(n)?material(n):-1),heights=ns.map(n=>n>=0&&world.seen.has(n)?LAND_HEIGHT[world.map[n].terrain]:-1),height=LAND_HEIGHT[world.map[k].terrain],frost=harvestFrost(world.state,world.map[k]),key=k+':'+mt+':'+adj.join('.')+':'+heights.join('.')+(frost?':f':'');facts={mt,adj,heights,height,frost,key};terrainFacts.set(k,facts)}
   const {mt,adj,heights,height,frost,key}=facts;
   const small=smallTiles(),name=small?'s'+key:key;let c=terrainCache.get(name);if(c){terrainCache.delete(name);terrainCache.set(name,c);return c}
   if(paintBudget<=0){if(!drag?.moved&&!pin&&!motion&&!friendMotion.size&&!rivalMotion.size)schedule();return null}paintBudget--;
   c=small?terrainScratch??=makeCanvas(TEX):makeCanvas(TEX);const g=c.getContext('2d',{alpha:false}),[tx,ty]=xy(k),wx=mapX(tx,ty,TR)-TR,wy=ty*1.5*TR-TR;
   const continuous=paintContinuous(g,mt,adj,wx,wy);if(!continuous)paintMaterial(g,mt,wx,wy);
   for(let j=0;j<6;j++){const a=adj[j];if(a<0)continue;const angle=(j*60-60)*Math.PI/180,nx=Math.cos(angle),ny=Math.sin(angle),outerX=TR+nx*AP,outerY=TR+ny*AP,inX=TR+nx*(AP-TR*.33),inY=TR+ny*(AP-TR*.33);
     if(!continuous&&a!==mt&&seaMaterial(a)===seaMaterial(mt)){edgeCtx.clearRect(0,0,TEX,TEX);paintMaterial(edgeCtx,a,wx,wy);edgeCtx.globalCompositeOperation='destination-in';let grad=edgeCtx.createLinearGradient(inX,inY,outerX,outerY);grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(.45,'rgba(0,0,0,.17)');grad.addColorStop(1,'rgba(0,0,0,.50)');edgeCtx.fillStyle=grad;edgeCtx.fillRect(0,0,TEX,TEX);edgeCtx.globalCompositeOperation='source-over';g.drawImage(edgeLayer,0,0)}
     if(seaMaterial(a)!==seaMaterial(mt)){let coast=g.createLinearGradient(inX,inY,outerX,outerY);if(seaMaterial(mt)){coast.addColorStop(0,'#1b779b00');coast.addColorStop(.58,'#4f97b240');coast.addColorStop(1,'#aacbd75c')}else{coast.addColorStop(0,'#dcbe8300');coast.addColorStop(.65,'#c6ae7c40');coast.addColorStop(1,'#d9c49b65')}g.fillStyle=coast;g.fillRect(0,0,TEX,TEX)}
     const delta=height-heights[j],light=-(nx+ny)*.707;if((!continuous||seaMaterial(a)!==seaMaterial(mt))&&Math.abs(delta)>.15){let amount=Math.min(.17,Math.abs(delta)*.20),bright=delta*light>0,shade=g.createLinearGradient(inX,inY,outerX,outerY);shade.addColorStop(0,'rgba(0,0,0,0)');shade.addColorStop(1,bright?'rgba(239,243,232,'+amount+')':'rgba(4,19,34,'+amount+')');g.fillStyle=shade;g.fillRect(0,0,TEX,TEX)}
   }
   // Physical coast contour: small, irregular foam strokes lie on the sea
   // side, not a uniform outline. Cache them with the existing material.
   // adj=-1 means hidden or absent; absolutely no foam from unknown land.
   if(seaMaterial(mt))for(const wave of shorelineWavelets(k,adj.map(a=>a>=0&&!seaMaterial(a)),TR)){
    const {p,q,s,alpha}=wave;
    g.beginPath();g.moveTo(TR+p[0],TR+p[1]);g.quadraticCurveTo(TR+q[0],TR+q[1],TR+s[0],TR+s[1]);
    g.lineCap='round';g.strokeStyle='rgba(216,239,242,'+(alpha*.72)+')';g.lineWidth=1.55;g.stroke()
   }
   if(frost){g.fillStyle='rgba(201,222,232,'+frost+')';g.fillRect(0,0,TEX,TEX)}
   if(small){const full=c;c=makeCanvas(64);c.getContext('2d',{alpha:false}).drawImage(full,0,0,64,64)}
   terrainCache.set(name,c);if(terrainCache.size>(small?3000:world.geo.compact?144:420))terrainCache.delete(terrainCache.keys().next().value);return c
 }

 function refreshChrome(){
   const bounds=canvas.getBoundingClientRect();chromeBoxes=[];
   for(const el of document.querySelectorAll('.mast,.hud,.nav,.map-tools,.inspector,#turn-control,#overview,#attention,#map-label,#yield-legend')){const q=el.getBoundingClientRect();if(q.width&&q.height&&q.right>bounds.left&&q.left<bounds.right&&q.bottom>bounds.top&&q.top<bounds.bottom)chromeBoxes.push({x:q.left-bounds.left,y:q.top-bounds.top,w:q.width,h:q.height})}
 }
 // Reallocate only on entry/exit of a continuous motion, never every frame.
 // A tap without a drag does not enter the cheaper path; CSS hit geometry
 // and the source/cache art are identical at either backing-store scale.
 function rasterMoving(){return !!(drag?.moved||pin||(!reduced.matches&&(motion||friendMotion.size||rivalMotion.size||work||battleFX.some(e=>!e.still)||eventFX.some(e=>!e.still))))}
 function sizeRaster(){dpr=mapRasterDensity(w,h,devicePixelRatio||1,rasterMoving());const pixelW=Math.round(w*dpr),pixelH=Math.round(h*dpr);if(canvas.width!==pixelW||canvas.height!==pixelH){canvas.width=pixelW;canvas.height=pixelH}}
 function resize(){let rect=canvas.getBoundingClientRect(),ow=w,oh=h;if(rect.width<=1||rect.height<=1)return;w=rect.width;h=rect.height;sizeRaster();refreshChrome();if(world&&(lastCentre===null||ow<=1||oh<=1))center(lastCentre??originTile(world.state));else{if(ow>1&&oh>1){view.x+=(w-ow)/2;view.y+=(h-oh)/2}if(world&&view.r<regionalMapMinRadius(w,h,world.geo)){const next=regionalMapMinRadius(w,h,world.geo),rat=next/view.r;view.x=w/2-(w/2-view.x)*rat;view.y=h*.46-(h*.46-view.y)*rat;view.r=next;clampView()}draw()}}
 resize();new ResizeObserver(resize).observe(canvas);const chromeObserver=new ResizeObserver(()=>{refreshChrome();schedule()});for(const el of document.querySelectorAll('.mast,.hud,.nav,.map-tools,.inspector,#turn-control,#overview,#attention,#map-label,#yield-legend'))chromeObserver.observe(el);
 function hexPath(c,r){ctx.beginPath();for(let j=0;j<6;j++){let a=(j*60-90)*Math.PI/180,x=c[0]+r*Math.cos(a),y=c[1]+r*TILT*Math.sin(a);j===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.closePath()}
 function pos(k){let [x,y]=xy(k);return [view.x+mapX(x,y,view.r),view.y+mapY(y,view.r)]}
 // Only the rows and columns on screen, however wide the world is. Order stays by tile.
 function* onScreen(margin){
  const {w:W,h:H}=world.geo,r=view.r,rows=1.5*r*TILT,cols=SQ*r,m=margin*r;
  const y0=Math.max(0,Math.ceil((-m-view.y)/rows)),y1=Math.min(H-1,Math.floor((h+m-view.y)/rows)),x0=Math.max(0,Math.ceil((-m-view.x)/cols-.5)),x1=Math.min(W-1,Math.floor((w+m-view.x)/cols));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)yield y*W+x
 }
 function color(tile){return TERRAIN[tile.terrain][1]}
 function label(str,x,y,size=12,color='#fff6da',font='bold'){ctx.font=font+' '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='#081b20cf';ctx.strokeText(str,x,y);ctx.fillStyle=color;ctx.fillText(str,x,y)}
 function plant(x,y,s,c){ctx.fillStyle='#132c27';ctx.fillRect(x-s*.08,y-s*.15,s*.16,s*.55);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y-s);ctx.lineTo(x-s*.58,y+s*.15);ctx.lineTo(x+s*.6,y+s*.15);ctx.closePath();ctx.fill();ctx.fillStyle='#a7c6a325';ctx.beginPath();ctx.moveTo(x,y-s);ctx.lineTo(x,y+s*.15);ctx.lineTo(x+s*.6,y+s*.15);ctx.closePath();ctx.fill()}
 function tileArt(tile,x,y,r,fallback=null,direct=null){const source=terrainSource();if(source.complete&&source.naturalWidth){if(direct&&tile.terrain==='water'&&directSea(tile.i,material(tile.i))&&direct(tile,x,y))return;const art=terrainImage(tile.i);if(art)ctx.drawImage(art,x-r,y-r*TILT,2*r,2*r*TILT);else if(fallback)fallback(tile,x,y);else{ctx.fillStyle=color(tile);ctx.fillRect(x-r,y-r,2*r,2*r)}return}
 ctx.fillStyle=color(tile);ctx.fillRect(x-r,y-r,2*r,2*r);
 let grad=ctx.createLinearGradient(x-r,y-r,x+r,y+r);grad.addColorStop(0,'#ffffff26');grad.addColorStop(.5,'#ffffff00');grad.addColorStop(1,'#00000050');ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r);
 for(let j=0;j<9;j++){let a=rnd(tile.i*29+j*19),b=rnd(tile.i*53+j*43),px=x+(a-.5)*r*1.7,py=y+(b-.5)*r*1.6;if(tile.terrain==='forest'){plant(px,py,r*(.16+b*.22),j%2?'#25513d':'#3f7950')}else if(tile.terrain==='hill'||tile.terrain==='mountain'){let z=r*(.22+a*.36);ctx.fillStyle=j%2?'#5e6b67':'#adac89';ctx.beginPath();ctx.moveTo(px-z,py+z*.45);ctx.lineTo(px,py-z);ctx.lineTo(px+z,py+z*.45);ctx.fill();if(tile.terrain==='mountain'){ctx.fillStyle='#e0e8de';ctx.beginPath();ctx.moveTo(px,py-z);ctx.lineTo(px-z*.27,py-z*.30);ctx.lineTo(px+z*.21,py-z*.2);ctx.fill()}}else if(tile.terrain==='water'){ctx.strokeStyle='#a5d5d022';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(px-r*.15,py);ctx.quadraticCurveTo(px,py-r*.07,px+r*.18,py);ctx.stroke()}else{ctx.fillStyle='#ffffff19';ctx.fillRect(px,py,r*.08,r*.03)}}}
 function tacticalMark(tile,x,y,r){
  const z=r*.25;if(r<19)return;ctx.save();ctx.strokeStyle='#f0ead077';ctx.fillStyle='#182d2e88';ctx.lineWidth=Math.max(1,r*.032);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
  if(tile.terrain==='forest'){for(const a of [-.5,.5]){const cx=x+a*z;ctx.moveTo(cx,y-z*.75);ctx.lineTo(cx-z*.43,y+z*.25);ctx.lineTo(cx+z*.43,y+z*.25);ctx.closePath()}ctx.fill();ctx.stroke()}
  else if(tile.terrain==='mountain'||tile.terrain==='hill'){ctx.moveTo(x-z,y+z*.5);ctx.lineTo(x-z*.25,y-z*.65);ctx.lineTo(x+z*.28,y+z*.15);ctx.lineTo(x+z*.6,y-z*.3);ctx.lineTo(x+z,y+z*.5);ctx.stroke()}
  else if(tile.terrain==='water'){for(let k=0;k<2;k++){ctx.moveTo(x-z,y+(k-.5)*z*.6);ctx.quadraticCurveTo(x,y+(k-.5)*z*.6-z*.35,x+z,y+(k-.5)*z*.6)}ctx.stroke()}
  else if(tile.terrain==='desert'){ctx.moveTo(x-z,y+z*.3);ctx.quadraticCurveTo(x,y-z*.7,x+z,y+z*.3);ctx.stroke()}
  else if(tile.terrain==='tundra'){for(let k=0;k<3;k++){const a=k*Math.PI/3;ctx.moveTo(x-Math.cos(a)*z*.6,y-Math.sin(a)*z*.6);ctx.lineTo(x+Math.cos(a)*z*.6,y+Math.sin(a)*z*.6)}ctx.stroke()}
  ctx.restore()
 }
 function tacticalUnit(u,x,y,rr,active,ready){const radius=Math.max(10,rr*.92),color=frontierType(u)?'#d17a64':u.faction?rivalLook(u.faction-1).color:active?'#f8de93':ready?'#a3ddc3':'#83929c';ctx.save();ctx.shadowColor='#061622';ctx.shadowBlur=2;ctx.beginPath();ctx.arc(x,y,radius+2,0,Math.PI*2);ctx.fillStyle='#102332';ctx.fill();ctx.shadowBlur=0;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=active?'#fff1bd':'#dce8eb';ctx.lineWidth=active?2:1;ctx.stroke();ctx.fillStyle='#142431';ctx.textAlign='center';ctx.textBaseline='middle';const marker=frontierType(u)?.marker||UNIT_MARKERS[u.type]?.[0]||'?';ctx.font='800 '+Math.max(7,radius*(marker.length===2?.75:1))+'px system-ui';ctx.fillText(marker,x,y+.5);ctx.restore();return radius}
 let vectorYields=null,lastVectorYield='';
 function showVectorYields(rows){
  if(!rows.length){if(vectorYields)vectorYields.style.visibility='hidden';return}
  if(!vectorYields){vectorYields=document.createElementNS('http://www.w3.org/2000/svg','svg');vectorYields.classList.add('map-yield-vector');vectorYields.setAttribute('aria-hidden','true');Object.assign(vectorYields.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'});canvas.parentElement.append(vectorYields)}
  const markup=rows.map(yieldVectorRow).join(''),key=w+':'+h+':'+markup;
  if(key!==lastVectorYield){vectorYields.setAttribute('viewBox','0 0 '+w+' '+h);vectorYields.setAttribute('preserveAspectRatio','none');vectorYields.innerHTML=markup;lastVectorYield=key}
  vectorYields.style.visibility='visible';
 }
 function draw(){if(!world||w<=1||h<=1)return;const {friends,build,rivals,now}=frameMotion(),phase=friends.size>0;sizeRaster();idleCamera.refresh();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=CARTOGRAPHY_PALETTE.ink;ctx.fillRect(0,0,w,h);const r=view.r,seen=world.seen,own=world.owner,regional=regionalDetail(r,w,h),tactical=mode==='tactical';
 const chartEdge=tactical?null:chartedEdgePath(chartedEdges({visible:onScreen(1),seen,pos,neighbors:edgeNeighbors,r}));
 if(chartEdge){atlasFog.paint(ctx,{x:view.x,y:view.y,r,w,h});shadeChartedEdge(ctx,chartEdge,r)}
 const activeUnit=world.state.units.find(u=>u.id===selectedUnit),{targets:aimed,keys:aimKeys}=combatTargetMarks(combatTargets(world.state,activeUnit),aimTarget,seen);
 const canAim=beginAim(aimed.some(t=>t.kind==='unit'||t.kind==='hostile')&&mapVisible()&&!phase&&!motion&&!rivals.size&&!work&&!battleFX.length&&!eventFX.length&&!drag?.moved&&!pin);
 unitTargets=[];cityTargets=[];resourceTargets=[];yieldTargets=[];gateTargets=[];buildingTargets=[];
 paintBudget=world.geo.compact?Infinity:tactical?0:regional&&(drag?.moved||pin||motion||friends.size||rivals.size)?0:60;const regionalPatterns=new Map();
 const regionalFill=(tile,x,y)=>{const source=terrainSource();if(!source.complete||!source.naturalWidth){ctx.fillStyle=color(tile);ctx.fillRect(x-r,y-r,2*r,2*r);return}const a=material(tile.i);let pattern=regionalPatterns.get(a);if(!pattern){pattern=ctx.createPattern(materialSource(a),'repeat');if(pattern?.setTransform){const scale=r/TR;pattern.setTransform(new DOMMatrix([scale,0,0,scale*TILT,view.x,view.y]))}regionalPatterns.set(a,pattern)}ctx.fillStyle=pattern||color(tile);ctx.fillRect(x-r,y-r,2*r,2*r);return !!pattern?.setTransform};
 for(const k of onScreen(1)){let [x,y]=pos(k);if(x<-r||x>w+r||y<-r||y>h+r)continue;const known=seen.has(k);
 // Landscape fog already forms one continuous chart below the known land.
 // Tactical mode alone retains the deliberate hex-by-hex reference grid.
 if(known||tactical){hexPath([x,y],r+.25);ctx.save();ctx.clip();if(known){const t=world.map[k];if(tactical){ctx.fillStyle=TACTICAL_PALETTE[t.terrain]||'#6d838b';ctx.fillRect(x-r,y-r,2*r,2*r)}else tileArt(t,x,y,r,regional?regionalFill:null,regionalFill)}else{ctx.fillStyle=CARTOGRAPHY_PALETTE.tacticalFog;ctx.fillRect(x-r,y-r,2*r,2*r);hexPath([x,y],r+.25)}
 if(known&&own[k]>=0){ctx.fillStyle=own[k]===0?'#53e5c61a':rivalLook(own[k]-1).color+'24';ctx.fillRect(x-r,y-r,2*r,2*r)}
 ctx.restore();ctx.strokeStyle=tactical?'#132833a6':mode==='landscape'?'#202d2a0b':'#202d2a30';ctx.lineWidth=regional?.4:tactical?1.1:.6;ctx.stroke();}
 if(!phase&&reachable.has(k)){hexPath([x,y],r-2);ctx.fillStyle='#6bf1ff24';ctx.fill();ctx.strokeStyle='#102b3dba';ctx.lineWidth=3.5;ctx.stroke();ctx.strokeStyle='#b3f0f7d9';ctx.lineWidth=1.8;ctx.stroke();}
 if(!phase&&known&&k===settlementHint){ctx.save();hexPath([x,y],r-4);ctx.strokeStyle='#f3d591';ctx.lineWidth=2.5;ctx.setLineDash([5,3]);ctx.stroke();ctx.restore()}
 if(!known)continue;
 }
 if(chartEdge)inkChartedEdge(ctx,chartEdge,r);
 if(world.state.riverNetworks===1)paintRivers(ctx,{map:world.map,visible:onScreen(2),seen,pos,r,tactical:mode==='tactical',water:mode==='tactical'?null:riverWaterMaterials,cache:riverPathCache,cameraKey:[view.x,view.y,r,w,h].join(':')});
 // Terrain features are original alpha sprites, depth-sorted by row, not painted into repeated square tiles.
 const urban=!tactical&&(neighborhoodDetail(r)||regional&&r>=15)?world.neighborhood:null;
 // Worn walking lanes and small earth courtyards connect actual developed
 // parcels. This sits under borders, architecture, resources and people.
 if(urban&&r>=22){
  const ground=world.settledGround??=settledGroundPlan(urban,world.map,world.geo,own,seen,world.state.improvements);
  const paths=new Path2D(),yards=new Path2D();
  for(const k of onScreen(2)){
   const plot=ground.plots.get(k);if(!plot)continue;
   const [x,y]=pos(k);if(x<-2*r||x>w+2*r||y<-2*r||y>h+2*r)continue;
   // Asymmetrical worn yard, with softened edges, under the real building.
   const rx=r*(plot.house?.43:.48),ry=r*.21;
   yards.moveTo(x+rx,y+r*.13);yards.ellipse(x,y+r*.13,rx,ry,.06,0,Math.PI*2);
   for(const b of ground.links.get(k)||[]){
    const [bx,by]=pos(b),dx=bx-x,dy=by-y,curve=((k+b)%3-1)*r*.12,L=Math.hypot(dx,dy)||1;
    paths.moveTo(x,y+r*.12);paths.quadraticCurveTo((x+bx)/2-dy/L*curve,(y+by)/2+r*.12+dx/L*curve,bx,by+r*.12);
   }
  }
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  ctx.strokeStyle='rgba(122,99,65,.16)';ctx.lineWidth=r*.22;ctx.stroke(paths);
  ctx.strokeStyle='rgba(176,142,93,.24)';ctx.lineWidth=r*.105;ctx.stroke(paths);
  ctx.fillStyle='rgba(139,111,75,.12)';ctx.fill(yards);ctx.strokeStyle='rgba(120,94,62,.11)';ctx.lineWidth=r*.12;ctx.stroke(yards);ctx.restore();
 }
 const cityTiles=new Set([...world.state.cities,...world.state.rivals.flatMap(q=>q.cities),...cityStates(world.state)].map(c=>c.tile)),passTiles=world.state.mountainPass===1?new Set([...world.state.cities,...world.state.rivals.flatMap(q=>q.cities)].filter(c=>c.buildings.includes('mountain-pass')).map(c=>c.passTile)):null;
 const gates=revealedGatePlaces({visible:onScreen(2),seen,map:world.map,state:world.state,pos,r,w,h,adjacent}),gateAt=new Map(gates.map(p=>[p.tile,p]));
 if(!tactical)for(const place of gates)paintGateGround(ctx,place);
 foliageFrame=null;grassScenery=null;
 if(!regional&&r>=30&&mapVisible()&&mode==='landscape'&&!reduced.matches&&!mapDialog?.open&&!aimTarget&&!motion&&!friends.size&&!rivals.size&&!work&&!battleFX.length&&!eventFX.length&&!drag?.moved&&!pin&&!previewPath.length){
  const obstacles=[...chromeBoxes];
  const reserve=(k,rx,up,down)=>{if(!seen.has(k))return;const [x,y]=pos(k);if(x+rx*r<0||x-rx*r>w||y+down*r<0||y-up*r>h)return;obstacles.push({x:x-rx*r,y:y-up*r,w:rx*2*r,h:(up+down)*r})};
  for(const u of [...world.state.units,...world.state.rivals.flatMap(q=>q.units||[]),...frontierVisible(world.state,seen)])reserve(u.tile,1.0,1.65,.75);
  for(const k of cityTiles)reserve(k,2.0,2.1,1.10);
  for(const p of gates)obstacles.push({x:p.left-5,y:p.top-5,w:p.size+10,h:p.size+10});
  for(const k of urban?.byTile.keys()||[])reserve(k,1.15,1.5,.65);
  for(const k of passTiles||[])reserve(k,1.1,1.5,.65);
  for(const k of onScreen(1))if(seen.has(k)&&world.map[k].resource)reserve(k,.70,.45,.78);
  if(selection>=0)reserve(selection,1,1.1,.9);
  for(const k of reachable.keys())reserve(k,.25,.65,.12);
  foliageFrame={budget:foliageBudget(w,h),obstacles,records:[]};grassScenery=[];
 }
 let fortOccupants=null;
 for(const k of onScreen(2)){if(!seen.has(k))continue;let [x,y]=pos(k);if(x<-2*r||x>w+2*r||y<-2*r||y>h+2*r)continue;
   const t=world.map[k],imp=world.state.improvements[k],n=rnd(k*117+9),o=rnd(k*31+8),occupied=cityTiles.has(k);
   if(tactical){if(t.terrain==='mountain'&&passTiles?.has(k))label('⌒',x,y,Math.max(10,r*.5),'#e7d6a5');else if(!occupied&&!imp)tacticalMark(t,x,y,r);if(imp&&!occupied)label({farm:'F',mine:'M',trade:'T',timber:'L',fort:'▣'}[imp],x,y,Math.max(9,r*.24),'#f4e8bf')}
   else if(!tactical&&occupied&&imp){const progress=work?.tile===k?build:1;landProp(imp,t,x+r*.53,y+r*.32,r*.73,.25+.75*progress)}
   if(!tactical&&!occupied&&!urban?.byTile.has(k)){
     if(riverChannel(t)){const [bx,by]=bankPosition(t,pos,r);if(imp&&imp!=='trade')landProp(imp,t,bx,by+r*.10,r*.50);else if(!imp&&t.terrain==='forest')prop(n>.52?2:3,bx,by+r*.12,r*.56);else if(!imp&&t.terrain==='hill')prop(1,bx,by+r*.14,r*.65);if(imp==='trade'&&seen.has(t.riverTo))paintRiverBridge(ctx,t,pos,r)}
     else if(imp){const progress=work?.tile===k?build:1;
      // Leave the courtyard visible below an occupying figure, never atop its HP.
      if(imp==='fort'){fortOccupants??=new Set([...world.state.units,...world.state.rivals.flatMap(q=>q.units||[])].map(u=>u.tile));const occupiedFort=fortOccupants.has(k);landProp(imp,t,x,y+r*(occupiedFort ? .59 : .25),r*((occupiedFort ? 1.57 : 1.26)+.18*progress),.25+.75*progress)}
      else landProp(imp,t,x,y+r*.25,r*(1.26+.18*progress),.25+.75*progress)
     }
     else if(t.terrain==='mountain'&&passTiles?.has(k)&&mountainPassProp(x,y,r)){}
     else if(naturalLandscape(k,x,y,r,regional)){}
     else if(t.terrain==='mountain')prop(0,x,y+r*.28,r*1.94);
     else if(t.terrain==='hill')prop(1,x,y+r*.29,r*1.66);
     else if(t.terrain==='forest'){prop(n>.52?2:3,x-r*.22,y+r*.12,r*1.15);prop(n>.52?3:2,x+r*.29,y+r*.42,r*.91)}
     else if(t.terrain==='desert'&&n>.36)prop(10,x+(o-.5)*r*.45,y+r*.28,r*1.25);
     else if(t.terrain==='tundra')prop(11,x,y+r*.28,r*1.35);

   }
   if(t.ruin){if(tactical)label('◇',x,y-r*.15,Math.max(12,r*.30),'#d9caba');else prop(8,x,y+r*.2,r*.95)}
   const place=gateAt.get(k);
   if(place&&tactical){
    const lit=['awakened','restoration','restored'].includes(place.status);
    if(!tactical)prop(8,x+r*.16,y+r*.19,r*.91);
    label(lit?'✦':place.status==='visited'?'◇':'✧',x,y-r*.38,Math.max(13,r*.36),lit?'#9bfff4':place.status==='visited'?'#c6b182':place.status==='waiting'?'#93baad':'#ffeb93')
   }
   // Resource artwork is drawn in a final legibility pass above terrain and units.
   if(!tactical&&imp&&imp!=='fort'&&(!scenery.complete||!scenery.naturalWidth))label({farm:'▧',mine:'⚒',trade:'═',timber:'L',fort:'▣'}[imp],x,y,Math.max(12,r*.27),'#e1f5d9');
   if(work?.tile===k){const z=.2+.8*(1-build);hexPath([x,y],r*(.45+build*.52));ctx.strokeStyle='rgba(255,234,157,'+z+')';ctx.lineWidth=3*(1-build)+.8;ctx.stroke()}
 }
 // A quiet cartographic vignette frames the landscape, not the figures or labels.
 if(!tactical){const shade=ctx.createRadialGradient(w*.5,h*.46,Math.min(w,h)*.30,w*.5,h*.46,Math.hypot(w,h)*.59);shade.addColorStop(0,'rgba(9,13,15,0)');shade.addColorStop(1,'rgba(8,18,32,.19)');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)}
 // Short local effects stay below figures, labels and resource markers.
 if(eventFX.length){const now=performance.now();for(const event of eventFX){
  const q=mapEventFrame(event.kind,now-event.start);if(!q||event.kind.startsWith('field-'))continue
  const [x,y]=pos(event.tile);if(x<-r||x>w+r||y<-r||y>h+r)continue
  if(event.kind==='promotion'){
   const p=promotionEventFrame(now-event.start,event.still||reduced.matches),u=world.state.units.find(u=>u.id===event.unit&&u.tile===event.tile);if(!p||!u)continue;
   const [ox,oy]=unitOffset(world.state,u.id,u.tile),cx=x+ox*r,cy=y+oy*r,a=p.fade,color='239,209,142';
   // A pair of restrained upward chevrons and a crest at the actual boots,
   // behind the unit art and separate from permanent health or selection.
   ctx.save();ctx.lineWidth=Math.max(1.5,r*.043);ctx.lineCap='round';ctx.lineJoin='round';
   ctx.beginPath();ctx.ellipse(cx,cy,r*p.ring,r*p.ring*.40,0,0,2*Math.PI);ctx.strokeStyle='rgba('+color+','+(a*.76)+')';ctx.stroke();
   for(const side of [-1,1]){
    const px=cx+side*r*.43,py=cy-r*p.lift,z=Math.max(3,r*.095);
    ctx.beginPath();ctx.moveTo(px-z,py+z*.4);ctx.lineTo(px,py-z*.6);ctx.lineTo(px+z,py+z*.4);
    ctx.strokeStyle='rgba(30,23,15,'+(a*.78)+')';ctx.lineWidth=Math.max(3,r*.09);ctx.stroke();
    ctx.strokeStyle='rgba('+color+','+a+')';ctx.lineWidth=Math.max(1.5,r*.043);ctx.stroke()
   }
   ctx.restore();continue;
  }
  const gate=gateEventFrame(event.kind,now-event.start,event.still||reduced.matches),loot=event.kind==='loot',research=event.kind==='research';
  if(gate){
   // An aperture is drawn at the actual ruin footprint, beneath figures and
   // labels. The same gate color/shape remains briefly still when reduced.
   const color=gate.color,a=gate.fade,cx=x+r*.16,cy=y-r*.21,rx=Math.max(8,r*.35)*gate.aperture,ry=Math.max(12,r*.54)*gate.aperture;
   ctx.save();ctx.lineWidth=Math.max(1.4,r*.045);
   const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r*.79);glow.addColorStop(0,'rgba('+color+','+(a*.22)+')');glow.addColorStop(1,'rgba('+color+',0)');ctx.fillStyle=glow;ctx.fillRect(cx-r,cy-r,2*r,2*r);
   // A dark keyline makes the bright portal readable against pale sand.
   ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,2*Math.PI);ctx.strokeStyle='rgba(11,24,25,'+a+')';ctx.lineWidth=Math.max(3,r*.10);ctx.stroke();
   ctx.strokeStyle='rgba('+color+','+a+')';ctx.lineWidth=Math.max(1.5,r*.046);ctx.stroke();
   ctx.beginPath();ctx.ellipse(cx,y+r*.15,r*gate.ring,r*gate.ring*.43,0,0,2*Math.PI);ctx.strokeStyle='rgba('+color+','+(a*.65)+')';ctx.stroke();
   // Six small masonry-like ticks, stationary in reduced-motion mode.
   for(let i=0;i<6;i++){const d=i*Math.PI/3+(gate.still?0:gate.ease*.30),px=cx+Math.cos(d)*rx,py=cy+Math.sin(d)*ry,z=Math.max(1.5,r*.055);ctx.fillStyle='rgba('+color+','+(a*.92)+')';ctx.beginPath();ctx.moveTo(px,py-z);ctx.lineTo(px+z,py);ctx.lineTo(px,py+z);ctx.lineTo(px-z,py);ctx.closePath();ctx.fill()}
   ctx.restore();continue
  }
  const color=research?'165,214,250':'248,214,136',a=q.fade;
  ctx.save();ctx.lineWidth=Math.max(1.2,r*.035);
  for(let j=0;j<2;j++){const z=r*(.26+q.ease*.78-j*.10);ctx.beginPath();ctx.ellipse(x,y+r*.09,z,z*.55,0,0,2*Math.PI);ctx.strokeStyle='rgba('+color+','+(a*(j?.34:.88))+')';ctx.stroke()}
  if(loot||research){
   for(let i=0;i<5;i++){const angle=i*2*Math.PI/5+q.ease*.24,dist=r*(.14+q.ease*.55),px=x+Math.cos(angle)*dist,py=y+Math.sin(angle)*dist*.4-r*q.ease*.40,size=Math.max(1.2,r*.04*(1-q.t*.45));ctx.fillStyle='rgba('+color+','+(a*.88)+')';ctx.beginPath();ctx.moveTo(px,py-size);ctx.lineTo(px+size,py);ctx.lineTo(px,py+size);ctx.lineTo(px-size,py);ctx.closePath();ctx.fill()}
  }
  ctx.restore()
 }}
 // Borders use exact shared hex vertices, with one stroke per faction.
 // Painting all under-strokes before the colours removes capped seams and little
 // gaps at corners; a shared frontier is emitted once, for the lower owner id.
 const frontiers=new Map();
 for(const k of onScreen(1)){if(!seen.has(k)||own[k]<0)continue;let [x,y]=pos(k);if(x<-r||x>w+r||y<-r||y>h+r)continue;
  const ns=edgeNeighbors(k),country=own[k];if(!frontiers.has(country))frontiers.set(country,new Path2D());const outline=frontiers.get(country);
  for(let j=0;j<6;j++){const n=ns[j];if(n>=0&&seen.has(n)&&(own[n]===country||(own[n]>=0&&own[n]<country)))continue;
   const [ax,ay,bx,by]=hexEdge(x,y,r,j);outline.moveTo(ax,ay);outline.lineTo(bx,by);
  }
 }
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=regional?2.5:tactical?4.2:2.8;ctx.strokeStyle='#18251dbb';for(const path of frontiers.values())ctx.stroke(path);
 ctx.lineWidth=regional?1.4:tactical?2.2:1.6;for(const [country,path] of frontiers.entries()){ctx.strokeStyle=country===0?'#a9eb91':rivalLook(country-1).color;ctx.stroke(path)}ctx.restore();
 // Trade roads only appear for a selected city (or opt-in Watch overview).
 const routeCity=selectedUnit===null?world.state.cities.find(c=>c.tile===selection):null,ambientRoutes=new Set();
 if(showRoutes||routeCity){
  const network=world.network??=domesticNetwork(world.state,world.map,own);
  for(const route of network.routes){
   if(!showRoutes&&route.from!==routeCity?.id&&route.to!==routeCity?.id||!route.tiles.every(k=>seen.has(k)))continue;
   for(const k of route.tiles)ambientRoutes.add(k);
   ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
   for(const [j,k] of route.tiles.entries()){const [x,y]=pos(k);if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y)}
   ctx.strokeStyle='#14252cbb';ctx.lineWidth=Math.max(3,r*.09);ctx.stroke();ctx.strokeStyle=route.kind==='sea'?'#8ce8ec':route.kind==='rail'?'#d5e5ec':'#edc77a';ctx.lineWidth=Math.max(1.5,r*.044);ctx.setLineDash(route.kind==='sea'?[4,5]:route.kind==='rail'?[2,4]:[8,5]);ctx.stroke();ctx.restore();
   if(route.kind==='rail'&&!tactical)for(let j=1;j<route.tiles.length-1;j++){const k=route.tiles[j],t=world.map[k];if(riverChannel(t)&&seen.has(t.riverTo))paintRiverBridge(ctx,t,pos,r,route.tiles[j-1],route.tiles[j+1])}
   if(route.kind==='sea'&&!tactical&&r>=24){const k=route.tiles[Math.floor(route.tiles.length/2)],[x,y]=pos(k);if(world.map[k].terrain==='water'&&x>-r&&x<w+r&&y>-r&&y<h+r)maritime(world.state.techs.includes('navigation')?3:2,x,y,r*.85)}
  }
 }
 if(!phase&&previewPath.length>1){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();for(let i=0;i<previewPath.length;i++){const [x,y]=pos(previewPath[i]);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.strokeStyle='#092a3bcf';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='#ffe7a5';ctx.lineWidth=2.8;ctx.setLineDash([7,4]);ctx.stroke();ctx.setLineDash([]);for(let i=1;i<previewPath.length;i++){const [x,y]=pos(previewPath[i]);ctx.fillStyle='#ffdb8b';ctx.strokeStyle='#122b3c';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,i===previewPath.length-1?5:3,0,Math.PI*2);ctx.fill();ctx.stroke()}ctx.restore()}
 if(selection>=0){let p=pos(selection);hexPath(p,r*.95);ctx.strokeStyle='#143340c0';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='#ffe069';ctx.lineWidth=3.4;ctx.stroke()}
 // Tall monuments stand above ground borders and underneath units and
 // resources; a neighboring hex outline never cuts their stonework.
 if(!tactical)for(const p of gates){
  const {x,y,status}=p,field=status==='field'||status==='field-cleared',lit=['awakened','restoration','restored'].includes(status);
  if(!ancientGateProp(p)){prop(8,x+r*.16,y+r*.19,r*(status==='dormant'||status==='visited'?.78:1.2));if(!regional&&!field)label(lit?'✦':status==='visited'?'◇':'✧',x,y-r*.38,Math.max(13,r*.36),lit?'#9bfff4':status==='waiting'?'#93baad':'#ffeb93')}
  else {paintGateAperture(ctx,p);gateTargets.push(p)}
  // A brief, local sparkle over the actual recovered object, with no rings
  // or HUD clutter. Units and labels are still painted afterwards.
  if(field&&eventFX.length){const e=eventFX.find(v=>v.tile===p.tile&&v.kind.startsWith('field-'));const q=e&&mapEventFrame(e.kind,performance.now()-e.start);if(q){
   const a=e.still?.86:q.fade,t=e.still?.58:q.ease,colors={ 'sun-seal':'255,219,139','star-lens':'177,231,255',hourglass:'253,170,106'},color=colors[e.relic]||'201,245,207';
   ctx.save();ctx.lineCap='round';
   for(let i=0;i<6;i++){const ang=i*Math.PI*2/6+.43,dist=p.size*(.14+.28*t),px=p.cx+Math.cos(ang)*dist,py=p.cy+Math.sin(ang)*dist*.47-p.size*.13*t,z=Math.max(1.6,p.size*.042*(i%2?1:.70));ctx.strokeStyle='rgba('+color+','+(a*.90)+')';ctx.lineWidth=Math.max(1,z*.32);ctx.beginPath();ctx.moveTo(px-z,py);ctx.lineTo(px+z,py);ctx.moveTo(px,py-z);ctx.lineTo(px,py+z);ctx.stroke()}
   ctx.restore()
  }}
  if(world.state.cityless){const q=world.state.cityless,i=q.targets.findIndex(t=>t.tile===p.tile),text=q.refuge===p.tile?'Refuge':i>=0?(q.version===2?(q.targets[i].id==='hourglass'?'Hourglass':q.targets[i].name):'Cache '+(i+1))+(q.recovered.some(t=>t.tile===p.tile)?' ✓':''):'';if(text)label(text,x,y-r*(q.version===2?1.0:1.42),Math.max(10,r*.25),'#f6e8b8')}
 }
 // Miniatures are composed in ground-shadow and depth-sorted figure passes.
 // Shadows stay attached to the moving unit rather than jumping to its destination.
 const unitGroups=new Map(),figures=[];
 for(const u of [...world.state.units,...world.state.rivals.flatMap((r,j)=>(r.units||[]).filter(u=>seen.has(u.tile)).map(u=>({...u,faction:j+1}))),...frontierVisible(world.state,seen)]){if(!unitGroups.has(u.tile))unitGroups.set(u.tile,[]);unitGroups.get(u.tile).push(u)}
 for(const [tile,peers] of unitGroups){let [cx,cy]=pos(tile);if((cx<-2*r||cx>w+2*r||cy<-2*r||cy>h+2*r)&&!peers.some(u=>friends.has(u.id)||rivals.has(u.id)))continue;
 const isCity=cityTiles.has(tile);
 for(let ix=0;ix<peers.length;ix++){const u=peers[ix],active=u.id===selectedUnit;
 const crowded=peers.length>1,[ox,oy]=unitStackOffset(ix,peers.length,isCity);let x=cx+ox*r,y=cy+oy*r,rr=regional?Math.max(4,r*(crowded?.29:.34)):Math.max(9,r*(crowded?.29:.34)),size=unitMapSize(r,peers.length,isCity,active);
 const travel=friends.get(u.id)||rivals.get(u.id),traveling=!!travel;if(traveling){x=travel.x;y=travel.y}else if(!tactical&&battleFX.length){const [dx,dy]=battleLunge(u,tile,now,r);x+=dx;y+=dy}
 const embarked=world.map[travel?.tile??tile].terrain==='water';
 figures.push({u,active,x,y,cx,cy,rr,size,traveling,embarked,flip:traveling&&travel.flip,gait:traveling?travel.gait:0,ready:!!u.faction||!!u.mp&&!u.standingFortify&&!u.held&&!waiting.has(u.id),n:visualUnitIndex(u)});
 }}
 figures.sort((a,b)=>a.y-b.y||a.x-b.x);
 const figureBoxes=figures.flatMap(f=>figureScreenBoxes(f,r,tactical));
 if(urban)for(const k of onScreen(2)){const pieces=urban.byTile.get(k);if(!pieces||urban.physical&&cityTiles.has(k))continue;const [x,y]=pos(k);if(x<-2*r||x>w+2*r||y<-2*r||y>h+2*r)continue;for(const piece of urban.physical?pieces:[pieces])neighborhoodArt(piece,x,y,r,figureBoxes)}
 // Restrict the resource solver to nearby silhouettes; it must still show
 // a resource even in a completely filled hex.
 const localFigureBoxes=(x,y)=>figureBoxes.filter(o=>o.x<x+r&&o.x+o.w>x-r&&o.y<y+r&&o.y+o.h>y-r);
 // Cities get a castle silhouette and a distinct banner; labels are drawn over the tiles.
 const gateBoxes=!tactical?gates.map(p=>({gatePlace:true,x:p.cx-p.rx-3,y:p.cy-p.ry-3,w:p.rx*2+6,h:p.ry*2+6})):[];
 const resourcePins=[],labelPainters=[],leaderPainters=[],leaderBoxes=[],cityArtBoxes=[],pinBoxes=[...chromeBoxes,...gateBoxes];
 for(const k of onScreen(1)){if(!seen.has(k)||!world.map[k].resource)continue;const [x,y]=pos(k);if(x<-r||x>w+r||y<-r||y>h+r)continue;
  const preferred=regional?Math.max(4,r*.30):Math.min(22,Math.max(7,r*.40)),spot=resourceBadgeSlot(x,y,r,preferred,x-r*.27,y+r*.16,[...chromeBoxes,...gateBoxes,...localFigureBoxes(x,y)]);
  resourcePins.push({tile:k,cx:x,cy:y,...spot});pinBoxes.push({resource:true,x:spot.x-spot.br-1,y:spot.y-spot.br-1,w:spot.br*2+2,h:spot.br*2+2});
 }
 const cityList=[...world.state.cities.map(c=>({...c,faction:0})),...world.state.rivals.flatMap((ra,j)=>ra.cities.map(c=>({...c,name:c.name||ra.name,faction:j+1}))),...cityStates(world.state).map(c=>({...c,faction:-1,pop:1,buildings:[],neutral:true}))];
 const visibleCities=cityList.filter(c=>seen.has(c.tile)).sort((a,b)=>Number(b.tile===selection)-Number(a.tile===selection)||Number(a.faction!==0)-Number(b.faction!==0)||b.pop-a.pop||a.tile-b.tile);
 for(const c of visibleCities){let [x,y]=pos(c.tile);if(x<-r||x>w+r||y<-r||y>h+r)continue;let clr=c.neutral?hasCityStatePact(world.state,c.id)?'#c7e3b1':'#e3d6b6':c.faction===0?'#a4efd2':rivalLook(c.faction-1).color;ctx.fillStyle='#0f272dc9';ctx.beginPath();ctx.ellipse(x,y+r*.06,r*.51,r*.26,0,0,Math.PI*2);ctx.fill();
 let techs=c.neutral?[]:c.faction===0?world.state.techs:world.state.rivals[c.faction-1].techs;let era=cityArtStage(c,techs);let cityScale=work?.tile===c.tile&&!world.state.improvements[c.tile]?(.75+.25*build):1;const culture=cityHeritageArt(c,c.neutral?null:c.faction?world.state.rivals[c.faction-1].leaderId:world.state.leaderId,world.state.arrival?.region),growth=cityGrowthLayout(c,r,cityScale);if(urban?.physical&&urban.byTile.get(c.tile)?.length)growth.core.size*=.70;if(mode==='yields')cityArtBoxes.push({x:x+growth.core.x-growth.core.size/2,y:y+growth.core.y-growth.core.size/2,w:growth.core.size,h:growth.core.size});let drawn=!tactical&&(heritage(culture,x+growth.core.x,y+growth.core.y,growth.core.size)||sprite(era,x+growth.core.x,y+growth.core.y,growth.core.size));if(!drawn){ctx.fillStyle='#c2b9a0';ctx.strokeStyle='#333f3b';ctx.lineWidth=1.4;ctx.fillRect(x-r*.34,y-r*.27,r*.68,r*.48);ctx.strokeRect(x-r*.34,y-r*.27,r*.68,r*.48);for(let d of [-.28,0,.28]){ctx.fillStyle='#d2cbb4';ctx.fillRect(x+r*d-r*.11,y-r*.45,r*.23,r*.55);ctx.fillStyle=clr;ctx.beginPath();ctx.moveTo(x+r*d-r*.13,y-r*.45);ctx.lineTo(x+r*d,y-r*.64);ctx.lineTo(x+r*d+r*.13,y-r*.45);ctx.fill()}}
 if(!tactical&&r>=27&&c.buildings.includes('harbor')&&!urban?.physical){const coast=adjacent(c.tile).find(k=>seen.has(k)&&world.map[k].terrain==='water');if(coast!==undefined){const [bx,by]=pos(coast);{const px=x+(bx-x)*.56,py=y+(by-y)*.56-r*.07;maritime(c.buildings.includes('lighthouse')?1:0,px,py,r*1.05);if(mode==='yields')cityArtBoxes.push({x:px-r*.525,y:py-r*.85,w:r*1.05,h:r*1.05})}}}
 const lm=!tactical&&r>=27?cityLandmarks(c,r>=48?2:1):[];
 for(let j=0;j<lm.length;j++)if(lm[j]!=='celestial'&&!urban?.placedByCenter.get(c.tile)?.has(lm[j])){const px=x+(j===0?.62:-.62)*r,py=y-r*.48;landmark(lm[j],px,py,r*.84);if(mode==='yields')cityArtBoxes.push({x:px-r*.42,y:py-r*.42,w:r*.84,h:r*.84})}
 if(!tactical&&growth.housing.length&&!urban?.physical){
  // New housing belongs to the known city hex only. This keeps the expanding
  // silhouette out of adjacent unknown terrain and does not add any markers.
  ctx.save();hexPath([x,y],r-.7);ctx.clip();const role=cityDistrict(c);
  growth.housing.forEach((piece,j)=>{const px=x+piece.x,py=y+piece.y;
   if(j!==0||!role||urban?.placedByCenter.get(c.tile)?.has(role.building)||!district(role.art,px,py-piece.size*.25,piece.size))housingArt(housingVariant(c.tile+j+1,c.tile,c.pop),px,py,piece.size)
  });ctx.restore()
 }
 if(lm.includes('celestial')&&!urban?.physical)pinBoxes.push(celestialLandmark(x,y,r));
 if(urban?.physical)for(const piece of urban.byTile.get(c.tile)||[])neighborhoodArt(piece,x,y,r,figureBoxes);
 const name=c.name.toUpperCase(),fs=Math.max(11,Math.min(15,r*.30));ctx.font='700 '+fs+'px system-ui';const bh=Math.max(23,fs*1.6),preferredY=y-r*.97;
 const obstacles=[...pinBoxes.filter(o=>!regional||!o.resource),...figureBoxes,...cityTargets,...buildingTargets.filter(b=>b.tile!==b.center)],fullW=Math.max(68,ctx.measureText(name).width+fs*3.9);
 const maxShift=Math.max(28,r*(c.faction===0||c.tile===selection?1.55:1.25));
 let tw=fullW,height=bh,compact=false,placed=compactCityLabel(x,preferredY,tw+12,height+12,w,h,obstacles,maxShift);
 // A close developed city may have cleared all space above its skyline.
 // Keep its name by trying an honest nearby ground-side anchor before an emblem.
 if(!placed&&urban?.physical&&r>=40&&(c.faction===0||c.tile===selection))placed=compactCityLabel(x,y+r*.92,tw+12,height+12,w,h,obstacles,r*.72);
 if(!placed){compact=true;tw=22;height=18;placed=compactCityLabel(x,preferredY,tw+8,height+8,w,h,obstacles,maxShift);}
 if(!placed)continue;
 const bx=placed.x,by=placed.y;
 cityTargets.push({id:c.id,faction:c.faction,tile:c.tile,x:bx-tw/2-4,y:by-height/2-4,w:tw+8,h:height+8});
 const below=urban?.physical&&by>y,ay=below?y+r*.43:Math.max(preferredY,y-r*.4),ey=below?by-height*.45:by+height*.45;
 if(Math.abs(bx-x)>5||Math.abs(by-preferredY)>5){leaderBoxes.push({x:Math.min(x,bx)-2,y:Math.min(ay,ey)-2,w:Math.abs(x-bx)+4,h:Math.abs(ay-ey)+4})}
 leaderPainters.push(()=>{if(Math.abs(bx-x)>5||Math.abs(by-preferredY)>5){ctx.beginPath();ctx.moveTo(x,ay);ctx.lineTo(bx,ey);ctx.strokeStyle='#081a21b0';ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle=clr;ctx.lineWidth=1.25;ctx.stroke()}});
 labelPainters.push(()=>{
 ctx.fillStyle='#06111bc9';ctx.beginPath();ctx.roundRect(bx-tw/2-2,by-height/2+2,tw+4,height+3,6);ctx.fill();
 ctx.fillStyle=CARTOGRAPHY_PALETTE.label;ctx.beginPath();ctx.roundRect(bx-tw/2,by-height/2,tw,height,5);ctx.fill();ctx.strokeStyle=aimKeys.has(c.faction+':city:'+c.id)?'#ff966f':clr;ctx.lineWidth=aimKeys.has(c.faction+':city:'+c.id)?2:c.tile===selection?1.8:1.1;ctx.stroke();
 cityEmblem(ctx,c.faction,compact?bx:bx-tw/2+height*.46,by,compact?14:height*.68,clr);
 if(!compact){ctx.font='700 '+fs+'px system-ui';ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,bx,by);
 ctx.fillStyle=clr;ctx.beginPath();ctx.arc(bx+tw/2-height*.46,by,height*.36,0,2*Math.PI);ctx.fill();ctx.fillStyle='#183241';ctx.font='800 '+Math.max(10,fs*.8)+'px system-ui';ctx.fillText(c.neutral?'◇':c.pop,bx+tw/2-height*.46,by);}
 if(c.faction===0){const threat=world.state.rivals.some(r=>r.war&&(r.units||[]).some(u=>seen.has(u.tile)&&isMilitary(u)&&distance(u.tile,c.tile)<=2));if(!c.project||threat&&!aimTarget){ctx.fillStyle=threat&&!aimTarget?'#d6493b':'#f5ce82';ctx.beginPath();ctx.arc(bx+tw/2-2,by-height/2+2,7,0,2*Math.PI);ctx.fill();ctx.strokeStyle='#142030';ctx.lineWidth=1.5;ctx.stroke();ctx.font='800 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=threat&&!aimTarget?'#fff':'#182b34';ctx.fillText('!',bx+tw/2-2,by-height/2+2)}}});
 }
 const badgeBoxes=[...cityTargets,...pinBoxes],resolvedPins=resourcePins;
 const vectorRows=[],vectorMode=mapNeedsDetailLayers(dpr,devicePixelRatio||1)&&!phase&&!motion&&!rivals.size&&!work&&!battleFX.length&&!eventFX.length&&!drag?.moved&&!pin&&!aimTarget&&!previewPath.length&&mapVisible();
 // Reserve physical buildings and the whole drawn gate, not merely its aperture.
 if(!regional&&mode==='yields'&&callbacks.tileYields&&(yieldReadableScale(r,tactical)||yieldReadableScale(r,tactical,true))){
 const yieldArtBoxes=[...buildingTargets,...leaderBoxes,...cityArtBoxes,...gates.map(p=>({x:p.x-r*.85,y:p.y-r*1.36,w:r*1.7,h:r*1.7})),...visibleCities.map(c=>{const [x,y]=pos(c.tile);return {x:x-r*.72,y:y-r*.68,w:r*1.44,h:r*1.20}})];
 // The base food/production/gold values come from the same rule as the tile
 // inspector. Lay yields on the ground BEFORE shadows, unit art and labels.
 // Reserve every projected figure including moving units and health bars.
  for(const k of onScreen(1)){
   if(!seen.has(k)||!yieldReadableScale(r,tactical,k===selection))continue;
   const [x,y]=pos(k);if(x<-r||x>w+r||y<-r||y>h+r)continue;
   const values=yieldCache.get(k);if(!values)continue;
   const nearby=[...badgeBoxes,...figureBoxes,...yieldArtBoxes].filter(o=>o.x<x+r&&o.x+o.w>x-r&&o.y<y+r&&o.y+o.h>y-r),slot=yieldNumberSlot(x,y,r,values,nearby);if(!slot)continue;
   if(vectorMode)vectorRows.push(slot);else{const {row,cx,cy}=slot,left=cx-row.width/2;ctx.save();ctx.fillStyle='#090f12b3';ctx.beginPath();ctx.roundRect(left-1,cy-row.height/2,row.width+2,row.height,3);ctx.fill();
   ctx.font='700 '+row.font+'px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';
   for(const q of row.entries){drawYieldMark(ctx,q.kind,left+q.markX,cy,row.size);ctx.fillStyle=YIELD_COLORS[q.kind];ctx.fillText(q.text,left+q.textX,cy)}
   ctx.restore();}badgeBoxes.push(slot);yieldTargets.push({...slot,tile:k});
  }
 }
 showVectorYields(vectorRows);
 paintBattleGround(r,now,tactical);
 for(const paint of leaderPainters)paint();
 if(!tactical)for(const f of figures)if(!f.embarked)unitShadow(f,regional);

 hairLayer.begin();startDetailFigures();
 const windReady=!regional&&mode==='landscape'&&mapVisible()&&!mapDialog?.open&&!reduced.matches&&!aimTarget&&!phase&&!motion&&!friends.size&&!rivals.size&&!work&&!battleFX.length&&!eventFX.length&&!drag?.moved&&!pin&&!previewPath.length;
 const crispFigures=detailFigureLimit>0&&devicePixelRatio>2&&!tactical&&!regional&&mapVisible()&&!phase&&!motion&&!rivals.size&&!work&&!battleFX.length&&!eventFX.length&&!drag?.moved&&!pin&&!previewPath.length;
 for(const f of figures){const {u,active,x,y,cx,cy,rr,size,traveling,flip,n,ready,gait,embarked}=f;
 // No miniature pedestal: feet and wheels rest directly on the map. Only the
 // selected piece gets a very thin ground ring, painted under the figure art.
 const foot=y;
 if(u.warded||(u.rallied&&u.type!=='traveler')){ctx.strokeStyle=u.warded?'#8af1dd':'#f9cf72';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,foot,rr*1.35,rr*.52,0,0,Math.PI*2);ctx.stroke()}
 if(active){ctx.strokeStyle='#392b17b0';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x,foot,rr*1.23,rr*.43,0,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#ffdf86';ctx.lineWidth=2;ctx.stroke()}
 let body=null;
 if(tactical){const br=tacticalUnit(u,x,y,rr,active,ready);badgeBoxes.push({x:x-br-2,y:y-br-2,w:2*br+4,h:2*br+4})}
 else{
  // Rival ownership is a restrained colour at the feet, not a letter plaque.
  if(u.faction&&!active){ctx.save();ctx.strokeStyle=rivalLook(u.faction-1).color;ctx.lineWidth=Math.max(2,r*.045);ctx.lineCap='round';ctx.globalAlpha=.86;ctx.beginPath();ctx.moveTo(x-rr*.58,foot+2);ctx.lineTo(x+rr*.58,foot+2);ctx.stroke();ctx.restore()}
  const bodyBox=crispFigures&&!embarked&&!frontierType(u)&&ALL_MAP_ART[n]?figureHitRect(ALL_MAP_ART[n],x,y,size,mountedFigure(n),3,!!flip):null;
  const unobstructed=bodyBox&&!badgeBoxes.some(b=>overlapArea(bodyBox,b)>0)&&!figures.some(other=>other!==f&&figureScreenBoxes(other,r,tactical).some(b=>overlapArea(bodyBox,b)>0));
  // Only unobstructed standing Atlas can detach her figure. The animation
  // strip preserves every body pixel, including the fixed foot contact.
  let windy=false;
  if(windReady&&u.type==='traveler'&&!u.faction&&!embarked&&!flip&&HAIR_ART[n]){
   const box=figureHitRect(ALL_MAP_ART[n],x,y,size,false,5),b=figureLayout(ALL_MAP_ART[n],size,false),side=MAP_ART_SIZE*b.scale;
   if(box.x>=0&&box.y>=0&&box.x+box.w<=w&&box.y+box.h<=h&&!badgeBoxes.some(q=>!q.gatePlace&&overlapArea(box,q)>0)&&!leaderBoxes.some(q=>overlapArea(box,q)>0)&&!figures.some(other=>other!==f&&figureScreenBoxes(other,r,false).some(q=>overlapArea(box,q)>0)))windy=hairLayer.show(n,x+b.left,y+b.top,side,devicePixelRatio||1);
  }
  const drawn=windy|| (frontierType(u)?drawEncounter(u,x,y,size):embarked?maritime((u.faction?world.state.rivals[u.faction-1].techs:world.state.techs)?.includes('navigation')?3:2,x,y,size*.9):unobstructed&&detailFigure(u,n,x,y,size,flip,ready||active)||drawUnitArt(n,x,y,size,flip,ready||active,gait));
  if(!drawn)label(frontierType(u)?.marker||(u.type==='traveler'?'AT':unitGlyph[u.type]),x,y,Math.max(18,rr*1.5),active?'#ffefb6':'#e5f2df');
  else if(frontierType(u)){body=frontierFigureRect(u,x,y,size,5);badgeBoxes.push(body)}else if(!embarked&&ALL_MAP_ART[n]){body=figureHitRect(ALL_MAP_ART[n],x,y,size,mountedFigure(n),5,!!flip);badgeBoxes.push(body)}
 }
 if(canAim&&aimKeys.has((u.faction||0)+':'+(frontierType(u)?'hostile':'unit')+':'+u.id)){
  if(!tactical&&frontierType(u)&&drawEncounter(u,x,y,size,aimCtx))aimPainted=true;
  else if(!tactical&&!embarked&&drawUnitArt(n,x,y,size,flip,true,gait,aimCtx))aimPainted=true;
  else if(!tactical&&embarked&&maritime((u.faction?world.state.rivals[u.faction-1].techs:world.state.techs)?.includes('navigation')?3:2,x,y,size*.9,aimCtx))aimPainted=true;
  else if(tactical){aimCtx.beginPath();aimCtx.arc(x,y,Math.max(10,rr*.92),0,2*Math.PI);aimCtx.fillStyle='#fff';aimCtx.fill();aimPainted=true}
  // On a failed/unloaded illustration, tint the actual fallback glyph, not a tile.
  else if(!embarked){aimCtx.font='bold '+Math.max(18,rr*1.5)+'px system-ui';aimCtx.textAlign='center';aimCtx.textBaseline='middle';aimCtx.fillStyle='#fff';aimCtx.fillText(frontierType(u)?.marker||unitGlyph[u.type]||'?',x,y);aimPainted=true}
 }
 if((isMilitary(u)||frontierType(u))&&(tactical||active||health(u)<(frontierType(u)?.maxHP??100))){const bw=Math.max(19,r*.56),hh=4,px=x-bw/2,py=tactical?y-rr-8:foot-size*(mountedFigure(n)?1.05:.84)-7;ctx.fillStyle='#101510';ctx.fillRect(px-1,py-1,bw+2,hh+2);ctx.strokeStyle=active?'#e3ca85':'#9a8a6c';ctx.lineWidth=.7;ctx.strokeRect(px-1,py-1,bw+2,hh+2);ctx.fillStyle=u.faction||frontierType(u)?'#d17a64':'#8cceac';ctx.fillRect(px,py,bw*health(u)/(frontierType(u)?.maxHP??100),hh);const rank=veteranRank(u);if(rank&&r>=28&&(active||tactical)){ctx.fillStyle='#ffdf88';for(let k=0;k<rank;k++){const cx=x+(k-(rank-1)/2)*5;ctx.beginPath();ctx.moveTo(cx-2.5,py-3);ctx.lineTo(cx,py-6.5);ctx.lineTo(cx+2.5,py-3);ctx.closePath();ctx.fill()}}badgeBoxes.push({x:px,y:py-(rank&&r>=28&&(active||tactical)?7:0),w:bw,h:hh+(rank&&r>=28&&(active||tactical)?7:0)})}
 unitTargets.push({id:u.id,hostile:!!frontierType(u),faction:u.faction||0,tile:u.tile,x,y:tactical?y:y-size*.42,r:tactical?Math.max(14,rr):Math.max(8,size*.44),body});
 }
 hairLayer.finish();finishDetailFigures(!crispFigures);
 // The numbers are actual Sprout path costs, not distance estimates.
 if(!regional&&!phase&&reachable instanceof Map&&r>=25){for(const [k,cost] of reachable){if(!tactical&&cost===1)continue;if(cityTiles.has(k)||unitGroups.has(k))continue;const [cx,cy]=pos(k);if(cx<-r||cx>w+r||cy<-r||cy>h+r)continue;const spot=openBadgeSlot(cx,cy,r,Math.min(10,Math.max(7,r*.16)),cx,cy-r*.32,badgeBoxes);if(!spot)continue;const {x,y,br}=spot,value=movementCostLabel(reachable,k);if(!value)continue;ctx.beginPath();ctx.arc(x,y,br,0,2*Math.PI);ctx.fillStyle='#102c3be8';ctx.fill();ctx.strokeStyle='#b9e4e8';ctx.lineWidth=1;ctx.stroke();ctx.font='750 '+Math.max(9,br)+'px system-ui';ctx.fillStyle='#d6f4f0';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,x,y);badgeBoxes.push({x:x-br,y:y-br,w:br*2,h:br*2})}}
 finishAim();
 // Damage labels use actual receipts and reserve miniature, health,
 // yield and city/resource rectangles rather than covering those controls.
 paintBattleNumbers(r,now,[...figureBoxes,...badgeBoxes]);
 // An unbadged vector depiction remains readable while the resource art
 // loads, and at the smallest zoom levels where a textured sprite blurs.
 function resourceGlyph(kind,x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.shadowColor='#10110b';ctx.shadowBlur=1.8;const colors={grain:'#ffe6a8',ore:'#dbe5ee',gems:'#e7b9ff',fish:'#a5e6f2'};ctx.strokeStyle=colors[kind]||'#fff0bd';ctx.fillStyle=colors[kind]||'#fff0bd';ctx.lineWidth=.22;ctx.lineJoin='round';ctx.lineCap='round';
   if(kind==='grain'){ctx.beginPath();ctx.moveTo(0,.7);ctx.lineTo(0,-.65);for(const a of [-.35,0,.35]){ctx.moveTo(0,a);ctx.lineTo(-.48,a-.25);ctx.moveTo(0,a);ctx.lineTo(.48,a-.25)}ctx.stroke()}
   else if(kind==='ore'){ctx.beginPath();ctx.moveTo(-.68,.43);ctx.lineTo(-.74,-.04);ctx.lineTo(-.37,-.49);ctx.lineTo(.08,-.37);ctx.lineTo(.45,-.52);ctx.lineTo(.72,-.04);ctx.lineTo(.49,.48);ctx.closePath();ctx.fill();ctx.strokeStyle='#655937';ctx.beginPath();ctx.moveTo(-.36,-.45);ctx.lineTo(-.13,.06);ctx.lineTo(.49,.48);ctx.moveTo(-.13,.06);ctx.lineTo(.45,-.52);ctx.stroke()}
   else if(kind==='gems'){ctx.beginPath();ctx.moveTo(0,-.68);ctx.lineTo(.65,0);ctx.lineTo(0,.68);ctx.lineTo(-.65,0);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.moveTo(-.64,0);ctx.lineTo(.64,0);ctx.moveTo(0,-.68);ctx.lineTo(0,.68);ctx.stroke()}
   else{ctx.beginPath();ctx.ellipse(-.1,0,.49,.31,0,0,Math.PI*2);ctx.moveTo(.38,0);ctx.lineTo(.75,-.32);ctx.lineTo(.75,.32);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(-.36,-.05,.065,0,Math.PI*2);ctx.fill()}
   ctx.restore()
 }
 // Resource artwork is reserved before labels, then painted above figures.
 for(const paint of labelPainters)paint();
 for(const {tile,x:bx,y:by,br,mandatory} of resolvedPins){
  if(regional&&cityTargets.some(c=>bx+br>c.x&&bx-br<c.x+c.w&&by+br>c.y&&by-br<c.y+c.h))continue;
  const kind=world.map[tile].resource;
  const geometry=resourceArtGeometry(bx,by,br);if(!resourceSprite(kind,bx,by,br))resourceGlyph(kind,bx,by,Math.max(2.6,geometry.draw.w*.53));
  resourceTargets.push({tile,x:bx,y:by,r:geometry.r,mandatory,exact:geometry.exact})
 }
 // Both decorative water systems share the actual occupied map geometry.
 // Shoal tiles are reserved before surface glints so the two never collide.
 const waterQuiet=!regional&&mapVisible()&&mode==='landscape'&&!reduced.matches&&!mapDialog?.open&&!aimTarget&&!motion&&!friends.size&&!rivals.size&&!work&&!battleFX.length&&!eventFX.length&&!drag?.moved&&!pin&&!previewPath.length;
 let shoals=[];
 if(!waterQuiet||r<26)waterLayer.hide();
 else{
  const excluded=new Set([...ambientRoutes,...reachable.keys(),...previewPath,...unitGroups.keys(),selection]);
  for(const k of cityTiles)if(seen.has(k)){excluded.add(k);for(const n of adjacent(k))excluded.add(n)}
  for(const t of aimed)excluded.add(t.tile)
  const obstacles=[...figureBoxes,...badgeBoxes,...leaderBoxes,...chromeBoxes,...buildingTargets,...cityTargets];
  shoals=fishSchools({visible:onScreen(1),seen,map:world.map,pos,r,w,h,excluded,obstacles,seed:world.state.seed});
  for(const f of shoals)excluded.add(f.tile);
  // Actual bridges and built bank parcels remain opaque over the current.
  for(const k of onScreen(2))if(seen.has(k)&&world.state.improvements[k])excluded.add(k);
  const options={visible:onScreen(2),seen,map:world.map,pos,r,w,h,excluded,obstacles,seed:world.state.seed,riverNetworks:world.state.riverNetworks===1,ownership:own};
  if(waterFlowLayer)waterLayer.show(waterFlowSample(options));
  else waterLayer.show(waterGlints(options),w,h,dpr)
 }
 // Gate light uses the same cached camera geometry, never another map tick.
 if(!waterQuiet)gateLayer.hide();
 else{
  const reserved=[...figureBoxes,...badgeBoxes.filter(o=>!o.gatePlace),...leaderBoxes,...chromeBoxes];
  // Route preview strokes keep their contrast. Cost badges are already
  // part of badgeBoxes; the mild ground glow needn't hide entire move tiles.
  for(let i=1;i<previewPath.length;i++){const [x,y]=pos(previewPath[i-1]),[a,b]=pos(previewPath[i]);reserved.push({x:Math.min(x,a)-4,y:Math.min(y,b)-4,w:Math.abs(a-x)+8,h:Math.abs(b-y)+8})}
  gateLayer.show(gateLightSample(gateTargets,reserved,r,w,h),w,h,dpr)
 }
 // Only opaque unknown geography receives the low-opacity drifting cloud.
 // No map loop: the ordinary camera/state draw updates its small raster mask.
 if(regional||!mapVisible()||tactical||reduced.matches||motion||friends.size||rivals.size||work||battleFX.length||eventFX.length||drag?.moved||pin)mistLayer.hide();
 else{
  const extra=selection>=0?[{x:pos(selection)[0]-r,y:pos(selection)[1]-r,w:2*r,h:2*r}]:[];
  mistLayer.show(fogMistSample({visible:onScreen(2),seen,pos,r,w,h,obstacles:[...figureBoxes,...badgeBoxes,...leaderBoxes,...extra]}),w,h,dpr)
 }
 // A fixed alpha mask and independent drifting shadow banks darken only
 // charted ground. The compositor never shifts the mask or repaints the map.
 if(!mapVisible()||mode!=='landscape'||reduced.matches||mapDialog?.open||aimTarget||motion||friends.size||rivals.size||work||battleFX.length||eventFX.length||drag?.moved||pin||previewPath.length)cloudShadowLayer.hide();
 else{
  const clear=[...figureBoxes,...badgeBoxes,...leaderBoxes,...chromeBoxes,...cityTargets,...buildingTargets,...gates.map(p=>({x:p.x-r*.86,y:p.y-r*1.36,w:r*1.72,h:r*1.70})),...visibleCities.map(c=>{const [x,y]=pos(c.tile);return {x:x-r*1.04,y:y-r*1.08,w:r*2.08,h:r*1.65}})];
  if(selection>=0){const [x,y]=pos(selection);clear.push({x:x-r,y:y-r*TILT,w:2*r,h:2*r*TILT})}
  cloudShadowLayer.show(cloudShadowSample({visible:onScreen(1),seen,pos,r,w,h,obstacles:clear,seed:world.state.seed}));
 }
 // A rare overhead flock finds a clear charted air lane. The layer is
 // underneath detached figure art and UI; reserve every raster label, unit,
 // structure and route hitbox too, rather than flying over the controls.
 if(regional||!mapVisible()||mode!=='landscape'||reduced.matches||mapDialog?.open||aimTarget||motion||friends.size||rivals.size||work||battleFX.length||eventFX.length||drag?.moved||pin||previewPath.length)birdLayer.hide();
 else{
  const occupied=[...figureBoxes,...badgeBoxes,...leaderBoxes,...chromeBoxes,...buildingTargets,...gates.map(p=>({x:p.x-r*.86,y:p.y-r*1.36,w:r*1.72,h:r*1.70})),...visibleCities.map(c=>{const [x,y]=pos(c.tile);return {x:x-r*1.04,y:y-r*1.08,w:r*2.08,h:r*1.65}})];
  if(selection>=0){const [x,y]=pos(selection);occupied.push({x:x-r*.65,y:y-r*.55,w:r*1.3,h:r*1.1})}
  birdLayer.show(birdFlightSample({visible:onScreen(1),seen,map:world.map,pos,r,w,h,obstacles:occupied,seed:world.state.seed}));
 }
 // Shoals remain decorative silhouettes; their reserved cells have no
 // overlapping surface animation and share the same quiet-state gate.
 if(waterQuiet)fishLayer.show(shoals);else fishLayer.hide();

 foliageWind.show(foliageFrame?.records||[]);
 // A few grounded blades on unobstructed charted meadow. Natural scenery
 // was recorded while painted, so a forward hill/tree never gets grass over it.
 if(!grassScenery)grassWind.hide();
 else{
  const excluded=new Set([...ambientRoutes,...reachable.keys(),...unitGroups.keys(),selection,...cityTiles,...gateAt.keys(),...Object.keys(world.state.improvements).map(Number),...urban?.byTile.keys()||[]]);
  const clear=[...foliageFrame.obstacles,...grassScenery,...figureBoxes,...badgeBoxes,...leaderBoxes,...cityArtBoxes,...buildingTargets,...yieldTargets];
  grassWind.show(grassPatches({visible:onScreen(1),seen,map:world.map,pos,r,w,h,excluded,obstacles:clear,seed:world.state.seed}));
 }
 let vg=ctx.createLinearGradient(0,0,0,h);vg.addColorStop(0,'#081e2933');vg.addColorStop(.16,'#081e2900');vg.addColorStop(.84,'#081e2900');vg.addColorStop(1,'#081e2940');ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
 }
 function zoom(f,x=w/2,y=h/2){if(!world)return;manualView=true;if(motion)motion.follow=false;const min=regionalMapMinRadius(w,h,world.geo);let nr=Math.max(min,Math.min(Math.max(78,localMapMinRadius(w,h)*1.35),view.r*f)),rat=nr/view.r;view.x=x-(x-view.x)*rat;view.y=y-(y-view.y)*rat;view.r=nr;clampView();schedule()}
 function center(k,manual=false){if(!world)return;manualView=manual;if(motion)motion.follow=false;lastCentre=k;let [x,y]=xy(k);view.x=w/2-mapX(x,y,view.r);view.y=h*.46-mapY(y,view.r);if(regionalDetail(view.r,w,h))clampView();draw()}
 function clampView(){const {w:W,h:H}=world.geo,maxX=mapX(W-1,1,view.r),maxY=mapY(H-1,view.r);if(regionalDetail(view.r,w,h)){const r=view.r,limit=(v,span,extent,edge)=>extent<span?(span-extent)/2:Math.max(span-extent-edge,Math.min(edge,v));view.x=limit(view.x,w,maxX,r*.6);view.y=limit(view.y,h,maxY,r*TILT*.6)}else{view.x=Math.max(w*.25-maxX,Math.min(w*.75,view.x));view.y=Math.max(h*.25-maxY,Math.min(h*.75,view.y))}}
 function local(e){let p=canvas.getBoundingClientRect();return {x:e.clientX-p.left,y:e.clientY-p.top}}
 function target(x,y){
  const tiny=resourceTargets.find(t=>preciseResourceHit(t,x,y));if(tiny)return {kind:'resource',tile:tiny.tile};
  const city=cityTargets.find(t=>x>=t.x&&x<=t.x+t.w&&y>=t.y&&y<=t.y+t.h);
  if(city)return {kind:city.faction<0?'foreign-city-state':city.faction?'foreign-city':'city',id:city.id,tile:city.tile,faction:city.faction};
  const hit=unitTargets.map(t=>({...t,d:Math.hypot((t.body?t.body.x+t.body.w/2:t.x)-x,(t.body?t.body.y+t.body.h/2:t.y)-y)})).filter(t=>t.body?x>=t.body.x&&x<=t.body.x+t.body.w&&y>=t.body.y&&y<=t.body.y+t.body.h:t.d<t.r).sort((a,b)=>a.d-b.d)[0];
  if(hit)return {kind:hit.hostile?'foreign-hostile':hit.faction?'foreign-unit':'unit',id:hit.id,tile:hit.tile,faction:hit.faction};
  // Yield rows reserve their exact painted bounds, so tapping a pip
  // never accidentally selects a neighbouring figure or resource halo.
  const yieldHit=yieldTargets.find(t=>x>=t.x&&x<=t.x+t.w&&y>=t.y&&y<=t.y+t.h);
  if(yieldHit)return {kind:'yield',tile:yieldHit.tile};
  const pin=resourceTargets.map(t=>({...t,d:Math.hypot(t.x-x,t.y-y)})).filter(t=>t.d<=t.r).sort((a,b)=>a.d-b.d)[0];if(pin)return {kind:'resource',tile:pin.tile};
  // Only the drawn opening is an inspection target. Unit bodies, city and
  // resource pins keep precedence; outside the opening, normal tile movement
  // is unchanged. Other moving units retain their usual movement selection.
  if(callbacks.gate&&(!reachable.size||world.state.units.some(u=>u.id===selectedUnit&&u.type==='traveler'))){
   const place=gateTargets.find(p=>gateApertureHit(p,x,y));if(place)return {kind:'gate',tile:place.tile};
  }
  if(callbacks.building&&!reachable.size){const b=buildingHit(buildingTargets,x,y);if(b)return {kind:'building',id:b.city,key:b.key,tile:b.tile,faction:b.faction};}
  let closest=-1,d=Infinity;for(const k of onScreen(2)){let p=pos(k),dist=(p[0]-x)**2+((p[1]-y)/TILT)**2;if(dist<d){closest=k;d=dist}}if(d>=view.r**2)return null;if(reachable.has(closest))return {kind:'tile',tile:closest};const neutral=cityStates(world.state).find(c=>c.tile===closest&&world.seen.has(closest));if(neutral)return {kind:'foreign-city-state',id:neutral.id,tile:closest,faction:-1};const c=world.state.cities.find(c=>c.tile===closest);if(c)return {kind:'city',id:c.id,tile:closest,faction:0};for(const [j,r] of world.state.rivals.entries()){const c=r.cities.find(c=>c.tile===closest);if(c&&world.seen.has(closest))return {kind:'foreign-city',id:c.id,tile:closest,faction:j+1}}return {kind:'tile',tile:closest}
 }
 function clearPreview(){if(previewTile!==-1||previewPath.length){previewTile=-1;previewPath=[];schedule()}}
 function movementHit(t){return !!t&&['tile','resource','yield'].includes(t.kind)&&reachable.has(t.tile)}
 function hoverPreview(p){if(!world||motion||!reachable.size){clearPreview();return}const t=target(p.x,p.y),tile=movementHit(t)?t.tile:-1;if(tile===previewTile)return;previewTile=tile;previewPath=tile>=0?callbacks.route?.(tile)||[]:[];schedule()}
 function pick(x,y){let t=target(x,y);if(!t)return;if(movementHit(t)){callbacks.select(t.tile);return}if(t.kind==='building'&&callbacks.building)callbacks.building(t);else if(t.kind==='gate'&&callbacks.gate)callbacks.gate(t.tile);else if(t.kind==='yield'&&callbacks.yield)callbacks.yield(t.tile);else if(t.kind==='city'&&callbacks.city)callbacks.city(t.id);else if(t.kind==='unit'&&callbacks.unit)callbacks.unit(t.id);else if(t.kind==='resource'&&callbacks.resource)callbacks.resource(t.tile);else if(t.kind.startsWith('foreign-')&&callbacks.foreign)callbacks.foreign(t);else callbacks.select(t.tile)}
 let holdTimer=0,lastContext=0;function cancelHold(){clearTimeout(holdTimer);holdTimer=0}
 function contextAt(p,e){if(!world||!callbacks.context||Date.now()-lastContext<500)return;const t=target(p.x,p.y);if(t){lastContext=Date.now();callbacks.context(t,e.clientX,e.clientY)}}
 canvas.addEventListener('contextmenu',e=>{e.preventDefault();cancelHold();if(drag)drag.moved=true;contextAt(local(e),e)});
 canvas.addEventListener('pointerdown',e=>{if(e.button&&e.button!==0)return;canvas.setPointerCapture(e.pointerId);let p=local(e);pointers.set(e.pointerId,p);if(pointers.size===1){hoverPreview(p);drag={start:p,last:p,moved:false};if(e.pointerType==='touch'||e.pointerType==='pen'||e.pointerType==='mouse'){cancelHold();holdTimer=setTimeout(()=>{if(drag&&!drag.moved&&pointers.size===1){drag.moved=true;contextAt(p,e)}},520)}}if(pointers.size===2){clearPreview();cancelHold();let [a,b]=pointers.values();pin={distance:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};drag=null}});
 canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)){if(e.pointerType==='mouse')hoverPreview(local(e));return}let p=local(e);pointers.set(e.pointerId,p);if(pointers.size===2&&pin){let [a,b]=pointers.values(),d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;if(pin.distance>0){view.x+=cx-pin.x;view.y+=cy-pin.y;zoom(d/pin.distance,cx,cy)}pin={distance:d,x:cx,y:cy};return}if(drag&&pointers.size===1){let dx=p.x-drag.last.x,dy=p.y-drag.last.y;if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>4){drag.moved=true;clearPreview();cancelHold()}if(drag.moved){manualView=true;if(motion)motion.follow=false;view.x+=dx;view.y+=dy;clampView();schedule()}drag.last=p}});
 function end(e,cancel=false){cancelHold();clearPreview();let p=local(e);if(!cancel&&drag&&!drag.moved&&pointers.size===1)pick(p.x,p.y);pointers.delete(e.pointerId);if(pointers.size===0){const moved=drag?.moved||pin;drag=null;pin=null;if(moved)schedule()}else if(pointers.size===1){let a=pointers.values().next().value;drag={start:a,last:a,moved:true};pin=null}}
 canvas.addEventListener('pointerleave',clearPreview);canvas.addEventListener('pointerup',e=>end(e));canvas.addEventListener('pointercancel',e=>end(e,true));canvas.addEventListener('wheel',e=>{e.preventDefault();let p=local(e);zoom(Math.exp(-e.deltaY/400),p.x,p.y)},{passive:false});
 // The overview fits any world into the same small panel.
 function miniScale(){const {w:W,h:H}=world.geo;return Math.min(6.2,(MINI_W-16)/(SQ*(W+.5)),(MINI_H-12)/(1.5*TILT*(H+.4)))}
 const miniPoint=(k,r)=>{const [x,y]=xy(k);return [8+mapX(x,y,r),6+mapY(y,r)]};
 // The overview's opaque background depends only on the immutable world
 // snapshot. Selecting a unit/tile redraws just the selection dot; never
 // reconstruct thousands of unchanged known hex paths on every click.
 const miniCache=createMiniBaseCache(()=>makeCanvas(MINI_W,MINI_H),image=>{
  const compact=world.geo.compact,r=miniScale(),s=r/6.2,c=image.getContext('2d');
  c.fillStyle=CARTOGRAPHY_PALETTE.mini;c.fillRect(0,0,MINI_W,MINI_H);
  for(const k of world.seen){
   const [x,y]=miniPoint(k,r);c.beginPath();for(let i=0;i<6;i++){const a=(i*60-90)*Math.PI/180,px=x+r*Math.cos(a),py=y+r*TILT*Math.sin(a);if(i===0)c.moveTo(px,py);else c.lineTo(px,py)}c.closePath();
   c.fillStyle=world.owner[k]===0?'#9bd6c1':world.owner[k]>0?rivalLook(world.owner[k]-1).color:TERRAIN[world.map[k].terrain][1];c.fill();
   if(compact&&world.map[k].resource){c.fillStyle='#0d1e2a';c.beginPath();c.arc(x,y,2.4,0,Math.PI*2);c.fill();c.fillStyle='#ffebac';c.beginPath();c.arc(x,y,1.35,0,Math.PI*2);c.fill()}
  }
  for(const t of cityStates(world.state))if(world.seen.has(t.tile)){const [x,y]=miniPoint(t.tile,r);c.fillStyle='#eedab5';c.beginPath();c.arc(x,y,Math.max(1.8,3*s),0,Math.PI*2);c.fill()}
  if(!compact)for(const q of [world.state,...world.state.rivals])for(const t of q.cities)if(world.seen.has(t.tile)){const [x,y]=miniPoint(t.tile,r);c.fillStyle='#0d1e2a';c.beginPath();c.arc(x,y,Math.max(1.6,4*s),0,Math.PI*2);c.fill()}
 });
 function drawMini(){
  if(!mini||!world||mini.parentElement.hidden)return;
  const compact=world.geo.compact,r=miniScale();
  if(mini.width!==MINI_W)mini.width=MINI_W;if(mini.height!==MINI_H)mini.height=MINI_H;
  const c=mini.getContext('2d');c.drawImage(miniCache.read(world.state,world.map),0,0);
  if(selection>=0){const [x,y]=miniPoint(selection,r);c.beginPath();c.arc(x,y,compact?4:3,0,Math.PI*2);c.fillStyle='#f7d58c';c.fill()}
 }
 if(mini)mini.addEventListener('click',e=>{if(!world)return;const box=mini.getBoundingClientRect(),r=miniScale(),x=(e.clientX-box.left)*MINI_W/box.width,y=(e.clientY-box.top)*MINI_H/box.height;let nearest=-1,best=Infinity;for(const k of world.seen){const [px,py]=miniPoint(k,r),d=(x-px)**2+(y-py)**2;if(d<best){best=d;nearest=k}}if(nearest>=0)center(nearest,true)});
 return {setRoutes(value){showRoutes=!!value;if(world)draw()},setMode(value){mode=mapStyle(value);if(world)draw();return mode},getMode:()=>mode,update(s,map,sel,unit,destinations=new Set(),waitSet=new Set(),network=null,settleHint=null,battleTarget=null){const moved=!!world&&world.geo!==geometryOf(s);miniCache.invalidate(s,map);if(lastTerrainMap!==map){lastTerrainMap=map;terrainCache.clear();clearMotion()}const previous=world;clearTerrainFacts();world={state:s,map,geo:geometryOf(s),seen:new Set(s.explored),owner:owners(s),network};world.neighborhood=previous?.state===s&&previous.map===map?previous.neighborhood:physicalUrbanMap(s,map,world.geo,world.owner,world.seen)||planCityNeighborhoods([...s.cities.map(c=>({...c,faction:0})),...s.rivals.flatMap((q,j)=>q.cities.map(c=>({...c,faction:j+1}))),...cityStates(s).map(c=>({...c,neutral:true,faction:-1}))],map,world.geo,world.owner,world.seen,s.improvements);if(previous?.state===s&&previous.map===map)world.settledGround=previous.settledGround;useRegionalTerrain(s.arrival?.region);yieldCache.update(s,map,callbacks.yieldVersion?.());selection=sel;selectedUnit=unit;reachable=destinations;waiting=waitSet;settlementHint=settleHint;aimTarget=battleTarget;previewTile=-1;previewPath=[];if(lastCentre===null){view.r=Math.max(localMapMinRadius(w,h),35,Math.min(59,w/9.2));center(originTile(s))}else if(moved)center(lastCentre<world.geo.n?lastCentre:originTile(s));draw();drawMini()},center,zoom,draw,drawMini,animateUnit,animateFriendlies,animateRivals,animateWork,animateBattles,animateEvents,clearMotion,isAnimating:()=>!!motion||friendMotion.size>0||rivalMotion.size>0,isPresenting:()=>!!motion||friendMotion.size>0||rivalMotion.size>0||battleFX.length>0};
}
