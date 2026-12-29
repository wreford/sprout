import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {experimentSettings,shardPlan,summaryAccumulator,runExperiment,compareExperiments} from './simulation-experiment.mjs';
import {simulationSlices} from './simulation-pool.js';
test('arbitrary shards cross 128-seed boundaries without changing global seeds or mixed-policy phase',()=>{
 const s=experimentSettings({seed:'1000',seeds:'1000',shard:'63',workers:'2'}),plans=[...shardPlan(s)];
 assert.equal(plans.reduce((n,p)=>n+p.count,0),1000);
 for(const p of plans){
  assert(p.seedOffset+p.count<=128);assert.equal(p.seed+p.seedOffset*991,s.seed+p.start*991);
  assert.equal(p.seedOffset%4,p.start%4);
  const slices=simulationSlices({...s,seedOffset:p.seedOffset,games:p.count});
  assert.equal(slices[0].seedOffset,p.seedOffset);assert.equal(slices.reduce((n,x)=>n+x.seeds,0),p.count)
 }
 assert.throws(()=>experimentSettings({seed:'2147483647',seeds:'2'}),/Seed range/);
 assert.equal(experimentSettings({driver:'watch'}).mode,'cached');assert.equal(experimentSettings({}).driver,'economy');
 assert.throws(()=>experimentSettings({driver:'watch',mode:'simd'}),/Unknown backend/);
 assert.deepEqual(plans.slice(0,4).map(p=>[p.start,p.count,p.seedOffset]),[[0,63,0],[63,63,63],[126,2,126],[128,63,0]])
});
test('summary keeps censored and stalled attempts out of completed victory, turn and technology distributions',()=>{
 const a=summaryAccumulator();a.add({timing:{wallMs:1000,workerMs:1700},rows:[
  {policy:'balanced',completed:true,played:30,techs:9,victory:'Heritage victory',ending:{kind:'won'}},
  {policy:'balanced',completed:true,played:79,techs:12,victory:'A rival claims the era',ending:{kind:'rival',limit:true}},
  {policy:'balanced',completed:false,played:20,techs:2,victory:'In progress',stopReason:'turn-limit'},
  {policy:'balanced',completed:false,played:5,techs:0,victory:'In progress',stopReason:'stalled'}
 ]});
 const r=a.result(),p=r.policies.balanced;
 assert.equal(r.attempted,4);assert.equal(r.completed,2);assert.equal(r.turnLimited,1);assert.equal(r.stalled,1);
 assert.equal(p.winRateAmongCompleted,.5);assert.equal(p.gameDeadlineEnds,1);assert.deepEqual(p.completedTurns.histogram,{30:1,79:1});assert.equal(p.completedTechs.min,9);assert.equal(p.limitedTechs.min,2);
 assert.equal(r.playedTurns,134);assert.equal(r.wallTurnsPerSecond,134)
});
test('real worker-backed CLI shards resume, reject changed settings and corruption, and compare identical seeds across backends',async()=>{
 const path=await mkdtemp(join(tmpdir(),'atlas-experiment-test-')),a=join(path,'a'),b=join(path,'b'),w=join(path,'watch');
 try{
  const s=experimentSettings({seed:'824199',seeds:'3',shard:'2',turns:'1',mode:'cached'});
  const first=await runExperiment(a,s,{maxShards:1,log:()=>{}});assert.equal(first.attempted,2);assert.equal(first.turnLimited,2);assert.equal(first.completed,0);
  const before=await readFile(join(a,'shard-000000-002.json'),'utf8');
  const r=await runExperiment(a,s,{log:()=>{}});assert.equal(r.attempted,3);assert.equal(r.completed,0);assert.equal(r.turnLimited,3);
  assert.equal(await readFile(join(a,'shard-000000-002.json'),'utf8'),before,'resume did not repeat or rewrite finished shard');
  const manifest=JSON.parse(await readFile(join(a,'experiment.json'),'utf8'));assert.equal(manifest.identity.ruleSha256.length,64);assert.equal(manifest.identity.buildSha256.length,64);
  await assert.rejects(runExperiment(a,{...s,seeds:4},{log:()=>{}}),/Resume refused/);
  const s2={...s,shard:3,workers:2,mode:'simd'};
  await runExperiment(b,s2,{log:()=>{}});const compared=await compareExperiments(a,b);assert.deepEqual([compared.matched,compared.different,compared.onlyA,compared.onlyB],[3,0,0,0]);
  await runExperiment(w,{...s,driver:'watch'},{log:()=>{}});await assert.rejects(compareExperiments(a,w),/Different simulation drivers/);
  const drivers=await compareExperiments(a,w,{allowDrivers:true});assert.equal(drivers.driverMatch,false);assert.equal(drivers.matched+drivers.different,3);assert.equal(drivers.onlyA+drivers.onlyB,0);
  const broken=JSON.parse(before);broken.rows[0].hash='tampered';await writeFile(join(a,'shard-000000-002.json'),JSON.stringify(broken));
  await assert.rejects(runExperiment(a,s,{log:()=>{}}),/checksum/);
 }finally{await rm(path,{recursive:true,force:true})}
});

test('CLI long caps are explicit, default historical cap is unchanged, and adaptive only belongs to Watch',()=>{
 const a=experimentSettings({pace:'marathon','campaign-limit':'120'});assert.equal(a.turns,120);assert(!a.longCampaign);
 for(const turns of [480,800]){const s=experimentSettings({turns:String(turns),driver:'watch'});assert.equal(s.turns,turns);assert.equal(s.longCampaign,true)}
 assert.throws(()=>experimentSettings({turns:'801'}),/External turn cap/);
 assert.throws(()=>experimentSettings({adaptive:true}),/Adaptive spending requires/);
 assert.equal(experimentSettings({driver:'watch',adaptive:true}).adaptive,true);
});
