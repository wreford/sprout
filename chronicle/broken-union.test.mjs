import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {firstDestinationOptions} from './chrono-destinations.js';
import {parallelMarks,chooseParallel,parallelForChapter} from './parallel-histories.js';
import {restartAtDestination,sagaProgress,unifyRogueCampaign} from './saga-engine.js';
import {chapterProgress} from './atlas-saga.js';
import {freedomStatus,freedomCard,claimFreedomNetwork,freedomProject,UNION_ART} from './broken-union.js';
import {watchStart,watchStep,collectWatchEvents} from './watch-model.js';
import {readSave,saveText} from './world-saves.js';
import {locationRestartHtml} from './saga-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const options={parallel:'broken-union',id:'random',culture:true,openingAdventure:1,riverNetworks:1,urbanSites:1,regionalNames:1,gearTreeMode:1,rosterVersion:5,cityStateDensity:'normal',pace:'marathon',rivals:3};
const take=(s,action)=>{const r=G.transition(E,s,G.campaignMap(s),action);assert.equal(r.error,'');return r.state};
const landing=()=>G.newLanding(824201,options);
const settled=()=>{const s=landing();return take(s,{type:'settle',unit:s.units.find(u=>u.type==='settler').id})};
test('authored 1874 landing is a separate deterministic choice, no old pools changed',()=>{
 const j=firstDestinationOptions(G,824201).find(q=>q.history.id==='broken-union'),html=locationRestartHtml(G,firstDestinationOptions(G,824201));
 assert.equal(firstDestinationOptions(G,824201).length,5);assert.equal(j.arrival.year,1874);assert.equal(j.arrival.region,'ohio');assert.equal(j.settings.pace,'marathon');assert.equal(j.duration.estimatedMinutes,60);assert.match(html,/The Broken Union/);assert.match(html,/Open Lantern Road/);assert(existsSync(new URL('art/'+UNION_ART,import.meta.url)));
 for(let seed=0;seed<100;seed++){assert.notEqual(chooseParallel(seed,'random','industrial').id,'broken-union');for(const c of ['stranded','first-gate','roads','archive','far-shore','home'])for(const p of [0,1,2,3,4])assert.notEqual(parallelForChapter(seed,c,p),'broken-union')}
 const book=G.newArchive(j.seed,true,{...options,...j.settings}),before=unifyRogueCampaign(G,G.newArchive(42,true,{id:'random'})),r=restartAtDestination(G,before,book,j);assert.equal(r.error,'');const s=G.current(r.archive);assert.equal(s.scenario.parallel,'broken-union');assert.equal(s.arrival.year,1874);assert.equal(s.rivals.length,4);assert(sagaProgress(G,r.archive).goals.some(q=>q.key==='freedom'&&!q.done));assert.deepEqual(readSave(saveText(r.archive)),r.archive)
});
test('freedom network uses real frontier polity, original city and actual buildings, one bounded receipt',()=>{
 const a=settled(),q=freedomStatus(a),city=q.city.id,id=q.contact.id;
 assert.equal(a.arrival.year,1874);assert.equal(q.contact.name,'Lantern Ferry');assert.equal(a.rivals[2].name,'Confederate Border Authority');assert.equal(a.rivals[2].focus,'military');assert.equal(q.progress,0);assert.equal(freedomProject(G,a,G.campaignMap(a),q.city),'granary');assert(!parallelMarks(a,'stranded').includes('project:lantern-road'));
 // Actual paid orders; enough gold and charted contact are explicit fixture setup.
 let s=G.clone(a);s.gold=1000;s.explored=[...new Set([...s.explored,q.contact.tile])];s=G.freeze(s);
 s=take(s,{type:'city-state-pact',id});assert.equal(freedomStatus(s).progress,1);assert(!freedomStatus(s).receipt);
 const buy=(s,project)=>{s=take(s,{type:'project',city,project});s=take(s,{type:'buy',city});return take(s,{type:'turn'})};
 s=buy(s,'granary');assert.equal(freedomStatus(s).progress,2);const old=s;
 s=buy(s,'market');assert.equal(freedomStatus(s).progress,3);assert.equal(freedomStatus(s).receipt.gold,8);assert(s.science>=old.science+3);assert.equal(freedomStatus(s).receipt.science,3);assert(parallelMarks(s,'stranded').includes('project:lantern-road'));assert.match(freedomCard(s),/Opened/);assert.equal(claimFreedomNetwork(G.clone(s)),null);assert(collectWatchEvents(old,s,G.campaignMap(s),[]).some(e=>e.kind==='freedom'));
 let fake=G.clone(old);fake.cities[0].buildings.push('market');fake.units=fake.units.filter(u=>u.type!=='traveler');assert.equal(claimFreedomNetwork(fake),null);fake=G.clone(old);fake.cities[0].id=99999;assert.equal(claimFreedomNetwork(fake),null);
 const goals=chapterProgress(s,'stranded').goals;assert(goals.find(q=>q.key==='freedom').done);assert(!chapterProgress(old,'stranded').goals.find(q=>q.key==='freedom').done);
 assert.deepEqual(readSave(saveText(G.commit(G.newArchive(a.seed,true,options),s))),G.commit(G.newArchive(a.seed,true,options),s));
});
test('Watch operates on a real settled world without awarding the goal at arrival',()=>{
 const start=watchStart(E,824201,{scenario:options});assert.equal(freedomStatus(start.state).progress,0);const step=watchStep(E,start.state,start.map,'balanced');assert.equal(step.state.turn,start.state.turn+1);assert.equal(step.state.scenario.parallel,'broken-union');assert.equal(step.state.freedomNetwork.capital,start.state.freedomNetwork.capital);assert(!step.state.freedomNetwork.receipt);
});
