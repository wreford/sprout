// The biggest world, measured the same way every time: 6,996 hexes, twelve rivals, Marathon,
// 24 independent cities, every civilization playing its whole turn through the real rules.
//
//   node benchmark-huge.mjs                          three seeds, 1x and 10x benefits, 60 and 120 turns
//   node benchmark-huge.mjs --out before.json        keep the rows
//   node benchmark-huge.mjs --against before.json    same rows again: every turn must match, then times
//   node benchmark-huge.mjs --seeds 824201 --boosts 1 --profile    where the time goes
//   node benchmark-huge.mjs --seeds 824201 --boosts 1 --memory     what it holds, with 100 turns of history as the page keeps
//
// Other choices: --turns 60,120  --focus balanced  --victory sandbox  --jobs 1  --no-worker  --no-emitted
// --modern enables current Watch mechanics (rather than the historical performance baseline).
// Each row has a process of its own. Use --jobs 1 for times worth quoting: rows run side by side slow
// each other down. State hashes do not depend on the machine or on how many run at once.
import {performance} from 'node:perf_hooks'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {Worker} from 'node:worker_threads'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {cpus,loadavg} from 'node:os'
import {PerformanceObserver} from 'node:perf_hooks'

const here=name=>new URL(name,import.meta.url),read=name=>readFileSync(here(name),'utf8')
export const SEEDS=[824201,23151,19681],BOOSTS=[1,10],TURNS=[60,120]
// The page asks for every file at one stamped address. Using the same one here gives each file one copy, as there.
const stamp=/turn-flow\.js(\?v=[^']+)/.exec(read('turn-worker.js'))?.[1]||''
const load=name=>import(here(name+stamp))
const sha=text=>createHash('sha256').update(text).digest('hex')
const sum=a=>a.reduce((x,y)=>x+y,0),ms=x=>Math.round(x*10)/10
// Nearest rank: always a turn that was really played.
export const percentile=(times,p)=>[...times].sort((a,b)=>a-b)[Math.max(0,Math.ceil(times.length*p)-1)]
export const settings=(boost,victory='sandbox')=>({id:'random',size:'huge',pace:'marathon',rivals:12,victory,pantheonStrength:boost,cityStateDensity:'dense',cityStateStrength:boost})
// Match the actual Watch start rules. The legacy baseline remains reproducible.
export const modernSettings=(boost,victory,moreWorlds)=>({...settings(boost,victory),expandedArms:1,expandedWorks:1,openingPace:1,expandedRoster:true,culture:true,peacefulRefit:1,patternGear:1,worldsmith:1,tacticalRules:2,pincerRules:1,regionalNames:1,openingArtisans:2,foundingCouncil:1,firstRuin:1,unityRules:1,deliberateEconomy:1,urbanSites:1,equipmentMode:1,gearTreeMode:1,wearableBuilds:1,riverNetworks:1,regionalClimate:1,riverStories:1,spacedGates:1,relicRecharge:1,classicErrands:1,frontierEncounters:1,frontierStories:1,frontierGuide:1,frontierParley:1,frontierPressure:1,frontierTactics:1,vaultGuardians:1,caravanRescue:1,battlefieldRules:1,riverTactics:1,legendaryRoutes:1,otherTraveller:1,worldLaws:1,rosterVersion:5,fieldCare:1,companionTravel:1,pavedRoads:1,mountainPass:1,fieldworks:1,sanctuaryStar:1,moreWorlds,guardianAid:1});
export const timing=times=>({turns:times.length,totalMs:Math.round(sum(times)),firstMs:ms(times[0]),lastMs:ms(times.at(-1)),p50Ms:ms(percentile(times,.5)),p90Ms:ms(percentile(times,.9)),slowestMs:ms(Math.max(...times)),lastTenAverageMs:ms(sum(times.slice(-10))/Math.min(10,times.length))})

const counts=s=>({
 player:{cities:s.cities.length,units:s.units.length,explored:s.explored.length,pacts:(s.cityStatePacts||[]).length},
 rivals:s.rivals.map(r=>({name:r.name,cities:r.cities.length,units:r.units.length,explored:r.explored.length,pacts:(r.cityStatePacts||[]).length,...(r.defeated?{defeated:true}:{})}))
})

// The game's own turn-worker.js on a real second thread. Only the browser's `self` is stood in for.
function openWorker(){
 const code=`const {parentPort:port,workerData}=require('node:worker_threads');globalThis.self={postMessage:m=>port.postMessage(m)};import(workerData).then(()=>port.on('message',data=>self.onmessage({data})))`
 const worker=new Worker(code,{eval:true,workerData:here('turn-worker.js'+stamp).href}),waiting=new Map();let id=0
 worker.on('message',m=>{waiting.get(m.id)?.done(m);waiting.delete(m.id)});worker.on('error',e=>{for(const w of waiting.values())w.fail(e);waiting.clear()})
 return {ask:job=>new Promise((done,fail)=>{waiting.set(++id,{done,fail});worker.postMessage({...job,id})}),close:()=>worker.terminate()}
}
// The player's Next turn with everything on Auto, on the page's thread and in the worker, from the same state.
async function workerCheck(engine,worker,source,s,map,turns=2){
 const {endTurn}=await load('turn-flow.js'),{DEFAULT_AUTO}=await load('automation.js'),auto={settings:{...DEFAULT_AUTO,research:true,production:true,cityGovernors:{}},overrides:{},skip:[]},rows=[]
 for(let n=0;n<turns&&!s.victory;n++){
  let t=performance.now();const mine=endTurn(engine,s,map,auto,{fresh:!n}),pageMs=performance.now()-t
  t=performance.now();const got=await worker.ask({source,state:s,auto,fresh:!n}),workerMs=performance.now()-t
  if(got.fault||mine.error||got.out.error)throw Error('Next turn failed: '+(got.fault||mine.error||got.out.error))
  const whole=out=>JSON.stringify([out.state,out.closing||s,out.steps,out.motions,out.battles,out.rivalMotions,out.ended])
  if(whole(mine)!==whole(got.out))throw Error('The worker reached another state on turn '+s.turn)
  rows.push({turn:s.turn,pageMs:ms(pageMs),workerMs:ms(workerMs),hash:sha(JSON.stringify(mine.state)).slice(0,16)});s=mine.state
 }
 return rows
}

// Jobs that several functions share. A sample counts once for each job on its stack, so jobs overlap:
// a route asked for by the look ahead is in both.
export const JOBS={'choosing builds and research':['chooseDevelopment'],'unit orders':['unitOrder'],'finding routes':['travelPlan','search','route','get dist'],'border maps':['owners','readOwners'],'roads, sea lanes and supplies':['domesticNetwork','resourceStocks','supplyNetwork'],'urban districts':['prepareUrbanSitePlan','persistUrbanSites','getCandidateTiles'],'copying and freezing the state':['cloneState','copyJSON','deepFreeze'],'exploring: new land and its edge':['reveal','frontier','looksOut','knownTiles'],'Sprout rules':['run engine.js','runPolicy'],'collecting garbage':['(garbage collector)']}
// Which rules the time is in: samples of the real run, counted once for each function on the stack.
async function profiler(){
 const {Session}=await import('node:inspector/promises'),session=new Session();session.connect()
 await session.post('Profiler.enable');await session.post('Profiler.setSamplingInterval',{interval:1000});await session.post('Profiler.start')
 return async()=>{
  const {profile}=await session.post('Profiler.stop');session.disconnect()
  const nodes=new Map(profile.nodes.map(n=>[n.id,n])),self=new Map(),under=new Map(),jobs=new Map();for(const n of profile.nodes)for(const c of n.children||[])nodes.get(c).parent=n
  const label=n=>{const f=n.callFrame;return (f.functionName||'(unnamed)')+(f.url?' '+f.url.split('/').pop().split('?')[0]+':'+(f.lineNumber+1):'')}
  const spent=new Map();profile.samples.forEach((id,i)=>spent.set(id,(spent.get(id)||0)+(profile.timeDeltas[i]||0)/1000))
  for(const [id,t] of spent){const n=nodes.get(id),seen=new Set();self.set(label(n),(self.get(label(n))||0)+t);for(let p=n;p;p=p.parent)seen.add(label(p));for(const k of seen)under.set(k,(under.get(k)||0)+t);for(const [job,names] of Object.entries(JOBS))if([...seen].some(k=>names.some(q=>k===q||k.startsWith(q+(q.includes('.js')?':':' ')))))jobs.set(job,(jobs.get(job)||0)+t)}
  const top=(m,n)=>[...m].filter(([k])=>!/^\((root|program|idle)\)/.test(k)).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([name,t])=>({name,ms:Math.round(t)}))
  return {jobs:top(jobs,20),itself:top(self,40),withCalls:top(under,80)}
 }
}

// What the game holds on to, and what it throws away. The history is kept as the page keeps it: every
// turn, the last hundred, each stored through engine.intern so that equal parts are shared. Sizes are after a full collection; the peak is the most seen at a turn's end.
function memoryWatch(G,engine,first){
 let archive={version:1,active:0,branches:[{name:'Origin',history:[engine.intern(first)]}]},peak=0,gcMs=0,gcs=0,full=0;const ours=[]
 // The collections this test asks for are not the game's, so they are left out.
 const collect=()=>{const from=performance.now();globalThis.gc?.();ours.push([from,performance.now()])}
 const seen=list=>{for(const e of list){if(ours.some(([a,b])=>e.startTime>=a-1&&e.startTime<=b))continue;gcs++;gcMs+=e.duration;if(e.detail?.kind===4)full++}},watch=new PerformanceObserver(l=>seen(l.getEntries()));watch.observe({entryTypes:['gc']})
 const heap=()=>process.memoryUsage().heapUsed/1e6
 return {
  collect,
  turn(s){archive=G.commit(archive,engine.intern(s),true);peak=Math.max(peak,heap())},
  async mark(){
   const {saveText,packValue}=await load('world-saves.js');await new Promise(r=>setTimeout(r));seen(watch.takeRecords());const gc={collections:gcs,full,ms:Math.round(gcMs)}
   collect();const held=heap(),t=performance.now(),whole=packValue(archive).length,packMs=ms(performance.now()-t),saved=saveText(archive).length
   return {turnsOfHistory:archive.branches[0].history.length,heldMB:Math.round(held),peakMB:Math.round(peak),residentMB:Math.round(process.memoryUsage().rss/1e6),gc,saveChars:whole,saveMs:packMs,storedChars:saved}
  },
  // Dropping the history shows how much of it was the history.
  async close(){archive=null;globalThis.gc?.();watch.disconnect();return Math.round(heap())}
 }
}
export async function playRow({seed,boost,turns=TURNS,focus='balanced',victory='sandbox',worker=true,emitted=true,profile=false,memory=false,modern=false}){
 const {createEngine}=await load('engine.js'),{watchStart,watchStep}=await load('watch-model.js'),G=await load('game-model.js')
 const source=read('game.sp'),engine=await createEngine(source,emitted?{}:{aot:false}),begin=performance.now(),start=watchStart(engine,seed,{scenario:modern?modernSettings(boost,victory,G.MORE_WORLDS):settings(boost,victory)}),startMs=ms(performance.now()-begin)
 let s=start.state;const map=start.map,marks=[...turns].sort((a,b)=>a-b),times=[],cpuTimes=[],trail=[],checkpoints=[],thread=worker?openWorker():null,states=[]
 const world={hexes:G.geometryOf(s).n,rivals:s.rivals.length,pace:G.paceKey(s),independentCities:(s.cityStates||[]).length}
 const mark=target=>{
  if(held)held.collect();else globalThis.gc?.();const {calls,misses,runtimeMs}=engine.stats,rulesMs=Math.round(runtimeMs);states.push(s)
  checkpoints.push({target,turn:s.turn,ended:s.victory||null,hash:sha(JSON.stringify(s)),...timing(times),cpuMs:Math.round(sum(cpuTimes)),heapMB:globalThis.gc?Math.round(process.memoryUsage().heapUsed/1e6):null,stateChars:JSON.stringify(s).length,rules:{calls,worked:misses,ms:rulesMs},...counts(s)})
 }
 const stop=profile?await profiler():null,held=memory?memoryWatch(G,engine,s):null
 try{
  while(marks.length){
   const t=performance.now(),cpu=process.cpuUsage();const next=watchStep(engine,s,map,focus,modern?{encounters:true,adaptive:true,scienceRoute:true}:undefined).state;const elapsed=process.cpuUsage(cpu);cpuTimes.push((elapsed.user+elapsed.system)/1000);times.push(performance.now()-t);s=next
   trail.push(sha(JSON.stringify(s)).slice(0,modern?64:10));held?.turn(s)
   const due=s.victory?marks.splice(0):times.length===marks[0]?[marks.shift()]:[]
   for(const target of due){mark(target);if(held)checkpoints.at(-1).memory=await held.mark()}
  }
  const hot=stop?await stop():null,withoutHistory=held?await held.close():null
  // After the timed run, so the second thread never shares the machine with it.
  const checked=[];if(thread)for(const state of [start.state,...new Set(states)])checked.push(...await workerCheck(engine,thread,source,state,map))
  return {seed,boost,focus,victory,emitted,modern,world,startMs,checkpoints,...(worker?{worker:checked}:{}),...(hot?{hot}:{}),...(held?{heldWithoutHistoryMB:withoutHistory}:{}),trail}
 }finally{await thread?.close()}
}

export function compare(before,after){
 const key=r=>[r.seed,r.boost,r.focus,r.victory,r.modern?'modern':'legacy'].join(' '),old=new Map(before.rows.map(r=>[key(r),r])),out=[]
 for(const r of after.rows){
  const b=old.get(key(r));if(!b){out.push({row:key(r),same:null,note:'not in the earlier file'});continue}
  const n=Math.min(b.trail.length,r.trail.length),at=r.trail.findIndex((h,i)=>i<n&&h!==b.trail[i]),same=at<0&&(b.trail.length===r.trail.length||!r.checkpoints.at(-1).ended&&!b.checkpoints.at(-1).ended)
  out.push({row:key(r),same,...(same?{}:{note:at<0?'one game ended sooner':'first different after '+(at+1)+' turns'}),times:r.checkpoints.flatMap(c=>{const o=b.checkpoints.find(q=>q.target===c.target);return o?[{turns:c.turns,before:o.totalMs,after:c.totalMs,change:Math.round((c.totalMs/o.totalMs-1)*1000)/10,p90Before:o.p90Ms,p90After:c.p90Ms,cpuBefore:o.cpuMs,cpuAfter:c.cpuMs}]:[]})})
 }
 return out
}

const child=job=>new Promise((done,fail)=>{
 const p=spawn(process.execPath,['--expose-gc',fileURLToPath(import.meta.url),'--row',JSON.stringify(job)],{stdio:['ignore','pipe','inherit']});let text=''
 p.stdout.on('data',d=>text+=d);p.on('error',fail);p.on('close',code=>{if(code)fail(Error('Row failed: '+JSON.stringify(job)));else done(JSON.parse(text))})
})
const line=(r,c)=>[r.seed,r.boost+'x',c.turns,c.firstMs,c.lastMs,c.p50Ms,c.p90Ms,c.slowestMs,(c.totalMs/1000).toFixed(1)+' s',c.heapMB??'-',c.player.cities+'/'+sum(c.rivals.map(q=>q.cities)),c.player.pacts+'/'+sum(c.rivals.map(q=>q.pacts)),c.ended||'-',c.hash.slice(0,12)]
export const table=rows=>['| Seed | Benefits | Turns | First ms | Last ms | p50 ms | p90 ms | Slowest ms | Total | Heap MB | Cities, player/rivals | Pacts, player/rivals | Ended early | State |','|'+'---|'.repeat(14),...rows.flatMap(r=>r.checkpoints.map(c=>'| '+line(r,c).join(' | ')+' |'))].join('\n')

async function main(){
 const {values:v}=parseArgs({options:{row:{type:'string'},seeds:{type:'string'},boosts:{type:'string'},turns:{type:'string'},focus:{type:'string',default:'balanced'},victory:{type:'string',default:'sandbox'},jobs:{type:'string',default:'1'},out:{type:'string'},against:{type:'string'},profile:{type:'boolean',default:false},modern:{type:'boolean',default:false},memory:{type:'boolean',default:false},'no-worker':{type:'boolean',default:false},'no-emitted':{type:'boolean',default:false}}})
 if(v.row){process.stdout.write(JSON.stringify(await playRow(JSON.parse(v.row))));return}
 const list=(text,fallback)=>{const a=text?text.split(',').map(Number):fallback;if(!a.length||a.some(n=>!Number.isInteger(n)||n<1))throw Error('Whole numbers, please: '+text);return a}
 const todo=list(v.seeds,SEEDS).flatMap(seed=>list(v.boosts,BOOSTS).map(boost=>({seed,boost,turns:list(v.turns,TURNS),focus:v.focus,victory:v.victory,worker:!v['no-worker'],emitted:!v['no-emitted'],profile:v.profile,memory:v.memory,modern:v.modern}))),jobs=Math.max(1,+v.jobs||1)
 const machine={node:process.version,cpu:cpus()[0]?.model||'',cores:cpus().length,rowsAtOnce:jobs,loadBefore:ms(loadavg()[0])},rows=new Array(todo.length);let next=0
 await Promise.all(Array.from({length:Math.min(jobs,todo.length)},async()=>{while(next<todo.length){const i=next++;rows[i]=await child(todo[i]);process.stderr.write('done '+todo[i].seed+' '+todo[i].boost+'x\n')}}))
 const result={machine,rows};if(v.out)writeFileSync(v.out,JSON.stringify(result)+'\n')
 console.log(JSON.stringify(machine)+'\n\n'+table(rows))
 for(const r of rows){
  if(r.worker)console.log('\n'+r.seed+' '+r.boost+'x, Next turn on the page and in the worker, same result each time: '+r.worker.map(q=>'turn '+q.turn+' '+q.pageMs+' / '+q.workerMs+' ms').join(', '))
  if(r.checkpoints[0].memory)console.log('\n'+r.seed+' '+r.boost+'x, memory: '+r.checkpoints.map(c=>'after '+c.turns+' turns '+JSON.stringify(c.memory)).join('; ')+'; without the history at the end '+r.heldWithoutHistoryMB+' MB')
  if(r.hot)console.log('\n'+r.seed+' '+r.boost+'x, ms by job (jobs overlap), of '+Math.round(sum(r.checkpoints.slice(-1).map(c=>c.totalMs)))+':\n'+r.hot.jobs.map(q=>String(q.ms).padStart(8)+'  '+q.name).join('\n'))
  if(r.hot)console.log('\n'+r.seed+' '+r.boost+'x, ms with everything it calls:\n'+r.hot.withCalls.map(q=>String(q.ms).padStart(8)+'  '+q.name).join('\n')+'\n\nms in the function itself:\n'+r.hot.itself.map(q=>String(q.ms).padStart(8)+'  '+q.name).join('\n'))
 }
 if(v.against){const found=compare(JSON.parse(readFileSync(v.against,'utf8')),result);console.log('\n'+JSON.stringify(found,null,1));if(found.some(q=>q.same!==true)){console.log('NOT the same game as before.');process.exitCode=1}else console.log('Every turn is exactly the same as before.')}
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])await main()
