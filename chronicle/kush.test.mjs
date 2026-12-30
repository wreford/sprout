import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {historicalRoster,leaderYields,portraitAtlas,signatureAtlas} from './leaders.js'
import {unitMapArtIndex} from './map-view.js'
import {catalogEntries,unitArt} from './unit-browser.js'
import {watchStart} from './watch-model.js'
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js'
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source)
const cfg={id:'sandbox',size:'grand',rivals:12,culture:true,era:'classical',pace:'marathon',rosterVersion:3}
const go=(s,map,a,e=E)=>{const r=G.transition(e,s,map,a);assert(!r.error,r.error);return r.state}
const fresh=(seed=824201)=>G.newLanding(seed,cfg)
test('v3 includes exactly one new civilization, deterministic roster; old sequences are identical',()=>{
 let seen=false;
 for(let seed=824190;seed<824205;seed++){
  const prior=historicalRoster(seed,true,G.rnd,2),now=historicalRoster(seed,true,G.rnd,3);
  assert.equal(prior.length,20);assert.equal(now.length,21);assert.deepEqual(now.filter(k=>k!=='amanirenas'),prior);
  const s=fresh(seed),old=G.newLanding(seed,{...cfg,rosterVersion:2});assert.equal(s.scenario.rosterVersion,3);assert.deepEqual(s,fresh(seed));
  assert.deepEqual(s,G.newLanding(seed,{...s.scenario,culture:true}));assert.equal(old.scenario.rosterVersion,2);assert(!old.rivals.some(r=>r.leaderId==='amanirenas'));assert(!G.patronAvailable(old,'amanirenas'));
  assert.equal(new Set(s.rivals.map(r=>r.leaderId)).size,12);assert.equal(G.patronAvailable(s,'amanirenas'),!s.rivals.some(r=>r.leaderId==='amanirenas'));
  if(s.rivals.some(r=>r.leaderId==='amanirenas'))seen=true;
 }
 assert(seen);
});
test('Kush trait uses real neighboring dunes, capped bonus, market and shared economy including CPU',()=>{
 let s=G.clone(G.newWorld(824199));s.scenario={rosterVersion:3,expandedRoster:true};const map=G.clone(G.campaignMap(s)),c=s.cities[0],adj=G.geometryOf(s).adjacent;
 const evaluate=(dunes,market)=>{for(const k of adj(c.tile))map[k].terrain='grass';for(const k of adj(c.tile).slice(0,dunes))map[k].terrain='desert';c.buildings=market?['market']:[];const plain=G.economy(E,s,map,c),kush={...s,leaderId:'amanirenas'},gift=[0,market?1:0,1+Math.min(2,dunes),0];assert.deepEqual(leaderYields(E,kush,map,c,adj),gift);const changed=G.economy(E,kush,map,c);assert.deepEqual(['food','prod','gold','science'].map(k=>changed[k]-plain[k]),gift)};
 for(const dunes of [0,1,2,6])for(const market of [false,true])evaluate(dunes,market);
 let r=G.clone(fresh(824201));let j=r.rivals.findIndex(x=>x.leaderId==='amanirenas');if(j<0){j=0;r.rivals[j].leaderId='amanirenas'}
 const perspective=G.rivalPerspective(r,j),rm=G.campaignMap(r),rc=perspective.cities[0];const withTrait=G.economy(E,perspective,rm,rc),noTrait=G.economy(E,{...perspective,leaderId:null},rm,rc);assert.equal(withTrait.gold-noTrait.gold,1+Math.min(2,G.geometryOf(r).adjacent(rc.tile).filter(k=>rm[k].terrain==='desert').length));
});
test('real player and CPU production train the signature archer, with actual limits and sprite metadata',async()=>{
 let s=G.clone(G.newWorld(824199));s.scenario={rosterVersion:3,expandedRoster:true};let map=G.campaignMap(s);s.techs=['masonry'];s=go(s,map,{type:'choose-patron',key:'amanirenas'});
 assert.equal(G.projectTitle(s,'archer'),'Nubian archer');s=G.clone(go(s,map,{type:'project',city:s.cities[0].id,project:'archer'}));s.cities[0].production=100;s=go(s,map,{type:'turn'});
 const u=s.units.find(x=>x.variant==='amanirenas');assert(u);assert.equal(G.unitTitle(u),'Nubian archer');assert.equal(G.combatStats(u,E).defense,G.MILITARY.archer.defense+5);assert.equal(G.movement(u),G.MILITARY.archer.mp+1);assert.equal(unitMapArtIndex(u),56);
 const row=catalogEntries(G,E,s).find(x=>x.variant==='amanirenas');assert(row.buildable&&row.units.some(x=>x.id===u.id));assert.match(unitArt(row),/kushite-archer-v164/);assert(portraitAtlas('amanirenas').standalone&&signatureAtlas('amanirenas').standalone);
 let run=watchStart(E,824201,{scenario:cfg});let cpu=G.clone(run.state),r=cpu.rivals.find(x=>x.leaderId==='amanirenas');if(!r){r=cpu.rivals[0];r.leaderId='amanirenas'}r.techs=['masonry'];r.cities[0].project='archer';r.cities[0].production=100;const before=new Set(r.units.map(x=>x.id));const result=go(cpu,run.map,{type:'turn'});assert(result.rivals.find(x=>x.leaderId==='amanirenas').units.some(x=>!before.has(x.id)&&x.variant==='amanirenas'));
 const ref=await createEngine(source,{aot:false});assert.deepEqual(result,go(cpu,run.map,{type:'turn'},ref));
});
test('new jump inherits v3, old archived chapter and old patron guard remain untouched',()=>{
 const old=G.newArchive(824201,true,{id:'sandbox',size:'compact',rivals:2,culture:true,pace:'marathon',rosterVersion:2}),a=beginSaga(G,old,{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(a));
 assert(!G.patronAvailable(q,'amanirenas'));q.units=q.units.filter(u=>u.type!=='traveler');q.victory='Defeat · lost';
 const before=G.commit(a,G.freeze(q)),cross=advanceSaga(G,E,before,{evacuate:true,rosterVersion:3});assert.equal(cross.error,'');assert.equal(G.current(cross.archive).scenario.rosterVersion,3);
 const back=openSagaChapter(G,cross.archive,'stranded');assert.equal(back.error,'');assert.equal(G.current(back.archive).scenario.rosterVersion,2);
 assert.equal(watchStart(E,824201,{scenario:cfg}).state.scenario.rosterVersion,3);
});
