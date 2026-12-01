// The engine's store: what every app reads CORE's records from and writes them to. SQLite (store-worker.js) when the
// browser has a private file system; this browser's localStorage, as before, when it doesn't (an old browser, a
// private window that refuses it). Same calls either way. Tabs hear each other's writes on a BroadcastChannel.
//   await load()          every record, as { kind: [records] }, or null when nothing is kept yet
//   write(put, del)       put: [[kind, id, record, pos]], del: [[kind, id]]; in order; idle() resolves when all are kept
//   await list(kind)      one kind's records as kept, or null
//   query(sql, bind)      SQL over records(kind, id, data), changes(n, at, kind, id, data) and search (FTS5); SQLite only
//   sql(sql, prelude)     the same, for people: read-only, after a prelude of temporary views; file() the database;
//                         attach(bytes) a .sqlite file to read beside it
//   search(q, options)    ranked records matching what a person typed, each { kind, id, title, snip }; null without SQLite
//   clear()               forget everything kept (resetting the demo)
const OLD = "taskiap.workspace.v1", CLEAR = "taskiap.store.clear";
const ls = { get: k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const chan = typeof BroadcastChannel === "function" ? new BroadcastChannel("taskiap.store") : null;
let worker = null, n = 0, last = Promise.resolve(); const waiting = new Map(), hears = new Set();
export let kind = "localStorage", version = "", why = "";   // why: what kept SQLite from starting, when it didn't
const call = (op, arg) => new Promise((ok, no) => { const id = ++n; waiting.set(id, { ok, no }); worker.postMessage({ id, op, arg }); });
const opened = (async () => {
  const lacks = [typeof Worker !== "function" && "workers", !(navigator.storage && navigator.storage.getDirectory) && "a private file system (OPFS)", !navigator.locks && "Web Locks", typeof WebAssembly !== "object" && "WebAssembly (Lockdown Mode turns it off)"].filter(Boolean);
  if (lacks.length) { why = `this browser has no ${lacks.join(", no ")}`; return; }
  try { const w = new Worker(new URL("./store-worker.js", import.meta.url), { type: "module" });
    version = await new Promise((ok, no) => { const t = setTimeout(() => no(new Error("SQLite didn't start within 20 seconds")), 20000); w.onerror = e => { setTimeout(() => { clearTimeout(t); no(new Error(e.message || "the worker failed to load")); }, 500); };   // (a reason it sent first wins)
      w.onmessage = ({ data }) => { if (data.failed) { clearTimeout(t); no(new Error(data.failed)); return; } if (data.ready) { clearTimeout(t); ok(data.ready); return; } const p = waiting.get(data.id); if (!p) return; waiting.delete(data.id); data.error ? p.no(new Error(data.error)) : p.ok(data.r); }; });
    worker = w; kind = "SQLite";
  } catch (e) { worker = null; why = String((e && e.message) || e); }
})();
export async function load() {
  await opened;
  if (localStorage.getItem(CLEAR)) { await clear(); localStorage.removeItem(CLEAR); }
  if (!worker) { const s = ls.get(OLD); return s && s.v === 4 && s.db ? s.db : null; }
  const rows = await call("all"); if (!rows.length) { const s = ls.get(OLD); if (!(s && s.v === 4 && s.db)) return null;   // kept the old way: moved in once
    await call("write", { put: Object.entries(s.db).flatMap(([k, v]) => Array.isArray(v) ? v.map((r, i) => [k, r.id, JSON.stringify(r), i]) : []) }); localStorage.removeItem(OLD); return s.db; }
  const db = {}; for (const [k, d] of rows) (db[k] = db[k] || []).push(JSON.parse(d)); return db;
}
export function write(put = [], del = [], whole = null) {
  if (!put.length && !del.length) return last;
  if (!worker) { if (whole) ls.set(OLD, { v: 4, db: whole }); return last; }   // localStorage keeps the whole set, as it always did
  last = last.then(() => call("write", { put: put.map(([k, id, r, pos]) => [k, id, typeof r === "string" ? r : JSON.stringify(r), pos || 0]), del })).then(() => chan && chan.postMessage({ changed: [...new Set([...put, ...del].map(x => x[0]))] }), e => console.warn("the store didn't keep a change:", e.message));
  return last;
}
export const idle = () => last;
// one kind's records as kept once the writes now pending are done (what a check reads back)
export async function kept(k) { await new Promise(r => setTimeout(r)); await last; return list(k); }
// one kind's records as kept (null when none are), without loading the rest
export async function list(k) { await opened; if (!worker) { const s = ls.get(OLD); return (s && s.v === 4 && s.db && s.db[k]) || null; }
  const r = await call("query", { sql: "select data from records where kind=? order by pos", bind: [k] }); return r.length ? r.map(x => JSON.parse(x.data)) : null; }
// people's SQL, read-only, after a prelude of temporary views, or a dry run of a write to one list (see store-worker.js);
// a .sqlite file's bytes to attach read-only as file (null closes it); the database file, to save
export async function sql(sql, prelude = "", pbind, dry) { await opened; if (!worker) throw new Error(`SQL needs SQLite, and this browser is keeping records in localStorage (${why || "SQLite didn't start"})`); return call("sql", { sql, prelude, pbind, dry }); }
export async function attach(bytes) { await opened; if (!worker) throw new Error("SQL needs SQLite"); return call("attach", { bytes }); }
export async function file() { await opened; if (!worker) throw new Error("this browser is keeping records in localStorage"); await last; return call("file"); }
export async function query(sql, bind) { await opened; if (!worker) throw new Error("SQL needs SQLite, and this browser is keeping records in localStorage"); return call("query", { sql, bind }); }
// what a person typed, as an FTS5 query: each word a prefix (cran finds cranes), "quoted phrases" kept, OR and NOT as
// typed; plain, every word is a term (what a query FTS5 refuses, like NOT on its own, falls back to)
const fts = (q, plain) => (String(q).match(/"[^"]*"?|[^\s"]+/g) || []).map(w => [w, w.replace(/"/g, "").trim()]).filter(([w, t]) => t)
  .map(([w, t]) => !plain && /^(OR|NOT)$/.test(w) ? w : `"${t}"` + (!plain && w[0] === '"' ? "" : "*")).join(" ");
// options: project (an id or a list: records with no project count too), kinds (a list), limit
export async function search(q, { project, kinds, limit = 40 } = {}) { await opened; if (!worker) return null; await last; if (!fts(q, true)) return [];
  const arg = { kinds: kinds ? JSON.stringify(kinds) : null, project: project ? JSON.stringify([].concat(project)) : null, limit };
  return call("search", { ...arg, q: fts(q) }).catch(() => call("search", { ...arg, q: fts(q, true) })).catch(() => []); }
export async function clear() { await opened; localStorage.removeItem(OLD); if (worker) await call("clear"); }
// forget everything at the next load, without waiting (a page about to reload, a test between steps)
export const clearSoon = () => { try { localStorage.setItem(CLEAR, "1"); localStorage.removeItem(OLD); } catch (e) {} };
// another tab wrote: fn(kinds)
export const heard = fn => { hears.add(fn); if (chan && !chan.onmessage) chan.onmessage = ({ data }) => { for (const f of hears) f(data.changed || []); }; };
