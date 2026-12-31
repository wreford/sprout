import {frontierLiving} from './frontier-encounters.js';
import {riverChannel} from './rivers.js';
import {ordinaryBuilding} from './ordinary-building.js';
// Pure site planning for the opt-in urbanSites:1 rules. No reducer, governor,
// save migration, visual or historical campaign behaviour is wired here yet.
// The existing buildings array stays authoritative; buildingSites records
// physical locations. Pending orders reserve real sites without taking capacity
// from a completed building, and a marked old grant is never silently removed.
export const URBAN_SITE_RULE=1;
export const urbanSitesEnabled=s=>s?.urbanSites===URBAN_SITE_RULE;
export const URBAN_CORE_SLOTS=4,URBAN_DISTRICT_SLOTS=3,URBAN_OUTER_POP=6;
export function sitePolicy(project){
 if(project?.mountainPass)return {kind:'pass',span:1,coastal:false};
 if(project?.type==='megaproject')return {kind:'wonder',span:URBAN_DISTRICT_SLOTS,coastal:!!project.coastal};
 if(project?.type==='building')return {kind:'building',span:1,coastal:!!project.coastal};
 return null;
}
const builtPolicy=(projects,key)=>sitePolicy(projects[key])||{kind:'legacy',span:1,coastal:false};
const keyOf=(f,c)=>f+':'+c.id;
const dry=t=>t&&!['water','mountain'].includes(t.terrain)&&!riverChannel(t);
const readQueue=c=>Array.isArray(c.queue)?c.queue:[];
const readSites=c=>Array.isArray(c.buildingSites)?c.buildingSites:[];
const readReservations=c=>Array.isArray(c.siteReservations)?c.siteReservations:[];
const cmp=(a,b)=>a.city.tile-b.city.tile||a.faction-b.faction||a.city.id-b.city.id;
const sameRecord=(a,b)=>a.key===b.key&&a.tile===b.tile&&a.slot===b.slot&&a.span===b.span&&a.kind===b.kind&&!!a.protected===!!b.protected;
const overlapIds=(site)=>Array.from({length:site.span},(_,n)=>site.slot+n);
function context(s,map,geo,owner,projects,{neutralCities=s.cityStates||[],passOffer=null,knownFor=null}={}){
 const maxSlot=URBAN_CORE_SLOTS+3*Object.keys(projects).length;
 const all=[s,...(s.rivals||[])].flatMap((g,faction)=>{const known=knownFor?knownFor(g):new Set(g.explored||[]);return (g.cities||[]).map(city=>({city,faction,id:keyOf(faction,city),known}))}).sort(cmp),centers=new Set([...all.map(q=>q.city.tile),...neutralCities.map(c=>c.tile)]),districts=new Map(),byId=new Map(),frontier=new Set(frontierLiving(s).map(q=>q.tile));
 // A physical tile is occupied by one city's district, not arbitrary shared
 // spots between cities. Four slots at the city centre, three per outer tile.
 const outer=(q,tile,existing=false)=>{const t=map[tile],d=geo.distance(q.city.tile,tile);return dry(t)&&d>0&&d<=(existing||q.city.pop>=URBAN_OUTER_POP?2:1)&&owner[tile]===q.faction&&!centers.has(tile)&&!frontier.has(tile)&&!t.resource&&!t.site&&!t.ruin&&!s.improvements?.[tile]&&(existing||q.known.has(tile))};
 const coast=tile=>geo.adjacent(tile).some(k=>map[k]?.terrain==='water');
 const passOwned=(q,tile)=>owner[tile]===q.faction&&geo.adjacent(tile).some(k=>k!==q.city.tile&&owner[k]===q.faction&&dry(map[k]));
 const passLegal=(q,tile,existing=false)=>Number.isInteger(tile)&&map[tile]?.terrain==='mountain'&&geo.distance(q.city.tile,tile)===1&&(!centers.has(tile))&&(existing||owner[tile]===q.faction&&q.known.has(tile)&&geo.adjacent(tile).some(k=>k!==q.city.tile&&owner[k]===q.faction&&q.known.has(k)&&dry(map[k])));
 const tileLimit=(q,tile)=>tile===q.city.tile?URBAN_CORE_SLOTS:URBAN_DISTRICT_SLOTS;
 const record=(q,key,tile,slot,policy,protect=false)=>({key,tile,slot,span:policy.span,kind:policy.kind,...(protect?{protected:true}:{})});
 function fits(q,site){const d=districts.get(site.tile);return !d||d.city===q.id&&overlapIds(site).every(n=>!d.used.has(n))}
 function occupy(q,site){let d=districts.get(site.tile);if(!d){d={city:q.id,used:new Set()};districts.set(site.tile,d)}for(const n of overlapIds(site))d.used.add(n)}
 function validSite(q,key,site){
  const p=builtPolicy(projects,key);if(!site||site.key!==key||site.kind!==p.kind||site.span!==p.span||!Number.isSafeInteger(site.slot)||site.slot<0||site.slot>maxSlot+3*readSites(q.city).length||!Number.isSafeInteger(site.tile)||!map[site.tile])return false;
  if(site.protected)return p.kind==='pass'?site.slot===0&&site.tile===q.city.passTile&&passLegal(q,site.tile,true)||site.tile===q.city.tile&&site.slot>=URBAN_CORE_SLOTS:site.tile===q.city.tile&&site.slot>=URBAN_CORE_SLOTS;
  if(p.kind==='legacy')return false;
  if(p.kind==='pass')return site.slot===0&&site.tile===q.city.passTile&&passLegal(q,site.tile,true)&&passOwned(q,site.tile);
  if(site.tile===q.city.tile){if(p.kind==='wonder')return false}else if(!outer(q,site.tile,true))return false;
  return (!p.coastal||coast(site.tile))&&site.slot+p.span<=tileLimit(q,site.tile)&&(p.kind!=='wonder'||site.slot===0);
 }
 function validPending(q,key,site){
  const p=sitePolicy(projects[key]);if(!p||!site||site.protected||site.key!==key||site.kind!==p.kind||site.span!==p.span||!Number.isSafeInteger(site.slot)||site.slot<0||!Number.isSafeInteger(site.tile)||!map[site.tile])return false;
  if(p.kind==='pass'){const offer=passOffer?.(q.city,q.faction);return site.slot===0&&(offer?.tile??offer)===site.tile&&passLegal(q,site.tile)}
  if(site.tile===q.city.tile){if(p.kind==='wonder')return false}else if(!q.known.has(site.tile)||!outer(q,site.tile,true))return false;
  return (!p.coastal||coast(site.tile))&&site.slot+p.span<=tileLimit(q,site.tile)&&(p.kind!=='wonder'||site.slot===0);
 }
 // Map, ownership, charting and city population are fixed for this synchronous
 // plan. Only district occupancy changes while allocating/releasing slots.
 const candidateCache=new Map();
 const getCandidateTiles=q=>{
  let candidates=candidateCache.get(q.id);
  if(!candidates){
   candidates=geo.around(q.city.tile,2).filter(k=>q.known.has(k)&&outer(q,k,true)).map(k=>({tile:k,distance:geo.distance(q.city.tile,k)})).sort((a,b)=>a.distance-b.distance||a.tile-b.tile);
   candidateCache.set(q.id,candidates);
  }
  return candidates.filter(c=>c.distance<2||q.city.pop>=URBAN_OUTER_POP||districts.get(c.tile)?.city===q.id).map(c=>c.tile);
 };
 function open(q,key){
  const p=sitePolicy(projects[key]);if(!p)return null;
  if(p.kind==='pass'){
   // The actual network-aware pass offer is an explicit input. Never pick a
   // mountain that the existing construction rule did not offer to the city.
   const offer=passOffer?.(q.city,q.faction),tile=offer?.tile??offer;
   if(!passLegal(q,tile)||districts.has(tile))return null;
   return record(q,key,tile,0,p);
  }
  let tiles=getCandidateTiles(q);
  if(p.kind==='wonder')tiles=tiles.filter(k=>!districts.has(k));
  else {
   // Grow a visible city across the first ring before packing more structures
   // into one parcel. Prefer poor ground for equally near new districts; never
   // relocate the site of an already completed or committed building.
   const ground={desert:0,tundra:1,hill:2,forest:3,grass:4};
   tiles=[q.city.tile,...tiles.sort((a,b)=>geo.distance(q.city.tile,a)-geo.distance(q.city.tile,b)||Number(districts.has(a))-Number(districts.has(b))||(ground[map[a].terrain]??5)-(ground[map[b].terrain]??5)||a-b)];
  }
  for(const tile of tiles){if(p.coastal&&!coast(tile))continue;
   for(let slot=0;slot+p.span<=tileLimit(q,tile);slot++){
    if(p.kind==='wonder'&&slot!==0)break;
    const site=record(q,key,tile,slot,p);if(fits(q,site))return site;
   }
  }
  return null;
 }
 function protectedSite(q,key){
  const p=builtPolicy(projects,key);
  // An existing pass remains physically on its actual peak if that peak is
  // no longer owned; it does not become a fictitious workshop in the centre.
  if(p.kind==='pass'&&passLegal(q,q.city.passTile,true)&&!districts.has(q.city.passTile))return record(q,key,q.city.passTile,0,p,true);
  let slot=URBAN_CORE_SLOTS;while(!fits(q,record(q,key,q.city.tile,slot,p,true)))slot++;
  return record(q,key,q.city.tile,slot,p,true);
 }
 for(const q of all)byId.set(q.id,{city:q.city.id,faction:q.faction,tile:q.city.tile,built:[],reserved:[],blocked:[]});
 return {all,districts,byId,outer,coast,validSite,validPending,fits,occupy,open,protectedSite,tileLimit,record,getCandidateTiles};
}
function buildPlan(s,map,geo,owner,projects,options={}){
 const x=context(s,map,geo,owner,projects,options),keys=q=>[...new Set((q.city.buildings||[]).filter(k=>typeof k==='string'&&k.length))],missing=[];
 // First retain every valid saved built location before allocating anything
 // new. Existing sites take priority over active or queued work in all cities.
 for(const q of x.all){const view=x.byId.get(q.id),prior=readSites(q.city);
  for(const key of keys(q)){const candidate=prior.find(r=>r?.key===key);if(candidate&&(!candidate.protected||!options.repairProtected)&&x.validSite(q,key,candidate)&&x.fits(q,candidate)){
    const site=x.record(q,key,candidate.tile,candidate.slot,builtPolicy(projects,key),!!candidate.protected);x.occupy(q,site);view.built.push(site);
   }else missing.push({q,key});
  }
 }
 for(const {q,key} of missing){const p=builtPolicy(projects,key),view=x.byId.get(q.id);let site;
  // A real historical mountain pass cannot be moved by a renderer or a new
  // project preview. Its existing fixed location is authoritative.
  if(p.kind==='pass'&&Number.isInteger(q.city.passTile)){const r=x.record(q,key,q.city.passTile,0,p);if(x.validSite(q,key,r)&&x.fits(q,r))site=r;}
  if(!site&&p.kind!=='pass')site=x.open(q,key);
  site??=x.protectedSite(q,key);x.occupy(q,site);view.built.push(site);
 }
 // Preserve authoritative building order, even if some records were repaired.
 for(const q of x.all){const view=x.byId.get(q.id),order=keys(q);view.built.sort((a,b)=>order.indexOf(a.key)-order.indexOf(b.key));view.protected=view.built.filter(r=>r.protected).length;view.overCapacity=view.built.filter(r=>r.protected&&r.tile===q.city.tile&&r.slot>=URBAN_CORE_SLOTS).length;}
 const pending=[];
 for(const q of x.all)if(q.city.project)pending.push({q,key:q.city.project,status:'active'});
 for(const q of x.all)for(const key of readQueue(q.city))pending.push({q,key,status:'queued'});
 const missingOrders=[];
 // Persisted legal reservations are retained before any new orders claim a
 // site. This makes Change Now quotes and queued work exact across reloads.
 for(const {q,key,status} of pending){const view=x.byId.get(q.id),policy=sitePolicy(projects[key]);if(!policy||view.built.some(r=>r.key===key)||view.reserved.some(r=>r.key===key)||missingOrders.some(r=>r.q===q&&r.key===key))continue;
  const saved=readReservations(q.city).find(r=>r.key===key);
  if(!view.overCapacity&&saved&&x.validPending(q,key,saved)&&x.fits(q,saved)){const site=x.record(q,key,saved.tile,saved.slot,policy);x.occupy(q,site);view.reserved.push({...site,status})}
  else missingOrders.push({q,key,status});
 }
 for(const {q,key,status} of missingOrders){const view=x.byId.get(q.id),policy=sitePolicy(projects[key]);const site=!view.overCapacity&&x.open(q,key);if(!site){view.blocked.push({key,status,reason:view.overCapacity?'Existing buildings over capacity':policy.kind==='wonder'?'Needs an empty owned district':policy.kind==='pass'?'Needs an available charted pass':'No available city building site'});continue;}x.occupy(q,site);view.reserved.push({...site,status});}
 for(const q of x.all){const v=x.byId.get(q.id),order=[q.city.project,...readQueue(q.city)];v.reserved.sort((a,b)=>order.indexOf(a.key)-order.indexOf(b.key));}
 if(!options.recordsOnly)for(const q of x.all){const view=x.byId.get(q.id),possible=x.getCandidateTiles(q).filter(k=>!x.districts.has(k)||x.districts.get(k).city===q.id);view.capacity=URBAN_CORE_SLOTS+possible.length*URBAN_DISTRICT_SLOTS;view.occupied=view.built.concat(view.reserved).filter(r=>!r.protected&&r.kind!=='pass').reduce((n,r)=>n+r.span,0);view.physicalFree=Math.max(0,view.capacity-view.occupied);view.free=view.overCapacity?0:view.physicalFree;view.changed=readSites(q.city).length!==view.built.length||view.built.some(r=>!readSites(q.city).some(a=>sameRecord(a,r)));}
 return x;
}
export function planUrbanSites(s,map,geo,owner,projects,options={}){
 if(!urbanSitesEnabled(s))return {enabled:false,cities:new Map()};
 const plan=buildPlan(s,map,geo,owner,projects,options);return {enabled:true,cities:plan.byId};
}
// Prepared against one immutable snapshot. A local mutable transaction should
// prepare again when actual construction, borders or reservations change.
export function prepareUrbanSitePlan(s,map,geo,owner,projects,options={}){
 return urbanSitesEnabled(s)?buildPlan(s,map,geo,owner,projects,options):null;
}
export function urbanPlanView(prepared){return prepared?{enabled:true,cities:prepared.byId}:{enabled:false,cities:new Map()}}
// Site-only decision. Full existing technology/nation/era/treasury legality is
// still mandatory. Release only the orders explicitly displaced by Change Now;
// never re-plan strangers' reservations or let a new job steal their sites.
export function urbanSiteOffer(s,map,geo,owner,projects,cityId,key,{mode='now',prepared=null,...options}={}){
 if(!urbanSitesEnabled(s)||!sitePolicy(projects[key]))return {required:false,ready:true,site:null,reason:null};
 const city=s.cities.find(c=>c.id===cityId),id=city&&keyOf(0,city);if(!city)return {required:true,ready:false,site:null,reason:'Choose an owned city'};
 const before=prepared||buildPlan(s,map,geo,owner,projects,options),view=before.byId.get(id),reject=reason=>({required:true,ready:false,site:null,reason}),ready=site=>({required:true,ready:true,site,reason:null});
 if(view.built.some(r=>r.key===key))return reject('Already built');
 const q=before.all.find(q=>q.id===id),own=view.reserved.find(r=>r.key===key),blocked=view.blocked.find(r=>r.key===key),policy=sitePolicy(projects[key]);
 if(mode==='current')return own?ready(own):reject(blocked?.reason||'No available city building site');
 if(mode==='bulk'&&!ordinaryBuilding(projects[key]))return reject('Not an ordinary local building');
 if(mode==='bulk'&&own)return ready(own);
 if(view.overCapacity)return reject('Existing buildings over capacity');
 const group=projects[key].group,other=k=>k!==key&&group&&projects[k]?.group===group;
 if(mode==='queue'&&(city.project===key||readQueue(city).includes(key)))return reject('Already planned');
 if(mode==='queue'&&(other(city.project)||readQueue(city).some(other)))return reject('Conflicts with existing construction');
 if(mode==='queue'&&readQueue(city).length>=5)return reject('Queue full');
 if(!['now','queue','bulk'].includes(mode))return reject('Choose a construction order');
 if(mode==='now'&&own)return ready(own);
 const released=mode==='now'?view.reserved.filter(r=>r.status==='active'||other(r.key)):[],saved=new Map();
 // The prepared object is private and synchronous; restore every temporarily
 // removed slot even if the network-aware pass reader throws. No world mutation.
 try{for(const site of released){const d=before.districts.get(site.tile);if(!d)continue;if(!saved.has(site.tile))saved.set(site.tile,{city:d.city,used:new Set(d.used)});for(const slot of overlapIds(site))d.used.delete(slot);if(!d.used.size)before.districts.delete(site.tile);}
  const site=before.open(q,key);return site?ready(site):reject(policy.kind==='wonder'?'Needs an empty owned district':policy.kind==='pass'?'Needs an available charted pass':'No available city building site');
 }finally{for(const [tile,old] of saved)before.districts.set(tile,old)}
}

// First unique construction per city; a demolished and rebuilt work never
// grants another building deed. The callers gate this by the world marker.
export function firstBuildingDeeds(before,after){const old=new Set(before.everBuilt||before.buildings||[]);return [...new Set(after.everBuilt||after.buildings||[])].filter(k=>!old.has(k)).length}
