import {performance} from 'node:perf_hooks'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {watchStart,watchStep} from './watch-model.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),hash=s=>createHash('sha256').update(JSON.stringify(s)).digest('hex')
const jobs=[
 {seed:824201,focus:'industry',region:'aegean',id:'random'},
 {seed:23151,focus:'science',region:'andes',id:'random'},
 {seed:825190,focus:'commerce',region:'mekong',id:'industry'},
 {seed:19681,focus:'military',region:'nile',id:'frontier'}
]
function campaign(engine,job){
 const start=watchStart(engine,job.seed,{scenario:{id:job.id,region:job.region,rivals:1,era:job.id==='industry'?'industrial':'foundations',victory:'sandbox',difficulty:'easy'}});let s=start.state,scenes=[],stats=[],accord=null;
 const t=performance.now();while(s.turn<51&&!s.victory){const before=s;const out=watchStep(engine,s,start.map,job.focus);s=out.state;
 for(const e of out.events){scenes.push({turn:e.turn,kind:e.kind,title:e.title});if(e.kind==='resource-accord'&&!accord)accord={turn:s.turn,title:e.title,network:G.supplyNetwork(engine,s,start.map),cities:s.cities.length}}
 if([5,10,20,30,40,50].includes(s.turn))stats.push({turn:s.turn,cities:s.cities.length,techs:s.techs.length,units:s.units.length,sites:s.sites.length,worlds:(s.expeditions||[]).length,finds:G.allFinds(s).length,resolved:G.allFinds(s).filter(q=>q.resolved!==undefined).length});
 }
 return {ms:performance.now()-t,hash:hash(s),stats,finds:G.allFinds(s),scenes:scenes.filter(e=>e.kind==='opening-find'),accord,sceneCount:scenes.length,turn:s.turn,victory:s.victory}
}
const results=[];
for(const [i,j] of jobs.entries()){
 const normal=await createEngine(src),lazy=await createEngine(src,{aot:false}),a=campaign(normal,j),b=campaign(lazy,j);
 if(a.hash!==b.hash||JSON.stringify(a.scenes)!==JSON.stringify(b.scenes))throw Error('Divergence '+JSON.stringify(j));
 results.push({...j,...a,noAotMs:b.ms});console.error(j.seed,JSON.stringify({finds:a.finds.map(q=>[q.kind,q.turn,q.resolved,q.choice]),accord:a.accord,turn:a.turn,scenes:a.scenes.length}))
}
console.log(JSON.stringify({results,totalAotMs:results.reduce((a,b)=>a+b.ms,0),totalNoAotMs:results.reduce((a,b)=>a+b.noAotMs,0)},null,2))
