import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import * as G from './game-model.js';import {createEngine} from './engine.js';import {firstHourEnabled,firstHourCombatChart,firstHourStatus,firstHourMarks,updateFirstHour} from './first-hour.js';import {openingMilestones,rememberFrontierAftermath} from './opening.js';import {parallelMarks} from './parallel-histories.js';import {sagaHtml} from './saga-view.js';import {beginSaga,sagaProgress} from './saga-engine.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),opts={id:'random',era:'foundations',region:'aegean',size:'compact',rivals:2,pace:'marathon',frontierEncounters:1,frontierStories:1,spacedGates:1,riverNetworks:1,regionalClimate:1,openingAdventure:1,openingPace:1,foundingCouncil:1};
function landing(extra={}){return G.newLanding(824201,{...opts,...extra})}
function founded(extra={}){const s=landing(extra),map=G.campaignMap(s),r=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id,councilChoice:0});assert.equal(r.error,'');return r.state}
test('new-world first-hour camp is finite; same gates, unchanged wolves and safe first gate',()=>{
 const a=founded({firstHour:0}),b=founded({firstHour:1}),map=G.campaignMap(b),g=G.geometryOf(b),home=b.cities[0].tile;
 assert.deepEqual(a.gateSites,b.gateSites);assert.equal(a.frontierSites.length,b.frontierSites.length);assert.deepEqual(a.frontierSites[0],b.frontierSites[0]);
 const gates=map.filter(t=>t.site).sort((a,b)=>g.distance(home,a.i)-g.distance(home,b.i));const raid=b.frontierSites.find(q=>q.type==='frontier-raider');
 assert(g.distance(raid.tile,gates[0].i)>=3);assert.equal(raid.hp,60);
 assert.equal(firstHourEnabled({...b,singleCity:1}),false);assert.equal(firstHourEnabled({...b,chronoJump:{trial:'closing-gate-v1'}}),false);
});
test('first combat chart clears exactly once, consumes same-type aftermath, never grants parley reward',()=>{
 const s=G.clone(founded({firstHour:1})),q=s.frontierSites[0],logs=[];q.hp=0;q.cleared={by:'player',turn:s.turn,method:'parley'};
 assert.equal(firstHourCombatChart(s,q,G.reveal,m=>logs.push(m)),false);delete q.cleared.method;
 const before=s.explored.length,food=s.cities[0].food;assert(firstHourCombatChart(s,q,G.reveal,m=>logs.push(m)));assert.equal(logs.length,1);
 assert(s.explored.length>before||s.cities[0].food===food+4);
 const copy=JSON.stringify(s);assert(!firstHourCombatChart(s,q,G.reveal,m=>logs.push(m)));assert.equal(JSON.stringify(s),copy);rememberFrontierAftermath(s,q);assert(!s.deferredFrontier);
});
test('growing one developed capital provides an early crossroads without inventing settlers or research',()=>{
 const s=G.clone(founded({firstHour:1}));s.turn=11;s.cities[0].pop=3;s.cities[0].buildings=['granary'];
 const legacy=G.clone(s);delete legacy.firstHour;openingMilestones(legacy,G.PROJECTS);assert(!legacy.fieldFinds.some(q=>q.kind==='crossroads'));
 openingMilestones(s,G.PROJECTS);assert(s.fieldFinds.some(q=>q.kind==='crossroads'));assert.equal(s.cities.length,1);assert.equal(s.units.filter(q=>q.type==='settler').length,0);
});
test('first trail mark requires all three actual accomplishments; earns once, survives later demolition, visible in existing saga',()=>{
 const s=G.clone(founded({firstHour:1})),q=s.frontierSites[0],log=[];
 s.cities[0].buildings=['granary'];q.hp=0;q.cleared={by:'player',turn:s.turn};assert.equal(firstHourStatus(s).done,2);assert(!updateFirstHour(s,m=>log.push(m)));
 s.expeditions=[{world:'atlantis',turn:s.turn}];assert(updateFirstHour(s,m=>log.push(m)));assert.equal(firstHourStatus(s).done,3);assert.deepEqual(firstHourMarks(s),['project:first-expedition-trail']);assert(parallelMarks(s,'stranded').includes('project:first-expedition-trail'));
 s.cities[0].buildings=[];assert(firstHourStatus(s).mark);assert.equal(firstHourStatus(s).done,3);assert(!updateFirstHour(s,m=>log.push(m)));assert.equal(log.length,1);
 const a=beginSaga(G,G.commit(G.newArchive(s.seed,true,opts),G.freeze(s)),{parallel:true,duration:'marathon'}).archive;assert.match(sagaHtml(G,a,sagaProgress(G,a)),/First expedition trail · 3\/3/);
});
