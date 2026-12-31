import test from 'node:test';import assert from 'node:assert/strict';
import {geometryFor} from './world-geometry.js';import * as G from './game-model.js';
import {planUrbanSites,urbanSiteOffer,sitePolicy,urbanSitesEnabled,URBAN_CORE_SLOTS,URBAN_DISTRICT_SLOTS} from './urban-sites.js';
const geo=geometryFor(15,19),home=geo.id(7,9),other=geo.id(10,9),all=Array.from({length:geo.n},(_,i)=>i),baseMap=all.map(i=>({i,terrain:'grass',resource:'',site:false})),baseOwners=all.map(()=>0),builds=Object.keys(G.PROJECTS).filter(k=>G.ordinaryBuilding(k)),inland=builds.filter(k=>!G.PROJECTS[k].coastal);
const town=(id=1,tile=home,pop=1,buildings=[])=>({id,tile,pop,buildings,project:null,queue:[]});
const fixture=(cities=[town()],more={})=>({urbanSites:1,cities,rivals:[],explored:all,improvements:{},...more});
const args=(s,opts={})=>[s,opts.map||baseMap,geo,opts.owners||baseOwners,G.PROJECTS,opts.options||{}];
const plan=(s,opts={})=>planUrbanSites(...args(s,opts));
const view=(s,id=1,opts={})=>plan(s,opts).cities.get('0:'+id);
const quote=(s,k,mode='now',opts={})=>urbanSiteOffer(...args(s,opts).slice(0,5),opts.id||1,k,{...opts.options,mode});
const siteIds=sites=>sites.flatMap(r=>Array.from({length:r.span},(_,i)=>r.tile+':'+(r.slot+i)));
const frozen=s=>JSON.stringify(s);
const withSites=(s,p=plan(s))=>({...s,cities:s.cities.map(c=>({...c,buildingSites:p.cities.get('0:'+c.id).built}))});

test('all actual project types have explicit site policy, legacy snapshots stay inactive',()=>{
 assert.equal(builds.length,34);const catalogue=Object.entries(G.PROJECTS).filter(([,p])=>p.type==='building'||p.type==='megaproject');assert.equal(catalogue.length,53);
 for(const [k,p] of Object.entries(G.PROJECTS)){const rule=sitePolicy(p);if(p.type==='building')assert.equal(rule.span,1,k);else if(p.type==='megaproject')assert.equal(rule.span,3,k);else assert.equal(rule,null,k)}
 assert.equal(sitePolicy(G.PROJECTS['mountain-pass']).kind,'pass');assert(sitePolicy(G.PROJECTS.harbor).coastal);assert.equal(URBAN_CORE_SLOTS,4);assert.equal(URBAN_DISTRICT_SLOTS,3);
 const old=fixture([town(1,home,5,['library'])],{urbanSites:undefined});assert(!urbanSitesEnabled(old));assert.deepEqual(plan(old),{enabled:false,cities:new Map()});assert.deepEqual(quote(old,'market'),{required:false,ready:true,site:null,reason:null});
});
test('four core spots, six three-slot districts, population six outer ring; actual built keys each get one site',()=>{
 let s=fixture([town()]),v=view(s);assert.equal(v.capacity,22);assert.equal(v.free,22);
 s=fixture([town(1,home,6,inland)]);v=view(s);assert.equal(v.capacity,58);assert.equal(v.built.length,inland.length);assert.deepEqual(v.built.map(r=>r.key),inland);assert.equal(v.protected,0);assert.equal(new Set(siteIds(v.built)).size,v.built.length);assert(v.built.slice(0,4).every(r=>r.tile===home));assert(v.built.some(r=>geo.distance(home,r.tile)===2));const spread=view(fixture([town(1,home,6,inland.slice(0,10))]));assert.equal(new Set(spread.built.slice(4).map(r=>r.tile)).size,6,'first six outer buildings create six distinct actual districts');assert(spread.built.slice(4).every(r=>geo.distance(home,r.tile)===1&&r.slot===0));
 const coastalMap=baseMap.map(t=>({...t}));coastalMap[geo.adjacent(home)[0]].terrain='water';const allBuilt=view(fixture([town(1,home,6,builds)]),1,{map:coastalMap});assert.equal(allBuilt.built.length,34);assert.equal(allBuilt.protected,0);for(const r of allBuilt.built.filter(r=>G.PROJECTS[r.key].coastal))assert(geo.adjacent(r.tile).some(k=>coastalMap[k].terrain==='water'));
 // Complete each wonder in a wholly reserved outer district, never fake it as
 // three distinct buildings or overlap another urban site's cells.
 s=fixture([town(1,home,6,['market','workshop','greatlibrary','pyramid','gardens'])]);v=view(s);assert(v.built.filter(r=>r.kind==='wonder').every(r=>r.slot===0&&r.span===3&&r.tile!==home));assert.equal(new Set(siteIds(v.built)).size,11);assert.equal(v.occupied,11);
});
test('blocked, resource, gated, improved, fog and foreign parcels are excluded, existing centre retained',()=>{
 const [water,peak,resource,gate,improved,foreign]=geo.adjacent(home),m=baseMap.map(t=>({...t})),owner=[...baseOwners];m[water].terrain='water';m[peak].terrain='mountain';m[resource].resource='ore';m[gate].site=true;owner[foreign]=1;
 const s=fixture([town(1,home,1,builds.slice(0,4))],{improvements:{[improved]:'farm'}}),v=view(s,1,{map:m,owners:owner});assert.equal(v.free,0);assert.equal(v.capacity,4);assert.equal(v.built.length,4);assert(!quote(s,builds[4],'now',{map:m,owners:owner}).ready);
 m[water].terrain='grass';const hidden={...s,explored:s.explored.filter(k=>k!==water)};assert.equal(view(hidden,1,{map:m,owners:owner}).capacity,4);assert.equal(view(s,1,{map:m,owners:owner}).capacity,7);
 // Actual coastal buildings use land adjacent to water; the completed harbour
 // is never a pretend landlocked building merely because another site is free.
 const coast=baseMap.map(t=>({...t})),c=geo.adjacent(home)[0];coast[c].terrain='water';assert(quote(fixture(),'harbor','now',{map:coast}).ready);assert(!quote(fixture(),'harbor').ready);
});
test('existing built records stay stable across reveal, unit orders, growth and new jobs; ownership loss protects all keys',()=>{
 const s=fixture([town(1,home,6,inland.slice(0,8))]),stored=withSites(s),original=frozen(stored),before=view(stored);assert.equal(before.changed,false);
 const extra={...stored,units:[{id:5,tile:home,mp:2}],explored:all.slice().reverse(),cities:stored.cities.map(c=>({...c,pop:9,project:'warrior'}))};assert.deepEqual(view(extra).built,before.built);assert.equal(frozen(stored),original);
 const moved=before.built.find(r=>r.tile!==home),own=[...baseOwners];own[moved.tile]=1;const after=view(stored,1,{owners:own});assert.deepEqual(after.built.map(x=>x.key),before.built.map(x=>x.key));assert(after.built.every(r=>r.tile!==moved.tile||r.protected));assert(after.built.filter(r=>r.key!==moved.key).some(r=>before.built.some(b=>b.key===r.key&&b.tile===r.tile&&b.slot===r.slot)));
 const surrounded=baseOwners.map(()=>1);surrounded[home]=0;const over=view(stored,1,{owners:surrounded});assert.equal(over.built.length,before.built.length);assert.equal(over.protected,4);assert(over.built.filter(r=>r.protected).every(r=>r.tile===home&&r.slot>=4));assert.equal(new Set(siteIds(over.built)).size,over.built.length);
 const preserved=withSites(stored,plan(stored,{owners:surrounded}));assert.equal(view(preserved).protected,4,'no automatic reshuffle just because land is visible again');assert.equal(view(preserved).free,0);assert(view(preserved).physicalFree>0);assert(!quote(preserved,inland[9]).ready);
 const repaired=view(preserved,1,{options:{repairProtected:true}});assert.equal(repaired.protected,0);assert.equal(repaired.built.length,before.built.length);
});
test('actual shared-faction district occupancy is exclusive; active and queued orders reserve exact distinct capacity',()=>{
 const a={...town(1,home,6,['market','workshop','library','granary']),project:'greatlibrary',queue:['foundry','warrior','program-culture','academy']},b={...town(2,other,6,['market','workshop','library','granary']),project:'pyramid',queue:['foundry','academy']};
 const s=fixture([a,b]),p=plan(s),v=p.cities.get('0:1'),w=p.cities.get('0:2');assert.deepEqual(v.reserved.map(r=>r.key),['greatlibrary','foundry','academy']);assert.deepEqual(w.reserved.map(r=>r.key),['pyramid','foundry','academy']);assert.equal(v.blocked.length,0);assert.equal(w.blocked.length,0);
 const x=v.built.concat(v.reserved),y=w.built.concat(w.reserved);assert(x.every(q=>!y.some(r=>r.tile===q.tile)));assert.equal(new Set(siteIds(x.concat(y))).size,siteIds(x.concat(y)).length);
 assert.deepEqual(plan(fixture([b,a])).cities,p.cities);assert.deepEqual(frozen(s),frozen(fixture([a,b])));
 // Bulk completes the already committed site as-is; otherwise requires a new
 // truly free one rather than consuming the queued Academy's reservation.
 assert(!quote(s,'pyramid','bulk').ready);assert(!quote(s,'fairtown','bulk').ready);assert.deepEqual(quote(s,'academy','bulk').site,v.reserved.find(r=>r.key==='academy'));const offer=quote(s,'storehouse','bulk');assert(offer.ready);assert(!siteIds(x.concat(y)).includes(offer.site.tile+':'+offer.site.slot));
});
test('full or reserved city cannot double book; change-now frees prior active and incompatible specialization reservation',()=>{
 const owner=all.map(()=>1);owner[home]=0;const opts={owners:owner};
 const s=fixture([{...town(1,home,1,['library','market']),project:'granary',queue:['workshop']}]);let v=view(s,1,opts);assert.equal(v.free,0);assert.deepEqual(v.reserved.map(r=>[r.key,r.slot]),[['granary',2],['workshop',3]]);assert(!quote(s,'academy','queue',opts).ready);assert(!quote(s,'academy','bulk',opts).ready);assert(quote(s,'academy','now',opts).ready);assert.equal(quote(s,'academy','now',opts).site.slot,2);
 const c=fixture([{...town(1,home,4,['library','market']),project:'granary',queue:['fairtown']}]);assert.equal(quote(c,'collegetown','queue',opts).reason,'Conflicts with existing construction');assert(quote(c,'collegetown','now',opts).ready);
 assert.equal(quote(c,'library','now',opts).reason,'Already built');assert.equal(quote(c,'program-research','now',opts).required,false);
});
test('mountain pass requires an actual offered peak; completed pass stays fixed, lost peak protected',()=>{
 const m=baseMap.map(t=>({...t})),peak=geo.adjacent(home)[0];m[peak].terrain='mountain';const s=fixture();assert(!quote(s,'mountain-pass','now',{map:m}).ready);const q=quote(s,'mountain-pass','now',{map:m,options:{passOffer:()=>({tile:peak})}});assert(q.ready);assert.equal(q.site.tile,peak);assert.equal(q.site.kind,'pass');assert(!quote(s,'mountain-pass','now',{map:m,options:{passOffer:()=>({tile:home})}}).ready);
 const built=fixture([{...town(1,home,1,['mountain-pass']),passTile:peak}]),p=view(built,1,{map:m});assert.equal(p.built[0].tile,peak);assert.equal(p.protected,0);assert.equal(p.occupied,0);
 const owners=[...baseOwners];owners[peak]=1;const lost=view(withSites(built,plan(built,{map:m})),1,{map:m,owners});assert.equal(lost.built[0].tile,peak);assert.equal(lost.protected,1);assert.equal(lost.overCapacity,0);assert(quote(withSites(built,plan(built,{map:m})), 'library','now',{map:m,owners}).ready);
});
test('unknown historical grant is protected rather than erased; no fabricated ordinary site or build option',()=>{
 const s=fixture([town(1,home,1,['unknown-grant','market'])]),v=view(s);assert.deepEqual(v.built.map(r=>r.key),['unknown-grant','market']);assert.equal(v.built[0].kind,'legacy');assert(v.built[0].protected);assert.equal(v.protected,1);assert(!quote(s,'library').ready);
});

test('perspective changes preserve physical claims and same rules for a rival city; no hidden world scans',()=>{
 const foe=geo.id(3,4),owner=baseOwners.map((_,i)=>geo.distance(foe,i)<=2?1:0),s=fixture([town(1,home,6,['market','granary'])],{rivals:[{explored:all,cities:[{...town(2,foe,6,['library','workshop']),project:'academy',queue:['pyramid']}]}]});
 const p=plan(s,{owners:owner}),rv=p.cities.get('1:2'),local={...s,cities:s.rivals[0].cities,rivals:[{cities:s.cities,explored:all}]},rotated=owner.map(f=>f<0?f:1-f),q=plan(local,{owners:rotated}).cities.get('0:2');assert.deepEqual(rv.built,q.built);assert.deepEqual(rv.reserved,q.reserved);assert.equal(rv.capacity,q.capacity);
 // Count actual map reads, not elapsed time. A huge territory cannot cause a
 // full-map pass for each city or order; visits are bounded to nearby rings.
 const big=geometryFor(106,66),tiles=Array.from({length:big.n},(_,i)=>({i,terrain:'grass',resource:'',site:false})),seen=tiles.map(t=>t.i),cities=Array.from({length:35},(_,i)=>({...town(i+1,big.id(5+(i%7)*14,5+Math.floor(i/7)*11),6,['market','granary','library']),project:'workshop',queue:['academy','foundry']}));let reads=0;const counted=new Proxy(tiles,{get(t,k){if(/^\d+$/.test(String(k)))reads++;return t[k]}}),h=fixture(cities,{explored:seen});const result=planUrbanSites(h,counted,big,seen.map(()=>0),G.PROJECTS);assert.equal(result.cities.size,35);assert([...result.cities.values()].every(v=>v.built.length===3&&v.reserved.length===3));assert(reads<30000,'bounded nearby reads: '+reads);
});

test('record-only reconciliation preserves every built site and reservation, with fewer map reads',async()=>{
 const {prepareUrbanSitePlan}=await import('./urban-sites.js');
 const g=geometryFor(106,66),tiles=Array.from({length:g.n},(_,i)=>({i,terrain:'grass',resource:'',site:false})),seen=tiles.map(t=>t.i);
 const cities=Array.from({length:30},(_,i)=>({...town(i+1,g.id(5+(i%6)*15,5+Math.floor(i/6)*11),i%2?6:3,['market','granary','library']),project:'workshop',queue:['academy','foundry']}));
 const s=fixture(cities,{explored:seen}),own=seen.map(()=>0),read=()=>{let n=0;return {map:new Proxy(tiles,{get(t,k){if(/^\d+$/.test(String(k)))n++;return t[k]}}),count:()=>n}};
 const first=read(),a=prepareUrbanSitePlan(s,first.map,g,own,G.PROJECTS);
 const established={...s,cities:cities.map(c=>({...c,buildingSites:a.byId.get('0:'+c.id).built,siteReservations:a.byId.get('0:'+c.id).reserved}))};
 for(const repairProtected of [false,true]){
   const full=read(),compact=read(),x=prepareUrbanSitePlan(established,full.map,g,own,G.PROJECTS,{repairProtected}),y=prepareUrbanSitePlan(established,compact.map,g,own,G.PROJECTS,{repairProtected,recordsOnly:true});
   for(const [k,v] of x.byId){const w=y.byId.get(k);for(const prop of ['built','reserved','blocked','protected','overCapacity'])assert.deepEqual(w[prop],v[prop],k+' '+prop);}
   assert(compact.count()<full.count(),JSON.stringify({compact:compact.count(),full:full.count()}));
 }
});
