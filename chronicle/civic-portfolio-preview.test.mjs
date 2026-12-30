import test from 'node:test'
import assert from 'node:assert/strict'
import {CIVICS,POLICY_BY_ID,availablePolicies,policyPreview,policyPortfolioPreview,chosenPolicies} from './civics.js'
const keys=Object.keys(POLICY_BY_ID);
const cities=Object.freeze([
 {id:1,pop:2,buildings:['market','granary']},
 {id:2,pop:3,buildings:['market','library','workshop']},
 {id:3,pop:6,buildings:['market','market','academy','harbor','foundry']},
 {id:4,pop:12,buildings:['monument','press','workshop','library','foundry']},
].map(c=>Object.freeze({...c,buildings:Object.freeze(c.buildings)})));
const state=(n,peace=true)=>({cities:cities.slice(0,n),rivals:[{treaty:true,war:!peace}],culture:{completed:CIVICS.map(q=>q.id),policies:[]}});
test('portfolio previews match every individual civic and institution, including negative and overlapping conditions',()=>{
 for(const n of [0,1,2,3,4])for(const peace of [false,true]){
  const s=state(n,peace),before=JSON.stringify(s);
  for(const ids of [keys,keys.slice(0,5),keys.slice(0,6),availablePolicies(s)]){
   assert.deepEqual(policyPortfolioPreview(s,ids),ids.map(id=>policyPreview(s,id)));
  }
  assert.equal(JSON.stringify(s),before);
 }
})
test('ranking uses fresh conditions after peace, buildings and population change; no stored counts',()=>{
 const s=state(4),before=policyPortfolioPreview(s,keys),foci=['balanced','growth','industry','commerce','science','military','wonders','expansion'],oldPicks=foci.map(focus=>chosenPolicies(s,focus));
 assert.deepEqual(before,keys.map(id=>policyPreview(s,id)));
 const changed={...s,cities:s.cities.map(c=>c.id===2?{...c,pop:6,buildings:[...c.buildings,'academy']}:c),rivals:[{treaty:true,war:true}]};
 const after=policyPortfolioPreview(changed,keys);
 assert.notDeepEqual(before,after);assert.deepEqual(after,keys.map(id=>policyPreview(changed,id)));
 assert.deepEqual(policyPortfolioPreview(s,keys),before);
 for(const focus of foci)assert.equal(chosenPolicies(changed,focus).length,3);
 assert.deepEqual(foci.map(focus=>chosenPolicies(s,focus)),oldPicks);
})
