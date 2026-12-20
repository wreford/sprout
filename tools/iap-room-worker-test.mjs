import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir=new URL('../',import.meta.url).href;
const src=readFileSync(new URL('2/apps/schedule.sp',dir),'utf8');
const quiet=console.error,warn=console.warn;console.error=console.warn=()=>{};
const sq=await (await import(dir+'engine/vendor/sqlite/sqlite3.js')).default({print(){},printErr(){},wasmBinary:readFileSync(new URL('engine/vendor/sqlite/sqlite3.wasm',dir))});console.error=quiet;console.warn=warn;
globalThis.onmessage??=null;globalThis.postMessage=()=>{};
const W=await import(dir+'2/host/worker.js'), E=await import(dir+'2/host/store-worker.js'), {seedRows,past}=await import(dir+'2/demo/demo.js');
globalThis.onmessage??=null;let msgs=[];globalThis.postMessage=m=>msgs.push(m);
await W.prepare(async u=>readFileSync(new URL(u),'utf8'),new sq.oo1.DB(':memory:'));
const seed=seedRows(null,{detail:false});E.write(W.store(),{put:seed.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]),seed:true,past:past(seed)});
const p={id:'iap-proposal-test',project:'harbour-island',room:'ROOM23',status:'pending',date:'2027-04-26',days:3,trade:'electrician',text:'IAP worker proof',constraint:'Locates',proposer:'Lead',activity:'','committed-by':''};E.write(W.store(),{put:[['iap-proposals',p.id,JSON.stringify(p),1]]});
await W.opened('schedule',src,'2027-04-19'); const base=W.store().selectValue("select count(*) from records where kind='activities'");
for(const event of [{on:'project',is:'harbour-island'},{on:'tab',is:'wall'},{on:'refresh-iap'},{on:'accept-iap',id:p.id},{on:'commit'}]){const st=await W.sent(event);console.log(event.on,st.note,st.wall?.notes?.length,st.iap?.length)}
assert.equal(W.store().selectValue("select count(*) from records where kind='activities'"),base);
const blocked=await W.sent({on:'confirm-commit'});
assert.match(blocked.note,/Enter your name/);
assert.equal(W.store().selectValue("select count(*) from records where kind='activities'"),base);
assert.equal(JSON.parse(W.store().selectValue("select data from records where kind='iap-proposals' and id=?", [p.id])).status,'pending');
// Browser tab's me:true event first tells the worker the name it saved in CORE prefs, then sends the app event.
await globalThis.onmessage({data:{who:'Priya Raman'}});
const named=await W.sent({on:'planner-name',text:'Priya Raman',me:true});
assert.equal(named.who,'Priya Raman');await W.sent({on:'commit'});
assert.equal(W.store().selectValue("select count(*) from records where kind='activities'"),base);
const state=await W.sent({on:'confirm-commit'});console.log('confirm',state.note, state.tab);
const kept=JSON.parse(W.store().selectValue("select data from records where kind='iap-proposals' and id=?", [p.id])); console.log(kept);
assert.equal(msgs.filter(x=>x.error||x.errors).length,0);
assert.equal(kept.status,'committed');assert.equal(kept['committed-by'],'Priya Raman');assert.equal(W.store().selectValue("select who from changes where kind='activities' and id=? order by n desc limit 1",[kept.activity]),'Priya Raman');assert.equal(W.store().selectValue("select count(*) from records where kind='activities'"),base+1);assert.equal(JSON.parse(W.store().selectValue("select data from records where kind='activities' and id=?", [kept.activity])).name,p.text);console.log('worker actual shared records passed');
