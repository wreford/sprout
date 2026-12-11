// The stored-records queries (decision 100) against the plain way: the host on a store in memory, n made-up RFIs, then
// random keep / sort / sum-by / #count steps run with query sql and with query load; the answers (or the errors) must
// be the same. Also times them. node 2/lab/stress/sql-harness.js [n] [tries]
import { readFileSync } from 'node:fs';
import { sqlite } from './code.js';
import { made } from './data.js';
export async function host(n) {
  globalThis.onmessage ??= null; globalThis.postMessage = () => {}; globalThis.self ??= globalThis;
  const W = await import('../../host/worker.js'), E = await import('../../../engine/store-worker.js'), { seedRows, past } = await import('../../../workspace/demo.js'), S = await import('../../sprout/compile.js');
  const sq = await sqlite(), db = new sq.oo1.DB(':memory:'); await W.prepare(async u => readFileSync(new URL(u), 'utf8'), db);
  const rows = seedRows(null).map(([k, id, r, pos]) => [k, id, k === 'rfis' ? { ...r, n: 3, cost: 10 } : r, pos]); E.write(db, { put: rows.map(([k, id, r, pos]) => [k, id, JSON.stringify(r), pos]), seed: true, past: past(rows) });
  const more = made('rfis', n, rows.map(([k, id, d]) => [k, id, d])).map((r, i) => ({ ...r, n: i % 17, cost: (i * 37) % 1000 }));
  E.write(db, { put: more.map((r, i) => [r.id ? 'rfis' : 'rfis', r.id, JSON.stringify(r), 1000 + i]) });
  return { W, S, db, up: W.scopeUp() };
}
const pick = a => a[Math.floor(Math.random() * a.length)];
const leaf = () => pick([`r status = "${pick(['Open', 'Draft', 'Closed', 'Answered', 'Nope'])}"`, `r status != "Open"`, `r n ${pick(['<', '>', '<=', '>=', '=', '!='])} ${Math.floor(Math.random() * 20)}`,
  `r cost > ${Math.floor(Math.random() * 1000)}`, `r due < "2027-0${1 + Math.floor(Math.random() * 9)}"`, `r id = "rfi-${1000 + Math.floor(Math.random() * 50)}"`, `r court = "Designer"`, `r nothing-here = 1`, `r title > "R"`, `r n = 2.5`]);
const pred = () => { let p = leaf(); for (let k = Math.floor(Math.random() * 3); k > 0; k--) p += ` ${pick(['and', 'or'])} (${leaf()})`; return `[r | ${p}]` };
const step = () => pick([`keep ${pred()}`, `keep ${pred()}`, `sort [a b | a ${pick(['n', 'cost', 'due', 'status', 'title'])} ${pick(['<', '>'])} (b ${pick(['n', 'cost', 'due', 'status'])})]`, `sort [a b | a n < (b n)]`, `sort [a b | a due > (b due)]`, `take ${Math.floor(Math.random() * 30)}`]);
export function program() { let p = '"rfis" records'; for (let k = 1 + Math.floor(Math.random() * 3); k > 0; k--) p += ' ' + step();
  return pick([`x : ${p} #count`, `x : ${p} each [r | r id]`, `x : (${p} take 5) each [r | r id]`, `x : ${p} sum-by [[r | r status], [r | r cost]]`, `x : ${p} sum-by [[r | r court], [r | r n]]`]) }
export function both(h, src) { const out = {};
  for (const q of ['load', 'sql']) { h.S.choose({ query: q }); const t = performance.now(); let v; try { v = h.S.show(h.S.exec(h.S.load(src), h.up).last) } catch (e) { v = 'ERROR ' + e.message } out[q] = { v, ms: performance.now() - t } }
  h.S.choose({ query: 'sql' }); return out }
if (import.meta.url === 'file://' + process.argv[1]) {
  const n = +(process.argv[2] ?? 300), tries = +(process.argv[3] ?? 300), h = await host(n); let bad = 0; const q0 = h.S.ext.query, tally = {}; h.S.ext.query = (q, op, x) => { const r = q0(q, op, x); tally[op + (r ? ' sql' : ' fell back')] = (tally[op + (r ? ' sql' : ' fell back')] ?? 0) + 1; return r };
  for (let i = 0; i < tries; i++) { const src = program(), r = both(h, src); if (r.load.v !== r.sql.v) { bad++; console.log('DIFFER', src, '\n  load:', r.load.v.slice(0, 200), '\n  sql: ', r.sql.v.slice(0, 200)) } }
  console.log(`${tries} random programs over ${n} RFIs: ${bad} differ`, JSON.stringify(tally)); process.exit(bad ? 1 : 0);
}
