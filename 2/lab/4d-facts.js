// What the 4D page shows, worked out off the page (a module worker; in Node: node 2/lab/4d-facts.js prints it). From the
// lab's copy of the store (never the visitor's own): first Harbour Island's model, components, activities, work
// breakdown, design packages and commitments; then what holds work, by the library's own word (open-items, over the
// kinds holding-kinds names and the components, as PATH runs it); then PATH's own plan and runs: its words planned and
// more, read from path.sp and run as the lab's fork runs them (4-fork.js), slice by slice until PATH would call the
// forecast settled, so the P50 and P80 here are PATH's, run for run. Nothing here decides what holds work or the finish.
import { store, sprout, reader, text, TODAY, node } from './lab.js';

export const PROJECT = 'harbour-island';

export async function* facts() {
  const { db } = await store();
  const rows = (kind, where = "json_extract(data, '$.project') = ?", arg = PROJECT) => db.selectObjects(`select data from records where kind = ? and ${where} order by pos`, [kind, arg]).map(r => JSON.parse(r.data));
  const elements = rows('model-elements', "json_extract(data, '$.model') = ?");
  const kinds = ['components', 'activities', 'wbs', 'packages', 'commitments', 'projects', 'milestones'];
  yield { rows: { today: TODAY, elements, ...Object.fromEntries(kinds.map(k => [k, k === 'projects' ? rows(k, 'id = ?') : rows(k)])) } };
  // what holds work: the library's open-items over the island's records
  const { C, up } = await sprout(), { fromRecord, FIELDS } = await reader();
  try { await import('../sprout/wasm.js'); C.choose({ numbers: 'wasm' }) } catch { }   // as 2.0's worker runs the runs, where it can
  const holding = C.toJS(C.get(C.exec(C.load('kinds : holding-kinds .. ["components"]'), up).cell, 'kinds', up));
  const cells = kind => C.list(db.selectObjects("select data from records where kind = ? and json_extract(data, '$.project') = ? order by pos", [kind, PROJECT]).map(x => fromRecord(x.data, FIELDS[kind])));
  const words = C.exec(C.load('items : [kinds acts | open-items [kinds, acts]]'), up).cell;
  const ks = C.fields(Object.fromEntries(holding.map(k => [k, cells(k)]))), acts = cells('activities');
  const items = C.call(C.get(words, 'items', up), C.list([ks, acts]), up);
  const named = Object.fromEntries(holding.flatMap(k => rows(k).map(r => [r.id, { title: r.title ?? r.name ?? r.part ?? r.id, status: r.status ?? '' }])));
  yield { open: C.toJS(items).map(i => ({ ...i, ...named[i.id] })) };
  // PATH's critical path with those items holding their work, then its forecast
  const view = C.scope(C.exec(C.load(await text('2/host/view.sp'), 'view'), up).cell, up);
  const quiet = C.scope(C.exec(C.load('literal-cell : literal-cell .. [later : cell, save : cell]\nliteral-text : literal-text .. [save : [r | r]]'), view).cell, view);
  const path = C.exec(C.load(await text('2/apps/path.sp'), 'path.sp'), quiet).cell;
  const said = C.exec(C.load(`first : [s0 on-day in-view activities risk-list holding projects-list | planned (s0 .. [today := on-day, view := in-view, acts := activities, risks := risk-list, open := holding, projects := projects-list])]
again : [s | more s]
told : [s | p : s plan, [finish : p finish, settled : p settled, p50 : (p said p50), p80 : (p said p80), runs : (p said runs), rows : (p sch activities each [r | [id : r id, float : r float, critical : r critical]])]]`), C.scope(path, quiet)).cell;
  const told = s => C.toJS(C.call(C.get(said, 'told', up), s, up));
  let s = C.call(C.get(said, 'first', up), C.list([C.get(path, 'start', up), TODAY, C.fields({ project: PROJECT, projects: cells('projects'), portfolios: C.list([]) }), acts, cells('risks'), items, cells('projects')]), up), t = told(s);
  yield { plan: { finish: t.finish, rows: t.rows } };
  const said1 = t => ({ forecast: { p50: t.p50, p80: t.p80, runs: t.runs, settled: t.settled } });
  yield said1(t);
  while (!t.settled) { s = C.call(C.get(said, 'again', up), s, up); t = told(s); yield said1(t) }
  db.close();
}

// as a worker: each part posted as it's ready; a failure posted too, so the page can say so
if (!node && typeof WorkerGlobalScope === 'function' && self instanceof WorkerGlobalScope) {
  (async () => { try { for await (const part of facts()) postMessage(part) } catch (e) { postMessage({ failed: e.message }) } })();
}
if (node && process.argv[1] === new URL(import.meta.url).pathname) {
  for await (const part of facts()) { const [k, v] = Object.entries(part)[0]; console.log(k, k === 'rows' ? Object.entries(v).map(([n, x]) => `${n} ${Array.isArray(x) ? x.length : x}`).join(', ') : JSON.stringify(v).slice(0, 600)) }
}
