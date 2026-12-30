import {createHash} from 'node:crypto'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createGameReport,storeTrace,TRACE_LIMIT,reportName,reportText,safeError} from './game-report.js'
import {packValue,readSave} from './world-saves.js'
import {DIMENSIONS} from './dimensions.js'
import {FIELD_NOTES,visitedNotes} from './field-notes.js'
const state={turn:40,seed:824199,world:{size:'grand'},campaign:{pace:'marathon'},cities:[{id:1}],units:[{id:2,type:'traveler'}],victory:'A rival claims the era',gold:157,log:[{turn:40,text:'A rival claims the era'}],techs:['writing']}
const archive={version:1,active:0,branches:[{history:[{...state,turn:39},state]}],rules:{key:'test : [ 1 ]'}}
const storage=entries=>({getItem:k=>entries[k]??null})
test('report includes an exact saved archive, settings, bounded log and actual result',()=>{
 const save=packValue(archive),r=createGameReport({storage:storage({'chronicle-v1-save':save,'chronicle-automation-v1':'{"settings":{"scouts":true}}','unrelated-secret':'do not export'}),events:[{kind:'ui',control:'next'}],build:'73'})
 assert.deepEqual(readSave(JSON.stringify(r.save)),archive)
 assert.equal(r.summary.turn,40);assert.equal(r.summary.outcome,state.victory)
 assert.equal(r.settings['chronicle-automation-v1'].settings.scouts,true)
 assert.equal(r.gameLog[0].turn,40);assert.ok(!reportText(r).includes('unrelated-secret'))
 assert.equal(reportName(r),'chrono-report-campaign-turn-40.json')
})
test('practice never reads main campaign; missing or bad local save still gives report',()=>{
 const r=createGameReport({search:'?practice=1',storage:storage({'chronicle-v1-save':JSON.stringify(archive)})})
 assert.equal(r.mode,'practice');assert.equal(r.save,null);assert.match(r.saveNote,/No local/)
 const bad=createGameReport({storage:storage({'chronicle-v1-save':'bad'})})
 assert.equal(bad.summary,null);assert.ok(bad.saveNote)
})
test('trace is bounded, oldest removed, error URLs/account strings redacted',()=>{
 let a=[];for(let i=0;i<400;i++)a=storeTrace(a,{i})
 assert.equal(a.length,TRACE_LIMIT);assert.equal(a[0].i,220);assert.equal(a.at(-1).i,399)
 assert.equal(safeError('https://example.org/?token=secret person@example.com'),'[url] [email]')
})
test('all existing worlds have original notes; journal exposes only visited expeditions, deduped',()=>{
 assert.deepEqual(Object.keys(FIELD_NOTES),DIMENSIONS.map(w=>w.id))
 const a=visitedNotes(DIMENSIONS,[{world:'eloi',turn:3,artifact:'seeds'},{world:'eloi',turn:4},{world:'circe',turn:5},{world:'missing'}])
 assert.deepEqual(a.map(x=>[x.world.id,x.turn]),[['eloi',3],['circe',5]])
 assert.equal(visitedNotes(DIMENSIONS).length,0)
})

test('small in-memory report includes every available snapshot and counts by branch',()=>{
 const r=createGameReport({liveArchive:archive,storage:storage({})})
 assert.equal(r.schema,1);assert.deepEqual(readSave(JSON.stringify(r.save)),archive)
 assert.equal(r.saveCoverage.source,'in-memory');assert.equal(r.saveCoverage.originalSnapshots,2)
 assert.equal(r.saveCoverage.includedSnapshots,2);assert.equal(r.saveCoverage.omittedSnapshots,0)
 assert.deepEqual(r.saveCoverage.books[0].branches[0],{index:0,name:null,original:{snapshots:2,oldestTurn:39,newestTurn:40},included:{snapshots:2,oldestTurn:39,newestTurn:40},omitted:0})
 assert.match(r.saveNote,/All 2 snapshots currently available in memory included/)
})
test('local-only report cannot claim history before its committed save',()=>{
 const r=createGameReport({storage:storage({'chronicle-v1-save':packValue(archive)})})
 assert.equal(r.saveCoverage.source,'local-save');assert.equal(r.saveCoverage.originalSnapshots,null);assert.equal(r.saveCoverage.omittedSnapshots,null)
 assert.equal(r.saveCoverage.includedSnapshots,2);assert.equal(r.saveCoverage.books[0].branches[0].original,null)
 assert.equal(r.saveCoverage.books[0].branches[0].omitted,null);assert.equal(r.saveCoverage.targetChars,null)
 assert.match(r.saveNote,/original count unknown/)
 const malformed=createGameReport({storage:storage({'chronicle-v1-save':'{"branches":{},"active":0}'})})
 assert.equal(malformed.saveCoverage,null);assert.match(malformed.saveNote,/No readable campaign snapshot/)
})
test('synthetic large report makes omitted histories measurable and preserves all branch heads',()=>{
 const snapshot=(tag,turn)=>({...state,turn,world:{size:'huge'},log:Array.from({length:100},(_,i)=>({turn,text:'synthetic-'+createHash('sha256').update(tag+'/'+turn+'/'+i).digest('hex')}))})
 const book=(tag,lengths,active)=>({version:1,active,branches:lengths.map((n,i)=>({name:'Synthetic '+i,history:Array.from({length:n},(_,j)=>snapshot(tag+'-'+i,j+40))}))})
 const source={...book('current',[100,100,80,12],2),rules:archive.rules,saga:{active:'active',worlds:{past:book('past',[100,70,9],1),future:book('future',[99,80],0)}}}
 const whole=packValue(source);assert.ok(whole.length>3600000)
 const r=createGameReport({storage:storage({}),liveArchive:source}),decoded=readSave(JSON.stringify(r.save)),c=r.saveCoverage
 assert.equal(c.originalSnapshots,650);assert.equal(c.includedSnapshots,273);assert.equal(c.omittedSnapshots,377)
 assert.ok(c.saveChars<=c.targetChars);assert.equal(c.overTarget,false);assert.equal(c.books.length,3)
 assert.equal(r.summary.turn,119);assert.match(r.saveNote,/273 of 650 available snapshots included; 377 older snapshots omitted/)
 assert.deepEqual(decoded.rules,source.rules);assert.equal(packValue(source),whole)
 const originals=[source,source.saga.worlds.past,source.saga.worlds.future],included=[decoded,decoded.saga.worlds.past,decoded.saga.worlds.future]
 for(let j=0;j<originals.length;j++)for(let i=0;i<originals[j].branches.length;i++){
  const a=originals[j].branches[i].history,b=included[j].branches[i].history,m=c.books[j].branches[i]
  assert.deepEqual(b,a.slice(-b.length));assert.deepEqual(b.at(-1),a.at(-1))
  assert.deepEqual(m.original,{snapshots:a.length,oldestTurn:a[0].turn,newestTurn:a.at(-1).turn})
  assert.deepEqual(m.included,{snapshots:b.length,oldestTurn:b[0].turn,newestTurn:b.at(-1).turn})
  assert.equal(m.omitted,a.length-b.length)
 }
})
test('oversize latest snapshot is not silently discarded or described as below target',()=>{
 const large={...state,log:[{turn:40,text:'synthetic '+ 'x'.repeat(3700000)}]},a={...archive,branches:[{history:[large]}]}
 const r=createGameReport({storage:storage({}),liveArchive:a})
 assert.deepEqual(readSave(JSON.stringify(r.save)),a)
 assert.equal(r.saveCoverage.omittedSnapshots,0);assert.equal(r.saveCoverage.overTarget,true)
 assert.match(r.saveNote,/exceeds the size target. The latest snapshot/)
})
