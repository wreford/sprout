// The C kernels against the JS they mirror: thousands of seeded random inputs and the edge cases, through both builds
// (plain and SIMD), every answer required to be the same bits. Then our SQLite build against the official one: the
// store's schema, and the same queries giving the same answers. node tools/wasm/test.mjs  (prints "all passed")
import fs from "fs";
import { wdOf, dayOfWd, addWork } from "../../engine/time.js";
import { u, tri } from "../../engine/fmc.js";
import { SQL_FUNCTIONS as G, GIS_SQL } from "../../engine/geo.js";
import { network, forward } from "../../perf/fmc-scale.js";
import { kernels } from "../../perf/kernels.js";
import { ourSqlite, ANCHOR, SETUP, QUERIES } from "../../perf/sqlite-taskiap.js";
const here = new URL(".", import.meta.url).pathname, vendor = here + "../../perf/vendor/";
let rs = 20261204; const rnd = () => { rs = rs + 0x6d2b79f5 | 0; let t = Math.imul(rs ^ rs >>> 15, 1 | rs); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[int(0, a.length - 1)];
let failed = 0, compared = 0;
// a list of answers against JS's: the same bits (Object.is: -0 and NaN count), or say the first that differs
const same = (what, got, want) => { let bad = -1; for (let i = 0; i < want.length; i++) if (!Object.is(got[i], want[i])) { bad = i; break; }
  compared += want.length; if (bad >= 0 || got.length !== want.length) failed++;
  console.log(`${bad < 0 ? "ok  " : "FAIL"} ${what}: ${want.length.toLocaleString("en-CA")} the same${bad < 0 ? "" : `; first differs at ${bad}: ${got[bad]} against ${want[bad]}`}`); };

for (const file of ["kernels.wasm", "kernels-simd.wasm"]) {
  console.log(`-- ${file} (${fs.statSync(vendor + file).size.toLocaleString("en-CA")} bytes)`);
  const W = await kernels(fs.readFileSync(vendor + file)), { k, put, take, view, reset } = W;
  const call = (T, n, f) => { reset(); const o = take(T, n); f(o); return Array.from(view(T, o, n)); };
  // working days: days around today and far off, every weekday, and the largest that fit 32 bits
  const days = [...Array.from({ length: 6000 }, () => int(-1e6, 1e6)), ...Array.from({ length: 2000 }, () => int(-2e9, 2e9)), ...Array.from({ length: 28 }, (_, i) => 20600 + i - 14), 0, -1, -3, -4, 2147483640, -2147483640];
  same("wdOf", call(Int32Array, days.length, o => k.wd_of(put(Int32Array.from(days)), o, days.length)), days.map(wdOf));
  const wds = [...days.map(d => Math.trunc(d * 0.7)), 1.5e9, -1.5e9, 4, 5, -5, -6];
  same("dayOfWd", call(Int32Array, wds.length, o => k.day_of_wd(put(Int32Array.from(wds)), o, wds.length)), wds.map(dayOfWd));
  same("dayOfWd(wdOf(d))", call(Int32Array, days.length, o => { const a = put(Int32Array.from(days)); k.wd_of(a, a, days.length); k.day_of_wd(a, o, days.length); }), days.map(d => dayOfWd(wdOf(d))));
  const aw = Array.from({ length: 5000 }, (_, i) => [i < 28 ? 20600 + i : int(-1e6, 1e6), i < 200 ? int(-3, 3) : i < 210 ? int(1e5, 1e6) : int(0, 400)]);
  same("addWork (negative, zero, weekends, a million days on)", call(Int32Array, aw.length, o => k.add_work(put(Int32Array.from(aw, a => a[0])), put(Int32Array.from(aw, a => a[1])), o, aw.length)), aw.map(([d, n]) => addWork(d, n)));
  // the dice: seeds, atoms and runs anywhere in 32 bits (run -1 is the network's own), each slot
  for (let b = 0; b < 8; b++) { const seed = b ? int(-(2 ** 31), 2 ** 31 - 1) : 2026, run = pick([-1, 0, int(1, 1e6), 2 ** 31 - 2]), slot = int(0, 11), atoms = Uint32Array.from({ length: 2000 }, (_, i) => i < 3 ? [0, 1, 2 ** 32 - 1][i] : int(0, 2 ** 32 - 1));
    same(`u(seed ${seed}, atoms, run ${run}, slot ${slot})`, call(Float64Array, atoms.length, o => k.draws(seed, put(atoms), atoms.length, run, slot, o)), Array.from(atoms, a => u(seed, a, run, slot))); }
  // the triangle: whole and fractional days, zero durations, max = min, slowest below fastest, draws at the ends
  const T = Array.from({ length: 20000 }, (_, i) => { const a = pick([0, int(0, 30), rnd() * 100]), m = a + pick([0, int(0, 20), rnd() * 50]), b = i % 7 === 0 ? a : i % 11 === 0 ? a - 1 : m + pick([0, int(0, 40), rnd() * 80]);
    return [a, m, b, pick([rnd(), 0.5 / 2 ** 32, 1 - 0.5 / 2 ** 32, (m - a) / (b - a) || 0.5])]; });
  same("tri", call(Float64Array, T.length, o => k.tri(...[0, 1, 2, 3].map(j => put(Float64Array.from(T, t => t[j]))), o, T.length)), T.map(t => tri(...t)));
  // the forward pass: networks of 0, 1, a few and thousands of constraints (one with every duration zero), one run and many
  for (const [n, zero] of [[0], [1], [7], [1500], [3000, true], [12000]]) {
    const N = network(n); if (zero) N.D.fill(0);
    reset(); const D = put(N.D), at = put(N.atom), of = put(N.off), pr = put(N.pred), f = take(Float64Array, 2 * n + 2), ends = take(Float64Array, 9), r0 = int(0, 5000);
    const jf = new Float64Array(n), want = [], wantF = [];
    for (let r = r0; r < r0 + 9; r++) { want.push(forward(N, r, jf)); wantF.push(...jf); }
    const one = k.forward(D, at, of, pr, n, 2026, r0 + 8, f);
    same(`forward pass, ${n} constraints${zero ? ", every duration zero" : ""}, one run`, [one, ...view(Float64Array, f, n)], [want[8], ...wantF.slice(8 * n)]);
    k.forward_many(D, at, of, pr, n, 2026, r0, 9, f, ends);
    same(`forward pass, ${n} constraints${zero ? ", every duration zero" : ""}, nine runs`, Array.from(view(Float64Array, ends, 9)), want);
  }
  // geometry: anchors anywhere (turned any way), places on the site and far from it
  for (let b = 0; b < 6; b++) { const A = { latitude: b ? rnd() * 170 - 85 : 43.65, longitude: b ? rnd() * 360 - 180 : -79.38, turn: b ? pick([0, 90, rnd() * 360 - 180]) : 12.5 }, js = JSON.stringify(A);
    const P = Array.from({ length: 3000 }, (_, i) => [A.latitude + (i < 2900 ? (rnd() - 0.5) * 0.05 : rnd() * 40 - 20), A.longitude + (i < 2900 ? (rnd() - 0.5) * 0.05 : rnd() * 40 - 20)]);
    reset(); const la = put(Float64Array.from(P, p => p[0])), lo = put(Float64Array.from(P, p => p[1])), x = take(Float64Array, P.length), y = take(Float64Array, P.length);
    k.site_xy(A.latitude, A.longitude, A.turn, la, lo, x, y, P.length);
    same(`site_x, site_y (anchor ${A.latitude.toFixed(2)}, ${A.longitude.toFixed(2)}, turned ${A.turn.toFixed(1)})`, [...view(Float64Array, x, P.length), ...view(Float64Array, y, P.length)], [...P.map(p => G.site_x(p[0], p[1], js)), ...P.map(p => G.site_y(p[0], p[1], js))]); }
  const M = Array.from({ length: 20000 }, (_, i) => { const a = [rnd() * 180 - 90, rnd() * 360 - 180]; return i % 3 ? [...a, a[0] + (rnd() - 0.5) * 0.01, a[1] + (rnd() - 0.5) * 0.01] : i % 5 ? [...a, rnd() * 180 - 90, rnd() * 360 - 180] : [...a, -a[0], a[1] + 180]; });
  same("metres_between (near, anywhere, the other side of the Earth)", call(Float64Array, M.length, o => k.metres_between(...[0, 1, 2, 3].map(j => put(Float64Array.from(M, m => m[j]))), o, M.length)), M.map(m => G.metres_between(...m)));
  // the direct layout: records of six doubles and a text, back to back; none, one, many
  for (const n of [0, 1, 50000]) { const enc = new TextEncoder(), names = Array.from({ length: n }, (_, i) => enc.encode(i % 9 ? "item-" + i : "")), bytes = new Uint8Array(names.reduce((t, s) => t + 52 + s.length, 0)), dv = new DataView(bytes.buffer);
    let p = 0; const vals = []; for (const s of names) { for (let j = 0; j < 6; j++) { const v = pick([rnd() * 1e6, -rnd(), int(0, 99), 1.79e12 + rnd() * 1e9]); dv.setFloat64(p + 8 * j, v, true); vals.push(v); } dv.setUint32(p + 48, s.length, true); bytes.set(s, p + 52); p += 52 + s.length; }
    reset(); const at = put(bytes);
    same(`sum of each field, ${n} records`, [0, 1, 2, 3, 4, 5].map(f => k.sum_field(at, n, f)), [0, 1, 2, 3, 4, 5].map(f => { let t = 0; for (let i = 0; i < n; i++) t += vals[6 * i + f]; return t; })); }
}
// ---- our SQLite against the official build: the official one with geo.js's functions as JS callbacks (as the store
// registers them), ours with them in C. Geometry within a relative 1e-12 (the C library's sine is not V8's), the rest exact.
const warn = console.warn; console.warn = () => {};   // the official build says, at length, that Node has no OPFS
const S = await (await import("../../engine/vendor/sqlite/sqlite3.js")).default({ wasmBinary: fs.readFileSync(here + "../../engine/vendor/sqlite/sqlite3.wasm"), print: () => {}, printErr: () => {} });
console.warn = warn; const off = new S.oo1.DB(":memory:"), ours = await ourSqlite(fs.readFileSync(vendor + "sqlite-taskiap.wasm"));
for (const [name, f] of Object.entries(G)) off.createFunction({ name, xFunc: (cx, ...a) => f(...a), arity: -1, deterministic: true });
off.createFunction({ name: "field", xFunc: (cx, b, j) => b instanceof Uint8Array && j >= 0 && j <= 5 && b.length >= 8 * j + 8 ? new DataView(b.buffer, b.byteOffset).getFloat64(8 * j, true) : null, arity: 2, deterministic: true });
console.log(`-- sqlite-taskiap.wasm (${fs.statSync(vendor + "sqlite-taskiap.wasm").size.toLocaleString("en-CA")} bytes, SQLite ${ours.version}) against the official build (${fs.statSync(here + "../../engine/vendor/sqlite/sqlite3.wasm").size.toLocaleString("en-CA")} bytes, ${S.version.libVersion})`);
const offRows = (sql, bind = []) => off.exec({ sql, bind, rowMode: "array", returnValue: "resultRows" });
let worst = 0, exact = 0, all = 0;
const near = (what, got, want) => { let bad = got.length !== want.length ? 0 : -1;
  got.forEach((r, i) => r.forEach((v, j) => { const w = want[i][j]; all++; if (Object.is(v, w)) { exact++; return; } const d = Math.abs(v - w) / Math.max(1, Math.abs(w)); worst = Math.max(worst, d); if (!(d <= 1e-12) && bad < 0) bad = i; }));
  compared += got.length; if (bad >= 0) failed++; console.log(`${bad < 0 ? "ok  " : "FAIL"} ${what}: ${got.length.toLocaleString("en-CA")} rows${bad < 0 ? "" : `; row ${bad} differs: ${got[bad]} against ${want[bad]}`}`); };
off.exec(SETUP); ours.exec(SETUP);
near("the same 100,000 places", ours.rows("select count(*), sum(lat), sum(lon) from pts"), offRows("select count(*), sum(lat), sum(lon) from pts"));
for (const [what, sql] of QUERIES) near(what, ours.rows(sql, [ANCHOR]), offRows(sql, [ANCHOR]));
// edge cases: nulls, empty text, numeric text, an unreadable anchor, far places, both poles, an anchor turned a half turn
const odd = [[null, 1, ANCHOR], ["", 1, ANCHOR], ["43.7", "-79.4", ANCHOR], [43.7, -79.4, "not json"], [43.7, -79.4, "{}"], [43.7, -79.4, '{"latitude": 1, "longitude": 2}'],
  [-89.9, 179.9, ANCHOR], [89.9, -179.9, '{"latitude": -60, "longitude": 170, "turn": 180}'], [0, 0, '{"latitude": 0, "longitude": 0, "turn": -45}'], ["abc", 1, ANCHOR]];
const oddSql = "select site_x(?1, ?2, ?3), site_y(?1, ?2, ?3), site_lat(?1, ?2, ?3), site_lon(?1, ?2, ?3), metres_between(?1, ?2, 43.65, -79.38), box_metres(?1, ?2, 0, 1, 0, 1)";
near("edge cases (nulls, text, unreadable anchors, poles, turned)", odd.flatMap(a => ours.rows(oddSql, a)), odd.flatMap(a => offRows(oddSql, a)));
// field(): records in the direct layout, as blobs
const recs = Array.from({ length: 20000 }, (_, i) => { const b = new Uint8Array(52 + (i % 12)), d = new DataView(b.buffer); for (let j = 0; j < 6; j++) d.setFloat64(8 * j, (rnd() - 0.5) * 10 ** int(-3, 12), true); d.setUint32(48, i % 12, true); return b; });
const recSql = "create table recs(id integer primary key, v blob)", fieldSql = "select sum(field(v, 0)), sum(field(v, 3)), sum(field(v, 5)), count(field(v, 6)), count(field(x'00', 0)) from recs";
off.exec(recSql); ours.exec(recSql); off.exec("begin"); const st = off.prepare("insert into recs(v) values(?)"); for (const b of recs) st.bind(1, b).stepReset(); st.finalize(); off.exec("commit");
ours.exec("begin"); ours.each("insert into recs(v) values(?)", recs.map(b => [b])); ours.exec("commit");
near("field() over 20,000 records", ours.rows(fieldSql), offRows(fieldSql));
// the store's own schema on ours: FTS5, the R-trees, JSON, the views and triggers (decision 52)
const store = `create table records(kind text not null, id text not null, pos integer not null, data text not null, primary key(kind, id)) without rowid;
create virtual table search using fts5(kind unindexed, id, project unindexed, title, body, tokenize = 'porter unicode61 remove_diacritics 2');
insert into search values('rfi', 'rfi-1', 'p', 'Footing depth at grid C', 'pouring the footings');
insert into records values('model-sites', 'm1', 0, '${ANCHOR.replace("{", '{"project": "p", ')}');
insert into records values('model-elements', 'e1', 0, '{"model": "m1", "element": "f1", "box": [-5, 5, -5, 5, 0, 1]}');
insert into records values('field-reports', 'r1', 0, '{"project": "p", "fix": {"latitude": 43.65001, "longitude": -79.38001, "accuracy": 3}}')`;
const storeSql = "select (select count(*) from search where search match 'pour'), (select count(*) from elements_rt), (select count(*) from reports_rt), (select round(x, 6) from report_where), (select count(*) from near)";
for (const db of [off, ours]) { db.exec(store.split(";\n")[0]); db.exec(GIS_SQL); db.exec(store.split(";\n").slice(1).join(";\n")); }
const sr = ours.rows(storeSql); near(`the store's schema: FTS5, R-trees, JSON, views, triggers (found ${sr[0][0]}, ${sr[0][1]} element, ${sr[0][2]} report at x ${sr[0][3]} m, ${sr[0][4]} near)`, sr, offRows(storeSql));
// the store's build (sqlite3-taskiap.wasm) under SQLite's own JS: the same schema, its functions in C on every connection
console.warn = () => {}; const T = await (await import("../../engine/sqlite-taskiap.js")).default(fs.readFileSync(here + "../../engine/vendor/sqlite/sqlite3-taskiap.wasm")); console.warn = warn;
const sdb = new T.oo1.DB(":memory:"); sdb.exec(store.split(";\n")[0]); sdb.exec(GIS_SQL); sdb.exec(store.split(";\n").slice(1).join(";\n"));
near(`the store's build under SQLite's JS (${fs.statSync(here + "../../engine/vendor/sqlite/sqlite3-taskiap.wasm").size.toLocaleString("en-CA")} bytes, SQLite ${T.version.libVersion}): the same schema`, sdb.exec({ sql: storeSql, rowMode: "array", returnValue: "resultRows" }), offRows(storeSql)); sdb.close();
console.log(`${exact.toLocaleString("en-CA")} of ${all.toLocaleString("en-CA")} SQL answers the same to the bit; the largest relative difference ${worst.toExponential(2)} (tolerance 1e-12)`);
off.close(); ours.close();
console.log(`\n${compared.toLocaleString("en-CA")} answers and rows compared; kernels to the bit, SQL as above`);
console.log(failed ? `${failed} failed` : "all passed"); process.exit(failed ? 1 : 0);
