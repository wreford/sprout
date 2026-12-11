// Measures decision 100 (stored-records queries as SQL) against the plain way at 100, 10,000 and 100,000 RFIs:
// each query run with query load and query sql in turn (interleaved), the median of 5 of each. Node, SQLite in memory.
import { host } from './sql-harness.js';
const Q = [
  ['count the open', '"rfis" records keep [r | r status = "Open"] #count'],
  ['one by its id', '"rfis" records keep [x | x id = "rfi-1050"] each [r | r title]'],
  ['open, latest due first, first 20', '("rfis" records keep [r | r status = "Open" and (r n < 9)] sort [a b | a due > (b due)] take 20) each [r | r id]'],
  ['cost by status (sum-by)', '"rfis" records sum-by [[r | r status], [r | r cost]]'],
  ['every record read (no step to translate)', '"rfis" records each [r | r id] #count'],
];
const n = +process.argv[2], h = await host(n), out = [];
for (const [name, q] of Q) { const t = { load: [], sql: [] }, src = `x : ${q}`; let same = true;
  for (let i = 0; i < 6; i++) { const r = (await import('./sql-harness.js')).both(h, src); if (i) { t.load.push(r.load.ms); t.sql.push(r.sql.ms) } same &&= r.load.v === r.sql.v }
  const med = a => a.sort((x, y) => x - y)[2].toFixed(1); out.push(`${n}\t${name}\tload ${med(t.load)} ms\tsql ${med(t.sql)} ms\t${same ? 'same' : 'DIFFER'}`) }
console.log(out.join('\n')); process.exit(0);
