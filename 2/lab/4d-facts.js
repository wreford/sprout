// What the 4D page shows, worked out off the page (a module worker; in Node: node 2/lab/4d-facts.js prints it). From the
// lab's copy of the store (never the visitor's own): first Harbour Island's model, components, activities, work
// breakdown, design packages and commitments; then what holds work, by the library's own word (open-items, over the
// kinds holding-kinds names and the components, as PATH runs it); then PATH's own plan and runs: its words planned and
// more, read from path.sp and run as the lab's fork runs them (4-fork.js), slice by slice until PATH would call the
// forecast settled, so the P50 and P80 here are PATH's, run for run. Nothing here decides what holds work or the finish.
// Sooner, not different: the Sprout files are fetched while the store is written, and compiled once the records are out;
// PATH's page opens without its tests, as 2.0's host opens a page (worker.js code()); PATH's settled answer is kept in
// the lab's own storage (IndexedDB "taskiap-lab", never the visitor's store) for the same inputs only: the
// demonstration's version, the lab store's log head, today and the Sprout PATH runs on, letter for letter.
import { store, sprout, reader, text, TODAY, node } from './lab.js';

export const PROJECT = 'harbour-island';

// the names a chain of words uses (the host's own walk, 2/host/worker.js)
const words = (ts, out) => { for (const t of ts) { if (t.w !== undefined) out.add(t.w); if (t.chain) words(t.chain, out); if (t.bang) words([t.bang], out);
  if (t.parts) t.parts.forEach((p, k) => k % 2 && words(p, out)); if (t.c) { t.c.items.forEach(it => words(it.chain, out)); t.c.inputs.forEach(x => x.dflt && words(x.dflt, out)) } } return out };
// a page without its tests cell and the cells only the tests use (the what-if tests' states): opening PATH ran them, most of its time
function untested(d, used) {
  const names = new Map(d.items.map(it => [it, words(it.chain, new Set())])), out = new Set(['tests']);
  for (let more = true; more;) { more = false;
    for (const it of d.items) { if (!it.name || out.has(it.name) || used.includes(it.name)) continue;
      const by = d.items.filter(x => x !== it && names.get(x).has(it.name));
      if (by.length && by.every(x => out.has(x.name))) { out.add(it.name); more = true } } }
  d.items = d.items.filter(it => !out.has(it.name)); return d;
}
// the lab's own keeping, by key (nothing where there's no IndexedDB, as in Node)
const kept = (key, value) => new Promise(done => { try {
  const o = indexedDB.open('taskiap-lab', 1); o.onupgradeneeded = () => o.result.createObjectStore('kept'); o.onerror = () => done(null);
  o.onsuccess = () => { const db = o.result, t = db.transaction('kept', value ? 'readwrite' : 'readonly'), q = value ? t.objectStore('kept').put(value, key) : t.objectStore('kept').get(key);
    q.onsuccess = () => done(q.result ?? null); q.onerror = () => done(null); t.oncomplete = () => db.close() } } catch { done(null) } });
const digest = async s => typeof crypto === 'object' && crypto.subtle ? [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('') : '';

let kept4d = null;   // what a what-if needs again: the store, the library, the holding kinds and PATH's words, once made
export async function* facts(drawn = Promise.resolve(), { lean = false } = {}) {   // lean: up to what a what-if needs (no plan, no runs); drawn: settles once the page has the island on screen (PATH's runs wait for it, so the first frame has the machine)
  let out; const sent = new Promise(r => out = r), sp = sprout(sent), rd = reader(); sp.catch(() => {}); rd.catch(() => {});
  const { db } = await store();
  const rows = (kind, where = "json_extract(data, '$.project') = ?", arg = PROJECT) => db.selectObjects(`select data from records where kind = ? and ${where} order by pos`, [kind, arg]).map(r => JSON.parse(r.data));
  const elements = rows('model-elements', "json_extract(data, '$.model') = ?"), surfaces = rows('surfaces', "json_extract(data, '$.model') = ?");
  const kinds = ['components', 'activities', 'wbs', 'packages', 'commitments', 'projects', 'milestones'];
  yield { rows: { today: TODAY, elements, surfaces, ...Object.fromEntries(kinds.map(k => [k, k === 'projects' ? rows(k, 'id = ?') : rows(k)])) } };
  out();
  // what holds work: the library's open-items over the island's records
  const { C, up, texts } = await sp, { fromRecord, FIELDS } = await rd;
  try { await import('../sprout/wasm.js'); C.choose({ numbers: 'wasm' }) } catch { }   // as 2.0's worker runs the runs, where it can
  const holding = C.toJS(C.get(C.exec(C.load('kinds : holding-kinds .. ["components"]'), up).cell, 'kinds', up));
  const cells = (kind, without = []) => C.list(db.selectObjects("select data from records where kind = ? and json_extract(data, '$.project') = ? and id not in (select value from json_each(?)) order by pos", [kind, PROJECT, JSON.stringify(without)]).map(x => fromRecord(x.data, FIELDS[kind])));
  const opening = C.exec(C.load('items : [kinds acts | open-items [kinds, acts]]'), up).cell;
  const ks = C.fields(Object.fromEntries(holding.map(k => [k, cells(k)]))), acts = cells('activities');
  const items = C.call(C.get(opening, 'items', up), C.list([ks, acts]), up);
  const named = Object.fromEntries(holding.flatMap(k => rows(k).map(r => [r.id, { title: r.title ?? r.name ?? r.part ?? r.id, status: r.status ?? '' }])));
  const openOf = items => C.toJS(items).map(i => ({ ...i, ...named[i.id] }));
  yield { open: openOf(items) };
  // PATH's critical path with those items holding their work, then its forecast; or what PATH said for the same inputs before
  const [viewText, pathText, engine] = await Promise.all([text('2/host/view.sp'), text('2/apps/path.sp'), text('2/sprout/compile.js')]);
  const { DEMO_VERSION } = await import('../demo/demo.js'), head = db.selectValue('select coalesce(max(n), 0) || \':\' || count(*) from changes');
  const key = `4d ${DEMO_VERSION} ${head} ${TODAY} ${await digest([viewText, pathText, engine, ...Object.keys(texts).sort().map(f => texts[f])].join('\n'))}`;
  const was = await kept('4d');
  let said = null, start = null;   // PATH's words, made the first time they're needed (a kept answer needs them only for a what-if)
  const planner = () => { if (said) return said;
  const view = C.scope(C.exec(C.load(viewText, 'view'), up).cell, up);
  const quiet = C.scope(C.exec(C.load('literal-cell : literal-cell .. [later : cell, save : cell]\nliteral-text : literal-text .. [save : [r | r]]'), view).cell, view);
  const path = C.exec(untested(C.load(pathText, 'path.sp'), ['start', 'planned', 'more']), quiet).cell;
  said = C.exec(C.load(`first : [s0 on-day in-view activities risk-list holding projects-list | planned (s0 .. [today := on-day, view := in-view, acts := activities, risks := risk-list, open := holding, projects := projects-list])]
again : [s | more s]
told : [s | p : s plan, [finish : p finish, rows : (p sch activities each [r | [id : r id, float : r float, critical : r critical]])]]
odds : [s | p : s plan, [settled : p settled, p50 : (p said p50), p80 : (p said p80), runs : (p said runs)]]`), C.scope(path, quiet)).cell;
  start = C.get(path, "start", up); return said };
  // PATH's plan with these items holding their work, then its runs, slice by slice until settled
  async function* runs(items) { const said = planner(), ask = (w, s) => C.toJS(C.call(C.get(said, w, up), s, up));
    let s = C.call(C.get(said, 'first', up), C.list([start, TODAY, C.fields({ project: PROJECT, projects: cells('projects'), portfolios: C.list([]) }), acts, cells('risks'), items, cells('projects')]), up);
    yield { plan: ask('told', s) };
    let t = ask('odds', s); yield { forecast: t };
    while (!t.settled) { s = C.call(C.get(said, 'again', up), s, up); t = ask('odds', s); yield { forecast: t } } }
  // a what-if: the same, as if these open items were closed today (nothing written: the lab's copy is only read)
  kept4d = async function* (without) { const ks = C.fields(Object.fromEntries(holding.map(k => [k, cells(k, without)]))), items = C.call(C.get(opening, 'items', up), C.list([ks, acts]), up);
    yield { open: openOf(items) }; yield* runs(items) };
  if (lean) return;
  if (was?.key === key) { yield { plan: was.plan }; yield { forecast: was.forecast }; return }
  await drawn;   // PATH's own work waits for the island's first frame
  let plan, forecast; for await (const part of runs(items)) { plan = part.plan ?? plan; forecast = part.forecast ?? forecast; yield part }
  await kept('4d', { key, plan, forecast });
}
// what PATH says if these open items were closed today: the open items, the plan and the runs again (after facts)
let readying = null;
export const ready = () => readying ??= (async () => { if (!kept4d) for await (const _ of facts(Promise.resolve(), { lean: true })); })();   // the store, the library and PATH's words, once
export async function* whatIf(without) { await ready(); yield* kept4d(without) }

// as a worker: each part posted as it's ready, with a breath between so the page can say it's hidden (the runs wait
// until it's shown again); a failure posted too, so the page can say so; then it ends, its memory given back
if (!node && typeof WorkerGlobalScope === 'function' && self instanceof WorkerGlobalScope) {
  const lean = /[?&]whatif\b/.test(self.location.search);   // started for a what-if (the page has the facts kept at publish): nothing until asked
  let hidden = false, shown = null, island; const drawn = new Promise(r => { island = r; setTimeout(r, 8000) });   // the island drawn (or eight seconds, whatever happens)
  let asked = 0;   // the latest what-if asked for: an older one still running stops at its next slice
  const breathe = async () => { await new Promise(r => setTimeout(r)); while (hidden) await new Promise(r => shown = r) };
  self.onmessage = e => { if (e.data?.drawn) return island();
    if (e.data?.warm) { ready().catch(() => {}); return }   // a held piece picked: get ready before the tap
    if (e.data?.whatif) { const n = ++asked; (async () => { try { for await (const part of whatIf(e.data.whatif)) { if (n !== asked) return; postMessage({ ...part, whatif: n }); await breathe() } } catch (err) { postMessage({ failed: err.message, whatif: n }) } })(); return }
    hidden = !!e.data?.hidden; if (!hidden) shown?.() };
  if (!lean) (async () => { try { for await (const part of facts(drawn)) { postMessage(part); await breathe() } } catch (e) { postMessage({ failed: e.message }) }
    postMessage({ end: true }) })();   // kept open after: a what-if runs here again
}
if (node && process.argv[1] === new URL(import.meta.url).pathname) {
  for await (const part of facts()) { const [k, v] = Object.entries(part)[0]; console.log(k, k === 'rows' ? Object.entries(v).map(([n, x]) => `${n} ${Array.isArray(x) ? x.length : x}`).join(', ') : JSON.stringify(v).slice(0, 600)) }
}
