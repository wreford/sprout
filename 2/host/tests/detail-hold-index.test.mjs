import assert from 'node:assert/strict';
import {sprout} from '../../lab/lab.js';
import {fresh,freshCompact} from '../../demo/demo.js';
const HOLDING=['rfis','submittals','permits','inventory','packages','requirements','issues','commitments','wbs','components'];
const {C,up}=await sprout();
const helper=C.exec(C.load(`scan : [ks acts |
  open : (acts keep [a | a pct = "" or (a pct < 100)])
  (ks fields each [kind | ks get kind keep [record | holds-work [kind, record]] each [record | held : holds-through [record, open, ks], [id : record id, kind : kind, date : needed-by [kind, record], holds : (held each [way | way id]), by : (held each [way | way by])]]] fold [[], [joined more | joined .. more]]) keep [item | item holds count > 0] sort [one other | one id < (other id)]
]
compare : [ks acts | [scan [ks, acts], open-items [ks, acts]]]`),up).cell;
for(const db of [freshCompact(),fresh()]){
 const inputs=C.fromJS(Object.fromEntries(HOLDING.map(k=>[k,db[k]||[]]))),acts=C.fromJS(db.activities);
 const start=performance.now();const [scan,indexed]=C.toJS(C.call(C.get(helper,'compare',up),C.list([inputs,acts]),up));
 assert.deepEqual(indexed,scan);
 console.log('Equal canonical holds, ordered provenance and dates:',indexed.length,'items; model components',db.components.length,'combined reference/indexed ms',Math.round(performance.now()-start));
}
