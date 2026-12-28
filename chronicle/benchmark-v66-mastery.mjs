import {performance} from 'node:perf_hooks'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {watchStart,watchStep} from './watch-model.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),results=[],hash=s=>createHash('sha256').update(JSON.stringify(s)).digest('hex')
const jobs=[
 {seed:824201,focus:'industry'}, {seed:23151,focus:'growth'}, {seed:825190,focus:'expansion'}, {seed:19681,focus:'military'}
]
function campaign(engine,{seed,focus},victory='sandbox'){
 const start=watchStart(engine,seed,{story:true,scenario:{id:'gateway',region:'aegean',rivals:1,victory,difficulty:'easy'}})
 let s=start.state,events=0
 const t=performance.now();while(s.turn<32&&!s.victory){const r=watchStep(engine,s,start.map,focus);s=r.state;events+=r.events.length}
 return {s,ms:performance.now()-t,events,summary:{turn:s.turn,worlds:s.expeditions?.length||0,deepRoutes:(s.expeditions||[]).filter(e=>e.choice===2).map(e=>({world:e.world,boon:e.boon,turn:e.turn})),families:G.relicCollections(s).map(f=>f.count),cities:s.cities.length,companions:s.units.filter(u=>u.companion).map(u=>({name:G.unitTitle(u),trait:G.companionPerk(u,engine),journey:G.companionJourney(u,engine),type:u.type})),mastery:s.companionMoments||[],victory:s.victory,hash:hash(s)}}
}
for(const [i,job] of jobs.entries()){
 // Fresh engines avoid cross-run cache warmup advantage. Compilation excluded.
 const normal=await createEngine(src),lazy=await createEngine(src,{aot:false});
 const first=i%2?campaign(lazy,job):campaign(normal,job),second=i%2?campaign(normal,job):campaign(lazy,job)
 const a=i%2?second:first,b=i%2?first:second
 if(hash(a.s)!==hash(b.s)||a.events!==b.events)throw Error('Divergence: '+JSON.stringify(job));
 results.push({...job,...a.summary,events:a.events,aotMs:a.ms,noAotMs:b.ms})
}
const E=await createEngine(src),victory=campaign(E,jobs[0],'gateway').summary
console.log(JSON.stringify({results,victory,totalAotMs:results.reduce((s,r)=>s+r.aotMs,0),totalNoAotMs:results.reduce((s,r)=>s+r.noAotMs,0)},null,2))
