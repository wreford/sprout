// The engine's store: what every app reads CORE's records from and writes them to. SQLite (store-worker.js) in a worker,
// in the browser's private file system, or in memory where it has none or a worker can't start (lasting is then false:
// each tab has its own copy, saved to IndexedDB). Tabs hear each other's writes on a BroadcastChannel.
//   await load()          every record, as { kind: [records] }, or null when nothing is kept yet
//   write(put, del)       put: [[kind, id, record, pos]], del: [[kind, id]]; in order; idle() resolves when all are kept;
//                         the log names the person CORE knows (trust.js); seed(put): the demonstration, written once
//   await list(kind)      one kind's records as kept, or null
//   query(sql, bind)      SQL over records(kind, id, data), changes(n, at, kind, id, data) and search (FTS5)
//   sql(sql, prelude)     the same, for people: read-only, after a prelude of temporary views; file() the database;
//                         attach(bytes) a .sqlite file to read beside it
//   search(q, options)    ranked records matching what a person typed, each { kind, id, title, snip }
//   clear()               forget everything kept (resetting the demo)
import { me } from "./trust.js";
const OLD = "taskiap.workspace.v1", CLEAR = "taskiap.store.clear";
const chan = typeof BroadcastChannel === "function" ? new BroadcastChannel("taskiap.store") : null;
let run = null, n = 0, last = Promise.resolve(); const waiting = new Map(), hears = new Set();
export let version = "", why = "", lasting = true;   // why: what kept SQLite from using the file system (on this screen only)
const opened = (async () => {
  try { const w = new Worker(new URL("./store-worker.js", import.meta.url), { type: "module" });
    run = (op, arg) => new Promise((ok, no) => { const id = ++n; waiting.set(id, { ok, no }); w.postMessage({ id, op, arg }); });
    w.onmessage = ({ data }) => { const p = waiting.get(data.id); if (!p) return; waiting.delete(data.id); data.error ? p.no(new Error(data.error)) : p.ok(data.r); };
    [version, why] = await new Promise((ok, no) => { setTimeout(() => no(new Error("SQLite didn't start within 20 seconds")), 20000); w.onerror = e => no(new Error(e.message || "the worker failed to load"));
      run("open", !!(navigator.storage && navigator.storage.getDirectory)).then(ok, no); });   // (the file system, where this page has one)
  } catch (e) { const E = await import(new URL("./store-worker.js", import.meta.url).href); await E.open(false); version = E.S.version.libVersion; why = `SQLite runs on this page: a worker couldn't start (${e.message || e})`; run = E.run; }
  lasting = !why;   // as the page is hidden or closed: in memory, kept; on OPFS, the database let go for other tabs
  for (const ev of ["pagehide", "visibilitychange"]) addEventListener(ev, () => document.visibilityState === "hidden" && run("save"));
})();
opened.catch(() => {});   // (no WebAssembly: CORE says so; the other apps read nothing)
export async function load() {
  await opened;
  if (localStorage.getItem(CLEAR)) { await clear(); localStorage.removeItem(CLEAR); }
  let rows = await run("all"), s = null; try { s = JSON.parse(localStorage.getItem(OLD)); } catch (e) {}
  if (!rows.length && s && s.v === 4 && s.db) { const lists = Object.keys(s.db).filter(k => Array.isArray(s.db[k]));   // kept the old way (localStorage): moved in once, as CORE's (meta: its list of kinds)
    await run("write", { put: [["meta", "kinds", JSON.stringify({ id: "kinds", list: lists }), 0], ...lists.flatMap(k => s.db[k].map((r, i) => [k, r.id, JSON.stringify(r), i]))] }); rows = await run("all"); }
  localStorage.removeItem(OLD); if (!rows.length) return null;
  const db = {}; for (const [k, d] of rows) (db[k] = db[k] || []).push(JSON.parse(d)); return db;
}
export function write(put = [], del = [], seed = false, past = []) {
  if (!put.length && !del.length) return last;
  last = last.then(() => opened).then(() => run("write", { put: put.map(([k, id, r, pos]) => [k, id, typeof r === "string" ? r : JSON.stringify(r), pos || 0]), del, who: me() || null, seed, past })).then(() => chan && chan.postMessage({ changed: [...new Set([...put, ...del].map(x => x[0]))] }), e => console.warn("the store didn't keep a change:", e.message));
  return last;
}
export const idle = () => last;
// the demonstration (workspace/demo.js), written in one transaction and heard as one event, when nothing is kept yet, with its past
export const seed = (put, past) => write(put, [], true, past);
// one kind's records as kept once the writes now pending are done (what a check reads back)
export async function kept(k) { await new Promise(r => setTimeout(r)); await last; return list(k); }
// one kind's records as kept (null when none are), without loading the rest
export async function list(k) { await opened; const r = await run("query", { sql: "select data from records where kind=? order by pos", bind: [k] }); return r.length ? r.map(x => JSON.parse(x.data)) : null; }
// people's SQL, read-only, after a prelude of temporary views, or a dry run of a write to one list (see store-worker.js);
// a .sqlite file's bytes to attach read-only as file (null closes it); the database file, to save
export async function sql(sql, prelude = "", pbind, dry) { await opened; return run("sql", { sql, prelude, pbind, dry }); }
export async function attach(bytes) { await opened; return run("attach", { bytes }); }
export async function file() { await opened; await last; return run("file"); }
export async function query(sql, bind) { await opened; return run("query", { sql, bind }); }
// what a person typed, as an FTS5 query: each word a prefix (cran finds cranes), "quoted phrases" kept, OR and NOT as
// typed; plain, every word is a term (what a query FTS5 refuses, like NOT on its own, falls back to)
const fts = (q, plain) => (String(q).match(/"[^"]*"?|[^\s"]+/g) || []).map(w => [w, w.replace(/"/g, "").trim()]).filter(([w, t]) => t)
  .map(([w, t]) => !plain && /^(OR|NOT)$/.test(w) ? w : `"${t}"` + (!plain && w[0] === '"' ? "" : "*")).join(" ");
// options: project (an id or a list: records with no project count too), kinds (a list), limit
export async function search(q, { project, kinds, limit = 40 } = {}) { await opened; await last; if (!fts(q, true)) return [];
  const arg = { kinds: kinds ? JSON.stringify(kinds) : null, project: project ? JSON.stringify([].concat(project)) : null, limit };
  return run("search", { ...arg, q: fts(q) }).catch(() => run("search", { ...arg, q: fts(q, true) })).catch(() => []); }
export async function clear() { await opened; localStorage.removeItem(OLD); await run("clear"); }
// forget everything at the next load, without waiting (a page about to reload, a test between steps)
export const clearSoon = () => { try { localStorage.setItem(CLEAR, "1"); localStorage.removeItem(OLD); } catch (e) {} };
// another tab wrote: fn(kinds)
export const heard = fn => { hears.add(fn); if (chan && !chan.onmessage) chan.onmessage = ({ data }) => { for (const f of hears) f(data.changed || []); }; };
