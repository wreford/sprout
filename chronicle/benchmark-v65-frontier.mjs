import {performance} from 'node:perf_hooks'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {watchStart,watchStep} from './watch-model.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),hash=s=>createHash('sha256').update(JSON.stringify(s)).digest('hex'),results=[]
function campaign(engine,seed,focus){
 const start=watchStart(engine,seed,{scenario:{id:'frontier',region:'aegean',rivals:2,victory:'sandbox',difficulty:'normal'}});let s=start.state,battles=0,commandBattles=0,wardBattles=0,events=[]
 const t=performance.now();while(s.turn<27&&!s.victory){const x=watchStep(engine,s,start.map,focus);s=x.state;battles+=x.battles.length;commandBattles+=x.battles.filter(b=>b.command).length;wardBattles+=x.battles.filter(b=>b.command?.enemyWard||b.command?.ward).length;events.push(...x.events.filter(e=>e.kind==='hero-command').map(e=>({turn:e.turn,title:e.title,detail:e.detail})))}
 return {ms:performance.now()-t,hash:hash(s),turn:s.turn,battles,commandBattles,wardBattles,events,worlds:s.expeditions?.length||0,cities:s.cities.length,score:s.score,commandMoments:s.commandMoments||[]}
}
for(const [i,seed] of [19681,825190,23151,824201].entries()){
 const E=await createEngine(src),L=await createEngine(src,{aot:false});
 const a=i%2?campaign(L,seed,'military'):campaign(E,seed,'military'),b=i%2?campaign(E,seed,'military'):campaign(L,seed,'military'),[normal,lazy]=i%2?[b,a]:[a,b];
 if(normal.hash!==lazy.hash||normal.commandBattles!==lazy.commandBattles||JSON.stringify(normal.events)!==JSON.stringify(lazy.events))throw Error('Divergence '+seed)
 results.push({seed,...normal,noAotMs:lazy.ms})
}
console.log(JSON.stringify({results,totalAotMs:results.reduce((s,r)=>s+r.ms,0),totalNoAotMs:results.reduce((s,r)=>s+r.noAotMs,0)},null,2))
