// Simulate SQLite auto-rollback on the exact additive startup transaction.
// This is deterministic and local: no public browser, filesystem or user data.
import assert from 'node:assert/strict';
import {sqlite} from '../../lab/lab.js';
import * as E from '../store-worker.js';
import * as D from '../../demo/demo.js';
const S=await sqlite(),db=new S.oo1.DB(':memory:');E.ready(db);
const rows=D.seedRows(null,{detail:false});
E.write(db,{put:rows.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]),seed:true,past:D.past(rows)});
const before=JSON.parse(db.selectValue("select data from records where kind='rfis' and id='rfi-hi-02'"));
const edited={...before,question:'Fixture local edit'};
E.write(db,{put:[['rfis',edited.id,JSON.stringify(edited),1]],del:[['actions','action-hi-01']],who:'QA'});
const snapshot=()=>({records:db.selectArrays("select kind,id,pos,data from records order by kind,id"),changes:db.selectArrays("select * from changes order by n"),events:db.selectArrays("select * from events order by id"),now:db.selectArrays("select * from now")});
const prior=snapshot();
// RAISE(ROLLBACK) performs SQLite's automatic rollback before the wrapper catches.
// The shipped OO1 transaction() masked this exact root cause.
db.exec("create trigger qa_rollback before insert on records when new.kind='requirements' begin select raise(rollback,'fixture original failure'); end");
assert.throws(()=>E.applyDepthUpgrade(db,D),/fixture original failure/);
assert.equal(S.capi.sqlite3_get_autocommit(db.pointer),1);
assert.equal(db.selectValue("pragma quick_check(1)"),'ok');
assert.deepEqual(snapshot(),prior,'failed migration must leave all project records, history, queue and now unchanged');
db.exec("drop trigger qa_rollback");
const result=E.applyDepthUpgrade(db,D);assert(result.added>24000);
assert.equal(db.selectValue("select data->>'version' from records where kind='meta'"),D.DEMO_VERSION);
assert.equal(JSON.parse(db.selectValue("select data from records where kind='rfis' and id='rfi-hi-02'")).question,edited.question);
assert.equal(db.selectValue("select count(*) from records where kind='actions' and id='action-hi-01'"),0);
assert.deepEqual(db.selectArrays("select * from changes where n<=? order by n",[prior.changes.at(-1)[0]]),prior.changes);
assert.equal(E.applyDepthUpgrade(db,D),null,'successful migration is not repeated');
db.close();

const unrelated=new S.oo1.DB(':memory:');E.ready(unrelated);
const userRows=[['projects','other-project',JSON.stringify({id:'other-project',title:'Existing custom project'}),0],['rfis','rfi-hi-02',JSON.stringify({id:'rfi-hi-02',project:'other-project',title:'User collision must survive'}),1]];
E.write(unrelated,{put:userRows,who:'QA'});
const original=unrelated.selectArrays("select * from records order by kind,id"),log=unrelated.selectArrays("select * from changes order by n");
assert.equal(E.write(unrelated,{put:rows.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]),seed:true,past:D.past(rows)}),0);
assert.deepEqual(unrelated.selectArrays("select * from records order by kind,id"),original);
assert.deepEqual(unrelated.selectArrays("select * from changes order by n"),log);
assert.equal(E.applyDepthUpgrade(unrelated,D),null);
unrelated.close();
console.log('Original SQLite auto-rollback reason preserved; full records/history/queue retained; retry succeeds; no-meta unrelated store never auto-seeded.');

// v9 migration uses stored geometry and the historical deletion log, not just
// canonical IDs. A locally modified parent or deleted study must never be replaced.
const older=new S.oo1.DB(':memory:');E.ready(older);
const v9=D.seedRows(null).filter(([k,id,r])=>!r.designFamily).map(([k,id,r,pos])=>[k,id,k==='meta'&&id==='kinds'?{...r,version:9}:r,pos]);
E.write(older,{put:v9.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]),seed:true,past:D.past(v9)});
const all=D.designUpgradeRows(v9,[]),[kind,id,study,pos]=all[0];
E.write(older,{put:[[kind,id,JSON.stringify(study),pos]],who:'QA'});
E.write(older,{del:[[kind,id]],who:'QA'});
const parent=older.selectValue("select data from records where kind='model-elements' and id=?",[study.detailOf]);
const changed={...JSON.parse(parent),box:[0,0,0,1,1,1]};
E.write(older,{put:[['model-elements',changed.id,JSON.stringify(changed),0]],who:'QA'});
const expected=D.designUpgradeRows(older.selectArrays("select kind,id,data from records"),older.selectArrays("select distinct kind,id from changes"));
const oldRows=older.selectArrays("select kind,id,pos,data from records where kind!='meta' order by kind,id");
const oldN=older.selectValue("select max(n) from changes");
assert(expected.length>0&&expected.length<1260);
assert.equal(E.applyDepthUpgrade(older,D).added,expected.length);
assert.equal(older.selectValue("select count(*) from records where kind=? and id=?",[kind,id]),0);
for(const [k,i,p,data] of oldRows){assert.equal(older.selectValue("select data from records where kind=? and id=?",[k,i]),data)}
assert.equal(older.selectValue("select data->>'version' from records where kind='meta'"),10);
assert.equal(older.selectValue("pragma quick_check(1)"),'ok');
assert.equal(E.applyDepthUpgrade(older,D),null);
assert.equal(older.selectValue("select count(*) from changes where n<=?",[oldN]),oldN);
older.close();
