// Independent seed slices: no game state is shared between workers. A paired
// seed always stays together, so its four policies reuse exactly one map.
const POLICIES=['balanced','expansion','science','industry'];
export function simulationWorkerLimit(size='compact',mode='simd'){
 // GPU is one device/queue per run. Do not multiply device allocations.
 // Grand/Huge worlds may hold much more state, so permit at most two workers.
 return mode==='gpu'?1:['grand','huge'].includes(size)?2:4
}
export function simulationSlices(settings){
 const seeds=Math.max(1,Math.min(128,Math.trunc(settings.games??8)));
 const requested=Number(settings.workers??1),limit=simulationWorkerLimit(settings.size,settings.mode);
 if(!Number.isFinite(seeds)||!Number.isInteger(requested)||requested<1||requested>limit)throw Error('Choose 1–'+limit+' workers for this world and backend.');
 const workers=Math.min(seeds,requested),perSeed=settings.policy==='paired'?4:1;
 let offset=settings.seedOffset??0;
 if(!Number.isInteger(offset)||offset<0||offset+seeds>128)throw Error('Invalid seed slice');
 return Array.from({length:workers},(_,i)=>{
  const count=Math.floor(seeds/workers)+(i<seeds%workers?1:0),slice={seedOffset:offset,seeds:count,games:count*perSeed};
  offset+=count;return slice
 })
}
const sum=(rows,key)=>rows.reduce((a,b)=>a+(Number(b[key])||0),0);
const distinct=(rows,key)=>[...new Set(rows.flatMap(r=>String(r[key]||'').split(' / ').filter(Boolean)))].join(' / ');
function mergedStats(rows){
 const all=rows.map(r=>r.stats||{}),keys=new Set(all.flatMap(s=>Object.keys(s))),out={};
 for(const key of keys)if(all.every(s=>typeof s[key]==='number')&&key!=='version')out[key]=sum(all,key);
 else out[key]=all[0][key];
 return out
}
function checkRows(part,slice,settings,complete=false){
 const rows=part.results,perSeed=settings.policy==='paired'?4:1,first=slice.seedOffset*perSeed;
 if(!Array.isArray(rows)||rows.length>slice.games||(complete&&rows.length!==slice.games))throw Error('Incomplete or invalid simulation worker result.');
 for(const [i,row] of rows.entries()){
  const expectedSeed=(settings.seed??824199)+Math.floor((first+i)/perSeed)*991;
  const expectedPolicy=['mixed','paired'].includes(settings.policy??'mixed')?POLICIES[(first+i)%4]:settings.policy;
  if(row.seed!==expectedSeed||row.policy!==expectedPolicy)throw Error('Simulation worker changed seed order or strategy.');
 }
}
export function mergeSimulationResults(parts,slices,settings,wallMs){
 if(parts.length!==slices.length||!parts.length)throw Error('Incomplete simulation batch.');
 for(let i=0;i<parts.length;i++){
  const part=parts[i],slice=slices[i];checkRows(part,slice,settings,true);
  if(part.seedCount!==slice.seeds||part.games!==slice.games)throw Error('Simulation worker changed batch size.');
 }
 const totalTurns=sum(parts,'totalTurns'),totalMs=Math.max(wallMs,.001),results=parts.flatMap(r=>r.results);
 return {...parts[0],workers:parts.length,seedCount:sum(parts,'seedCount'),games:sum(parts,'games'),totalTurns,results,totalMs,
  turnsPerSecond:totalTurns*1000/totalMs,
  // These are sums of measured elapsed durations inside each worker, not CPU
  // profiling measurements. They may overlap and exceed the wall-clock time.
  workerMs:sum(parts,'totalMs'),initMs:sum(parts,'initMs'),setupMs:sum(parts,'setupMs'),kernelMs:sum(parts,'kernelMs'),validationMs:sum(parts,'validationMs'),simulationMs:sum(parts,'simulationMs'),rankings:sum(parts,'rankings'),
  backend:distinct(parts,'backend'),device:distinct(parts,'device'),fallback:[...new Set(parts.flatMap(r=>r.fallback||[]))],stats:mergedStats(parts)}
}
// Browser Worker has onmessage/onerror/terminate; tests use an adapter over
// real Node worker_threads. Each slice uses the same independently loaded
// simulation-worker.js entry and original Sprout source.
export function startSimulationPool(settings,{createWorker,onProgress=()=>{},now=()=>performance.now()}={}){
 const slices=simulationSlices(settings),start=now(),workers=[],parts=new Array(slices.length),progress=slices.map(()=>({done:0,turns:0,results:[],active:null}));
 const gameCount=slices.reduce((n,s)=>n+s.games,0);let active=true,resolve,reject,finished=0;
 const promise=new Promise((ok,fail)=>{resolve=ok;reject=fail});
 function close(){active=false;for(const w of workers){w.onmessage=w.onerror=w.onmessageerror=null;try{w.terminate()}catch{}}}
 function fail(error){if(!active)return;close();reject(error instanceof Error?error:new Error(String(error)))}
 function report(){
  const done=sum(progress,'done'),turns=sum(progress,'turns');
  // Even if workers finish out of order, visible rows always follow their
  // original deterministic positions. No completed seed is counted twice.
  onProgress({done,games:gameCount,turns,results:progress.flatMap(p=>p.results),active:progress.flatMap(p=>p.active?[p.active]:[])})
 }
 try{
  for(const [i,slice] of slices.entries()){
   if(!active)break;
   const w=createWorker();workers.push(w);
   w.onerror=e=>fail(new Error(e?.message||'Simulation worker failed'));
   w.onmessageerror=()=>fail(new Error('Simulation worker sent unreadable data'));
   w.onmessage=({data})=>{
    if(!active||parts[i])return;
    try{
     if(data.type==='progress'){
      checkRows(data,slice,settings);
      if(data.done!==data.results.length||data.done<progress[i].done||data.turns<progress[i].turns)throw Error('Invalid worker progress.');
      progress[i]={done:data.done,turns:data.turns,results:data.results,active:null};report()
     }else if(data.type==='turn-progress'){
      const previous=progress[i],a=data.active,perSeed=settings.policy==='paired'?4:1,index=slice.seedOffset*perSeed+previous.done;
      const expectedSeed=(settings.seed??824199)+Math.floor(index/perSeed)*991,expectedPolicy=['mixed','paired'].includes(settings.policy??'mixed')?POLICIES[index%4]:settings.policy;
      const limit=Math.max(1,Math.min(800,Math.trunc(settings.turns??35)));
      if(settings.longCampaign!==true||data.done!==previous.done||data.games!==slice.games||data.turns!==previous.turns+1||!a||a.seed!==expectedSeed||a.policy!==expectedPolicy||a.limit!==limit||a.played!==(previous.active?.played??0)+1||a.played>limit)throw Error('Invalid worker turn progress.');
      progress[i]={...previous,turns:data.turns,active:a};report()
     }else if(data.type==='done'){
      const p=data.result;checkRows(p,slice,settings,true);parts[i]=p;
      progress[i]={done:p.games,turns:p.totalTurns,results:p.results,active:null};report();
      if(++finished===slices.length){const result=mergeSimulationResults(parts,slices,settings,now()-start);close();resolve(result)}
     }else if(data.type==='error')fail(new Error(data.message||'Simulation worker failed'));
     else fail(new Error('Unknown simulation worker message'))
    }catch(e){fail(e)}
   };
   // seed stays fixed, offset selects the original map and mixed policy.
   // Only this slice's seed count runs inside the worker.
   const {workers:requested,...options}=settings;
   w.postMessage({...options,games:slice.seeds,seedOffset:slice.seedOffset})
  }
 }catch(e){fail(e)}
 return {promise,workers:slices.length,cancel(){if(active){const e=new Error('Simulation stopped');e.name='AbortError';fail(e)}}}
}
