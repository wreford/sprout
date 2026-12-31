import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {buildWorld} from './world-maps.js';
import {regionalClimate} from './regional-climate.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const opts={id:'random',pace:'marathon',culture:true,urbanSites:1,riverNetworks:1,spacedGates:1,frontierEncounters:1,frontierStories:1,openingPace:1,foundingCouncil:1,firstRuin:1};
const warm=['nile','mekong'],fixed=new Set(['water','mountain','hill']);
const border=(map,geo)=>{let flat=0,diff=0;const land=new Set(['grass','forest','desert','tundra']);for(const t of map){if(!land.has(t.terrain))continue;for(const k of geo.adjacent(t.i))if(k>t.i&&land.has(map[k].terrain)){flat++;if(map[k].terrain!==t.terrain)diff++;}}return diff/Math.max(1,flat)}
test('same seeded worlds change regional biomes only, preserve resources/topography/starts/gates and remove snow-desert adjacency',()=>{
 for(const [size,seed,region] of [['compact',824201,'nile'],['compact',824239,'mekong'],['compact',23151,'baltic'],['huge',824201,'nile'],['huge',824239,'andes']]){
  const config={...opts,size,rivals:size==='huge'?12:3,region},old=G.newLanding(seed,config),fresh=G.newLanding(seed,{...config,regionalClimate:1}),a=G.campaignMap(old),b=G.campaignMap(fresh),geo=G.geometryOf(fresh);
  assert(!('regionalClimate' in old));assert.equal(fresh.regionalClimate,1);assert.deepEqual(old.world,fresh.world);assert.deepEqual(old.gateSites,fresh.gateSites);
  assert.equal(G.originTile(old),G.originTile(fresh));assert.equal(a.length,b.length);
  for(let i=0;i<a.length;i++){
   assert.equal(a[i].resource,b[i].resource);assert.equal(a[i].site,b[i].site);if(a[i].resource||fixed.has(a[i].terrain))assert.equal(a[i].terrain,b[i].terrain);
   if(b[i].terrain==='tundra')assert(!geo.around(i,2).some(k=>b[k].terrain==='desert'));
  }
  if(warm.includes(region))assert(!b.some(t=>t.terrain==='tundra'));else assert(b.some(t=>t.terrain==='tundra'));
  assert(border(b,geo)<border(a,geo),'ordinary biome boundary density should fall, not become a checkerboard');
  assert.deepEqual(G.campaignMap(old),a,'new-world cache must never contaminate markerless map');assert.deepEqual(G.campaignMap(fresh),b);
  const revived=G.freeze(JSON.parse(JSON.stringify(fresh)));assert.deepEqual(G.campaignMap(revived),b);
  const out=G.transition(E,fresh,b,{type:'settle',unit:fresh.units.find(u=>u.type==='settler').id});assert.equal(out.error,'');
  const s=out.state,u=s.units.find(u=>u.type==='traveler'),gate=G.knownGates(s,b).sort((a,b)=>geo.distance(u.tile,a.tile)-geo.distance(u.tile,b.tile))[0],plan=G.travelPlan(E,s,b,u.tile,{to:gate.tile,knownOnly:true});
  assert(plan.route(gate.tile));assert(plan.dist.get(gate.tile)<=6,'near first gate remains reachable within two ordinary Atlas turns');
  assert(s.frontierSites.every(t=>!G.riverChannel(b[t.tile])&&!b[t.tile].resource&&!b[t.tile].site));
  assert.deepEqual(G.campaignMap(s),b);
  assert.deepEqual(G.campaignMap(G.rivalPerspective(s,0)),b,'rival view must share actual same geography');
 }
});
test('unmarked worlds retain the actual original generators before gate and drainage overlays',()=>{
 for(const [size,seed,region] of [['compact',824239,'nile'],['huge',824201,'nile']]){
  const s=G.newLanding(seed,{...opts,size,rivals:size==='huge'?12:3,region}),raw={...s,gateSites:undefined,riverNetworks:undefined};
  assert.deepEqual(G.campaignMap(raw),s.world?buildWorld(s.seed,s.world):G.makeMap(s.seed,s.arrival.region));
 }
});
test('coherent climate is deterministic on real input and does not modify protected cradle or non-flat terrain',()=>{
 const s=G.newLanding(824201,{...opts,region:'andes'}),geo=G.geometryOf(s),map=G.makeMap(s.seed,s.arrival.region),region=G.REGIONS.find(r=>r.key==='andes'),starts=[G.originTile(s),...s.rivals.map(r=>r.cities[0].tile)];
 const a=regionalClimate(map,geo,s.seed,region,starts),b=regionalClimate(map,geo,s.seed,region,starts);assert.equal(a,b);
 for(const k of starts.flatMap(k=>geo.around(k,1)))assert.equal(a[k],map[k]);
});
