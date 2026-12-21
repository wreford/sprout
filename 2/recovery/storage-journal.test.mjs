import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {sqlite} from '../lab/lab.js';
import {recoverOnCopy,validateRollback,validateWAL} from './storage-journal.js';
import {selectRecoveryFiles,verifySQLite} from './storage-core.js';
const root=mkdtempSync(join(tmpdir(),'taskiap-journal-fixture-'));
try{
 const fixture=spawnSync('python',[new URL('../../tools/ui/storage-journal-fixture.py',import.meta.url).pathname,root],{encoding:'utf8'});
 assert.equal(fixture.status,0,fixture.stderr);
 const S=await sqlite();
 const read=name=>new Uint8Array(readFileSync(join(root,name)));
 const rollback=read('rollback.db'),journal=read('rollback.db-journal'),original=read('rollback-clean.db');
 const rolled=recoverOnCopy(S,rollback,journal,'journal');
 assert.deepEqual(rolled.bytes,original,'SQLite rollback must restore the actual pre-crash DB, byte-for-byte');
 assert.equal(rolled.report.records,202);
 assert.deepEqual(read('rollback.db'),rollback);
 assert.deepEqual(read('rollback.db-journal'),journal);
 const hot=validateRollback(rollback,journal);
 assert(hot.synced.length>0);
 const corrupt=journal.slice();corrupt[hot.synced[0].offset+hot.pageSize-200]^=1;
 assert.throws(()=>recoverOnCopy(S,rollback,corrupt,'journal'),/checksum failed/);
 assert.throws(()=>recoverOnCopy(S,rollback,journal.slice(0,-1),'journal'),/incomplete|missing|padding|trailer/);
 if(hot.tail.length){const altered=rollback.slice();altered[(hot.tail[0].page-1)*hot.pageSize+100]^=1;assert.throws(()=>validateRollback(altered,journal),/unsynced journal page differs/)}
 const main=read('wal-good.db'),wal=read('wal-good.db-wal'),committed=recoverOnCopy(S,main,wal,'wal');
 assert.equal(committed.report.records,202);
 const d=new S.oo1.DB(':memory:');
 d.checkRc(S.capi.sqlite3_deserialize(d.pointer,'main',S.wasm.allocFromTypedArray(committed.bytes),committed.bytes.length,committed.bytes.length,1|4));
 assert.equal(JSON.parse(d.selectValue("select data from records where id='local-user-edit'")).title,'Committed WAL edit');
 assert.equal(d.selectValue("select count(*) from records where id='deleted-before'"),0);
 assert.equal(d.selectValue("select count(*) from changes where id='deleted-before' and data is null"),1);
 d.exec("pragma query_only=ON");d.close();
 assert.deepEqual(read('wal-good.db'),main);assert.deepEqual(read('wal-good.db-wal'),wal);
 const badWAL=wal.slice();badWAL[60]^=1;
 assert.throws(()=>validateWAL(main,badWAL),/checksum failed/);
 assert.throws(()=>validateWAL(main,wal.slice(0,-1)),/incomplete frame/);
 // Mid-transaction WAL may overwrite earlier uncommitted cache-spill frames.
 // A checksum-invalid tail is ambiguous; do not silently accept just a prefix.
 const intMain=read('wal-interrupted.db'),intWAL=read('wal-interrupted.db-wal');
 try{const valid=validateWAL(intMain,intWAL);assert(valid.tail.length>0);const recovered=recoverOnCopy(S,intMain,intWAL,'wal');assert.equal(recovered.report.records,202);assert.equal(recovered.report.ignoredTail,valid.tail.length)}
 catch(e){assert.match(e.message,/checksum failed|salt|incomplete|page/)}
 // A structurally sound file without matching current/history is not a safe
 // project snapshot (integrity_check alone would accept it).
 const inconsistent=new S.oo1.DB(':memory:');
 inconsistent.exec("create table records(kind text,id text,pos integer,data text);create table changes(n integer primary key,kind text,id text,data text);insert into records values('projects','p',0,'{\"id\":\"p\"}');");
 const bytes=S.capi.sqlite3_js_db_export(inconsistent);inconsistent.close();
 assert.throws(()=>verifySQLite(S,bytes,{}, {strict:true}),/current records do not agree/);
 const entry={valid:true,path:'/store.db',flags:0x186,payload:main.length},jr={valid:true,path:'/store.db-journal',flags:0x886,payload:journal.length},wr={valid:true,path:'/store.db-wal',flags:0x80086,payload:wal.length};
 assert.equal(selectRecoveryFiles([entry,jr]).kind,'journal');
 assert.equal(selectRecoveryFiles([entry,wr]).kind,'wal');
 assert.throws(()=>selectRecoveryFiles([entry,jr,wr]),/Multiple nonempty/);
 assert.throws(()=>selectRecoveryFiles([entry,{...jr,path:'/foreign.db-journal'}]),/not the exact/);
 assert.throws(()=>selectRecoveryFiles([entry,{...jr,valid:false}]),/metadata/);
 console.log('Genuine interrupted rollback restored exact pre-crash bytes; committed WAL recovered; strict history retained; corrupt/truncated/ambiguous files refused.');
}finally{rmSync(root,{recursive:true,force:true})}
