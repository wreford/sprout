// The performance tests' worker (perf/index.html): SQLite as the site ships it, timed two ways. The JSON path is
// today's (a record as JSON text); the direct path is the experiment in docs/PROPOSAL-ARCHITECTURE.md (values as fixed
// bytes in SQLite's own WebAssembly memory, bound in place with SQLITE_STATIC and read in place through a view over
// sqlite3_column_blob). Both go through SQLite's C functions; one more row goes through its JS API, as the store does.
const N = 10000, EACH = 200, SLOT = 64;   // a record: 6 numbers (48 bytes), the text's length (4) and its bytes (≤ 12)
const rec = i => ({ x: i * 0.5, y: i * 1.25, z: i % 97, cost: i * 3.75, qty: i % 13 + 1, start: 1.79e12 + i * 6e4, name: "item-" + i });
const F = ["x", "y", "z", "cost", "qty", "start"], enc = new TextEncoder(), dec = new TextDecoder();
const median = a => [...a].sort((p, q) => p - q)[a.length >> 1];
const time = (runs, fn) => { const t = []; for (let r = 0; r < runs; r++) { const s = performance.now(); fn(); t.push(performance.now() - s); } return median(t); };
let S, X, H = null;
// views over SQLite's memory, made again whenever it has grown (growing replaces the buffer and empties old views)
const heap = () => H && H.u8.buffer === S.wasm.memory.buffer ? H : (H = { u8: new Uint8Array(S.wasm.memory.buffer), f64: new Float64Array(S.wasm.memory.buffer), dv: new DataView(S.wasm.memory.buffer) });
const step = (p, want) => { const rc = X.sqlite3_step(p); if (rc !== want) throw new Error("SQLite said " + rc); };
const fresh = db => db.exec("drop table if exists t; create table t(id integer primary key, v)");
const insert = (db, n, each, bind) => { const st = db.prepare("insert into t(v) values(?)"), p = st.pointer;
  try { if (!each) db.exec("begin"); for (let i = 0; i < n; i++) { bind(p, i); step(p, 101); X.sqlite3_reset(p); } if (!each) db.exec("commit"); } finally { st.finalize(); } };
const select = (db, fn) => { const st = db.prepare("select v from t order by id"), p = st.pointer; let i = 0; try { while (X.sqlite3_step(p) === 100) fn(p, i++); } finally { st.finalize(); } return i; };
// the JSON path: each record stringified, its UTF-8 put in one scratch buffer and bound as text; read back, decoded and parsed
const jsonWrite = (db, objs, n, each) => { const scratch = X.sqlite3_malloc(256);
  try { insert(db, n, each, (p, i) => { const w = enc.encodeInto(JSON.stringify(objs[i]), heap().u8.subarray(scratch, scratch + 256)).written; X.sqlite3_bind_text(p, 1, scratch, w, 0); }); } finally { X.sqlite3_free(scratch); } };
const jsonRead = db => { let sum = 0; select(db, p => { const a = X.sqlite3_column_text(p, 0), o = JSON.parse(dec.decode(heap().u8.subarray(a, a + X.sqlite3_column_bytes(p, 0)))); sum += o.x + o.y + o.z + o.cost + o.qty + o.start + o.name.length; }); return sum; };
// the direct path: each record written into an arena from sqlite3_malloc and bound where it lies (SQLITE_STATIC: 0)
const directWrite = (db, objs, n, each) => { const base = X.sqlite3_malloc(n * SLOT), len = new Uint32Array(n), h = heap();
  for (let i = 0; i < n; i++) { const o = objs[i], at = base + i * SLOT, f = at >> 3; h.f64[f] = o.x; h.f64[f + 1] = o.y; h.f64[f + 2] = o.z; h.f64[f + 3] = o.cost; h.f64[f + 4] = o.qty; h.f64[f + 5] = o.start;
    const w = enc.encodeInto(o.name, h.u8.subarray(at + 52, at + SLOT)).written; h.dv.setUint32(at + 48, w, true); len[i] = 52 + w; }
  try { insert(db, n, each, (p, i) => X.sqlite3_bind_blob(p, 1, base + i * SLOT, len[i], 0)); } finally { X.sqlite3_free(base); } };
const fields = (h, a) => { const o = {}; F.forEach((k, j) => o[k] = h.dv.getFloat64(a + 8 * j, true)); o.name = dec.decode(h.u8.subarray(a + 52, a + 52 + h.dv.getUint32(a + 48, true))); return o; };
const directRead = db => { let sum = 0; select(db, p => { const a = X.sqlite3_column_blob(p, 0), h = heap();
  for (let j = 0; j < 6; j++) sum += h.dv.getFloat64(a + 8 * j, true); sum += dec.decode(h.u8.subarray(a + 52, a + 52 + h.dv.getUint32(a + 48, true))).length; }); return sum; };
// the rows: [what, ms, items, note, kind]; kind: time (a number), check (passed or not) or cap (what the browser has)
function suite(db, runs, where, objs) {
  const out = [], t = (what, n, fn, note = "") => out.push([what + where, time(runs, fn), n, note, "time"]);
  const w = (write, n, each) => () => { fresh(db); write(db, objs, n, each); };
  t(`JSON write, ${N.toLocaleString("en-CA")} in one transaction`, N, w(jsonWrite, N, false), "stringify, UTF-8, bind text");
  t("JSON read", N, () => jsonRead(db), "decode, parse");
  t(`Direct write, ${N.toLocaleString("en-CA")} in one transaction`, N, w(directWrite, N, false), "fields into SQLite's memory, bound in place");
  t("Direct read", N, () => directRead(db), "fields read in place (text decoded)");
  if (where) return out;
  t(`JSON write, ${EACH} in a transaction each`, EACH, w(jsonWrite, EACH, true));
  t(`Direct write, ${EACH} in a transaction each`, EACH, w(directWrite, EACH, true));
  t("JSON through the JS API, write and read", N, () => { fresh(db); const st = db.prepare("insert into t(v) values(?)"); db.exec("begin"); for (const o of objs) { st.bind(1, JSON.stringify(o)); st.step(); st.reset(); } db.exec("commit"); st.finalize();
    let s = 0; db.exec({ sql: "select v from t order by id", rowMode: 0, callback: v => { s += JSON.parse(v).x; } }); }, "prepared statement, exec with a callback (as the store)");
  // correctness: every direct record read back equals the record written
  fresh(db); directWrite(db, objs, N, false); let bad = 0;
  const seen = select(db, (p, i) => { const o = fields(heap(), X.sqlite3_column_blob(p, 0)); if (F.some(k => o[k] !== objs[i][k]) || o.name !== objs[i].name) bad++; });
  out.push(["Direct path reads back what it wrote", 0, seen, bad || seen !== N ? `FAILED: ${bad} of ${seen} differ` : `passed: ${seen.toLocaleString("en-CA")} records, every field equal`, "check", !bad && seen === N]);
  // growth: a view made before SQLite's memory grows is emptied; the view made again reads the same bytes
  const a = X.sqlite3_malloc(8), before = S.wasm.memory.buffer.byteLength, old = heap(); old.f64[a >> 3] = 42; const big = X.sqlite3_malloc(48 << 20);
  const grew = S.wasm.memory.buffer.byteLength > before, ok = (!grew || old.u8.byteLength === 0) && heap().f64[a >> 3] === 42; X.sqlite3_free(big); X.sqlite3_free(a);
  out.push(["Views made again after memory grows", 0, 1, `${ok ? "passed" : "FAILED"}: ${(before / 2 ** 20).toFixed(0)} MB → ${(S.wasm.memory.buffer.byteLength / 2 ** 20).toFixed(0)} MB${grew ? ", old view emptied" : " (did not grow)"}`, "check", ok]);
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
async function run() {
  S = await (await import("../engine/vendor/sqlite/sqlite3.js")).default({ print: () => {}, printErr: () => {} }); X = S.wasm.exports;
  postMessage({ row: ["SQLite " + S.version.libVersion, 0, 0, `memory ${(S.wasm.memory.buffer.byteLength / 2 ** 20).toFixed(0)} MB, timer step ${tick()} ms`, "cap", true] });
  const objs = time(5, () => { const a = new Array(N); for (let i = 0; i < N; i++) a[i] = rec(i); return a; }), list = Array.from({ length: N }, (_, i) => rec(i));
  postMessage({ row: [`Plain JS: ${N.toLocaleString("en-CA")} records built in memory`, objs, N, "the baseline", "time"] });
  const mem = new S.oo1.DB(":memory:");
  try { for (const r of suite(mem, 5, "", list)) postMessage({ row: r }); } finally { mem.close(); }
  // one run on the private file system (the opfs-sahpool VFS, in its own pool, removed after)
  try { const pool = await within(5000, S.installOpfsSAHPoolVfs({ name: "taskiap-perf", initialCapacity: 2, preserveOnInitFailure: true })), db = new pool.OpfsSAHPoolDb("/perf.db");
    postMessage({ row: cap("OPFS (opfs-sahpool VFS)", true, "available; the rows marked OPFS ran on it") });
    try { for (const r of suite(db, 3, " (OPFS)", list)) postMessage({ row: r }); } finally { db.close(); await pool.removeVfs(); } }
  catch (e) { postMessage({ row: cap("OPFS (opfs-sahpool VFS)", false, e.message || String(e)) }); }
  for (const r of await caps()) postMessage({ row: r });
  postMessage({ done: true });
}
const tick = () => { let a = performance.now(), b; while ((b = performance.now()) === a); return +(b - a).toFixed(3); };
// messages: run (the rows, one at a time, then done), ping, echo (a value sent back: cloned, or an ArrayBuffer transferred)
const answer = (port, { op, data }) => op === "run" ? run().catch(e => port.postMessage({ row: ["Worker", NaN, 0, "FAILED: " + (e.message || e), "check", false], done: true }))
  : port.postMessage(op === "echo" ? data : 0, data instanceof ArrayBuffer ? [data] : []);
self.onmessage = e => answer(self, e.data);
self.onconnect = e => { const port = e.ports[0]; port.onmessage = m => answer(port, m.data); };   // as a SharedWorker
