import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../demo/demo.js';
import {buildImpact,assessImpact,visibleImpact,draftChange,placementRows,scheduleChange,scheduleDelta,kinds,GEOMETRY} from './design-impact-model.js';
import {priceLine} from '../apps/scope-path-model.js';
import {prepareContext,KINDS as pathKinds} from '../apps/path-multiverse-engine.js';
const db=fresh(),project='harbour-island',rows=kinds.flatMap(k=>(db[k]||[]).map(r=>({...r,recordKind:r.kind,kind:k}))),ctx=buildImpact(rows,project);
const impact=assessImpact(ctx,'hi-tower-t2',[10,-145]);
test('real T2 impact follows exact family, components, owning records and not sibling work',()=>{
 assert.equal(impact.parts.length,444);assert.equal(impact.componentIds.length,444);
 assert.deepEqual(new Set(impact.actIds),new Set(['activity-hi-t2-structure','activity-hi-t2-finish']));
 assert(impact.results.some(x=>x.record.id==='requirement-hi-303'&&x.roles.includes('linked')));
 assert(impact.results.some(x=>x.record.id==='risk-hi-301'));assert(impact.results.some(x=>x.record.id==='assumption-hi-01'));
 assert(impact.results.some(x=>x.record.id==='commitment-hi-02'));assert(impact.results.some(x=>x.record.id==='design-package-hi-detail-t2-finish'));
 assert(impact.started.some(r=>r.id==='activity-hi-t2-structure'));assert(!impact.actIds.includes('activity-hi-t1-fitout'));
 assert.equal(impact.directCost,800000000);assert.deepEqual(impact.placement.errors,[]);
 const found=visibleImpact(impact,{group:'Requirements',search:'outrigger'});assert(found.some(x=>x.record.id==='requirement-hi-303'));
 const forbidden=assessImpact(ctx,'hi-tower-t2',[110,0]);assert(forbidden.placement.errors.length);
 assert.throws(()=>placementRows(forbidden,db[GEOMETRY],db.laydown));
});
test('proposal only or reviewed atomic placement are explicit and preserve all other data',()=>{
 const before=JSON.stringify(db[GEOMETRY]);const price=priceLine({description:'Rework allowance',quantity:'12',rate:'100',unit:'m',allowance:'10'});
 const d=draftChange({id:'change-design-test',project,title:'Tower relocation',reason:'Concept only',date:'2027-04-19',reviewer:'Reviewer',impact,selected:['requirement-hi-303','unrelated-missing'],estimate:price,mode:'placement',action:{owner:'Planner',due:'2027-04-20'},actionId:'action-design-test'});
 assert.equal(d.change.status,'Draft');assert.equal(d.change.value,1320);assert.equal(d.change.days,'');assert.equal(d.change.designImpact.approved,false);
 assert(d.change.links.includes('requirement-hi-303'));assert(!d.change.links.includes('unrelated-missing'));assert.equal(d.action.from,d.change.id);
 const moved=placementRows(impact,db[GEOMETRY],db.laydown);assert.equal(moved.length,444);assert.deepEqual(moved.find(r=>r.id==='hi-tower-t2').box,[-20,40,-175,-115,3,243]);
 assert(moved.every(r=>!Object.hasOwn(r,'kind')));assert.equal(JSON.stringify(db[GEOMETRY]),before);
 const no=draftChange({id:'test',project,title:'Revision',reason:'Review',date:'2027-04-19',reviewer:'Reviewer',impact,mode:'assessment'});assert.equal(no.change.value,'');assert.equal(no.action,null);
});
test('cross-project references and ambiguous IDs are excluded; typed and explicit field links trace',()=>{
 const extra=[{id:'foreign',kind:'requirements',project:'other',links:'hi-tower-t2'},{id:'typed-source',kind:'documents',project,sources:[{id:'hi-tower-t2',kind:GEOMETRY}]},{id:'field-linked',kind:'field-reports',project,about:[{model:project,element:'hi-tower-t2'}]}];
 const i=assessImpact(buildImpact([...rows,...extra],project),'hi-tower-t2');
 assert(!i.results.some(e=>e.record.id==='foreign'));assert(i.results.some(e=>e.record.id==='typed-source'));assert(i.results.some(e=>e.record.id==='field-linked'));
 const d=assessImpact(buildImpact([...rows,{id:'typed-source',kind:'documents',project,links:'hi-tower-t2'},...extra],project),'hi-tower-t2');assert(!d.results.some(e=>e.record.id==='typed-source'));
});
test('native PATH branch sensitivity uses exact original remaining duration, no source change',async()=>{
 const src=Object.fromEntries(pathKinds.map(k=>[k,db[k]||[]])),before=JSON.stringify(src.activities);
 const native=await prepareContext(src,project,'2027-04-19',500);
 const c=scheduleChange(impact,native.baseline,'activity-hi-t2-structure',10);
 const base=native.baseline.rows.find(r=>r.id===c.act);assert.equal(c.n,base.days+10);
 const branch=native.compare([c]),result=scheduleDelta(native.baseline,branch);
 assert.equal(result.runs,500);assert(result.moved.some(r=>r.id===c.act));
 assert.equal(JSON.stringify(src.activities),before);
 assert.throws(()=>scheduleChange(impact,native.baseline,'activity-hi-t4-finish',10));
 console.log('native',native.diagnostics().strategy,'T2 sensitivity',result.finishDelta,'d finish; P80',result.p80Delta,'d');
});
