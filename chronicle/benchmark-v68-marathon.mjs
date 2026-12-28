import {performance} from 'node:perf_hooks'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {watchStart,watchStep} from './watch-model.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),hash=s=>createHash('sha256').update(JSON.stringify(s)).digest('hex')
const jobs=[{seed:824201,focus:'industry',region:'aegean'},{seed:23151,focus:'science',region:'andes'},{seed:825190,focus:'commerce',region:'mekong'},{seed:19681,focus:'military',region:'nile'}]
function run(engine,job,pace){
 const start=watchStart(engine,job.seed,{scenario:{id:'random',region:job.region,era:'foundations',rivals:1,victory:'sandbox',difficulty:'easy',pace}});let s=start.state,techTurns=[],worldTurns=[],findTurns=[],stats=[],events=[];
 const t=performance.now();while(s.turn<51&&!s.victory){const old=s,out=watchStep(engine,s,start.map,job.focus);s=out.state;
 for(const id of s.techs)if(!old.techs.includes(id))techTurns.push({id,turn:s.turn});
 for(const v of s.expeditions||[])if(!(old.expeditions||[]).some(q=>q.world===v.world))worldTurns.push({world:v.world,turn:v.turn});
 for(const v of G.allFinds(s))if(v.resolved!==undefined&&!G.allFinds(old).some(q=>q.key===v.key&&q.resolved!==undefined))findTurns.push({kind:v.kind,turn:v.resolved,choice:v.choice});
 events.push(...out.events.map(e=>({kind:e.kind,title:e.title,turn:e.turn})));
 if([10,20,30,40,50].includes(s.turn))stats.push({turn:s.turn,techs:s.techs.length,cities:s.cities.length,units:s.units.length,worlds:(s.expeditions||[]).length,finds:G.allFinds(s).length,pop:s.cities.reduce((n,c)=>n+c.pop,0),score:s.score})
 }
 return {ms:performance.now()-t,hash:hash(s),turn:s.turn,victory:s.victory,stats,techTurns,worldTurns,findTurns,insights:s.researchInsights||{},rivalInsights:s.rivals.map(r=>r.researchInsights||{}),events,eventCount:events.length}
}
const results=[];
for(const [i,j] of jobs.entries()){
 const row={...j};
 for(const pace of ['standard','marathon']){
  const a=await createEngine(src),b=await createEngine(src,{aot:false}),first=run(a,j,pace),second=run(b,j,pace);
  if(first.hash!==second.hash||JSON.stringify(first.events)!==JSON.stringify(second.events))throw Error('Divergence: '+JSON.stringify(j)+' '+pace);
  row[pace]={...first,noAotMs:second.ms};
  console.error(j.seed,pace,JSON.stringify({turn:first.turn,stats:first.stats,finds:first.findTurns.length,worlds:first.worldTurns.length,events:first.eventCount,insights:Object.keys(first.insights).length}))
 }
 results.push(row)
}
console.log(JSON.stringify({results},null,2))
