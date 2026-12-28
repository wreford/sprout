// Shared owner/supply lookup compared with independent full economy evaluations.
// Identical Sprout scoring and ordering in both paths; actual campaign snapshots.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createEngine} from './engine.js'
import {watchStart,watchStep} from './watch-model.js'
import {districtOrder,DEFAULT_AUTO} from './automation.js'
import * as G from './game-model.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),cases=[],campaigns=[],settings={...DEFAULT_AUTO,production:true,focus:'balanced'};
for(const [seed,region,focus] of [[825190,'mekong','balanced'],[23151,'andes','balanced'],[43611,'nile','balanced']]){
 const {state,map}=watchStart(E,seed,{scenario:{id:'industry',region,rivals:1,difficulty:'easy',victory:'sandbox'},story:true});let s=state;
 while(s.turn<44&&!s.victory){s=watchStep(E,s,map,focus).state;if([12,18,24,30,36,44].includes(s.turn))cases.push({s,map})}
 campaigns.push({seed,region,focus,turn:s.turn,cities:s.cities.length,techs:s.techs.length,roles:s.cities.map(c=>({city:c.name,pop:c.pop,heritage:c.heritage,role:G.cityDistrict(c)?.district||null})),score:s.score});
}
function independent(s,map,c){
 if(c.pop<3||c.workPolicy&&!c.workPolicyAuto)return null;
 const current=c.workPolicy||'balanced',keys=Object.keys(G.WORK_POLICIES).filter(k=>k==='balanced'||G.cityDistrict({...c,workPolicy:k}));
 if(keys.length===1)return null;
 const choices=keys.map(k=>{const e=G.economy(E,s,map,{...c,workPolicy:k});return {key:k,value:E.runPolicy('district-choice-value',[e.food,e.prod,e.gold,e.science,c.pop,k===current])}});
 const key=choices.sort((a,b)=>b.value-a.value||a.key.localeCompare(b.key))[0].key;
 return key!==current?{type:'work-policy',city:c.id,key,automatic:true}:null;
}
function run(shared){
 const out=[],start=performance.now();
 for(const {s,map} of cases)for(let i=0;i<5;i++)for(const c of s.cities)out.push(shared?districtOrder(E,s,map,c,settings):independent(s,map,c));
 return {ms:performance.now()-start,hash:createHash('sha256').update(JSON.stringify(out)).digest('hex'),queries:out.length};
}
run(false);run(true);const samples=[];
for(let i=0;i<12;i++){let a,b;if(i%2){b=run(true);a=run(false)}else{a=run(false);b=run(true)}if(a.hash!==b.hash)throw Error('Different choices');samples.push({independent:a.ms,shared:b.ms,hash:a.hash,queries:a.queries})}
const median=xs=>xs.sort((a,b)=>a-b).slice(5,7).reduce((a,b)=>a+b)/2;
console.log(JSON.stringify({snapshots:cases.length,campaigns,samples,median:{independent:median(samples.map(q=>q.independent)),shared:median(samples.map(q=>q.shared))}},null,2));
