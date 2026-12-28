// Exact query benchmark: actual settlement search candidate sets, not different playthrough outcomes.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {createEngine} from './engine.js';
import {watchStart,watchStep} from './watch-model.js';
import {settlementSupplyPlanner} from './automation.js';
import * as G from './game-model.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),engine=await createEngine(src),cases=[];
for(const [seed,region,focus] of [[825190,'mekong','growth'],[824201,'andes','commerce']]){
 const w=watchStart(engine,seed,{scenario:{id:'industry',region,rivals:1,victory:'sandbox',difficulty:'easy'}});let s=w.state;
 for(let i=0;i<20;i++){
  s=watchStep(engine,s,w.map,focus).state;
  if([6,12,20].includes(s.turn)){
   const own=G.owners(s),seen=new Set(s.explored),candidates=s.cities.map(city=>[...G.travelPlan(engine,s,w.map,city.tile,{knownOnly:true,maxCost:12}).dist.keys()].filter(k=>own[k]<=0&&!['water','mountain'].includes(w.map[k].terrain)&&[...s.cities,...s.rivals.flatMap(r=>r.cities)].every(c=>G.distance(c.tile,k)>=3)));
   cases.push({s,map:w.map,candidates})
  }
 }
}
function baseline(s,map,k,seen,own,stock){
 const resources=G.SUPPLY_TYPES.filter((key,i)=>!stock[i]&&G.around(k,key==='fish'?1:2).some(n=>seen.has(n)&&own[n]<=(key==='fish'?0:-1)&&map[n].resource===key));
 return {resources,value:resources.length?engine.runPolicy('settlement-supply-value',G.SUPPLY_TYPES.map(key=>+resources.includes(key))):0}
}
const rounds=12,repeats=10;
function run(mode){
 const start=performance.now(),before=engine.stats.calls,out=[];
 for(let r=0;r<repeats;r++)for(const {s,map,candidates} of cases){
  for(const tiles of candidates){
   const seen=new Set(s.explored),own=G.owners(s),stock=G.resourceStocks(s,map,own)[0],get=mode==='batch'?settlementSupplyPlanner(engine,s,map,seen,own,stock):k=>baseline(s,map,k,seen,own,stock);
   out.push(tiles.map(get))
  }
 }
 return {ms:performance.now()-start,calls:engine.stats.calls-before,hash:createHash('sha256').update(JSON.stringify(out)).digest('hex')}
}
const results={direct:[],batch:[]};run('direct');run('batch');
for(let i=0;i<rounds;i++)for(const mode of i%2?['batch','direct']:['direct','batch'])results[mode].push(run(mode));
const hashes=new Set(Object.values(results).flat().map(x=>x.hash));if(hashes.size!==1)throw Error('Changed output');
const median=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)];
console.log(JSON.stringify({cases:cases.map(c=>({turn:c.s.turn,cities:c.s.cities.length,candidates:c.candidates.flat().length})),repeats,rounds,queries:cases.reduce((n,c)=>n+c.candidates.flat().length,0)*repeats,median:Object.fromEntries(Object.entries(results).map(([k,a])=>[k,{ms:median(a.map(x=>x.ms)),calls:median(a.map(x=>x.calls))}])),hash:[...hashes][0],results},null,2))
