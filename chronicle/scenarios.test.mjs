import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {watchStart} from './watch-model.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
test('all eight scenario starts are deterministic, real configurations, and use existing art',()=>{
 for(const p of G.SCENARIOS){
  const a=G.newLanding(824201,{id:p.id}),b=G.newLanding(824201,{id:p.id});
  assert.deepEqual(a,b);assert.equal(a.rivals.length,p.rivals);assert.equal(a.scenario.victory,p.victory);assert.equal(a.gold,G.DIFFICULTIES[p.difficulty].gold);
  assert(a.rivals.every(r=>r.gold===G.DIFFICULTIES[p.difficulty].rivalGold));assert(existsSync(new URL('art/'+p.art,import.meta.url)));
  const map=G.campaignMap(a),settler=a.units.find(u=>u.type==='settler');
  const {state,error}=G.transition(E,a,map,{type:'settle',unit:settler.id});assert.equal(error,'');assert.equal(state.cities.length,1);assert.equal(a.cities.length,0);
  const watch=watchStart(E,a.seed,{scenario:{id:p.id}});assert.deepEqual(state,watch.state);assert.deepEqual(map,watch.map);
 }
});
test('custom era and region select real technology prerequisites, number of rivals and year',()=>{
 const s=G.newLanding(824201,{id:'random',region:'andes',era:'industrial',rivals:1,difficulty:'hard',victory:'celestial',turnLimit:80});
 assert.equal(s.arrival.year,1800);assert.equal(s.arrival.region,'andes');assert.equal(s.rivals.length,1);assert.equal(s.campaign.turnLimit,80);assert.equal(s.gold,15);assert.equal(s.rivals[0].gold,45);
 assert(s.techs.includes('printing'));assert(s.techs.includes('astronomy'));assert(!s.techs.includes('steam'));assert.deepEqual(s.techs,s.rivals[0].techs);
 for(const t of G.TECHS.filter(t=>s.techs.includes(t.id)))if(t.req)assert(s.techs.includes(t.req));
 assert.equal(G.campaignYear({...s,turn:11}),1830);
 assert.deepEqual(G.current(G.newArchive(s.seed,true,s.scenario)),s);
});
test('single victory types restrict actual outcomes and sandbox disables them',()=>{
 const s=G.clone(G.newWorld());s.campaign={version:2,turnLimit:120,victory:'celestial'};s.rivals.forEach(r=>r.defeated=true);
 const map=G.makeMap(s.seed);assert.equal(G.campaignOutcome(E,s,map),'');
 s.campaign.victory='conquest';assert.equal(G.campaignOutcome(E,s,map),'Conquest victory');
 s.campaign.freeplay=true;assert.equal(G.campaignOutcome(E,s,map),'');
 const sandbox=G.newLanding(999,{id:'sandbox'});assert(sandbox.campaign.freeplay);
});
test('federation requirements reflect the actual number of opponents',()=>{
 const s=G.clone(G.newWorld());s.campaign={version:2,turnLimit:120,victory:'federation'};s.rivals=s.rivals.slice(0,1);
 s.rivals[0].treaty=true;s.rivals[0].war=false;s.cities.push({...s.cities[0],id:75,tile:30},{...s.cities[0],id:76,tile:90});s.techs=['sailing','navigation'];s.gold=180;
 const map=G.makeMap(s.seed),path=G.campaignProgress(E,s,map).find(p=>p.name==='Federation');assert.equal(path.goals.find(x=>x.label==='Active treaties').target,1);assert(path.complete);assert.equal(G.campaignOutcome(E,s,map),'Federation victory');
});

test('Frontier starts at war with a real army and nearby enemy, but other presets and saved start remain unchanged',()=>{
 for(const seed of [824201,23151,19681,825190])for(const region of G.REGIONS.map(r=>r.key)){
  const s=G.newLanding(seed,{id:'frontier',region}),map=G.campaignMap(s),origin=G.originTile(s);
  assert(s.rivals[0].war);assert(!s.rivals[1].war);assert.equal(s.units.filter(u=>['warrior','archer'].includes(u.type)).length,2);
  const foes=s.rivals[0].units.filter(G.isMilitary);assert.equal(foes.length,1);assert(G.distance(origin,foes[0].tile)>=2);
  assert(s.units.every(u=>!['water','mountain'].includes(map[u.tile].terrain)));assert(!['water','mountain'].includes(map[foes[0].tile].terrain));
  assert.deepEqual(G.campaignMap(JSON.parse(JSON.stringify(s))),map);
  const ordinary=G.newLanding(seed,{id:'random',region});assert(!ordinary.rivals[0].war);assert(!ordinary.units.some(u=>u.type==='warrior'||u.type==='archer'))
 }
})
