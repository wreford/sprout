// A second SQLite for the performance tests (perf/index.html): wa-sqlite, Roy Hashimoto's independent WebAssembly
// build (MIT; perf/vendor/wa-sqlite/LICENSE), its synchronous build and its OPFSCoopSyncVFS, vendored from
// github.com/rhashimoto/wa-sqlite at 205eed5 (v1.2.0 and later; its .mjs renamed .js, imports flattened). It runs the
// core rows perf-worker.js runs on the official build, the same way (SQLite's C functions, JSON bound as text), so the
// two sit side by side. Started with ?load=official or ?load=wa, the worker answers its first message only once that
// SQLite is ready; with neither, at once: the page times worker start-up with it. Also a SharedWorker (onconnect).
const load = new URL(location.href).searchParams.get("load");
const N = 100000, RUNS = 3, MIN = 50, VFS_NAME = "taskiap-wa", FILE = "/perf-wa.db";
const rec = i => ({ x: i * 0.5, y: i * 1.25, z: i % 97, cost: i * 3.75, qty: i % 13 + 1, start: 1.79e12 + i * 6e4, name: "item-" + i });
const F = ["x", "y", "z", "cost", "qty", "start", "name"], enc = new TextEncoder(), dec = new TextDecoder(), K = n => n.toLocaleString("en-CA");
const median = a => [...a].sort((p, q) => p - q)[a.length >> 1];
const time = fn => { const t = []; for (let r = 0; r < RUNS; r++) { const s = performance.now(); fn(); t.push(performance.now() - s); } return median(t); };
const span = (fn, most) => { for (let k = 1; ; k = Math.min(k * 2, most)) { const s = performance.now(); fn(k); const ms = performance.now() - s; if (ms >= MIN || k >= most) return [ms, k]; } };
const checked = (what, ok, note) => [what, 0, 1, `${ok ? "passed" : "FAILED"}: ${note}`, "check", !!ok];
const cap = (what, yes, note) => [what, 0, 0, `${yes ? "yes" : "no"}: ${note}`, "cap", !!yes];
let M, Q;   // wa-sqlite's module (its C functions as M._sqlite3_…) and its JS API
async function wa() { const [{ default: factory }, api] = await Promise.all([import("./vendor/wa-sqlite/wa-sqlite.js"), import("./vendor/wa-sqlite/sqlite-api.js")]); M = await factory(); Q = api.Factory(M); }
const ready = load === "official" ? import("../engine/vendor/sqlite/sqlite3.js").then(m => m.default({ print: () => {}, printErr: () => {} })) : load === "ours" ? import("../engine/sqlite-taskiap.js").then(m => m.default()) : load === "wa" ? wa() : Promise.resolve();
// the C functions, thinly: text into SQLite's memory, a statement prepared, SQL run, a result code checked
const check = (db, rc, want) => { if (rc !== want) throw new Error(`wa-sqlite said ${rc}: ${M.UTF8ToString(M._sqlite3_errmsg(db))}`); };
const cstr = s => { const n = M.lengthBytesUTF8(s) + 1, a = M._sqlite3_malloc(n); M.stringToUTF8(s, a, n); return a; };
const exec = (db, sql) => { const a = cstr(sql); try { check(db, M._sqlite3_exec(db, a, 0, 0, 0), 0); } finally { M._sqlite3_free(a); } };
const prepare = (db, sql) => { const a = cstr(sql), pp = M._sqlite3_malloc(4); try { check(db, M._sqlite3_prepare_v2(db, a, -1, pp, 0), 0); return M.HEAP32[pp >> 2]; } finally { M._sqlite3_free(a); M._sqlite3_free(pp); } };
const fresh = db => exec(db, "drop table if exists t; create table t(id integer primary key, v)");
// as perf-worker.js: each record stringified, its UTF-8 put in one scratch buffer and bound as text; read back, decoded and parsed
function write(db, objs, n, one) { const st = prepare(db, "insert into t(v) values(?)"), scratch = M._sqlite3_malloc(256);
  try { if (!one) exec(db, "begin"); for (let i = 0; i < n; i++) { const w = enc.encodeInto(JSON.stringify(objs[i]), M.HEAPU8.subarray(scratch, scratch + 256)).written;
    M._sqlite3_bind_text(st, 1, scratch, w, 0); check(db, M._sqlite3_step(st), 101); M._sqlite3_reset(st); } if (!one) exec(db, "commit"); }
  finally { M._sqlite3_finalize(st); M._sqlite3_free(scratch); } }
function read(db, fn) { const st = prepare(db, "select v from t order by id"); let i = 0;
  try { while (M._sqlite3_step(st) === 100) { const a = M._sqlite3_column_text(st, 0); fn(JSON.parse(dec.decode(M.HEAPU8.subarray(a, a + M._sqlite3_column_bytes(st, 0)))), i++); } } finally { M._sqlite3_finalize(st); } return i; }
function suite(db, where, objs, n) {
  const out = [], t = (what, fn, note) => out.push([`wa-sqlite: ${what}${where}`, time(fn), n, note, "time"]);
  t(`JSON write, ${K(n)} in one transaction`, () => { fresh(db); write(db, objs, n, false); }, "stringify, UTF-8, bind text");
  t("JSON read", () => { let s = 0; read(db, o => { s += o.x + o.y + o.z + o.cost + o.qty + o.start + o.name.length; }); }, "decode, parse");
  if (!where) { const [ms, k] = span(k => { fresh(db); write(db, objs, k, true); }, objs.length); out.push(["wa-sqlite: JSON write, a transaction each", ms, k, `${K(k)} in one span`, "time"]); }
  fresh(db); write(db, objs, n, false); let bad = 0; const seen = read(db, (o, i) => { if (F.some(f => o[f] !== objs[i][f])) bad++; });
  out.push(checked(`wa-sqlite reads back what it wrote${where}`, !bad && seen === n, `${K(seen)} records, ${bad} differ`)); fresh(db);
  return out;
}
// today's store's two tables, one small write per transaction, the database kept open (prepared each time, as the
// official build's JS API does; without the store's search index and SQL functions)
const run = (db, sql, args) => { const st = prepare(db, sql);
  try { args.forEach((a, i) => { if (typeof a === "number") M._sqlite3_bind_double(st, i + 1, a); else { const p = cstr(a); M._sqlite3_bind_text(st, i + 1, p, -1, -1); M._sqlite3_free(p); } });
    check(db, M._sqlite3_step(st), 101); } finally { M._sqlite3_finalize(st); } };
const small = (db, i) => { const d = JSON.stringify(rec(i)), id = "rec-" + (i % 50); exec(db, "begin");
  run(db, "insert or replace into records values(?,?,?,?)", ["perf", id, i, d]); run(db, "insert into changes(at,kind,id,data) values(?,?,?,?)", [Date.now(), "perf", id, d]); exec(db, "commit"); };
const kb = n => K(Math.round(n / 1024)) + " KB";
const sizes = async url => { const b = await (await fetch(url)).arrayBuffer(), z = await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer(); return `${kb(b.byteLength)} (${kb(z.byteLength)} gzipped)`; };
async function bench(send) {
  await ready; const list = Array.from({ length: N }, (_, i) => rec(i));
  send([["wa-sqlite: SQLite " + Q.libversion(), 0, 0, `wasm ${await sizes("vendor/wa-sqlite/wa-sqlite.wasm")}; the official build's ${await sizes("../engine/vendor/sqlite/sqlite3.wasm")}`, "cap", true]]);
  const mem = await Q.open_v2(":memory:");
  try { send(suite(mem, "", list, N)); let fts = true; try { exec(mem, "create virtual table temp.f using fts5(a)"); } catch (e) { fts = false; }
    send([cap("wa-sqlite: full-text search (FTS5)", fts, fts ? "built in" : "not in its standard build (the store's search needs it)")]); } finally { await Q.close(mem); }
  // OPFS through OPFSCoopSyncVFS (synchronous, several connections, files as they are); its first statement takes the
  // file's lock (asynchronously, through wa-sqlite's retry), after which the C functions run synchronously
  let db = 0;
  try { const { OPFSCoopSyncVFS } = await import("./vendor/wa-sqlite/OPFSCoopSyncVFS.js"); Q.vfs_register(await OPFSCoopSyncVFS.create(VFS_NAME, M), false);
    db = await Q.open_v2(FILE, 6, VFS_NAME); await Q.exec(db, "create table if not exists t(id integer primary key, v)"); }
  catch (e) { send([cap("wa-sqlite on OPFS (OPFSCoopSyncVFS)", false, e.message || String(e))]); if (db) await Q.close(db).catch(() => {}); return; }
  try { send([cap("wa-sqlite on OPFS (OPFSCoopSyncVFS)", true, "the wa-sqlite rows marked OPFS ran on it")]); send(suite(db, " (OPFS)", list, N / 10));
    exec(db, "drop table if exists records; drop table if exists changes; create table records(kind text not null, id text not null, pos integer not null, data text not null, primary key(kind, id)) without rowid; create table changes(n integer primary key, at integer not null, kind text not null, id text not null, data text)");
    const [ms, k] = span(k => { for (let i = 0; i < k; i++) small(db, i); }, Infinity);
    send([["wa-sqlite: one small write, database kept open (OPFS)", ms, k, `the store's two tables, no search index; ${K(k)} in one span`, "time"]]);
    exec(db, "drop table records; drop table changes; drop table t; vacuum"); }
  catch (e) { send([checked("wa-sqlite on OPFS", false, e.message || String(e))]); } finally { await Q.close(db); }
}
// messages: ping (answered once ready), run (wa-sqlite's rows, one at a time, then done)
const answer = async (port, { op }) => { await ready;
  if (op !== "run") return port.postMessage(0);
  try { await bench(rows => { for (const row of rows) port.postMessage({ row }); }); } catch (e) { port.postMessage({ row: checked("wa-sqlite", false, e.message || String(e)) }); }
  port.postMessage({ done: true }); };
self.onmessage = e => answer(self, e.data);
self.onconnect = e => { const port = e.ports[0]; port.onmessage = m => answer(port, m.data); };
