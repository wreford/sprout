// View preferences never affect world snapshots or movement legality.
export const MAP_STYLES=['landscape','yields','tactical'];
export const mapStyle=value=>MAP_STYLES.includes(value)?value:'landscape';
// A temporary survey lens is not a permanent map preference. Old saved
// yield settings return to the unobstructed landscape on the next load.
export const quietMapStyle=value=>value==='yields'?'landscape':mapStyle(value);
export const TACTICAL_PALETTE=Object.freeze({grass:'#73976a',forest:'#365e4f',hill:'#988c57',mountain:'#878d8b',desert:'#c1a572',water:'#3b7190',tundra:'#9fb6b6'});
export const movementCostLabel=(reachable,tile)=>{const cost=reachable instanceof Map?reachable.get(tile):undefined;return Number.isFinite(cost)&&cost>0?String(cost):''};
export function rosterStatus(u,waiting,automatic,needsOrder=null){
 const available=u.mp>0||u.settlementArrived===true;
 return u.standingFortify&&u.fortified?'fortified':u.held?'held':u.type==='field-physician'?'support':!available?'spent':waiting.has(u.id)?'waiting':automatic(u)?'auto':needsOrder&&!needsOrder(u)?'waiting':'ready'
}
export function rosterUnits(units,waiting,automatic,filter='ready',needsOrder=null){
 const result=units.map(u=>({unit:u,status:rosterStatus(u,waiting,automatic,needsOrder)}));
 const order={ready:0,auto:1,waiting:2,held:3,fortified:4,support:5,spent:6};
 return result.filter(r=>filter==='all'||filter==='auto'&&automatic(r.unit)||filter==='held'&&['held','fortified'].includes(r.status)||filter==='ready'&&r.status==='ready').sort((a,b)=>order[a.status]-order[b.status]||a.unit.id-b.unit.id)
}

// Visual stages reflect actual construction and known technology. A just-founded
// village is not a factory merely because its civilization knows many things.
export function cityArtStage(city,techs=[]){
 const built=new Set(city.buildings||[]),known=new Set(techs||[]);
 if(['railway','powergrid','steelworks'].some(k=>built.has(k))||(city.pop>=5&&known.has('steam')))return 3;
 if(city.pop>=3&&['chivalry','siegecraft','gunpowder'].some(k=>known.has(k)))return 2;
 if(['library','market','monument','observatory','academy'].some(k=>built.has(k))||(city.pop>=2&&known.has('masonry')))return 1;
 return 0;
}
// A physical footprint, not a population label. The established
// central miniature anchor stays fixed while the silhouette grows. House clusters
// appear only when population supports them, and use the existing drawn
// landscape vocabulary. Neutral settlements and the tactical map stay quiet.
export function cityGrowthLayout(city,r,workScale=1){
 const pop=Math.max(1,Number(city.pop)||1),neutral=!!city.neutral;
 const scale=neutral?1.48:pop>=7?1.86:pop>=4?1.75:pop>=2?1.64:1.52;
 const size=r*scale*workScale;
 // Match the established skyline center, especially the mature city.
 const core={x:0,y:-r*.18,size};
 const housing=[];
 if(!neutral&&r>=28&&pop>=2){
  housing.push({x:-r*.51,y:r*.29,size:r*(pop>=4?.64:.51)});
  if(pop>=4)housing.push({x:r*.51,y:r*.28,size:r*(pop>=7?.68:.58)});
 }
 return {core,housing};
}
const LANDMARK_PRIORITY=['celestial','observatory','railway','powergrid','gardens','pyramid','greatlibrary','aqueduct','canal']
export function cityLandmarks(city,limit=2){return LANDMARK_PRIORITY.filter(k=>(city.buildings||[]).includes(k)).slice(0,Math.max(0,limit))}

// The dedicated illustration is tied to a completed trade improvement on gems.
export const oreMineArt=(kind,tile)=>kind==='mine'&&tile?.resource==='ore';
export const gemTradingPostArt=(kind,tile)=>kind==='trade'&&tile?.resource==='gems';
export function landUseArt(kind,tile,region=''){
 if(kind==='timber')return 3;if(kind==='trade')return tile.i%3===0?5:-1;if(kind!=='farm')return -1;
 if(tile.terrain==='hill')return 2;if(tile.terrain==='desert')return 4;
 const v=((Math.imul(tile.i+1,1664525)>>>8)%7);
 if(['mekong','indus'].includes(region)&&v<4)return 1;
 return v%2===0?0:-1;
}

// A founding culture is a visual identity, rather than an owner-colour skin.
// Historical inspirations are stylized and use a generic fallback when no
// suitable art exists. Captured cities retain the founding tradition.
const HERITAGE_INDEX=Object.freeze({river:0,east:1,andean:2,sahel:3});
export function cityHeritage(leader,region){
 const leaders={hatshepsut:'river',ashoka:'river',cyrus:'river',suleiman:'river',qin:'east',wu:'east',sejong:'east',pachacuti:'andean',mansa:'sahel',nzinga:'sahel',tokugawa:'east',saladin:'river',askia:'sahel',amanirenas:'river',mamun:'river'};
 const regions={nile:'river',indus:'river',anatolia:'river',mekong:'east','yellow-river':'east',andes:'andean',sahel:'sahel'};
 return leader?(leaders[leader]||'local'):(regions[region]||'local');
}
export function cityHeritageArt(city,leader,region){
 // True industrial centres can grow chimneys; knowledge alone never erases
 // a city's traditional architecture.
 if(city.pop<2||['railway','powergrid','steelworks'].some(k=>city.buildings?.includes(k)))return -1;
 return HERITAGE_INDEX[city.heritage||cityHeritage(leader,region)]??-1;
}
