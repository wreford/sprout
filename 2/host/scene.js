// 3D for any page, through one door (decision 143): three.js (MIT, r187) is the one copy in parametricIDE/vendor with its
// LICENSE beside it, and the two addons used here (OrbitControls, Water) are in engine/vendor/three with theirs. A page
// asks for what it needs in its own words: a scene on an element with a sky, the sun, soft shadows, water and tone
// mapping; pieces made from a model element's solids, each solid drawn as a kind of material (glass, a podium, concrete,
// fill, stone, runway, helipad, solar, white, pipe); each piece's state (hidden, a ghost, rising to a fraction along an
// axis, its skin following below a tower's frame, built, held with how many open items, painted, picked, a crane on it);
// the shore's land and a city on it; scenery a page draws for scale (the ground's roads, trees, boxes and traffic); a tap
// that names the piece; resize and dispose. Swapping three.js for something else later is rewriting this file alone.
// Site metres in (x east, y north, z up; a solid is a box [x0, x1, y0, y1, z0, z1] or a beam {from, to, size}), as the
// model publishes them (2/demo/harbour-island.js). Full quality first: the only fallbacks are by what the device can do
// (no WebGL 2: a plain message; frames that take too long while the view moves: fewer pixels until it stops, the frame
// at rest always at the screen's full pixels). Drawn only when something changes, never while hidden or off screen.
// Fast to the first frame: each piece's solids drawn as one per look, few shaders (the plain parts share the pieces'),
// and the textures and shaders made while the page waits for its facts. The colours here are what things look like
// (sky, water, glass, steel, a crane's yellow), never a status: a status colour comes from the page, from the kit.
// Three looks, the reader's choice kept in this browser for every page (decision 151): stylized (the default), banded
// light on a few bright flat colours, dark edges, crisp shadows, calm flat water; blueprint, pale lines on a deep blue
// ground with a grid, no shadows; detailed, the textured look above. Every surface is made from what it is, in the look.
import * as THREE from '../../parametricIDE/vendor/three.min.js';
import { OrbitControls } from '../../engine/vendor/three/OrbitControls.js';
import { Water } from '../../engine/vendor/three/Water.js';

const V = (x, y, z) => new THREE.Vector3(x, z, -y);   // site metres to three's (x east, y up, z south), as Xtrůd's viewport
const RAD = Math.PI / 180;
// a seeded draw, so the textures and the scenery are the same on every visit
export const seeded = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296 };

// ---- textures, drawn once on a canvas
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c }
const grey = v => `rgb(${v | 0} ${v | 0} ${v | 0})`, rgb = (r, g, b) => `rgb(${r | 0} ${g | 0} ${b | 0})`;
// speckles: many small grey squares, each partly see-through, as fillRect draws them (each pixel by how much of it the
// square covers) but written straight into the pixels: thousands of fillRect calls were most of the textures' time
function speckle(g, w, h, base, spread, n, r, seed) { const rnd = seeded(seed), px = new Float32Array(w * h).fill(base | 0);
  for (let i = 0; i < n; i++) { const v = Math.max(0, Math.min(255, base + (rnd() - 0.5) * spread)) | 0, a = 0.3 + rnd() * 0.5, s = r * (0.3 + rnd()), x0 = rnd() * w, y0 = rnd() * h, x1 = x0 + s, y1 = y0 + s;
    for (let y = Math.floor(y0); y < Math.min(h, Math.ceil(y1)); y++) { const cy = Math.min(y + 1, y1) - Math.max(y, y0);
      for (let x = Math.floor(x0); x < Math.min(w, Math.ceil(x1)); x++) { const j = y * w + x; px[j] += (v - px[j]) * a * cy * (Math.min(x + 1, x1) - Math.max(x, x0)) } } }
  const img = g.createImageData(w, h); for (let j = 0; j < w * h; j++) { img.data[4 * j] = img.data[4 * j + 1] = img.data[4 * j + 2] = Math.round(px[j]); img.data[4 * j + 3] = 255 } g.putImageData(img, 0, 0) }
function soft(g, w, h, n, r, a, seed) { const rnd = seeded(seed);   // large, faint light and dark patches that tile
  for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, s = r * (0.5 + rnd()), dark = rnd() < 0.5, k = g.createRadialGradient(x, y, 0, x, y, s);
    k.addColorStop(0, dark ? `rgb(0 0 0 / ${a})` : `rgb(255 255 255 / ${a})`); k.addColorStop(1, 'rgb(0 0 0 / 0)'); g.fillStyle = k;
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) g.fillRect(x - s + dx, y - s + dy, 2 * s, 2 * s) } }
// a curtain wall: 16 panels of 1.5 m by 16 floors of 3.6 m, in four maps drawn on one plan: the colour (vision glass, a
// spandrel at each slab, mullions), the surface (roughness in green, metalness in blue), each panel's slight tilt (so the
// sky's reflection breaks up panel by panel, as real glass does) and the suites lit inside
function wall(seed) {
  const N = 16, S = 1024, P = S / N, rnd = seeded(seed), panels = [];
  for (let f = 0; f < N; f++) { let lit = 0; for (let p = 0; p < N; p++) { if (lit <= 0 && rnd() < 0.05) lit = 2 + Math.floor(rnd() * 3); panels.push({ f, p, v: rnd(), tx: rnd() - 0.5, ty: rnd() - 0.5, lit: lit-- > 0 ? 0.55 + rnd() * 0.45 : 0 }) } }
  const spandrel = (g, c) => { g.fillStyle = c; for (let f = 0; f < N; f++) g.fillRect(0, f * P + P * 0.74, S, P * 0.26) };
  const frames = (g, c) => { g.fillStyle = c; for (let p = 0; p <= N; p++) g.fillRect(p * P - 2, 0, 4, S); for (let f = 0; f <= N; f++) g.fillRect(0, f * P - 1.5, S, 3) };
  return {
    map: canvas(S, S, g => { for (const q of panels) { g.fillStyle = grey(176 + q.v * 60); g.fillRect(q.p * P, q.f * P, P, P) } spandrel(g, grey(132)); frames(g, grey(98)) }),
    surface: canvas(S, S, g => { for (const q of panels) { g.fillStyle = rgb(0, 10 + q.v * 26, 250); g.fillRect(q.p * P, q.f * P, P, P) } spandrel(g, rgb(0, 120, 70)); frames(g, rgb(0, 90, 200)) }),
    normal: canvas(S, S, g => { for (const q of panels) { g.fillStyle = rgb(128 + q.tx * 14, 128 + q.ty * 14, 255); g.fillRect(q.p * P, q.f * P, P, P) } spandrel(g, rgb(128, 128, 255)); frames(g, rgb(128, 128, 255)) }),
    lit: canvas(S, S, g => { g.fillStyle = '#000'; g.fillRect(0, 0, S, S); for (const q of panels) if (q.lit) { g.fillStyle = rgb(255 * q.lit, 196 * q.lit, 128 * q.lit); g.fillRect(q.p * P + 3, q.f * P + 3, P - 6, P * 0.74 - 6) } }),
  };
}
const TEX = {
  // a tower's structure going up, before its glass: slab edges at each 3.6 m floor, columns every 6 m, the open floors dark
  frame: () => canvas(512, 512, (g, w, h) => { const rnd = seeded(5), fh = h / 8; g.fillStyle = grey(44); g.fillRect(0, 0, w, h);
    for (let f = 0; f < 8; f++) { const k = g.createLinearGradient(0, f * fh, 0, (f + 1) * fh); k.addColorStop(0, grey(30)); k.addColorStop(1, grey(64)); g.fillStyle = k; g.fillRect(0, f * fh, w, fh) }
    g.fillStyle = grey(150); for (let x = 0; x < w; x += w / 4) g.fillRect(x + 4, 0, 14, h);
    g.fillStyle = grey(206); for (let f = 0; f < 8; f++) g.fillRect(0, f * fh, w, fh * 0.13);
    for (let i = 0; i < 40; i++) { g.fillStyle = grey(120 + rnd() * 60); g.fillRect(rnd() * w, Math.floor(rnd() * 8) * fh + fh * 0.13, 3, fh * 0.87) } }),
  // a podium: a 6 m storefront of glass at grade, precast above with ribbon windows, 4.75 m floors
  podium: () => canvas(512, 1024, (g, w, h) => { const m = h / 25; speckle(g, w, h, 214, 18, 3000, 2, 81);
    g.fillStyle = grey(52); g.fillRect(0, h - 6 * m, w, 6 * m); g.fillStyle = grey(120); for (let x = 0; x <= w; x += w / 4) g.fillRect(x - 3, h - 6 * m, 6, 6 * m); g.fillRect(0, h - 6 * m, w, 5);
    for (let f = 0; f < 4; f++) { const y = h - 6 * m - (f + 1) * 4.75 * m; g.fillStyle = grey(60); g.fillRect(0, y + 1.4 * m, w, 2 * m); g.fillStyle = grey(150); for (let x = 0; x <= w; x += w / 8) g.fillRect(x - 2, y + 1.4 * m, 4, 2 * m) } }),
  concrete: () => canvas(256, 256, (g, w, h) => { speckle(g, w, h, 206, 28, 4000, 2, 11); soft(g, w, h, 16, 60, 0.05, 12); g.fillStyle = grey(160); g.globalAlpha = 0.45; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 1.5); g.globalAlpha = 1 }),
  fill: () => canvas(512, 512, (g, w, h) => { speckle(g, w, h, 214, 34, 26000, 1.6, 21); soft(g, w, h, 40, 110, 0.035, 22) }),
  // armour stone: rounded rocks, each its own grey, in the shadow between them
  stone: () => canvas(256, 256, (g, w, h) => { const rnd = seeded(31); g.fillStyle = grey(58); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, r = 7 + rnd() * 11, v = 118 + rnd() * 80;   // each rock and its copies over the edges (those off the tile skipped, their draws still taken)
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const ry = r * (0.7 + rnd() * 0.3), turn = rnd() * 3; if (x + dx + r < 0 || x + dx - r > w || y + dy + r < 0 || y + dy - r > h) continue;
        const k = g.createRadialGradient(x + dx - r * 0.3, y + dy - r * 0.3, 1, x + dx, y + dy, r); k.addColorStop(0, grey(v + 30)); k.addColorStop(0.8, grey(v)); k.addColorStop(1, grey(v * 0.55)); g.fillStyle = k; g.beginPath(); g.ellipse(x + dx, y + dy, r, ry, turn, 0, 7); g.fill() } } }),
  solar: () => canvas(128, 128, (g, w, h) => { g.fillStyle = grey(235); g.fillRect(0, 0, w, h); g.fillStyle = grey(150); for (let i = 0; i <= 8; i++) { g.fillRect(i * 16 - 1, 0, 2, h); g.fillRect(0, i * 16 - 1, w, 2) } g.fillStyle = grey(255); g.fillRect(0, 0, w, 3) }),
  asphalt: () => canvas(256, 256, (g, w, h) => { speckle(g, w, h, 150, 60, 9000, 1.5, 41); soft(g, w, h, 20, 50, 0.06, 42) }),
  // the runway's top, once along its length: edge lines, a dashed centre line, threshold bars and touchdown marks
  runway: () => canvas(4096, 160, (g, w, h) => { speckle(g, w, h, 70, 30, 30000, 2, 51); g.fillStyle = grey(240);
    g.fillRect(0, 6, w, 3); g.fillRect(0, h - 9, w, 3); for (let x = 260; x < w - 260; x += 110) g.fillRect(x, h / 2 - 2, 60, 4);
    for (const x0 of [30, w - 110]) for (let k = 0; k < 8; k++) g.fillRect(x0, 22 + k * 15, 80, 9);
    for (const x0 of [380, w - 470]) { g.fillRect(x0, 40, 90, 12); g.fillRect(x0, h - 52, 90, 12) } }),
  helipad: () => canvas(256, 256, (g, w, h) => { speckle(g, w, h, 80, 26, 3000, 2, 61); g.strokeStyle = grey(245); g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, w * 0.36, 0, 2 * Math.PI); g.stroke();
    g.fillStyle = grey(245); g.fillRect(w * 0.36, h * 0.3, 18, h * 0.4); g.fillRect(w * 0.64 - 18, h * 0.3, 18, h * 0.4); g.fillRect(w * 0.36, h * 0.47, w * 0.28, 16) }),
  // the mainland: blocks and parks seen from far off, and a city's facades (windows, a few lit)
  ground: () => canvas(512, 512, (g, w, h) => { const rnd = seeded(91); speckle(g, w, h, 128, 40, 9000, 3, 92);
    for (let i = 0; i < 70; i++) { g.fillStyle = grey(90 + rnd() * 90); g.globalAlpha = 0.5; g.fillRect(rnd() * w, rnd() * h, 10 + rnd() * 40, 10 + rnd() * 40) } g.globalAlpha = 1;
    g.fillStyle = grey(170); for (let i = 0; i <= 4; i++) { g.fillRect(i * w / 4 - 2, 0, 4, h); g.fillRect(0, i * h / 4 - 2, w, 4) } }),
  floors: () => canvas(4, 64, (g, w, h) => { g.fillStyle = grey(238); g.fillRect(0, 0, w, h); g.fillStyle = grey(186); g.fillRect(0, h * 0.72, w, h * 0.28) }),   // the stylized look's glass: a band at each floor, nothing finer
  facade: () => canvas(256, 256, (g, w, h) => { const rnd = seeded(97), n = 8, P = w / n; g.fillStyle = grey(150); g.fillRect(0, 0, w, h);
    for (let f = 0; f < n; f++) for (let p = 0; p < n; p++) { g.fillStyle = rnd() < 0.1 ? rgb(255, 214, 150) : grey(40 + rnd() * 50); g.fillRect(p * P + 3, f * P + 4, P - 6, P - 10) } }),
};
// the water's ripples: a height field of crossing waves that tiles, turned into normals
function waterNormals() {
  const n = 256, rnd = seeded(71), waves = Array.from({ length: 14 }, () => [1 + Math.floor(rnd() * 9), Math.floor(rnd() * 13) - 6, rnd() * 6.28, 0.4 + rnd()]);
  // the height field once (it tiles: each wave goes a whole number of times across), each wave's sine split into its x and y parts
  const H = new Float64Array(n * n), sx = new Float64Array(n), cx = new Float64Array(n);
  for (const [a, b, p, k] of waves) { const amp = k / Math.hypot(a, b); for (let x = 0; x < n; x++) { sx[x] = Math.sin(2 * Math.PI * a * x / n); cx[x] = Math.cos(2 * Math.PI * a * x / n) }
    for (let y = 0; y < n; y++) { const B = 2 * Math.PI * b * y / n + p, sb = amp * Math.sin(B), cb = amp * Math.cos(B); for (let x = 0; x < n; x++) H[y * n + x] += sx[x] * cb + cx[x] * sb } }
  const hgt = (x, y) => H[(y + n) % n * n + (x + n) % n];
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = hgt(x + 1, y) - hgt(x - 1, y), dy = hgt(x, y + 1) - hgt(x, y - 1), l = Math.hypot(dx, dy, 1), i = 4 * (y * n + x);
    data[i] = 128 + 127 * -dx / l; data[i + 1] = 128 + 127 * -dy / l; data[i + 2] = 128 + 127 / l; data[i + 3] = 255 }
  const t = new THREE.DataTexture(data, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t;
}

// the sky: blue overhead to haze at the horizon, the sun's disc and glow, and clouds drifting on a layer far overhead
const SKY = {
  uniforms: { sun: { value: new THREE.Vector3() }, time: { value: 0 }, gold: { value: 0 } },
  vertexShader: `varying vec3 vDir; void main() { vDir = (modelMatrix * vec4(position, 0.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }`,
  fragmentShader: `uniform vec3 sun; uniform float time; uniform float gold; varying vec3 vDir;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }
    void main() {
      vec3 d = normalize(vDir); float h = clamp(d.y, 0.0, 1.0), sd = max(dot(d, normalize(sun)), 0.0);
      vec3 zenith = mix(vec3(0.03, 0.13, 0.46), vec3(0.02, 0.1, 0.42), gold), haze = mix(vec3(0.5, 0.64, 0.8), mix(vec3(0.62, 0.6, 0.72), vec3(1.0, 0.62, 0.36), pow(0.5 + 0.5 * dot(d, normalize(sun)), 2.0)), gold), warm = mix(vec3(1.0, 0.72, 0.46), vec3(1.0, 0.5, 0.2), gold);
      vec3 col = mix(haze, zenith, pow(h, mix(0.3, 0.3, gold)));
      col = mix(col, warm, pow(sd, mix(6.0, 4.0, gold)) * mix(0.45, 0.9, gold) * (1.0 - h));
      col += vec3(1.0, 0.86, 0.66) * (pow(sd, 48.0) * 0.6 + pow(sd, 900.0) * 40.0);
      if (d.y > 0.0) {
        vec2 p = d.xz / (d.y + 0.08) * 1.6 + vec2(time * 0.006, time * 0.002);
        float c = fbm(p * 0.9), puff = smoothstep(mix(0.46, 0.56, gold), mix(0.8, 0.9, gold), c) * smoothstep(0.0, 0.05, d.y);
        float lit = clamp(0.55 + 0.45 * dot(normalize(vec3(d.x, 0.25, d.z)), normalize(sun)) + (c - 0.6) * 0.9, 0.0, 1.0);
        vec3 cloud = mix(mix(vec3(0.5, 0.56, 0.66), vec3(0.4, 0.38, 0.5), gold), mix(vec3(1.15, 1.07, 0.98), vec3(1.3, 0.85, 0.6), gold), lit);
        col = mix(col, mix(cloud, haze, pow(1.0 - h, 6.0)), puff * 0.92);
      } else col = haze * 0.85;
      gl_FragColor = vec4(col * mix(1.25, 1.0, gold), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

// a box's geometry with its texture coordinates in metres (so a texture repeats at its real size), the vertical faces'
// counted from the ground so floors line up from one box to the next
function boxGeometry(w, h, d, y0, metres) {
  const g = new THREE.BoxGeometry(w, h, d); if (!metres) return g;
  const uv = g.attributes.uv, size = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < uv.count; i++) { const f = Math.floor(i / 4), [su, sv] = size[f]; uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv + (f === 2 || f === 3 ? 0 : y0)) }
  return g;
}
// many boxes as one geometry (one draw for a whole city), each with its texture in metres and its own colour: a unit
// box's corners, normals and texture coordinates scaled to each, as boxGeometry gives one
function boxesGeometry(list) {
  const unit = new THREE.BoxGeometry(1, 1, 1), P = unit.attributes.position.array, N = unit.attributes.normal.array, U = unit.attributes.uv.array, I = unit.index.array, nv = P.length / 3, n = list.length;
  const pos = new Float32Array(n * nv * 3), nor = new Float32Array(n * nv * 3), uv = new Float32Array(n * nv * 2), col = new Float32Array(n * nv * 3), idx = new Uint32Array(n * I.length);
  list.forEach(({ x0, x1, y0, y1, z0, z1, colour }, b) => { const w = x1 - x0, h = z1 - z0, d = y1 - y0, c = V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), k = new THREE.Color(colour), o = b * nv, size = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < nv; i++) { const j = 3 * (o + i), f = Math.floor(i / 4);
      pos[j] = P[3 * i] * w + c.x; pos[j + 1] = P[3 * i + 1] * h + c.y; pos[j + 2] = P[3 * i + 2] * d + c.z; nor[j] = N[3 * i]; nor[j + 1] = N[3 * i + 1]; nor[j + 2] = N[3 * i + 2];
      uv[2 * (o + i)] = U[2 * i] * size[f][0]; uv[2 * (o + i) + 1] = U[2 * i + 1] * size[f][1] + (f === 2 || f === 3 ? 0 : z0); col[j] = k.r; col[j + 1] = k.g; col[j + 2] = k.b }
    for (let i = 0; i < I.length; i++) idx[b * I.length + i] = I[i] + o });
  unit.dispose(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}
// geometries already placed where they go, as one: one draw where each solid (or a crane's part) was its own
function merge(list) {
  if (list.length === 1) return list[0];
  const g = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(list[0].attributes)) { const arr = new Float32Array(list.reduce((t, x) => t + x.attributes[name].array.length, 0)); let o = 0;
    for (const x of list) { arr.set(x.attributes[name].array, o); o += x.attributes[name].array.length } g.setAttribute(name, new THREE.BufferAttribute(arr, a.itemSize)) }
  if (list[0].index) { const idx = []; let base = 0; for (const x of list) { for (const i of x.index.array) idx.push(i + base); base += x.attributes.position.count } g.setIndex(idx) }
  for (const x of list) x.dispose(); return g;
}
// a cut that cuts nothing: the plain parts (a crane, a deck, a painted piece) take two cuts like the pieces, so all of them draw with one shader
const NONE = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e7);
const MAIN = 1;   // the layer of what the view draws but the water doesn't reflect (ghosts, lines, pins, scenery): fewer draws and shaders there
const REFLECT = 0.5;   // the water's reflection, at this share of the drawn size each way (it was 1024 by 1024 whatever the size)

export const LOOKS = ['stylized', 'blueprint', 'detailed'];
// Auto is a bounded pixel budget on touch devices, not a reduction in project geometry.
export function renderQuality(mode, phone, dpr, poster = false) {
  const max = Math.min(poster ? 3 : phone ? 1.25 : 2, dpr || 1);
  return mode === 'low' ? { pixels: 1, reflection: phone ? .15 : .25, shadow: 1024 }
    : mode === 'high' ? { pixels: Math.min(3,dpr || 1), reflection: poster ? 1 : .5, shadow: phone ? 2048 : 4096 }
    : { pixels: max, reflection: poster ? 1 : phone ? .3 : .5, shadow: poster ? 4096 : phone ? 1024 : 2048 };
}
// the stylized look: three bands of sunlight; its colours by kind (the rest the model's own); the textures it keeps, those
// that draw a thing's parts (a band at each floor, a storefront, a runway's marks, solar panels), with little grain
const BANDS = new THREE.DataTexture(new Uint8Array([70, 165, 255]), 3, 1, THREE.RedFormat); BANDS.minFilter = BANDS.magFilter = THREE.NearestFilter; BANDS.needsUpdate = true;
const STYLE = { building: 0xe3ecf2, podium: 0xf3ede2, concrete: 0xded8cc, fill: 0xe4d5b3, stone: 0xaca69c, asphalt: 0x5a616a, runway: 0xffffff, helipad: 0xffffff, solar: 0x2e5a9a, white: 0xf8f8f4 };
const KEEP = new Set(['podium', 'runway', 'helipad', 'solar', 'floors']);
const BLUE = { sky: 0x0b2d57, low: 0x1a4f8a, ground: 0x103d70, fill: 0x17497f, line: 0xe6f4ff };   // the blueprint's ground, its fills a little lighter, its lines
const GROUND = new THREE.Color(BLUE.ground);

const KINDS = {   // how each kind of thing looks: its texture and its size in metres, its surface
  glass: { wall: true, size: [24, 57.6], tint: 0.9 },
  building: { wall: true, size: [18, 43.2], tint: 0.8 },
  podium: { tex: 'podium', size: [12, 25], offset: 3, roughness: 0.8 },
  concrete: { tex: 'concrete', size: [16, 16], roughness: 0.88 },
  fill: { tex: 'fill', size: [70, 70], roughness: 1 },
  stone: { tex: 'stone', size: [7, 7], roughness: 0.95 },
  asphalt: { tex: 'asphalt', size: [10, 10], roughness: 0.9 },
  runway: { tex: 'runway', whole: true, roughness: 0.85 },
  helipad: { tex: 'helipad', whole: true, roughness: 0.8 },
  solar: { tex: 'solar', size: [2, 2], metalness: 0.5, roughness: 0.28 },
  white: { roughness: 0.62 },
  pipe: { roughness: 0.45, metalness: 0.35 },
};

export function scene(host, { sun = [218, 24], held: heldColour = '#c0392b', picked = '#1d6fb8', onPick = () => {}, detail = false, hero = false } = {}) {   // held and picked: the page's colours (the kit's); detail: drawn for a picture made offline (three pixels a point, the water's reflection at full size); hero: the home's first screen (the owner, 19DEC2026), the low sun's warm light and nothing held marked
  let style = 'stylized', wired = false, shade = true; try { const l = localStorage.getItem('taskiap.look'); if (LOOKS.includes(l)) style = l } catch (e) {}   // the look, kept in this browser
  const canvasEl = document.createElement('canvas'); canvasEl.className = 'scene-gl';
  const gl = canvasEl.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
  if (!gl) { host.textContent = 'This browser can\'t draw 3D (it has no WebGL 2).'; return null }
  host.appendChild(canvasEl);
  const r = new THREE.WebGLRenderer({ canvas: canvasEl, context: gl, antialias: true });
  const phone = !detail && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700;   // a phone: half the shadow map's and the reflection's pixels
  const initial = renderQuality('auto',phone,devicePixelRatio,detail);
  let most = initial.pixels, reflect = initial.reflection, ratio = most, motion = most;   // pixels per point drawn: the screen's own (two at most) for a still view; while it keeps changing, as many as keep frames quick (half of those at the least)
  r.setPixelRatio(ratio); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = hero ? 0.95 : 0.96;
  r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; r.localClippingEnabled = true;
  const info = gl.getExtension('WEBGL_debug_renderer_info'), gpu = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, 4, 80000); cam.layers.enable(MAIN);
  const ctl = new OrbitControls(cam, canvasEl); ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.maxPolarAngle = 86 * RAD; ctl.minDistance = 60; ctl.maxDistance = 9000; ctl.screenSpacePanning = false;
  canvasEl.style.touchAction = 'pan-y';   // on a phone one finger up or down still scrolls the page; across turns the island, two pinch and pan
  const aniso = r.capabilities.getMaxAnisotropy(), textures = {};
  const tex = (name, srgb = true, make = () => TEX[name]()) => { if (textures[name]) return textures[name]; const t = new THREE.CanvasTexture(make()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return textures[name] = t };
  const sized = (t, [w, h], offset = 0) => { const c = t.clone(); c.repeat.set(1 / w, 1 / h); c.offset.set(0, -offset / h); c.needsUpdate = true; return c };
  let walls = null; const wallTex = () => { if (walls) return walls; const w = wall(7); walls = {}; for (const [k, c] of Object.entries(w)) walls[k] = tex('wall-' + k, k === 'map' || k === 'lit', () => c); return walls };
  const WHITE = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); WHITE.needsUpdate = true;   // the plain parts' map, so they share the textured parts' shader

  // the sun and the sky it lights; the sky is also the light everything else reflects (made once the first frame is up)
  const toward = ([az, el]) => new THREE.Vector3(Math.sin(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD), -Math.cos(az * RAD) * Math.cos(el * RAD));   // sun: [azimuth from north, clockwise; elevation]
  const sunDir = toward(sun), highSun = toward([sun[0], Math.max(sun[1], 45)]);   // the other looks' sun stands higher: short, crisp shadows and bright tops
  const skyMat = new THREE.ShaderMaterial({ ...SKY, uniforms: THREE.UniformsUtils.clone(SKY.uniforms), side: THREE.BackSide, depthWrite: false, fog: false }); skyMat.uniforms.sun.value.copy(sunDir); skyMat.uniforms.gold.value = hero ? 1 : 0;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(50000, 48, 24), skyMat); sky.frustumCulled = false; sky.renderOrder = -10; sc.add(sky);
  const flatSky = new THREE.ShaderMaterial({ uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: highSun }, disc: { value: 0 } }, side: THREE.BackSide, depthWrite: false, fog: false,   // the other looks' sky: clear, from the horizon's colour up, the sun's disc
    vertexShader: SKY.vertexShader, fragmentShader: `uniform vec3 top; uniform vec3 low; uniform vec3 sun; uniform float disc; varying vec3 vDir;
      void main() { vec3 d = normalize(vDir); vec3 col = mix(low, top, pow(clamp(d.y, 0.0, 1.0), 0.55)); col = mix(col, vec3(1.0, 0.96, 0.86), disc * smoothstep(0.9993, 0.9996, dot(d, normalize(sun)))); gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }` });
  let pm = null, envReady = false;
  const environment = () => { if (envReady) return; pm = new THREE.PMREMGenerator(r); const only = new THREE.Scene(); only.add(new THREE.Mesh(sky.geometry, skyMat)); sc.environment = pm.fromScene(only, 0, 1, 60000).texture; sc.environmentIntensity = hero ? 0.75 : 0.9; envReady = true };
  sc.fog = new THREE.FogExp2(0x9db7cf, hero ? 0.00011 : 0.00009); if (hero) sc.fog.color.setRGB(0.63, 0.6, 0.71, THREE.LinearSRGBColorSpace);   // the sky's own haze at the horizon away from the sun, so the far shore fades into it
  const light = new THREE.DirectionalLight(hero ? 0xffb060 : 0xffd8a8, hero ? 4.6 : 4.3); light.position.copy(sunDir).multiplyScalar(2600); light.castShadow = true; light.shadow.mapSize.set(initial.shadow, initial.shadow); light.shadow.camera.layers.enableAll();
  Object.assign(light.shadow.camera, { left: -1000, right: 1000, top: 1000, bottom: -1000, near: 100, far: 6000 }); light.shadow.camera.updateProjectionMatrix(); light.shadow.bias = -0.00025; light.shadow.normalBias = 0.6; light.shadow.radius = 4;
  const ambient = hero ? new THREE.HemisphereLight(0x9fb4dc, 0x6b4a30, 0.3) : new THREE.HemisphereLight(0xbcd4ee, 0x5a4a38, 0.5); sc.add(light, light.target, ambient);
  const kept = { fog: [sc.fog.color.clone(), sc.fog.density], sun: [light.color.clone(), light.intensity], sky: [ambient.color.clone(), ambient.groundColor.clone(), ambient.intensity] };   // the detailed look's, to go back to

  // the lake to the horizon, and a bed under it so what is under the water reads; the water's reflection is drawn at half
  // the view's size each way and of the things that show in it (the sky, the shore, the city and the pieces' own looks)
  let lakeNormals=null;
  const flatNormal=new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1);flatNormal.needsUpdate=true;
  const water = new Water(new THREE.PlaneGeometry(160000, 160000), { textureWidth: 256, textureHeight: 256, waterNormals: flatNormal, sunDirection: sunDir.clone(), sunColor: hero ? 0xffc27a : 0xffe8cc,
    waterColor: 0x0a4a5e, distortionScale: 3.2, fog: true, alpha: 0.88 });
  const mirror = water.material.uniforms.mirrorSampler.value.renderTarget;
  water.material.fragmentShader = water.material.fragmentShader.replace('reflectionSample + specularLight', 'reflectionSample * vec3(0.7, 0.82, 0.9) + specularLight');   // a lake, not a mirror: the sky it reflects darkened toward its blue
  water.rotation.x = -Math.PI / 2; water.position.y = -0.3; water.material.transparent = true; water.material.uniforms.size.value = 1.4; water.receiveShadow = true; sc.add(water);
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(80000, 80000), surface({ color: 0x223630, roughness: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.y = -30; bed.layers.set(MAIN); bed.userData.under = true; sc.add(bed);
  // the stylized look's calm water (a flat colour the shallows show through), and the blueprint's deep blue ground (what
  // is under it showing faintly) with a fine grid over it, a line every 25 m and a stronger one every 100 m
  const calm = new THREE.Mesh(water.geometry, new THREE.MeshToonMaterial({ color: 0x79aebc, map: WHITE, gradientMap: BANDS, transparent: true, opacity: 0.88 })), paper = new THREE.Mesh(water.geometry, new THREE.MeshBasicMaterial({ color: BLUE.ground, transparent: true, opacity: 0.88, depthWrite: false }));
  const grid = new THREE.Group(); for (const [n, a] of [[160, 0.06], [40, 0.2]]) { const g = new THREE.GridHelper(4000, n, BLUE.line, BLUE.line); Object.assign(g.material, { transparent: true, opacity: a, depthWrite: false }); g.layers.set(MAIN); grid.add(g) }
  for (const o of [calm, paper]) { o.rotation.x = -Math.PI / 2; o.position.y = -0.3; o.layers.set(MAIN); sc.add(o) } calm.receiveShadow = true; grid.position.y = 2.1; sc.add(grid);
  const pieces = new Map(), meshes = [], cranes = [], rotors = [], movers = [], sceneries = new Map();
  let clay = false, town = null;

  // the materials, each made one way (the warm-up makes the same ones, so the shaders it makes are the ones drawn)
  function material(kind, colour, clip) {   // a kind of thing in its finished look, clipped below the skin's cut
    const k = KINDS[kind] ?? KINDS.concrete, base = new THREE.Color(k.whole ? 0xffffff : colour ?? 0xcccccc);
    if (k.wall) { const t = wallTex(), s = k.size, m = new THREE.MeshPhysicalMaterial({ color: base.multiplyScalar(k.tint), map: sized(t.map, s), roughnessMap: sized(t.surface, s), metalnessMap: sized(t.surface, s), normalMap: sized(t.normal, s),
        normalScale: new THREE.Vector2(1, 1), roughness: 1, metalness: 1, envMapIntensity: 1.7, emissive: 0xffffff, emissiveMap: sized(t.lit, s), emissiveIntensity: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.06, clippingPlanes: clip });
      return m }
    const params = { color: base, roughness: k.roughness ?? 0.8, metalness: k.metalness ?? 0, clippingPlanes: clip, map: WHITE };
    if (k.tex) params.map = k.whole ? tex(k.tex) : sized(tex(k.tex), k.size, k.offset);
    return new THREE.MeshStandardMaterial(params);
  }
  // a surface in the look chosen, from what it is (three's standard settings; kind, a kind of thing in its colour; drawn, a
  // texture that draws its parts and its size; machine, a crane's part; frame, a tower's bare frame): detailed, three's
  // lit materials (rich, the textured ones); stylized, banded light on its flat colour (the kind's in the stylized
  // palette) and only the textures that draw its parts; blueprint, a flat fill a little lighter than the ground, the
  // lighter the thing the lighter (a machine nearly white, a frame darker than the ground). It remakes itself in a new look
  function surface(o, rich) {
    const { kind, colour, machine, frame, drawn, ...std } = o, k = KINDS[kind] ?? {}, own = new THREE.Color(STYLE[kind] ?? (k.whole ? 0xffffff : colour ?? std.color ?? 0xffffff));
    const same = { clippingPlanes: std.clippingPlanes ?? null, vertexColors: !!std.vertexColors, transparent: !!std.transparent, depthWrite: std.depthWrite ?? true, polygonOffset: true, polygonOffsetFactor: std.polygonOffsetFactor ?? 0, polygonOffsetUnits: std.polygonOffsetUnits ?? 3 };   // a little behind the edges drawn on it
    const art = () => k.wall ? sized(tex('floors'), [k.size[0], k.size[1] / 16]) : KEEP.has(k.tex) ? (k.whole ? tex(k.tex) : sized(tex(k.tex), k.size, k.offset)) : KEEP.has(drawn?.[0]) ? sized(tex(drawn[0]), drawn[1]) : std.map;
    const m = style === 'detailed' ? rich?.() ?? new THREE.MeshStandardMaterial({ map: WHITE, ...std })
      : style === 'stylized' ? new THREE.MeshToonMaterial({ ...same, color: k.wall ? own.lerp(new THREE.Color(0xffffff), 0.3) : own, map: art() ?? WHITE, gradientMap: BANDS, emissive: std.emissive ?? 0 })
      : new THREE.MeshBasicMaterial({ ...same, color: frame ? new THREE.Color(BLUE.sky) : new THREE.Color(BLUE.fill).lerp(new THREE.Color(BLUE.line), machine ? 0.6 : 0.03 + 0.1 * (own.r + own.g + own.b) / 3), map: std.map ?? null, opacity: std.transparent ? 0.3 : 1 });
    m.wireframe = wired; m.userData.remake = () => surface(o, rich); return m;
  }
  const cuts = (kind, cut) => (KINDS[kind] ?? KINDS.concrete).wall ? [cut] : [cut, NONE];
  const plain = o => surface({ clippingPlanes: [NONE, NONE], ...o });
  const ghost = cut => new THREE.MeshBasicMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.07, depthWrite: false, clippingPlanes: [cut] });
  const lines = (color, opacity, cut) => new THREE.LineBasicMaterial({ color, transparent: true, opacity, clippingPlanes: [cut] });
  const pinMaterial = map => new THREE.SpriteMaterial({ map, depthTest: false, sizeAttenuation: false, toneMapped: false });
  const cityMaterial = () => surface({ vertexColors: true, color: 0xf2f0ec }, () => new THREE.MeshStandardMaterial({ map: sized(tex('facade'), [16, 20]), vertexColors: true, roughness: 0.55, metalness: 0.25, emissive: 0xffffff, emissiveMap: sized(tex('facade'), [16, 20]), emissiveIntensity: 0.05 }));
  const sheetMaterial = map => surface({ map, transparent: true, depthWrite: false, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const instanced = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.layers.set(MAIN); return m };

  // a piece: its solids drawn as one per look in their finished look (below the skin's cut), the bare frame between the
  // skin and the structure's cut (a tower), the plan above the cut as a ghost, an outline when picked, a deck where a
  // rising box is cut, its rotors (a beam's blades that share a hub, one draw each) and its crane and pin
  function add(id, shapes, { kind = 'concrete', kinds, colour, axis = 'up', frame = false, spin = false } = {}) {
    const group = new THREE.Group(), below = new THREE.Plane(), above = new THREE.Plane(), skinBelow = new THREE.Plane(), skinAbove = new THREE.Plane();
    const p = { id, kind, group, below, above, skinBelow, skinAbove, axis, frame, solids: [], parts: [], show: 'built', fraction: 1, crane: null, mats: {} };
    const matOf = k => p.mats[k] ??= surface({ kind: k, colour, clippingPlanes: cuts(k, skinBelow) }, () => material(k, colour, cuts(k, skinBelow)));
    p.fmat = frame ? surface({ color: 0x9aa4ae, frame: true, drawn: ['floors', [24, 3.6]], clippingPlanes: [below, skinAbove] }, () => new THREE.MeshStandardMaterial({ map: sized(tex('frame'), [24, 28.8]), roughness: 0.9, clippingPlanes: [below, skinAbove] })) : null;
    p.pmat = plain({ color: 0xffffff, roughness: 0.7, metalness: 0, clippingPlanes: [below, NONE] });
    p.gmat = ghost(above); p.glmat = lines(0xf4fbff, 0.32, above); p.olmat = lines(picked, 1, NONE); p.edmat = lines(0x22303c, 0.5, below);
    p.deck = frame ? plain({ color: 0xbdb9b0, roughness: 0.9 }) : null;
    const hubs = {}; if (spin) for (const s of shapes) if (!Array.isArray(s)) (hubs[s.from.join()] ??= []).push(s);
    const lo = new THREE.Vector3(Infinity, Infinity, Infinity), hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity), at = new Map();
    shapes.forEach((s, i) => { let geo, pos, quat = null, box = null, parent = group;
      if (Array.isArray(s)) { const [x0, x1, y0, y1, z0, z1] = s; geo = boxGeometry(Math.max(0.05, x1 - x0), Math.max(0.05, z1 - z0), Math.max(0.05, y1 - y0), z0, !(KINDS[kinds?.[i] ?? kind] ?? {}).whole); pos = V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); box = s }
      else { const a = V(...s.from), b = V(...s.to), len = a.distanceTo(b); geo = new THREE.BoxGeometry(s.size, s.size, len); pos = a.clone().add(b).multiplyScalar(0.5);
        quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), b.clone().sub(a).normalize());
        const blades = hubs[s.from.join()]; if (blades?.length >= 3) {   // a rotor: its blades turn together about the hub
          let rotor = rotors.find(x => x.piece === id && x.key === s.from.join());
          if (!rotor) { const g = new THREE.Group(); g.position.copy(a); group.add(g); const [u, v] = blades.map(x => V(...x.to).sub(a)); rotor = { piece: id, key: s.from.join(), g, axis: u.clone().cross(v).normalize() }; rotors.push(rotor) }
          pos.sub(a); parent = rotor.g } }
      // the solid placed in its piece (or its rotor), its edges with it; kept with the others of its look there
      const place = new THREE.Matrix4().compose(pos, quat ?? new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)), edges = new THREE.EdgesGeometry(geo, 30).applyMatrix4(place); geo.applyMatrix4(place);
      const look = kinds?.[i] ?? kind, here = at.get(parent) ?? at.set(parent, { looks: new Map(), all: [], edges: [] }).get(parent);
      (here.looks.get(look) ?? here.looks.set(look, []).get(look)).push(geo); here.all.push(geo); here.edges.push(edges);
      const cap = box && p.deck ? new THREE.Mesh(new THREE.BoxGeometry(box[1] - box[0] + 0.6, 0.9, box[3] - box[2] + 0.6), p.deck) : box && axis === 'up' ? new THREE.Mesh(new THREE.BoxGeometry(box[1] - box[0], 0.4, box[3] - box[2]), matOf(look)) : null;
      if (cap) { cap.castShadow = cap.receiveShadow = true; cap.visible = false; cap.layers.set(MAIN); group.add(cap) }
      p.solids.push({ box, cap, i });
      geo.computeBoundingBox(); const bb = geo.boundingBox.clone(); if (parent !== group) bb.translate(parent.position); lo.min(bb.min); hi.max(bb.max) });
    for (const [parent, here] of at) {   // one draw per look, and one each for the frame, the ghost, its lines and the outline
      const all = here.looks.size > 1 ? merge(here.all.map(g => g.clone())) : null;
      const looks = [...here.looks].map(([k, geos]) => { const m = new THREE.Mesh(merge(geos), matOf(k)); m.userData.look = m.material; m.castShadow = m.receiveShadow = true; return m });
      const whole = all ?? looks[0].geometry, f = p.fmat ? new THREE.Mesh(whole, p.fmat) : null, g = new THREE.Mesh(whole, p.gmat), e = merge(here.edges), gl = new THREE.LineSegments(e, p.glmat), ol = new THREE.LineSegments(e, p.olmat), ed = new THREE.LineSegments(e, p.edmat);   // ed: its edges as built, in the stylized and blueprint looks
      if (f) f.castShadow = f.receiveShadow = true; g.renderOrder = 2; gl.renderOrder = 3; ol.renderOrder = 5; for (const o of [g, gl, ol, ed]) o.layers.set(MAIN);
      for (const o of [...looks, f, g, gl, ol, ed]) if (o) { o.userData.piece = id; parent.add(o) }
      meshes.push(...looks, g); if (f) meshes.push(f); p.parts.push({ looks, f, g, gl, ol, ed });
    }
    p.lo = lo; p.hi = hi; pieces.set(id, p); sc.add(group); set(id, {}); return p;
  }
  // the direction a piece grows in, in three's terms: up, or along the ground from one end (site axes: +x east, -y from the north)
  const dirOf = axis => ({ up: [0, 1, 0], '+x': [1, 0, 0], '-x': [-1, 0, 0], '+y': [0, 0, -1], '-y': [0, 0, 1] })[axis] ?? [0, 1, 0];
  // a piece's state: show is hidden, ghost, rising (with fraction) or built; skin, how far its finished look has reached
  // under the frame (a tower's glass; the fraction when not given); held, how many open items hold it (its plan tinted,
  // a pin over it); picked outlines it; paint (a colour, or null) colours it in place of its look, a status the page
  // chose; crane, a tower crane while it rises
  function set(id, st, force = false) {
    const p = pieces.get(id); if (!p) return; const changed=Object.keys(st).filter(k=>p[k]!==st[k]);if(!force&&p.applied&&!changed.length)return;
    const shadowChanged=force||!p.applied||changed.some(k=>['show','fraction','skin','paint','crane','axis'].includes(k));
    Object.assign(p, st); p.applied = true;
    const f = p.show === 'built' ? 1 : p.show === 'rising' ? Math.max(0, Math.min(1, p.fraction ?? 0)) : 0, n = new THREE.Vector3(...dirOf(p.axis));
    const skin = p.paint || !p.frame || p.skin == null ? f : Math.max(0, Math.min(f, p.skin));
    if(p.cutAxis!==p.axis){p.cutAxis=p.axis;const a=n.dot(p.lo),b=n.dot(p.hi);p.cutRange=[Math.min(a,b),Math.max(a,b)]}
    const [s0,s1]=p.cutRange, at = x => x >= 1 ? s1 + 1 : x <= 0 ? s0 - 1 : s0 + x * (s1 - s0), cut = at(f), skinCut = at(skin);
    p.below.set(n.clone().negate(), cut); p.above.set(n.clone(), -cut); p.skinBelow.set(n.clone().negate(), skinCut); p.skinAbove.set(n.clone(), -skinCut);
    const shown = p.show !== 'hidden', held = !hero && shown && p.held > 0 && f < 1;
    if (p.paint) { p.pmat.color.set(p.paint); if (style === 'blueprint') p.pmat.color.lerp(GROUND, 0.4) }   // on the blueprint, a little of its ground in it, so its pale lines still read
    p.gmat.color.set(held ? heldColour : 0xeaf4ff); p.gmat.opacity = held ? 0.13 : 0.07; p.glmat.color.set(held ? heldColour : 0xf4fbff); p.glmat.opacity = held ? 0.38 : hero ? 0.1 : 0.3;
    p.edmat.color.set(style === 'blueprint' ? BLUE.line : 0x22303c); p.edmat.opacity = style === 'blueprint' ? 0.9 : 0.5;
    p.olmat.color.set(picked); if (style === 'blueprint') { const c = p.olmat.color, h = c.getHSL({}, THREE.SRGBColorSpace); c.setHSL(h.h, h.s, Math.max(h.l, 0.6), THREE.SRGBColorSpace) }   // the picked outline light enough on the deep blue
    for (const k of p.parts) { for (const m of k.looks) { m.material = p.paint ? p.pmat : m.userData.look; m.visible = shown && skin > 0 }
      if (k.f) { k.f.material = p.fmat; k.f.visible = shown && !p.paint && f > skin } k.g.visible = k.gl.visible = shown && f < 1; k.ol.visible = shown && !!p.picked; k.ed.visible = shown && f > 0 && style !== 'detailed' }
    for (const s of p.solids) if (s.cap) { const top = s.box[5], bottom = s.box[4]; s.cap.visible = shown && p.axis === 'up' && !p.paint && f > 0 && f < 1 && cut > bottom + 0.3 && cut < top - 0.2; s.cap.position.copy(V((s.box[0] + s.box[1]) / 2, (s.box[2] + s.box[3]) / 2, cut - (p.deck ? 0.45 : 0.25) + s.i * 0.15)) }
    pin(p, held ? p.held : 0); craneOn(p, shown && p.crane && f > 0 && f < 1 ? cut : null);
    if(shadowChanged)shadows(); draw();
  }

  // a pin over a held piece with how many open items hold it, always in view, the page's held colour (not in the water)
  function pin(p, n) {
    if (!n) { if (p.pin) p.pin.visible = false; return }
    if (!p.pin || p.pin.userData.n !== n) { if (p.pin) { sc.remove(p.pin); p.pin.material.map.dispose(); p.pin.material.dispose() }
      const t = new THREE.CanvasTexture(canvas(128, 160, g => { g.fillStyle = heldColour; g.beginPath(); g.arc(64, 60, 52, 0, 7); g.fill(); g.beginPath(); g.moveTo(30, 96); g.lineTo(98, 96); g.lineTo(64, 154); g.fill();
        g.strokeStyle = 'rgb(255 255 255 / 0.9)'; g.lineWidth = 6; g.beginPath(); g.arc(64, 60, 49, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.font = '800 64px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 64, 63) }));
      t.colorSpace = THREE.SRGBColorSpace; p.pin = new THREE.Sprite(pinMaterial(t)); p.pin.center.set(0.5, 0); p.pin.scale.set(0.034, 0.0425, 1); p.pin.renderOrder = 20; p.pin.userData.n = n; p.pin.layers.set(MAIN); sc.add(p.pin) }
    p.pin.position.set((p.lo.x + p.hi.x) / 2, Math.max(p.hi.y, 2) + 12, (p.lo.z + p.hi.z) / 2); p.pin.visible = true;
  }

  // a tower crane on a rising tower: its mast in the core, its jib turning slowly, a red light on top (five draws: its parts by colour)
  let yellow = plain({ color: 0xf2b10f, roughness: 0.45, metalness: 0.2, machine: true }), dark = plain({ color: 0x2f3337, roughness: 0.6, machine: true }), red = plain({ color: 0x000000, emissive: 0xff2a1a, roughness: 1, machine: true });
  const parts = list => merge(list.map(([w, h, d, x, y, z]) => new THREE.BoxGeometry(w, h, d).translate(x, y, z)));
  function craneOn(p, top) {
    if (top == null) { if (p.craneGroup) p.craneGroup.visible = false; return }
    if (!p.craneGroup) { const g = new THREE.Group(), head = new THREE.Group(), part = (geo, m, to) => { const b = new THREE.Mesh(geo, m); b.castShadow = true; to.add(b); return b };   // a crane shows in the water
      g.mast = part(new THREE.BoxGeometry(3, 1, 3), yellow, g); g.add(head); g.head = head;
      part(parts([[68, 2.6, 2.6, 34, 0, 0], [22, 2.2, 2.2, -11, 0, 0], [1.8, 9, 1.8, 0, 5.5, 0]]), yellow, head); part(parts([[7, 4, 3.4, -19, -2, 0], [3.4, 3.2, 3.4, 2.6, -2.2, 2.4]]), dark, head);
      part(parts([[1.6, 1.6, 1.6, 0, 10.4, 0], [1.4, 1.4, 1.4, 67, 1.6, 0]]), red, head);
      g.hook = part(new THREE.BoxGeometry(0.3, 1, 0.3).translate(44, 0, 0), dark, head); sc.add(g); p.craneGroup = g; cranes.push(g) }
    const g = p.craneGroup, base = p.lo.y, c = p.solids.filter(s => s.box).sort((a, b) => (a.box[1] - a.box[0]) - (b.box[1] - b.box[0]))[0]?.box ?? [0, 0, 0, 0];
    const h = top - base + 20; g.position.copy(V((c[0] + c[1]) / 2, (c[2] + c[3]) / 2, 0)); g.position.y = base; g.mast.scale.y = h; g.mast.position.y = h / 2; g.head.position.y = h; g.hook.scale.y = 16; g.hook.position.y = -9; g.visible = true;
  }

  // the shore's land as the model has it, running back to the horizon; and a city on it, built the same on every visit:
  // taller near the water, lower and hazier going back, each building's facade in metres
  // the lakebed (decision 146): a surface record's grid as ground under the water, shaded from sand where it is shallow
  // to dark silt where it is deep, its gaps at the deepest; the flat bed stays beyond it, raised to meet its edge
  function lakebed(s) {
    const g = new THREE.PlaneGeometry((s.nx - 1) * s.step, (s.ny - 1) * s.step, s.nx - 1, s.ny - 1), p = g.attributes.position, col = new Float32Array(p.count * 3);
    let lo = Infinity; for (const v of s.z) if (v != null) lo = Math.min(lo, v / 10);
    const sand = new THREE.Color(0xb7a47a), silt = new THREE.Color(0x24403c), c = new THREE.Color();
    for (let k = 0; k < p.count; k++) { const i = k % s.nx, j = s.ny - 1 - Math.floor(k / s.nx), v = s.z[j * s.nx + i], z = v == null ? lo : v / 10;   // the plane's rows run north to south
      p.setZ(k, z); c.copy(sand).lerp(silt, Math.min(1, Math.max(0, -z / 10))); col.set([c.r, c.g, c.b], 3 * k) }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, surface({ vertexColors: true, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.userData.under = true; m.visible = style !== 'blueprint';
    m.position.copy(V(s.origin[0] + (s.nx - 1) * s.step / 2, s.origin[1] + (s.ny - 1) * s.step / 2, 0)); m.receiveShadow = true; m.layers.set(MAIN); sc.add(m);
    bed.position.y = lo - 0.5; draw();
  }
  function shore(box) {
    const [x0, x1, y0, y1, , z1] = box, beach = new THREE.Mesh(boxGeometry(x1 - x0, z1 + 4, y1 - y0, -4, true), surface({ kind: 'fill' }, () => new THREE.MeshStandardMaterial({ color: 0xcdb991, map: sized(tex('fill'), [60, 60]), roughness: 1 })));
    beach.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, (z1 - 4) / 2)); beach.receiveShadow = true; sc.add(beach);
    const far = 30000, land = new THREE.Mesh(new THREE.PlaneGeometry(2 * far, far), surface({ color: 0xd9d3c4 }, () => new THREE.MeshStandardMaterial({ color: 0x8c8f80, map: sized(tex('ground'), [180, 180]), roughness: 1 })));
    land.rotation.x = -Math.PI / 2; land.position.copy(V(0, y1 + far / 2, z1 - 0.05)); land.receiveShadow = true; sc.add(land);
    const rnd = seeded(1907), list = [], blocks = 120;
    for (let bx = -6000; bx < 6000; bx += blocks) for (let by = y1 + 320; by < y1 + 7000; by += blocks) { const back = by - y1, down = Math.abs(bx + 300) < 1300 && back < 1700;
      if (rnd() < (down ? 0.2 : 0.42) + back / 14000) continue;
      const tall = down && rnd() < 0.5 ? 60 + rnd() * rnd() * 240 : 9 + rnd() * (down ? 40 : 22) * Math.exp(-back / 4000), w = 26 + rnd() * 44, d = 26 + rnd() * 44, v = 0.5 + rnd() * 0.42, warm = rnd() * 0.06;
      list.push({ x0: bx + 10, x1: bx + 10 + w, y0: by + 10, y1: by + 10 + d, z0: z1, z1: z1 + tall, colour: new THREE.Color(v + warm, v, v - warm + 0.03) }) }
    const city = new THREE.Mesh(boxesGeometry(list), cityMaterial());
    city.receiveShadow = true; sc.add(city); town = city; draw();
  }

  // scenery a page draws for scale (never part of the model): the ground painted in site metres on a sheet over a box, trees,
  // boxes (containers, cabins) and traffic moving along lines; shown or hidden as a whole, made the first time it shows
  function scenery(name, spec) { const group = new THREE.Group(); group.visible = false; sc.add(group); sceneries.set(name, { group, spec }) }
  function build({ group, spec: { box, paint, trees = [], boxes = [], traffic = [] } }) {
    if (box && paint) { const [x0, x1, y0, y1, z] = box, px = 2.2, c = canvas(Math.ceil((x1 - x0) * px), Math.ceil((y1 - y0) * px), g => { g.setTransform(px, 0, 0, -px, -x0 * px, y1 * px); paint(g) });
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), sheetMaterial(t));
      sheet.rotation.x = -Math.PI / 2; sheet.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, z)); sheet.receiveShadow = true; sheet.renderOrder = 1; sheet.layers.set(MAIN); group.add(sheet) }
    if (trees.length) { const trunk = instanced(new THREE.CylinderGeometry(0.25, 0.4, 1, 6), surface({ roughness: 1, map: null }), trees.length), bark = new THREE.Color(0x4b3a2b);
      const facets = new THREE.IcosahedronGeometry(1, 1); facets.computeVertexNormals();   // each face its own normal: flat shaded, with the trunks' and boxes' shader
      const crown = instanced(facets, surface({ color: 0xffffff, roughness: 0.95, map: null }), trees.length), o = new THREE.Object3D(), rnd = seeded(trees.length);
      trees.forEach(([x, y, z, h], i) => { o.position.copy(V(x, y, z + h * 0.25)); o.scale.set(1, h * 0.5, 1); o.rotation.set(0, 0, 0); o.updateMatrix(); trunk.setMatrixAt(i, o.matrix); trunk.setColorAt(i, bark);
        o.position.copy(V(x, y, z + h * 0.62)); o.scale.set(h * 0.3, h * 0.38, h * 0.3); o.rotation.y = rnd() * 6; o.updateMatrix(); crown.setMatrixAt(i, o.matrix);
        crown.setColorAt(i, new THREE.Color().setHSL(0.19 + rnd() * 0.08, 0.3 + rnd() * 0.15, 0.1 + rnd() * 0.06)) });
      for (const m of [trunk, crown]) { m.castShadow = true; m.receiveShadow = true; group.add(m) } }
    if (boxes.length) { const m = instanced(new THREE.BoxGeometry(1, 1, 1), surface({ roughness: 0.7, metalness: 0.2, map: null }), boxes.length), o = new THREE.Object3D();
      boxes.forEach(([x0, x1, y0, y1, z0, z1, colour], i) => { o.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o.scale.set(x1 - x0, z1 - z0, y1 - y0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new THREE.Color(colour)) });
      m.castShadow = m.receiveShadow = true; group.add(m) }
    for (const { line, n, size: [l, w, h], colours, speed = 9, z = 3 } of traffic) {   // vehicles along a line, there and back
      const m = instanced(new THREE.BoxGeometry(1, 1, 1), surface({ roughness: 0.4, metalness: 0.5, map: null }), n), pts = line.map(([x, y]) => V(x, y, z)), lens = [0];
      for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1])); const rnd = seeded(n * 31 + line.length);
      const cars = Array.from({ length: n }, (_, i) => ({ s: rnd() * lens.at(-1), dir: i % 2 ? 1 : -1 })); cars.forEach((_, i) => m.setColorAt(i, new THREE.Color(colours[i % colours.length])));
      m.castShadow = true; group.add(m); movers.push({ group, m, pts, lens, cars, l, w, h, speed }); placeTraffic(movers.at(-1), 0) }
  }
  const o3 = new THREE.Object3D();
  function placeTraffic(t, dt) {
    const L = t.lens.at(-1); t.cars.forEach((c, i) => { c.s = (c.s + c.dir * t.speed * dt + 2 * L) % (2 * L); const s = c.s > L ? 2 * L - c.s : c.s, back = c.s > L;
      let k = 1; while (k < t.lens.length - 1 && t.lens[k] < s) k++; const a = t.pts[k - 1], b = t.pts[k], u = (s - t.lens[k - 1]) / Math.max(1e-6, t.lens[k] - t.lens[k - 1]);
      const side = new THREE.Vector3().subVectors(b, a).normalize(), off = new THREE.Vector3(-side.z, 0, side.x).multiplyScalar(back ? 2.2 : -2.2);
      o3.position.lerpVectors(a, b, u).add(off); o3.position.y += t.h / 2; o3.rotation.set(0, Math.atan2(-(b.z - a.z), b.x - a.x), 0); o3.scale.set(t.l, t.h, t.w); o3.updateMatrix(); t.m.setMatrixAt(i, o3.matrix) });
    t.m.instanceMatrix.needsUpdate = true;
  }
  const showScenery = (name, on) => { const s = sceneries.get(name); if (!s) return; if (on && !s.built) { build(s); s.built = true; world() } if (s.group.visible !== !!on) { s.group.visible = !!on; shadows(); draw() } };
  // clay: every piece in the page's paint (the page hides its scenery), so the colours are what speaks
  const look = on => { if (clay === !!on) return; clay = !!on; draw() };
  // the look on the world: its sky, water, light, shadows, fog and tone
  function world() {
    const rich = style === 'detailed', blue = style === 'blueprint';
    sky.material = rich ? skyMat : flatSky; flatSky.uniforms.top.value.set(blue ? BLUE.sky : 0x3b8fe6); flatSky.uniforms.low.value.set(blue ? BLUE.low : hero ? 0xf9d6a8 : 0xd3eafc); flatSky.uniforms.disc.value = blue ? 0 : 1;
    if(rich&&!lakeNormals){lakeNormals=waterNormals();water.material.uniforms.normalSampler.value=lakeNormals}
    water.visible = rich; calm.visible = style === 'stylized'; paper.visible = grid.visible = blue; sc.traverse(o => { if (o.userData.under) o.visible = !blue; if (o.isInstancedMesh) { o.userData.colours ??= o.instanceColor; o.instanceColor = blue ? null : o.userData.colours } });   // the blueprint without the scenery's colours
    r.toneMapping = rich ? THREE.ACESFilmicToneMapping : blue ? THREE.NoToneMapping : THREE.NeutralToneMapping; r.toneMappingExposure = rich ? (hero ? 0.95 : 0.96) : 1;
    sc.fog.color.copy(rich ? kept.fog[0] : flatSky.uniforms.low.value); sc.fog.density = rich ? kept.fog[1] : blue ? 0.00016 : 0.00007;
    light.position.copy(rich ? sunDir : highSun).multiplyScalar(2600); light.color.copy(rich ? kept.sun[0] : new THREE.Color(0xfff3e2)); light.intensity = rich ? kept.sun[1] : 2.5; light.shadow.radius = rich ? 4 : 1; light.shadow.intensity = rich ? 1 : 0.85;
    ambient.color.copy(rich ? kept.sky[0] : new THREE.Color(0xd8ecff)); ambient.groundColor.copy(rich ? kept.sky[1] : new THREE.Color(0xd6cab2)); ambient.intensity = rich ? kept.sky[2] : 2.4;
    light.castShadow = r.shadowMap.enabled = shade && !blue; shadows();
  }
  // a new look: every surface made again in it (one new material for each old one, so those shared stay shared), the
  // world dressed for it and every piece set again
  function restyle() {
    const made = new Map(), again = m => m?.userData.remake ? made.get(m) ?? made.set(m, m.userData.remake()).get(m) : m;
    sc.traverse(o => { if (o.material && !o.userData.piece) o.material = again(o.material) });
    for (const p of pieces.values()) { p.pmat = again(p.pmat); p.fmat = again(p.fmat); p.deck = again(p.deck); for (const k of p.parts) for (const m of k.looks) m.userData.look = again(m.userData.look); for (const k in p.mats) p.mats[k] = again(p.mats[k]) }
    yellow = again(yellow); dark = again(dark); red = again(red);
    for (const m of made.keys()) m.dispose();
    world(); for (const id of pieces.keys()) set(id, {}, true);
  }

  // the camera: from a bearing and a height above the horizon, far enough to hold the box
  function fit(box, { bearing = 160, tilt = 16, closer = 1, lift = 0 } = {}) {
    const c = V((box[0] + box[1]) / 2, (box[2] + box[3]) / 2, (box[4] + box[5]) / 2 * 0.6 + lift), rad = 0.5 * Math.hypot(box[1] - box[0], box[3] - box[2], (box[5] - box[4]) * 0.6);
    const vf = cam.fov * RAD, hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect), d = closer * rad / Math.sin(Math.min(vf, hf) / 2);
    cam.position.set(c.x + d * Math.cos(tilt * RAD) * Math.sin(bearing * RAD), c.y + d * Math.sin(tilt * RAD), c.z - d * Math.cos(tilt * RAD) * Math.cos(bearing * RAD));
    ctl.target.copy(c); ctl.update(); draw();
  }
  let fitted = null; const refit = () => { if (fitted) fit(...fitted) };
  function focus(ids) {   // turn to a piece from where the camera is, and come closer along that line if it's small
    const lo = new THREE.Vector3(Infinity, Infinity, Infinity), hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
    for (const id of ids) { const p = pieces.get(id); if (p) { lo.min(p.lo); hi.max(p.hi) } } if (!isFinite(lo.x)) return;
    const c = lo.clone().add(hi).multiplyScalar(0.5); c.y = Math.min(c.y, 120);
    const back = cam.position.clone().sub(c), far = back.length(), vf = cam.fov * RAD, hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect), near = Math.max(500, 1.3 * 0.5 * lo.distanceTo(hi) / Math.sin(Math.min(vf, hf) / 2));
    goal = { from: ctl.target.clone(), to: c, cam: cam.position.clone(), end: c.clone().addScaledVector(back.normalize(), Math.min(far, near)), t0: performance.now() }; draw();
  }
  let goal = null;

  // a tap names a piece (or nothing); a drag turns the view
  let down = null;
  canvasEl.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY] });
  canvasEl.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) { down = null; return } down = null;
    const b = canvasEl.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.layers.enableAll(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1), cam);
    const visibleAll = o => { for (; o; o = o.parent) if (!o.visible) return false; return true };
    const hit = ray.intersectObjects(meshes.filter(visibleAll), false)[0]; onPick(hit ? hit.object.userData.piece : '') });

  // drawing, only when something changed: a piece's state, the view turned or zoomed (and easing out), a piece flown to.
  // While someone is at it (a drag, a pinch, the wheel) and for a moment after, the water, clouds, cranes, rotors and
  // traffic move too; then all is still and nothing is drawn. Nothing is drawn while the page is hidden or the island is
  // off screen. The shadows are drawn again when what casts them changed, at most about seven times a second. How long
  // each frame takes (from it to the next the screen shows) sets the pixels drawn while the view keeps changing: a
  // quarter fewer each way when four frames run under 30 a second, back up when they run fast. A single change, and the
  // view once it is still again, are drawn at the screen's full pixels.
  let w0 = 0, h0 = 0, raf = 0, last = 0, want = false, visible = true, disposed = false, frames = 0, ticks = 0, liveUntil = 0, lastShadow = -1e9, dirty = true, timer = 0, rest = 0, ms = 0, drawnAt = -1e9, timing = false, resized = true, still = true;
  const paced = [], recent = [], waiting = [], typical = () => { const s = [...recent].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0 };
  const shadows = () => { dirty = true };
  const wake = (t = 2500) => { liveUntil = Math.max(liveUntil, performance.now() + t); draw() };
  const later = (f, t = 0) => setTimeout(() => { if (!disposed) f() }, t);
  function draw() { want = true; if (!raf && !disposed) raf = requestAnimationFrame(frame) }
  const resize = () => { if (!resized && r.getPixelRatio() === ratio) return; const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; resized = false;   // the stage's size read only when it changed (a read forces the page's layout)
    if (w !== w0 || h !== h0 || r.getPixelRatio() !== ratio) { const sized = w !== w0 || h !== h0; w0 = w; h0 = h; r.setPixelRatio(ratio); r.setSize(w, h, false); if(style==='detailed')mirror.setSize(Math.max(1, Math.round(w * ratio * reflect)), Math.max(1, Math.round(h * ratio * reflect)));
      if (sized) { cam.aspect = w / h; cam.updateProjectionMatrix(); refit() } } };
  function pace(t) { paced.push(t); if (paced.length < 4) return;
    const m = [...paced].sort((a, b) => a - b)[2]; paced.length = 0;
    if (m > 34) motion = Math.max(most / 2, motion * 0.75); else if (m < 20) motion = Math.min(most, motion / 0.75) }
  function frame(now) {
    raf = 0; if (!visible || disposed) return;
    if (timing) { timing = false; const t = performance.now() - drawnAt; recent.push(t); if (recent.length > 24) recent.shift(); if (ratio === motion) pace(t) }   // the frame drawn last, timed from its start to when the next could start
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (goal) { const t = Math.min(1, (now - goal.t0) / 700), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; ctl.target.lerpVectors(goal.from, goal.to, e); cam.position.lerpVectors(goal.cam, goal.end, e); if (t >= 1) goal = null; want = true }
    const moved = ctl.update(), live = now < liveUntil;
    if (!want && !moved && !live) return;
    want = false; ratio = still ? most : motion; still = false; resize();
    if (live) { water.material.uniforms.time.value += dt * 0.6; skyMat.uniforms.time.value += dt; for (const g of cranes) if (g.visible) g.head.rotation.y += dt * 0.05;
      for (const x of rotors) if (pieces.get(x.piece)?.spinning) x.g.rotateOnAxis(x.axis, dt * 1.2); for (const t of movers) if (t.group.visible) placeTraffic(t, dt); if (++ticks % 45 === 0) shadows() }
    if (pieces.size && style === 'detailed') environment();
    if (dirty) { const since = now - lastShadow; if (since >= 140) { r.shadowMap.needsUpdate = true; dirty = false; lastShadow = now } else { clearTimeout(timer); timer = later(draw, 140 - since) } }
    spread(); const t0 = performance.now(); r.render(sc, cam); ms = performance.now() - t0; frames++; host.dataset.ms = ms.toFixed(1);
    drawnAt = t0; timing = true;
    if (frames === 1 && !pieces.size) later(warmUp);
    if (pieces.size) for (const f of waiting.splice(0)) f();
    clearTimeout(rest); rest = later(() => { paced.length = 0; still = true; if (ratio !== most) draw() }, Math.min(1500, Math.max(300, 3 * typical())));   // still (no frame for three frames' time): the full pixels
    raf = requestAnimationFrame(frame);   // the next frame: drawn if anything still moves, else only this one's time taken
  }
  // pins that would cover each other on screen sit side by side: nearest first, the next one step right, then left
  const at = new THREE.Vector3();
  function spread() {
    const pins = [...pieces.values()].filter(p => p.pin?.visible).map(p => { at.copy(p.pin.position).project(cam); return { s: p.pin, x: at.x, y: at.y, z: at.z } }).sort((a, b) => a.z - b.z), placed = [];
    const w = cam.projectionMatrix.elements[0] * 0.034, h = cam.projectionMatrix.elements[5] * 0.0425;
    for (const p of pins) { let k = 0;
      for (const step of [0, 1, -1, 2, -2]) { k = step; const x = p.x + step * w * 1.08; if (!placed.some(q => Math.abs(q.x - x) < w && Math.abs(q.y - p.y) < h)) break }
      p.s.center.x = 0.5 - k * 1.08; placed.push({ x: p.x + k * w * 1.08, y: p.y }) }
  }
  // before the model comes (while the page's facts are worked out): the sky's light, the shaders the island draws with
  // (three's own for the same materials, for the view and for the water's reflection; a plain white map stands in for
  // each texture, as the shader is the same), then its textures made and sent to the GPU, a step at a time, so the first
  // frame with the island waits on none of them
  function warmUp() {
    const box = new THREE.BoxGeometry(1, 1, 1), cut = new THREE.Plane(), mesh = m => new THREE.Mesh(box, m), many = m => { const x = new THREE.InstancedMesh(box, m, 1); x.setColorAt(0, new THREE.Color()); return x };
    const compile = (objs, both) => { const s = new THREE.Scene(); s.add(...objs); r.compile(s, cam, sc); if (both) { const was = r.getRenderTarget(); r.setRenderTarget(mirror); r.compile(s, cam, sc); r.setRenderTarget(was) } };
    const rich = style === 'detailed', own = o => rich ? new THREE.MeshStandardMaterial(o) : surface(o);   // the other looks: their own few shaders and textures
    const glass = rich ? new THREE.MeshPhysicalMaterial({ map: WHITE, roughnessMap: WHITE, metalnessMap: WHITE, normalMap: WHITE, emissiveMap: WHITE, clearcoat: 0.5, clippingPlanes: [cut] }) : surface({ clippingPlanes: [cut] });
    const steps = [...rich ? [environment] : [],
      () => compile([mesh(plain({ clippingPlanes: [cut, NONE] })), mesh(glass), mesh(own({ map: WHITE })), mesh(own({ map: WHITE, vertexColors: true, emissiveMap: WHITE }))], rich),
      () => compile([mesh(ghost(cut)), new THREE.LineSegments(new THREE.EdgesGeometry(box), lines(0xffffff, 1, cut)), new THREE.Sprite(pinMaterial(WHITE)), mesh(sheetMaterial(WHITE)), many(own({ map: null }))], false),
      ...(rich ? ['fill', 'concrete', 'stone', 'podium', 'frame', 'ground', 'facade', 'runway', 'helipad', 'solar'] : style === 'stylized' ? [...KEEP] : []).map(k => () => r.initTexture(tex(k))),
      () => { if (rich) for (const t of Object.values(wallTex())) r.initTexture(t); r.initTexture(WHITE) }];
    const next = () => { if(pieces.size){box.dispose();return} const s = steps.shift(); if (s) { s(); later(next) } else box.dispose() }; next();
  }
  ctl.addEventListener('change', draw); ctl.addEventListener('start', () => wake());
  const ro = new ResizeObserver(() => { resized = true; draw() }); ro.observe(host);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) draw() }); io.observe(host);
  addEventListener('visibilitychange', () => { if (!document.hidden) draw() });
  world(); draw();

  return {
    add, set, shore, lakebed, scenery, showScenery, look, draw, wake,
    fit(box, how) { fitted = [box, how]; fit(box, how) }, focus,
    has: id => pieces.has(id),
    spin(id, on) { const p = pieces.get(id); if (p) p.spinning = !!on },
    // when the next frame with the model in it is drawn
    drawn: () => new Promise(f => { waiting.push(f); draw() }),
    get info() { return { gpu, ratio, motion, most, ms, frame: recent.length ? typical() : null, frames, look: style, shadow: light.shadow.mapSize.x, calls:r.info.render.calls, triangles:r.info.render.triangles, geometries:r.info.memory.geometries, textures:r.info.memory.textures } },
    // the reader's speed settings (4D's Speed; the owner, 18DEC2026: "settings for speed boosts. Like wire frame, LOD details
    // toggles"): detail low draws one pixel a point and half the reflection, high the screen's every pixel; shadows off skips
    // the shadow map; wire draws every lit surface as its lines; look, stylized, blueprint or detailed, kept in this browser
    // for every page (none given: the one in use). Moving still draws coarser, and still sharpens (frame)
    speed({ detail: d = 'auto', shadows: on = true, wire = false, look: l } = {}) {
      const quality = renderQuality(d,phone,devicePixelRatio,detail);
      most = quality.pixels; reflect = quality.reflection; motion = Math.min(motion, most);
      if (light.shadow.mapSize.x !== quality.shadow) { light.shadow.map?.dispose(); light.shadow.map = null; light.shadow.mapSize.set(quality.shadow,quality.shadow) }
      shade = !!on; wired = !!wire; if (LOOKS.includes(l) && l !== style) { style = l; try { localStorage.setItem('taskiap.look', l) } catch (e) {} restyle() } else world();
      sc.traverse(o => { if (o.isMesh && o.material) for (const m of [].concat(o.material)) if (!m.isShaderMaterial && o !== calm && o !== paper) { if (m.wireframe !== !!wire) { m.wireframe = !!wire; m.needsUpdate = true } } });
      w0 = 0; resized = true; still = true; shadows(); draw();
    },
    // the test's look at the drawing: 64 points over the canvas, how many are lit, and how many change when the model's
    // pieces are hidden (so the sky alone can't pass for a drawn model)
    pixels() {
      const g = r.getContext(), read = () => { r.shadowMap.needsUpdate = true; r.render(sc, cam); const px = new Uint8Array(4 * 64), w = g.drawingBufferWidth, h = g.drawingBufferHeight;
        for (let i = 0; i < 64; i++) g.readPixels(Math.floor((i % 8 + 0.5) * w / 8), Math.floor((Math.floor(i / 8) + 0.5) * h / 8), 1, 1, g.RGBA, g.UNSIGNED_BYTE, px.subarray(4 * i, 4 * i + 4)); return px };
      const a = read(), was = [...pieces.values()].map(p => p.group.visible); for (const p of pieces.values()) { p.group.visible = false; if (p.craneGroup) p.craneGroup.userData.was = p.craneGroup.visible, p.craneGroup.visible = false; if (p.pin) p.pin.userData.was = p.pin.visible, p.pin.visible = false }
      const b = read(); [...pieces.values()].forEach((p, i) => { p.group.visible = was[i]; if (p.craneGroup) p.craneGroup.visible = p.craneGroup.userData.was; if (p.pin) p.pin.visible = p.pin.userData.was }); shadows(); draw();
      let lit = 0, model = 0; for (let i = 0; i < 64; i++) { const j = 4 * i; if (a[j] + a[j + 1] + a[j + 2] > 30) lit++; if (Math.abs(a[j] - b[j]) + Math.abs(a[j + 1] - b[j + 1]) + Math.abs(a[j + 2] - b[j + 2]) > 24) model++ }
      return { lit, model };
    },
    dispose() { disposed = true; cancelAnimationFrame(raf); clearTimeout(timer); clearTimeout(rest); ro.disconnect(); io.disconnect(); ctl.dispose(); sc.traverse(o => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach(m => { m.map?.dispose(); m.dispose() }) }); for (const t of Object.values(textures)) t.dispose(); pm?.dispose(); lakeNormals?.dispose();flatNormal.dispose(); mirror.dispose(); r.dispose(); canvasEl.remove() },
  };
}
