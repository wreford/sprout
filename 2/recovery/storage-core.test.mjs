import assert from 'node:assert/strict';
import {sqlite} from '../lab/lab.js';
import * as E from '../host/store-worker.js';
import {SQL_FUNCTIONS} from '../../engine/geo.js';
import {HEADER,poolHeader,selectPoolFile,guardPoolMetadata,readPoolSnapshot,verifySQLite,describeFailure,storageUnavailable} from './storage-core.js';
const S=await sqlite(),db=new S.oo1.DB(':memory:');E.ready(db);
E.write(db,{put:[['projects','fixture-project',JSON.stringify({id:'fixture-project',title:'Local-only fixture'}),0],['rfis','fixture-rfi',JSON.stringify({id:'fixture-rfi',project:'fixture-project',title:'Existing edit'}),1]],who:'QA'});
const bytes=S.capi.sqlite3_js_db_export(db);db.close();
function wrap(path,payload,flag=0x186,badDigest=false){
 const body=new Uint8Array(HEADER);body.set(new TextEncoder().encode(path));const view=new DataView(body.buffer);view.setUint32(512,flag);
 let a=3735928559,b=1103547991;for(const v of body.subarray(0,516)){a=Math.imul(a^v,2654435761);b=Math.imul(b^v,104729)}
 view.setUint32(516,badDigest?0:a>>>0,true);view.setUint32(520,b>>>0,true);
 return new File([body,payload],'fixture-opaque')
}
const file=wrap('/store.db',bytes);
const header=poolHeader(new Uint8Array(await file.slice(0,HEADER).arrayBuffer()),file.size);
assert(header.valid&&header.path==='/store.db'&&header.payload===bytes.length);
assert.equal(verifySQLite(S,bytes,SQL_FUNCTIONS).records,2);
assert.throws(()=>verifySQLite(S,new Uint8Array([1,2,3])),/not a complete SQLite database/);
const corrupt=bytes.slice();corrupt.fill(0,100,300);
assert.throws(()=>verifySQLite(S,corrupt,SQL_FUNCTIONS));
assert.throws(()=>selectPoolFile([{...header,valid:false}]),/metadata is damaged/);
assert.throws(()=>guardPoolMetadata([{...header,valid:false}]),/Automatic opening refused/);
assert.throws(()=>guardPoolMetadata([{...header,flags:0x80}]),/Automatic opening refused/);
assert.throws(()=>guardPoolMetadata([{...header,path:"",payload:100}]),/Automatic opening refused/);
guardPoolMetadata([header,{valid:true,path:"/store.db-journal",flags:0x800,payload:100}]);
assert.throws(()=>selectPoolFile([header,{valid:true,path:'/store.db-journal',payload:100}]),/rollback journal or WAL/);
assert.throws(()=>selectPoolFile([header,{valid:true,path:'',payload:100}]),/rollback journal or WAL/);
assert.throws(()=>selectPoolFile([header,header]),/More than one/);
assert.throws(()=>selectPoolFile([{...header,flags:0x80}]),/persistent main SQLite/);
const calls=[];
const mockStorage={async getDirectory(){return {async getDirectoryHandle(name,...opts){calls.push([name,opts]);return {async getDirectoryHandle(name,...opts){calls.push([name,opts]);return {async *values(){yield {kind:"file",async getFile(){return file}}}}}}}}}};
const copy=await readPoolSnapshot(mockStorage);
assert.deepEqual(copy.bytes,bytes);
assert.deepEqual(calls,[['.taskiap2',[]],['.opaque',[]]],'never request directory creation');
await assert.rejects(()=>readPoolSnapshot({}),/does not expose/);
const io=new DOMException('fixture disk I/O error','NotReadableError');
await assert.rejects(()=>readPoolSnapshot({async getDirectory(){throw io}}),e=>e===io);
assert.equal(describeFailure(io,'private-file snapshot read').message,'fixture disk I/O error');
assert.equal(storageUnavailable(io),false);
assert.equal(storageUnavailable(new DOMException('private file system blocked','NotAllowedError')),true);
assert.equal(storageUnavailable(new DOMException('quota exhausted','QuotaExceededError')),false);
const realSqliteError=new S.SQLite3Error(S.capi.SQLITE_IOERR_READ);
const tagged=E.storageError(realSqliteError,'opening SQLite project file');
assert.equal(tagged,realSqliteError);
assert.equal(tagged.storageCode,S.capi.SQLITE_IOERR_READ);
assert.equal(tagged.storagePhase,'opening SQLite project file');
assert.match(tagged.message,/IOERR/);
console.log('Read-only pool metadata, exact copy, SQLite integrity, no-create, journal refusal, unsupported storage, I/O error preservation: pass');

const {trailData,TRAIL_PROJECT}=await import('../demo/cedar-creek-trail/data.js');
const {storeName}=await import('../host/project-workspace.js');
const Cedar=await import('../host/store-worker.js?workspace=cedar-creek-trail');const cedar=new S.oo1.DB(':memory:');Cedar.ready(cedar);
const seed=trailData();seed.activities[0].pct=88;
Cedar.write(cedar,{put:Object.entries(seed).flatMap(([kind,rows])=>Array.isArray(rows)?rows.map((r,pos)=>[kind,r.id,JSON.stringify(r),pos]):[]),who:'QA'});
const cedarBytes=S.capi.sqlite3_js_db_export(cedar);cedar.close();
const cedarFile=wrap('/store.db',cedarBytes);
const cedarCalls=[];
const cedarStorage={async getDirectory(){return {async getDirectoryHandle(name,...opts){
 cedarCalls.push([name,opts]);return {async getDirectoryHandle(name,...opts){cedarCalls.push([name,opts]);return {async *values(){yield {kind:'file',async getFile(){return cedarFile}}}}}};
}}}};
const saved=await readPoolSnapshot(cedarStorage,{poolName:storeName(TRAIL_PROJECT)});
assert.deepEqual(saved.bytes,cedarBytes);
assert.deepEqual(cedarCalls,[['.taskiap2-cedar-creek-trail',[]],['.opaque',[]]]);
assert.ok(verifySQLite(S,saved.bytes,SQL_FUNCTIONS,{expectedProject:TRAIL_PROJECT,strict:true}).records>2);
assert.throws(()=>verifySQLite(S,bytes,SQL_FUNCTIONS,{expectedProject:TRAIL_PROJECT,strict:true}),/does not belong/);
console.log('Cedar saved edits copied byte-for-byte; zero writes or cross-portfolio backups.');
