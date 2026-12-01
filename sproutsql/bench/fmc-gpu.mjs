// Test 7: FMC's runs on WebGPU. The site offices' schedule (its activities, links and risks, read from the model) is
// run N times by the JS engine (engine/fmc.js) and by a WGSL kernel doing the same work per run (each run a thread;
// the dice are FMC's own hashes, so run r is the same run in both), in float32, against float64.
// Chromium (Playwright) gives WebGPU here only on SwiftShader, Vulkan on the CPU: the GPU numbers are a CPU emulating one.
//   node bench/fmc-gpu.mjs [runs]   (default 100000; 1000000 is the 10x)
import { createRequire } from "module"; import http from "http"; import path from "path";
const require = createRequire(import.meta.url);
process.removeAllListeners("warning"); process.on("warning", () => {});
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.join(here, "../..");
const F = await import(repo + "/engine/fmc.js");
const { environment, model } = await import("./model.mjs");
const Q = require("../sproutsql.js"), S = Q.S;
const N = +process.argv[2] || 100000;

// ---- the schedule, from the model: activities and milestones (by their names in the assembly), links and risks
const env = environment(); for (const k in env) Object.defineProperty(S.globals, k, { value: env[k], writable: true, configurable: true, enumerable: true });
const fields = S.fieldsOf(S.load(model).field("compound")), nameOf = new Map([...fields].map(([k, v]) => [v, k]));
const get = (v, k) => S.fieldsOf(v).get(k), TODAY = "2027-04-05", w0 = F.wdOf(F.dayOf(TODAY)), iso = wd => F.isoOf(F.dayOfWd(wd));
const acts = [], risks = [];
for (const [name, v] of fields) {
  if (!S.isCell(v)) continue;
  if (typeof get(v, "package") === "string") {
    const days = get(v, "milestone") === true ? 0 : get(v, "days"), after = get(v, "after");
    acts.push({ id: name, start: TODAY, finish: iso(w0 + Math.max(0, days - 1)), milestone: days === 0, fastest: typeof get(v, "fastest") === "number" ? get(v, "fastest") : undefined,
      slowest: typeof get(v, "slowest") === "number" ? get(v, "slowest") : undefined, after: S.isCell(after) ? S.partsOf(after).map(a => nameOf.get(a)).filter(Boolean) : [] });
  }
  if (typeof get(v, "risk") === "string") {
    const mid = x => S.isCell(x) ? S.partsOf(x).reduce((t, y) => t + y, 0) / S.partsOf(x).length : +x || 0;
    risks.push({ id: name, chance: get(v, "chance"), days: Math.round(mid(get(v, "days"))), cost: mid(get(v, "cost")), on: nameOf.get(get(v, "on")) || null });
  }
}
const C = F.compile({ seed: 20271, today: TODAY, acts, risks, cost: { base: 250000, perDay: 1800 } });
for (const k in env) delete S.globals[k];

// ---- the JS engine, and the kernel's own work in JS (float64): they must agree run for run
let t = performance.now(); const full = F.runRange(C, 0, N); const engineMs = performance.now() - t;
function kernelJS(r) {
  const add = new Float64Array(C.n), st = new Float64Array(C.n), fi = new Float64Array(C.n); let loose = 0, c = C.base;
  for (let x = 0; x < C.rAtom.length; x++) if (F.u(C.seed, C.rAtom[x], r, 1) < C.rChance[x]) { if (C.rOn[x] >= 0) add[C.rOn[x]] += C.rDays[x]; else loose += C.rDays[x]; c += C.rCost[x]; }
  let end = -Infinity;
  for (let k = 0; k < C.n; k++) {
    const total = C.M[k] ? F.lengthDraw(C, k, r) : 0; let len = Math.round(total + add[k]); if (C.M[k] && len < 1) len = 1;
    let s = Math.max(C.S0[k], C.wT); for (let x = C.linkFrom[k]; x < C.linkFrom[k + 1]; x++) { const q = C.LQ[x], v = C.LK[x] === 1 ? st[q] : fi[q] + 1; if (v > s) s = v; }
    st[k] = s; fi[k] = s + len - 1; if (fi[k] > end) end = fi[k];
  }
  return [end + loose, c + C.perDay * (end + loose - C.planned)];
}
t = performance.now(); const js = new Float64Array(N), jsCost = new Float64Array(N); for (let r = 0; r < N; r++) [js[r], jsCost[r]] = kernelJS(r); const kernelJsMs = performance.now() - t;
const kernelMatchesEngine = js.every((v, r) => v === full.finish[r]) && jsCost.every((v, r) => Math.abs(v - full.cost[r]) < 1e-6);

// ---- the same kernel in WGSL
const WGSL = `
struct P { n: u32, runs: u32, seed: u32, nr: u32, wT: f32, base: f32, perDay: f32, planned: f32 };
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var<storage, read> act: array<vec4<f32>>;      // fastest, likely, slowest, planned start
@group(0) @binding(2) var<storage, read> atom: array<u32>;
@group(0) @binding(3) var<storage, read> linkFrom: array<u32>;
@group(0) @binding(4) var<storage, read> lq: array<u32>;
@group(0) @binding(5) var<storage, read> lk: array<u32>;
@group(0) @binding(6) var<storage, read> risk: array<vec4<f32>>;     // chance, days, cost, on (-1: the job)
@group(0) @binding(7) var<storage, read> ratom: array<u32>;
@group(0) @binding(8) var<storage, read_write> out: array<vec2<f32>>; // finish, cost
fn fmix(h0: u32) -> u32 { var h = h0; h ^= h >> 16u; h *= 0x85ebca6bu; h ^= h >> 13u; h *= 0xc2b2ae35u; h ^= h >> 16u; return h; }
fn uu(seed: u32, a: u32, r: u32, slot: u32) -> f32 { var h = fmix(seed + 0x9e3779b9u); h = fmix(h ^ a); h = fmix(h ^ ((r + 1u) * 0x27d4eb2du)); h = fmix(h ^ ((slot + 1u) * 0x165667b1u)); return (f32(h) + 0.5) / 4294967296.0; }
fn tri(a: f32, m: f32, b: f32, x: f32) -> f32 { if (b <= a) { return m; } let c = (m - a) / (b - a); if (x < c) { return a + sqrt(x * (b - a) * (m - a)); } return b - sqrt((1.0 - x) * (b - a) * (b - m)); }
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  let r = g.x; if (r >= p.runs) { return; }
  var add: array<f32, 64>; var st: array<f32, 64>; var fi: array<f32, 64>;
  var loose = 0.0; var c = p.base;
  for (var x = 0u; x < p.nr; x++) { let rk = risk[x]; if (uu(p.seed, ratom[x], r, 1u) < rk.x) { let on = i32(rk.w); if (on >= 0) { add[on] += rk.y; } else { loose += rk.y; } c += rk.z; } }
  var end = -1e30;
  for (var k = 0u; k < p.n; k++) {
    let a = act[k]; var total = 0.0; if (a.y != 0.0) { total = tri(a.x, a.y, a.z, uu(p.seed, atom[k], r, 0u)); }
    var len = floor(total + add[k] + 0.5); if (a.y != 0.0 && len < 1.0) { len = 1.0; }
    var s = max(a.w, p.wT);
    for (var x = linkFrom[k]; x < linkFrom[k + 1u]; x++) { let q = lq[x]; var v = fi[q] + 1.0; if (lk[x] == 1u) { v = st[q]; } s = max(s, v); }
    st[k] = s; fi[k] = s + len - 1.0; end = max(end, fi[k]);
  }
  end += loose; out[r] = vec2<f32>(end, c + p.perDay * (end - p.planned));
}`;
const input = { N, WGSL, P: [C.n, N, C.seed, C.rAtom.length], Pf: [C.wT, C.base, C.perDay, C.planned],
  act: Array.from({ length: C.n }, (_, k) => [C.A[k], C.M[k], C.B[k], C.S0[k]]).flat(), atom: [...C.atom], linkFrom: [...C.linkFrom], lq: [...C.LQ, 0], lk: [...C.LK, 0],
  risk: Array.from({ length: C.rAtom.length }, (_, x) => [C.rChance[x], C.rDays[x], C.rCost[x], C.rOn[x]]).flat().concat([0, 0, 0, 0]), ratom: [...C.rAtom, 0] };
async function onPage(I) {
  const adapter = await navigator.gpu.requestAdapter(), dev = await adapter.requestDevice(), U = GPUBufferUsage;
  const buf = (arr, Type, usage = U.STORAGE) => { const a = new Type(arr), b = dev.createBuffer({ size: Math.max(16, a.byteLength + 15 & ~15), usage: usage | U.COPY_DST }); dev.queue.writeBuffer(b, 0, a); return b; };
  const params = new ArrayBuffer(32); new Uint32Array(params, 0, 4).set(I.P); new Float32Array(params, 16, 4).set(I.Pf);
  const ub = dev.createBuffer({ size: 32, usage: U.UNIFORM | U.COPY_DST }); dev.queue.writeBuffer(ub, 0, params);
  const bufs = [ub, buf(I.act, Float32Array), buf(I.atom, Uint32Array), buf(I.linkFrom, Uint32Array), buf(I.lq, Uint32Array), buf(I.lk, Uint32Array), buf(I.risk, Float32Array), buf(I.ratom, Uint32Array)];
  const out = dev.createBuffer({ size: I.N * 8, usage: U.STORAGE | U.COPY_SRC }), read = dev.createBuffer({ size: I.N * 8, usage: U.MAP_READ | U.COPY_DST });
  const t0 = performance.now(), module = dev.createShaderModule({ code: I.WGSL }), pipe = await dev.createComputePipelineAsync({ layout: "auto", compute: { module, entryPoint: "main" } });
  const compileMs = performance.now() - t0;
  const bind = dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [...bufs, out].map((buffer, binding) => ({ binding, resource: { buffer } })) });
  const once = async () => { const t = performance.now(), enc = dev.createCommandEncoder(), pass = enc.beginComputePass(); pass.setPipeline(pipe); pass.setBindGroup(0, bind);
    const groups = Math.ceil(I.N / 64), X = Math.min(groups, 65535); pass.dispatchWorkgroups(X, Math.ceil(groups / X)); pass.end();
    enc.copyBufferToBuffer(out, 0, read, 0, I.N * 8); dev.queue.submit([enc.finish()]); await read.mapAsync(GPUMapMode.READ); const r = new Float32Array(read.getMappedRange().slice(0)); read.unmap(); return [performance.now() - t, r]; };
  const [firstMs] = await once(), [ms, r] = await once();
  return { compileMs, firstMs, ms, info: adapter.info ? adapter.info.architecture : "", out: Array.from(r) };
}
// a 2D dispatch for more than 65535 groups: the kernel's run number is its x, so the rows past the first are folded in
input.WGSL = input.WGSL.replace("let r = g.x;", "let r = g.x + g.y * 65535u * 64u;");

let gpu = null, why = "";
try {
  const { chromium } = require("playwright");
  const server = http.createServer((q, s) => { s.writeHead(200, { "content-type": "text/html" }); s.end("<p>fmc</p>"); });
  await new Promise(ok => server.listen(0, ok));
  const browser = await chromium.launch({ args: ["--enable-unsafe-webgpu", "--enable-features=Vulkan"] }), page = await browser.newPage();
  await page.goto("http://localhost:" + server.address().port + "/");
  if (await page.evaluate(() => !!navigator.gpu && navigator.gpu.requestAdapter().then(a => !!a))) gpu = await page.evaluate(onPage, input); else why = "no WebGPU adapter";
  await browser.close(); server.close();
} catch (e) { why = e.message.split("\n")[0]; }

const pct = (a, p) => { const s = Float64Array.from(a).sort(); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const out = { runs: N, activities: C.n, risks: C.rAtom.length, engineMs: +engineMs.toFixed(1), kernelInJsMs: +kernelJsMs.toFixed(1), kernelMatchesEngine };
if (gpu) {
  const f32 = gpu.out.filter((_, i) => i % 2 === 0), c32 = gpu.out.filter((_, i) => i % 2 === 1);
  let differ = 0, maxDays = 0, maxCost = 0; for (let r = 0; r < N; r++) { const d = Math.abs(f32[r] - js[r]); if (d) differ++; maxDays = Math.max(maxDays, d); maxCost = Math.max(maxCost, Math.abs(c32[r] - jsCost[r])); }
  out.gpu = { adapter: gpu.info, compileMs: +gpu.compileMs.toFixed(1), firstDispatchMs: +gpu.firstMs.toFixed(1), dispatchAndReadBackMs: +gpu.ms.toFixed(1),
    runsWhoseFinishDiffers: differ, shareDiffering: +(differ / N).toFixed(5), maxFinishDiffDays: maxDays, maxCostDiff: +maxCost.toFixed(2),
    p50: { f64: pct(js, 0.5), f32: pct(f32, 0.5) }, p80: { f64: pct(js, 0.8), f32: pct(f32, 0.8) }, meanCost: { f64: +(jsCost.reduce((a, b) => a + b) / N).toFixed(2), f32: +(c32.reduce((a, b) => a + b) / N).toFixed(2) } };
} else out.gpu = "not run: " + why;
console.log(JSON.stringify(out, null, 1));
