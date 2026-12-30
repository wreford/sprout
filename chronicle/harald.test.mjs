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
const cfg={id:'sandbox',size:'grand',rivals:12,culture:true,era:'classical',pace:'marathon',rosterVersion:4}
const go=(s,map,a,e=E)=>{const r=G.transition(e,s,map,a);assert(!r.error,r.error);return r.state}
function fixture(){
 const s=G.clone(G.newWorld()),map=G.makeMap(s.seed).map(t=>({...t,terrain:G.xy(t.i)[0]>=3&&G.xy(t.i)[0]<=5?'water':'grass',site:false,resource:''}));
 s.campaign={version:2,freeplay:true};s.scenario={rosterVersion:4,expandedRoster:true};s.explored=map.map(t=>t.i);s.units=[];s.techs=['sailing','navigation','masonry','currency','steam'];s.research=null;
 for(const r of s.rivals){r.defeated=true;r.cities=[];r.units=[];r.war=false;r.treaty=false}
 const a={...s.cities[0],tile:G.id(2,9),pop:4,project:null,buildings:['harbor'],food:0,production:0},b={...a,id:s.nextId++,name:'Meridian',tile:G.id(6,9),buildings:[]};
 s.cities=[a,b];s.improvements={};return {s,map,a,b}
}
test('v4 adds exactly one seeded leader, preserving all previous roster orderings and exclusion',()=>{
 let seen=false;
 for(let seed=824190;seed<824207;seed++){
  const roster=historicalRoster(seed,true,G.rnd,4),prev=historicalRoster(seed,true,G.rnd,3);assert.equal(roster.length,22);assert.equal(prev.length,21);assert.deepEqual(roster.filter(k=>k!=='harald'),prev);
  const fresh=G.newLanding(seed,cfg);assert.equal(fresh.scenario.rosterVersion,4);assert.deepEqual(fresh,G.newLanding(seed,{...fresh.scenario,culture:true}));assert.equal(new Set(fresh.rivals.map(r=>r.leaderId)).size,12);
  for(const version of [1,2,3]){const old=G.newLanding(seed,{...cfg,rosterVersion:version});assert(!old.rivals.some(r=>r.leaderId==='harald'));assert(!G.patronAvailable(old,'harald'))}
  assert.equal(G.patronAvailable(fresh,'harald'),!fresh.rivals.some(r=>r.leaderId==='harald'));seen ||= fresh.rivals.some(r=>r.leaderId==='harald');
 }assert(seen)
});
test('actual sea lanes award both port cities, inland/one port/blocked water do not, and the bonus is capped',()=>{
 const {s,map,a,b}=fixture(),plain={...s,leaderId:null},danes={...s,leaderId:'harald'},delta=c=>{const x=G.economy(E,danes,map,c),y=G.economy(E,plain,map,c);return [x.food-y.food,x.prod-y.prod,x.gold-y.gold,x.science-y.science]};
 assert.deepEqual(delta(a),[0,1,0,0]);assert.deepEqual(delta(b),[0,0,0,0]);
 const preview=G.projectBenefit(E,danes,map,b,'harbor'),normal=G.projectBenefit(E,plain,map,b,'harbor');assert.deepEqual(preview.delta.map((n,i)=>n-normal.delta[i]),[0,1,4,0]);assert.equal(preview.scope,2);
 b.buildings=['harbor'];assert.equal(G.domesticNetwork(danes,map).routes[0].kind,'sea');assert.deepEqual(delta(a),[0,1,2,0]);assert.deepEqual(delta(b),[0,1,2,0]);
 for(const t of map)if(G.xy(t.i)[0]===4)t.terrain='grass';assert(!G.domesticNetwork(danes,map).routes.length);assert.deepEqual(delta(a),[0,1,0,0]);
 // A rival's own port cities and charted water earn exactly the same real lane bonus.
 const cpu=G.clone(s),r=cpu.rivals[0];r.defeated=false;r.leaderId='harald';r.cities=cpu.cities;cpu.cities=[];r.explored=map.map(t=>t.i);for(const t of map)if(G.xy(t.i)[0]===4)t.terrain='water';
 const perspective=G.rivalPerspective(cpu,0),rc=perspective.cities[0],network=G.domesticNetwork(perspective,map);assert.equal(network.routes[0].kind,'sea');const x=G.economy(E,perspective,map,rc),y=G.economy(E,{...perspective,leaderId:null},map,rc);assert.equal(x.gold-y.gold,2);assert.equal(x.prod-y.prod,1);
 const adjacent=G.geometryOf(s).adjacent;assert.deepEqual(leaderYields(E,danes,map,a,adjacent,{seaCounts:{[a.id]:3}}),[0,1,4,0]);
});
test('actual human and CPU recruit Norse surveyors and share the Denmark policy in actual turn',async()=>{
 const {s,map,a,b}=fixture();let q=go(s,map,{type:'choose-patron',key:'harald'});assert.equal(G.projectTitle(q,'scout'),'Norse surveyor');q=G.clone(go(q,map,{type:'project',city:a.id,project:'scout'}));q.cities[0].production=100;q=go(q,map,{type:'turn'});
 const u=q.units.find(u=>u.variant==='harald');assert(u);assert.equal(G.movement(u),4);assert.equal(unitMapArtIndex(u),60);const row=catalogEntries(G,E,q).find(x=>x.variant==='harald');assert(row.buildable&&row.units.length===1);assert.match(unitArt(row),/norse-surveyor-card-v170/);assert(portraitAtlas('harald').standalone&&signatureAtlas('harald').standalone);
 const watch=watchStart(E,824201,{scenario:cfg});let cpu=G.clone(watch.state),r=cpu.rivals.find(x=>x.leaderId==='harald');if(!r){r=cpu.rivals[0];r.leaderId='harald'}r.cities[0].project='scout';r.cities[0].production=100;r.cities[0].buildings=['harbor'];const ids=new Set(r.units.map(x=>x.id)),j=cpu.rivals.indexOf(r),pers=G.rivalPerspective(cpu,j),c=pers.cities[0],withTrait=G.economy(E,pers,watch.map,c),without=G.economy(E,{...pers,leaderId:null},watch.map,c);assert.equal(withTrait.prod-without.prod,1);
 const result=go(cpu,watch.map,{type:'turn'});assert(result.rivals[j].units.some(x=>!ids.has(x.id)&&x.variant==='harald'));
 const ref=await createEngine(source,{aot:false});assert.deepEqual(result,go(cpu,watch.map,{type:'turn'},ref));
});
test('fresh jump and Watch use v4, old archived chapter retains v3',()=>{
 const old=G.newArchive(824201,true,{id:'sandbox',size:'compact',rivals:2,culture:true,pace:'marathon',rosterVersion:3}),a=beginSaga(G,old,{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(a));q.units=q.units.filter(u=>u.type!=='traveler');q.victory='Defeat · lost';
 const result=advanceSaga(G,E,G.commit(a,G.freeze(q)),{evacuate:true,rosterVersion:4});assert.equal(result.error,'');assert.equal(G.current(result.archive).scenario.rosterVersion,4);
 const back=openSagaChapter(G,result.archive,'stranded');assert.equal(back.error,'');assert.equal(G.current(back.archive).scenario.rosterVersion,3);assert.equal(watchStart(E,824201,{scenario:cfg}).state.scenario.rosterVersion,4);
});
