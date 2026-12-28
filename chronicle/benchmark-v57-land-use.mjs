// Exact preview-query benchmark using actual known reachable builder candidates.
// This isolates the pure read model, not overall game or sim speed.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {performance} from 'node:perf_hooks'
import {createEngine} from './engine.js'
import {watchStart,watchStep} from './watch-model.js'
import {knownReachable} from './automation.js'
import * as G from './game-model.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),engine=await createEngine(src),cases=[];
for(const [seed,region,focus] of [[825190,'mekong','industry'],[824201,'andes','commerce'],[824205,'nile','growth']]){
 const w=watchStart(engine,seed,{scenario:{id:'industry',region,rivals:1,victory:'sandbox',difficulty:'easy'}});let s=w.state;
 for(let i=0;i<16;i++){
  const own=G.owners(s);
  if([1,3,5,7,9,11,13,15].includes(s.turn)){
   const candidates=s.units.filter(u=>u.type==='builder'&&u.mp).map(u=>[u.tile,...knownReachable(engine,s,w.map,u).keys()].filter(k=>own[k]===0&&!s.improvements[k]&&!['water','mountain'].includes(w.map[k].terrain)&&(s.cities.some(c=>G.distance(c.tile,k)<=1)||G.SUPPLY_TYPES.includes(w.map[k].resource)))).filter(tiles=>tiles.length);
   if(candidates.length)cases.push({s,map:w.map,candidates});
  }
  if(s.victory)break;s=watchStep(engine,s,w.map,focus).state;
 }
}
const rounds=12,repeats=25;
function run(mode){
 const start=performance.now(),before=engine.stats.calls,out=[];
 for(let r=0;r<repeats;r++)for(const {s,map,candidates} of cases)for(const tiles of candidates){
  const get=mode==='cached'?G.improvementProspectReader(engine,s,map):k=>G.improvementPreviews(engine,s,map,k);
  out.push(tiles.map(get));
 }
 return {ms:performance.now()-start,calls:engine.stats.calls-before,hash:createHash('sha256').update(JSON.stringify(out)).digest('hex')}
}
const results={direct:[],cached:[]};run('direct');run('cached');
for(let i=0;i<rounds;i++)for(const mode of i%2?['cached','direct']:['direct','cached'])results[mode].push(run(mode));
const hashes=new Set(Object.values(results).flat().map(x=>x.hash));if(hashes.size!==1)throw Error('Changed output');
const median=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)];
console.log(JSON.stringify({cases:cases.map(c=>({turn:c.s.turn,cities:c.s.cities.length,candidates:c.candidates.flat().length})),rounds,repeats,queries:cases.reduce((n,c)=>n+c.candidates.flat().length,0)*repeats,median:Object.fromEntries(Object.entries(results).map(([k,a])=>[k,{ms:median(a.map(x=>x.ms)),calls:median(a.map(x=>x.calls))}])),hash:[...hashes][0],results},null,2))
