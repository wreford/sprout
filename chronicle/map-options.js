// View preferences never affect world snapshots or movement legality.
export const MAP_STYLES=['landscape','tactical'];
export const mapStyle=value=>MAP_STYLES.includes(value)?value:'landscape';
export const TACTICAL_PALETTE=Object.freeze({grass:'#73976a',forest:'#365e4f',hill:'#988c57',mountain:'#878d8b',desert:'#c1a572',water:'#3b7190',tundra:'#9fb6b6'});
export const movementCostLabel=(reachable,tile)=>{const cost=reachable instanceof Map?reachable.get(tile):undefined;return Number.isFinite(cost)&&cost>0?String(cost):''};
export function rosterStatus(u,waiting,automatic){return u.standingFortify&&u.fortified?'fortified':!u.mp?'spent':waiting.has(u.id)?'waiting':automatic(u)?'auto':'ready'}
export function rosterUnits(units,waiting,automatic,filter='ready'){
 const result=units.map(u=>({unit:u,status:rosterStatus(u,waiting,automatic)}));
 const order={ready:0,auto:1,waiting:2,fortified:3,spent:4};
 return result.filter(r=>filter==='all'||filter==='auto'&&automatic(r.unit)||filter==='ready'&&['ready','auto'].includes(r.status)).sort((a,b)=>order[a.status]-order[b.status]||a.unit.id-b.unit.id)
}
