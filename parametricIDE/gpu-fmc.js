// FMC on the GPU (WebGPU): the forecast's runs, one GPU thread each, in batches. The same plan the CPU runs (compilePlan
// in schedule.js), the same model of a run (triangular lengths, drivers drawn once a run, risks firing once a run, links
// worked forward); its own random numbers (a PCG hash per run), so its answers agree with the CPU's statistically, not
// draw for draw. Used for big run counts (100,000), where the CPU would take seconds. null when there is no GPU, or a
// plan it can't hold (more than 24 schedule drivers or 64 risks), and the caller falls back to the CPU.
import { compilePlan, workDayAt, workdays } from "./schedule.js";

const WGSL = `
struct Params { n : u32, runs : u32, base : u32, seed : u32, nd : u32, nr : u32, oRows : u32, oLinkFrom : u32, oLinks : u32, oDrivers : u32, oRiskFrom : u32, oRiskIdx : u32, oRisks : u32, pad0 : u32, pad1 : u32, pad2 : u32 };
@group(0) @binding(0) var<uniform> P : Params;
@group(0) @binding(1) var<storage, read> D : array<f32>;
@group(0) @binding(2) var<storage, read_write> W : array<f32>;
@group(0) @binding(3) var<storage, read_write> O : array<vec2<f32>>;
var<private> state : u32;
fn rnd() -> f32 {
  state = state * 747796405u + 2891336453u;
  var w = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u; w = (w >> 22u) ^ w;
  return f32(w >> 8u) / 16777216.0;
}
fn tri(a : f32, m : f32, b : f32) -> f32 {
  if (b <= a) { return m; }
  let u = rnd(); let c = (m - a) / (b - a);
  if (u < c) { return a + sqrt(u * (b - a) * (m - a)); }
  return b - sqrt((1.0 - u) * (b - a) * (b - m));
}
fn u(i : u32) -> u32 { return u32(D[i]); }
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid : vec3<u32>) {
  let r = gid.x; if (r >= P.runs) { return; }
  state = ((P.base + r) * 2654435761u) ^ P.seed; _ = rnd(); _ = rnd();
  var ms : array<f32, 24>; var fired : array<f32, 64>; var share : array<f32, 64>;
  for (var k = 0u; k < P.nd; k++) { let o = P.oDrivers + k * 4u; let ch = D[o];
    if (ch >= 1.0 || rnd() < ch) { ms[k] = tri(D[o + 1u], D[o + 2u], D[o + 3u]); } else { ms[k] = 1.0; } }
  for (var k = 0u; k < P.nr; k++) { if (rnd() < D[P.oRisks + k * 4u]) { fired[k] = 1.0; } else { fired[k] = 0.0; } }
  for (var k = 0u; k < P.nr; k++) { share[k] = rnd(); }
  let off = r * P.n * 2u; var endv = -1.0e30; var last = 0.0;
  for (var i = 0u; i < P.n; i++) {
    let ro = P.oRows + i * 5u; let mask = u(ro + 4u);
    var extra = 0.0;
    for (var x = u(P.oRiskFrom + i); x < u(P.oRiskFrom + i + 1u); x++) { let k = u(P.oRiskIdx + x); if (fired[k] > 0.5) { let q = P.oRisks + k * 4u; extra += D[q + 3u] * (D[q + 1u] + share[k] * (D[q + 2u] - D[q + 1u])); } }
    var stretch = 1.0; for (var k = 0u; k < P.nd; k++) { if (((mask >> k) & 1u) == 1u) { stretch *= ms[k]; } }
    let len = max(1.0, round(tri(D[ro], D[ro + 1u], D[ro + 2u]) * stretch + extra));
    var sv = D[ro + 3u];
    for (var x = u(P.oLinkFrom + i); x < u(P.oLinkFrom + i + 1u); x++) {
      let lo = P.oLinks + x * 3u; let q = u(lo); let kind = u(lo + 1u); let lag = D[lo + 2u]; var v = 0.0;
      if (kind == 4u) { v = lag; }
      else if (kind == 1u) { v = W[off + q * 2u] + lag; }
      else if (kind == 2u) { v = W[off + q * 2u + 1u] + lag - len + 1.0; }
      else if (kind == 3u) { v = W[off + q * 2u] + lag - len + 1.0; }
      else { v = W[off + q * 2u + 1u] + 1.0 + lag; }
      if (v > sv) { sv = v; }
    }
    W[off + i * 2u] = sv; W[off + i * 2u + 1u] = sv + len - 1.0;
    if (sv + len - 1.0 > endv) { endv = sv + len - 1.0; last = f32(i); }
  }
  O[r] = vec2<f32>(endv, last);
}`;

let gpu = null;
async function device() {
  if (gpu) return gpu;
  if (typeof navigator === "undefined" || !navigator.gpu) return (gpu = { none: "this browser has no WebGPU" });
  const adapter = await navigator.gpu.requestAdapter(); if (!adapter) return (gpu = { none: "no GPU adapter" });
  const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: Math.min(adapter.limits.maxStorageBufferBindingSize, 1 << 30), maxBufferSize: Math.min(adapter.limits.maxBufferSize, 1 << 30) } });
  const module = dev.createShaderModule({ code: WGSL });
  const pipeline = await dev.createComputePipelineAsync({ layout: "auto", compute: { module, entryPoint: "main" } });
  return (gpu = { dev, pipeline, limits: dev.limits, adapter: (adapter.info && adapter.info.description) || "GPU" });
}
export async function gpuAvailable() { const g = await device(); return !g.none; }

export async function gpuForecast(pl, runs = 100000, seed = 1) {
  const g = await device(); if (g.none) return null;
  const C = compilePlan(pl), { n, A, M, B, S0, linkFrom, LQ, LK, LL, drivers, risks, schedDrivers, drows, rowRisks } = C;
  if (schedDrivers.length > 24 || risks.length > 64) return null;
  // the plan packed into one array of floats (indices and day numbers stay exact as floats below 2^24)
  const masks = new Uint32Array(n); schedDrivers.forEach((di, k) => { const on = drows[k]; if (!on) for (let i = 0; i < n; i++) masks[i] |= 1 << k; else for (const i of on) masks[i] |= 1 << k; });
  const riskFrom = [0], riskIdx = []; for (let i = 0; i < n; i++) { for (const k of rowRisks[i]) riskIdx.push(k); riskFrom.push(riskIdx.length); }
  const parts = [], offset = []; let len = 0; const put = arr => { offset.push(len); parts.push(arr); len += arr.length; };
  const rowsArr = new Float32Array(n * 5); for (let i = 0; i < n; i++) rowsArr.set([A[i], M[i], B[i], S0[i], masks[i]], i * 5);
  const links = new Float32Array(LQ.length * 3); for (let x = 0; x < LQ.length; x++) links.set([Math.max(0, LQ[x]), LK[x], LL[x]], x * 3);
  const drv = new Float32Array(Math.max(1, schedDrivers.length) * 4); schedDrivers.forEach((di, k) => { const d = drivers[di]; drv.set([d.chance ?? 1, d.stretch[0], d.stretch[1], d.stretch[2]], k * 4); });
  const rk = new Float32Array(Math.max(1, risks.length) * 4); risks.forEach((k, i) => rk.set([k.chance, k.days ? k.days[0] : 0, k.days ? k.days[1] : 0, k.saves ? -1 : 1], i * 4));
  put(rowsArr); put(Float32Array.from(linkFrom)); put(links.length ? links : new Float32Array(3)); put(drv); put(Float32Array.from(riskFrom)); put(riskIdx.length ? Float32Array.from(riskIdx) : new Float32Array(1)); put(rk);
  const data = new Float32Array(len); let at = 0; for (const p of parts) { data.set(p, at); at += p.length; }
  const { dev, pipeline } = g;
  const batch = Math.max(64, Math.min(runs, Math.floor(Math.min(g.limits.maxStorageBufferBindingSize, 256 << 20) / (n * 2 * 4)) & ~63));
  const dataBuf = dev.createBuffer({ size: data.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST }); dev.queue.writeBuffer(dataBuf, 0, data);
  const workBuf = dev.createBuffer({ size: batch * n * 2 * 4, usage: GPUBufferUsage.STORAGE });
  const outBuf = dev.createBuffer({ size: batch * 8, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
  const readBuf = dev.createBuffer({ size: batch * 8, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
  const paramBuf = dev.createBuffer({ size: 64, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const bind = dev.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: paramBuf } }, { binding: 1, resource: { buffer: dataBuf } }, { binding: 2, resource: { buffer: workBuf } }, { binding: 3, resource: { buffer: outBuf } }] });
  const finishes = new Float64Array(runs), critical = new Int32Array(n);
  try {
    for (let base = 0; base < runs; base += batch) {
      const count = Math.min(batch, runs - base);
      dev.queue.writeBuffer(paramBuf, 0, new Uint32Array([n, count, base, seed >>> 0, schedDrivers.length, risks.length, ...offset, 0, 0, 0]));
      const enc = dev.createCommandEncoder(), pass = enc.beginComputePass(); pass.setPipeline(pipeline); pass.setBindGroup(0, bind); pass.dispatchWorkgroups(Math.ceil(count / 64)); pass.end();
      enc.copyBufferToBuffer(outBuf, 0, readBuf, 0, count * 8); dev.queue.submit([enc.finish()]);
      await readBuf.mapAsync(GPUMapMode.READ, 0, count * 8); const got = new Float32Array(readBuf.getMappedRange(0, count * 8).slice(0)); readBuf.unmap();
      for (let r = 0; r < count; r++) { finishes[base + r] = got[r * 2]; critical[got[r * 2 + 1]]++; }
    }
  } finally { for (const b of [dataBuf, workBuf, outBuf, readBuf, paramBuf]) b.destroy(); }
  const sorted = finishes.slice().sort(), q = x => workDayAt(sorted[Math.min(runs - 1, Math.floor(x * runs))]);
  const planned = Math.max(...pl.rows.map(p => p.finish)), plannedWD = workdays(planned); let onTime = 0; for (const f of sorted) if (f <= plannedWD) onTime++;
  const spread = new Map(); for (let r = 0; r < runs;) { let k = r; while (k < runs && sorted[k] === sorted[r]) k++; spread.set(workDayAt(sorted[r]), k - r); r = k; }
  return { runs, p10: q(0.1), p50: q(0.5), p80: q(0.8), p90: q(0.9), planned, onTime: onTime / runs, spread: [...spread].sort((a, b) => a[0] - b[0]), gpu: g.adapter, cost: null };
}
