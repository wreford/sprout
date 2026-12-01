// Test 6: a numeric column out of SQLite as a Float64Array, against row objects, and a loop over it in plain JS (four
// accumulators, the shape a SIMD unit likes) and in WebAssembly SIMD (f64x2, a hand-assembled module).
//   node bench/columns.mjs [rows]   (default 100000; 1000000 is the 10x)
import { createRequire } from "module"; const require = createRequire(import.meta.url);
process.removeAllListeners("warning"); process.on("warning", () => {});
const Q = require("../sproutsql.js");
const N = +process.argv[2] || 100000;
const best = (f, n = 7) => { let b = Infinity, r; for (let i = 0; i < n; i++) { const t = performance.now(); r = f(); b = Math.min(b, performance.now() - t); } return [+b.toFixed(3), r]; };
const db = Q.open(":memory:");
db.step("load", () => {
  db.db.exec("create table pts(id integer primary key, x real not null); create table packed(name text primary key, data blob)");
  const ins = db.db.prepare("insert into pts(x) values (?)"); let s = 7;
  for (let i = 0; i < N; i++) { s = (s * 16807) % 2147483647; ins.run(s / 2147483647 * 100); }
});
const out = { rows: N };
// rows as objects, then a typed array made from them
const [objMs, objs] = best(() => db.db.prepare("select x from pts").all());
const [objToArrMs, fromObjs] = best(() => { const a = new Float64Array(objs.length); for (let i = 0; i < objs.length; i++) a[i] = objs[i].x; return a; });
// rows as arrays (node:sqlite's setReturnArrays), straight into the typed array
const [arrMs, col] = best(() => db.column("select x from pts"));
// the column kept whole, as one blob: SQLite hands back its bytes and they are the array
db.step("pack", () => db.run("insert or replace into packed values ('pts.x', ?)", new Uint8Array(col.buffer)));
const [blobMs, packed] = best(() => { const b = db.get("select data from packed where name = 'pts.x'").data; return new Float64Array(b.buffer, b.byteOffset, b.byteLength / 8); });
// the store's own hot column: kept as a blob beside the table the first time it is asked for, read from it after
let t = performance.now(); const hot0 = db.hotColumn("pts", "x"); const hotFirstMs = +(performance.now() - t).toFixed(3);
const [hotMs, hot] = best(() => db.hotColumn("pts", "x"));
out.fetchMs = { rowObjects: objMs, rowObjectsThenTypedArray: +(objMs + objToArrMs).toFixed(3), returnArraysIntoFloat64Array: arrMs, wholeColumnAsOneBlob: blobMs, hotColumnFirst: hotFirstMs, hotColumnAfter: hotMs };
out.same = col.every((v, i) => v === fromObjs[i] && v === packed[i] && v === hot[i] && v === hot0[i]);
// the sum, four ways
const [sqlMs, sqlSum] = best(() => db.get("select sum(x) as s from pts").s);
const [jsMs, jsSum] = best(() => { let s = 0; for (let i = 0; i < col.length; i++) s += col[i]; return s; }, 21);
const [js4Ms, js4Sum] = best(() => { let a = 0, b = 0, c = 0, d = 0, i = 0; for (; i + 3 < col.length; i += 4) { a += col[i]; b += col[i + 1]; c += col[i + 2]; d += col[i + 3]; } for (; i < col.length; i++) a += col[i]; return a + b + c + d; }, 21);
const [rowsMs] = best(() => { let s = 0; for (const r of objs) s += r.x; return s; }, 21);
// WebAssembly SIMD: sum(ptr, n) over f64x2 lanes (n even)
const body = [0x02, 0x01, 0x7b, 0x01, 0x7f,                                   // locals: acc v128, end i32
  0x20, 0x00, 0x20, 0x01, 0x41, 0x03, 0x74, 0x6a, 0x21, 0x03,                 // end = p + (n << 3)
  0x02, 0x40, 0x03, 0x40, 0x20, 0x00, 0x20, 0x03, 0x4f, 0x0d, 0x01,           // block loop: if p >= end break
  0x20, 0x02, 0x20, 0x00, 0xfd, 0x00, 0x04, 0x00, 0xfd, 0xf0, 0x01, 0x21, 0x02, // acc = acc + v128.load(p)  (f64x2.add)
  0x20, 0x00, 0x41, 0x10, 0x6a, 0x21, 0x00, 0x0c, 0x00, 0x0b, 0x0b,           // p += 16; continue
  0x20, 0x02, 0xfd, 0x21, 0x00, 0x20, 0x02, 0xfd, 0x21, 0x01, 0xa0, 0x0b];    // lane 0 + lane 1
const sec = (id, bytes) => [id, bytes.length, ...bytes];
const bin = new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0, ...sec(1, [1, 0x60, 2, 0x7f, 0x7f, 1, 0x7c]), ...sec(2, [1, 1, 0x65, 1, 0x6d, 2, 0, 1]),
  ...sec(3, [1, 0]), ...sec(7, [1, 3, 0x73, 0x75, 0x6d, 0, 0]), ...sec(10, [1, body.length, ...body])]);
try {
  const memory = new WebAssembly.Memory({ initial: Math.ceil(N * 8 / 65536) + 1 });
  const { instance } = await WebAssembly.instantiate(bin, { e: { m: memory } });
  const [copyMs] = best(() => new Float64Array(memory.buffer, 0, N).set(col));
  const [wasmMs, wasmSum] = best(() => instance.exports.sum(0, N - (N % 2)) + (N % 2 ? col[N - 1] : 0), 21);
  out.wasmSimd = { copyInMs: copyMs, sumMs: wasmMs, agrees: Math.abs(wasmSum - jsSum) < 1e-6 * Math.abs(jsSum) };
} catch (e) { out.wasmSimd = "not run: " + e.message; }
out.sumMs = { sqlite: sqlMs, jsTypedArray: jsMs, jsTypedArrayFourAccumulators: js4Ms, jsOverRowObjects: rowsMs };
out.sumsAgree = [sqlSum, js4Sum].every(s => Math.abs(s - jsSum) < 1e-6 * Math.abs(jsSum));
console.log(JSON.stringify(out, null, 1));
