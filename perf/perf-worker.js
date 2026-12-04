// The performance tests' worker (perf/index.html): SQLite as the site ships it, timed two ways. The JSON path is
// today's (a record as JSON text); the direct path is the experiment in docs/PROPOSAL-ARCHITECTURE.md (values as fixed
// bytes in SQLite's own WebAssembly memory, bound in place with SQLITE_STATIC and read in place through a view over
// sqlite3_column_blob). Both go through SQLite's C functions; more rows go through its JS API, as the store does, and
// through a thin wrapper over the C functions. Then the store, as it was (opened per operation) and as it is, and a file on this site.
import { SQL_FUNCTIONS, GIS_SQL } from "../engine/geo.js";
import { scale } from "./fmc-scale.js";
import { sprout } from "./sprout-bench.js";
const N = 100000, RUNS = 3, MIN = 50, SLOT = 64;   // a record: 6 numbers (48 bytes), the text's length (4) and its bytes (≤ 12)
const rec = i => ({ x: i * 0.5, y: i * 1.25, z: i % 97, cost: i * 3.75, qty: i % 13 + 1, start: 1.79e12 + i * 6e4, name: "item-" + i });
const F = ["x", "y", "z", "cost", "qty", "start"], enc = new TextEncoder(), dec = new TextDecoder(), K = n => n.toLocaleString("en-CA");
const median = a => [...a].sort((p, q) => p - q)[a.length >> 1];
const time = (runs, fn) => { const t = []; for (let r = 0; r < runs; r++) { const s = performance.now(); fn(); t.push(performance.now() - s); } return median(t); };
// one span long enough to time with a coarse clock (Safari's steps in whole ms): k items, k doubling until it takes MIN ms (or reaches most, the records there are)
const span = (fn, most = Infinity) => { for (let k = 1; ; k = Math.min(k * 2, most)) { const s = performance.now(); fn(k); const ms = performance.now() - s; if (ms >= MIN || k >= most) return [ms, k]; } };
const aspan = async fn => { for (let k = 1; ; k *= 2) { const s = performance.now(); await fn(k); const ms = performance.now() - s; if (ms >= MIN) return [ms, k]; } };
const each = op => async k => { for (let i = 0; i < k; i++) await op(i); };
let S, X, H = null;
// views over SQLite's memory, made again whenever it has grown (growing replaces the buffer and empties old views)
const heap = () => H && H.u8.buffer === S.wasm.memory.buffer ? H : (H = { u8: new Uint8Array(S.wasm.memory.buffer), f64: new Float64Array(S.wasm.memory.buffer), dv: new DataView(S.wasm.memory.buffer) });
const step = (p, want) => { const rc = X.sqlite3_step(p); if (rc !== want) throw new Error("SQLite said " + rc); };
const fresh = db => db.exec("drop table if exists t; create table t(id integer primary key, v)");
const insert = (db, n, one, bind) => { const st = db.prepare("insert into t(v) values(?)"), p = st.pointer;
  try { if (!one) db.exec("begin"); for (let i = 0; i < n; i++) { bind(p, i); step(p, 101); X.sqlite3_reset(p); } if (!one) db.exec("commit"); } finally { st.finalize(); } };
const select = (db, fn) => { const st = db.prepare("select v from t order by id"), p = st.pointer; let i = 0; try { while (X.sqlite3_step(p) === 100) fn(p, i++); } finally { st.finalize(); } return i; };
// the JSON path: each record stringified, its UTF-8 put in one scratch buffer and bound as text; read back, decoded and parsed
const jsonWrite = (db, objs, n, one) => { const scratch = X.sqlite3_malloc(256);
  try { insert(db, n, one, (p, i) => { const w = enc.encodeInto(JSON.stringify(objs[i]), heap().u8.subarray(scratch, scratch + 256)).written; X.sqlite3_bind_text(p, 1, scratch, w, 0); }); } finally { X.sqlite3_free(scratch); } };
const jsonRead = db => { let sum = 0; select(db, p => { const a = X.sqlite3_column_text(p, 0), o = JSON.parse(dec.decode(heap().u8.subarray(a, a + X.sqlite3_column_bytes(p, 0)))); sum += o.x + o.y + o.z + o.cost + o.qty + o.start + o.name.length; }); return sum; };
// the direct path: each record written into an arena from sqlite3_malloc and bound where it lies (SQLITE_STATIC: 0)
const directWrite = (db, objs, n, one) => { const base = X.sqlite3_malloc(n * SLOT), len = new Uint32Array(n), h = heap();
  if (!base) throw new Error("SQLite's memory is full");
  for (let i = 0; i < n; i++) { const o = objs[i], at = base + i * SLOT, f = at >> 3; h.f64[f] = o.x; h.f64[f + 1] = o.y; h.f64[f + 2] = o.z; h.f64[f + 3] = o.cost; h.f64[f + 4] = o.qty; h.f64[f + 5] = o.start;
    const w = enc.encodeInto(o.name, h.u8.subarray(at + 52, at + SLOT)).written; h.dv.setUint32(at + 48, w, true); len[i] = 52 + w; }
  try { insert(db, n, one, (p, i) => X.sqlite3_bind_blob(p, 1, base + i * SLOT, len[i], 0)); } finally { X.sqlite3_free(base); } };
const fields = (h, a) => { const o = {}; F.forEach((k, j) => o[k] = h.dv.getFloat64(a + 8 * j, true)); o.name = dec.decode(h.u8.subarray(a + 52, a + 52 + h.dv.getUint32(a + 48, true))); return o; };
const directRead = db => { let sum = 0; select(db, p => { const a = X.sqlite3_column_blob(p, 0), h = heap();
  for (let j = 0; j < 6; j++) sum += h.dv.getFloat64(a + 8 * j, true); sum += dec.decode(h.u8.subarray(a + 52, a + 52 + h.dv.getUint32(a + 48, true))).length; }); return sum; };
// a thin wrapper over SQLite's C functions: statements prepared once and kept by their SQL; numbers bound as they are;
// text encoded straight into SQLite's memory through one reusable buffer and bound in place; rows read by column number
function thin(db) {
  const kept = new Map(), pp = X.sqlite3_malloc(8); let buf = 0, cap = 0;
  const room = n => { if (n > cap) { X.sqlite3_free(buf); cap = Math.max(n, cap * 2, 1024); buf = X.sqlite3_malloc(cap); } };
  const put = (s, at) => enc.encodeInto(s, heap().u8.subarray(at, at + s.length * 3)).written;
  const fail = () => { throw new Error(S.capi.sqlite3_errmsg(db.pointer)); };
  const prep = sql => { let p = kept.get(sql); if (p) return p; room(sql.length * 3);
    if (X.sqlite3_prepare_v2(db.pointer, buf, put(sql, buf), pp, 0)) fail(); kept.set(sql, p = S.wasm.peekPtr(pp)); return p; };
  const bind = (sql, args) => { const p = prep(sql); X.sqlite3_reset(p); room(args.reduce((t, a) => t + (typeof a === "string" ? a.length * 3 : 0), 0)); let at = buf;
    args.forEach((a, i) => { if (typeof a === "number") X.sqlite3_bind_double(p, i + 1, a); else if (a == null) X.sqlite3_bind_null(p, i + 1);
      else { const w = put(a, at); X.sqlite3_bind_text(p, i + 1, at, w, 0); at += w; } }); return p; };
  const cell = (p, c) => { const t = X.sqlite3_column_type(p, c); if (t === 5) return null; if (t < 3) return X.sqlite3_column_double(p, c);
    const a = t === 3 ? X.sqlite3_column_text(p, c) : X.sqlite3_column_blob(p, c), u = heap().u8.subarray(a, a + X.sqlite3_column_bytes(p, c)); return t === 3 ? dec.decode(u) : u.slice(); };
  return {
    run: (sql, args = []) => { const p = bind(sql, args), rc = X.sqlite3_step(p); X.sqlite3_reset(p); if (rc !== 100 && rc !== 101) fail(); },
    rows: (sql, args = []) => { const p = bind(sql, args), n = X.sqlite3_column_count(p), out = []; let rc;
      while ((rc = X.sqlite3_step(p)) === 100) { const r = new Array(n); for (let c = 0; c < n; c++) r[c] = cell(p, c); out.push(r); }
      X.sqlite3_reset(p); if (rc !== 101) fail(); return out; },
    close: () => { for (const p of kept.values()) X.sqlite3_finalize(p); X.sqlite3_free(buf); X.sqlite3_free(pp); },
  };
}
const thinWrite = (T, objs) => { T.run("begin"); for (const o of objs) T.run("insert into t(v) values(?)", [JSON.stringify(o)]); T.run("commit"); };
// the rows: [what, ms, items, note, kind]; kind: time (a number), check (passed or not) or cap (what the browser has)
const checked = (what, ok, note) => [what, 0, 1, `${ok ? "passed" : "FAILED"}: ${note}`, "check", !!ok];
function suite(db, runs, where, objs, n) {
  const out = [], t = (what, k, fn, note = "") => out.push([what + where, time(runs, fn), k, note, "time"]), w = (write, k, one) => () => { fresh(db); write(db, objs, k, one); };
  t(`JSON write, ${K(n)} in one transaction`, n, w(jsonWrite, n, false), "stringify, UTF-8, bind text");
  t("JSON read", n, () => jsonRead(db), "decode, parse");
  t(`Direct write, ${K(n)} in one transaction`, n, w(directWrite, n, false), "fields into SQLite's memory, bound in place");
  t("Direct read", n, () => directRead(db), "fields read in place (text decoded)");
  if (where) return out;
  for (const [name, write] of [["JSON", jsonWrite], ["Direct", directWrite]]) { const [ms, k] = span(k => { fresh(db); write(db, objs, k, true); }, objs.length);
    out.push([`${name} write, a transaction each`, ms, k, `${K(k)} in one span`, "time"]); }
  t(`JS API: JSON write, ${K(n)}`, n, () => { fresh(db); const st = db.prepare("insert into t(v) values(?)"); db.exec("begin"); for (const o of objs) { st.bind(1, JSON.stringify(o)); st.step(); st.reset(); } db.exec("commit"); st.finalize(); }, "SQLite's own JS API, a prepared statement");
  t("JS API: JSON read", n, () => { let s = 0; db.exec({ sql: "select v from t order by id", rowMode: 0, callback: v => { s += JSON.parse(v).x; } }); }, "exec with a callback (as the store)");
  const T = thin(db);
  try { t(`Thin wrapper: JSON write, ${K(n)}`, n, () => { fresh(db); thinWrite(T, objs); }, "C functions, statements kept, text encoded in place");
    t("Thin wrapper: JSON read", n, () => { let s = 0; for (const [v] of T.rows("select v from t order by id")) s += JSON.parse(v).x; }, "rows into arrays, then parse");
    // correctness: every record read back through the thin wrapper, and through the direct path, equals the one written
    fresh(db); thinWrite(T, objs); const back = T.rows("select v from t order by id").map(([v]) => JSON.parse(v)), bad = back.filter((o, i) => F.some(k => o[k] !== objs[i][k]) || o.name !== objs[i].name).length;
    out.push(checked("Thin wrapper reads back what it wrote", !bad && back.length === n, `${K(back.length)} records, ${bad} differ`)); } finally { T.close(); }
  fresh(db); directWrite(db, objs, n, false); let bad = 0;
  const seen = select(db, (p, i) => { const o = fields(heap(), X.sqlite3_column_blob(p, 0)); if (F.some(k => o[k] !== objs[i][k]) || o.name !== objs[i].name) bad++; });
  out.push(checked("Direct path reads back what it wrote", !bad && seen === n, `${K(seen)} records, ${bad} differ`)); fresh(db);
  // growth: a view made before SQLite's memory grows is emptied; the view made again reads the same bytes
  const a = X.sqlite3_malloc(8), before = S.wasm.memory.buffer.byteLength, old = heap(); old.f64[a >> 3] = 42; const big = X.sqlite3_malloc(before);
  const grew = S.wasm.memory.buffer.byteLength > before, ok = big && grew && old.u8.byteLength === 0 && heap().f64[a >> 3] === 42; X.sqlite3_free(big); X.sqlite3_free(a);
  out.push(checked("Views made again after memory grows", ok, `${(before / 2 ** 20).toFixed(0)} MB → ${(S.wasm.memory.buffer.byteLength / 2 ** 20).toFixed(0)} MB, old view ${old.u8.byteLength ? "still there" : "emptied"}`));
  return out;
}
// the store (engine/store-worker.js) until 04DEC2026: per operation it took a lock, woke the file pool, opened the
// database, ran its schema and its SQL functions, did the work in a transaction, closed and put the pool back to sleep.
// Now the first operation does all that and the database stays open, its writes' statements prepared once. (Copied:
// its schema; its write without the search index's upkeep.)
const SCHEMA = `create table if not exists records(kind text not null, id text not null, pos integer not null, data text not null, primary key(kind, id)) without rowid;
create table if not exists changes(n integer primary key, at integer not null, kind text not null, id text not null, data text);
create virtual table if not exists search using fts5(kind unindexed, id, project unindexed, title, body, tokenize = 'porter unicode61 remove_diacritics 2');`;
const withGis = db => { for (const [name, f] of Object.entries(SQL_FUNCTIONS)) db.createFunction({ name, xFunc: (cx, ...a) => f(...a), arity: -1, deterministic: true, innocuous: true }); db.exec(GIS_SQL); };
const W = ["insert or replace into records values(?,?,?,?)", "insert into changes(at,kind,id,data) values(?,?,?,?)"];
const smallWrite = (db, i, st) => db.transaction(() => { const d = JSON.stringify(rec(i)), id = "rec-" + (i % 50), a = [["perf", id, i, d], [Date.now(), "perf", id, d]];
  W.forEach((sql, j) => st ? st[j].bind(a[j]).stepReset() : db.exec({ sql, bind: a[j] })); });
async function store(pool) {
  const opened = fn => navigator.locks.request("taskiap.perf", async () => { await pool.unpauseVfs(); const db = new pool.OpfsSAHPoolDb("/store.db");
    try { db.exec(SCHEMA); withGis(db); fn(db); } finally { db.close(); pool.pauseVfs(); } });
  const perOp = i => opened(db => smallWrite(db, i));
  await perOp(0);   // once first, so the file and its tables exist before the timing
  const [ms, k] = await aspan(each(perOp)), out = [["The store until 04DEC2026, opened per operation (OPFS)", ms, k, `lock, wake, open, schema, functions, one small write, close, sleep; ${K(k)} in one span`, "time"]];
  const [ms1, k1] = await aspan(k => opened(db => { const st = W.map(sql => db.prepare(sql)); for (let i = 0; i < k; i++) smallWrite(db, i, st); }));
  out.push(["The store now, opened at the first write and kept open (OPFS)", ms1, k1, `the same open once, then each write a transaction with statements prepared once; ${K(k1)} in one span`, "time"]);
  await pool.unpauseVfs(); const db = new pool.OpfsSAHPoolDb("/store.db"); withGis(db);   // its triggers need the functions
  try { const [ms2, k2] = span(k => { for (let i = 0; i < k; i++) smallWrite(db, i); }); out.push(["The same write, database kept open (OPFS)", ms2, k2, `${K(k2)} in one span`, "time"]); } finally { db.close(); }
  return out;
}
// a read-only file on this site (perf/demo.sqlite, made by perf/make-demo.py): 4 KB range requests, the size of one
// page (what each page fetch would cost a VFS that queries the file in place, which isn't built), then the whole file
async function file() {
  const url = new URL("demo.sqlite", import.meta.url).href, out = []; let bad = "";
  const [ms, k] = await aspan(each(async i => { const at = (i % 250) * 4096, r = await fetch(url, { cache: "no-store", headers: { Range: `bytes=${at}-${at + 4095}` } }), n = (await r.arrayBuffer()).byteLength;
    if (r.status !== 206 || !(r.headers.get("Content-Range") || "").startsWith(`bytes ${at}-${at + 4095}/`) || n !== 4096) bad = `status ${r.status}, ${K(n)} bytes back`; }));
  out.push(["One 4 KB range request against demo.sqlite", ms, k, bad ? `the host ignored Range (${bad})` : `206, Content-Range right; ${K(k)} in one span`, "time"]);
  let db = null, size = 0;
  const t = []; for (let r = 0; r < RUNS; r++) { if (db) db.close(); const s = performance.now(), b = new Uint8Array(await (await fetch(url, { cache: "no-store" })).arrayBuffer()); size = b.length;
    db = new S.oo1.DB(); db.checkRc(S.capi.sqlite3_deserialize(db.pointer, "main", S.wasm.allocFromTypedArray(b), size, size, S.capi.SQLITE_DESERIALIZE_FREEONCLOSE | S.capi.SQLITE_DESERIALIZE_READONLY)); t.push(performance.now() - s); }
  out.push([`demo.sqlite fetched whole (${(size / 2 ** 20).toFixed(1)} MB) and opened in memory`, median(t), 1, "fetch, sqlite3_deserialize", "time"]);
  const T = thin(db);
  try { const [qm, qk] = span(k => { for (let i = 0; i < k; i++) T.rows("select cost from items where code = ?", ["item-" + String(i % 20000 + 1).padStart(5, "0")]); });
    out.push(["One indexed query on it", qm, qk, `by code; ${K(qk)} in one span`, "time"]);
    const [[rows, cost]] = T.rows("select count(*), (select cost from items where code = 'item-12345') from items");
    out.push(checked("demo.sqlite opened whole has every row", rows === 20000 && cost === 12345 * 3.75, `${K(rows)} rows of 20,000`)); } finally { T.close(); db.close(); }
  return out;
}
const SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
const within = (ms, p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(`no answer in ${ms} ms`)), ms))]);
const cap = (what, yes, note) => [what, 0, 0, `${yes ? "yes" : "no"}${note ? ": " + note : ""}`, "cap", !!yes];
async function caps() {
  const out = [];
  let c = null; try { c = new OffscreenCanvas(4, 4).getContext("2d"); } catch (e) {} out.push(cap("OffscreenCanvas 2D in a worker", c));
  try { const g = navigator.gpu && await within(3000, navigator.gpu.requestAdapter()); out.push(cap("WebGPU in a worker", g, !navigator.gpu ? "no navigator.gpu" : g ? (g.info && (g.info.vendor || g.info.architecture || g.info.description)) || "adapter found" : "no adapter")); }
  catch (e) { out.push(cap("WebGPU in a worker", false, e.message)); }
  out.push(cap("WebAssembly SIMD", WebAssembly.validate(SIMD)), cap("crossOriginIsolated", self.crossOriginIsolated), cap("SharedArrayBuffer", typeof SharedArrayBuffer === "function"));
  out.push(["Cores, memory", 0, 0, `${navigator.hardwareConcurrency || "not exposed"} cores, ${navigator.deviceMemory ? navigator.deviceMemory + " GB" : "memory not exposed"}`, "cap", true]);
  return out;
}
const send = rows => { for (const row of rows) postMessage({ row }); };
// a part that fails says so in its row, and the rest still runs
const part = async (what, fn) => { try { send(await fn()); } catch (e) { send([checked(what, false, e.message || String(e))]); } };
async function run() {
  S = await (await import("../engine/vendor/sqlite/sqlite3.js")).default({ print: () => {}, printErr: () => {} }); X = S.wasm.exports;
  send([["SQLite " + S.version.libVersion, 0, 0, `memory ${(S.wasm.memory.buffer.byteLength / 2 ** 20).toFixed(0)} MB at the start, timer step ${tick()} ms`, "cap", true]]);
  const list = Array.from({ length: N }, (_, i) => rec(i));
  send([[`Plain JS: ${K(N)} records built in memory`, time(RUNS, () => { const a = new Array(N); for (let i = 0; i < N; i++) a[i] = rec(i); }), N, "the baseline", "time"]]);
  const mem = new S.oo1.DB(":memory:");
  try { send(suite(mem, RUNS, "", list, N)); } finally { mem.close(); }
  // on the private file system (the opfs-sahpool VFS, in its own pool, removed after): a tenth of the records, and the store
  let pool = null;
  try { pool = await within(5000, S.installOpfsSAHPoolVfs({ name: "taskiap-perf", initialCapacity: 4, preserveOnInitFailure: true })); } catch (e) { send([cap("OPFS (opfs-sahpool VFS)", false, e.message || String(e))]); }
  if (pool) try { send([cap("OPFS (opfs-sahpool VFS)", true, "the rows marked OPFS ran on it")]); const db = new pool.OpfsSAHPoolDb("/perf.db");
    try { send(suite(db, RUNS, " (OPFS)", list, N / 10)); } finally { db.close(); } await part("Today's store", () => store(pool)); } finally { await pool.removeVfs(); }
  await part("demo.sqlite", file);
  await part("Capabilities", caps);
  postMessage({ done: true });
}
const tick = () => { let a = performance.now(), b; while ((b = performance.now()) === a); return +(b - a).toFixed(3); };
// messages: run (the rows, one at a time, then done), mc (the Monte Carlo at scale, perf/fmc-scale.js; small: a tenth),
// sprout (Sprout's benchmarks, perf/sprout-bench.js; small: a tenth of the sizes),
// ping, echo (a value sent back: cloned, or an ArrayBuffer transferred)
const answer = (port, { op, data, small }) => op === "run" ? run().catch(e => port.postMessage({ row: ["Worker", NaN, 0, "FAILED: " + (e.message || e), "check", false], done: true }))
  : op === "mc" ? part("Monte Carlo", () => scale(small, send)).then(() => port.postMessage({ done: true }))
  : op === "sprout" ? part("Sprout", () => sprout(small, send)).then(() => port.postMessage({ done: true }))
  : port.postMessage(op === "echo" ? data : 0, data instanceof ArrayBuffer ? [data] : []);
self.onmessage = e => answer(self, e.data);
self.onconnect = e => { const port = e.ports[0]; port.onmessage = m => answer(port, m.data); };   // as a SharedWorker
