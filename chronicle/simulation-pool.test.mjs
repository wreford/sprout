import test from 'node:test';
import assert from 'node:assert/strict';
import {Worker} from 'node:worker_threads';
import {readFileSync} from 'node:fs';
import {simulationSlices,simulationWorkerLimit,startSimulationPool} from './simulation-pool.js';
import {switchPage} from './build-release.mjs';

const entry=new URL('./simulation-worker.js',import.meta.url).href;
const source=readFileSync(new URL('./game.sp',import.meta.url),'utf8');
const workerCode=`const {parentPort,workerData}=require('node:worker_threads');
globalThis.self={postMessage:m=>parentPort.postMessage(m)};
globalThis.fetch=async()=>({ok:true,text:async()=>workerData.source});
import(workerData.entry).then(()=>parentPort.on('message',data=>self.onmessage({data}))).catch(e=>{throw e});`;
function makeFactory(){
 const made=[],closed=[],ended=[];
 return {made,closed,ended,createWorker(){
  const w=new Worker(workerCode,{eval:true,workerData:{entry,source}}),id=w.threadId;
  const a={onmessage:null,onerror:null,onmessageerror:null,postMessage:m=>w.postMessage(m),terminate(){closed.push(id);const p=w.terminate();ended.push(p);return p}};
  w.on('message',data=>a.onmessage?.({data}));w.on('error',e=>a.onerror?.(e));w.on('messageerror',e=>a.onmessageerror?.(e));made.push(id);return a
 }}
}
test('worker counts are deliberate and size bounded; slices cover exactly the originally requested seeds',()=>{
 assert.equal(simulationWorkerLimit('huge'),2);assert.equal(simulationWorkerLimit('grand'),2);assert.equal(simulationWorkerLimit('compact'),4);assert.equal(simulationWorkerLimit('compact','gpu'),1);
 assert.throws(()=>simulationSlices({games:8,size:'huge',workers:4}),/Choose 1–2/);
 assert.throws(()=>simulationSlices({games:8,mode:'gpu',workers:2}),/Choose 1–1/);
 assert.deepEqual(simulationSlices({games:5,workers:2,policy:'paired'}),[{seedOffset:0,seeds:3,games:12},{seedOffset:3,seeds:2,games:8}]);
 assert.equal(simulationSlices({games:1,workers:4}).length,1);
 assert.equal(simulationSlices({games:128,size:'huge',workers:2}).reduce((n,s)=>n+s.seeds,0),128);
 assert.equal(simulationSlices({games:8}).length,1);
});
async function run(settings,workers){
 const f=makeFactory(),progress=[];
 const batch=startSimulationPool({...settings,workers},{createWorker:f.createWorker,onProgress:p=>progress.push(p)});
 const result=await batch.promise;await Promise.all(f.ended);
 assert.equal(new Set(f.made).size,workers);
 assert.equal(f.closed.length,workers);
 assert.equal(result.workers,workers);
 assert.equal(result.turnsPerSecond,result.totalTurns*1000/result.totalMs);
 assert(result.workerMs>0&&result.totalMs>0);
 assert.equal(progress.at(-1).done,result.games);
 assert.equal(progress.at(-1).turns,result.totalTurns);
 assert.deepEqual(progress.at(-1).results,result.results);
 for(let i=1;i<progress.length;i++)assert(progress[i].done>=progress[i-1].done);
 for(const p of progress){const keys=p.results.map(r=>r.seed*10+['balanced','expansion','science','industry'].indexOf(r.policy));assert.deepEqual(keys,keys.slice().sort((a,b)=>a-b))}
 console.log('Real independent workers:',JSON.stringify({workers,policy:settings.policy,turns:result.totalTurns,wallMs:Math.round(result.totalMs),workerElapsedSumMs:Math.round(result.workerMs),hashes:result.results.map(r=>r.hash)}));
 return result
}
test('real browser worker entry in independent Node threads: serial and parallel mixed seeds have exact same whole states',async()=>{
 const settings={games:3,seed:824199,turns:1,mode:'cached',policy:'mixed',includeState:true};
 const serial=await run(settings,1),parallel=await run(settings,2);
 assert.deepEqual(parallel.results,serial.results);
 assert.deepEqual(parallel.results.map(r=>r.policy),['balanced','expansion','science']);
 assert.equal(parallel.totalTurns,serial.totalTurns);assert.equal(parallel.rankings,serial.rankings);
});
test('paired seeds stay together and both actual worker counts reproduce all four policies in order',async()=>{
 const settings={games:2,seed:824199,turns:1,mode:'simd',policy:'paired',campaign:true,includeState:true};
 const a=await run(settings,1),b=await run(settings,2);
 assert.deepEqual(a.results,b.results);assert.equal(b.rankings,2*285);
 assert.deepEqual(b.results.map(r=>r.policy),['balanced','expansion','science','industry','balanced','expansion','science','industry']);
});
test('cancel terminates every active real thread before any further progress and rejects with AbortError',async()=>{
 const f=makeFactory();let count=0;
 const batch=startSimulationPool({games:4,workers:2,turns:25,size:'huge',policy:'mixed'},{createWorker:f.createWorker,onProgress:()=>count++});
 const caught=assert.rejects(batch.promise,{name:'AbortError'});batch.cancel();await caught;await Promise.all(f.ended);await new Promise(r=>setTimeout(r,30));
 assert.equal(f.made.length,2);assert.deepEqual(f.closed,f.made);assert.equal(count,0);
});
test('out-of-order completion remains sorted and an error closes all workers',async()=>{
 const settings={games:2,workers:2,seed:2,policy:'mixed'};
 const made=[],closed=[],progress=[];
 const make=()=>{const w={postMessage(){},terminate(){closed.push(this)}};made.push(w);return w};
 const batch=startSimulationPool(settings,{createWorker:make,onProgress:p=>progress.push(p)});
 const makeResult=(seed,policy)=>({games:1,seedCount:1,totalTurns:1,totalMs:2,results:[{seed,policy,hash:String(seed)}],stats:{calls:1}});
 made[1].onmessage({data:{type:'done',result:makeResult(993,'expansion')}});
 made[0].onmessage({data:{type:'done',result:makeResult(2,'balanced')}});
 const r=await batch.promise;assert.deepEqual(r.results.map(x=>x.seed),[2,993]);assert.equal(r.stats.calls,2);assert.equal(closed.length,2);
 const err=startSimulationPool(settings,{createWorker:make});const failure=assert.rejects(err.promise,/wrong rule/);made[2].onmessage({data:{type:'error',message:'wrong rule'}});await failure;assert.equal(closed.length,4);
});
test('pool helper and worker are switched together in the immutable deployment entry',()=>{
 const html=readFileSync(new URL('./simulation.html',import.meta.url),'utf8');
 const page=switchPage(html,'r999-test','simulation',{files:{'simulation-pool.js':{},'simulation-worker.js':{}}});
 assert.match(page,/href="releases\/r999-test\/simulation-pool.js"/);
 assert.match(page,/new Worker\("\.\/releases\/r999-test\/simulation-worker.js"/);
 assert.match(page,/id="workers"><option value="1" selected/);
 assert.match(page,/openingPace:1/);assert.match(page,/settings.openingPace/);
 assert.match(page,/Wall turns\/sec/);assert.match(page,/Worker elapsed \(sum\)/);
});

test('long worker reports actual turn progress before completing a game and Stop terminates the active thread',async()=>{
 const f=makeFactory(),progress=[];
 let batch;
 batch=startSimulationPool({games:1,workers:1,turns:480,longCampaign:true,campaign:true,driver:'watch',mode:'cached',size:'compact',rivals:1,pace:'standard'},{createWorker:f.createWorker,onProgress:p=>{progress.push(p);if(p.active.length)batch.cancel()}});
 await assert.rejects(batch.promise,{name:'AbortError'});await Promise.all(f.ended);
 assert.equal(progress.length,1);assert.equal(progress[0].done,0);assert.equal(progress[0].turns,1);assert.equal(progress[0].active[0].played,1);assert.equal(progress[0].active[0].limit,480);assert.deepEqual(progress[0].results,[]);
 assert.deepEqual(f.closed,f.made);
});
