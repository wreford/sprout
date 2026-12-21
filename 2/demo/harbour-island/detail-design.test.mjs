import assert from 'node:assert/strict';
import {test} from 'node:test';
import {fresh,seedRows,designUpgradeRows,DEMO_VERSION,DELIVERABLE_DEMO_VERSION,PROJECT} from '../demo.js';
import {expandDesign} from './detail-design.js';
import {inventory,referenceMesh,editableSource} from '../../../parametricIDE/harbour-parts-model.js';
import {readFileSync} from 'node:fs';
import {loadCurrent,currentSource,evaluateCurrent} from '../../../parametricIDE/current-sprout.js';
const model=fresh(),base=Object.fromEntries(Object.entries(model).map(([k,rs])=>[k,rs.filter(r=>!r.designFamily)]));
const designs=model['model-elements'].filter(r=>r.designFamily),components=model.components.filter(r=>r.designFamily),byId=new Map(model['model-elements'].map(r=>[r.id,r])),compById=new Map(model.components.map(r=>[r.id,r])),activityById=new Map(model.activities.map(r=>[r.id,r])),wbsById=new Map(model.wbs.map(r=>[r.id,r]));
const total=(data,key)=>data.components.reduce((n,r)=>n+(Number(r[key])||0),0);
test('new designs do not rewrite original model, cost, carbon or master schedule',()=>{
 assert.equal(DEMO_VERSION,10);assert.equal(DELIVERABLE_DEMO_VERSION,9);
 assert.equal(base['model-elements'].length,2626);assert.equal(base.components.length,2624);
 assert.equal(designs.length,630);assert.equal(components.length,630);assert.equal(model.activities.length,70);
 assert.deepEqual(expandDesign(base),{'model-elements':designs,components});
 assert.deepEqual(expandDesign(model),{'model-elements':[],components:[]});
 assert.equal(total(model,'cost'),total(base,'cost'));assert.equal(total(model,'carbon'),total(base,'carbon'));
 for(const [k,rs] of Object.entries(model))assert.equal(new Set(rs.map(r=>r.id)).size,rs.length,'Duplicate '+k);
 assert.equal(designs.reduce((sum,r)=>sum+r.cadSource.length,0)<600000,true);
});
test('every leaf has one source, correct parent, WBS/activity and contained geometry',()=>{
 const families=new Set(),parents=new Set();
 for(const r of designs){
  const parent=byId.get(r.detailOf),c=compById.get(r.component),pc=compById.get(c.detailOf);
  assert.ok(parent&&pc&&byId.has(r.macroOf)&&compById.has(c.macroOf));
  assert.equal(c.modelElement,r.id);assert.equal(parent.component,pc.id);assert.equal(c.activity,pc.activity);assert.equal(c.wbs,pc.wbs);
  assert.equal(activityById.get(c.activity).project,PROJECT);assert.equal(wbsById.get(c.wbs).project,PROJECT);
  assert.equal(r.lod,2);assert.match(r.designStatus,/fictional.*not approved/);assert.ok(currentSource(r.cadSource));assert.ok(r.cadSource.includes('east-span : '));assert.equal(c.cadSource,undefined);
  assert.ok(r.shapes.every(s=>s.every((x,i)=>Number.isFinite(x)&&(i%2?x<=parent.box[i]&&x>s[i-1]:x>=parent.box[i]))));
  assert.equal(referenceMesh(r).triangles.length,r.shapes.length*36);
  for(const k of ['cost','carbon','qty','quantity'])assert.equal(c[k],undefined);
  families.add(r.designFamily);parents.add(r.detailOf)
 }
 assert.equal(families.size,11);assert.ok(parents.size>200);
 const pp=inventory([...model['model-elements'].map(r=>({...r,kind:'model-elements'})),...model.components.map(r=>({...r,kind:'components'}))]);
 assert.ok(designs.every(r=>{const found=pp.get('model-elements',r.id),c=pp.pairs.get(found);return c?.id===r.component&&editableSource(c,found)===r.cadSource}));
});
test('v9->10 migration is pairwise additive and never restores deleted or edited parents',()=>{
 const stock=seedRows(null).filter(([, ,r])=>!r.designFamily).map(([k,id,r])=>[k,id,r]),keys=stock.map(([k,id])=>[k,id]);
 assert.equal(designUpgradeRows(stock,keys).length,1260);
 // ID-only lists deliberately cannot certify the stored geometry.
 assert.equal(designUpgradeRows(keys,keys).length,0);
 const target=designs[0],mate=compById.get(target.component);
 const withoutParent=stock.filter(([k,id])=>k!=='model-elements'||id!==target.detailOf);
 assert.ok(!designUpgradeRows(withoutParent,keys).some(([,id])=>id===target.id||id===mate.id));
 const changedParent=stock.map(([k,id,r])=>k==='model-elements'&&id===target.detailOf?[k,id,{...r,box:r.box.map(x=>x+1)}]:[k,id,r]);
 assert.ok(!designUpgradeRows(changedParent,keys).some(([,id])=>id===target.id||id===mate.id));
 assert.ok(!designUpgradeRows(stock,[...keys,['components',mate.id]]).some(([,id])=>id===target.id||id===mate.id));
 const next=[...stock,...designUpgradeRows(stock,keys)];
 assert.equal(designUpgradeRows(next,keys).length,0);
 assert.equal(designUpgradeRows(stock.filter(([k,id])=>!(k==='projects'&&id===PROJECT)),keys).length,0);
});

test('all CAD studies are native current-Sprout programs, not legacy fallback',async()=>{
 await loadCurrent(file=>readFileSync(new URL('../../../2/sprout/'+file,import.meta.url),'utf8'));
 const checked=new Set();
 for(const r of designs){
  const p=evaluateCurrent(r.cadSource).get('body');assert.ok(p?.part&&p.features);
  assert.equal(Object.values(p.features).filter(x=>x?.feature==='extrude').length,r.shapes.length);
  if(!checked.has(r.designFamily)){
   const values=evaluateCurrent(r.cadSource.replace(/east-span : (\d+)/,(_,span)=>'east-span : '+Number(span)*2));
   assert.notDeepEqual(values.get('body').features,p.features);
   checked.add(r.designFamily);
  }
 }
 assert.equal(checked.size,11);
});
