import assert from 'node:assert/strict';
import {campData} from '../../demo/longlac-camp/data.js';
import {modelData,overviewRows,detailRows} from '../../apps/site-inspect-model.js';
import {campScene,createCampProjection} from '../../apps/camp-scene-model.js';
import {updateCampModel} from '../../apps/camp-refresh-model.js';
import {createRecordQuery,ordered,filtered} from '../../apps/core-workbench-model.js';
const db=campData(),site=db['model-sites'][0],model=modelData(db,site),visible=overviewRows(model.rows);
const project=createCampProjection(),choices=visible.map(r=>r.id);
const med=(fn,n=15)=>{fn();const times=[];for(let i=0;i<n;i++){const start=performance.now();fn(i);times.push(performance.now()-start)}return times.sort((a,b)=>a-b)[n>>1]};
for(const stage of ['design','planned','reported']){
 for(const selected of choices.slice(0,10)){
  const options={stage,date:'2027-04-19',selected,wbs:db.wbs};
  assert.deepEqual(project(model.rows,visible,options),campScene(model.rows,visible,options));
 }
}
const a=med(i=>campScene(model.rows,visible,{stage:'design',selected:choices[i%choices.length],wbs:db.wbs}));
const b=med(i=>project(model.rows,visible,{key:'revision-1:overview',stage:'design',selected:choices[i%choices.length],wbs:db.wbs}));
const sub=detailRows(model.rows,visible.find(r=>model.rows.some(x=>x.detailOf===r.id)).id);
assert.deepEqual(project(model.rows,sub,{key:'revision-1:detail',wbs:db.wbs}),campScene(model.rows,sub,{wbs:db.wbs}));
console.log('Boreal selection projection over '+model.rows.length+' geometry rows: '+a.toFixed(3)+' → '+b.toFixed(3)+' ms ('+(a/b).toFixed(1)+'×); exact geometry and selection.');
const later={...db,'field-reports':[...db['field-reports'],{...db['field-reports'][0],id:'test-new-report'}]};
const full=()=>modelData(later,site),local=()=>updateCampModel(later,site,model,['field-reports','messages']);
assert.deepEqual(local().model,full());assert.equal(local().model.rows,model.rows);assert.equal(local().geometryChanged,false);
const fullMs=med(full),localMs=med(local);
assert.equal(updateCampModel(later,site,model,['activities']).geometryChanged,true);
console.log('Field-only model refresh: '+fullMs.toFixed(3)+' → '+localMs.toFixed(3)+' ms ('+(fullMs/localMs).toFixed(1)+'×); identical data and retained geometry. Model transfer avoided: '+Math.round(JSON.stringify([db['model-elements'],db.components]).length/1024)+' KiB per field-only update.');
const rows=Object.entries(db).flatMap(([kind,v])=>Array.isArray(v)?v.filter(r=>r?.id).map(r=>({kind,id:r.id,r})):[]),s={q:'camp',contains:'',sort:'title'};
const memo=createRecordQuery(rows),first=memo.rows(s);assert.deepEqual(first,ordered(filtered(rows,s),s));assert.equal(first,memo.rows({...s,mode:'board',columns:['id']}));
const raw=med(()=>ordered(filtered(rows,s),s)),fast=med(()=>memo.rows(s));
assert.notEqual(first,memo.rows({...s,q:'water'}));
console.log('Repeated CORE query for paging/view changes: '+raw.toFixed(3)+' → '+fast.toFixed(3)+' ms ('+(raw/fast).toFixed(1)+'×); filter change invalidates cache.');
