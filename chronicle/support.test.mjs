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
test('all existing twelve worlds have original notes; journal exposes only visited expeditions, deduped',()=>{
 assert.deepEqual(Object.keys(FIELD_NOTES),DIMENSIONS.map(w=>w.id))
 const a=visitedNotes(DIMENSIONS,[{world:'eloi',turn:3,artifact:'seeds'},{world:'eloi',turn:4},{world:'circe',turn:5},{world:'missing'}])
 assert.deepEqual(a.map(x=>[x.world.id,x.turn]),[['eloi',3],['circe',5]])
 assert.equal(visitedNotes(DIMENSIONS).length,0)
})
