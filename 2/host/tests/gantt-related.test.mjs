// Real fictional Harbour fixture in a disposable in-memory database.
// The optimized candidate lookup must keep all old exact matches and preserve
// the original related() default (substring/direct-ID) and history semantics.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as C from '../../sprout/compile.js';
import {seedRows,past} from '../../demo/demo.js';
import * as E from '../store-worker.js';
const warn=console.warn;console.warn=()=>{};
const sqlite=await (await import('../../../engine/vendor/sqlite/sqlite3.js')).default({print(){},printErr(){},wasmBinary:fs.readFileSync(new URL('../../../engine/vendor/sqlite/sqlite3.wasm',import.meta.url))});
console.warn=warn;globalThis.onmessage=null;globalThis.postMessage=()=>{};
const W=await import('../worker.js'),db=new sqlite.oo1.DB(':memory:');
await W.prepare(async u=>fs.readFileSync(new URL(u),'utf8'),db);
const seed=seedRows(null);
E.write(W.store(),{put:seed.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]),seed:true,past:past(seed)});
const loop=W.looper(),query=(kind,args)=>C.toJS(loop.words.related.host(kind,C.fromJS(args)));
const data=kind=>seed.filter(([k])=>k===kind).map(r=>r[2]);
const linked=q=>[...new Set(['from','links'].flatMap(k=>String(q[k]??'').split(',').map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean)))];
const exact=(q,a,componentIDs)=>{const names=linked(q).concat(['wbs','cwp','pwp'].map(k=>q[k]).filter(Boolean));return q.project===a.project&&(names.includes(a.id)||a.wbs&&(names.includes(a.wbs)||q.id===a.wbs)||linked(q).some(x=>componentIDs.has(x)))};
let totals=0;
for(const a of data('activities').filter(x=>['activity-hi-tunnel-tube','activity-hi-tower-1-core','activity-hi-site-power','activity-hi-reclaim-dredge'].includes(x.id))){
 const allComponents=data('components').filter(c=>c.project===a.project&&c.activity===a.id);
 const ids=new Set(allComponents.map(c=>c.id)),allRequirements=data('requirements').filter(q=>exact(q,a,ids));
 let t=performance.now();
 const mapped=query('components',{references:[a.id]}).filter(c=>c.project===a.project&&c.activity===a.id);
 assert.deepEqual(mapped.map(c=>c.id),allComponents.map(c=>c.id));
 const compact=query('requirements',{references:[a.id,a.wbs??'',...ids]}).filter(q=>exact(q,a,ids));
 assert.deepEqual(compact.map(q=>q.id),allRequirements.map(q=>q.id));
 console.log(a.id,mapped.length+' components',compact.length+' exact requirements',Math.round(performance.now()-t)+' ms');
 totals++;
 const token=a.id,old=query('requirements',{id:token,ids:['impossible-sentinel']}).map(q=>q.id);
 assert.deepEqual(old,data('requirements').filter(q=>JSON.stringify(q).includes(token)).map(q=>q.id));
}
assert(totals>=3);
const token='activity-hi-tunnel-tube', old=query('components',{references:[token]}).map(r=>r.id);
const rev=db.selectValue('select max(n) from changes');
loop.cut=rev;
assert.deepEqual(query('components',{references:[token]}).map(r=>r.id),old,'history at current revision keeps exact candidates and position');
loop.cut=null;
console.log('Exact relation candidates passed full-scan parity, legacy related() and historical cut');
