// Measures decision 99 (pure words remembered): each workload with memo off and memo on in turn (interleaved), the
// median of 7 of each. Node, the real host, SQLite in memory. node 2/lab/stress/pure-measure.js
import { readFileSync } from 'node:fs';
import { host } from './sql-harness.js';
const h = await host(0), W = h.W, S = h.S, app = k => readFileSync(new URL(`../../apps/${k}.sp`, import.meta.url), 'utf8');
const perf = readFileSync(new URL('../../perf-real.js', import.meta.url), 'utf8'), block2 = eval(perf.match(/const block2 = ([\s\S]*?`);\n/)[1].replace(/;$/, ''));
const notebook = first => Array.from({ length: 20 }, (_, i) => block2(i + 1, i === 0 ? first : i + 1)).join('\n');
const path = app('path'); let k = 0;
const work = [
  ['keystroke: the 200-line notebook checked', async () => W.check(notebook(++k % 40))],
  ['keystroke: the PATH page checked', async () => W.check(path.replace('#', '#' + 'x'.repeat(++k % 5)))],
  ['the RFI app opened and drawn', async () => W.opened('rfi', app('rfi'), '2027-04-19')],
  ['the RFI draw after a search', async () => W.sent({ on: 'find', text: ['stair', 'door', ''][++k % 3] })],
  ['PATH opened (its forecast)', async () => W.opened('path', path, '2027-04-19')],
  ['PATH: an activity\'s days changed (forecast again)', async () => W.sent({ on: 'days', id: 'activity-hi-site-offices', text: String(2 + ++k % 3) })],
  ['the register page opened', async () => W.opened('register', app('register'), '2027-04-19')],
];
const med = a => a.sort((x, y) => x - y)[a.length >> 1].toFixed(1);
for (const [name, f] of work) { const t = { off: [], on: [] };
  if (name.startsWith('PATH: ')) await W.opened('path', path, '2027-04-19'); if (name.startsWith('the RFI draw')) await W.opened('rfi', app('rfi'), '2027-04-19');
  for (let i = 0; i < 8; i++) for (const m of i % 2 ? ['on', 'off'] : ['off', 'on']) { S.choose({ memo: m }); const t0 = performance.now(); await f(); if (i) t[m].push(performance.now() - t0) }
  console.log(`${name}\toff ${med(t.off)} ms\ton ${med(t.on)} ms`) }
process.exit(0);
