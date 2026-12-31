import test from 'node:test';import assert from 'node:assert/strict';
import {playRow,compare,percentile,timing,SEEDS,BOOSTS,TURNS} from './benchmark-huge.mjs';
const short=job=>playRow({seed:824201,boost:1,turns:[2,4],...job});
test('the Huge benchmark plays the real world, twelve rivals and 24 independent cities, and ends in the same state each time',async()=>{
 assert(SEEDS.length>=3);assert.deepEqual([BOOSTS,TURNS],[[1,10],[60,120]]);
 const a=await short({}),b=await short({worker:false,emitted:false}),ten=await short({boost:10,worker:false});
 assert.deepEqual(a.world,{hexes:6996,rivals:12,pace:'marathon',independentCities:24});
 assert.deepEqual(a.checkpoints.map(c=>[c.turns,c.turn,c.ended]),[[2,3,null],[4,5,null]]);
 assert.deepEqual(a.trail,b.trail);assert.equal(a.checkpoints[1].hash,b.checkpoints[1].hash);assert.notEqual(a.checkpoints[1].hash,ten.checkpoints[1].hash);
 // The real turn-worker.js on a second thread reached the page's own result from the start, turn 3 and turn 5.
 assert.deepEqual(a.worker.map(q=>q.turn),[1,2,3,4,5,6]);
 assert(compare({rows:[a]},{rows:[b]})[0].same);assert.equal(compare({rows:[a]},{rows:[ten]})[0].same,null);
 const changed={...b,trail:b.trail.map((h,i)=>i===2?'other':h)};assert.deepEqual(compare({rows:[a]},{rows:[changed]}).map(q=>[q.same,q.note]),[[false,'first different after 3 turns']]);
});
test('its times are nearest-rank, so p50 and p90 are turns that were played',()=>{
 const t=[5,1,4,2,3,10,9,8,7,6];assert.equal(percentile(t,.5),5);assert.equal(percentile(t,.9),9);assert.equal(percentile([7],.9),7);
 assert.deepEqual(timing(t),{turns:10,totalMs:55,firstMs:5,lastMs:6,p50Ms:5,p90Ms:9,slowestMs:10,lastTenAverageMs:5.5});
});

test('modern Huge benchmark uses the current city, encounter and economy rules, not the legacy baseline',async()=>{
 const {modernSettings}=await import('./benchmark-huge.mjs'),opts=modernSettings(1,'sandbox',7);
 assert.equal(opts.urbanSites,1);assert.equal(opts.riverTactics,1);assert.equal(opts.gearTreeMode,1);assert.equal(opts.frontierEncounters,1);assert.equal(opts.expandedArms,1);assert.equal(opts.expandedWorks,1);assert.equal(opts.openingPace,1);
 const a=await short({turns:[1],worker:false,modern:true});
 const b=await short({turns:[1],worker:false,modern:true,emitted:false});
 assert.equal(a.modern,true);assert.equal(a.trail[0].length,64);assert.deepEqual(a.trail,b.trail);
 assert(a.checkpoints[0].cpuMs>0);assert.equal(compare({rows:[{...a,modern:false}]},{rows:[b]})[0].same,null);
});
