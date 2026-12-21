import assert from 'node:assert/strict';
import {calculate} from './site-path-engine.js';
import {resourceProfile,healthChecks,captureBaseline,baselineVariance,levelPreview,earnedValue,progressCurve} from './path-analysis-model.js';
import {editable,validate,patched} from './schedule-studio-model.js';
import {edges} from '../host/schedule-logic.js';
const today='2027-04-19',project='p';
const common={project,crew:'Civil',pct:0,size:10,fastest:'',slowest:'',bstart:today,bfinish:'2027-04-23'};
const a={...common,id:'a',name:'A',start:today,finish:'2027-04-23'};
const b={...common,id:'b',name:'B',start:today,finish:'2027-04-21'};
const c={...common,id:'c',name:'C',crew:'Other',start:today,finish:'2027-05-07',size:3};
const calc=activities=>calculate({activities},project,today);
for(const [key,expectedStart,expectedFinish] of [['after','2027-04-28','2027-04-30'],['with','2027-04-21','2027-04-23'],['finish-after','2027-04-23','2027-04-27'],['finish-with','2027-04-19','2027-04-21']]){
 const plan=await calc([a,{...b,[key]:'a',lag:{a:2}}]);
 const r=plan.rows.find(x=>x.id==='b');assert.equal(r.start,expectedStart);assert.equal(r.finish,expectedFinish)
}
const lead=await calc([a,{...b,after:'a',lag:{a:-2}}]);assert.equal(lead.rows.find(x=>x.id==='b').start,'2027-04-22');
const constraint=await calc([{...a,'not-before':'2027-04-22','finish-by':'2027-04-23'}]);assert.equal(constraint.rows[0].start,'2027-04-22');assert.equal(constraint.rows[0].finish,'2027-04-28');assert.equal(constraint.rows[0].float,-3);
const actual=await calc([{...a,pct:100,'actual-start':'2027-04-12','actual-finish':'2027-04-15'}]);assert.equal(actual.rows[0].start,'2027-04-12');assert.equal(actual.rows[0].finish,'2027-04-15');
const model=await calc([a,b,c]),load=resourceProfile([a,b,c],model,today,{trade:'Civil',weeks:6,capacity:10});assert.equal(load.peak,20);assert.equal(load.weeks[0].personDays,80);assert.equal(load.weeks[0].overDays,3);assert.equal(load.weeks[0].excess,30);
const snapshot=captureBaseline(project,'Original',today,[a,b,c],model);assert.equal(snapshot.rows.length,3);assert.equal(baselineVariance(snapshot,[a,b,c],model).rows.every(x=>x.delta===0),true);
const level=await levelPreview([a,b,c],model,today,{trade:'Civil',capacity:10,weeks:6,calculate:calc});assert.equal(level.before,30);assert.equal(level.after,0);assert.equal(level.plan.finish,model.finish);assert.equal(level.edits.length,1);assert.equal(a.start,today);
const d={...editable(b),['finish-after']:['a'],lag:{a:-1},pct:20,actualStart:today,budgetCost:1000,actualCost:220};
assert.deepEqual(validate([a,b,c],new Map([['b',d]]),today).errors,[]);
assert.deepEqual(edges(patched(b,d)),[{id:'a',type:'FF',lag:-1}]);
assert.ok(validate([a,b,c],new Map([['b',{...d,actualStart:'2027-04-20'}]]),today).errors.length);
const reports=healthChecks([a,{...b,after:'a',lag:{a:-1}},c],model,today);assert.equal(reports.find(x=>x.key==='leads').count,1);
const ev=earnedValue([{...a,pct:50,'budget-cost':1000,'actual-cost':600},b], '2027-04-21').total;assert.equal(ev.budgeted,1);assert.equal(ev.pv,600);assert.equal(ev.ev,500);assert.equal(ev.cpi,500/600);
console.log('Native FS/SS/FF/SF, leads/lags, dates/constraints, forecast baseline, labour profile, levelling, status draft and explicit-cost earned value passed.');
import {exportSchedule,importSchedule,parseCSV} from './schedule-exchange.js';
assert.deepEqual(parseCSV('x,y\r\n"hello, there","a""b"\r\n'),[['x','y'],['hello, there','a"b']]);
assert.equal(importSchedule(exportSchedule([a,b,c]),[a,b,c],project,today).size,0);
const imported=importSchedule(exportSchedule([a,b,c],new Map([['b',d]])),[a,b,c],project,today);
assert.deepEqual(imported.get('b'),d);
assert.throws(()=>importSchedule(exportSchedule([{...b,id:'unknown'}]),[a,b,c],project,today),/Unknown/);
console.log('Strict editable CSV round-trip and invalid import rejection passed.');

const curve=progressCurve([a,b,c],model,today);assert.equal(curve.coverage,3);assert.equal(curve.actual,0);assert.equal(curve.points.at(-1).planned,100);assert.equal(curve.points.at(-1).forecast,100);
