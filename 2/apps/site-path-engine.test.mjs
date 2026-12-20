import assert from 'node:assert/strict';
import { fresh } from '../demo/demo.js';
import { calculate,siteData,baseline,forecast,finishDelta } from './site-path-engine.js';
const db=fresh(), today='2027-04-19', project='harbour-island';
const model=siteData(db,project), first=await calculate(db,project,today);
assert.equal(first.finish,'2031-06-30','Matches PATH demonstration schedule');
assert.equal(first.rows.length,70);
assert.equal(model.elements.filter(e=>e.comp?.activity).length,21);
assert.ok(!siteData(db,'missing').site);
const id='activity-hi-t2-structure',before=first.rows.find(x=>x.id===id),a=db.activities.find(x=>x.id===id);
assert.equal(forecast(before,today,today),Number(a.pct)/100);
assert.equal(baseline(before,before.bstart),0);
assert.equal(baseline(before,before.bfinish),1);
assert.equal(baseline({...before,bstart:null},today),null);
assert.equal(finishDelta('2027-04-21','2027-04-19'),2);
const revised=structuredClone(db);
revised.activities.find(x=>x.id===id).finish='2029-05-01';
const changed=await calculate(revised,project,today);
assert.notEqual(changed.rows.find(x=>x.id===id).finish,before.finish,'Shared input changes the lens, not a cached fixture');
const missing=structuredClone(db);const m=missing.activities.find(x=>x.id===id);delete m.bstart;delete m.bfinish;
const missingRow=(await calculate(missing,project,today)).rows.find(x=>x.id===id);
assert.equal(missingRow.bstart,null);assert.equal(missingRow.bfinish,null);
console.log('70 actual schedule rows, geometry joins, date progress, edited forecast, missing baseline: pass');

// A zero-duration milestone is not a day of work. Its displayed date must
// still be part of the project finish and have zero (not negative) float.
const baseActivity={project:'p',name:'Inspection',start:'2027-04-26',finish:'2027-04-26',crew:'',pct:0,bstart:'2027-04-26',bfinish:'2027-04-26',after:'',with:''};
const terminal=await calculate({activities:[{...baseActivity,id:'m'}]},'p',today);
assert.equal(terminal.finish,'2027-04-26');assert.equal(terminal.rows[0].finish,'2027-04-26');assert.equal(terminal.rows[0].float,0);
const chain=await calculate({activities:[{...baseActivity,id:'a',crew:'civil',start:'2027-04-19',finish:'2027-04-23'},{...baseActivity,id:'m',after:'a'},{...baseActivity,id:'b',crew:'civil',after:'m'}]},'p',today);
assert.equal(chain.finish,'2027-04-26');
assert.equal(chain.rows.find(x=>x.id==='b').start,'2027-04-26','Zero duration milestone does not consume a day');
assert.equal(chain.rows.find(x=>x.id==='m').float,0);
console.log('Milestone project finish, zero float and same-day successor: pass');
