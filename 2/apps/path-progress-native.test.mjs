import assert from 'node:assert/strict';
import {sprout} from '../lab/lab.js';
import {calculate,forecast as spatialForecast} from './site-path-engine.js';
import {editable,newActivity,validate,compare,statusOf} from './schedule-studio-model.js';
import {resourceProfile,healthChecks} from './path-analysis-model.js';
import {exportSchedule,importSchedule} from './schedule-exchange.js';
const {C,up}=await sprout(),WA=await import('../sprout/wasm.js');
const date='2027-04-19';
// The actual start of B was reported while its FS predecessor was incomplete.
// The retained segment waits for predecessor finish and holds, but successors
// linked to B's *actual start* continue using the historical event.
const net=`net : network [[[id : "a", start : "2027-04-19", days : 5], [id : "b", start : "2027-04-12", days : 12, done : 20, started : true, remaining-days : 3, retained : true, after : ["a"], held-until : "2027-04-26"], [id : "ss", start : "2027-04-19", days : 2, with : ["b"], lag : [b : 7]], [id : "sf", start : "2027-04-19", days : 2, finish-with : ["b"], lag : [b : 8]], [id : "ff", start : "2027-04-19", days : 2, finish-after : ["b"]], [id : "fs", start : "2027-04-19", days : 2, after : ["b"]]], weekdays, "${date}"]\n`;
const evalWord=word=>C.toJS(C.exec(C.load(net+word),up).last);
const plan=evalWord('schedule net'),rows=Object.fromEntries(plan.activities.map(a=>[a.id,a]));
assert.equal(rows.b.start,'2027-04-12');assert.equal(rows.b.resume,'2027-04-27');assert.equal(rows.b.finish,'2027-04-29');assert.equal(rows.b.remaining,3);
assert.equal(rows.ss.start,'2027-04-21');assert.equal(rows.sf.finish,'2027-04-22');assert.equal(rows.ff.finish,rows.b.finish);assert.equal(rows.fs.start,'2027-04-30');
assert.deepEqual(evalWord('held-places [net, [[holds : ["b"]]]]'),[{p:[2]}]);
const base=net.replace('retained : true','retained : false');const override=C.toJS(C.exec(C.load(base+'schedule net'),up).last).activities.find(a=>a.id==='b');assert.equal(override.finish,'2027-04-21');assert.equal(override.remaining,3);assert.equal(override.resume,'');
assert.deepEqual(C.toJS(C.exec(C.load(base+'held-places [net, [[holds : ["b"]]]]'),up).last),[{p:[]}]);
for(const word of ['forecast [net, 100, draws 3]','activity-odds [net acts, [], 100, draws 3]','wait-runs [net acts, [], [[p : [2]]], [100,100,100], 100, draws 3]']){
 C.choose({numbers:'js'});const expected=evalWord(word);C.choose({numbers:'wasm'});const before=WA.stats.ran;assert.deepEqual(evalWord(word),expected);assert.ok(WA.stats.ran-before>=1&&WA.stats.ran-before<=8,word+' ran '+(WA.stats.ran-before)+' wasm calls');
}
const a=newActivity({id:'a',project:'p',name:'Predecessor',date}),b=newActivity({id:'b',project:'p',name:'Started at zero',date}),m=newActivity({id:'m',project:'p',name:'Milestone',date,milestone:true});
const d={...editable(b),actualStart:'2027-04-19',remainingDays:3,progressMode:'Retained logic',after:['a'],size:2};
let v=validate([a,b,m],new Map([['b',d]]),date);assert.deepEqual(v.errors,[]);const commenced=v.records[1];assert.equal(statusOf(commenced),'underway');assert.equal(commenced.pct,0);assert.equal(commenced['status-date'],date);assert.equal(commenced['remaining-days'],3);
assert.match(validate([a,b,m],new Map([['b',{...d,remainingDays:0}]]),date).errors.join(' '),/positive remaining/);
assert.match(validate([a,b,m],new Map([['b',{...d,actualStart:''}]]),date).errors.join(' '),/retained logic requires/i);
assert.equal(importSchedule(exportSchedule(v.records),v.records,'p',date).size,0);
const records=v.records.map(x=>x.id==='m'?{...x,after:'b'}:x),schedule=await calculate({activities:records,projects:[{id:'p'}]},'p',date),row=schedule.rows.find(r=>r.id==='b');assert.ok(row.started);assert.equal(row.resume,'2027-04-26');assert.equal(row.finish,'2027-04-28');assert.equal(row.remaining,3);assert.equal(schedule.rows.find(r=>r.id==='m').start,'2027-04-29');
const resource=resourceProfile(records,schedule,date,{weeks:2});assert.equal(resource.weeks[0].personDays,0);assert.equal(resource.weeks[1].personDays,6);assert.equal(spatialForecast({...row,pct:20},'2027-04-23',date),0.2);
assert.ok(healthChecks(records,schedule,date).find(q=>q.key==='sequence').ids.includes('b'));
const before=await calculate({activities:[a,b]},'p',date);assert.equal(compare(before,schedule,new Set(['m'])).added,1);assert.throws(()=>compare(before,schedule),/complete activity network/);
console.log('Retained vs override, historical SS/SF anchors, FF/FS, dated holds and remaining work verified in native Sprout schedule, FMC/odds/waits JS/WASM; actual start at zero progress, persisted reporting date, task/milestone drafts, resource and spatial resume gap verified.');
// The asynchronous Gantt's SQLite candidate chain must match the full native
// hold resolver on real seed data, including indirect component/requirement links.
const {fresh}=await import('../demo/demo.js');const db=fresh(),project='harbour-island',all=db.activities.filter(a=>a.project===project);
const references=(rows,ids)=>{const set=new Set(ids.filter(Boolean)),norm=v=>String(v??'').trim().replace(/\s+/g,' ');return (rows||[]).filter(a=>set.has(a.id)||['wbs','cwp','pwp','activity'].some(k=>set.has(norm(a[k])))||['from','links'].some(k=>(Array.isArray(a[k])?a[k]:String(a[k]??'').split(',')).some(v=>set.has(norm(v)))))};
const ids=all.flatMap(a=>[a.id,a.wbs]),components=references(db.components,ids),refs=[...new Set([...ids,...components.map(c=>c.id)])],requirements=references(db.requirements,refs),reach=[...new Set([...refs,...requirements.map(q=>q.id)])];
const candidate={...db,components};for(const k of ['rfis','submittals','permits','inventory','packages','requirements','issues','commitments','wbs'])candidate[k]=references(db[k],reach);
const expected=await calculate(db,project,date),actual=await calculate(candidate,project,date);assert.deepEqual(actual,expected);
assert.deepEqual(C.toJS(C.exec(C.load('link-ids [from : "a", links : ["a", "https://example.invalid/?q=a,b", "b"]]'),up).last),['a','https://example.invalid/?q=a,b','b']);
console.log('SQLite exact-reference candidate selection matches all native Harbour Island schedule rows; array links preserve comma URLs.');

assert.deepEqual(C.toJS(C.exec(C.load('(link-added [[links : ["a", "https://example.invalid/?q=a,b"]], "c"]) links'),up).last),['a','https://example.invalid/?q=a,b','c']);
assert.deepEqual(C.toJS(C.exec(C.load('(link-taken-off [[links : ["a", "https://example.invalid/?q=a,b", "c"]], "a"]) links'),up).last),['https://example.invalid/?q=a,b','c']);
assert.equal(C.toJS(C.exec(C.load('(link-taken-off [[links : "a, b, c"], "b"]) links'),up).last),'a, c');
console.log('Native add/remove keeps link array shape and preserves legacy comma text.');
