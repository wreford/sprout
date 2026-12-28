// Actual immutable campaign city-priority read models; not a whole game speed claim.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createEngine} from './engine.js'
import {watchStart,watchStep} from './watch-model.js'
import * as G from './game-model.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),cases=[],campaigns=[];
for(const [seed,focus] of [[825190,'industry'],[23151,'science'],[43611,'commerce']]){
 const {state,map}=watchStart(E,seed,{scenario:{id:'industry',region:'mekong',rivals:1,difficulty:'easy',victory:'sandbox'},story:true});let s=state,first=null;
 while(s.turn<44&&!s.victory){s=watchStep(E,s,map,focus).state;const roles=s.cities.filter(c=>G.cityDistrict(c));if(!first&&roles.length)first={turn:s.turn,role:G.cityDistrict(roles[0]).district};if([12,18,24,30,36,44].includes(s.turn))cases.push({s,map})}
 campaigns.push({seed,focus,turn:s.turn,cities:s.cities.length,techs:s.techs.length,first,roles:s.cities.map(c=>({city:c.name,pop:c.pop,role:G.cityDistrict(c)?.district||null})),score:s.score});
}
const keys=Object.keys(G.WORK_POLICIES);
function read(cached){
 const out=[],start=performance.now();
 for(const {s,map} of cases){
  const v=G.economyView(E,s,map);
  for(let repeat=0;repeat<5;repeat++)for(const c of s.cities)for(const key of keys){
   const q=cached?v.priority(c,key):G.cityPolicyPreview(E,s,map,c,key,v);
   out.push([q.delta,q.district?.district,q.bonus])
  }
 }
 return {ms:performance.now()-start,hash:createHash('sha256').update(JSON.stringify(out)).digest('hex'),queries:out.length};
}
read(false);read(true);const samples=[];
for(let n=0;n<12;n++){let a,b;if(n%2){b=read(true);a=read(false)}else{a=read(false);b=read(true)}if(a.hash!==b.hash)throw Error('Different query outputs');samples.push({uncached:a.ms,cached:b.ms,hash:a.hash,queries:a.queries})}
const median=xs=>xs.sort((a,b)=>a-b).slice(5,7).reduce((a,b)=>a+b)/2;
console.log(JSON.stringify({snapshots:cases.length,campaigns,samples,median:{uncached:median(samples.map(q=>q.uncached)),cached:median(samples.map(q=>q.cached))}},null,2));
