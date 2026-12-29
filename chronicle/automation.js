import {budgetFor,spendPermission,purchaseMandate} from './automation-budget.js';
// Player automation is a pure, deterministic planner over actual immutable
// game transitions. It cannot end a turn; paid orders require delegated authority.
import * as G from './game-model.js?v=99-harvest'
import {researchChoices,productionChoices,rankOrders} from './automation-policy.js?v=92-culture'
import {tacticalPlan} from './tactical-plan.js?v=99-harvest'
export const DEFAULT_AUTO=Object.freeze({research:false,production:false,scouts:true,builders:true,settlers:false,envoys:false,allowTrade:false,train:false,military:false,attack:false,patrol:false,heal:false,trainMilitary:false,idleWait:false,runOnNext:true,focus:'balanced',horizon:8})
export const AUTO_TOGGLE_KEYS=['research','production','scouts','builders','settlers','envoys','allowTrade','train','military','attack','patrol','heal','trainMilitary','idleWait','runOnNext']
const dry=t=>t!=='water'&&t!=='mountain'
export function knownReachable(engine,s,map,u){
 if(!u||u.mp<1)return new Map();
 const dist=G.travelPlan(engine,s,map,u.tile,{maxCost:u.mp,knownOnly:true}).dist;dist.delete(u.tile);return dist
}
export function exactVisibleRoute(engine,s,map,u,tile){
 const route=G.travelPlan(engine,s,map,u.tile,{to:tile,knownOnly:true}).route(tile);return route?.length?route:null
}
function legalSettle(s,map,tile,own=G.owners(s)){
 if(!dry(map[tile].terrain)||own[tile]>0||!G.cityStateSettlementClear(s,tile,G.geometryOf(s)))return false;
 const {distance}=G.geometryOf(s),far=c=>distance(c.tile,tile)>=3;return s.cities.every(far)&&s.rivals.every(r=>r.cities.every(far))
}
export function homeCity(s,u){const geo=G.geometryOf(s);return s.cities.find(c=>c.id===u.home)||s.cities.slice().sort((a,b)=>geo.distance(a.tile,u.tile)-geo.distance(b.tile,u.tile)||a.id-b.id)[0]}
export function citySettings(settings,city){
 const entry=settings.cityGovernors?.[city?.id];
 if(!entry||entry.mode==='inherit')return settings;
 const enabled=entry.mode==='governor';
 return {...settings,focus:entry.focus||settings.focus,governorSpendCap:Number.isSafeInteger(entry.spendCap)&&entry.spendCap>=0?entry.spendCap:null,production:enabled,train:enabled,scouts:enabled,builders:enabled,settlers:enabled,envoys:enabled,military:enabled,attack:enabled&&settings.attack,patrol:enabled&&settings.patrol,heal:enabled&&settings.heal,trainMilitary:enabled&&settings.trainMilitary}
}
export function automationEnabled(settings,u,overrides={},s=null){
 if(u.type==='traveler'||u.envoyMission||u.envoyStop?.why==='arrived'||G.resting(u))return false;
 const key=G.isMilitary(u)?'military':{scout:'scouts',builder:'builders',settler:'settlers',envoy:'envoys'}[u.type]
 const local=s?citySettings(settings,homeCity(s,u)):settings;
 return !!(key&&(Object.hasOwn(overrides,u.id)?overrides[u.id]:local[key]))
}
// Known land from the nearest outward, one ring at a time. Nothing beyond the
// first useful destination is looked at.
function* nearestFirst(geo,from,tiles,wanted,compare=null){
 const rings=[];for(const k of tiles){const d=geo.distance(from,k);(rings[d]??=[]).push(k)}
 for(const ring of rings){if(!ring)continue;
  if(compare)yield* ring.filter(wanted).sort((a,b)=>compare(a,b)||a-b);
  else for(const k of ring.sort((a,b)=>a-b))if(wanted(k))yield k
 }
}
// A unit too tired for any next step goes nowhere, however good the route. With `wait`, being
// too tired for the best route ends the day too: the next best may lead back the way it came.
function towardKnown(engine,s,map,u,reachable,targets,plan,wait=false){
 if(!reachable.size)return null;
 const all=plan();
 for(const k of targets){
  const route=all.route(k);if(!route)continue;
  let step=null;for(const n of route){if(!reachable.has(n))break;step=n}if(step!==null)return {type:'move',unit:u.id,tile:step,knownOnly:true};
  if(wait&&u.mp<G.movement(u))return null
 }
 return null
}
// A prospective city values known resource access, including unconnected
// deposits in its likely border. This is a prospect, not a claim of ownership.
export function settlementSupplyPlanner(engine,s,map,seen=G.knownTiles(s),own=G.owners(s),stock=G.resourceStocks(s,map,own)[0]){const geo=G.geometryOf(s);
 // Reverse the neighbourhood query: each visible unclaimed resource marks
 // nearby allowable city centres once. Four supply types fit in four bits.
 const masks=new Uint8Array(geo.n),cache=[{resources:[],value:0}];
 for(const t of map){
  const i=G.SUPPLY_TYPES.indexOf(t.resource);if(i<0||stock[i]||!seen.has(t.i)||own[t.i]>(t.resource==='fish'?0:-1))continue;
  for(const k of geo.around(t.i,t.resource==='fish'?1:2))masks[k]|=1<<i;
 }
 return k=>{
  const mask=masks[k];
  if(cache[mask]===undefined){const types=G.SUPPLY_TYPES.map((_,i)=>+(!!(mask&1<<i)));cache[mask]={resources:G.SUPPLY_TYPES.filter((_,i)=>types[i]),value:engine.runPolicy('settlement-supply-value',types)}}
  return cache[mask]
 }
}
export function settlementSupplyProspect(engine,s,map,k,seen=G.knownTiles(s),own=G.owners(s),stock=G.resourceStocks(s,map,own)[0]){
 return settlementSupplyPlanner(engine,s,map,seen,own,stock)(k)
}
function rankedSite(engine,s,map,k,seen,rank,supply,focus='balanced'){const geo=G.geometryOf(s);
 const area=geo.around(k,1),allKnown=area.every(n=>seen.has(n)),extra=supply.value+(s.techs.includes('sailing')?engine.runPolicy('coastal-site-value',[area.filter(n=>seen.has(n)&&map[n].terrain==='water').length,area.filter(n=>seen.has(n)&&map[n].resource==='fish').length,focus]):0);
 if(rank&&allKnown)return rank[k]+extra;
 const total=[0,0,0];for(const n of area)if(seen.has(n)){const t=map[n],y=engine.run('tile-yield',[t.terrain,t.resource,'',0]);for(let j=0;j<3;j++)total[j]+=y[j]}
 return engine.run('settlement-value',[...total,0])+extra
}
function spendingAllowed(s,u,cost,settings,legacyReserve=0){
 const budget=budgetFor(settings);if(!budget||s.factionName)return s.gold>=cost+legacyReserve;
 const h=homeCity(s,u);return !!h&&spendPermission(s,h.id,cost,budget)
}
export function unitOrder(engine,s,map,u,focus,rank=null,settings=DEFAULT_AUTO){const geo=G.geometryOf(s);
 if(!u.mp||G.resting(u))return null;const reachable=knownReachable(engine,s,map,u),own=G.owners(s),seen=G.knownTiles(s);let full=null;const plan=()=>full??=G.travelPlan(engine,s,map,u.tile,{knownOnly:true});
 if(G.isMilitary(u)){
  if(settings.trainMilitary&&G.canSpecialize(u)){const key=Object.keys(G.SPECIALTIES)[engine.runPolicy('specialty-choice',[focus,G.MILITARY[u.type].range>1,G.health(u)<65])-1];if(key)return {type:'specialize',unit:u.id,key}}
  const tactical=tacticalPlan(engine,s,map,u,reachable,own,seen,settings);
  if(tactical.handled)return tactical.order;
  if(settings.heal&&G.health(u)<65){if(own[u.tile]===0)return {type:'fortify',unit:u.id,standing:false};const retreat=nearestFirst(geo,u.tile,seen,k=>own[k]===0&&dry(map[k].terrain));const order=towardKnown(engine,s,map,u,reachable,retreat,plan);if(order)return order}
  if(settings.attack&&!tactical.retreatOnly){
   const targets=G.combatTargets(s,u).map(t=>({t,v:G.attackPreview(s,map,u,t,engine)})).filter(({v})=>v.remainingHP>0&&v.damage>=v.counter*.8).map(q=>({...q,priority:engine.runPolicy('attack-priority',[q.v.damage,q.v.counter,q.v.targetHP===0])})).sort((a,b)=>b.priority-a.priority||a.t.id-b.t.id);
   if(targets.length){const t=targets[0].t;return {type:'attack',unit:u.id,rival:t.rival,target:t.id,kind:t.kind}}
   const cityThreatBonus=t=>s.cities.some(c=>geo.distance(t.tile,c.tile)<=2)?30:0;
   const enemies=s.rivals.flatMap(r=>r.war?[...(r.units||[]),...r.cities].filter(t=>seen.has(t.tile)):[]).sort((a,b)=>(geo.distance(u.tile,a.tile)*5-cityThreatBonus(a))-(geo.distance(u.tile,b.tile)*5-cityThreatBonus(b))||a.id-b.id)
   for(const target of enemies){const positions=geo.around(target.tile,G.MILITARY[u.type].range).filter(k=>k!==target.tile&&seen.has(k)&&dry(map[k].terrain)&&!s.rivals.some(r=>r.war&&(r.units||[]).some(v=>v.tile===k))).sort((a,b)=>geo.distance(u.tile,a)-geo.distance(u.tile,b)||a-b);const order=towardKnown(engine,s,map,u,reachable,positions,plan);if(order)return order}
  }
  const upgrade=G.upgradeOffer(engine,s,u);if(settings.trainMilitary&&upgrade?.ready&&!u.variant&&spendingAllowed(s,u,upgrade.cost,settings,20))return {type:'upgrade-unit',unit:u.id};
  if(settings.patrol){
   const home=homeCity(s,u);if(home){const guard=[...seen].filter(k=>own[k]===0&&dry(map[k].terrain)&&geo.distance(k,home.tile)<=(s.vows?.now?.kind==='watch'&&!s.units.some(v=>v.id!==u.id&&G.isMilitary(v)&&v.type!=='traveler'&&v.tile===home.tile)?0:2)&&!s.units.some(v=>v.id!==u.id&&G.isMilitary(v)&&!(v.type==='traveler'&&s.vows?.now?.kind==='watch')&&v.tile===k)).sort((a,b)=>Number(b===home.tile)-Number(a===home.tile)||geo.distance(a,home.tile)-geo.distance(b,home.tile)||a-b);if(!guard.includes(u.tile)){const order=towardKnown(engine,s,map,u,reachable,guard,plan);if(order)return order}}
   return {type:'fortify',unit:u.id,standing:false}
  }
  return null
 }
 if(u.type==='builder'){
  const nearest=new Map(),cityFor=k=>{
   if(nearest.has(k))return nearest.get(k);
   let city=null,d=Infinity;for(const c of s.cities){const q=geo.distance(c.tile,k);if(q<d||q===d&&c.id<city.id){d=q;city=c}}
   const v={city,within:d<=1};nearest.set(k,v);return v
  };
  // Remote non-resource plots cannot be worked. Avoid a lifetime of busywork;
  // the player can still deliberately improve one by direct command.
  const eligible=k=>own[k]===0&&dry(map[k].terrain)&&!s.improvements[k]&&!s.units.some(v=>v.id!==u.id&&v.type==='builder'&&v.tile===k)&&(cityFor(k).within||G.SUPPLY_TYPES.includes(map[k].resource));
  const options=[...(eligible(u.tile)?[[u.tile,0]]:[]),...[...reachable].filter(([k])=>eligible(k))];
  let stock=null,supply=null;const cityYields=new Map(),pact=s.rivals.some(r=>G.activeTreaty(r)&&G.treatyKind(r)==='resources'),preview=G.improvementProspectReader(engine,s,map);
  const choices=options.flatMap(([k,cost])=>{
   const {city,within}=cityFor(k);
   if(city&&!cityYields.has(city.id)){supply??=G.supplyNetwork(engine,s,map,own);cityYields.set(city.id,G.economy(engine,s,map,city,own,s.turn+1,supply))}
   const pop=city?.pop||1,surplus=(cityYields.get(city?.id)?.food||0)-pop*2;
   const resource=map[k].resource,i=G.SUPPLY_TYPES.indexOf(resource);if(i>=0)stock??=G.resourceStocks(s,map,own)[0];
   return preview(k).map((v,j)=>{
    const category=v.kind==='farm'?'growth':v.kind==='mine'||v.kind==='timber'?'industry':'commerce';
    // Only the appropriate improvement actually connects a deposit.
    const access=i>=0&&v.connects?engine.runPolicy('builder-supply-value',[stock[i],pact]):0;
    const value=engine.runPolicy('builder-land-value',[...v.delta,pop,surplus,within]);
    return {key:String(k).padStart(3,'0')+':'+j,category,priority:engine.runPolicy('builder-priority',[v.connects,value,cost])+access,order:k===u.tile?{type:'improve',unit:u.id,...(v.kind===G.improvementFor(map[k].terrain)?{}:{kind:v.kind})}:{type:'move',unit:u.id,tile:k,knownOnly:true}}
   })
  });
  const local=rankOrders(engine,choices,focus)[0]?.order;if(local)return local;
  const distant=nearestFirst(geo,u.tile,seen,eligible,(a,b)=>Number(!!map[b].resource)-Number(!!map[a].resource));
  return towardKnown(engine,s,map,u,reachable,distant,plan)
 }
 if(u.type==='scout'){
  const sight=G.sightRadius(u,engine);
  const choices=[...reachable].map(([k,cost])=>{const fresh=geo.around(k,sight).filter(n=>!seen.has(n)).length;return {key:String(k).padStart(3,'0'),category:'expansion',priority:engine.runPolicy('scout-priority',[fresh,cost,!!map[k].site&&!s.sites.includes(k)]),fresh,order:{type:'move',unit:u.id,tile:k,knownOnly:true}}}).filter(q=>q.fresh>0)
  const local=rankOrders(engine,choices,focus)[0]?.order;if(local)return local;
  const looksOut=G.frontier(s,sight),distant=nearestFirst(geo,u.tile,seen,k=>dry(map[k].terrain)&&looksOut(k));
  return towardKnown(engine,s,map,u,reachable,distant,plan)
 }
 if(u.type==='settler'){
  const supply=settlementSupplyPlanner(engine,s,map,seen,own),siteScores=new Map(),site=k=>{if(!siteScores.has(k))siteScores.set(k,rankedSite(engine,s,map,k,seen,rank,supply(k),focus));return siteScores.get(k)};
  const here=legalSettle(s,map,u.tile,own)?site(u.tile):null;
  const choices=[...reachable].filter(([k])=>legalSettle(s,map,k,own)).map(([k,cost])=>({key:String(k).padStart(3,'0'),category:'expansion',priority:site(k)-cost,order:{type:'move',unit:u.id,tile:k,knownOnly:true}}))
  const local=rankOrders(engine,choices,focus).find(c=>(here===null||c.priority>here+5))?.order;if(local)return local;if(here!==null)return {type:'settle',unit:u.id};
  const distant=nearestFirst(geo,u.tile,seen,k=>legalSettle(s,map,k,own),(a,b)=>site(b)-site(a))
  return towardKnown(engine,s,map,u,reachable,distant,plan,true)

 }
 if(u.type==='envoy'){
   if(G.enemyNear(s,u))return null;
   const targets=s.rivals.flatMap((r,j)=>r.unavailable||r.war||r.defeated?[]:r.cities.filter(c=>seen.has(c.tile)).map(c=>({rival:j,tile:c.tile}))).sort((a,b)=>geo.distance(u.tile,a.tile)-geo.distance(u.tile,b.tile)||a.rival-b.rival||a.tile-b.tile)
   if(settings.allowTrade&&spendingAllowed(s,u,12,settings)){
    const offers=[...new Set(targets.filter(t=>!s.rivals[t.rival].treaty&&geo.distance(u.tile,t.tile)<=2).map(t=>t.rival))].map(rival=>({rival,...G.bestTreaty(engine,s,map,rival,focus,own)})).filter(q=>q.kind).sort((a,b)=>b.score-a.score||a.rival-b.rival);
    if(offers.length)return {type:'trade',unit:u.id,rival:offers[0].rival,kind:offers[0].kind}
   }
   const visits=[...new Set(targets.filter(t=>geo.distance(u.tile,t.tile)<=2).map(t=>t.rival))].map(rival=>({rival,offer:G.bestEnvoyExchange(engine,s,u,rival,focus)})).filter(x=>x.offer?.value>0).sort((a,b)=>b.offer.value-a.offer.value||a.rival-b.rival);
   if(visits.length)return {type:'envoy-visit',unit:u.id,rival:visits[0].rival,kind:visits[0].offer.kind};
   for(const target of targets){
     const r=s.rivals[target.rival];if(G.envoyVisited(s,r)&&(r.treaty||!settings.allowTrade)||geo.distance(u.tile,target.tile)<=2)continue;
     const candidates=geo.around(target.tile,2).filter(k=>seen.has(k)&&dry(map[k].terrain)).sort((a,b)=>geo.distance(u.tile,a)-geo.distance(u.tile,b)||a-b);
     const step=towardKnown(engine,s,map,u,reachable,candidates,plan);if(step)return step
   }
   const sight=G.sightRadius(u,engine),front=G.frontier(s,sight);
   const survey=[...reachable].map(([k,cost])=>({k,cost,fresh:geo.around(k,sight).filter(n=>!seen.has(n)).length})).filter(q=>q.fresh).sort((a,b)=>b.fresh-a.fresh||a.cost-b.cost||a.k-b.k)[0];
   if(survey)return {type:'move',unit:u.id,tile:survey.k,knownOnly:true};
   return towardKnown(engine,s,map,u,reachable,nearestFirst(geo,u.tile,seen,k=>dry(map[k].terrain)&&front(k)),plan)
 }

 return null
}
// Forecast exactly the real city economy for a bounded horizon. Comparing
// against an idle baseline captures compounding yield, growth and wonder effects.
// This is deliberately not a prediction of enemy moves or future map discoveries.
export const HORIZONS=[0,4,8,12]
const horizonOf=settings=>HORIZONS.includes(settings.horizon)?settings.horizon:8
function valueDevelopment(engine,s,map,focus,weights,unitValues,cache){
 const {own,supply,network}=G.forecastLinks(engine,s,map,cache);let food=0,prod=0,science=G.gateScience(s,engine),gold=0;
 for(const c of s.cities){const e=G.economy(engine,s,map,c,own,s.turn+1,supply,network);food+=e.food;prod+=e.prod;science+=e.science;gold+=e.gold}
 const pop=s.cities.reduce((n,c)=>n+c.pop,0),stock=s.cities.reduce((n,c)=>n+c.production,0);
 const wonders=s.cities.flatMap(c=>c.buildings).filter(p=>G.PROJECTS[p]?.type==='megaproject').length;
 const units=s.units.reduce((v,u)=>{if(!unitValues.has(u.type))unitValues.set(u.type,G.ARMS[u.type]?engine.runPolicy('military-stock-value',[focus,G.ARMS[u.type].attack,G.ARMS[u.type].defense,G.ARMS[u.type].range]):engine.runPolicy('unit-strategic-value',[focus,u.type]));return v+unitValues.get(u.type)},0);
 return engine.runPolicy('development-value',[pop,food,prod,science,gold,s.gold,s.science,stock,s.techs.length,wonders,units,weights[1],weights[2],weights[3],weights[5],weights[6]])
}
function researchProspect(engine,s,tech,weights){
 const unlocks=Object.values(G.PROJECTS).filter(p=>p.req===tech),counts=k=>unlocks.filter(p=>p.type===k).length;
 return engine.runPolicy('research-prospect',[tech,counts('megaproject'),counts('building'),counts('unit'),G.TECHS.filter(t=>t.req===tech).length,s.cities.length,s.units.filter(u=>u.type==='scout').length,weights[1],weights[2],weights[5],weights[6]])
}
// The forecast keeps territory static; a settler must nevertheless have
// somewhere legal to go. Rank only discovered, reachable sites and never
// assume that a city has already been founded or that territory is safe.
export function settlementOpportunity(engine,s,map,city,focus='balanced'){const geo=G.geometryOf(s);
 if(!city)return null;
 const known=G.knownTiles(s),own=G.owners(s),war=s.rivals.some(r=>r.war),supply=settlementSupplyPlanner(engine,s,map,known,own);
 const route=G.travelPlan(engine,s,map,city.tile,{knownOnly:true,maxCost:12});
 const hostile=s.rivals.flatMap(r=>r.war?(r.units||[]).filter(u=>G.isMilitary(u)&&known.has(u.tile)):[]);
 let best=null;
 for(const [tile,cost] of route.dist){
  if(!legalSettle(s,map,tile,own)||hostile.some(u=>geo.distance(u.tile,tile)<=2))continue;
  const prospect=supply(tile),quality=rankedSite(engine,s,map,tile,known,null,prospect,focus),value=engine.runPolicy('expansion-opportunity',[s.cities.length,quality,cost,war]);
  if(!best||value>best.value||value===best.value&&tile<best.tile)best={tile,cost,quality,value,resources:prospect.resources};
 }
 return best
}
// A diplomat needs a reachable, contacted partner. Forecasts keep territory
// fixed, so value the real agreement it can negotiate after its journey.
export function diplomaticOpportunity(engine,s,map,city,focus='balanced'){const geo=G.geometryOf(s);
 if(!city)return null;
 const seen=G.knownTiles(s),known=s.rivals.flatMap((r,j)=>activeDiplomatTarget(r)?r.cities.filter(c=>seen.has(c.tile)).map(c=>({rival:j,tile:c.tile})):[]);
 if(!known.length)return null;
 const own=G.owners(s),route=G.travelPlan(engine,s,map,city.tile,{knownOnly:true,maxCost:20}),offers=new Map();let best=null;
 for(const target of known){
  const positions=geo.around(target.tile,2).filter(k=>seen.has(k)&&dry(map[k].terrain)&&route.dist.has(k));
  if(!positions.length)continue;
  const cost=Math.min(...positions.map(k=>route.dist.get(k)));
  if(!offers.has(target.rival))offers.set(target.rival,G.bestTreaty(engine,s,map,target.rival,focus,own));
  const offer=offers.get(target.rival);if(!offer)continue;
  const value=engine.runPolicy('diplomatic-opportunity',[offer.score,cost,s.gold,s.cities.length]);
  if(!best||value>best.value||value===best.value&&cost<best.cost)best={rival:target.rival,kind:offer.kind,total:offer.total,cost,value}
 }
 return best
}
const activeDiplomatTarget=r=>!r.treaty&&!r.war&&!r.defeated&&!r.unavailable;
// `cache` remembers what each city yields. Share one only while nothing but research,
// projects and work priorities change between choices.
export function chooseDevelopment(engine,s,map,choices,settings,cache=new Map()){
 const focus=settings.focus||'balanced',horizon=horizonOf(settings);
 const eligible=choices.flatMap(c=>{
  if(c.order.type==='research'){const t=G.TECHS.find(t=>t.id===c.order.tech),quote=G.researchQuote(engine,s,t);return quote.saving?[{...c,priority:c.priority+engine.runPolicy('research-insight-priority',quote.saving),insight:quote.saving}]:[c]}
  if(c.order.type!=='project')return [c];
  const city=s.cities.find(q=>q.id===c.order.city),key=c.order.project;
  if(key==='settler'){const site=settlementOpportunity(engine,s,map,city,focus);return site?[{...c,priority:c.priority+site.value,site}]:[]}
  if(key==='envoy'){const known=G.knownTiles(s),courts=s.rivals.filter(r=>activeDiplomatTarget(r)&&r.cities.some(c=>known.has(c.tile))).length,staff=s.units.filter(u=>u.type==='envoy').length+s.cities.filter(q=>q.id!==city?.id&&q.project==='envoy').length;if(staff>=Math.max(1,Math.ceil(courts/4)))return [];const trade=diplomaticOpportunity(engine,s,map,city,focus);return trade&&settings.allowTrade?[{...c,priority:c.priority+trade.value,trade}]:[]}
  if(G.PROJECTS[key]?.worldWonder){
   const rivals=G.observedWonderContenders(s,key);
   if(city&&rivals.length){const rivalStock=Math.max(...rivals.map(q=>q.production)),race=engine.runPolicy('wonder-race-value',[city.production,rivalStock,G.projectCost(engine,s,key)]);
    return [{...c,priority:c.priority+race,race}]}
  }
  return [c]
 });
 const ranked=rankOrders(engine,eligible,focus);
 if(!horizon||ranked.length===0)return {choice:ranked[0]||null,alternatives:ranked.map(c=>({...c,estimate:null,turns:null})),horizon}
 // Only forecast top four heuristically plausible candidates. New research is
 // further evaluated against one unlocked successor, without committing either.
 const weights=engine.runPolicy('strategy-weights',focus),unitValues=new Map(),base=G.forecastDevelopment(engine,s,map,[],horizon,cache).state,baseValue=valueDevelopment(engine,base,map,focus,weights,unitValues,cache);
 const alternatives=ranked.slice(0,4).map(c=>{
  const a=c.order,deadlineKey=a.type==='project'?a.city+':'+a.project:a.tech;
  let model=G.forecastDevelopment(engine,s,map,[a],horizon,cache);
  let delta=valueDevelopment(engine,model.state,map,focus,weights,unitValues,cache)-baseValue;
  const turns=model.deadlines[deadlineKey]??null;
  if(a.type==='research'){
    const future=G.TECHS.filter(t=>t.req===a.tech&&!s.techs.includes(t.id));
    if(turns!==null){
      delta+=researchProspect(engine,s,a.tech,weights);
      for(const t of future){
        let second=G.forecastDevelopment(engine,s,map,[a,{type:'research',tech:t.id}],horizon,cache);
        if(second.deadlines[t.id]!==undefined)delta=Math.max(delta,valueDevelopment(engine,second.state,map,focus,weights,unitValues,cache)-baseValue+researchProspect(engine,s,a.tech,weights)+researchProspect(engine,s,t.id,weights)*.6);
      }
    }
  }
  if(c.race!==undefined)delta+=c.race;
  if(c.site&&turns!==null){const arrival=turns+Math.ceil(c.site.cost/G.movement({type:'settler'}))+1;delta+=c.site.value*(arrival<=horizon?1:0.55)}
  if(c.trade&&turns!==null){const arrival=turns+Math.ceil(c.trade.cost/G.movement({type:'envoy'}))+1;delta+=c.trade.value*(arrival<=horizon?1:0.55)}
  if(a.type==='project'&&a.project==='celestial'&&s.cities.length>=3&&turns!==null)delta+=1000;
  // Reward useful completed investments; preserve basic strategic preference
  // even when completion lies beyond the projection window.
  const estimate=engine.runPolicy('forecast-estimate',[engine.runPolicy('strategy-priority',[focus,c.category,c.priority]),delta,horizon,turns??0,turns!==null])
  return {...c,estimate,turns}
 }).sort((a,b)=>b.estimate-a.estimate||String(a.key).localeCompare(String(b.key)));
 return {choice:alternatives[0]||null,alternatives,horizon}
}
export function developmentAgenda(engine,s,map,settings=DEFAULT_AUTO){
 const research=s.research?null:chooseDevelopment(engine,s,map,researchChoices(engine,G.TECHS.filter(t=>G.availableTech(s,t))),settings);
 const cities=s.cities.filter(c=>!c.project||!G.availableProject(s,c,c.project,map)).map(c=>({city:c,plan:chooseDevelopment(engine,s,map,productionChoices(engine,s,c,Object.entries(G.PROJECTS).filter(([k])=>G.availableProject(s,c,k,map)),settings),settings)}));
 return {research,cities,horizon:horizonOf(settings)}
}
// Delegate specialist districts only with city production authority. A manually
// chosen land priority always wins. No speculative order while locked.
export function districtOrder(engine,s,map,c,settings){
 if(!settings.production||c.pop<3||c.workPolicy&&!c.workPolicyAuto)return null;
 const preferred=({growth:'growth',expansion:'growth',industry:'industry',military:'industry',wonders:'industry',commerce:'commerce',science:'science'})[settings.focus];
 const ready=key=>!!G.cityDistrict({...c,workPolicy:key});
 let key=preferred&&ready(preferred)?preferred:null;
 if(!key){
  const current=c.workPolicy||'balanced',eligible=Object.keys(G.WORK_POLICIES).filter(k=>k==='balanced'||ready(k));
  if(eligible.length===1)return null;
  const own=G.owners(s),supply=G.supplyNetwork(engine,s,map,own),network=G.domesticNetwork(s,map,own);
  const choices=eligible.map(k=>{
   const e=G.economy(engine,s,map,{...c,workPolicy:k},own,s.turn+1,supply,network);
   return {key:k,value:engine.runPolicy('district-choice-value',[e.food,e.prod,e.gold,e.science,c.pop,k===current])}
  });
  key=choices.sort((a,b)=>b.value-a.value||a.key.localeCompare(b.key))[0].key;
 }
 return key!== (c.workPolicy||'balanced')?{type:'work-policy',city:c.id,key,automatic:true}:null;
}
export function planAutomation(engine,initial,map,settings=DEFAULT_AUTO,waiting=new Set(),overrides={},limit=48,rank=null){
 let state=initial;const steps=[],idle=[],motions=[],battles=[],counts={research:0,project:0,move:0,improve:0,settle:0,trade:0,attack:0,fortify:0}
 const attempt=order=>{if(!order||steps.length>=limit)return false;
  if(!state.factionName&&['trade','upgrade-unit'].includes(order.type)){
   const u=state.units.find(q=>q.id===order.unit),home=state.directDiplomacy&&order.type==='trade'?state.cities[0]:u&&homeCity(state,u),budget=budgetFor(citySettings(settings,home));
   if(budget){const cost=order.type==='trade'?12:G.upgradeOffer(engine,state,u)?.cost,permit=home&&purchaseMandate(state,home.id,cost,budget);if(!permit)return false;order={...order,autoBudget:permit}}
  }
  const out=G.transition(engine,state,map,order);if(out.error||out.state===state)return false;state=out.state;steps.push(order);if(out.motion)motions.push(out.motion);if(out.battle)battles.push(out.battle);counts[order.type]=(counts[order.type]||0)+1;return true}
 if(state.victory)return {state,steps,counts,idle,motions,battles}
 if(state.directDiplomacy&&settings.allowTrade){
  const offers=state.rivals.flatMap((r,j)=>G.directTreatyReady(state,j)?[{rival:j,...G.bestTreaty(engine,state,map,j,settings.focus)}]:[]).filter(o=>o.kind).sort((a,b)=>b.score-a.score||a.rival-b.rival);
  if(offers.length&&state.gold>=12)attempt({type:'trade',rival:offers[0].rival,kind:offers[0].kind});
  const exchanges=state.rivals.flatMap((r,j)=>G.courtOptions(engine,state,j).map(o=>({rival:j,...o,value:engine.runPolicy('envoy-mission-value',[o.gold,o.science,o.fresh,settings.focus])}))).sort((a,b)=>b.value-a.value||a.rival-b.rival||a.kind.localeCompare(b.kind));
  if(exchanges.length&&exchanges[0].value>0)attempt({type:'court-exchange',rival:exchanges[0].rival,kind:exchanges[0].kind});
 }
 if(settings.allowTrade&&(settings.envoys||state.directDiplomacy))attempt(G.cityStateOrder(state,settings.focus));
 if(settings.allowTrade&&(settings.envoys||state.directDiplomacy)&&!state.factionName)attempt(G.cityStateFavourOrder(engine,state,map));
 const cache=new Map();
 if(settings.research&&!state.research)attempt(chooseDevelopment(engine,state,map,researchChoices(engine,G.TECHS.filter(t=>G.availableTech(state,t))),settings,cache).choice?.order)
 for(const original of [...state.cities]){if(steps.length>=limit)break;const local=citySettings(settings,original);if(!local.production)continue;attempt(districtOrder(engine,state,map,original,local));const c=state.cities.find(q=>q.id===original.id);if(c.project&&G.availableProject(state,c,c.project,map))continue;attempt(chooseDevelopment(engine,state,map,productionChoices(engine,state,c,Object.entries(G.PROJECTS).filter(([k])=>G.availableProject(state,c,k,map)),local),local,cache).choice?.order)}
 for(const original of [...state.units]){
   if(steps.length>=limit)break;
   if(waiting.has(original.id)||!automationEnabled(settings,original,overrides,state))continue
   for(let i=0;i<4&&steps.length<limit;i++){const u=state.units.find(v=>v.id===original.id);if(!u||u.mp<1)break;if(!attempt(unitOrder(engine,state,map,u,citySettings(settings,homeCity(state,u)).focus,rank,citySettings(settings,homeCity(state,u))))){if(settings.idleWait)idle.push(u.id);break}}
 }
 return {state,steps,counts,idle,motions,battles}
}

// Preview follows the identical legal transition path but stops after the
// first real order. If none exists, idle IDs let the turn UI stay quiet.
export function automationReadiness(engine,s,map,settings=DEFAULT_AUTO,waiting=new Set(),overrides={}){
 if(!s||s.landing||s.victory)return {canRun:false,idle:[],first:null};
 const plan=planAutomation(engine,s,map,{...settings,idleWait:true},waiting,overrides,1);
 return {canRun:plan.steps.length>0,idle:plan.idle,first:plan.steps[0]||null}
}

export function cityAdvisor(engine,s,map,city,settings=DEFAULT_AUTO,waiting=new Set()){
 const focus=settings.cityGovernors?.[city.id]?.focus||settings.focus||'balanced';
 const local={...settings,focus,production:true,train:true,scouts:true,builders:true,settlers:true,envoys:true,military:true,attack:true,patrol:true,heal:true,trainMilitary:true,allowTrade:true,research:false};
 const cityGovernors=Object.fromEntries(s.cities.map(c=>[c.id,{mode:c.id===city.id?'governor':'manual',focus,spendCap:settings.cityGovernors?.[c.id]?.spendCap??null}]));
 const order=districtOrder(engine,s,map,city,local),projectState=order?G.transition(engine,s,map,order).state:s,projectCity=projectState.cities.find(c=>c.id===city.id);
 const development=projectCity.project&&G.availableProject(projectState,projectCity,projectCity.project,map)?null:chooseDevelopment(engine,projectState,map,productionChoices(engine,projectState,projectCity,Object.entries(G.PROJECTS).filter(([k])=>G.availableProject(projectState,projectCity,k,map)),local),local);
 const plan=planAutomation(engine,s,map,{...local,cityGovernors},waiting,{},48);
 return {development,steps:plan.steps,state:plan.state,units:s.units.filter(u=>homeCity(s,u)?.id===city.id),focus}
}
