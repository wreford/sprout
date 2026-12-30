// Visual only: the simulation already owns radius-two territory. This plan
// puts real constructed landmarks and population-supported housing on it; no
// district, improvement, resource, ownership, movement or save rule is changed.
export const CITY_NEIGHBORHOOD_ART=Object.freeze({
 market:'city-market-map-v189.webp',library:'city-library-map-v189.webp',workshop:'city-workshop-map-v189.webp'
});
const LANDMARKS=new Set(['observatory','railway','gardens','powergrid','pyramid','greatlibrary','aqueduct','canal']);
export const neighborhoodDetail=r=>r>=28;
const stableOrder=(tile,city)=>Math.imul((tile+1)^Math.imul(city+1,0x9e3779b1),0x85ebca6b)>>>0;
export function planCityNeighborhoods(cities,map,geo,owner,seen,improvements={}){
 const centers=new Set(cities.map(c=>c.tile)),nearest=new Map();
 const eligible=(k,faction)=>{const t=map[k];return !!t&&owner[k]===faction&&!centers.has(k)&&!t.site&&!t.resource&&!improvements[k]&&!['water','mountain'].includes(t.terrain)};
 const settled=cities.filter(c=>!c.neutral&&c.faction>=0);
 for(const c of settled)for(const k of geo.around(c.tile,2)){
  if(!eligible(k,c.faction))continue;
  const d=geo.distance(c.tile,k),q=nearest.get(k);
  if(!q||d<q.distance||d===q.distance&&c.tile<q.center)nearest.set(k,{distance:d,center:c.tile});
 }
 const byTile=new Map(),placedByCenter=new Map();
 for(const c of settled){
  // Building order is actual construction order: a new housing cluster or unit
  // movement never reassigns an earlier landmark. Visibility gates painting,
  // not assignment, so surveying a neighbouring hex cannot shuffle landmarks.
  const built=[...new Set((c.buildings||[]).filter(k=>Object.hasOwn(CITY_NEIGHBORHOOD_ART,k)||LANDMARKS.has(k)))];
  const housing=Math.max(0,Math.min(11,Math.floor(c.pop||1)-1));
  const types=[...built,...Array(housing).fill('housing')].slice(0,12);
  if(!types.length)continue;
  const candidates=geo.around(c.tile,2).filter(k=>nearest.get(k)?.center===c.tile).sort((a,b)=>geo.distance(c.tile,a)-geo.distance(c.tile,b)||stableOrder(a,c.tile)-stableOrder(b,c.tile)||a-b),inner=new Set(),placed=new Set();
  let i=0;
  for(const tile of candidates){
   if(i>=types.length)break;
   if(geo.distance(c.tile,tile)===1)inner.add(tile);
   else if(types.length<=6||!geo.adjacent(tile).some(k=>inner.has(k)))continue;
   const kind=types[i++];if(kind!=='housing')placed.add(kind);
   if(!seen.has(c.tile)||!seen.has(tile))continue;
   // Tall architecture may extend above its parcel, but only onto safe, known
   // land belonging to the same civilization. Never clip across fog or a gate.
   const overhang=geo.adjacent(tile).filter(k=>seen.has(k)&&eligible(k,c.faction));
   byTile.set(tile,{tile,center:c.tile,kind,overhang});
  }
  if(placed.size)placedByCenter.set(c.tile,placed);
 }
 return {byTile,placedByCenter};
}
const intersects=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
// Only the tall visible silhouette fades, not markers, borders or the figure.
export function neighborhoodOpacity(bounds,figures,selected=false){return selected ? .72 : figures.some(b=>intersects(bounds,b)) ? .57 : 1}
