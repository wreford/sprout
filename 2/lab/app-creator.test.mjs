import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as C from '../sprout/compile.js';
import {library} from '../sprout/rings.js';
import {fresh} from '../demo/demo.js';
import {DATASETS,EXAMPLES,program,projectRows,localCommand,promptFor} from './app-creator-model.js';
const {up}=library(C,f=>readFileSync(new URL('../sprout/'+f,import.meta.url),'utf8'));
const db=fresh();
const evaluate=(code,records)=>{const p=C.exec(C.load(code,'app-creator-test'),up);const fn=C.get(p.cell,'app',up);return C.toJS(C.call(fn,C.fromJS(records),up))};
for(const {name,recipe:r} of EXAMPLES){
 const records=projectRows(db[r.dataset],r.dataset),matching=records.filter(x=>!r.filter||x[r.filter]===r.value);
 const expected=r.metric==='count'?matching.length:matching.filter(x=>typeof x[r.field]==='number').reduce((a,x)=>a+x[r.field],0);
 const result=evaluate(program(r),records);
 assert.equal(result.count,matching.length,name);assert.equal(result.metric,expected,name);
 assert.equal(result.rows.length,Math.min(matching.length,100));assert.equal(result.groups.reduce((s,g)=>s+g.value,0),expected);
}
const data=projectRows([{id:'a',title:'One',status:'Open',days:3,photo:{data:'secret'}},{id:'b',title:'Two',status:'Open',days:9},{id:'c',status:'Open'}],'rfis');
assert(!('photo' in data[0]));
const r={...EXAMPLES[0].recipe,metric:'average',field:'days'};
const result=evaluate(program(r),data);assert.equal(result.metric,6);assert.equal(result.count,3);assert.equal(result['measured-count'],2);
const text='quote " and brace {bad-word}';assert.equal(evaluate(program({...r,filter:'title',value:text,metric:'count'}),[{id:'a',title:text}]).count,1);
assert.throws(()=>program({...r,group:'not-exposed'}));assert.throws(()=>localCommand(r,'delete project'));assert.equal(localCommand(r,'show table').display,'table');
assert.equal(localCommand(r,'filter days > 4').op,'gt');assert.equal(evaluate(program(localCommand(r,'filter days > 4')),data).count,1);
assert(!promptFor({source:program(r),dataset:'rfis',request:'count'}).includes('Cross-passage 7'));
assert.equal(Object.keys(DATASETS).length,18);
console.log('App Creator: 8 real Sprout examples, count/sum/average parity, source projection, literal safety, HAL commands, no records in generated prompt verified.');
