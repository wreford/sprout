import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';import {gunzipSync} from 'node:zlib';
import {readIfc,parseStep,resolveOpenings} from './ifc-viewer-model.js';
import Module from '../../parametricIDE/vendor/manifold.js';
const f=n=>fs.readFileSync(new URL('./ifc-samples/'+n+'.ifc',import.meta.url)),r=n=>readIfc(f(n).toString()),near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} ≠ ${b}`);
const cases=[['beam-extruded-solid',300,'992e131c2c67752cd378f03156ad9a3a26837693'],['beam-straight-i-shape-tessellated',92,'82c788b7541883aaad191eb6c064216699e882eb'],['basin-tessellation',234,'f1e80e0d8452eb9d63f3f3fc8438f0d0a5e3c76d'],['brep-model',12,'71636afdf1778e540642a5a8d3b016f06eb8c9ea'],['extruded-solid',12,'7793f9826b3b8d61755c77a8cbf5a0f01db0cd1d'],['mapped-shape-with-transformation',12,'6bcb4604b1ee66624466b69724f781c0e8b912e5'],['slab-openings',340,'63554f3ce14acc29f0f28c2c7d5c374a9a659b98']];
for(const [n,tri,hash] of cases)test(n+' original bytes, genuine geometry and IFC4X3 schema',()=>{const b=f(n),m=r(n);assert.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),hash);assert.equal(m.schema,'IFC4X3_ADD2');assert.equal(m.triangles,tri);assert(m.drawn>0);assert(m.unitKnown);assert(m.elements.every(e=>e.positions.every(Number.isFinite)));assert.equal(m.warnings.length,n==='slab-openings'?1:0)});
test('physical dimensions and mapped rotation',()=>{const beam=r('beam-extruded-solid').elements[0].box;near(beam[3]-beam[0],.1);near(beam[4]-beam[1],1);near(beam[5]-beam[2],.2);assert.deepEqual(r('brep-model').elements[0].box,r('extruded-solid').elements[0].box);const m=r('mapped-shape-with-transformation').elements[0].box;near(m[3]-m[0],Math.SQRT1_2);near(m[4]-m[1],Math.SQRT1_2);near(m[5]-m[2],2)});
test('real opening and recess cuts; failed kernel stays explicit',async()=>{const a=r('slab-openings');await resolveOpenings(a,async()=>{throw Error('Unavailable')});assert.equal(a.warnings.length,1);assert.equal(a.elements[0].cutApplied,undefined);const m=await resolveOpenings(r('slab-openings'),async()=>{const x=await Module({wasmBinary:fs.readFileSync(new URL('../../parametricIDE/vendor/manifold.wasm',import.meta.url))});x.setup();return x});assert.equal(m.elements[0].cutApplied,2);assert.equal(m.triangles,616);assert.equal(m.warnings.length,0);assert.equal(m.elements.filter(e=>e.opening).length,2)});
test('reject incomplete, duplicate, and non-IFC input',()=>{assert.throws(()=>parseStep('<svg/>'),/Not an IFC/);const s=f('extruded-solid').toString();assert.throws(()=>parseStep(s.replace('END-ISO-10303-21;','')),/footer/);assert.throws(()=>parseStep(s.replace('#1001=','#1000=')),/unique/);const m=readIfc(s.replace('IFCEXTRUDEDAREASOLID','IFCUNSUPPORTEDSOLID'));assert.equal(m.drawn,0);assert(m.warnings.some(w=>w.message.includes('Unsupported IFC shape')))});
test('original KIT IFC4 whole building: all physical bodies, levels, openings and clipping',async()=>{
 const packed=fs.readFileSync(new URL('./ifc-samples/fzk-house.ifc.gz',import.meta.url)),b=gunzipSync(packed);assert.equal(b.length,2570803);const browserBytes=Buffer.from(await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());assert.deepEqual(browserBytes,b);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),'70cc8ff245fc0894201d96496c031005a5cbd7a96b22d8a1b87c5a883fb77994');
 const k=await Module({wasmBinary:fs.readFileSync(new URL('../../parametricIDE/vendor/manifold.wasm',import.meta.url))});k.setup();
 const m=await resolveOpenings(readIfc(b.toString(),{kernel:k}),async()=>k);
 assert.equal(m.schema,'IFC4');assert.equal(m.sourceProducts,121);assert.equal(m.drawn,107);assert.equal(m.triangles,24292);
 assert(m.elements.filter(e=>!e.triangleCount).every(e=>e.type==='IFCANNOTATION'));
 assert.deepEqual(m.storeys.map(x=>[x.name,x.elevation]),[['Erdgeschoss',0],['Dachgeschoss',2.7]]);
 assert.equal(m.elements.filter(e=>e.storey).length,120);
 assert.equal(m.elements.filter(e=>e.cutApplied).length,9);
 assert(m.elements.some(e=>e.space));
 const clipped=m.elements.find(e=>e.id===67536);assert(clipped.triangleCount>0);near(clipped.box[5],3.373205077648163);
 assert(m.elements.every(e=>e.positions.every(Number.isFinite)));
 assert.deepEqual(m.warnings.map(w=>w.message).sort(),['No Body representation','Viewer default colours; IFC presentation styles not applied']);
});
test('planar clipping respects agreement flag and placement; bounded plane only cuts within boundary',async()=>{
 const k=await Module({wasmBinary:fs.readFileSync(new URL('../../parametricIDE/vendor/manifold.wasm',import.meta.url))});k.setup();
 const original=f('extruded-solid').toString().replace("'SweptSolid',(#1021)","'Clipping',(#15000)");
 const make=(flag,bounded)=>original.replace(/ENDSEC;\s*END-ISO-10303-21;/,`
 #15000=IFCBOOLEANCLIPPINGRESULT(.DIFFERENCE.,#1021,#15001);
 #15001=${bounded?'IFCPOLYGONALBOUNDEDHALFSPACE(#15002,'+flag+',#15005,#15006)':'IFCHALFSPACESOLID(#15002,'+flag+')'};
 #15002=IFCPLANE(#15003);
 #15003=IFCAXIS2PLACEMENT3D(#15004,$,$);
 #15004=IFCCARTESIANPOINT((0.,0.,1000.));
 #15005=IFCAXIS2PLACEMENT3D(#901,$,$);
 #15006=IFCPOLYLINE((#15007,#15008,#15009,#15010,#15007));
 #15007=IFCCARTESIANPOINT((0.,-600.));
 #15008=IFCCARTESIANPOINT((600.,-600.));
 #15009=IFCCARTESIANPOINT((600.,600.));
 #15010=IFCCARTESIANPOINT((0.,600.));
 ENDSEC;END-ISO-10303-21;`);
 const above=readIfc(make('.T.',false),{kernel:k}).elements[0],below=readIfc(make('.F.',false),{kernel:k}).elements[0];
 assert.deepEqual(above.box,[.5,-.5,1,1.5,.5,2]);assert.deepEqual(below.box,[.5,-.5,0,1.5,.5,1]);
 const b=readIfc(make('.T.',true),{kernel:k}).elements[0];assert.deepEqual(b.box,[.5,-.5,0,1.5,.5,2]);assert(b.triangleCount>12);
 // Actual signed volume (m^3): half footprint is cut below the plane.
 let v=0;for(let i=0;i<b.positions.length;i+=9){const [a,c,d,e,f,g,h,j,l]=b.positions.slice(i,i+9);v+=(a*(f*l-g*j)-c*(e*l-g*h)+d*(e*j-f*h))/6}near(v,1.5);
});
