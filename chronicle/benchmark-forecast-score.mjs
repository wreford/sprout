import {performance} from 'node:perf_hooks'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
// node benchmark-forecast-score.mjs /path/to/before /path/to/after
// Exact 50 real candidate selections from seeded Compact, Large and Huge worlds.
// Measure after warmup, alternate order, and reject even one changed score.
const args=process.argv.slice(2);if(args.length!==2)throw Error('Specify two checkout roots: before and after');
const roots=args.map(dir=>resolve(dir,'chronicle'));
async function load(dir){
 const imp=f=>import(pathToFileURL(resolve(dir,f)))
 const G=await imp('game-model.js'),{createEngine}=await imp('engine.js'),{chooseDevelopment,DEFAULT_AUTO}=await imp('automation.js'),{productionChoices}=await imp('automation-policy.js'),{watchStart,watchStep}=await imp('watch-model.js');
 const E=await createEngine(readFileSync(resolve(dir,'game.sp'),'utf8'))
 return {G,E,chooseDevelopment,DEFAULT_AUTO,productionChoices,watchStart,watchStep}
}
const modules=await Promise.all(roots.map(load));const {G,E,watchStart,watchStep}=modules[0];
const cases=[]
for(const [seed,size,rivals] of [[824201,'compact',3],[501,'large',6],[77,'huge',12]]){
 const {state,map}=watchStart(E,seed,{scenario:{id:'random',size,pace:'standard',rivals,victory:'sandbox',pantheonStrength:1,cityStateDensity:'dense',cityStateStrength:1}})
 let s=state;for(let n=0;n<(size==='huge'?8:12);n++)s=watchStep(E,s,map,'balanced').state
 cases.push({seed,size,map,s})
}
function run(m){
 const start=performance.now(),cpu0=process.cpuUsage(),before=m.E.stats,out=[]
 for(const {seed,size,map,s} of cases){
  for(const view of [s,...s.rivals.slice(0,size==='huge'?8:5).map((r,j)=>G.rivalPerspective(s,j))]){
   const cache=new Map(),settings={...m.DEFAULT_AUTO,focus:view.focus||'balanced',train:true,trainMilitary:true,research:true,production:true,horizon:8}
   for(const c of view.cities){const choices=m.productionChoices(m.E,view,c,Object.entries(m.G.PROJECTS).filter(([k])=>m.G.availableProject(view,c,k,map)),settings);out.push(m.chooseDevelopment(m.E,view,map,choices,settings,cache))}
  }
 }
 const cpu=process.cpuUsage(cpu0)
 return {ms:performance.now()-start,cpu:(cpu.user+cpu.system)/1000,hash:createHash('sha256').update(JSON.stringify(out)).digest('hex'),count:out.length,calls:m.E.stats.calls-before.calls,misses:m.E.stats.misses-before.misses}
}
for(let j=0;j<4;j++)for(const m of modules)run(m)
for(let n=0;n<10;n++){
 let a,b;if(n%2){b=run(modules[1]);a=run(modules[0])}else{a=run(modules[0]);b=run(modules[1])}
 console.log(JSON.stringify({n,a,b}));if(a.hash!==b.hash)throw Error('forecast choice divergence')
}
