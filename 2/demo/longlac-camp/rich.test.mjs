import assert from 'node:assert/strict';
import {campData,baseCampData,campSeedRows,campPast,campUpgradePlan,CAMP} from './data.js';
import {CAMP_PHOTO_SCENES,CAMP_RICH_VERSION} from './rich.js';
import {fieldEntries,imageSource} from '../../host/field-events.js';
import {context,belongs,summary} from '../../host/quantity-progress-model.js';
import {modelData,overviewRows,detailRows,validBox} from '../../apps/site-inspect-model.js';
import {projection} from '../../apps/stock-model.js';
import {asLocal} from '../../apps/site-inspect-model.js';
import {sqlite} from '../../lab/lab.js';
import * as E from '../../host/store-worker.js?workspace=longlac-camp';
import * as D from './data.js';
const db=campData(),base=baseCampData(),rows=campSeedRows(),ix=k=>new Map(db[k].map(r=>[r.id,r]));
assert.equal(E.storeWorkspace,CAMP);
assert.equal(db['model-elements'].length,4586);
assert.equal(db.components.length,4586);
const model=modelData(db,db['model-sites'][0]);assert.equal(model.invalid,0);assert.equal(overviewRows(model.rows).length,65);
const es=ix('model-elements'),cs=ix('components');
for(const e of es.values()){assert(validBox(e.box));for(const b of e.shapes)assert(validBox(b));assert(cs.has(e.component));if(e.detailOf)assert(es.has(e.detailOf));for(const b of e.asOfShapes||[])assert(validBox(b));for(const b of e.asOfStaging||[]){assert(es.has(b.source));assert(validBox(b.box))}}
const dorms=[...es.values()].filter(e=>!e.detailOf&&e.id.includes('housing'));assert.equal(dorms.length,40);for(const m of dorms){const levels=detailRows(model.rows,m.id).filter(e=>e.ifc==='IfcBuildingStorey');assert.equal(levels.length,2);for(const floor of levels){const rooms=detailRows(model.rows,floor.id).filter(e=>e.stage==='modules');assert.equal(rooms.length,25);assert.equal(rooms.reduce((n,e)=>n+e.beds,0),50)}}
const activities=ix('activities'),wbs=ix('wbs'),reports=ix('field-reports'),inventory=ix('inventory'),ctx=context(db,CAMP);
assert.equal(ctx.measures.length,65);assert.equal(ctx.claims.length,6);for(const m of ctx.measures){assert(belongs(ctx,m.package,m.activity,m.component));assert(m.planned>0);assert.equal(summary(m,ctx.claims).percent,0,'all evidence remains pending');}
const images=fieldEntries(db,CAMP).observations.filter(r=>r.hasPhoto);assert.equal(images.length,6);assert.equal(imageSource('https://outside.example/photo.jpg'),null);assert.equal(imageSource('/2/demo/longlac-camp/photos/other.webp'),null);
for(const sc of CAMP_PHOTO_SCENES){
 const field=reports.get('lc-field-rich-'+sc.key),m=es.get(field.about[0].element),macro=es.get(m.macroOf);
 assert.equal(field.photo.synthetic,true);assert(field.notes.includes('Synthetic'));assert(macro.asOfShapes===undefined&&macro.asOf==='2027-04-19');assert(m.asOfShapes.length||macro.asOfStaging.length||sc.key==='housing-A');assert.equal(field.photo.name,sc.asset);assert.equal(images.find(x=>x.r.id===field.id).photo,'/2/demo/longlac-camp/photos/'+sc.asset);
 const xy=asLocal(db['model-sites'][0],field.fix.latitude,field.fix.longitude);assert(Math.abs(xy[0]-sc.camera[0])<2);assert(Math.abs(xy[1]-sc.camera[1])<2);
 const w=wbs.get(cs.get(m.component).wbs),a=activities.get(w.control),mat=inventory.get('lc-mat-'+sc.key+'-01');assert(Math.abs(a.pct-100*w.completedQuantity/w.plannedQuantity)<.6);assert(!projection(mat).invalid);assert(field.links.includes(w.id));assert(field.links.includes(mat.id));
}
const milestoneDates=db.milestones.slice(-4).map(m=>m.date);assert.deepEqual([...milestoneDates].sort(),milestoneDates);assert(milestoneDates.at(-1)<=db.projects[0].finish);
const baseRows=Object.entries(base).flatMap(([k,rs])=>rs.map((r,i)=>[k,r.id,r,i])).concat([['meta','kinds',{id:'kinds',workspace:CAMP,list:Object.keys(base),version:10},0]]);
const tuples=baseRows.map(([k,id,data,pos])=>[k,id,JSON.stringify(data),pos]),hist=baseRows.map(([k,id])=>[k,id]);
const plan=campUpgradePlan(tuples,hist);assert.equal(plan.blocked.length,0);assert.equal(plan.version,CAMP_RICH_VERSION);assert(plan.added.length>9000);assert(plan.updated.length>500);
// Real isolated SQLite migration, including rollback and edits.
const S=await sqlite(),store=new S.oo1.DB(':memory:');E.ready(store);
E.write(store,{put:tuples,seed:true,past:campPast(baseRows)});
const original=JSON.parse(store.selectValue("select data from records where kind='model-elements' and id='lc-el-housing-A-01'"));
const edited={...original,element:'User-edited housing model',box:[-20,20,-20,20,0,8]};
E.write(store,{put:[['model-elements',edited.id,JSON.stringify(edited),0]],del:[['requirements','lc-req-power-01']],who:'QA local edit'});
const before=()=>store.selectArrays('select kind,id,pos,data from records order by kind,id');
const snap=before(),log=store.selectArrays('select * from changes order by n');
store.exec("create trigger qa_rollback before insert on records when new.kind='progress-claims' begin select raise(rollback,'fixture migration rollback'); end");
assert.throws(()=>E.applyCampDetailUpgrade(store,D),/fixture migration rollback/);assert.deepEqual(before(),snap);assert.deepEqual(store.selectArrays('select * from changes order by n'),log);
store.exec('drop trigger qa_rollback');
const result=E.applyCampDetailUpgrade(store,D);assert(result.added>8000);assert.equal(result.withheldWorkfaces,2);
assert.deepEqual(JSON.parse(store.selectValue("select data from records where kind='model-elements' and id='lc-el-housing-A-01'")),edited);
assert.equal(store.selectValue("select count(*) from records where id='lc-req-power-01'"),0);assert.equal(store.selectValue("select count(*) from records where id like 'lc-el-housing-A-01--%'"),0);
assert.equal(store.selectValue("select count(*) from records where id in ('lc-field-rich-housing-A','lc-field-rich-power')"),0);
assert.equal(store.selectValue("select data->>'version' from records where kind='meta'"),CAMP_RICH_VERSION);assert.equal(E.applyCampDetailUpgrade(store,D),null);assert.equal(store.selectValue('pragma quick_check(1)'),'ok');assert.deepEqual(store.selectArrays('select * from changes where n<=? order by n',[log.at(-1)[0]]),log);store.close();
console.log('Boreal geometry, 4,000 beds, six model-derived photos, linked quantity/stock records, dates, isolated migration, rollback and local edits pass.');
