// Real worker + SQLite memory fixture. No user browser or stored project touched.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sqlite} from '../lab/lab.js';
import {fresh,seedRows,past} from '../demo/demo.js';
import * as E from './store-worker.js';
import {fineSceneItems,fineShape,FINE_SOLID_BUDGET} from './site-fine-model.js';
import {modelEnvelopeLayers,exportGeoJSON,metresFromLonLat} from './site-gis-model.js';
const db=fresh(), model=db['model-elements'], all=new Map(model.map(x=>[x.id,x]));
const shapes=r=>r.reduce((n,x)=>n+x.shapes.length,0);
const noParent=rs=>{const ids=new Set(rs.map(x=>x.id));assert.equal(ids.size,rs.length);for(const r of rs){let p=r;while(p?.detailOf){assert(!ids.has(p.detailOf),r.id+' draws a selected ancestor');p=all.get(p.detailOf)}}};
const sq=await sqlite(), rows=seedRows(null);
globalThis.onmessage=null;let messages=[];globalThis.postMessage=m=>messages.push(m);
const W=await import('./worker.js');
await W.prepare(async u=>readFileSync(new URL(u),'utf8'),new sq.oo1.DB(':memory:'));
E.write(W.store(),{put:rows.map(([k,id,r,p])=>[k,id,JSON.stringify(r),p]),seed:true,past:past(rows)});
const source=readFileSync(new URL('../apps/site.sp',import.meta.url),'utf8');
const before=W.store().selectValue('select count(*) from records');
await W.opened('site',source,'2027-04-19','Fictional fixture');
const find=(v,tag)=>v?.tag===tag?v:(v?.$||[]).map(x=>find(x,tag)).find(Boolean);
const turn=async(event,tag='scene')=>{
  messages=[];await W.sent(event);const m=messages.findLast(x=>x.view);
  assert(m,messages.map(x=>x.notes).join(' / '));assert(!m.notes?.length,m.notes?.join(' / '));
  const v=find(m.view,tag);assert(v,JSON.stringify(event));return {v,m};
};
const macro=(await turn({on:'show',is:'model'})).v;assert.equal(macro.items.length,23);assert.equal(shapes(macro.items),60);noParent(macro.items);
const t=performance.now(), work=(await turn({on:'detail',is:'#site-assemblies'})).v, elapsed=performance.now()-t;
assert.equal(work.items.length,459);assert(work.dated);assert.deepEqual(work.backdrop.map(x=>x.id),["hi-island-fill"]);assert(!work.items.some(x=>x.id==="hi-island-fill"));noParent(work.items);assert.equal(work.items.every(x=>all.has(x.id)),true);
assert(shapes(work.items)>=570);assert(work.items.some(x=>x.state==='going-in'));
const old=(await turn({on:'day',text:'2025-01-01'})).v;assert.deepEqual(old.items.map(x=>x.id),work.items.map(x=>x.id));assert(old.items.some((x,i)=>x.state!==work.items[i].state));
await turn({on:'cwa',is:'construction-work-area-hi-towers-2'});
const area=(await turn({on:'detail',is:'#area-leaves'})).v;assert(area.items.length>1400);assert.deepEqual(area.backdrop,[]);noParent(area.items);assert.equal(area.items.every(x=>/^hi-tower-t[1-5]/.test(x.id)),true);
const filtered=await turn({on:'component-find',text:'t2'});
assert.deepEqual(filtered.v.items.map(x=>x.id),area.items.map(x=>x.id),'search filters picker only');
const tower=(await turn({on:'detail',is:'#leaf:hi-tower-t2'})).v;
assert(tower.items.length>280);assert(tower.dated);noParent(tower.items);assert(tower.items.every(x=>x.id.startsWith('hi-tower-t2--')));
const assembly=(await turn({on:'detail',is:'hi-tower-t2'})).v;assert(assembly.items.length>10);assert(!assembly.dated);noParent(assembly.items);
const dated=(await turn({on:'dated'})).v;assert(dated.dated);
const fine=(await turn({on:'fine'})).v;assert(fine.fine);
const copy=JSON.stringify(fine.items), refined=fineSceneItems(fine);
assert.equal(JSON.stringify(fine.items),copy);assert.deepEqual(refined.map(x=>[x.id,x.box,x.state]),fine.items.map(x=>[x.id,x.box,x.state]));
assert(shapes(refined)>shapes(fine.items));assert(shapes(refined)<=FINE_SOLID_BUDGET);
assert.deepEqual(fineSceneItems({...fine,model:'other'}),fine.items);
assert.strictEqual(fineSceneItems({...fine,fine:false}),fine.items);
assert.strictEqual(fineSceneItems({...work,fine:true}),work.items,'no full-scene LOD3 expansion');
for(const r of refined){const orig=fine.items.find(x=>x.id===r.id);for(const b of r.shapes.filter(Array.isArray)){
  assert(orig.shapes.some(s=>Array.isArray(s)&&b.every((v,i)=>i%2?v<=s[i]+1e-9:v>=s[i]-1e-9)));
}}
const pipe=model.find(x=>x.ifc==='IfcPipeSegment'&&x.shapes.some(s=>!Array.isArray(s))), beam=pipe.shapes[0];
const segment=fineShape(pipe,beam);
assert(segment.length>1);assert.deepEqual(segment[0].from,beam.from);assert.deepEqual(segment.at(-1).to,beam.to);
for(const p of segment)assert.equal(p.size,beam.size);
const map=(await turn({on:'show',is:'map'},'map')).v;
assert.deepEqual(map.items.map(x=>x.id),assembly.items.map(x=>x.id));
const layers=modelEnvelopeLayers(work.items,work.date), exact=layers.flatMap(l=>l.features);
assert(exact.length>450);assert.equal(new Set(exact.map(x=>x.modelElement)).size,exact.length);
const a={latitude:43.608,longitude:-79.356,turn:17},geo=exportGeoJSON(layers,a);
assert.equal(geo.features.length,exact.length);
for(const f of geo.features){
  assert.equal(f.properties.origin,'derived fictional BIM bounding envelope');
  const r=all.get(f.properties.modelElement), xy=metresFromLonLat(a,f.geometry.coordinates[0][0]);
  assert(Math.abs(xy[0]-r.box[0])<.001&&Math.abs(xy[1]-r.box[2])<.001);
}
assert.equal(W.store().selectValue('select count(*) from records'),before,'display events never write project records');
console.log(JSON.stringify({overviewElements:macro.items.length,overviewShapes:shapes(macro.items),datedAssemblyElements:work.items.length,datedAssemblyShapes:shapes(work.items),areaLeafElements:area.items.length,areaLeafShapes:shapes(area.items),fullTowerElements:tower.items.length,fullTowerShapes:shapes(tower.items),closeupOriginal:shapes(fine.items),closeupRefined:shapes(refined),gisLinkedFootprints:exact.length,assemblyFixtureTurnMs:Math.round(elapsed),persistedRecords:before}));
