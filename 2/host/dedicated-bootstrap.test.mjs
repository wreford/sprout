import assert from 'node:assert/strict';
import {sqlite} from '../lab/lab.js';
import * as B from './store-worker.js?workspace=longlac-camp';
import * as T from './store-worker.js?workspace=cedar-creek-trail';
const S=await sqlite();
function pool(initial){
 let bytes=initial,imports=0;
 return {getFileNames:()=>bytes?['/store.db']:[],exportFile:()=>bytes,importDb:(_name,b)=>{imports++;bytes=b.slice();return b.length},get bytes(){return bytes},get imports(){return imports}}
}
const exp=db=>S.capi.sqlite3_js_db_export(db);
function inspect(p){
 const db=new S.oo1.DB(':memory:'),b=p.bytes;
 db.checkRc(S.capi.sqlite3_deserialize(db.pointer,'main',S.wasm.allocFromTypedArray(b),b.length,b.length,S.capi.SQLITE_DESERIALIZE_FREEONCLOSE|S.capi.SQLITE_DESERIALIZE_RESIZEABLE));
 return db;
}
for(const [E,id,count] of [[B,'longlac-camp',18098],[T,'cedar-creek-trail',80]]){
 const blocked=pool();await assert.rejects(()=>E.bootstrapDedicatedPool(blocked,S,id,null,{estimate:async()=>({usage:4096,quota:4096})}),/additional storage/);assert.equal(blocked.imports,0);assert.equal(blocked.bytes,undefined);
 const fresh=pool();assert.equal(await E.bootstrapDedicatedPool(fresh,S,id),true);assert.equal(fresh.imports,1);
 let db=inspect(fresh);assert.equal(db.selectValue('select count(*) from records'),count);assert.equal(db.selectValue("select id from records where kind='projects'"),id);assert(db.selectValue('select count(*) from changes')>=count);db.close();
 assert.equal(await E.bootstrapDedicatedPool(fresh,S,id),false);assert.equal(fresh.imports,1);
 const empty=new S.oo1.DB(':memory:');E.ready(empty);
 const original=exp(empty),blockedRepair=pool(original);await assert.rejects(()=>E.bootstrapDedicatedPool(blockedRepair,S,id,null,{estimate:async()=>({usage:4096,quota:4096})}),/additional storage/);assert.equal(blockedRepair.imports,0);assert.deepEqual(blockedRepair.bytes,original);
 const repair=pool(exp(empty));assert.equal(await E.bootstrapDedicatedPool(repair,S,id),true);assert.equal(repair.imports,1);
 E.write(empty,{put:[['projects',id,JSON.stringify({id}),0]],who:'test'});
 E.write(empty,{del:[['projects',id]],who:'test'});
 const history=pool(exp(empty));assert.equal(await E.bootstrapDedicatedPool(history,S,id),false);assert.equal(history.imports,0);
 assert.throws(()=>E.write(empty,{seed:true,put:[['projects',id,JSON.stringify({id}),0]]}),/existing change history/i);
 db=inspect(history);assert.equal(db.selectValue('select count(*) from records'),0);assert.equal(db.selectValue('select count(*) from changes'),2);db.close();empty.close();
 const unknown=new S.oo1.DB(':memory:');E.ready(unknown);unknown.exec("create table private_note(note text); insert into private_note values('private')");const old=pool(exp(unknown));assert.equal(await E.bootstrapDedicatedPool(old,S,id),false);assert.equal(old.imports,0);unknown.close();
}
console.log('Both dedicated portfolios import exact WASM memory seeds once, recover verified schema-only files, and preserve existing records, unknown tables, and deleted-record history.');
