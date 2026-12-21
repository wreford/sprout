import assert from 'node:assert/strict';
import {sqlite} from '../lab/lab.js';
import * as E from '../host/store-worker.js';
import * as D from '../demo/demo.js';
import {verifyOpenDatabase, identityDiagnostics, describeFailure} from './storage-core.js';

const S=await sqlite();
for(const detail of [true,false]){
 const db=new S.oo1.DB(':memory:');E.ready(db);
 const rows=D.seedRows(null,{detail});
 E.write(db,{put:rows.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]),seed:true,past:D.past(rows)});
 assert.equal(verifyOpenDatabase(db,{strict:true}).records,rows.length);
 assert.deepEqual(identityDiagnostics(db,'records'),[]);
 assert.deepEqual(identityDiagnostics(db,'changes'),[]);
 if(!detail){
  const edited=JSON.parse(db.selectValue("select data from records where kind='rfis' and id='rfi-hi-02'"));edited.question='Fixture edit';
  E.write(db,{put:[['rfis',edited.id,JSON.stringify(edited),1]],del:[['actions','action-hi-01']],who:'QA'});
  E.applyDepthUpgrade(db,D);
  assert.equal(verifyOpenDatabase(db,{strict:true}).records,28683);
 }
 db.close();
}

const db=new S.oo1.DB(':memory:');
db.exec('create table records(kind,id,pos,data);create table changes(n,kind,id,data)');
const privateId='PRIVATE-FIXTURE-IDENTIFIER', privateKind='PRIVATE-FIXTURE-KIND';
const candidates=[['rfis',privateId,0,'{}'],['rfis','p2',0,'{"id":null}'],['rfis','p3',0,'{"id":3}'],['rfis','p4',0,'{"id":"different"}'],['rfis','p5',0,'not JSON'],[privateKind,'p6',0,'{}'],['rfis','p7','bad','{"id":"p7"}']];
for(const row of candidates)db.exec({sql:'insert into records values(?,?,?,?)',bind:row});
db.exec({sql:'insert into changes values(?,?,?,?)',bind:[1,'rfis',privateId,'{}']});
db.exec({sql:'insert into changes values(?,?,?,?)',bind:[2,'rfis','deleted',null]});
assert.equal(identityDiagnostics(db,'records').reduce((n,x)=>n+x.count,0),7);
assert.equal(identityDiagnostics(db,'changes').reduce((n,x)=>n+x.count,0),1);
let failure;try{verifyOpenDatabase(db,{strict:true});assert.fail('invalid identity accepted')}catch(e){failure=describeFailure(e,'copy validation')}
assert.match(failure.message,/identity validation/);
assert.equal(failure.identityDiagnostics.reduce((n,x)=>n+x.count,0),8);
assert.ok(!JSON.stringify(failure).includes('PRIVATE-FIXTURE'));
assert.ok(failure.identityDiagnostics.some(x=>x.kind==='Other or unnamed kind'));
assert.ok(failure.identityDiagnostics.some(x=>x.category==='Missing payload identity'&&x.table==='changes'));
db.close();
console.log('Full/compact/migrated project and histories accepted; malformed and incompatible identities refused; only fixed kinds/categories/counts exposed.');
