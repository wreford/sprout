import test from 'node:test';
import assert from 'node:assert/strict';
import {sectionModel,sliceModel,sectionView,sectionSVG,sectionDXF} from './section2d.js';
const pos=[0,0,0,10,0,0,10,10,0,0,10,0,0,0,10,10,0,10,10,10,10,0,10,10];
const tri=[0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0];
const model=sectionModel([{name:'cube',mesh:{pos,tri},place:[100,200,300]}],(p,v)=>v.map((x,i)=>x+p[i]));
const perimeter=s=>s.reduce((t,q)=>t+Math.hypot(q.b[0]-q.a[0],q.b[1]-q.a[1]),0);
test('true translated cuts of a closed cube have 40 mm perimeter on all axes, not the original part origin',()=>{
 for(const [axis,value] of Object.entries({x:105,y:205,z:305})){const seg=sliceModel(model,axis,value);assert.equal(seg.length,8);assert.equal(perimeter(seg),40);}
 assert.deepEqual(model.lo,[100,200,300]);assert.deepEqual(model.hi,[110,210,310]);
 assert.deepEqual(sliceModel(model,'y',211),[]);
});
test('a plane across a face yields edges without triangulation diagonals',()=>{const s=sliceModel(model,'y',200);assert.equal(s.length,4);assert.equal(perimeter(s),40)});
test('DXF millimetres and SVG vector path preserve the cut',()=>{
 const s=sliceModel(model,'y',205),v=sectionView(model,'y',s);assert(v.paths.includes('M100,-'));
 const svg=sectionSVG(model,'y',205,s);assert.match(svg,/width=".*mm"/);assert(svg.includes(v.paths));
 const dxf=sectionDXF(s);assert.match(dxf,/\$INSUNITS\n70\n4/);assert.equal((dxf.match(/\nLINE\n/g)||[]).length,8);
});
