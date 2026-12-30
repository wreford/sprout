import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';
import {rebuildStatus,chooseRebuild,rebuildLegacy,rebuildCard,rebuildProject,REBUILD_ART,REBUILD_SOURCES} from './rebuilding.js';
import {parallelForChapter,parallelHistory,parallelMarks} from './parallel-histories.js';
import {chronoJumpOptions} from './chrono-jumps.js';
import {beginSaga,advanceSaga,openSagaChapter,sagaProgress,sagaRetreatStatus,unifyRogueCampaign} from './saga-engine.js';
import {saveText,readSave} from './world-saves.js';
import {watchStart,watchStep} from './watch-model.js';
import {cityAdvisor,DEFAULT_AUTO} from './automation.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const config={id:'random',parallel:'london-rebuilding',size:'compact',rivals:2,pace:'marathon',victory:'sandbox',culture:true,openingPace:1,expandedWorks:1};
const go=(s,a)=>{const out=G.transition(E,s,G.campaignMap(s),a);assert.equal(out.error,'',a.type);return out.state};
const start=(seed=824201)=>G.newLanding(seed,config);
const settle=s=>go(s,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});
function fund(s){const q=G.clone(s);q.gold=1000;return G.freeze(q)}
function finish(s,k){const city=s.rebuilding.capital;s=go(s,{type:'project',city,project:k});s=go(s,{type:'buy',city});assert(!s.cities.find(c=>c.id===city).buildings.includes(k),'Funding is not completion.');return go(s,{type:'turn'})}
test('the new 1666 world is a normal profile-four jump, while legacy routes never reroll',()=>{
 assert(existsSync(new URL('art/'+REBUILD_ART,import.meta.url)));assert(REBUILD_SOURCES.every(([,url])=>url.startsWith('https://')));
 for(let seed=0;seed<20;seed++){for(const id of ['stranded','first-gate','roads','archive','far-shore','home'])for(const v of [0,1,2,3])assert.notEqual(parallelForChapter(seed,id,v),'london-rebuilding');
 const routes=chronoJumpOptions(seed,'archive',undefined,'micro',4);assert.equal(routes[1].history.id,'london-rebuilding');assert.equal(routes[1].route.history,'london-rebuilding');assert.equal(new Set(routes.map(q=>q.history.building)).size,3);assert(routes.every(q=>q.settings.pace==='marathon'))}
 const s=start();assert.equal(s.arrival.year,1666);assert.equal(s.arrival.region,'thames');assert.equal(s.scenario.era,'renaissance');assert.equal(rebuildStatus(E,s),null);assert(s.rivals.every(r=>r.rebuilding.capital===r.cities[0].id));
 const a=settle(s);assert.equal(a.rebuilding.capital,a.cities[0].id);assert(a.cities[0].buildings.includes('workshop'));assert(rebuildStatus(E,a).options.every(o=>o.done.length===0));assert.match(rebuildCard(G,E,a,G.campaignMap(a)),/Optional: build both works/);
 const old=G.newLanding(824201,{...config,parallel:'continuity'});assert.equal(old.rebuilding,undefined);
});
test('both real rebuilding paths pay one exact Sprout prize only after their two works finish',()=>{
 for(const key of ['lanes','avenues']){let s=fund(settle(start()));const a=rebuildStatus(E,s).options.find(o=>o.id===key),base=s;
 s=go(s,{type:'rebuild-choice',key});assert.equal(s.gold,base.gold);assert(G.transition(E,s,G.campaignMap(s),{type:'rebuild-choice',key:key==='lanes'?'avenues':'lanes'}).error);assert(!s.rebuilding.receipt);
 s=finish(s,a.works[0]);assert(!s.rebuilding.receipt);assert.equal(rebuildStatus(E,s).choice.done.length,1);
 s=finish(s,a.works[1]);const r=s.rebuilding.receipt;assert.deepEqual(r,{key,turn:s.turn,gold:a.gold,science:a.science,carryGold:a.carryGold,carryScience:a.carryScience});assert.equal(r.gold+r.science,25);assert.match(rebuildCard(G,E,s,G.campaignMap(s)),/Completed on turn/);
 assert.deepEqual(rebuildLegacy(s),{key,gold:a.carryGold,science:a.carryScience});assert(parallelMarks(s,'archive').includes('project:london-'+key));
 const next=go(s,{type:'turn'});assert.deepEqual(next.rebuilding.receipt,r);const saved=readSave(saveText({version:1,active:0,branches:[{name:'Origin',history:[next]}]}));assert.deepEqual(G.current(saved).rebuilding.receipt,r);
 }
});
test('a city advisor follows the selected rebuilding intent only when idle and safe',()=>{
 let s=fund(settle(start())),map=G.campaignMap(s);s=go(s,{type:'rebuild-choice',key:'avenues'});
 assert.equal(chooseRebuild(E,s,'science'),null);const before=cityAdvisor(E,s,map,s.cities[0],{...DEFAULT_AUTO,horizon:0});assert.equal(before.committed,s.cities[0].project);
 const q=G.clone(s);q.cities[0].project=null;s=G.freeze(q);assert.equal(rebuildProject(G,s,map,s.cities[0]),'library');
 const advice=cityAdvisor(E,s,map,s.cities[0],{...DEFAULT_AUTO,horizon:0});assert.equal(advice.development.choice.order.project,'library');assert.match(advice.rationale,/rebuilding/);
 const threatened=G.clone(s);const hero=s.cities[0];threatened.rivals[0].war=true;threatened.rivals[0].units.push({id:99999,type:'warrior',tile:hero.tile,mp:2,hp:100});assert.equal(rebuildProject(G,threatened,map,threatened.cities[0]),null);
});
test('shared Watch and CPU complete actual rebuilding, not just choose an option',()=>{
 let {state:s,map}=watchStart(E,824239,{scenario:{...config,pace:'standard'}});for(let i=0;i<45&&(!s.rebuilding.receipt||!s.rivals.some(r=>r.rebuilding.receipt));i++)s=watchStep(E,s,map,'science',{adaptive:false}).state;
 assert.equal(s.rebuilding.choice,'avenues');assert(s.rebuilding.receipt,'Watch must complete actual works');assert(s.rivals.some(r=>r.rebuilding.receipt),'CPU must complete actual works');
 for(const p of [s,...s.rivals.filter(r=>r.rebuilding.receipt)]){assert(p.rebuilding.receipt);assert(p.cities.find(c=>c.id===p.rebuilding.capital));}
});
test('real chapter crossing retains the completed historical memory, archived receipt unchanged',()=>{
 let a=beginSaga(G,G.newArchive(824201,true,config),{parallel:true,duration:'micro',profile:4}).archive;assert.equal(unifyRogueCampaign(G,a).saga.jumpProfileVersion,4);
 let s=fund(settle(G.current(a)));s=go(s,{type:'rebuild-choice',key:'lanes'});s=finish(finish(s,'granary'),'market');a=G.commit(a,s);
 for(let i=0;i<9&&!sagaRetreatStatus(G,a).voluntary&&!sagaProgress(G,a).complete;i++)a=G.commit(a,go(G.current(a),{type:'turn'}),true);
 const old=G.current(a),cross=advanceSaga(G,E,a,{jump:'steady',duration:'micro',evacuate:!sagaProgress(G,a).complete});assert.equal(cross.error,'');assert.deepEqual(G.current(cross.archive).historicalArrival,{world:'london-rebuilding',key:'lanes',gold:8,science:0});const back=openSagaChapter(G,cross.archive,'stranded');assert.equal(back.error,'');assert.deepEqual(G.current(back.archive).rebuilding,old.rebuilding);
});
