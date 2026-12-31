import {planCityNeighborhoods} from './city-neighborhood.js';
// Marked districts are actual persisted sites, not guessed visual buildings.
// Drawing remains independent of occupancy by units and the user's selection.
export function physicalUrbanMap(s,map,geo,owner,seen){
 if(s.urbanSites!==1)return null;
 const cities=[s,...s.rivals].flatMap((g,faction)=>g.cities.map(c=>({c,faction}))),centers=new Set([...cities.map(q=>q.c.tile),...(s.cityStates||[]).map(c=>c.tile)]),byTile=new Map(),placedByCenter=new Map();
 const safe=(k,faction)=>{const t=map[k];return t&&seen.has(k)&&owner[k]===faction&&!centers.has(k)&&!t.site&&!t.resource&&!s.improvements[k]&&!['water','mountain'].includes(t.terrain)};
 for(const {c,faction} of cities){if(!seen.has(c.tile))continue;const placed=new Set();for(const site of c.buildingSites||[]){if(!c.buildings.includes(site.key))continue;placed.add(site.key);if(!seen.has(site.tile))continue;
   if(site.kind==='pass'&&!site.protected)continue;// existing actual peak artwork
   if(site.tile!==c.tile&&!safe(site.tile,faction))continue;
   const piece={...site,city:c.id,faction,center:c.tile,kind:site.key,siteKind:site.kind,physical:true,overhang:geo.adjacent(site.tile).filter(k=>safe(k,faction))};let row=byTile.get(site.tile);if(!row)byTile.set(site.tile,row=[]);row.push(piece);
  }placedByCenter.set(c.tile,placed);
 }
 // Only population-supported residences, never synthetic construction.
 // Reserve every actual completed/queued site before choosing homes; unknown
 // parcels remain in the deterministic plan but are never rendered.
 const reserved=new Set(cities.flatMap(({c})=>[...(c.buildingSites||[]),...(c.siteReservations||[])].map(q=>q.tile)));
 const residential=planCityNeighborhoods([...cities.map(({c,faction})=>({...c,faction})),...(s.cityStates||[]).map(c=>({...c,neutral:true,faction:-1}))],map,geo,owner,seen,s.improvements,reserved,true);
 for(const [tile,piece] of residential.byTile)if(!byTile.has(tile))byTile.set(tile,[piece]);
 for(const row of byTile.values())row.sort((a,b)=>a.slot-b.slot||a.key.localeCompare(b.key));
 return {physical:true,byTile,placedByCenter};
}
// Foot positions fit existing tilted hex geometry. A monument gets the entire
// district; ordinary 1-cell buildings have distinct positions, not giant icons.
const CORE=[[-.38,-.07],[.38,-.07],[-.32,.35],[.32,.35]],DISTRICT=[[-.37,.08],[.37,.08],[0,.37]];
export function physicalBuildingGeometry(piece,x,y,r){
 const core=piece.tile===piece.center;
 if(piece.siteKind==='wonder'&&!piece.protected)return {x,y,scale:1.75};
 if(piece.protected){const i=Math.max(0,piece.slot-4),a=(i%8)*Math.PI/4,ring=i<8?.57:.37;return {x:x+Math.cos(a)*r*ring,y:y+Math.sin(a)*r*ring*.55+.15*r,scale:.48};}
 const [dx,dy]=(core?CORE:DISTRICT)[piece.slot]||[0,.10];return {x:x+dx*r,y:y+dy*r,scale:core?.82:1.15};
}
const categories={granary:0,storehouse:0,hospice:0,waterworks:0,market:2,mint:2,library:3,academy:3,press:3,archive:3,broadcast:3,workshop:1,foundry:1,steelworks:1,monument:2,watchtown:1,collegetown:3,fairtown:2};
export function urbanCategoryArt(key,project){return categories[key]??({growth:0,industry:1,commerce:2,science:3,wonders:3}[project?.category]??1)}
const within=(t,x,y)=>!t.clips||t.clips.some(([cx,cy])=>{const dx=Math.abs(x-cx),dy=Math.abs(y-cy)/t.tilt;return dx<=Math.sqrt(3)*t.radius/2&&dy<=t.radius-dx/Math.sqrt(3)});
export function buildingHit(targets,x,y){return targets.filter(t=>x>=t.x&&x<=t.x+t.w&&y>=t.y&&y<=t.y+t.h&&within(t,x,y)).map(t=>({t,d:Math.hypot(x-t.cx,y-t.cy)})).sort((a,b)=>a.d-b.d||a.t.slot-b.t.slot)[0]?.t||null}
