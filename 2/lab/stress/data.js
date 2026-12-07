// Scale of data: an app's records at 1,000, 10,000 and 100,000 (RFIs, punch items, activities) through the real host
// (2/host/worker.js), its loop and 1.0's store, SQLite in memory: opening, a change, a filter, the project home, TODAY,
// and PATH's forecast. A response is the time from the event to the first view drawn (the budget is 100 ms); the
// background is the time until nothing is left queued (seconds). Made-up records, cloned from the demonstration's.
import { readFileSync, readdirSync } from 'node:fs';
import { timedAsync, heap, MB, ms, BUDGET } from './kit.js';
import { sqlite } from './code.js';
export const about = 'RFIs, punch items and activities at 1,000 to 100,000 through the real loop and store: open, change, filter, home, TODAY, PATH';
const sizes = [100, 300, 1000, 10000, 100000];
export const plan = [
  ['the demonstration alone (18 RFIs, 7 punch items, 55 activities)', { kind: 'rfis', n: 0 }, { limit: 600000, mb: 4096 }],
  ...sizes.map(n => [`RFIs ${n.toLocaleString('en-CA')}`, { kind: 'rfis', n }, { limit: 600000, mb: 4096 }]),
  ...sizes.map(n => [`punch ${n.toLocaleString('en-CA')}`, { kind: 'punch', n }, { limit: 600000, mb: 4096 }]),
  ...sizes.map(n => [`activities ${n.toLocaleString('en-CA')}`, { kind: 'activities', n }, { limit: 600000, mb: 4096 }]),
];
const P = 'riverside-tower-site-offices', S = ['Draft', 'Open', 'Open', 'Answered', 'Closed'];
// n made-up records of a kind, in the project in view, shaped as the demonstration's
export function made(kind, n, demo) {
  const like = demo.filter(([k, , d]) => k === kind && d.project === P).map(r => r[2]), out = [];
  if (kind === 'activities') {   // the project's 14 activities cloned, each clone after the one before: one network
    for (let j = 0; out.length < n; j++) for (const a of like) { if (out.length >= n) break;
      const id = x => `${x}-c${j}`, after = a.after ? a.after.split(', ').map(id).join(', ') : j ? `activity-riverside-offices-operate-c${j - 1}` : '';
      out.push({ ...a, id: id(a.id), name: `${a.name} ${j}`, after, xtrud: '' }) } return out.slice(0, n) }
  for (let i = 0; i < n; i++) { const b = like[i % like.length], st = S[i % 5];
    out.push(kind === 'rfis' ? { ...b, id: `rfi-${String(1000 + i)}`, title: `${b.title} ${i}`, status: st, court: st === 'Closed' ? '—' : st === 'Open' ? 'Designer' : 'Contractor', due: `2027-0${1 + i % 9}-1${i % 10}` }
      : { ...b, id: `punch-${1000 + i}`, title: `${b.title} ${i}`, status: ['Open', 'Done', 'Closed'][i % 3], trade: ['Carpentry', 'Electrical', 'Painting'][i % 3] }) }
  return out;
}
// the host on a store in memory, the demonstration written, then n more records of the kind
async function host(kind, n) {
  globalThis.onmessage ??= null; let views = [], notes = []; globalThis.postMessage = m => { if (m?.view) views.push(performance.now()); if (m?.notes?.length) notes.push(...m.notes) };
  const W = await import('../../host/worker.js'), E = await import('../../../engine/store-worker.js'), { seedRows, past } = await import('../../../workspace/demo.js');
  const sq = await sqlite(), db = new sq.oo1.DB(':memory:'); await W.prepare(async u => readFileSync(new URL(u), 'utf8'), db);
  const rows = seedRows(null); E.write(db, { put: rows.map(([k, id, r, pos]) => [k, id, JSON.stringify(r), pos]), seed: true, past: past(rows) });
  const demo = rows.map(([k, id, d]) => [k, id, d]), more = made(kind, n, demo);
  // booted as a tab boots it (so the apps' list is there for the home and TODAY), on this store: Node's fetch given file:
  const f0 = globalThis.fetch; globalThis.self ??= globalThis;
  globalThis.fetch = async (u, o) => String(u).startsWith('file:') ? new Response(readFileSync(new URL(String(u))), { headers: { 'content-type': String(u).endsWith('.wasm') ? 'application/wasm' : 'text/plain' } }) : f0(u, o);
  const pages = Object.fromEntries(readdirSync(new URL('../../apps/', import.meta.url)).filter(f => f.endsWith('.sp') && f !== 'made-up.sp').map(f => [f.slice(0, -3), new URL(`../../apps/${f}`, import.meta.url).href]));
  const w = console.warn; console.warn = () => {}; try { await globalThis.onmessage({ data: { boot: { app: 'rfi', pages } } }); await W.sent({ on: 'noop' }) } finally { console.warn = w }
  const [put] = await timedAsync(async () => E.write(db, { put: more.map((r, i) => [kind, r.id, JSON.stringify(r), 1000 + i]) }));
  // an event's response (to its first view) and its whole time (until nothing is queued)
  const time = async f => { views = []; notes = []; const t = performance.now(); let err = null; try { await f() } catch (e) { err = e.message.slice(0, 200) } const all = performance.now() - t;
    return { response: views.length ? views[0] - t : null, all, err, notes: [...new Set(notes)].join(' / ').slice(0, 300) } };
  return { W, db, more, put, time };
}
const app = k => readFileSync(new URL(`../../apps/${k}.sp`, import.meta.url), 'utf8');
export async function run(name, a) {
  const h0 = heap(), { W, more, put, time } = await host(a.kind, a.n), out = { put }, said = [];
  const step = async (label, f) => { out[label] = await time(f); said.push(label) };
  if (a.kind === 'rfis') {
    await step('open RFIs', () => W.opened('rfi', app('rfi'), '2027-04-19'));
    await step('change one', () => W.sent({ on: 'set', id: (more[7] ?? { id: 'rfi-002' }).id, part: 'title', text: 'Stair 2 nosing' }));
    await step('filter: a search', () => W.sent({ on: 'find', text: 'stair' }));
    await step('filter: Late', () => W.sent({ on: 'status', is: 'Late' }));
    await step('open one', () => W.sent({ on: 'show', id: (more[9] ?? { id: 'rfi-004' }).id }));
  } else if (a.kind === 'punch') {
    await step('open punch', () => W.opened('punch', app('punch'), '2027-04-19'));
    await step('change one', () => W.sent({ on: 'set', id: more[7].id, part: 'status', is: 'Done' }));
    await step('filter: a trade', () => W.sent({ on: 'trade', is: 'Electrical' }));
  } else {
    await step('open PATH', () => W.opened('path', app('path'), '2027-04-19'));
    await step('PATH: an activity\'s days changed', () => W.sent({ on: 'days', id: more[3].id, text: '4' }));
    await step('PATH: pick one', () => W.sent({ on: 'pick', is: more[5].id }));
  }
  if (a.n === 0) { await step('open punch', () => W.opened('punch', app('punch'), '2027-04-19')); await step('open PATH', () => W.opened('path', app('path'), '2027-04-19'));
    await step('PATH: an activity\'s days changed', () => W.sent({ on: 'days', id: 'activity-lower', text: '2' })) }
  if (a.n <= 100000) { await step('open the project home', () => W.opened('home', app('home'), '2027-04-19')); if (a.kind !== 'rfis' || a.n <= 1000) await step('open TODAY', () => W.opened('today', app('today'), '2027-04-19')) }   // TODAY is quadratic in RFIs: 271 s at 1,000
  out.heap = heap() - h0;
  return out;
}
export const line = r => r.hang || r.crash ? (r.hang ? 'HANG ' : 'CRASH ') + r.error : `written in ${ms(r.put)}, heap +${MB(r.heap)}\n` + Object.entries(r).filter(([, v]) => v && typeof v === 'object').map(([k, v]) =>
  `      ${k}: response ${ms(v.response)}${v.response > BUDGET.response ? ' (over)' : ''}, all ${ms(v.all)}${v.err ? ' ERROR ' + v.err : ''}${v.notes ? ' NOTES ' + v.notes.slice(0, 160) : ''}`).join('\n');
