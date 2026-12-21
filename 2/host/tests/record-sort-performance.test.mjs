import assert from 'node:assert/strict';
import {fresh} from '../../demo/demo.js';
import {campData} from '../../demo/longlac-camp/data.js';
import {value,ordered,asciiLower} from '../../apps/core-workbench-model.js';
import {compareCanadianNumber,compareLocalNumber,compareLocalNumberBase} from '../collation.js';
const str=v=>v==null?'':typeof v==='object'?JSON.stringify(v):String(v);
const old=(rows,s)=>[...rows].sort((a,b)=>{
 const av=value(a,s.sort),bv=value(b,s.sort);
 const cmp=av==null||av===''?(bv==null||bv===''?0:1):bv==null||bv===''?-1:(()=>{const n=typeof av==='number'&&typeof bv==='number'?av-bv:asciiLower(str(av)).localeCompare(asciiLower(str(bv)),'en-CA',{numeric:true});return s.desc?-n:n})();
 return cmp||a.kind.localeCompare(b.kind)||a.id.localeCompare(b.id);
});
const flatten=db=>Object.entries(db).flatMap(([kind,values])=>Array.isArray(values)?values.filter(r=>r&&typeof r.id==='string').map(r=>({kind,id:r.id,r})):[]);
const median=(fn,n=3)=>{fn();const t=[];let out;for(let i=0;i<n;i++){const start=performance.now();out=fn();t.push(performance.now()-start)}return {ms:t.sort((a,b)=>a-b)[n>>1],out}};
for(const [name,db] of [['Harbour Island',fresh()],['Boreal Ridge',campData()]]){
 const rows=flatten(db);assert.ok(rows.length>5000,name+' unexpectedly small '+rows.length);
 const s={sort:'title'},a=median(()=>old(rows,s)),b=median(()=>ordered(rows,s));
 assert.deepEqual(a.out,b.out);
 console.log(name+' '+rows.length+' records: title sort '+a.ms.toFixed(1)+' → '+b.ms.toFixed(1)+' ms ('+(a.ms/b.ms).toFixed(1)+'×); exact order');
 // Verify null, numeric, date, text, mixed field, descending and ties.
 for(const sort of ['id','due','status','field:cost','field:pct'])for(const desc of [false,true]){
  const sample=rows.slice(0,3500);assert.deepEqual(ordered(sample,{sort,desc}),old(sample,{sort,desc}));
 }
}
for(const x of ['Z2','é9','É10','abc','a002','a2','9','10','Å'])for(const y of ['z10','é10','a2','a0002','2','A']){
 assert.equal(Math.sign(compareCanadianNumber(x,y)),Math.sign(x.localeCompare(y,'en-CA',{numeric:true})));
 assert.equal(Math.sign(compareLocalNumber(x,y)),Math.sign(x.localeCompare(y,undefined,{numeric:true})));
 assert.equal(Math.sign(compareLocalNumberBase(x,y)),Math.sign(x.localeCompare(y,undefined,{numeric:true,sensitivity:'base'})));
}
