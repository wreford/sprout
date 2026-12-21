import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../demo/demo.js';
import {elementReferences} from './model-references.js';
import {indexXray,reveal} from './site-xray-model.js';
import {buildImpact} from './design-impact-model.js';
import {modelData} from '../apps/site-inspect-model.js';
import {planPolygons,sectionPolygons,polygonBounds} from '../apps/site-drawing-model.js';
const db=fresh(),model='harbour-island',els=db['model-elements'],refs=elementReferences(els,model),anchor=db['model-sites'][0];
test('all seeded field attachments now include an exact canonical model ID',()=>{
 const links=db['field-reports'].flatMap(r=>r.about||[]);assert.equal(links.length,680);assert(links.every(a=>a.model===model&&a.elementId&&refs.resolve(a)?.id===a.elementId));
 assert.equal(refs.resolve('tower-t1').id,'hi-tower-t1');assert.equal(refs.resolve('Tower T1<1>').id,'hi-tower-t1');assert.equal(refs.resolve('hi-tower-t1').id,'hi-tower-t1');
 assert.equal(refs.resolve({model:'elsewhere',element:'tower-t1'}),null);
 assert.equal(refs.resolve({model,element:'tower-t1',elementId:'deleted'}),null);
 assert.equal(elementReferences([{model,id:'hi-tower-t1',element:'A'},{model,id:'x',element:'tower-t1'}],model).resolve('tower-t1'),null);
 assert.equal(elementReferences([{model,id:'a',element:'Tower'},{model,id:'b',element:'Tower'}],model).resolve('Tower'),null);
});
test('legacy short and display references join X-ray and design impacts without rewriting source records',()=>{
 const chosen=els.find(e=>e.id==='hi-tower-t1'), report={kind:'field-reports',project:model,id:'legacy-report',title:'Old observation',about:[{model,element:'tower-t1'}]},rows=[{...chosen,kind:'model-elements'},report];
 const graph=indexXray(rows,model,[{report:report.id,element:'tower-t1'}]);assert(reveal(graph,{id:chosen.id,type:'element'}).rows.some(r=>r.record.id===report.id));
 const impact=buildImpact(rows,model,model);assert(impact.x.incoming.get(chosen.id).some(x=>x.id===report.id));
 const raw=structuredClone(db['field-reports'][0]);raw.about=[{model,element:'tower-t1'}];
 const snapshot={...db,'field-reports':[raw],messages:[]};const d=modelData(snapshot,anchor);
 assert.equal(d.reports[0].about[0].element,'hi-tower-t1');assert.equal(raw.about[0].element,'tower-t1');
});
test('explicit component identity wins a renamed record, ambiguous legacy matches stay unlinked',()=>{
 const a={model,project:model,id:'x',element:'Display name',component:'c',box:[0,1,0,1,0,1]},c={id:'c',project:model,name:'New name',activity:'a'},act={id:'a',project:model};
 const d=modelData({'model-elements':[a,{...a,id:'y',component:undefined}],components:[c,{...c,id:'d',name:'Display name'},{...c,id:'e',name:'Display name'}],activities:[act]},anchor);
 assert.equal(d.rows[0].comp.id,'c');assert.equal(d.rows[0].activity.id,'a');assert.equal(d.rows[1].comp,null);assert(d.rows[1].ambiguous);
});
test('plan and sections preserve holes, separations and actual sloped solid paths',()=>{
 const island=els.find(e=>e.id==='hi-island-fill');assert.equal(planPolygons(island).length,3);
 const gaps={box:[0,10,0,10,0,10],shapes:[[0,2,0,2,0,2],[8,10,8,10,8,10]]};
 assert.equal(planPolygons(gaps).length,2);assert.equal(sectionPolygons(gaps,'x',5).length,0);assert.equal(sectionPolygons(gaps,'y',5).length,0);
 assert.deepEqual(polygonBounds(sectionPolygons(gaps,'x',1)),[0,2,0,2]);
 const outfall=els.find(e=>e.id==='hi-outfall'),low=polygonBounds(sectionPolygons(outfall,'x',-1200)),high=polygonBounds(sectionPolygons(outfall,'x',-500));assert(low&&high);assert(low[3]<high[2],'sloped pipe at far end is lower, not full height everywhere');
 const gas=els.find(e=>e.id==='hi-gas-main');assert.equal(planPolygons(gas).length,3);
 const diag={shapes:[{from:[0,0,0],to:[10,10,0],size:1}],box:[-1,11,-1,11,-1,1]};const face=planPolygons(diag)[0];const area=Math.abs(face.reduce((n,p,i)=>n+p[0]*face[(i+1)%face.length][1]-p[1]*face[(i+1)%face.length][0],0))/2;
 assert(area<20&&area>13,'diagonal element is not a huge rectangular envelope');
});
