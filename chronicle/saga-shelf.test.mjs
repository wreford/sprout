import test from 'node:test'
import assert from 'node:assert/strict'
import {createSagaShelf,indexedShelfBackend,shelfArchiveOK} from './saga-shelf.js'
import {readSave,packValue} from './world-saves.js'
import * as G from './game-model.js'
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js'
import {createEngine} from './engine.js'
import {readFileSync} from 'node:fs'

const KEY='chronicle-v1-save',PRACTICE='chrono-practice:'+KEY
function local(room=Infinity){
 const values=new Map()
 return {values,blocked:false,writes:0,getItem(k){if(this.blocked)throw Error('Storage refused');return values.get(k)??null},setItem(k,v){if(this.blocked||v.length>room)throw Error('QuotaExceededError');this.writes++;values.set(k,v)},removeItem(k){values.delete(k)}}
}
function server(){
 const entries=new Map()
 return {entries,refuse:false,refuseWrite:false,uncertain:false,abort:false,latency:0,afterCommit:null,async read(key){if(this.refuse)throw Error('IndexedDB refused');return structuredClone(entries.get(key)??null)},async write(key,r,expected){
  if(this.latency)await new Promise(resolve=>setTimeout(resolve,this.latency))
  if(this.refuse||this.refuseWrite)throw Error('QuotaExceededError')
  if((entries.get(key)?.id??null)!==expected)throw Object.assign(Error('Concurrent writer'),{code:'conflict'})
  // Abort after staging a full copy, before the commit point.
  const staged=structuredClone(r);if(this.abort)throw Error('Transaction aborted')
  entries.set(key,staged);this.afterCommit?.(key,r)
  if(this.uncertain)throw Object.assign(Error('Uncertain commit'),{code:'uncertain'})
  return staged.id
 }}
}
const shelf=(storage,backend,opts={})=>createSagaShelf({key:KEY,storage,backend,...opts})
function book(label,turns){
 return {active:0,branches:Array.from({length:2},(_,b)=>({name:'Fork '+b,history:Array.from({length:turns},(_,n)=>({seed:42+b,turn:n+1,landing:false,cities:[{name:label+' '+b}],journal:Array.from({length:20},(_,i)=>label+' '+b+' '+n+' '+i+' x'.repeat(35)),world:{width:10,height:10}}))}))}
}
function large(turns=40){
 const names=['stranded','first-gate','roads','archive','far-shore','home']
 return {version:1,...book('home',turns),rules:{source:'a, b, c'},saga:{version:1,active:'home',worlds:Object.fromEntries(names.slice(0,-1).map(n=>[n,book(n,turns)])),completed:{stranded:{finished:true}}}}
}
const allBooks=a=>[a,...Object.values(a.saga?.worlds||{})]
const heads=a=>allBooks(a).map(b=>b.branches.map(q=>q.history.at(-1)))

test('lossless archive of every chapter/branch reloads while local copy is explicitly compact and compatible',async()=>{
 const storage=local(),db=server(),a=large(),s=shelf(storage,db,{room:900000})
 assert(shelfArchiveOK(a));assert.equal((await s.load()).archive,null)
 const result=await s.save(a);assert(result.ok);assert.equal(result.source,'indexeddb');assert.equal(result.fallback,'compact');assert(!result.trimmed)
 const emergency=readSave(storage.getItem(KEY));assert.deepEqual(heads(emergency),heads(a));assert(allBooks(emergency).every(b=>b.branches.every(q=>q.history.length<=8)))
 const opened=await shelf(storage,db).load();assert.equal(opened.source,'indexeddb');assert.deepEqual(opened.archive,a)
})
test('legacy raw local archive migrates without changing unrelated storage or practice key',async()=>{
 const storage=local(),db=server(),a={version:1,...book('original',2)}
 storage.setItem(KEY,JSON.stringify(a));storage.setItem(PRACTICE,'practice stays');storage.setItem('sound','off')
 const s=shelf(storage,db);assert.deepEqual((await s.load()).archive,a);assert((await s.save(a)).ok)
 const p=await createSagaShelf({key:PRACTICE,storage,backend:db}).load();assert.equal(p.archive,null);assert(p.blocked)
 assert.equal(storage.getItem('sound'),'off');assert.equal(storage.getItem(PRACTICE),'practice stays')
 assert.deepEqual((await shelf(storage,db).load()).archive,a)
})
test('save transaction abort and quota refusal retain old primary and local fallback, no trimmed replacement',async()=>{
 const db=server(),storage=local(),s=shelf(storage,db,{room:900000}),a=large(),next=large(100)
 assert((await s.save(a)).ok);const old=storage.getItem(KEY),record=db.entries.get(KEY)
 db.abort=true
 const failed=await s.save(next);assert(!failed.ok);assert.match(failed.warning,/previous saved campaign remains intact/)
 assert.equal(storage.getItem(KEY),old);assert.equal(db.entries.get(KEY),record)
 db.abort=false;db.refuseWrite=true
 assert(!(await s.save(next)).ok);assert.equal(storage.getItem(KEY),old)
 const recovered=await shelf(storage,db).load();assert.deepEqual(recovered.archive,a)
})
test('an unavailable full shelf loads an explicit read-only emergency copy and cannot overwrite it',async()=>{
 const db=server(),storage=local(),a=large()
 assert((await shelf(storage,db).save(a)).ok);const prev=storage.getItem(KEY),r=db.entries.get(KEY)
 db.refuse=true;const s=shelf(storage,db),loaded=await s.load()
 assert.equal(loaded.source,'fallback');assert(loaded.trimmed&&loaded.blocked);assert.match(loaded.warning,/recent turns only/)
 assert(!(await s.save(loaded.archive)).ok);assert.equal(storage.getItem(KEY),prev);assert.equal(db.entries.get(KEY),r)
 db.refuse=false;assert.deepEqual((await s.load()).archive,a);assert((await s.save(a)).ok)
})
test('a definite IndexedDB failure can save ALL small history locally and recovery prefers that newer save',async()=>{
 const db=server(),storage=local(),s=shelf(storage,db),a={version:1,...book('old',2)},b={version:1,...book('new',4)}
 assert((await s.save(a)).ok);db.refuseWrite=true;const fallback=await s.save(b)
 assert(fallback.ok);assert.equal(fallback.source,'local');assert.deepEqual(readSave(storage.getItem(KEY)),b)
 db.refuseWrite=false;const reload=shelf(storage,db),loaded=await reload.load();assert.equal(loaded.source,'local');assert.deepEqual(loaded.archive,b)
 assert((await reload.save(b)).ok);assert.deepEqual((await shelf(storage,db).load()).archive,b)
})
test('a crash just after IDB commit, before refreshing local copy, cannot resurrect the previous campaign',async()=>{
 const db=server(),storage=local(),s=shelf(storage,db),a=large(),b=large(45)
 assert((await s.save(a)).ok);const old=storage.getItem(KEY)
 db.afterCommit=()=>{storage.blocked=true}
 const saved=await s.save(b);assert(saved.ok);assert.equal(saved.fallback,'unavailable')
 storage.blocked=false;assert.equal(storage.getItem(KEY),old)
 assert.deepEqual((await shelf(storage,db).load()).archive,b)
})
test('same-instance saves are serialized and a stale tab fails without changing the newer copy',async()=>{
 const db=server(),storage=local(),a={version:1,...book('first',1)},b={version:1,...book('second',2)},c={version:1,...book('third',3)}
 const s=shelf(storage,db),other=shelf(storage,db)
 await Promise.all([s.load(),other.load()]);db.latency=10
 const [r1,r2]=await Promise.all([s.save(a),s.save(b)])
 assert(r1.ok&&r2.ok);assert.deepEqual(db.entries.get(KEY).archive,b)
 const stale=await other.save(c);assert.equal(stale.code,'conflict');assert.deepEqual(readSave(storage.getItem(KEY)),b)
 assert.deepEqual((await shelf(storage,db).load()).archive,b)
})
test('uncertain transaction outcome never writes a local fallback; a reload determines committed record',async()=>{
 const db=server(),storage=local(),s=shelf(storage,db),a={version:1,...book('old',2)},b={version:1,...book('new',3)}
 assert((await s.save(a)).ok);const old=storage.getItem(KEY);db.uncertain=true
 const failed=await s.save(b);assert.equal(failed.code,'uncertain');assert.equal(storage.getItem(KEY),old)
 // The database still does not answer, so nothing may be written over it.
 db.refuse=true;assert(!(await s.save(a)).ok);db.refuse=false
 db.uncertain=false;assert.deepEqual((await s.load()).archive,b)
})
test('storage refusal still saves full IDB, and both stores refused preserves old data',async()=>{
 const db=server(),storage=local(),s=shelf(storage,db),a=large(),b=large(20)
 assert((await s.save(a)).ok);storage.blocked=true
 assert((await s.save(b)).ok);assert.deepEqual((await shelf(storage,db).load()).archive,b)
 db.refuse=true;assert(!(await s.save(a)).ok);assert.deepEqual(db.entries.get(KEY).archive,b)
})
test('new campaign replacement and practice slot never resurrect the older active saga',async()=>{
 const db=server(),storage=local(),a=large(),b={version:1,...book('new',1)},p={version:1,...book('practice',2)}
 const s=shelf(storage,db),practice=createSagaShelf({key:PRACTICE,storage,backend:db})
 assert((await s.save(a)).ok);assert((await practice.save(p)).ok);assert((await s.save(b)).ok)
 assert.deepEqual((await shelf(storage,db).load()).archive,b)
 assert.deepEqual((await createSagaShelf({key:PRACTICE,storage,backend:db}).load()).archive,p)
})
test('real saga crossing and reopening preserves all earlier snapshots, not only current heads',async()=>{
 const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
 let a=beginSaga(G,G.newArchive(824201,true,{id:'random',pace:'marathon'})).archive
 // Construct legitimate milestones at the boundary, then exercise real chapter transition.
 const old=G.clone(G.current(a)),tile=G.originTile(old);old.landing=false
 old.cities=[{id:1234,name:'First',tile,buildings:[]},{id:1235,name:'Second',tile:tile+1,buildings:[]}]
 old.techs=['writing','pottery','masonry','irrigation'];old.expeditions=[{world:'eloi',choice:2,artifact:'Eloi token',turn:20}]
 for(let i=1;i<=36;i++)a=G.commit(a,G.freeze({...old,turn:30+i}),true)
 const result=advanceSaga(G,E,a);assert.equal(result.error,'')
 const db=server(),storage=local(),s=shelf(storage,db)
 assert((await s.save(a)).ok);assert((await s.save(result.archive)).ok)
 const loaded=await shelf(storage,db).load(),back=openSagaChapter(G,loaded.archive,'stranded')
 assert.equal(back.error,'');assert.deepEqual(back.archive.branches,a.branches)
 assert.equal(G.current(back.archive).turn,66)
})

// A deliberately asynchronous IndexedDB protocol stub: get/put success occurs
// before commit; abort after successful put must reject and retain old record.
function fakeIDB(){
 let storeCreated=false,committed=new Map(),abortAfterPut=false
 const db={objectStoreNames:{contains:()=>storeCreated},createObjectStore(){storeCreated=true},close(){},
  transaction(_name,mode){
   const pending=new Map(),tx={error:null,aborted:false,objectStore(){return {
    get(key){const req={};queueMicrotask(()=>{if(tx.aborted)return;req.result=structuredClone(committed.get(key));req.onsuccess?.();if(mode==='readonly')queueMicrotask(()=>{if(!tx.aborted)tx.oncomplete?.()})});return req},
    put(value,key){const req={};queueMicrotask(()=>{if(tx.aborted)return;pending.set(key,structuredClone(value));req.onsuccess?.();queueMicrotask(()=>{if(tx.aborted)return;if(abortAfterPut){tx.error=Error('Disk full');tx.abort();return}for(const [k,v]of pending)committed.set(k,v);tx.oncomplete?.()})});return req}
   }},abort(){if(this.aborted)return;this.aborted=true;queueMicrotask(()=>this.onabort?.())}}
   return tx
  }
 }
 return {committed,abortOnPut(v){abortAfterPut=v},open(){const req={result:db};queueMicrotask(()=>{if(!storeCreated)req.onupgradeneeded?.();req.onsuccess?.()});return req}}
}
test('native-style IDB adapter awaits commit and rejects aborted put/compare-and-swap',async()=>{
 const factory=fakeIDB(),db=indexedShelfBackend(factory),r={id:'a',archive:large(1)}
 assert.equal(await db.read(KEY),null);await db.write(KEY,r,null);assert.deepEqual(await db.read(KEY),r)
 await assert.rejects(db.write(KEY,{id:'wrong'},null),e=>e.code==='conflict')
 factory.abortOnPut(true)
 await assert.rejects(db.write(KEY,{id:'b'},'a'),/Disk full/);assert.deepEqual(await db.read(KEY),r)
})
// A phone can end the database process while the game waits in the background.
const dying=factory=>{
 let live=[],opens=0,dead=false
 const wrap=db=>{const q={gone:false,close(){db.close?.()},transaction(...x){if(q.gone)throw Object.assign(Error('The database connection is closing.'),{name:'InvalidStateError'});return db.transaction(...x)},set onversionchange(f){db.onversionchange=f},set onclose(f){q.closed=f}};live.push(q);return q}
 return {kill(){for(const q of live)q.gone=true},get opens(){return opens},set dead(v){dead=v},open(...x){
  opens++;const real=factory.open(...x),r={get result(){return r.db},set onupgradeneeded(f){real.onupgradeneeded=()=>{r.db=real.result;f()}},set onsuccess(f){real.onsuccess=()=>{r.db=wrap(real.result);if(dead)r.db.gone=true;f()}},set onerror(f){real.onerror=f},set onblocked(f){real.onblocked=f}};return r
 }}
}
test('saving goes on after the database connection dies in the background',async()=>{
 const factory=dying(fakeIDB()),storage=local(),s=createSagaShelf({key:KEY,storage,indexedDB:factory,room:9}),a=large(20),b=large(21),c=large(22)
 assert((await s.save(a)).ok);assert.equal(factory.opens,1);factory.kill()
 const second=await s.save(b);assert(second.ok,second.warning);assert.equal(second.source,'indexeddb');assert.equal(factory.opens,2)
 factory.kill();assert((await s.save(c)).ok)
 assert.deepEqual((await createSagaShelf({key:KEY,storage,indexedDB:factory}).load()).archive,c)
 // A connection that dies again at once is still reported, and nothing is lost.
 factory.kill();factory.dead=true;const refused=await s.save(large(23));assert(!refused.ok);factory.dead=false
 const last=large(24);assert((await s.save(last)).ok);assert.deepEqual((await createSagaShelf({key:KEY,storage,indexedDB:factory}).load()).archive,last)
})
test('one write that never answers does not stop saving, whether it was kept or not',async()=>{
 for(const kept of [true,false]){
  const db=server(),storage=local(),s=shelf(storage,db),a={version:1,...book('old',2)},b={version:1,...book('new',3)},c={version:1,...book('newer',4)}
  assert((await s.save(a)).ok);const write=db.write
  db.write=async function(...x){if(kept)await write.apply(this,x);throw Object.assign(Error('timed out'),{code:'uncertain'})}
  assert.equal((await s.save(b)).code,'uncertain');db.write=write
  const next=await s.save(c);assert(next.ok,next.warning);assert.deepEqual((await shelf(storage,db).load()).archive,c)
 }
 // Another tab saved meanwhile: its world stays.
 const db=server(),storage=local(),s=shelf(storage,db),other=shelf(storage,db),a={version:1,...book('old',2)},b={version:1,...book('other tab',3)}
 assert((await s.save(a)).ok);const write=db.write;db.write=async()=>{throw Object.assign(Error('timed out'),{code:'uncertain'})}
 await s.save(a);db.write=write;await other.load();assert((await other.save(b)).ok)
 assert(!(await s.save(a)).ok);assert.deepEqual((await shelf(storage,db).load()).archive,b)
})
test('a database that was silent when the page opened gets every turn once it answers',async()=>{
 const db=server(),storage=local(),a=large(60);assert((await shelf(storage,db,{room:900000}).save(a)).ok)
 db.refuse=true;const s=shelf(storage,db,{room:900000}),loaded=await s.load();assert(loaded.blocked&&loaded.trimmed)
 const play=(q,n)=>({...q,branches:q.branches.map((b,i)=>i===q.active?{...b,history:[...b.history,...Array.from({length:n},(_,j)=>({...b.history.at(-1),turn:b.history.at(-1).turn+j+1}))].slice(-100)}:b)})
 let now=play(loaded.archive,2);assert(!(await s.save(now)).ok);db.refuse=false
 now=play(now,1);assert((await s.save(now)).ok);now=play(now,1);assert((await s.save(now)).ok)
 const back=(await shelf(storage,db).load()).archive
 assert.deepEqual(back.branches[0].history.map(h=>h.turn),Array.from({length:64},(_,i)=>i+1));assert.deepEqual(back.branches[1],a.branches[1]);assert.deepEqual(back.saga.worlds,a.saga.worlds)
 assert.deepEqual(back.branches[0].history.slice(0,60),a.branches[0].history)
})
test('after a silent start, crossing to another chapter keeps both whole and a new campaign takes nothing from the old',async()=>{
 const db=server(),storage=local(),a=large(60);assert((await shelf(storage,db,{room:900000}).save(a)).ok)
 db.refuse=true;const s=shelf(storage,db,{room:900000}),q=(await s.load()).archive;db.refuse=false
 const {roads,...rest}=q.saga.worlds,crossed={...q,...roads,saga:{...q.saga,active:'roads',worlds:{...rest,home:{active:q.active,branches:q.branches}}}}
 assert((await s.save(crossed)).ok);let back=(await shelf(storage,db).load()).archive
 assert.deepEqual(back.saga.worlds.home,{active:a.active,branches:a.branches});assert.deepEqual(back.branches,a.saga.worlds.roads.branches)
 const fresh={version:1,active:0,branches:[{name:'Fork 0',history:[{seed:77,turn:1,landing:true,cities:[]}]}]}
 assert((await s.save(fresh)).ok);assert.deepEqual((await shelf(storage,db).load()).archive,fresh)
})
test('when the browser has thrown the full history away, the recent turns can be saved again',async()=>{
 const db=server(),storage=local();assert((await shelf(storage,db,{room:900000}).save(large(60))).ok);db.entries.clear()
 const s=shelf(storage,db,{room:900000}),loaded=await s.load();assert(loaded.archive&&loaded.trimmed&&!loaded.blocked);assert.match(loaded.warning,/lost the full history/)
 assert((await s.save(loaded.archive)).ok);const again=await shelf(storage,db).load();assert(!again.trimmed);assert.deepEqual(again.archive,loaded.archive)
})

const PENDING=KEY+':turn-head-v1'
const nextHead=(a,patch)=>{const b=a.branches[a.active],head=b.history.at(-1);return {...a,branches:a.branches.map((v,i)=>i===a.active?{...b,history:[...b.history.slice(0,-1),{...head,...patch}]}:v)}}
test('interrupted same-turn gear checkpoint recovers exact head without replay or rewriting old history',async()=>{
 const storage=local(),db=server(),s=shelf(storage,db),a={version:1,...book('old',4)},b=nextHead(a,{gear:{charges:1,hp:90,ward:8}})
 assert((await s.save(a)).ok);assert(s.checkpointHead(b));assert.deepEqual(readSave(storage.getItem(KEY)),a);assert(storage.getItem(PENDING).length<packValue(a).length)
 const reload=shelf(storage,db),got=await reload.load();assert(got.checkpointRecovered);assert.deepEqual(got.archive,b)
 assert((await reload.save(got.archive)).ok);assert.equal(storage.getItem(PENDING),null);assert.deepEqual((await shelf(storage,db).load()).archive,b)
})
test('checkpoint survives older in-flight save and serializes the exact latest same-turn head',async()=>{
 const storage=local(),db=server(),s=shelf(storage,db),a={version:1,...book('old',4)},b=nextHead(a,{gear:{charges:2}}),c=nextHead(b,{gear:{charges:1,hp:90}})
 assert((await s.save(a)).ok);db.latency=40;const older=s.save(b);await new Promise(resolve=>setTimeout(resolve,5));assert(s.checkpointHead(c));assert((await older).ok)
 assert.deepEqual(db.entries.get(KEY).archive,b);const got=await shelf(storage,db).load();assert(got.checkpointRecovered);assert.deepEqual(got.archive,c)
})
test('no checkpoint replaces another branch, newer tab, oversized head or refused quota',async()=>{
 const storage=local(),db=server(),s=shelf(storage,db),a={version:1,...book('old',4)},b=nextHead(a,{gear:{charges:1}});assert((await s.save(a)).ok)
 assert(!s.checkpointHead({...b,active:1}));assert(!s.checkpointHead(nextHead(a,{turn:5})));assert(!s.checkpointHead(nextHead(a,{huge:'x'.repeat(600000)})))
 assert(s.checkpointHead(b));const other=shelf(storage,db);const got=await other.load();assert(got.checkpointRecovered);const c=nextHead(got.archive,{gear:{charges:0}});assert((await other.save(c)).ok);assert(!s.checkpointHead(b));assert.deepEqual((await shelf(storage,db).load()).archive,c)
 storage.blocked=true;assert(!other.checkpointHead(nextHead(c,{hp:99})))
})
test('unrelated IndexedDB revision without refreshed fallback cannot be overwritten by stale checkpoint',async()=>{
 const storage=local(),db=server(),s=shelf(storage,db),a={version:1,...book('old',4)},b=nextHead(a,{gear:{charges:1}});assert((await s.save(a)).ok);assert(s.checkpointHead(b))
 const unrelated=nextHead(a,{gear:{charges:0}}),currentRecord=db.entries.get(KEY);
 db.entries.set(KEY,{...currentRecord,id:'unrelated-tab',archive:unrelated});const got=await shelf(storage,db).load();assert(got.checkpointConflict);assert.deepEqual(got.archive,unrelated)
})
test('malformed or mismatched branch head is not replayed; full history remains valid',async()=>{
 const storage=local(),db=server(),s=shelf(storage,db),a={version:1,...book('old',4)},b=nextHead(a,{gear:{charges:1}});assert((await s.save(a)).ok);
 storage.setItem(PENDING,'{not JSON');
 let result=await shelf(storage,db).load();assert(result.checkpointConflict);assert.match(result.warning,/Full history was kept/);assert.deepEqual(result.archive,a)
 storage.removeItem(PENDING);const writer=shelf(storage,db);await writer.load();
 // Use the instance's actual loaded immutable base for a legal sidecar.
 const loaded=(await writer.load()).archive;assert(writer.checkpointHead(nextHead(loaded,{gear:{charges:1}})));
 const raw=JSON.parse(storage.getItem(PENDING));raw.slot.active=1;storage.setItem(PENDING,JSON.stringify(raw));
 result=await shelf(storage,db).load();assert(result.checkpointConflict);assert.deepEqual(result.archive,a)
})
test('quota refusal leaves durable head intact; full write failure reports the error instead of claiming saved',async()=>{
 const storage=local(20000),db=server(),s=shelf(storage,db),a={version:1,...book('old',4)};assert((await s.save(a)).ok)
 const huge=nextHead(a,{gear:{charges:1},extra:'x'.repeat(25000)});assert(!s.checkpointHead(huge));assert.equal(storage.getItem(PENDING),null)
 db.refuseWrite=true;const failure=await s.save(huge);assert(!failure.ok);assert.match(failure.warning,/previous saved campaign remains intact/)
 assert.deepEqual((await shelf(storage,db).load()).archive,a)
})
test('a sidecar cannot reconstruct a missing full archive by inventing a new world',async()=>{
 const storage=local(),db=server(),s=shelf(storage,db),a={version:1,...book('old',4)};assert((await s.save(a)).ok);assert(s.checkpointHead(nextHead(a,{gear:{charges:1}})));
 storage.removeItem(KEY);db.entries.delete(KEY);const got=await shelf(storage,db).load();assert(got.blocked);assert.equal(got.archive,null)
})

test('bounded fork receipt reconstructs exact selected history without copying an archive',async()=>{
 const storage=local(),db=server(),a={version:1,...book('old',4)},s=shelf(storage,db),b=G.fork(a,0,1)
 assert((await s.save(a)).ok);assert(s.checkpointFork(a,b,0,1));assert(storage.getItem(PENDING).length<1024);assert.deepEqual(readSave(storage.getItem(KEY)),a)
 const reopened=shelf(storage,db),got=await reopened.load();assert(got.checkpointRecovered);assert.deepEqual(got.archive,b)
 assert((await reopened.save(got.archive)).ok);assert.equal(storage.getItem(PENDING),null);assert.deepEqual((await shelf(storage,db).load()).archive,b)
})
test('fork receipt refuses changed unsaved source, modified branch or prior pending head',async()=>{
 const storage=local(),db=server(),a={version:1,...book('old',4)},s=shelf(storage,db),b=G.fork(a,0,1)
 assert((await s.save(a)).ok);const edited=nextHead(a,{gear:{charges:1}})
 assert(!s.checkpointFork(edited,G.fork(edited,0,1),0,1));assert(!s.checkpointFork(a,nextHead(b,{hp:1}),0,1))
 assert(s.checkpointHead(edited));assert(!s.checkpointFork(a,b,0,1));assert.deepEqual((await shelf(storage,db).load()).archive,edited)
})
test('fork receipt rejects a changed source revision or altered snapshot, and already committed fork is not duplicated',async()=>{
 const storage=local(),db=server(),a={version:1,...book('old',4)},s=shelf(storage,db),b=G.fork(a,0,1)
 assert((await s.save(a)).ok);assert(s.checkpointFork(a,b,0,1));const receipt=storage.getItem(PENDING),record=db.entries.get(KEY)
 const malformed=JSON.parse(receipt);malformed.index=2;storage.setItem(PENDING,JSON.stringify(malformed));let got=await shelf(storage,db).load();assert(got.checkpointConflict);assert.deepEqual(got.archive,a)
 storage.setItem(PENDING,receipt);db.entries.set(KEY,{...record,id:'unrelated',archive:nextHead(a,{hp:8})});got=await shelf(storage,db).load();assert(got.checkpointConflict);assert.deepEqual(got.archive,nextHead(a,{hp:8}))
 db.entries.set(KEY,{...record,id:'fork-committed',archive:b});got=await shelf(storage,db).load();assert.deepEqual(got.archive,b);assert.equal(storage.getItem(PENDING),null)
})
test('fork receipt remains valid if an unchanged archive was already writing',async()=>{
 const storage=local(),db=server(),a={version:1,...book('old',4)},s=shelf(storage,db),b=G.fork(a,0,1)
 assert((await s.save(a)).ok);db.latency=40;const inflight=s.save(a);await new Promise(r=>setTimeout(r,5));assert(s.checkpointFork(a,b,0,1));assert((await inflight).ok)
 const got=await shelf(storage,db).load();assert(got.checkpointRecovered);assert.deepEqual(got.archive,b)
})
