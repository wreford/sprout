// C and WebAssembly against JavaScript (perf/): a worker of its own. The engine's kernels in C (tools/wasm/kernels.c),
// built plain and with SIMD, each timed against the JS it mirrors on the same inputs, and their answers compared
// to the bit; then the same kernels over SQLite's own memory, reading records where SQLite put them (zero-copy).
import { wdOf, dayOfWd, addWork } from "../engine/time.js";
import { u, tri } from "../engine/fmc.js";
import { localOf, metresBetween } from "../engine/geo.js";
import { network, forward } from "./fmc-scale.js";
import { kernels } from "./kernels.js";
import { SQL_FUNCTIONS } from "../engine/geo.js";
import { ourSqlite, ANCHOR, SETUP, QUERIES } from "./sqlite-taskiap.js";
const K = n => n.toLocaleString("en-CA"), median = a => [...a].sort((p, q) => p - q)[a.length >> 1];
// the time of one call: the median of three spans of at least 50 ms each (the clock may step in 0.1 ms or whole ms)
const time = fn => { const t = []; for (let r = 0; r < 3; r++) for (let k = 1; ; k *= 2) { const s = performance.now(); for (let i = 0; i < k; i++) fn(); const ms = performance.now() - s; if (ms >= 50) { t.push(ms / k); break; } } return median(t); };
const checked = (what, ok, note) => [what, 0, 1, `${ok ? "passed" : "FAILED"}: ${note}`, "check", !!ok];
const bytes = async f => new Uint8Array(await (await fetch(new URL("vendor/" + f, import.meta.url))).arrayBuffer());
const sameBits = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
const x = (a, b) => (a / b).toFixed(1) + "×";

// one kernel three ways on the same inputs: JS (fills want), the plain build, the SIMD build (each fills got)
async function kernelRows(small) {
  const [plain, simd] = await Promise.all([bytes("kernels.wasm"), bytes("kernels-simd.wasm")]), out = []; let same = 0, all = 0;
  const builds = [["C, wasm", await kernels(plain), plain.length], ["C, wasm SIMD", await kernels(simd), simd.length]];
  const n = small ? 100000 : 1000000, nn = n / 10, nets = network(small ? 5000 : 50000), runs = 20;
  const days = Int32Array.from({ length: n }, (_, i) => i * 7 % 40000 - 20000), steps = Int32Array.from({ length: nn }, (_, i) => i % 20), atoms = Uint32Array.from({ length: n }, (_, i) => Math.imul(i, 2654435761) >>> 0);
  const T = [0, 1, 2].map(j => Float64Array.from({ length: n }, (_, i) => (i % 17) + j * (i % 5))), X = Float64Array.from({ length: n }, (_, i) => (i + 0.5) / n);
  const lat = Float64Array.from({ length: n }, (_, i) => 43.65 + (i % 1000 - 500) * 1e-5), lon = Float64Array.from({ length: n }, (_, i) => -79.38 + (i % 997 - 498) * 1e-5), A = { latitude: 43.65, longitude: -79.38, turn: 12.5 };
  const recs = 100000, buf = new Uint8Array(recs * 62), dv = new DataView(buf.buffer); for (let i = 0, p = 0; i < recs; i++, p += 62) { [i * 0.5, i * 1.25, i % 97, i * 3.75, i % 13 + 1, 1.79e12 + i * 6e4].forEach((v, j) => dv.setFloat64(p + 8 * j, v, true)); dv.setUint32(p + 48, 10, true); }
  // [name, items, JS (returns its answers), wasm (given the build, returns its answers)]
  const tests = [
    [`Working-day index, ${K(n)} days`, n, () => { const o = new Int32Array(n); for (let i = 0; i < n; i++) o[i] = wdOf(days[i]); return o; }, (W, o) => (W.k.wd_of(W.put(days), o = W.take(Int32Array, n), n), W.view(Int32Array, o, n))],
    [`Day from working-day index, ${K(n)}`, n, () => { const o = new Int32Array(n); for (let i = 0; i < n; i++) o[i] = dayOfWd(days[i]); return o; }, (W, o) => (W.k.day_of_wd(W.put(days), o = W.take(Int32Array, n), n), W.view(Int32Array, o, n))],
    [`Add 0 to 19 working days, ${K(nn)} days`, nn, () => { const o = new Int32Array(nn); for (let i = 0; i < nn; i++) o[i] = addWork(days[i], steps[i]); return o; }, (W, o) => (W.k.add_work(W.put(days.subarray(0, nn)), W.put(steps), o = W.take(Int32Array, nn), nn), W.view(Int32Array, o, nn)), "C counts in one step where JS steps day by day: most of the gain is that, not C"],
    [`Monte Carlo draws, ${K(n)}`, n, () => { const o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = u(2026, atoms[i], 7, 0); return o; }, (W, o) => (W.k.draws(2026, W.put(atoms), n, 7, 0, o = W.take(Float64Array, n)), W.view(Float64Array, o, n))],
    [`Triangle lengths, ${K(n)}`, n, () => { const o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = tri(T[0][i], T[1][i], T[2][i], X[i]); return o; }, (W, o) => (W.k.tri(...T.map(W.put), W.put(X), o = W.take(Float64Array, n), n), W.view(Float64Array, o, n))],
    [`Forward pass, ${K(nets.n)} constraints, ${runs} iterations`, runs, () => { const f = new Float64Array(nets.n), e = new Float64Array(runs); for (let r = 0; r < runs; r++) e[r] = forward(nets, r, f); return e; },
      (W, o) => (W.k.forward_many(W.put(nets.D), W.put(nets.atom), W.put(nets.off), W.put(nets.pred), nets.n, 2026, 0, runs, W.take(Float64Array, 2 * nets.n), o = W.take(Float64Array, runs)), W.view(Float64Array, o, runs))],
    [`Site metres from latitude and longitude, ${K(n)} places`, n, () => { const o = new Float64Array(2 * n); for (let i = 0; i < n; i++) { const p = localOf(A, lat[i], lon[i]); o[i] = p[0] / 1000; o[n + i] = -p[1] / 1000; } return o; },
      (W, o) => (W.k.site_xy(A.latitude, A.longitude, A.turn, W.put(lat), W.put(lon), o = W.take(Float64Array, 2 * n), o + 8 * n, n), W.view(Float64Array, o, 2 * n)), "C works the anchor's radii out once, JS once a place: much of the gain is that"],
    [`Metres between two places, ${K(n)}`, n, () => { const o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = metresBetween([lat[i], lon[i]], [43.65, -79.38]); return o; }, (W, o) => { const la = W.put(lat), lo = W.put(lon), a = W.put(new Float64Array(n).fill(43.65)), b = W.put(new Float64Array(n).fill(-79.38));
      W.k.metres_between(la, lo, a, b, o = W.take(Float64Array, n), n); return W.view(Float64Array, o, n); }],
    [`Sum a field, ${K(recs)} records in the direct layout`, recs, () => { let s = 0; for (let i = 0, p = 0; i < recs; i++) { s += dv.getFloat64(p + 24, true); p += 52 + dv.getUint32(p + 48, true); } return [s]; }, (W, o) => [W.k.sum_field(W.put(buf), recs, 3)]],
  ];
  for (const [what, k, js, wasm, why] of tests) {
    let want; const ms = time(() => { want = js(); }); out.push([`${what}: JS`, ms, k, "the engine's own function", "time"]);
    for (const [how, W] of builds) { let got; const wm = time(() => { W.reset(); got = wasm(W); }); got = Array.from(got); all++; if (sameBits(got, Array.from(want))) same++;
      out.push([`${what}: ${how}`, wm, k, `${x(ms, wm)} JS's speed, inputs copied in and answers out included${why ? "; " + why : ""}`, "time"]); }
  }
  out.push(checked("The C kernels give JS's answers, to the bit", same === all, `${same} of ${all} kernel runs the same in every answer (tools/wasm/test.mjs checks 275,000 more)`),
    ["Kernel sizes", 0, 0, `${K(plain.length)} bytes plain, ${K(simd.length)} with SIMD; no libc, no data, no stack`, "cap", true]);
  return out;
}

// zero-copy: SQLite's official build imports its memory, so the kernels can import the same one; records written into
// memory from sqlite3_malloc are summed where they lie. Against: the same records copied into the kernels' own memory.
async function zeroCopy(S) {
  const X = S.wasm.exports, mem = S.wasm.memory, recs = 100000, size = recs * 62;
  const at = X.sqlite3_malloc(size + 1024); if (!at) throw new Error("SQLite's memory is full");
  try { const W = await kernels(await bytes("kernels-simd.wasm"), mem, at + size, 1024), dv = new DataView(mem.buffer);
    for (let i = 0, p = at; i < recs; i++, p += 62) { for (let j = 0; j < 6; j++) dv.setFloat64(p + 8 * j, i * (j + 1), true); dv.setUint32(p + 48, 10, true); }
    const own = await kernels(await bytes("kernels-simd.wasm")), js = () => { const d = new DataView(mem.buffer); let s = 0; for (let i = 0, p = at; i < recs; i++) { s += d.getFloat64(p + 24, true); p += 52 + d.getUint32(p + 48, true); } return s; };
    let a, b, c; const tj = time(() => { a = js(); }), tz = time(() => { b = W.k.sum_field(at, recs, 3); }), tc = time(() => { own.reset(); c = own.k.sum_field(own.put(new Uint8Array(mem.buffer, at, size)), recs, 3); });
    return [[`Sum a field in SQLite's memory, ${K(recs)} records: JS`, tj, recs, "a DataView over SQLite's memory", "time"],
      [`Sum a field in SQLite's memory, ${K(recs)} records: C, wasm, copied first`, tc, recs, "copied into the kernels' own memory, then summed", "time"],
      [`Sum a field in SQLite's memory, ${K(recs)} records: C, wasm, zero-copy`, tz, recs, `the kernels started over SQLite's own memory; ${x(tc, tz)} the copy's speed`, "time"],
      checked("Zero-copy: the kernels share SQLite's memory", a === b && b === c, `the same sum three ways (${a}); SQLite's build imports its memory, so ours imports the same one`)];
  } finally { X.sqlite3_free(at); }
}
// our SQLite (tools/wasm/sqlite.c) against the official build, the same queries: the official one with geo.js's
// functions as JS callbacks (as the store registers them: one call into JS a row), ours with them in C
async function ownBuild(S) {
  const off = new S.oo1.DB(":memory:"), b = await bytes("sqlite-taskiap.wasm"), ours = await ourSqlite(b), out = [], recs = 100000;
  for (const [name, f] of Object.entries(SQL_FUNCTIONS)) off.createFunction({ name, xFunc: (cx, ...a) => f(...a), arity: -1, deterministic: true, innocuous: true });
  off.createFunction({ name: "field", xFunc: (cx, v, j) => v instanceof Uint8Array && j >= 0 && j <= 5 && v.length >= 8 * j + 8 ? new DataView(v.buffer, v.byteOffset).getFloat64(8 * j, true) : null, arity: 2, deterministic: true, innocuous: true });
  try { off.exec(SETUP); ours.exec(SETUP);
    const blobs = Array.from({ length: recs }, (_, i) => { const r = new Uint8Array(62), d = new DataView(r.buffer); [i * 0.5, i * 1.25, i % 97, i * 3.75, i % 13 + 1, 1.79e12 + i * 6e4].forEach((v, j) => d.setFloat64(8 * j, v, true)); d.setUint32(48, 10, true); return r; });
    off.exec("create table recs(v blob); begin"); const st = off.prepare("insert into recs values(?)"); for (const r of blobs) st.bind(1, r).stepReset(); st.finalize(); off.exec("commit");
    ours.exec("create table recs(v blob); begin"); ours.each("insert into recs values(?)", blobs.map(r => [r])); ours.exec("commit");
    let worst = 0;
    for (const [what, sql, args] of [...QUERIES.slice(0, 2).map(q => [...q, [ANCHOR]]), [`Sum a field of ${K(recs)} records in the direct layout, as blobs`, "select sum(field(v, 3)) from recs", []]]) {
      let a, c; const to = time(() => { a = off.exec({ sql, bind: args, rowMode: "array", returnValue: "resultRows" })[0]; }), tc = time(() => { c = ours.rows(sql, args)[0]; });
      a.forEach((v, i) => { worst = Math.max(worst, Math.abs(v - c[i]) / Math.max(1, Math.abs(v))); });
      out.push([`${what}: official SQLite, JS functions`, to, recs, "SQLite's own build; a call into JS for every row", "time"],
        [`${what}: our SQLite, C functions`, tc, recs, `${x(to, tc)} the official build's speed; no JS a row${/site_x/.test(sql) ? "; the anchor read once a statement, where JS parses it every row" : ""}`, "time"]); }
    const gz = async u => { const r = new Response(new Blob([u]).stream().pipeThrough(new CompressionStream("gzip"))); return (await r.arrayBuffer()).byteLength; }, ob = await bytes("../../engine/vendor/sqlite/sqlite3.wasm");
    out.push(checked("Our SQLite gives the official build's answers", worst <= 1e-12, `largest relative difference ${worst.toExponential(1)} (allowed 1e-12: the C library's sine is not JS's)`),
      ["SQLite's size, to download", 0, 0, `official ${K(ob.length)} bytes (${K(await gz(ob))} gzipped); ours ${K(b.length)} (${K(await gz(b))}), SQLite ${ours.version}, in memory only (no OPFS yet), FTS5, R-tree and JSON kept`, "cap", true]);
  } finally { off.close(); ours.close(); }
  return out;
}
const send = rows => { for (const row of rows) postMessage({ row }); };
self.onmessage = async ({ data }) => {
  let S = null; const official = async () => S || (S = await (await import("../engine/vendor/sqlite/sqlite3.js")).default({ print: () => {}, printErr: () => {} }));
  for (const [what, fn] of [["C kernels", () => kernelRows(data.small)], ["Zero-copy", async () => zeroCopy(await official())], ["Our SQLite", async () => ownBuild(await official())]])
    try { send(await fn()); } catch (e) { send([checked(what, false, e.message || String(e))]); }
  postMessage({ done: true });
};
