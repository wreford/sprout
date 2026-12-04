// The Monte Carlo at scale (perf/): a made-up network, built here from a seed, and one forward pass per iteration,
// timed in plain JS and on the GPU (WebGPU compute, one thread per iteration). The draws are engine/fmc.js's: a hash
// of seed, constraint, iteration and slot (decision 15), so both give the same finishes for the same iteration in any
// order or batch, and the GPU's are checked against JS's.
import { u, tri, SLOT, hashId } from "../engine/fmc.js";
const SEED = 2026, K = n => n.toLocaleString("en-CA"), WIDE = 1000;
const checked = (what, ok, note) => [what, 0, 1, `${ok ? "passed" : "FAILED"}: ${note}`, "check", !!ok];
const q = (a, p) => { const s = Float64Array.from(a).sort(); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };

// WIDE chains side by side; each constraint follows the one before it in its chain and one other within the last three
// layers, so every link goes from a lower index to a higher one (already in order). Durations are whole working days:
// most likely 1 to 20, fastest 0.8 times that, slowest 1.6 times. Columns are typed arrays; links are CSR (each
// constraint's predecessors at pred[off[i]] to pred[off[i + 1]]).
export function network(n) {
  const D = new Float32Array(3 * n), atom = new Uint32Array(n), off = new Int32Array(n + 1), pred = new Int32Array(2 * n); let e = 0;
  for (let i = 0; i < n; i++) {
    const m = 1 + Math.floor(u(SEED, i, -1, 10) * 20); D[3 * i] = Math.round(0.8 * m); D[3 * i + 1] = m; D[3 * i + 2] = Math.ceil(1.6 * m); atom[i] = hashId("c" + i);
    off[i] = e; if (i < WIDE) continue;
    const j = i - 1 - Math.floor(u(SEED, i, -1, 11) * Math.min(i, 3 * WIDE)); pred[e++] = i - WIDE; if (j !== i - WIDE) pred[e++] = j;
  }
  off[n] = e; return { n, D, atom, off, pred: pred.slice(0, e) };
}
const bytes = N => N.D.byteLength + N.atom.byteLength + N.off.byteLength + N.pred.byteLength;

// one iteration: each constraint's early finish is its predecessors' latest finish plus its drawn length; the project's is the latest
export function forward({ n, D, atom, off, pred }, r, f) { let end = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (let j = off[i]; j < off[i + 1]; j++) if (f[pred[j]] > s) s = f[pred[j]];
    const v = s + tri(D[3 * i], D[3 * i + 1], D[3 * i + 2], u(SEED, atom[i], r, SLOT.length)); f[i] = v; if (v > end) end = v; }
  return end; }

// the same pass in WGSL: the hash as unsigned 32-bit integer math (wrapping multiplies, as Math.imul), the rest in f32.
// Each thread is one iteration; its finishes sit at f[i * batch + t], so a batch's threads read side by side.
const WGSL = `struct P { base: u32, total: u32, n: u32, batch: u32 }
@group(0) @binding(0) var<uniform> p: P;
@group(0) @binding(1) var<storage, read> d: array<f32>;
@group(0) @binding(2) var<storage, read> atom: array<u32>;
@group(0) @binding(3) var<storage, read> off: array<u32>;
@group(0) @binding(4) var<storage, read> pred: array<u32>;
@group(0) @binding(5) var<storage, read_write> f: array<f32>;
@group(0) @binding(6) var<storage, read_write> out: array<f32>;
fn fmix(x: u32) -> u32 { var h = x; h ^= h >> 16u; h *= 0x85ebca6bu; h ^= h >> 13u; h *= 0xc2b2ae35u; h ^= h >> 16u; return h; }
fn tri(a: f32, m: f32, b: f32, x: f32) -> f32 { if (b <= a) { return m; } let c = (m - a) / (b - a);
  if (x < c) { return a + sqrt(x * (b - a) * (m - a)); } return b - sqrt((1.0 - x) * (b - a) * (b - m)); }
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  let t = g.x; let run = p.base + t; if (t >= p.batch || run >= p.total) { return; }
  let h0 = fmix(${SEED}u + 0x9e3779b9u); let hr = (run + 1u) * 0x27d4eb2du; var end = 0.0;
  for (var i = 0u; i < p.n; i++) {
    var s = 0.0; for (var j = off[i]; j < off[i + 1u]; j++) { s = max(s, f[pred[j] * p.batch + t]); }
    let h = fmix(fmix(fmix(h0 ^ atom[i]) ^ hr) ^ ${(SLOT.length + 1) * 0x165667b1 >>> 0}u);
    let v = s + tri(d[3u * i], d[3u * i + 1u], d[3u * i + 2u], (f32(h) + 0.5) / 4294967296.0);
    f[i * p.batch + t] = v; end = max(end, v);
  }
  out[run] = end;
}`;

// runs iterations on the GPU in batches small enough for one batch's finishes (at most 128 MB); only the finishes come back
async function gpu(N, runs) {
  const t0 = performance.now(), ad = navigator.gpu && await navigator.gpu.requestAdapter(); if (!ad) return null;
  const dev = await ad.requestDevice(), cap = Math.min(dev.limits.maxStorageBufferBindingSize, dev.limits.maxBufferSize, 128 * 2 ** 20);
  let batch = 1024; while (batch > 64 && batch * N.n * 4 > cap) batch >>= 1;
  const pipe = await dev.createComputePipelineAsync({ layout: "auto", compute: { module: dev.createShaderModule({ code: WGSL }), entryPoint: "main" } }), setup = performance.now() - t0;
  const S = GPUBufferUsage, t1 = performance.now(), made = [];
  const buf = (size, usage, from) => { const b = dev.createBuffer({ size, usage, mappedAtCreation: !!from }); if (from) { new from.constructor(b.getMappedRange()).set(from); b.unmap(); } made.push(b); return b; };
  const P = buf(16, S.UNIFORM | S.COPY_DST), out = buf(runs * 4, S.STORAGE | S.COPY_SRC), back = buf(runs * 4, S.MAP_READ | S.COPY_DST);
  const group = dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [P, buf(N.D.byteLength, S.STORAGE, N.D), buf(N.atom.byteLength, S.STORAGE, N.atom),
    buf(N.off.byteLength, S.STORAGE, N.off), buf(N.pred.byteLength, S.STORAGE, N.pred), buf(batch * N.n * 4, S.STORAGE), out].map((buffer, binding) => ({ binding, resource: { buffer } })) });
  try {
    for (let base = 0; base < runs; base += batch) {
      dev.queue.writeBuffer(P, 0, new Uint32Array([base, runs, N.n, batch]));
      const enc = dev.createCommandEncoder(), pass = enc.beginComputePass(); pass.setPipeline(pipe); pass.setBindGroup(0, group); pass.dispatchWorkgroups(batch / 64); pass.end();
      if (base + batch >= runs) enc.copyBufferToBuffer(out, 0, back, 0, runs * 4);
      dev.queue.submit([enc.finish()]);
    }
    await back.mapAsync(GPUMapMode.READ); const ends = new Float32Array(back.getMappedRange().slice(0));
    return { ends, ms: performance.now() - t1, setup, batch, name: (ad.info && (ad.info.description || ad.info.vendor || ad.info.architecture)) || "adapter" };
  } finally { made.forEach(b => b.destroy()); dev.destroy(); }
}

// the rows, sent as they come: the network, JS (up to 200 iterations or 1 s), the GPU (all the iterations), the checks
export async function scale(small, send) {
  const n = small ? 5000 : 50000, runs = small ? 1000 : 10000;
  let t = performance.now(); const N = network(n); t = performance.now() - t;
  send([[`Synthetic network: ${K(n)} constraints, ${K(N.pred.length)} links`, t, n, `made up from a seed; ${K(bytes(N))} bytes in typed arrays (durations, ids, links as CSR)`, "time"]]);
  const f = new Float64Array(n), js = []; t = performance.now();
  for (let r = 0; r < 200 && performance.now() - t < 1000; r++) js.push(forward(N, r, f));
  t = performance.now() - t;
  send([[`Monte Carlo in plain JS, ${K(n)} constraints`, t, js.length, `${K(js.length)} iterations timed; ${K(runs)} would take about ${(runs * t / js.length / 1000).toFixed(1)} s`, "time"]]);
  let G = null; try { G = await gpu(N, runs); } catch (e) { return [checked("Monte Carlo on WebGPU", false, e.message || String(e))]; }
  if (!G) return [["Monte Carlo on WebGPU", 0, 0, "no: no WebGPU adapter in this worker; the JS rows still ran", "cap", false]];
  let worst = 0; js.forEach((v, r) => { worst = Math.max(worst, Math.abs(v - G.ends[r])); });
  const d = v => v.toLocaleString("en-CA", { maximumFractionDigits: 1 });
  return [[`Monte Carlo on WebGPU, ${K(runs)} iterations`, G.ms, runs, `${G.name}; batches of ${K(G.batch)}, one thread per iteration; set-up ${Math.round(G.setup)} ms more`, "time"],
    checked("The GPU's finishes equal JS's", worst <= 0.01, `iterations 0 to ${js.length - 1}, largest difference ${worst.toFixed(4)} working days (f32 against f64)`),
    [`Project finish, working days`, 0, 0, `GPU, ${K(runs)} iterations: P50 ${d(q(G.ends, 0.5))}, P80 ${d(q(G.ends, 0.8))}; JS, first ${js.length}: P50 ${d(q(js, 0.5))}, P80 ${d(q(js, 0.8))}`, "cap", true]];
}
