// Fictional translated place-names for Atlas's own settlements. Natural
// landmarks suit early landings; later societies also get human infrastructure.
// Never pretend these are precise historical settlements.
export const REGIONAL_CITY_NAMES=Object.freeze({
 nile:[['Papyrus Bend','Lotus Ford','White Bluff','Reed Island','Date Grove','Siltbank','Ibis Pool','Golden Dune'],['Lotus Quay','River Market','Palm Crossing','Sun Court']],
 indus:[['Indigo Ford','Saltbank','Monsoon Meadow','Peacock Grove','Clay Bend','River Island','Pomegranate Vale','Blue Ridge'],['Brick Gate','Indigo Market','Canal Rest','Copper Court']],
 andes:[['Condor Ridge','Cloud Terrace','Snow Lake','Sun Valley','High Pass','Rainstone','Red Summit','Llama Meadow'],['Sun Court','Terrace Gate','Stone Stairs','Silver Crossing']],
 aegean:[['Olive Bay','Cypress Ridge','Dolphin Cove','White Cape','Laurel Glen','Blue Harbor','Fig Valley','Limestone Hill'],['Olive Quay','Marble Court','Cypress Gate','Cape Market']],
 mekong:[['Lotus Bend','Bamboo Grove','Elephant Ford','Rain Hill','Jade River','Orchid Bank','Emerald Pool','Rice Plain'],['Bamboo Quay','Rain Court','Lotus Market','Jade Crossing']],
 'great-lakes':[['Cedar Point','Maple Bend','Heron Bay','Mist Lake','Birch Island','Pine Narrows','Trout Creek','Sturgeon Shoal'],['Cedar Landing','Birch Crossing','Heron Port','Maple Court']],
 rift:[['Acacia Vale','Flamingo Lake','Obsidian Ridge','Red Earth','Fig Grove','Crater Rim','Reed Spring','Baobab Ford'],['Acacia Crossing','Obsidian Market','Rift Gate','Lake Landing']],
 sahel:[['Baobab Grove','Amber Ford','Acacia Well','Salt Dune','Millet Plain','Crescent Hill','Red Sand','Tamarind Spring'],['Salt Market','Caravan Rest','Millet Court','Amber Gate']],
 'yellow-river':[['Willow Bend','Silkworm Grove','Loess Bluff','Yellow Ford','Bamboo Spring','Jade Hill','Crane Marsh','Millet Vale'],['Jade Court','Willow Gate','Silk Market','River Crossing']],
 anatolia:[['Cedar Pass','Obsidian Hill','Wheat Vale','Wild Rose','Red Plateau','Salt Lake','Poppy Ridge','Hawk Spring'],['Obsidian Court','Cedar Gate','Wheat Market','High Crossing']],
 mesopotamia:[['Twin Rivers','Clay Shore','Date Island','Reed Marsh','Lion Ford','Silt Terrace','Willow Canal','Copper Bluff'],['Brick Court','Date Market','River Gate','Canal Quay']],
 baltic:[['Amber Shore','Pine Bay','Silver Birch','Moss Vale','Crane Lake','Frost Heath','Linden Ford','Flint Cape'],['Amber Quay','Pine Crossing','Linden Gate','Birch Market']],
 italy:[['Cypress Hill','Oak Ford','Olive Grove','Marble Ridge','Wolf Spring','Laurel Shore','Fig Cape','Vine Vale'],['Marble Court','Laurel Gate','Olive Market','Cypress Quay']],
 ohio:[['Maple Landing','Sycamore Bend','Black Walnut Creek','Ash Ford','Willow Bluff','Beech Hollow','Cedar Springs','Hickory Ridge'],['Freeport','Hope Landing','New Dawn','Mill Crossing']],
 thames:[['Willow Ford','Alder Fen','Chalk Hill','Oak Bend','Heron Marsh','Reed Isle','Hazel Vale','Fox Grove'],['Willow Bridge','Chalk Quay','Alder Market','Oak Gate']],
 peten:[['Ceiba Grove','Quetzal Lake','Jade Spring','Rain Canopy','Jaguar Hill','Limestone Cave','Cacao Vale','Macaw Pool'],['Jade Court','Ceiba Gate','Cacao Market','Rain Terrace']],
 vistula:[['Linden Hill','Bison Glen','Birch Ford','Pine Bend','Crane Meadow','Amber Bank','Hazel Marsh','Oak Spring'],['Linden Market','Birch Crossing','Oak Gate','Amber Quay']]
});
const fallback=[['River Bend','Stone Ridge','Willow Vale','Hill Spring','Reed Bank','Forest Edge','Lake Point','Oak Ford'],['River Crossing','Stone Court','Willow Market','Hill Gate']];

// Unicode normalization and case folding are shared by automatic names and
// explicit edits: one settlement cannot be confused with another on the map.
const normalizedName=value=>String(value??'').normalize('NFC').replace(/ +/g,' ').trim();
const nameKey=value=>normalizedName(value).toLowerCase();
function occupiedNames(s,except=null){
 return new Set([
  ...(s.cities||[]).filter(c=>c.id!==except).map(c=>c.name),
  ...(s.rivals||[]).flatMap(r=>(r.cities||[]).map(c=>c.name)),
  ...(s.cityStates||[]).map(c=>c.name)
 ].filter(Boolean).map(nameKey))
}
const hash=(seed,tile)=>{let h=Math.imul((seed|0)^(tile|0),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);return (h^(h>>>16))>>>0};
export function regionalCityName(s,tile){
 const [early,later]=REGIONAL_CITY_NAMES[s.arrival?.region]||fallback;
 // In early eras avoid built-city imagery; a fallback suffix only appears
 // after all geographically appropriate names are taken on a large empire.
 const pool=(s.arrival?.year??0)>=-1200?[...early,...later]:early;
 const used=occupiedNames(s),offset=hash(s.seed,tile)%pool.length;
 for(let i=0;i<pool.length;i++){
  const name=pool[(offset+i)%pool.length];
  if(!used.has(nameKey(name)))return name
 }
 for(let n=2;;n++)for(let i=0;i<pool.length;i++){
  const name=pool[(offset+i)%pool.length]+' '+n;
  if(!used.has(nameKey(name)))return name
 }
}
export function renameCityName(s,id,value){
 const c=s.cities?.find(c=>c.id===id);
 // Reject control/bidi/invisible characters and malformed HTML-like names,
 // rather than silently accepting a name whose display is misleading.
 if(s.factionName||s.landing||s.victory||!c)return {error:'Choose a city you own in the active world.'};
 if(typeof value!=='string')return {error:'Enter a city name.'};
 const name=normalizedName(value);
 if(!name||Array.from(name).length>32||!/^\p{L}[\p{L}\p{M}\p{N} .’'-]*$/u.test(name)||/[\p{Cc}\p{Cf}]/u.test(value))return {error:'Use 1–32 letters, numbers, spaces, apostrophes, periods or hyphens. Start with a letter.'};
 if(occupiedNames(s,id).has(nameKey(name)))return {error:'That name is already used by another settlement.'};
 return {name,error:''}
}
export const playerFactionName=s=>s.factionName||((s.regionalNames===1||s.cities?.[0]?.renamed)?s.cities?.[0]?.name||'Atlas':'Northstar');
