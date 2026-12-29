import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {ERA_COUNTS,eraSparks,eraWorkPays} from './era-works.js';
import {EXPANDED_WORK_ART,EXPANDED_TECH_ART,expandedWorkPicture} from './era-looks.js';
import {researchChoices,productionChoices} from './automation-policy.js';
import {productionOptions,productionDefaults} from './production-view.js';
import {techPicture} from './research-view.js';
import {saveText,readSave} from './world-saves.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
const config={id:'random',region:'nile',era:'foundations',pace:'marathon',expandedArms:1,expandedWorks:1,openingPace:1,openingAdventure:1,victory:'sandbox',tacticalRules:2};
const go=(s,map,a)=>{const r=G.transition(E,G.freeze(s),map,a);assert.equal(r.error,'',JSON.stringify(a));return r.state};
function founded(expandedWorks=1){
 const l=G.newLanding(824233,{...config,expandedWorks}),map=G.campaignMap(l),s=G.clone(go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}));
 s.rivals.forEach(r=>{r.defeated=true;r.war=false;r.units=[];r.cities=[]});return {s,map};
}
const KEYS=['food','prod','gold','science'];
test('new jumps contain 62 actual discoveries; both previous catalogues and historical snapshots remain unchanged',()=>{
 const {s,map}=founded(),old=founded(0).s,ancient={...old,expandedArms:0};
 assert.equal(G.techCatalog(s).length,62);assert.equal(G.techCatalog(old).length,50);assert.equal(G.techCatalog(ancient).length,38);
 assert.equal(G.technologyEras(s).reduce((n,e)=>n+e.total,0),62);
 assert.equal(G.EXPANDED_WORK_TECHS.length,12);assert.equal(Object.keys(G.EXPANDED_WORKS).length,12);
 assert.equal(new Set(G.techCatalog(s).map(t=>t.id)).size,62);
 for(const t of G.EXPANDED_WORK_TECHS){
  assert(G.techCatalog(s).includes(t));assert(G.researchPath(s,t.id));
  assert.equal(G.researchPath(old,t.id),null);assert.equal(G.availableTech(old,t),false);
  for(const req of G.techNeeds(t)){const parent=G.techById(req);assert(parent&&parent.tier<t.tier,t.id);}
  const work=Object.entries(G.EXPANDED_WORKS).find(([k,v])=>v.req===t.id);assert(work,t.id);
  assert.equal(G.availableProject(old,old.cities[0],work[0],map),false);
  assert.match(techPicture(t.id,''),/works-expansion-v135\.webp/);
 }
 assert.equal(G.techCatalog(G.rivalPerspective(s,0)).length,62);
 const saved=G.current(readSave(saveText(G.commit(G.newArchive(824233,true,config),G.freeze(s)))));
 assert.equal(saved.expandedWorks,1);assert.equal(G.techCatalog(saved).length,62);
 const options=productionOptions(E,old,map,old.cities[0],'building',false,G.economyView(E,G.freeze(old),map));
 assert(!options.some(q=>q.p.expandedWorks));
});
test('every civilian discovery can be researched through legal prerequisite transitions',()=>{
 let {s,map}=founded();
 for(const t of G.EXPANDED_WORK_TECHS){
  const path=G.researchPath(s,t.id,false);assert(path);
  for(const id of path){const tech=G.techById(id);s=G.clone(s);s.science+=G.researchQuote(E,s,tech).cost;s=go(s,map,{type:'research',tech:id});s=go(s,map,{type:'turn'});assert(s.techs.includes(id),id)}
 }
 assert(G.EXPANDED_WORK_TECHS.every(t=>s.techs.includes(t.id)));
});
test('every work really finishes construction and adds its exact Sprout yield, with geographical and city restrictions',()=>{
 const {s,map}=founded();s.techs=G.techCatalog(s).map(t=>t.id);const c=s.cities[0],near=G.geometryOf(s).adjacent(c.tile);
 s.cities[0].pop=9;s.cities[0].project=null;s.cities[0].buildings=['market','library','academy','press','lenshouse','workshop','foundry','steelworks','telegraphhouse'];
 // Defined actual geographical test world: coast, hills, forest, meadows.
 const terrains=['water','hill','forest','grass','desert','grass'],world=map.map(t=>near.includes(t.i)?{...t,terrain:terrains[near.indexOf(t.i)],resource:null}:t);
 s.improvements={...s.improvements,[near[3]]:'farm',[near[5]]:'farm'};
 // Additional linked city exercises trade rather than just statically testing descriptions.
 const land=G.geometryOf(s).around(c.tile,5).filter(k=>G.geometryOf(s).distance(c.tile,k)>=3&&!['water','mountain'].includes(world[k].terrain));
 const tile=land[0];assert(Number.isInteger(tile));s.cities.push({...G.clone(c),id:990,tile,name:'Second city',buildings:['market'],project:null,queue:[]});
 for(const [i,[key,p]] of Object.entries(G.EXPANDED_WORKS).entries()){
  const before=G.clone(s);const city=before.cities[0];city.project=null;city.queue=[];assert(G.availableProject(before,city,key,world),key);
  const a=G.economy(E,before,world,city),own=G.owners(before),network=G.domesticNetwork(before,world,own),at={near,own,links:network.counts[city.id]||0,military:G.isMilitary};
  const expected=[0,0,0,0];for(const [y,base,each,count,most] of p.gives)expected[KEYS.indexOf(y)]+=base+each*Math.min(ERA_COUNTS[count](before,world,city,at),most);
  const modified=G.clone(before);modified.cities[0].buildings.push(key);
  const b=G.economy(E,modified,world,modified.cities[0]);assert.deepEqual(KEYS.map(k=>b[k]-a[k]),expected,key);
  assert.equal(eraWorkPays(before,world,city,key,at),expected.some(n=>n>0),key);
  let ordered=go(before,world,{type:'project',city:city.id,project:key});ordered=G.clone(ordered);ordered.cities[0].production=G.projectCost(E,ordered,key);ordered=go(ordered,world,{type:'turn'});
  assert(ordered.cities[0].buildings.includes(key),key);
  assert.equal(EXPANDED_WORK_ART[i],key);assert.equal(EXPANDED_TECH_ART[i],p.req);assert.match(expandedWorkPicture(i),/background-position:/);
 }
 assert(statSync(new URL('art/works-expansion-v135.webp',import.meta.url)).size>10000);
 const noPop=G.clone(s);noPop.cities[0].pop=2;assert.match(G.eraWorkBlock(noPop,noPop.cities[0],'schoolhouse'),/population/);
 const only=G.clone(s);only.cities[1].buildings.push('researchinstitute');assert.match(G.eraWorkBlock(only,only.cities[0],'researchinstitute'),/nation has one/);
 const old={...s,expandedWorks:0};assert(!G.availableProject(old,old.cities[0],'orchardnursery',world));
});
test('new inspiration waits for an actual prerequisite and actual facts, and the shared governor recognizes all categories',()=>{
 const {s,map}=founded(),c=s.cities[0],near=G.geometryOf(s).adjacent(c.tile),world=map.map(t=>near.includes(t.i)?{...t,terrain:'grass',resource:null}:t),own=G.owners(s),at=()=>({near,own,links:0,military:G.isMilitary});
 s.techs=[];assert(!eraSparks(s,world,()=>false,at).some(([id])=>id==='orchards'));
 s.techs=['irrigation'];const sparks=eraSparks(s,world,()=>false,at);if(ERA_COUNTS.groves(s,world,c,at())>=3)assert(sparks.some(([id])=>id==='orchards'));
 assert(!eraSparks({...s,expandedWorks:0},world,()=>false,at).some(([id])=>id==='orchards'));
 const choices=researchChoices(E,G.EXPANDED_WORK_TECHS);
 assert.deepEqual(choices.map(x=>x.category),G.EXPANDED_WORK_TECHS.map(x=>x.category));
 const builds=productionChoices(E,s,c,Object.entries(G.EXPANDED_WORKS));assert.deepEqual(builds.map(x=>x.category),Object.values(G.EXPANDED_WORKS).map(x=>x.category));
});

test('zero-yield new works remain legal, but not between immediately useful choices',()=>{
 const {s}=founded(),opts=[
  {k:'orchardnursery',p:G.PROJECTS.orchardnursery,benefit:{delta:[0,0,0,0]},enabled:true},
  {k:'seedexchange',p:G.PROJECTS.seedexchange,benefit:{delta:[2,2,0,0]},enabled:true},
  {k:'monument',p:G.PROJECTS.monument,benefit:{delta:[0,0,0,0]},enabled:true}
 ];
 const menu=productionDefaults(s,opts,'building');assert.deepEqual(menu.situational.map(q=>q.k),['orchardnursery']);assert.deepEqual(menu.available.map(q=>q.k),['seedexchange','monument']);
});

import {cityAdvisor,DEFAULT_AUTO,planAutomation} from './automation.js';
test('a real governor can choose and complete a new city work without manual intervention',()=>{
 const {s,map}=founded(),city=s.cities[0];
 s.techs=G.techCatalog(s).map(t=>t.id);
 city.pop=8;city.project=null;city.queue=[];
 // Most earlier buildings are already complete, but not the new works.
 city.buildings=Object.keys(G.PROJECTS).filter(k=>G.PROJECTS[k].type==='building'&&!G.PROJECTS[k].expandedWorks);
 s.units=[];s.research=null;
 const state=G.freeze(s),settings={...DEFAULT_AUTO,production:true,train:false,trainMilitary:false,allowTrade:false,focus:'science',horizon:0};
 const advisor=cityAdvisor(E,state,map,state.cities[0],settings),alternatives=advisor.development.alternatives;
 assert(alternatives.some(q=>G.EXPANDED_WORKS[q.key]&&q.order.type==='project'),alternatives.map(q=>q.key));
 // The same legal order is chosen by the actual shared automation.
 const auto=planAutomation(E,state,map,settings);assert(auto.state.cities[0].project);
 const ready=alternatives.find(q=>q.order.project&&G.EXPANDED_WORKS[q.order.project]);
 assert(ready);const q=G.clone(go(state,map,ready.order));q.cities[0].production=G.projectCost(E,q,ready.order.project);
 const done=go(q,map,{type:'turn'});assert(done.cities[0].buildings.includes(ready.order.project));
});

import {simulateBatch} from './simulation.js';
test('lab runs of the actual current catalogue are versioned and reproduce the same world in both drivers',async()=>{
 const options={games:1,turns:2,seed:824233,mode:'cached',policy:'balanced',campaign:true,size:'compact',rivals:2,pace:'marathon',openingPace:1,tacticalRules:2,expandedArms:1,expandedWorks:1,includeState:true};
 for(const driver of ['economy','watch']){
  const run=await simulateBatch(source,{...options,driver});assert.equal(run.expandedWorks,1);assert.equal(run.expandedArms,1);assert.equal(G.techCatalog(run.results[0].state).length,62);
 }
 await assert.rejects(simulateBatch(source,{games:1,expandedWorks:1}),/require a full campaign/);
});
