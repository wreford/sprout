import * as S from '../../sprout/core.js';
import * as C from '../../sprout/compile.js';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {library} from '../../sprout/rings.js';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const src=read('../../apps/register.sp');
for(const E of [S,C]){
 const L=library(E,f=>read('../../sprout/'+f)),lib=L.up;
 const v=E.scope(E.exec(E.load(read('../view.sp'),'view'),lib).cell,lib);
 const save=E===S?S.word('save',function*(k,c){return yield {effect:'save',cell:c,kind:k}}):C.word('save',(k,c)=>C.effect({effect:'save',cell:c,kind:k}));
 const later=E===S?S.word('later',function*(c){return yield {effect:'later',cell:c}},{now:true}):C.word('later',c=>C.effect({effect:'later',cell:c}),{now:true});
 const made=E.exec(E.load(read('../../apps/made-up.sp'),'made-up'),lib).cell;
 const sc=E.scope(E.fields({'made-up':made,'literal-text':E.join.host(L.kind('literal-text'),E.fields({save})),'literal-cell':E.join.host(L.kind('literal-cell'),E.fields({later}))}),v);
 E.hooks.effect=()=>true;
 const page=E.exec(E.load(src,'register'),sc,{effect:()=>true}).cell,t=E.get(page,'tests',sc);
 const failures=[];for(let k=1;k<=E.count(t.f);k++)if(t.f.get(k).v!==true)failures.push('step '+k+' '+E.show(t.f.get(k).v,1));
 assert.deepEqual(failures,[],E===S?'referee':'compiled');
 console.log('Permit and shared register checks: '+E.count(t.f)+' passed ('+(E===S?'referee':'compiled')+')');
}

// Exercise the actual native worker and SQLite-backed selection, not only the pure render cells.
const {sqlite}=await import('../../lab/lab.js');
const {seedRows}=await import('../../demo/demo.js');
const E=await import('../store-worker.js');
globalThis.onmessage=null;let messages=[];globalThis.postMessage=m=>messages.push(m);
const W=await import('../worker.js'),sq=await sqlite();
await W.prepare(async u=>readFileSync(new URL(u),'utf8'),new sq.oo1.DB(':memory:'));
const rows=seedRows(null,{detail:false}).filter(([k])=>['projects','permits','fleet','commitments','inventory'].includes(k));
const added={id:'permit-review-fixture',project:'harbour-island',title:'Fixture expired permit',authority:'Example authority',issued:'2027-03-01',expires:'2027-04-18',status:'Issued'};
rows.push(['permits',added.id,added,'harbour-island']);
E.write(W.store(),{put:rows.map(([k,id,r,p])=>[k,id,JSON.stringify(r),p]),seed:true});
const saved=()=>W.store().selectValue("select data from records where kind = 'permits' and id = 'permit-review-fixture'");
const before=saved();await W.opened('permits',src,'2027-04-19');
function latest(){const m=messages.findLast(x=>x.view);assert(m,messages.flatMap(x=>x.notes||[]).join('\n'));assert(!m.notes?.length,m.notes?.join('\n'));return JSON.stringify(m.view)}
assert.match(latest(),/Expiry passed/);assert.match(latest(),/permit-hi-01/);assert.match(latest(),/permit-review-fixture/);
messages=[];await W.sent({on:'show',id:added.id});assert.match(latest(),/Stored status: Issued/);assert.match(latest(),/work authorization/);
assert.equal(saved(),before,'Opening, review and expiry rendering do not alter source record');
messages=[];await W.sent({on:'back'});await W.sent({on:'filter',part:'due',is:'late'});assert.match(latest(),/permit-review-fixture/);assert(!latest().includes('permit-hi-01'),'Late filter includes expired issued permit, not future expiry');
assert.equal(saved(),before);
console.log('Actual native worker: all permits on entry, expired Issued review, exact detail, late filter, stored record unchanged.');
const recordsBefore=W.store().selectValue('select count(*) from records');
messages=[];await W.opened('fleet',src,'2027-04-19');
assert.match(latest(),/trailer-101/,'On-site trailer remains visible');assert.match(latest(),/Location date recorded/);assert.match(latest(),/does not end a rental/);
assert(!latest().includes('"text":"Calendar"'),'No direct drag editing of location-through date');
messages=[];await W.opened('commitments',src,'2027-04-19');assert.match(latest(),/commitment-hi-01/,'Active award remains visible');
messages=[];await W.opened('inventory',src,'2027-04-19');assert.match(latest(),/inventory-hi-01/);
assert.equal(W.store().selectValue('select count(*) from records'),recordsBefore);
console.log('Native fleet, commitments and inventory initial views preserve active records; no record mutations.');
