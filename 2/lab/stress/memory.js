// Memory over time, through the real host (2/host/worker.js) on SQLite in memory: an app run for 10,000 turns (does the
// heap grow?), the editor checking a page as 5,000 keys are typed into it, and a burst of 1,000 writes from another tab
// (CORE's own write and its channel) while the RFI app is open: how many times the app reads again, and how long it takes.
import { readFileSync } from 'node:fs';
import { timed, timedAsync, heap, MB, ms } from './kit.js';
import { sqlite } from './code.js';
export const about = '10,000 turns, 5,000 keys typed, a burst of 1,000 writes from another tab';
export const plan = [
  ['the counter app for 10,000 turns', { turns: 10000, app: 'counter' }, { limit: 900000 }],
  ['the RFI app for 3,000 turns', { turns: 3000, app: 'rfi' }, { limit: 900000 }],
  ['the editor: 5,000 keys typed into the punch-list page', { keys: 5000 }, { limit: 900000 }],
  ['a burst of 1,000 writes from another tab', { writes: 1000 }, { limit: 600000 }],
];
async function host() {
  globalThis.onmessage ??= null; let views = 0; globalThis.postMessage = m => { if (m?.view) views++ };
  const W = await import('../../host/worker.js'), E = await import('../../../engine/store-worker.js'), { seedRows, past } = await import('../../../workspace/demo.js');
  const sq = await sqlite(), db = new sq.oo1.DB(':memory:'); await W.prepare(async u => readFileSync(new URL(u), 'utf8'), db);
  const rows = seedRows(null); E.write(db, { put: rows.map(([k, id, r, pos]) => [k, id, JSON.stringify(r), pos]), seed: true, past: past(rows) });
  return { W, E, db, views: () => views };
}
const src = p => readFileSync(new URL(p, import.meta.url), 'utf8');
export async function run(name, a) {
  const { W, E, db, views } = await host();
  if (a.turns) {   // the heap after every tenth of the turns (collected first), and the time of the turns in each tenth
    const page = a.app === 'counter' ? src('../../editor/pages/counter.sp') : src('../../apps/rfi.sp');
    await W.opened(a.app, page, '2027-04-19');
    const ev = a.app === 'counter' ? i => (i % 3 === 2 ? 'take' : 'add') : i => [{ on: 'find', text: i % 2 ? 'stair' : '' }, { on: 'status', is: ['Open', 'all'][i % 2] }, { on: 'draft', part: 'title', text: 'x'.repeat(i % 40) }][i % 3];
    const marks = [], h0 = heap(); let t = performance.now();
    for (let i = 1; i <= a.turns; i++) { await W.sent(ev(i)); if (i % (a.turns / 10) === 0) { marks.push({ at: i, heap: heap() - h0, ms: (performance.now() - t) / (a.turns / 10) }); t = performance.now() } }
    return { marks, rows: { events: +db.selectValue('select count(*) from events'), turns: +db.selectValue('select count(*) from turns'), changes: +db.selectValue('select count(*) from changes') }, views: views() };
  }
  if (a.keys) {   // a note's text typed a key at a time, each key a check while typing; then one at rest
    const base = src('../../editor/pages/punch-list.sp'), h0 = heap(), marks = []; let typed = '', t = performance.now(), worst = 0;
    for (let k = 1; k <= a.keys; k++) { typed += 'abcdefghij klmnop'[k % 17];
      const [d] = timed(() => W.check(base + `\n#typing : "${typed}"\n`, true)); worst = Math.max(worst, d);
      if (k % (a.keys / 10) === 0) { marks.push({ at: k, heap: heap() - h0, ms: (performance.now() - t) / (a.keys / 10) }); t = performance.now() } }
    const [rest] = timed(() => W.check(base + `\n#typing : "${typed}"\n`));
    return { marks, worst, rest };
  }
  if (a.writes) {   // another tab (or CORE) writes RFIs one at a time and says so on the store's channel
    await W.opened('rfi', src('../../apps/rfi.sp'), '2027-04-19');
    const ch = new BroadcastChannel('taskiap.store'), begins = () => +db.selectValue("select count(*) from events where kind = 'ui' and data like '%\"on\":\"begin\"%'");
    const b0 = begins(), v0 = views(), h0 = heap();
    const [write] = timed(() => { for (let i = 0; i < a.writes; i++) { E.write(db, { put: [['rfis', `rfi-x${i}`, JSON.stringify({ id: `rfi-x${i}`, project: 'riverside-tower-site-offices', title: 'From another tab ' + i, status: 'Open', due: '2027-04-30' }), 5000 + i]] }); ch.postMessage({ changed: ['rfis'] }) } });
    const t = performance.now(); let seen = '';
    for (let k = 0; k < 600; k++) { await new Promise(r => setTimeout(r, 25)); const s = await W.sent({ on: 'noop' }); seen = s.rfis?.length ?? s.rfis; if (seen >= 18 + a.writes && views() > v0 + 1) break }
    ch.close();
    return { write, settled: performance.now() - t, reads: begins() - b0, views: views() - v0, rfis: seen, heap: heap() - h0 };
  }
}
export const line = r => r.hang || r.crash ? (r.hang ? 'HANG ' : 'CRASH ') + r.error : r.marks ? r.marks.map(m => `${m.at}: +${MB(m.heap)} ${ms(m.ms)}`).join(', ') + (r.rows ? ` | rows ${JSON.stringify(r.rows)}` : ` | worst key ${ms(r.worst)}, at rest ${ms(r.rest)}`)
  : `${r.reads} reads again, ${r.views} views, ${r.rfis} RFIs seen, written in ${ms(r.write)}, settled in ${ms(r.settled)}, heap +${MB(r.heap)}`;
