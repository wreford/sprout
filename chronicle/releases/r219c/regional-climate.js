// The world is one local region, not a miniature planet. A broad moisture
// field shapes its ordinary land; historical rivals do not carry a climate
// around their cities. Existing topography, sites, resources, and city
// cradles are fixed inputs, so no road, gate, or supply rule is invented.
const FLAT=new Set(['grass','forest','desert','tundra']);
const COLD=new Set(['andes','baltic']);
const DRY=new Set(['nile','indus','aegean','rift','sahel','anatolia','mesopotamia','italy','yellow-river']);
const random=(seed,x,y,salt)=>{
 let n=(seed|0)^Math.imul(x|0,0x9e3779b1)^Math.imul(y|0,0x85ebca77)^Math.imul(salt,0x51f15e);
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
 return ((n^(n>>>16))>>>0)/4294967296;
};
function patch(seed,x,y,scale,salt){
 const a=x/scale,b=y/scale,gx=Math.floor(a),gy=Math.floor(b),u=a-gx,v=b-gy,tx=u*u*(3-2*u),ty=v*v*(3-2*v);
 const p=random(seed,gx,gy,salt)*(1-tx)+random(seed,gx+1,gy,salt)*tx;
 const q=random(seed,gx,gy+1,salt)*(1-tx)+random(seed,gx+1,gy+1,salt)*tx;
 return p*(1-ty)+q*ty;
}
const recent=new Map();
export function regionalClimate(map,geo,seed,region,starts){
 // Map is the original, deterministic terrain for this exact world record.
 // Cache only by its identity, bounded to four maps; never retain live state.
 let byMap=recent.get(map);
 const key=JSON.stringify([seed,region.key,starts]);
 if(byMap?.key===key){recent.delete(map);recent.set(map,byMap);return byMap.tiles}
 const protectedTile=new Set(starts.flatMap(k=>geo.around(k,1)));
 const ordinary=map.filter(t=>FLAT.has(t.terrain)&&!t.resource&&!protectedTile.has(t.i));
 const cool=COLD.has(region.key),arid=DRY.has(region.key),scale=geo.compact?5:10;
 const names=['desert','grass','forest','tundra'],target=[arid?region.w[3]:0,region.w[0]+(arid?0:region.w[3]),region.w[1]+(cool?0:region.w[4]),cool?region.w[4]:0];
 // Blend a minority of the original legal flat-land inventory (not its
 // locations) back in. Abruptly doubling dunes or deleting the timber
 // economy is unnecessary to make the actual region visually coherent.
 const prior=[0,0,0,0];for(const t of ordinary){const kind=t.terrain==='tundra'&&!cool?'forest':t.terrain==='desert'&&!arid?'grass':t.terrain;prior[names.indexOf(kind)]++}
 const totalTarget=target.reduce((a,b)=>a+b,0),weights=target.map((n,i)=>n/totalTarget*.65+(ordinary.length?prior[i]/ordinary.length:n/totalTarget)*.35);
 // Real hills and mountains are left untouched. In the high Andes cold land
 // tends toward the mountain slopes, rather than the map's arbitrary edge.
 const ranked=ordinary.map(t=>{
  const [x,y]=geo.xy(t.i),px=x+(y&1)*.5,py=y*.866;
  let value=.70*patch(seed,px,py,scale,1)+.25*patch(seed,px,py,scale*.48,2)+.05*patch(seed,px,py,scale*.25,3);
  if(region.key==='andes')value+=geo.adjacent(t.i).filter(k=>map[k].terrain==='mountain').length*.035;
  return {tile:t.i,value};
 }).sort((a,b)=>a.value-b.value||a.tile-b.tile);
 const total=weights.reduce((a,b)=>a+b,0),terrain=map.map(t=>t.terrain);
 for(const [i,q] of ranked.entries()){
  let rank=(i+.5)/ranked.length*total,k=0;
  for(;k<weights.length-1&&rank>=weights[k];k++)rank-=weights[k];
  terrain[q.tile]=names[k];
 }
 // Gems retain their original sand/trading-post tile even in a cool region.
 // Never cut an icy patch directly against those isolated dry deposits.
 if(cool){
  const desert=terrain.flatMap((name,i)=>name==='desert'?[i]:[]);
  for(const d of desert)for(const k of geo.around(d,2))if(terrain[k]==='tundra'&&!map[k].resource&&!protectedTile.has(k))terrain[k]='forest';
 }
 const tiles=Object.freeze(map.map((t,i)=>terrain[i]===t.terrain?t:Object.freeze({...t,terrain:terrain[i]})));
 recent.delete(map);recent.set(map,{key,tiles});if(recent.size>4)recent.delete(recent.keys().next().value);
 return tiles;
}
