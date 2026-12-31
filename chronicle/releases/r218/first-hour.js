// Fresh ordinary worlds only: the familiar opening loop teaches exploration,
// fighting, the local economy, and leaving a world. No special contract,
// additional currency, mandatory order or replayed loot.
export const firstHourEnabled=s=>s?.firstHour===1&&!s.factionName&&!s.singleCity&&!s.cityless&&!s.chronoJump?.special&&!s.chronoJump?.trial;
const ordinary=q=>q&&!q.closingGateGuardian&&!q.vaultGuardian;
export function firstHourRaiderTile(s,map,geo,capital,valid){
 if(!firstHourEnabled(s)||!valid.length)return null;
 const dry=k=>map[k]&&!['water','mountain'].includes(map[k].terrain);
 const reach=new Set([capital]),queue=[capital];
 for(let i=0;i<queue.length;i++){
  const from=queue[i];if(geo.distance(capital,from)>=8)continue;
  for(const k of geo.adjacent(from))if(dry(k)&&!reach.has(k)){reach.add(k);queue.push(k)}
 }
 const gates=map.filter(t=>t.site&&reach.has(t.i)).sort((a,b)=>geo.distance(capital,a.i)-geo.distance(capital,b.i)||a.i-b.i);
 if(gates.length<2)return null;
 const primary=gates[0].i,secondary=gates[1].i;
 // Leave a dry, pressure-free alternative approach to the gate. The camp
 // is an optional fight, never a forced obstruction to normal travel.
 const safeApproach=camp=>{const safe=k=>dry(k)&&geo.distance(camp,k)>2;const known=new Set([capital]),nodes=[capital];for(let i=0;i<nodes.length;i++){const from=nodes[i];if(geo.distance(from,secondary)<=1)return true;if(geo.distance(capital,from)>=8)continue;for(const next of geo.adjacent(from))if(safe(next)&&!known.has(next)){known.add(next);nodes.push(next)}}return false};
 const candidates=valid.filter(k=>reach.has(k)&&geo.distance(capital,k)>=4&&geo.distance(primary,k)>=3&&geo.distance(secondary,k)===3&&geo.adjacent(k).some(dry)&&safeApproach(k));
 return candidates.sort((a,b)=>geo.distance(secondary,a)-geo.distance(secondary,b)||geo.distance(capital,a)-geo.distance(capital,b)||a-b)[0]??null;
}
export function firstHourCombatChart(s,target,reveal,log){
 if(!firstHourEnabled(s)||!ordinary(target)||target.hp!==0||target.cleared?.by!=='player'||target.cleared?.method==='parley'||s.firstHourTrail?.chart)return false;
 const before=s.explored.length;reveal(s,target.tile,2);const fresh=s.explored.length-before,home=s.cities?.[0],food=!fresh&&home?4:0;if(food)home.food+=food;
 s.firstHourTrail={...(s.firstHourTrail||{}),chart:{site:target.id,tile:target.tile,kind:target.type,turn:s.turn,revealed:fresh,food}};
 log('First frontier victory · '+(fresh?fresh+' surrounding hexes charted by local guides.':food?'Guides bring +4 food to the capital.':'Local guides have secured the trail.'));
 return true
}
const clearSite=s=>(s.frontierSites||[]).find(q=>ordinary(q)&&q.hp===0&&q.cleared?.by==='player'&&q.cleared.method!=='parley');
export function firstHourStatus(s){
 if(!firstHourEnabled(s)||s.landing)return null;
 const home=s.cities?.[0],built=!!home?.buildings.includes('granary'),fought=!!clearSite(s),gate=(s.expeditions||[]).find(q=>q.world&&q.turn>=1),mark=s.firstHourTrail?.earned;
 const earned=!!(mark&&Number.isInteger(mark.turn)&&mark.turn<=s.turn&&Number.isSafeInteger(mark.city)&&Number.isSafeInteger(mark.site)&&typeof mark.world==='string'&&(s.frontierSites||[]).some(q=>q.id===mark.site&&q.cleared?.by==='player'&&q.cleared.method!=='parley'&&q.cleared.turn<=mark.turn)&&(s.expeditions||[]).some(q=>q.world===mark.world&&q.turn<=mark.turn));
 return {built:earned||built,fought:earned||fought,crossed:earned||!!gate,done:earned?3:Number(built)+Number(fought)+Number(!!gate),mark:earned}
}
export function updateFirstHour(s,log){
 const p=firstHourStatus(s);if(!p||p.mark||p.done!==3||!s.units?.some(u=>u.type==='traveler'&&(u.hp??100)>0)||s.victory?.startsWith('Defeat'))return false;
 const gate=s.expeditions.find(q=>q.world&&q.turn>=1);
 s.firstHourTrail={...(s.firstHourTrail||{}),earned:{turn:s.turn,city:s.cities[0].id,site:clearSite(s).id,world:gate.world}};
 log('First expedition trail complete · +1 permanent travel mark earned.');return true
}
export function firstHourMarks(s){return firstHourStatus(s)?.mark?['project:first-expedition-trail']:[]}
