// Compare exact turn hashes and CPU/wall times from two read-only checkouts.
// node benchmark-engine-cache.mjs /path/to/repo 824201 grand 38
import {performance} from 'node:perf_hooks'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const [root='.',seedText='824201',size='grand',turnText='38']=process.argv.slice(2)
const seed=Number(seedText),turns=Number(turnText),dir=join(resolve(root),'chronicle')
const stamp=/turn-flow\.js(\?v=[^']+)/.exec(readFileSync(join(dir,'turn-worker.js'),'utf8'))?.[1]||''
const load=f=>import(pathToFileURL(join(dir,f)).href+stamp)
const {createEngine}=await load('engine.js'),{watchStart,watchStep}=await load('watch-model.js')
const source=readFileSync(join(dir,'game.sp'),'utf8'),engine=await createEngine(source)
const rivals=size==='compact'?3:size==='large'?6:12
const {state,map}=watchStart(engine,seed,{scenario:{id:'random',size,pace:'marathon',rivals,victory:'sandbox',pantheonStrength:1,cityStateDensity:'dense',cityStateStrength:1}})
let s=state;const trail=[],times=[],start=performance.now(),cpu0=process.cpuUsage()
for(let i=0;i<turns;i++){
 const t=performance.now();s=watchStep(engine,s,map,'balanced').state;times.push(performance.now()-t)
 trail.push(createHash('sha256').update(JSON.stringify(s)).digest('hex'))
}
const cpu=process.cpuUsage(cpu0),ms=times.reduce((a,b)=>a+b,0)
console.log(JSON.stringify({size,seed,turns,ms,elapsed:performance.now()-start,cpuMs:(cpu.user+cpu.system)/1e3,trail,stats:engine.stats}))
