import assert from 'node:assert/strict';
import {campData} from '../demo/longlac-camp/data.js';
import {modelData,overviewRows,detailRows,validBox} from './site-inspect-model.js';
import {campScene,areaFor} from './camp-scene-model.js';
import {createCampScene} from './camp-scene.js';
const db=campData(),model=modelData(db,db['model-sites'][0]),rows=model.rows,roots=overviewRows(rows),wbs=db.wbs,hier=new Map(wbs.map(r=>[r.id,r])),options={wbs};
assert.equal(typeof createCampScene,'function');
const design=campScene(rows,roots,{...options,stage:'design'});assert.equal(design.rootCount,65);assert.equal(design.rects.length,4621);assert.ok(design.rects.every(x=>validBox(x.box)&&x.state==='solid'&&x.area));assert.equal(new Set(design.rects.map(x=>x.id)).size,65);
// Every visible solid retains the exact leaf geometry and its selected macro.
const by=new Map(rows.map(r=>[r.id,r]));
for(const q of design.rects){const leaf=by.get(q.source);assert(leaf);assert(leaf.shapes.some(b=>JSON.stringify(b)===JSON.stringify(q.box)));assert.equal(leaf.macroOf,q.id)}
const area=roots.filter(r=>areaFor(r,hier)==='lc-cwa-housing-A');assert.equal(area.length,5);
const areaDesign=campScene(rows,area,options);assert.equal(areaDesign.rootCount,5);
const assembly=detailRows(rows,'lc-el-housing-A-01'),part=detailRows(rows,'lc-el-housing-A-01--level-01');
const ass=campScene(rows,assembly,options),lod2=campScene(rows,part,{...options,selected:part[0].id});
assert.equal(lod2.rootCount,50);assert.equal(lod2.rects.length,50);assert.deepEqual(lod2.selectedBox,part[0].box);
assert(ass.rects.every(q=>assembly.some(x=>x.id===q.id)));
const reported=campScene(rows,roots,{...options,stage:'reported'});
assert.equal(reported.rootCount,65);assert.equal(reported.rects.length,103);assert(reported.rects.some(q=>q.state==='staged'));assert(reported.rects.some(q=>q.state==='ghost'));
for(const q of reported.rects.filter(q=>q.state==='solid'))assert(by.get(q.source).asOfShapes.some(b=>JSON.stringify(b)===JSON.stringify(q.box)));
const planned=campScene(rows,roots,{...options,stage:'planned',date:'2027-04-19'});
assert.equal(planned.rootCount,65);assert(planned.rects.every(x=>x.state==='scheduled'||x.state==='ghost'));
const complete=campScene(rows,roots,{...options,stage:'planned',date:'2028-09-29'});assert.equal(complete.rects.length,design.rects.length);assert(complete.rects.every(r=>r.state==='solid'));
console.log('Boreal 3D: all 4,621 canonical leaf shapes, exact visible/source IDs, CWA/assembly picking, 50 parts per floor, reported stage/staging, scheduled envelope and completion pass.');

const {softwareLOD,project3D}=await import('./camp-scene-software.js');
const example=Array.from({length:701},(_,i)=>({id:'B1',state:'solid',source:'B1-'+i,box:[i,i+1,0,1,0,2],colour:'#778899'}));const lod=softwareLOD(example);assert.equal(lod.length,1);assert.deepEqual(lod[0].box,[0,701,0,1,0,2]);assert.equal(lod[0].source,'B1');assert.deepEqual(project3D([0,0,0],[0,0,0],0,.6,3,400,300),[200,150,0]);assert.notDeepEqual(project3D([1,0,0],[0,0,0],0,.6,3,400,300),project3D([1,0,0],[0,0,0],.6,.6,3,400,300));console.log('Software 3D overview retains visible IDs; camera projection and zoom verified.');
