// The lab's shared pieces: the same in Node and in a browser. Each experiment (1-queries.js …) exports title, about
// and run(say), and runs from its page (a button) or from Node: node --expose-gc 2/lab/1-queries.js
// Made-up data only: the demonstration project, and RFIs made here from a fixed seed.
export const node = typeof process !== 'undefined' && !!process.versions?.node;
export const root = new URL('../../', import.meta.url);   // the site's root
const fs = node ? await import('node:fs') : null;
if (node) { const f0 = globalThis.fetch;   // Node's fetch has no file: (SQLite's start fetches its .wasm)
  globalThis.fetch = async (u, o) => String(u).startsWith('file:') ? new Response(fs.readFileSync(new URL(String(u))), { headers: { 'content-type': String(u).endsWith('.wasm') ? 'application/wasm' : 'text/plain' } }) : f0(u, o) }
export const text = async p => node ? fs.readFileSync(new URL(p, root), 'utf8') : (await fetch(new URL(p, root), { cache: 'no-cache' })).text();
export const bytes = async p => node ? fs.readFileSync(new URL(p, root)) : new Uint8Array(await (await fetch(new URL(p, root), { cache: 'no-cache' })).arrayBuffer());
export const K = n => Math.round(n).toLocaleString('en-CA'), ms = t => t < 10 ? t.toFixed(2) + ' ms' : t < 1000 ? t.toFixed(1) + ' ms' : (t / 1000).toFixed(2) + ' s';
// a date as it's shown: 2027-04-19 → 19APR2027
export const dmy = d => /^\d{4}-\d\d-\d\d$/.test(d) ? d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4) : d;
export const MB = b => (b / 1048576).toFixed(1) + ' MB';
// the median of k runs after one to warm up, and the last value
export async function median(f, k = 5) { await f(); const t = []; let v; for (let i = 0; i < k; i++) { const s = performance.now(); v = await f(); t.push(performance.now() - s) } t.sort((a, b) => a - b); return [t[k >> 1], v] }
export const once = async f => { const s = performance.now(), v = await f(); return [performance.now() - s, v] };
// the JavaScript heap in use, after collecting (Node with --expose-gc; Chromium started with --js-flags=--expose-gc and
// --enable-precise-memory-info); null where it can't be read (Safari)
export const heap = () => { globalThis.gc?.(); globalThis.gc?.(); return node ? process.memoryUsage().heapUsed : performance.memory && globalThis.gc ? performance.memory.usedJSHeapSize : null };
export const where = () => node ? `Node ${process.versions.node}, the cloud machine` : /iPhone|iPad/.test(navigator.userAgent) ? 'this iPhone' : navigator.userAgent.includes('Chrome') ? 'Chromium' : 'this browser';
// a seeded draw (the same as tools/wasm/test.mjs)
export function seeded(s) { return () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
// Sprout 2.0: the compiler and the three rings, read-only (their files fetched at once, not one after another); after:
// a promise a caller with something sooner to do (the 4D page's records) settles when the rings may be compiled
export async function sprout(after) {
  const [C, { library, files }] = await Promise.all([import('../sprout/compile.js'), import('../sprout/rings.js')]);
  const texts = Object.fromEntries(await Promise.all(files().map(async f => [f, await text('2/sprout/' + f)])));
  await after;
  return { C, up: library(C, f => texts[f]).up, texts };
}
// SQLite's official build, or ours (engine/sqlite-taskiap.js: the store's candidate, its C functions on every connection)
export async function sqlite(ours = false) {
  const warn = console.warn; console.warn = () => {};   // in Node, SQLite says at length that there's no OPFS
  try { return ours ? await (await import('../../engine/sqlite-taskiap.js')).default(node ? await bytes('engine/vendor/sqlite/sqlite3-taskiap.wasm') : undefined)
    : await (await import('../../engine/vendor/sqlite/sqlite3.js')).default({ print() {}, printErr() {} }) } finally { console.warn = warn }
}
// 1.0's store in memory, made by the engine's own store-worker.js (its schema, triggers, search index and writes), with
// the demonstration written in once. Never the visitor's own store: no OPFS, no IndexedDB copy is read or saved.
export async function store(ours = false) {
  const [E, { seedRows }, S] = await Promise.all([import('../host/store-worker.js'), import('../demo/demo.js'), sqlite(ours)]);
  const db = new S.oo1.DB(':memory:'); E.ready(db);
  E.write(db, { put: seedRows(null).map(([k, id, d, pos]) => [k, id, JSON.stringify(d), pos]), seed: true });
  return { S, db, E };
}
// 2.0's reading of a record (2/host/loop.js's fromRecord) and the fields CORE lists for each kind
export async function reader() {
  const [{ fromRecord }, { APPS }] = await Promise.all([import('../host/loop.js'), import('../demo/apps.js')]);
  const FIELDS = Object.fromEntries(APPS.filter(a => a.data && a.fields).map(a => [a.data, ['id', ...a.fields.map(f => f.k)]]));
  return { fromRecord, FIELDS };
}
// made-up RFIs, shaped as 1.0's (workspace/data.js), sized like its eighteen: rfi-101 on, the demonstration's projects
export const PROJECTS = ['riverside-tower', 'northshore-1', 'lakeview-warehouse', 'sunfield-fourplex', 'pipe-rack-pr-12', 'riverside-tower-site-offices',
  'northshore-office-campus', 'lakeview-site-office', 'lakeview-expansion-site-office', 'sunfield-site-trailer', 'glenridge-site-offices'];
export const STATUSES = ['Draft', 'Open', 'Open', 'Open', 'Answered', 'Closed', 'Closed'], TODAY = '2027-04-19';
const W = 'grid level slab beam column footing ramp stair guard anchor rebar embed opening sleeve duct conduit pad crane line wall joint drain'.split(' ');
const DISC = ['Structural', 'Architectural', 'Electrical', 'Mechanical', 'Civil', 'Geotechnical'], WHO = ['Marc Tremblay', 'Priya Raman', 'Luc Gagnon', 'Sam Okoro', 'Nadia Petrov'];
export const day = d => new Date(Date.UTC(2027, 0, 1) + d * 864e5).toISOString().slice(0, 10);   // day 0 is 01JAN2027
export function rfis(n, from = 101, seed = 20261206) {
  const r = seeded(seed), pick = a => a[Math.floor(r() * a.length)], words = k => Array.from({ length: k }, () => pick(W)).join(' ');
  return Array.from({ length: n }, (_, i) => { const on = Math.floor(r() * 200), st = pick(STATUSES), o = {
    id: `rfi-${String(from + i).padStart(3, '0')}`, project: pick(PROJECTS), title: 'The ' + words(5), question: 'Can the ' + words(7) + ' at grid ' + (i % 30) + ' take the ' + words(4) + '?',
    answer: st === 'Answered' || st === 'Closed' ? 'Yes, at the ' + words(4) + '.' : '', discipline: pick(DISC), raised: pick(WHO), to: 'Rui Costa', on: day(on), due: r() < 0.05 ? '' : day(on + 4 + Math.floor(r() * 20)),
    status: st, court: st === 'Closed' ? '—' : st === 'Open' ? 'Designer' : 'Contractor', cost: pick(['Yes', 'No', 'TBD']), days: r() < 0.6 ? 0 : 1 + Math.floor(r() * 20), links: `requirement-${200 + (i % 90)}, component-${pick(W)}` };
    for (const k in o) if (o[k] === '') delete o[k];   // 1.0 leaves an empty field out
    return o });
}
// a page for an experiment: its title and paragraph, a Run button, and what it says as it goes
export function page(x) {
  const $ = s => document.querySelector(s), out = $('#out');
  document.title = x.title; $('h1').textContent = x.title; $('#about').textContent = x.about;
  $('#run').onclick = async () => { $('#run').disabled = true; out.textContent = ''; const t = performance.now();
    const say = (what, v = '') => { const li = document.createElement('li'); li.innerHTML = `<strong></strong> <span></span>`; li.firstChild.textContent = what; li.lastChild.textContent = v; out.append(li) };
    say('Measured on', where() + (heap() == null ? '; memory not readable here' : ''));
    try { await x.run(say) } catch (e) { say('Stopped', e.message); console.error(e) } say('Done in', ms(performance.now() - t)); $('#run').disabled = false };
}
// from Node: run it and print what it says
export async function cli(url, x) {
  if (!node || process.argv[1] !== new URL(url).pathname) return;
  console.log(`${x.title}\nMeasured on ${where()}`);
  await x.run((what, v = '') => console.log(`  ${what}${v === '' ? '' : ': ' + v}`)); process.exit(0);
}
