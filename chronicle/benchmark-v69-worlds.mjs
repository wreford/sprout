// Seeded Marathon playthroughs at each world size. Run: node --expose-gc benchmark-v69-worlds.mjs <size> <seed> <focus> [turns] [rivals]
// Every row is played twice on fresh engines, emitted code on and off, and must end in exactly the same state.
import {performance} from 'node:perf_hooks'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import {saveText} from './world-saves.js'
import * as G from './game-model.js'
import {watchStart,watchStep} from './watch-model.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),[size='grand',seed='824201',focus='balanced',turns='60',rivals]=process.argv.slice(2)
async function run(options){
 const e=await createEngine(src,options),begin=performance.now(),w=watchStart(e,+seed,{scenario:{id:'random',size,pace:'marathon',victory:'sandbox',...(rivals?{rivals:+rivals}:{})}}),startMs=performance.now()-begin
 let s=w.state,archive={version:1,active:0,branches:[{name:'Origin',history:[s]}]};const times=[],checkpoints=[]
 while(s.turn<+turns&&!s.victory){const t=performance.now();s=watchStep(e,s,w.map,focus).state;times.push(performance.now()-t);archive=G.commit(archive,s,true);if(s.turn%20===0)checkpoints.push({turn:s.turn,msPerTurn:Math.round(times.slice(-20).reduce((a,b)=>a+b)/Math.min(20,times.length)),cities:s.cities.length+s.rivals.reduce((n,r)=>n+r.cities.length,0),units:s.units.length+s.rivals.reduce((n,r)=>n+r.units.length,0)})}
 globalThis.gc?.();const total=times.reduce((a,b)=>a+b),sorted=[...times].sort((a,b)=>a-b)
 return {turn:s.turn,victory:s.victory,startMs:Math.round(startMs),turnsPerSecond:+(times.length*1000/total).toFixed(2),medianMs:Math.round(sorted[sorted.length>>1]),slowestMs:Math.round(sorted.at(-1)),checkpoints,snapshotChars:JSON.stringify(s).length,historyTurns:archive.branches[0].history.length,plainSaveChars:JSON.stringify(archive).length,savedChars:saveText(archive).length,heapMB:Math.round(process.memoryUsage().heapUsed/1e6),rivals:s.rivals.map(r=>({name:r.name,cities:r.cities.length,units:r.units.length,techs:r.techs.length,explored:r.explored.length,defeated:!!r.defeated})),hash:createHash('sha256').update(JSON.stringify(s)).digest('hex')}
}
const first=await run(),second=await run({aot:false})
if(first.hash!==second.hash)throw Error('States differ: '+size+' '+seed)
console.log(JSON.stringify({size,seed:+seed,focus,...first,secondTurnsPerSecond:second.turnsPerSecond,identical:true}))
