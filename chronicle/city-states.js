// Neutral polities are independent of the major-faction array. Their coordinates
// are immutable; each civilization's own agreements are timeline state.
export const CITY_STATE_TYPES=Object.freeze({
 merchant:Object.freeze({name:'Merchant republic',reward:[0,0,2,0],quest:'Build a market',art:'city-state-port-v84.webp',text:'Caravans and river merchants carry goods between independent cities.'}),
 scholar:Object.freeze({name:'Scholarly republic',reward:[0,0,0,2],quest:'Build a library',art:'city-state-archive-v84.webp',text:'Scribes catalogue the world and share knowledge across borders.'}),
 agrarian:Object.freeze({name:'Agrarian republic',reward:[3,0,0,0],quest:'Build a granary',art:'pantheon-harvest-v82.webp',text:'A council of farmers stores grain against lean years.'}),
 artisan:Object.freeze({name:'Artisan republic',reward:[0,2,0,0],quest:'Build a workshop',art:'pantheon-smith-v82.webp',text:'Guilds of artisans exchange tools and practical techniques.'})
});
const TYPES=Object.keys(CITY_STATE_TYPES),QUEST_BUILDINGS=['market','library','granary','workshop'];
const NAMES=['Byblos','Uruk','Dilmun','Ugarit','Gades','Miletus','Ebla','Nabataea','Sardis','Tarsus','Ephesus','Tadmor','Berenice','Aksum','Tikal','Caral','Bibracte','Nok','Taxila','Hatra','Salamis','Susa','Thapsus','Pella'];
export const CITY_STATE_DENSITIES=Object.freeze({off:0,sparse:.5,normal:1,dense:1.5});
export const normalizeCityStateDensity=k=>Object.hasOwn(CITY_STATE_DENSITIES,k)?k:'normal';
export const normalizeCityStateStrength=n=>[1,3,10].includes(Number(n))?Number(n):1;
export const cityStateStrength=s=>normalizeCityStateStrength(s.scenario?.cityStateStrength);
export const cityStatePrice=25;
export const cityStates=s=>Array.isArray(s.cityStates)?s.cityStates:[];
export const cityStatePacts=s=>Array.isArray(s.cityStatePacts)?s.cityStatePacts:[];
export const hasCityStatePact=(s,id)=>cityStatePacts(s).includes(id);
export function cityStateYield(s,city,engine=null){
 const total=[0,0,0,0];
 if(!city||city.id!==s.cities[0]?.id||!cityStatePacts(s).length)return total;
 for(const c of cityStates(s))if(hasCityStatePact(s,c.id)){const reward=CITY_STATE_TYPES[c.type]?.reward;if(reward)for(let i=0;i<4;i++)total[i]+=reward[i]+(s.cityStateClosest?.includes(c.id)?Math.ceil(reward[i]/2):0)}
 const strength=cityStateStrength(s);
 return engine?.source?.includes('city-state-yield :')?engine.runPolicy('city-state-yield',[...total,strength]):total.map(n=>n*strength)
}
export function knownCityStates(s,seen=new Set(s.explored||[])){return cityStates(s).filter(c=>seen.has(c.tile))}
export const cityStateQuestMet=(s,c)=>!!c&&s.cities.some(q=>q.buildings.includes(QUEST_BUILDINGS[TYPES.indexOf(c.type)]));
export function cityStateOffer(s,id,engine=null){
 const c=cityStates(s).find(q=>q.id===id);
 if(!c||!s.explored.includes(c.tile))return null;
 const allied=hasCityStatePact(s,id),quest=cityStateQuestMet(s,c),cost=quest?0:cityStatePrice;
 return {city:c,allied,quest,cost,available:!!s.cities.length&&!allied&&!s.victory&&s.gold>=cost,reward:engine?.source?.includes('city-state-yield :')?engine.runPolicy('city-state-yield',[...CITY_STATE_TYPES[c.type].reward,cityStateStrength(s)]):CITY_STATE_TYPES[c.type].reward.map(n=>n*cityStateStrength(s))}
}
export function cityStateOrder(s,focus='balanced'){
 if(!s.cities.length||s.victory)return null;
 const best={commerce:'merchant',science:'scholar',growth:'agrarian',industry:'artisan',military:'artisan',wonders:'artisan',expansion:'agrarian'}[focus];
 const offers=knownCityStates(s).map(c=>cityStateOffer(s,c.id)).filter(q=>q.available&&(q.cost===0||s.gold>=q.cost+15));
 offers.sort((a,b)=>a.cost-b.cost||Number(b.city.type===best)-Number(a.city.type===best)||a.city.id-b.city.id);
 return offers.length?{type:'city-state-pact',id:offers[0].city.id}:null
}
export function cityStateSettlementClear(s,tile,geo){return cityStates(s).every(c=>geo.distance(c.tile,tile)>=3)}
export function planCityStates(s,map,geo,random){
 const density=CITY_STATE_DENSITIES[normalizeCityStateDensity(s.scenario?.cityStateDensity)];
 if(!density)return [];
 const homes=[s.units.find(u=>u.type==='settler')?.tile??s.cities[0]?.tile,...s.rivals.flatMap(r=>r.cities.map(c=>c.tile))].filter(Number.isInteger);
 const start=homes[0],count=Math.min(NAMES.length,Math.round((geo.n<=285?4:geo.n<2000?8:geo.n<4000?12:16)*density));
 const forbidden=new Set(s.rivals.map(r=>r.cities[0]?.name).filter(Boolean));
 const names=NAMES.filter(x=>!forbidden.has(x));
 const candidates=map.filter(t=>!['water','mountain'].includes(t.terrain)&&!t.site&&homes.every(k=>geo.distance(k,t.i)>=4));
 const out=[],reachable=new Set([start]),queue=[start];
 for(let i=0;i<queue.length;i++)for(const k of geo.adjacent(queue[i]))if(!reachable.has(k)&&!['water','mountain'].includes(map[k].terrain)){reachable.add(k);queue.push(k)}
 for(let i=0;i<count;i++){
  let best=null,score=-Infinity;
  for(const t of candidates){
   if(out.some(c=>geo.distance(c.tile,t.i)<(geo.compact?4:6)))continue;
   const d=geo.distance(start,t.i),nearest=Math.min(...homes.map(k=>geo.distance(k,t.i)),...out.map(c=>geo.distance(c.tile,t.i)));
   // First neighbor within exploration range; subsequent places fill gaps.
   const value=(i===0?-Math.abs(d-5)*3+(reachable.has(t.i)?100:0):Math.min(nearest,18)*3)+random(s.seed+t.i*113+i*773)*7+(t.terrain==='grass'?1:0);
   if(value>score){best=t;score=value}
  }
  if(!best)break;
  out.push({id:i+1,name:names[i]||'Free City '+(i+1),tile:best.i,type:TYPES[i%TYPES.length]});
 }
 return out
}
