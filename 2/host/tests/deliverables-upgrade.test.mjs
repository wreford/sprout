import assert from 'node:assert/strict';
import {sqlite} from '../../lab/lab.js';
import * as D from '../../demo/demo.js';
import * as E from '../store-worker.js';
import {deliverableRows} from '../../demo/harbour-island/deliverables.js';
const rs=D.seedRows(null);
const rows=rs.filter(([k])=>k==='deliverables');assert.equal(rows.length,55);
const db0=D.fresh();assert.equal(db0.deliverables.filter(x=>x.status==='Accepted').length,27);
assert.equal(db0.activities.length,70);
const original=rs.filter(([k])=>k!=='deliverables').map(([k,id,r,pos])=>[k,id,k==='meta'?{...r,version:8,list:r.list.filter(x=>x!=='deliverables')}:r,pos]);
const S=await sqlite(),db=new S.oo1.DB(':memory:');E.ready(db);
E.write(db,{put:original.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]),seed:true,past:D.past(original)});
const edited=JSON.parse(db.selectValue("select data from records where kind='rfis' and id='rfi-hi-02'"));edited.question='Original user edit';
const removed=rows[0], removedId=removed[1];
E.write(db,{put:[['rfis',edited.id,JSON.stringify(edited),1],['deliverables',removedId,JSON.stringify(removed[2]),0]],who:'Tester'});
E.write(db,{del:[['deliverables',removedId]],who:'Tester'});
const oldRev=db.selectValue('select max(n) from changes'),history=db.selectArrays('select n,data,who from changes where n<=? order by n',[oldRev]);
const result=E.applyDepthUpgrade(db,D);assert.equal(result.added,54);assert.deepEqual(result.kinds,['deliverables']);
assert.equal(db.selectValue("select count(*) from records where kind='deliverables'"),54);
assert(!db.selectValue("select id from records where kind='deliverables' and id=?",[removedId]));
assert.equal(JSON.parse(db.selectValue("select data from records where kind='rfis' and id='rfi-hi-02'")).question,edited.question);
assert.deepEqual(db.selectArrays('select n,data,who from changes where n<=? order by n',[oldRev]),history);
// The v8 fixture uses current model rows except deliverables; the upgrader
// advances metadata all the way to the current demo version.
assert.equal(db.selectValue("select data->>'version' from records where kind='meta'"),D.DEMO_VERSION);
assert.equal(E.applyDepthUpgrade(db,D),null);
assert.equal(deliverableRows(original).length,55);
console.log('55 actual contract deliverables, v8→current migration preserves history, edits and historical deletion; 54 new eligible rows.');
db.close();
