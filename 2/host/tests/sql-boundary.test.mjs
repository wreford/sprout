import assert from 'node:assert/strict';
import {sqlite} from '../../lab/lab.js';
import {ready,write,userSql} from '../store-worker.js';
const S=await sqlite(),db=new S.oo1.DB(':memory:');ready(db);
write(db,{put:[['actions','a',JSON.stringify({id:'a',title:'Safety notice',project:'p'}),0]],who:'Tester'});
const run=(sql,prelude='',dry)=>userSql(db,{sql,prelude,dry},S);
const count=()=>db.selectValue('select count(*) from records');
const revision=()=>db.selectValue('select max(n) from changes');
assert.deepEqual(run('select id from records').rows,[['a']]);
assert.equal(run('pragma table_info(records)').rows.length,4);
assert.deepEqual(run("select name from pragma_table_info('records')").rows.map(x=>x[0]),['kind','id','pos','data']);
assert.deepEqual(run("select id from search where search match 'safety'").rows,[['a']]);
for(const q of [
 "pragma query_only=0; delete from records; commit;",
 "delete from records", "commit", "rollback to q", "release q",
 "drop table records", "create table trouble(id)", "pragma user_version=4",
 "attach ':memory:' as trouble"
]) {assert.throws(()=>run(q),/not authorized|authorization denied/);assert.equal(count(),1);assert.equal(revision(),1)}
const prep="create temp table preview(id text, title text); insert into preview values ('a','before')";
assert.deepEqual(run("update preview set title='after'",prep,'preview').rows,[[1,'a','after']]);
assert.throws(()=>run("delete from records",prep,'preview'),/not authorized|authorization denied/);
assert.throws(()=>run("commit",prep,'preview'),/not authorized|authorization denied/);
assert.throws(()=>run("select 1","drop table records;"),/not authorized|authorization denied/);
assert.equal(db.selectValue("select count(*) from sqlite_temp_schema where name='preview'"),0);
assert.equal(count(),1);assert.equal(revision(),1);
assert.throws(()=>userSql(db,{sql:"with recursive long(n) as (values(1) union all select n+1 from long) select sum(n) from long"},S,25),/timed out/);
assert.equal(count(),1);assert.deepEqual(run("select id from records").rows,[["a"]]);
db.close();console.log('Read-only SQL, safe PRAGMA, FTS, transaction escape and isolated dry-run and bounded SQL: pass');
