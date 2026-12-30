import {rulerInRoster} from './leaders.js'
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';
import {ADDED_LEADERS,LEGACY_LEADERS,NEW_LEADERS,historicalRoster,leaderYields,portraitAtlas,signatureAtlas} from './leaders.js';
import {MAP_CIVILIZATION_ART} from './map-civilization-art.js';
import {unitMapArtIndex,figureLayout,figureHitRect} from './map-view.js';
import {catalogEntries,unitArt} from './unit-browser.js';
import {watchStart} from './watch-model.js';
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
const ids=['jayavarman','sixsky','askia','jadwiga'],go=(s,map,a)=>{const r=G.transition(E,s,map,a);assert.equal(r.error,'',a.type);return r.state};
test('twenty real civilizations; exact original twelve- and sixteen-roster profiles remain unchanged',()=>{
 assert.deepEqual(ADDED_LEADERS,ids);assert.equal(Object.keys(G.LEADERS).filter(k=>rulerInRoster(null,k)).length,20);assert.equal(LEGACY_LEADERS.length,12);assert.equal(NEW_LEADERS.length,4);
 const seen=new Set();for(let seed=824199;seed<824205;seed++){
  const old=historicalRoster(seed,true,G.rnd),legacy=historicalRoster(seed,false,G.rnd),modern=historicalRoster(seed,true,G.rnd,2);
  assert.equal(old.length,16);assert.deepEqual(old,modern.filter(k=>!ids.includes(k)));assert.equal(legacy.length,12);assert.deepEqual(legacy,old.filter(k=>LEGACY_LEADERS.includes(k)));assert.equal(modern.length,20);
  const cfg={id:'sandbox',size:'grand',rivals:12,culture:true,rosterVersion:2},s=G.newLanding(seed,cfg),a=G.newLanding(seed,{...cfg,rosterVersion:1});assert.deepEqual(s,G.newLanding(seed,cfg));assert.equal(s.scenario.rosterVersion,2);assert.equal(new Set(s.rivals.map(r=>r.leaderId)).size,12);assert(a.rivals.every(r=>!ids.includes(r.leaderId)));assert.equal(Object.keys(G.LEADERS).filter(k=>G.patronAvailable(s,k)).length,8);
  for(const r of s.rivals){seen.add(r.leaderId);assert.equal(r.name,G.LEADERS[r.leaderId].civilization);assert.equal(r.cities[0].name,G.LEADERS[r.leaderId].capital)}
  assert.deepEqual(s,G.newLanding(seed,{...s.scenario,culture:true}));
 }for(const id of ids)assert(seen.has(id));
});
test('all four new traits adjust actual economy and every associated signature is actually trained',()=>{
 const expected={jayavarman:[3,1,0,0],sixsky:[0,1,0,2],askia:[0,0,4,1],jadwiga:[0,0,1,3]};
 for(const id of ids){
  let s=G.clone(G.newWorld(824199));const map=G.campaignMap(s),c=s.cities[0];c.pop=4;c.buildings=['library','monument','market','hospice','waterworks','academy'];s.rivals[0].treaty=s.rivals[1].treaty=true;s.techs=['irrigation','masonry','currency','writing'];
  const base=G.economy(E,s,map,c);s=go(s,map,{type:'choose-patron',key:id});const town=s.cities[0],e=G.economy(E,s,map,town);assert.deepEqual(leaderYields(E,s,map,town,G.geometryOf(s).adjacent),expected[id]);assert.deepEqual(['food','prod','gold','science'].map(k=>e[k]-base[k]),expected[id]);
  const unit=G.LEADERS[id].unit,q=G.clone(go(s,map,{type:'project',city:town.id,project:unit.base}));q.cities[0].production=100;const oldIds=new Set(q.units.map(u=>u.id));s=go(q,map,{type:'turn'});const trained=s.units.find(u=>!oldIds.has(u.id)&&u.variant===id);assert(trained);assert.equal(G.unitTitle(trained),unit.name);assert.equal(G.movement(trained),G.movement({type:unit.base})+(unit.mp||0));if(unit.defense)assert.equal(G.combatStats(trained,E).defense,G.MILITARY[unit.base].defense+unit.defense);
  const row=catalogEntries(G,E,s).find(r=>r.variant===id);assert(row.buildable&&row.units.some(u=>u.id===trained.id));assert.match(unitArt(row),/signature-units-v148/);
 }
});
test('map miniature sheet has four distinct exact nonempty alpha bounds and shared human footprint',()=>{
 for(const [i,k] of ids.entries()){assert.equal(unitMapArtIndex({variant:k}),52+i);const b=MAP_CIVILIZATION_ART[52+i];assert.equal(b.i,i);assert(b.w>=24&&b.h>=166&&b.x>=0&&b.y>=0&&b.x+b.w<=192&&b.y+b.h<=192);for(const z of [26,56,100]){const l=figureLayout(b,z),r=figureHitRect(b,100,100,z);assert.equal(l.height,z*.84);assert(r.y<100-l.height&&r.y+r.h>100)}assert.equal(portraitAtlas(k).index,i);assert.equal(signatureAtlas(k).index,i);}
 for(const p of ['historical-leaders-v148.webp','signature-units-v148.webp','map-signatures-v148.webp'])assert(existsSync(new URL('art/'+p,import.meta.url)));
});
test('real CPU rivals actually train their new signature variants, and AOT and ordinary rule evaluation agree',async()=>{
 const w=watchStart(E,824201,{scenario:{id:'sandbox',size:'grand',rivals:12,pace:'standard',culture:true,rosterVersion:2}});let s=G.clone(w.state);const selected=s.rivals.filter(r=>ids.includes(r.leaderId));assert(selected.length);
 for(const r of selected){r.techs=['irrigation','masonry','writing','currency'];r.cities[0].project=G.LEADERS[r.leaderId].unit.base;r.cities[0].production=100}
 const ref=await createEngine(source,{aot:false}),a=go(s,w.map,{type:'turn'}),b=ref?G.transition(ref,s,w.map,{type:'turn'}).state:null;assert.deepEqual(a,b);
 for(const old of selected){const n=a.rivals.find(r=>r.leaderId===old.leaderId),idsBefore=new Set(old.units.map(u=>u.id));assert(n.units.some(u=>!idsBefore.has(u.id)&&u.variant===old.leaderId));}
});
test('the simulation lab opts in with the explicit roster version only',async()=>{
 const {simulateBatch,simulationWorldSettings}=await import('./simulation.js');const cfg={games:1,turns:1,seed:824201,mode:'cached',policy:'balanced',driver:'watch',campaign:true,culture:true,size:'compact',rivals:2,pace:'marathon',includeState:true};
 assert.equal(simulationWorldSettings({rosterVersion:2}).rosterVersion,2);assert.throws(()=>simulationWorldSettings({rosterVersion:3}));const a=await simulateBatch(source,{...cfg,rosterVersion:2}),b=await simulateBatch(source,cfg);assert.equal(a.results[0].state.scenario.rosterVersion,2);assert.equal(b.results[0].state.scenario.rosterVersion,undefined);
});
test('new crossing can opt into the expanded roster without rewriting the original Earth',()=>{
 const old=G.newArchive(824201,true,{id:'sandbox',size:'compact',rivals:2,culture:true,pace:'marathon'}),a=beginSaga(G,old,{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(a));q.units=q.units.filter(u=>u.type!=='traveler');q.victory='Defeat · lost';
 const before=G.commit(a,G.freeze(q)),cross=advanceSaga(G,E,before,{evacuate:true,rosterVersion:2});assert.equal(cross.error,'');assert.equal(G.current(cross.archive).scenario.rosterVersion,2);const back=openSagaChapter(G,cross.archive,'stranded');assert.equal(back.error,'');assert.equal(G.current(back.archive).scenario.rosterVersion,undefined)
});
