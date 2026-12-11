// Bloom's drawing: every creature and every speck of plankton a soft glowing point, added up (light on dark water).
// WebGPU where the browser has it: one instanced pipeline, and a compute pass that moves 40,000 specks of marine snow
// on the GPU through the same current; a 2D canvas with pre-made glow sprites where it hasn't.
const SNOW = 40000;
export const COLONY = [[0.23, 0.84, 0.92], [1.0, 0.31, 0.66], [0.95, 0.79, 0.3], [0.71, 0.55, 1.0], [0.49, 0.64, 1.0], [0.64, 0.67, 0.71]];   // TaskIAP's teal and pink first   // the designers' colours: identity, never a rank
// a creature's colour from its genes: each gene a hue (from its name) and a lightness; the colour is their average,
// so similar gene sets look alike and a gene spreading through the sea shows as its colour spreading
export function geneRGB(c) {
  if (c.rgb) return c.rgb; let x = 0, y = 0, l = 0; const gs = c.genes.length ? c.genes : ['none'];
  for (const t of gs) { let h = 7; for (const ch of t.replace(/[+-]$/, '')) h = (h * 31 + ch.charCodeAt(0)) % 100003; const a = (h % 360) * Math.PI / 180; x += Math.cos(a); y += Math.sin(a); l += 0.5 + (h % 5) / 20 }
  const hue = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360, sat = Math.min(1, Math.hypot(x, y) / gs.length + 0.35), lt = l / gs.length;
  const C = (1 - Math.abs(2 * lt - 1)) * sat, h6 = hue / 60, X = C * (1 - Math.abs(h6 % 2 - 1)), m = lt - C / 2, [r, g, b] = h6 < 1 ? [C, X, 0] : h6 < 2 ? [X, C, 0] : h6 < 3 ? [0, C, X] : h6 < 4 ? [0, X, C] : h6 < 5 ? [X, 0, C] : [C, 0, X];
  return c.rgb = [r + m + 0.12, g + m + 0.12, b + m + 0.12];   // a little lifted: glowing on dark water
}
// a species' colour: hues spread by the golden angle, so neighbours in the list never look alike
export function speciesRGB(sp) { const h = (sp * 137.508) % 360 / 60, c = 0.72, x = c * (1 - Math.abs(h % 2 - 1)), m = 0.28, [r, g, b] = h < 1 ? [c, x, 0] : h < 2 ? [x, c, 0] : h < 3 ? [0, c, x] : h < 4 ? [0, x, c] : h < 5 ? [x, 0, c] : [c, 0, x]; return [r + m, g + m, b + m] }
const FOOD = [[0.55, 0.85, 0.80], [0.85, 0.30, 0.35], [0.85, 0.5, 0.7], [0.85, 0.5, 0.7], [0.85, 0.5, 0.7], [0.85, 0.5, 0.7], [0.85, 0.5, 0.7], [0.85, 0.5, 0.7], [0.45, 0.8, 0.35], [0.5, 0.75, 0.3], [0.5, 0.42, 0.3]];   // plankton, carrion, a designer's dead, algae, moss, detritus

// what's drawn, packed: x, y, size, unused, r, g, b, a for each point (world units)
export function pack(world, out, rot = false) {   // rot: a tall screen shows the sea turned a quarter, so it fills it
  const A = world.A, L = world.combos.list; let k = 0;
  for (let i = 0; i < A.fn; i++) { const c = FOOD[A.ft[i]]; out.set([A.fx[i], A.fy[i], A.ft[i] ? 3.2 : 2.2, 0, c[0], c[1], c[2], A.ft[i] ? 0.3 : 0.22], k); k += 8 }
  for (const s of world.structures ?? []) { const f = Math.min(1, Math.max(0.2, 1 - s.age / 3000)); out.set([s.x, s.y, s.kind ? 9 : 14, 0, s.kind ? 0.75 : 0.9, s.kind ? 0.45 : 0.75, s.kind ? 0.95 : 0.5, 0.45 + 0.4 * f], k); k += 8 }   // reefs and traps: built things that outlast their builders
  for (let i = 0; i < A.n; i++) { if (!A.alive[i]) continue; const c = L[A.combo[i]], x = c.fx, col = A.col[i], b = world.tint === 'designer' ? COLONY[col] : world.tint === 'species' ? speciesRGB(A.sp[i]) : geneRGB(c);
    const h = 0, e = Math.min(1, Math.max(0.15, A.e[i])), w = c.wild && !c.broken ? 0.25 : 0;
    const r = b[0] + h * 0.25 + w, g = b[1] + (x.acid > 0 ? 0.2 : 0) - h * 0.1 + w, bl = b[2] + (x.lure > 0 ? 0.2 : 0) + h * 0.2 + w;
    const s = (6 + x.armour * 4 + (x.prick ? 1.5 : 0) + (x.lure > 0 ? 3 : 0)) * Math.sqrt(x.size);
    out.set([A.x[i], A.y[i], s, 0, r, g, bl, (x.disguise > 0 ? 0.6 : 1) * e * (x.lure < 0 ? 0.6 : 1)], k); k += 8 }
  if (rot) { const Wd = world.W ?? 1600; for (let o = 0; o < k; o += 8) { const x = out[o]; out[o] = out[o + 1]; out[o + 1] = Wd - x } }
  return k / 8;
}

// WebGPU unless ?canvas; when the device is lost (it is, after a few seconds, in the cloud machine's headless Chromium,
// whose WebGPU is software), lost(r) is told and gets the canvas instead, on a fresh element
// the top-down camera's ground: the one world's sea floor, shore and land, seen from above (drawn again only when the view changes)
import { heightAt } from './physics.js';
export function drawTerrain(canvas, view, W, H) {
  const cw = canvas.width, ch = canvas.height, key = [cw, ch, view.sx, view.ox, view.rot].join(); if (canvas.key === key) return; canvas.key = key;
  if (!canvas.watched) { canvas.watched = true; canvas.addEventListener('contextrestored', () => canvas.key = null) }   // a GPU reset clears a canvas drawn once: draw it again
  const g = canvas.getContext('2d', { willReadFrequently: true }), s = 4, w = Math.ceil(cw / s), hh = Math.ceil(ch / s), img = g.createImageData(w, hh), h = heightAt(W, H);
  for (let py = 0; py < hh; py++) for (let px = 0; px < w; px++) {
    const nx = (px * s + s / 2) / cw * 2 - 1, ny = 1 - (py * s + s / 2) / ch * 2, u = (nx - view.ox) / view.sx, v = (ny - view.oy) / view.sy, [x, y] = view.rot ? [W - v, u] : [u, v], o = (py * w + px) * 4;
    if (x < 0 || y < 0 || x > W || y > H) { img.data.set([8, 9, 13, 255], o); continue }
    const z = h(x, y); let c;
    if (z < 0) { const d = Math.min(1, -z / 6); c = [10 + 12 * (1 - d), 18 + 30 * (1 - d), 30 + 40 * (1 - d)] }   // deeper is darker
    else if (z < 0.6) c = [96, 92, 70];   // the shore
    else { const t = Math.min(1, z / 7); c = [70 + 30 * t, 74 + 20 * t, 52 + 18 * t] }   // land, paler up the hill
    img.data.set([c[0], c[1], c[2], 255], o) }
  const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = hh; tmp.getContext('2d').putImageData(img, 0, 0);
  g.imageSmoothingEnabled = true; g.clearRect(0, 0, cw, ch); g.drawImage(tmp, 0, 0, cw, ch);
}
export async function renderer(canvas, W, H, lost) {
  if (navigator.gpu && !/[?&]canvas/.test(location.search)) try { const r = await gpu(canvas, W, H, lost); if (r) return r } catch (e) { console.warn('WebGPU', e) }
  return flat(canvas, W, H);
}

const SHADER = `
struct U { scale : vec2f, off : vec2f, time : f32, pad : f32, world : vec2f };
@group(0) @binding(0) var<uniform> u : U;
struct V { @builtin(position) p : vec4f, @location(0) q : vec2f, @location(1) c : vec4f };
@vertex fn vs(@builtin(vertex_index) vi : u32, @location(0) a : vec4f, @location(1) c : vec4f) -> V {
  let corner = array<vec2f, 6>(vec2f(-1, -1), vec2f(1, -1), vec2f(-1, 1), vec2f(-1, 1), vec2f(1, -1), vec2f(1, 1))[vi];
  var o : V; let w = a.xy + corner * a.z;
  o.p = vec4f(w * u.scale + u.off, 0, 1); o.q = corner; o.c = c; return o;
}
@fragment fn fs(i : V) -> @location(0) vec4f {
  let d = dot(i.q, i.q); if (d > 1.0) { discard; }
  let core = exp(-d * 14.0); let halo = exp(-d * 3.2) * 0.35;
  let k = (core + halo) * i.c.a; return vec4f(i.c.rgb * k + vec3f(core * core * 0.5 * i.c.a), k);
}
struct P { a : vec4f, c : vec4f };
@group(0) @binding(1) var<storage, read_write> snow : array<P>;
@compute @workgroup_size(256) fn drift(@builtin(global_invocation_id) id : vec3u) {
  let i = id.x; if (i >= arrayLength(&snow)) { return; }
  var p = snow[i].a; let t = u.time;
  let v = vec2f(sin(p.y * 0.004 + t * 0.003) * 0.25 + cos(p.x * 0.0021 - t * 0.002) * 0.12, cos(p.x * 0.0035 + t * 0.0025) * 0.22);
  p.x = p.x + v.x * (0.4 + p.w); p.y = p.y + v.y * (0.4 + p.w) + 0.03;
  if (p.x < 0.0) { p.x = p.x + u.world.x; } if (p.x > u.world.x) { p.x = p.x - u.world.x; }
  if (p.y < 0.0) { p.y = p.y + u.world.y; } if (p.y > u.world.y) { p.y = p.y - u.world.y; }
  snow[i].a = p;
  let tw = 0.5 + 0.5 * sin(t * 0.05 + f32(i) * 1.7);
  snow[i].c = vec4f(0.45, 0.6, 0.9, 0.05 + 0.07 * tw);
}`;

export async function gpu(canvas, W, H, lost) {
  const adapter = await navigator.gpu.requestAdapter(); if (!adapter) return null;
  const hold = globalThis.bloomGPU = { gpu: navigator.gpu, adapter };   // held: Chromium here drops the device when nothing holds them
  const dev = await adapter.requestDevice(), ctx = canvas.getContext('webgpu'), fmt = navigator.gpu.getPreferredCanvasFormat();
  hold.dev = dev; hold.ctx = ctx; ctx.configure({ device: dev, format: fmt, alphaMode: 'premultiplied' });
  dev.pushErrorScope('validation'); const mod = dev.createShaderModule({ code: SHADER });
  const bgl = dev.createBindGroupLayout({ entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } }] });
  const cgl = dev.createBindGroupLayout({ entries: [{ binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } }, { binding: 1, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } }] });
  const layout = { arrayStride: 32, stepMode: 'instance', attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x4' }, { shaderLocation: 1, offset: 16, format: 'float32x4' }] };
  const add = { color: { srcFactor: 'one', dstFactor: 'one', operation: 'add' }, alpha: { srcFactor: 'one', dstFactor: 'one', operation: 'add' } };
  const pipe = dev.createRenderPipeline({ layout: dev.createPipelineLayout({ bindGroupLayouts: [bgl] }), vertex: { module: mod, entryPoint: 'vs', buffers: [layout] },
    fragment: { module: mod, entryPoint: 'fs', targets: [{ format: fmt, blend: add }] }, primitive: { topology: 'triangle-list' } });
  const comp = dev.createComputePipeline({ layout: dev.createPipelineLayout({ bindGroupLayouts: [cgl] }), compute: { module: mod, entryPoint: 'drift' } });
  { const e = await dev.popErrorScope(); if (e) { console.warn('WebGPU refused', e.message); return null } }   // anything WebGPU refused: the canvas instead
  const ubuf = dev.createBuffer({ size: 32, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const MAXP = 30000, inst = dev.createBuffer({ size: MAXP * 32, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
  const snow = dev.createBuffer({ size: SNOW * 32, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
  { const s = new Float32Array(SNOW * 8); for (let i = 0; i < SNOW; i++) s.set([Math.random() * W, Math.random() * H, 0.7 + Math.random() * 1.1, Math.random() * 0.8, 0.4, 0.6, 0.9, 0.08], i * 8); dev.queue.writeBuffer(snow, 0, s) }
  const bg = dev.createBindGroup({ layout: bgl, entries: [{ binding: 0, resource: { buffer: ubuf } }] });
  const cg = dev.createBindGroup({ layout: cgl, entries: [{ binding: 0, resource: { buffer: ubuf } }, { binding: 1, resource: { buffer: snow } }] });
  const data = new Float32Array(MAXP * 8);
  dev.lost.then(i => { console.warn('WebGPU lost:', i.message); if (lost) { const c = canvas.cloneNode(); canvas.replaceWith(c); lost(flat(c, W, H, 'WebGPU lost, so ')) } });
  return { kind: 'WebGPU', snow: SNOW, draw(world, view, time) {
    const n = Math.min(MAXP, pack(world, data, view.rot));
    dev.queue.writeBuffer(ubuf, 0, new Float32Array([view.sx, view.sy, view.ox, view.oy, time, 0, view.rot ? H : W, view.rot ? W : H]));
    dev.queue.writeBuffer(inst, 0, data, 0, n * 8);
    const enc = dev.createCommandEncoder(), cp = enc.beginComputePass(); cp.setPipeline(comp); cp.setBindGroup(0, cg); cp.dispatchWorkgroups(Math.ceil(SNOW / 256)); cp.end();
    const rp = enc.beginRenderPass({ colorAttachments: [{ view: ctx.getCurrentTexture().createView(), clearValue: { r: 0, g: 0, b: 0, a: 0 }, loadOp: 'clear', storeOp: 'store' }] });
    rp.setPipeline(pipe); rp.setBindGroup(0, bg); rp.setVertexBuffer(0, snow); rp.draw(6, SNOW); rp.setVertexBuffer(0, inst); rp.draw(6, n); rp.end();
    dev.queue.submit([enc.finish()]); return n;
  } };
}

export function flat(canvas, W, H, why = '') {   // the 2D fallback: glow sprites drawn with 'lighter', a few thousand specks of snow moved here
  const g = canvas.getContext('2d'), sprites = new Map(), data = new Float32Array(30000 * 8);
  const sprite = (r, gg, b) => { const key = Math.max(0, r * 8 | 0) * 4096 + Math.max(0, gg * 8 | 0) * 64 + Math.max(0, b * 8 | 0); let s = sprites.get(key); if (s) return s;   // a number for a key: no text made a creature
    s = document.createElement('canvas'); s.width = s.height = 32; const x = s.getContext('2d'), grad = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    const c = a => `rgba(${Math.min(255, r * 255) | 0},${Math.min(255, gg * 255) | 0},${Math.min(255, b * 255) | 0},${a})`;
    grad.addColorStop(0, 'rgba(255,255,255,0.9)'); grad.addColorStop(0.12, c(0.9)); grad.addColorStop(0.4, c(0.25)); grad.addColorStop(1, c(0)); x.fillStyle = grad; x.fillRect(0, 0, 32, 32); sprites.set(key, s); return s };
  const snow = Array.from({ length: 2500 }, () => [Math.random() * W, Math.random() * H, Math.random()]);
  return { kind: why + '2D canvas', snow: snow.length, draw(world, view, time) {
    const n = pack(world, data, view.rot), cw = canvas.width, ch = canvas.height, px = x => (x * view.sx + view.ox + 1) / 2 * cw, py = y => (1 - (y * view.sy + view.oy)) / 2 * ch, k = view.sx * cw / 2;
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cw, ch);   // the terrain shows through from below
    g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(115,150,230,0.35)';
    const sp = new Path2D(); for (const s of snow) { s[0] = (s[0] + Math.sin(s[1] * 0.004 + time * 0.003) * 0.3 + W) % W; s[1] = (s[1] + 0.05 + s[2] * 0.1) % H; sp.rect(px(s[0]), py(s[1]), 1, 1) } g.fill(sp);   // batched: one fill for the snow,
    const food = new Path2D(), dead = new Path2D(); let alpha = -1;   // one for each kind of speck,
    for (let i = 0; i < n; i++) { const o = i * 8, a = data[o + 7]; if (a < 0.03) continue;
      if (a < 0.4) { (data[o + 4] > 0.7 ? dead : food).rect(px(data[o]) - 1, py(data[o + 1]) - 1, 2, 2); continue }   // plankton: a speck
      const r = data[o + 2] * k * 1.1, q = Math.min(8, Math.round(a * 1.3 * 8)) / 8;   // and the glow's strength in eight steps, set only when it changes
      if (q !== alpha) g.globalAlpha = alpha = q; g.drawImage(sprite(data[o + 4], data[o + 5], data[o + 6]), px(data[o]) - r, py(data[o + 1]) - r, r * 2, r * 2) }
    g.globalAlpha = 0.5; g.fillStyle = '#8cd9cc'; g.fill(food); g.fillStyle = '#d94d59'; g.fill(dead);
    g.globalAlpha = 1; return n;
  } };
}
