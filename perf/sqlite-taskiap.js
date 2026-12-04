// Our own SQLite build (tools/wasm/sqlite.c, built to perf/vendor/sqlite-taskiap.wasm): in memory, with TaskIAP's
// SQL functions in C. A thin wrapper (open, exec, rows) and the workload both builds run on the perf page and in
// tools/wasm/test.mjs: 100,000 places near a site, made in SQL, then the geo functions over all of them.
export const ANCHOR = JSON.stringify({ latitude: 43.65, longitude: -79.38, turn: 12.5 });
export const SETUP = `create table pts(id integer primary key, lat, lon);
  insert into pts with recursive s(i) as (select 1 union all select i + 1 from s where i < 100000) select i, 43.65 + (i % 1000 - 500) * 1e-5, -79.38 + (i % 997 - 498) * 1e-5 from s`;
export const QUERIES = [
  ["Site metres, 100,000 places", "select sum(site_x(lat, lon, ?1)), sum(site_y(lat, lon, ?1)) from pts"],
  ["Metres between, 100,000 places", "select sum(metres_between(lat, lon, 43.65, -79.38)) from pts"],
  ["Every geo function, row by row", "select site_x(lat, lon, ?1) x, site_y(lat, lon, ?1) y, site_lat(lat - 43, lon + 79, ?1), site_lon(lat - 43, lon + 79, ?1), metres_between(lat, lon, 43.65, -79.38), box_metres(lat - 43.65, lon + 79.38, -0.001, 0.001, -0.002, 0.002) from pts"],
];
export async function ourSqlite(bytes) {
  const no = () => 52;   // the three WASI calls the C library links (and SQLite never makes here): "not supported"
  const X = (await WebAssembly.instantiate(bytes, { wasi_snapshot_preview1: { fd_close: no, fd_seek: no, fd_write: no } })).instance.exports;
  const enc = new TextEncoder(), dec = new TextDecoder(), u8 = () => new Uint8Array(X.memory.buffer), u32 = p => new Uint32Array(X.memory.buffer, p, 1)[0];
  const str = s => { const b = enc.encode(s + "\0"), p = X.malloc(b.length); u8().set(b, p); return p; };
  const pp = X.malloc(4), sql = str(":memory:"); X.sqlite3_initialize(); const rc = X.sqlite3_open(sql, pp), db = u32(pp); X.free(sql);
  const fail = () => { const m = X.sqlite3_errmsg(db); throw new Error(dec.decode(u8().subarray(m, u8().indexOf(0, m)))); };
  if (rc || X.taskiap_functions(db)) fail();
  const exec = s => { const p = str(s); try { if (X.sqlite3_exec(db, p, 0, 0, 0)) fail(); } finally { X.free(p); } };
  // a statement prepared once, then for each list of arguments (numbers, text, bytes; null left unbound, so in a list after the first it keeps the value before) its rows, each column a number or null
  function each(s, argLists = [[]]) { const p = str(s); if (X.sqlite3_prepare_v2(db, p, -1, pp, 0)) { X.free(p); fail(); } const st = u32(pp), out = []; X.free(p);
    try { for (const args of argLists) { X.sqlite3_reset(st); const held = [];
      args.forEach((a, i) => { if (a == null) return; if (typeof a === "number") X.sqlite3_bind_double(st, i + 1, a); else { const b = typeof a === "string" ? enc.encode(a) : a, q = X.malloc(b.length || 1); u8().set(b, q); held.push(q);
        (typeof a === "string" ? X.sqlite3_bind_text : X.sqlite3_bind_blob)(st, i + 1, q, b.length, -1); } });
      let r; while ((r = X.sqlite3_step(st)) === 100) { const row = []; for (let c = 0, n = X.sqlite3_column_count(st); c < n; c++) row.push(X.sqlite3_column_type(st, c) === 5 ? null : X.sqlite3_column_double(st, c)); out.push(row); }
      held.forEach(X.free); if (r !== 101) fail(); } } finally { X.sqlite3_finalize(st); }
    return out; }
  const v = X.sqlite3_libversion();
  return { exec, each, rows: (s, args = []) => each(s, [args]), version: dec.decode(u8().subarray(v, u8().indexOf(0, v))), close: () => X.sqlite3_close_v2(db) };
}
