import assert from 'node:assert/strict';
import {EXAMPLES} from '../../lab/sprout-live-examples.js';
import {runSource} from '../../lab/sprout-live-runtime.js';
for(const e of EXAMPLES){
 const before=(await runSource(e.source)).value;
 assert(before.kind&&before.metrics.length>1,e.id);
 const [key,,min,max]=e.knobs[0];
 const current=Number(e.source.match(new RegExp('^'+key+' : (\\d+)$','m'))[1]);
 const newValue=current===max?min:max;
 const after=(await runSource(e.source.replace(new RegExp('^'+key+' : \\d+$','m'),key+' : '+newValue))).value;
 assert.notDeepEqual(after,before,'Source edit changes actual result: '+e.id);
 console.log(e.id,before.kind,before.metrics);
}
const milestone=(await runSource(EXAMPLES[1].source)).value;
assert.equal(milestone.finish,milestone.rows.find(x=>x.id==='release').finish);
const d=(await runSource(EXAMPLES[0].source)).value;
assert(Math.abs(d.metrics[0][1]-19.674)<1e-9);
await assert.rejects(runSource('result : [1,,'));
await assert.rejects(runSource('result : '+' '.repeat(16000)),/16,000/);
await assert.rejects(runSource('f : [x | f x]\nresult : (f 1)'),/more than 100 calls deep/);
assert.equal((await runSource('result : 42')).value,42);
console.log('Live Sprout examples, edits, bounded recursion and recovery pass');
