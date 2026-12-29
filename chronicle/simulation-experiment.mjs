// Reproducible, offline campaign experiments. No game saves, no external I/O.
// node simulation-experiment.mjs --out /tmp/atlas-micro --seeds 8 --shard 4
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir,rename,readdir,unlink} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {Worker} from 'node:worker_threads';
import {execFileSync} from 'node:child_process';
import {releaseFiles} from './build-release.mjs';
import {startSimulationPool,simulationWorkerLimit} from './simulation-pool.js';
import {chronoDuration} from './chrono-jumps.js';
import {WORLD_SIZES} from './world-geometry.js';
const root=fileURLToPath(new URL('.',import.meta.url)),micro=chronoDuration('micro');
const sha=s=>createHash('sha256').update(s).digest('hex'),digest=v=>sha(JSON.stringify(v));
const policyNames=['balanced','expansion','science','industry'],stride=991,blockSize=128;
const exists=async path=>{try{await readFile(path);return true}catch(e){if(e.code==='ENOENT')return false;throw e}};
const readJSON=async path=>JSON.parse(await readFile(path,'utf8'));
const integer=(v,min,max,label)=>{const n=Number(v);if(!Number.isSafeInteger(n)||n<min||n>max)throw Error(label+' must be an integer from '+min+' to '+max);return n};
const choice=(value,options,label)=>{if(!options.includes(value))throw Error('Unknown '+label+': '+value);return value};
export function experimentSettings(v={}){
 const driver=choice(v.driver??'economy',['economy','watch'],'driver'),size=choice(v.size??micro.size,Object.keys(WORLD_SIZES),'world size'),mode=choice(v.mode??(driver==='watch'?'cached':'simd'),driver==='watch'?['cached','uncached']:['simd','gpu','cached','uncached','js'],'backend');
 const seed=integer(v.seed??824199,0,2147483647,'Starting seed'),seeds=integer(v.seeds??8,1,1000000,'Seeds');
 if(seed+(seeds-1)*stride>2147483647)throw Error('Seed range exceeds the supported positive signed 32-bit seed space.');
 const pace=choice(v.pace??micro.pace,['standard','marathon'],'pace'),campaignTurnLimit=integer(v['campaign-limit']??micro.turnLimit,80,200,'Campaign limit');
 if(![80,100,120,150,200].includes(campaignTurnLimit))throw Error('Campaign limit must be one of 80,100,120,150,200.');
 const turns=integer(v.turns??Math.min(120,campaignTurnLimit*(pace==='marathon'?4:1)),1,800,'External turn cap');
 const longCampaign=turns>120;
 if(v.adaptive&&driver!=='watch')throw Error('Adaptive spending requires --driver watch');
 if(v['science-route']&&(!v.adaptive||driver!=='watch'))throw Error('Science route requires --driver watch --adaptive');
 return {seed,seeds,driver,...(v.adaptive?{adaptive:true}:{}),...(v['science-route']?{scienceRoute:true}:{}),shard:integer(v.shard??4,1,128,'Shard seeds'),workers:integer(v.workers??1,1,simulationWorkerLimit(size,mode),'Workers'),size,rivals:integer(v.rivals??Math.min(micro.rivals,WORLD_SIZES[size].maxRivals),1,WORLD_SIZES[size].maxRivals,'Rivals'),pace,campaign:true,scenario:choice(v.scenario??'random',['random','river','navigation','maritime','industry','frontier','gateway','sandbox'],'scenario'),campaignTurnLimit,turns,...(longCampaign?{longCampaign:true}:{}),policy:choice(v.policy??'mixed',['mixed','paired',...policyNames],'policy'),mode,culture:!v['no-culture'],encounters:!v['no-encounters'],openingPace:v['legacy-opening']?0:1,tacticalRules:v['legacy-tactics']?1:2}
}
export function* shardPlan(settings){
 for(let start=0;start<settings.seeds;){
  const block=Math.floor(start/blockSize)*blockSize,seedOffset=start-block;
  const count=Math.min(settings.shard,settings.seeds-start,blockSize-seedOffset);
  yield {start,count,seed:settings.seed+block*stride,seedOffset};
  start+=count
 }
}
function shardName(p){return 'shard-'+String(p.start).padStart(6,'0')+'-'+String(p.count).padStart(3,'0')+'.json'}
function verifyRows(rows,plan,settings){
 const paired=settings.policy==='paired',per=paired?4:1;
 if(!Array.isArray(rows)||rows.length!==plan.count*per)throw Error('Unexpected shard result count');
 for(let i=0;i<rows.length;i++){
  const r=rows[i],index=plan.start+Math.floor(i/per),expected=paired?policyNames[i%4]:settings.policy==='mixed'?policyNames[index%4]:settings.policy;
  if(r.seedIndex!==index||r.seed!==settings.seed+index*stride||r.policy!==expected||typeof r.hash!=='string'||typeof r.completed!=='boolean'||!Number.isInteger(r.played)||r.played<0||r.played>settings.turns)throw Error('Invalid seed, policy or outcome at index '+index);
  if(r.completed!==(r.stopReason==='campaign-ended')||r.completed!==(r.victory!=='In progress'))throw Error('Inconsistent completion at index '+index)
 }
}
async function identity(){
 const files=await releaseFiles(root),hashes={};for(const name of files)hashes[name]=sha(await readFile(join(root,name)));
 let gitCommit='unknown';try{gitCommit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim()}catch{}
 return {ruleSha256:hashes['game.sp'],buildSha256:digest(hashes),cliSha256:sha(await readFile(fileURLToPath(import.meta.url))),gitCommit,runtimeFiles:Object.keys(hashes).length}
}
async function atomicJSON(path,data){
 const temp=path+'.tmp-'+process.pid;await writeFile(temp,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
 try{await rename(temp,path)}catch(e){await unlink(temp).catch(()=>{});throw e}
}
export async function openExperiment(out,settings){
 await mkdir(out,{recursive:true});const path=join(out,'experiment.json'),id=await identity(),configHash=digest(settings);
 if(await exists(path)){
  const m=await readJSON(path);
  if(m.schema!==1||m.configHash!==configHash||digest(m.settings)!==configHash||m.identity?.ruleSha256!==id.ruleSha256||m.identity?.buildSha256!==id.buildSha256||m.identity?.cliSha256!==id.cliSha256)throw Error('Resume refused: rules, runtime, CLI or settings differ. Choose a new output directory.');
  return m
 }
 const manifest={schema:1,createdAt:new Date().toISOString(),identity:id,settings,configHash,seedSchedule:{stride,blockSize,first:settings.seed,last:settings.seed+(settings.seeds-1)*stride},scope:'Single-world campaign outcome; not a six-world saga traversal.'};
 await writeFile(path,JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});return manifest
}
async function loadShard(out,manifest,plan){
 const path=join(out,shardName(plan));if(!await exists(path))return null;
 const record=await readJSON(path);
 if(record.configHash!==manifest.configHash||record.buildSha256!==manifest.identity.buildSha256||digest(record.plan)!==digest(plan)||digest(record.rows)!==record.rowsSha256)throw Error('Shard checksum or metadata mismatch: '+shardName(plan));
 verifyRows(record.rows,plan,manifest.settings);return record
}
const browserEntry=new URL('./simulation-worker.js',import.meta.url).href;
const workerCode=`const {parentPort,workerData}=require('node:worker_threads');
globalThis.self={postMessage:m=>parentPort.postMessage(m)};
globalThis.fetch=async url=>{if(!url.href.includes('/game.sp?'))throw Error('Unexpected worker fetch');return {ok:true,text:async()=>workerData.source}};
import(workerData.entry).then(()=>parentPort.on('message',data=>self.onmessage({data}))).catch(e=>{throw e});`;
export function nodeWorkerFactory(source,ended=[]){
 return ()=>{
  const worker=new Worker(workerCode,{eval:true,workerData:{source,entry:browserEntry}});
  const wrapper={onmessage:null,onerror:null,onmessageerror:null,postMessage:m=>worker.postMessage(m),terminate(){const p=worker.terminate();ended.push(p);return p}};
  worker.on('message',data=>wrapper.onmessage?.({data}));worker.on('error',e=>wrapper.onerror?.(e));worker.on('messageerror',e=>wrapper.onmessageerror?.(e));worker.on('exit',code=>wrapper.onerror?.(new Error('Simulation worker exited before result: '+code)));
  return wrapper
 }
}
function count(map,key){map[key]=(map[key]??0)+1}
function dist(hist){const entries=Object.entries(hist).map(([k,v])=>[Number(k),v]).sort((a,b)=>a[0]-b[0]),n=entries.reduce((a,b)=>a+b[1],0);if(!n)return null;let sum=0,p50=entries[0][0],seen=0;for(const [x,c] of entries){sum+=x*c;if(seen<Math.ceil(n/2))p50=x;seen+=c}return {n,min:entries[0][0],median:p50,max:entries.at(-1)[0],mean:Math.round(sum/n*10)/10,histogram:hist}}
export function summaryAccumulator(){
 const totals={attempted:0,completed:0,turnLimited:0,stalled:0,playedTurns:0,shards:0,wallMs:0,workerMs:0},policies={};
 return {add(record){
  totals.shards++;totals.wallMs+=record.timing.wallMs;totals.workerMs+=record.timing.workerMs;
  for(const r of record.rows){
   const p=policies[r.policy]??={attempted:0,completed:0,turnLimited:0,stalled:0,playerWins:0,rivalWins:0,defeats:0,gameDeadlineEnds:0,outcomes:{},completedTurns:{},completedTechs:{},limitedTurns:{},limitedTechs:{}};
   totals.attempted++;p.attempted++;totals.playedTurns+=r.played;
   if(r.completed){
    totals.completed++;p.completed++;count(p.outcomes,r.victory);count(p.completedTurns,r.played);count(p.completedTechs,r.techs);
    if(r.ending?.kind==='won')p.playerWins++;else if(r.ending?.kind==='defeat')p.defeats++;else if(r.ending?.kind==='rival')p.rivalWins++;
    if(r.ending?.limit||r.victory.includes('Era completed'))p.gameDeadlineEnds++
   }else if(r.stopReason==='stalled'){totals.stalled++;p.stalled++}
   else{totals.turnLimited++;p.turnLimited++;count(p.limitedTurns,r.played);count(p.limitedTechs,r.techs)}
  }
 },result(){return {...totals,wallTurnsPerSecond:totals.playedTurns*1000/Math.max(1,totals.wallMs),policies:Object.fromEntries(Object.entries(policies).map(([k,p])=>[k,{...p,winRateAmongCompleted:p.completed?p.playerWins/p.completed:null,completedTurns:dist(p.completedTurns),completedTechs:dist(p.completedTechs),limitedTurns:dist(p.limitedTurns),limitedTechs:dist(p.limitedTechs)}]))}}}
}
export async function runExperiment(out,settings,{maxShards=Infinity,log=console.log,runPool=startSimulationPool}={}){
 const manifest=await openExperiment(out,settings),source=await readFile(join(root,'game.sp'),'utf8'),summary=summaryAccumulator();
 if(sha(source)!==manifest.identity.ruleSha256)throw Error('Rules changed after manifest creation');
 let newShards=0;
 for(const plan of shardPlan(settings)){
  let record=await loadShard(out,manifest,plan);
  if(!record){
   if(newShards>=maxShards)break;
   const ended=[],batch=runPool({...settings,seed:plan.seed,seedOffset:plan.seedOffset,games:plan.count,includeState:false},{createWorker:nodeWorkerFactory(source,ended),onProgress:p=>{if(settings.longCampaign&&p.active?.some(a=>a.played===1||a.played%25===0))log('Shard '+plan.start+' · '+p.done+'/'+p.games+' finished · '+p.turns+' actual turns · '+p.active.map(a=>'seed '+a.seed+': '+a.played+'/'+a.limit).join(', '))}});
   const cancel=()=>batch.cancel();process.once('SIGINT',cancel);process.once('SIGTERM',cancel);
   let r;try{r=await batch.promise}finally{process.removeListener('SIGINT',cancel);process.removeListener('SIGTERM',cancel);await Promise.all(ended)}
   const per=settings.policy==='paired'?4:1,rows=r.results.map((row,i)=>({...row,seedIndex:plan.start+Math.floor(i/per)}));verifyRows(rows,plan,settings);
   record={schema:1,configHash:manifest.configHash,buildSha256:manifest.identity.buildSha256,plan,rows,rowsSha256:digest(rows),timing:{wallMs:r.totalMs,workerMs:r.workerMs,turns:r.totalTurns,kernelMs:r.kernelMs,rankings:r.rankings,backend:r.backend,fallback:r.fallback}};
   await atomicJSON(join(out,shardName(plan)),record);newShards++;
   log('Shard '+plan.start+'–'+(plan.start+plan.count-1)+': '+rows.filter(q=>q.completed).length+'/'+rows.length+' campaign outcomes · '+r.totalTurns+' turns · '+(r.totalMs/1000).toFixed(1)+'s')
  }else log('Verified existing '+shardName(plan));
  summary.add(record)
 }
 const result={schema:1,configHash:manifest.configHash,identity:manifest.identity,settings,requestedCampaigns:settings.seeds*(settings.policy==='paired'?4:1),...summary.result()};
 await atomicJSON(join(out,'summary.json'),result);return result
}
async function* readRows(out,manifest){
 for(const p of shardPlan(manifest.settings)){const record=await loadShard(out,manifest,p);if(record)yield*record.rows}
}
export async function compareExperiments(a,b,{allowDrivers=false}={}){
 const ma=await readJSON(join(a,'experiment.json')),mb=await readJSON(join(b,'experiment.json'));
 const da=ma.settings.driver??'economy',db=mb.settings.driver??'economy',driverMatch=da===db;
 if(!driverMatch&&!allowDrivers)throw Error('Different simulation drivers. Use --compare-drivers for an outcome comparison, not a determinism test.');
 const semantic=({workers,shard,mode,driver,...settings})=>settings;
 if(digest(semantic(ma.settings))!==digest(semantic(mb.settings)))throw Error('Compare requires the same seeds, policies and campaign settings (worker count/backend/shards may differ).');
 const x=readRows(a,ma),y=readRows(b,mb),key=r=>r.seedIndex*4+(ma.settings.policy==='paired'?policyNames.indexOf(r.policy):0);
 let p=await x.next(),q=await y.next(),matched=0,different=0,onlyA=0,onlyB=0,sameEnding=0,aCompleted=0,bCompleted=0,aWins=0,bWins=0;const examples=[];
 while(!p.done||!q.done){
  if(q.done||!p.done&&key(p.value)<key(q.value)){onlyA++;p=await x.next();continue}
  if(p.done||key(q.value)<key(p.value)){onlyB++;q=await y.next();continue}
  if(p.value.victory===q.value.victory&&p.value.stopReason===q.value.stopReason)sameEnding++;if(p.value.completed)aCompleted++;if(q.value.completed)bCompleted++;if(p.value.ending?.kind==='won')aWins++;if(q.value.ending?.kind==='won')bWins++;
  if(p.value.hash===q.value.hash&&p.value.completed===q.value.completed&&p.value.stopReason===q.value.stopReason)matched++;
  else{different++;if(examples.length<20)examples.push({seed:p.value.seed,policy:p.value.policy,a:p.value.hash,b:q.value.hash,aOutcome:p.value.victory,bOutcome:q.value.victory})}
  p=await x.next();q=await y.next()
 }
 return {driverMatch,drivers:[da,db],comparisonKind:driverMatch?'same-driver determinism':'different-driver outcomes; hashes need not match',matched,different,onlyA,onlyB,sameEnding,aCompleted,bCompleted,aWins,bWins,examples,rulesMatch:ma.identity.ruleSha256===mb.identity.ruleSha256,buildMatch:ma.identity.buildSha256===mb.identity.buildSha256}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const {values:v}=parseArgs({options:Object.fromEntries([...['out','compare','seed','seeds','shard','workers','size','rivals','pace','scenario','campaign-limit','turns','policy','driver','mode','max-shards'].map(k=>[k,{type:'string'}]),...['no-culture','no-encounters','legacy-opening','legacy-tactics','adaptive','science-route','compare-drivers','help'].map(k=>[k,{type:'boolean'}])]),strict:true});
  if(v.help||!v.out){console.log('Usage: node simulation-experiment.mjs --out DIR [--seeds 8 --shard 4 --workers 1 --seed 824199 --policy mixed --driver economy --mode simd [--adaptive [--science-route] for Watch] --turns 80 (up to 800 with explicit value) --campaign-limit 80 --size compact --rivals 2 --pace standard --scenario random --max-shards N]\nResume with the same arguments; --out DIR --compare OTHER_DIR compares recorded state hashes.');if(!v.help)process.exitCode=1}
  else if(v.compare){const r=await compareExperiments(v.out,v.compare,{allowDrivers:v['compare-drivers']});console.log(JSON.stringify(r,null,2));if(r.driverMatch&&r.different||r.onlyA||r.onlyB)process.exitCode=2}
  else{const r=await runExperiment(v.out,experimentSettings(v),{maxShards:v['max-shards']===undefined?Infinity:integer(v['max-shards'],1,1000000,'Max shards')});console.log(JSON.stringify(r,null,2))}
 }catch(e){console.error(e.message);process.exitCode=e.name==='AbortError'?130:1}
}
