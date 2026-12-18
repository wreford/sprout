// 3D for any page, through one door: the only file that imports three.js (MIT, r187 from the npm registry, in
// engine/vendor/three with its LICENSE; decision 143). A page asks for what it needs in its own words: a scene on an
// element with sky, sun, soft shadows, water and tone mapping; pieces made from a model element's solids, each drawn as
// a kind of material (glass, concrete, fill, stone, runway, helipad, solar, white, pipe); each piece's state (hidden,
// ghost, rising to a fraction along an axis, built, held, painted, picked, a crane on it); a tap that names the piece;
// resize and dispose. Swapping three.js for something else later is rewriting this file alone.
// Site metres in (x east, y north, z up; a solid is a box [x0, x1, y0, y1, z0, z1] or a beam {from, to, size}), as the
// model publishes them (2/demo/harbour-island.js). Full quality first: the only fallbacks are by what the device can do
// (no WebGL 2: a plain message; a renderer slower than 40 ms a frame: drawn when something changes, not every frame).
// The colours here are what things look like (sky, water, steel, a crane's yellow), never a status: a status colour
// comes from the page, from the kit.
import * as THREE from '../../engine/vendor/three/three.module.min.js';
import { OrbitControls } from '../../engine/vendor/three/OrbitControls.js';
import { Sky } from '../../engine/vendor/three/Sky.js';
import { Water } from '../../engine/vendor/three/Water.js';

const V = (x, y, z) => new THREE.Vector3(x, z, -y);   // site metres to three's (x east, y up, z south), as Xtrůd's viewport
const RAD = Math.PI / 180;
// a seeded draw, so the textures are the same on every visit
const seeded = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296 };

// ---- textures, drawn once on a canvas: a curtain wall, concrete, sand, stone, solar cells, a runway and a helipad
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c }
const grey = v => `rgb(${v} ${v} ${v})`;
function speckle(g, w, h, base, spread, n, r, seed) { const rnd = seeded(seed); g.fillStyle = grey(base); g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const v = Math.round(base + (rnd() - 0.5) * spread); g.fillStyle = grey(Math.max(0, Math.min(255, v))); g.globalAlpha = 0.35 + rnd() * 0.5; const s = r * (0.3 + rnd()); g.fillRect(rnd() * w, rnd() * h, s, s) } g.globalAlpha = 1 }
function blotch(g, w, h, n, r, dark, seed) { const rnd = seeded(seed);
  for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, s = r * (0.4 + rnd()), k = g.createRadialGradient(x, y, 0, x, y, s), a = 0.05 + rnd() * 0.1;
    k.addColorStop(0, dark ? `rgb(0 0 0 / ${a})` : `rgb(255 255 255 / ${a})`); k.addColorStop(1, 'rgb(0 0 0 / 0)'); g.fillStyle = k;
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.save(); g.translate(dx, dy); g.fillRect(x - s, y - s, 2 * s, 2 * s); g.restore() } } }
const TEX = {
  // a curtain wall: 8 panels of 1.5 m by 8 floors of 3.6 m; vision glass each a little different, a spandrel at each slab
  glass: () => canvas(512, 512, (g, w, h) => { const rnd = seeded(7), pw = w / 8, fh = h / 8;
    for (let f = 0; f < 8; f++) for (let p = 0; p < 8; p++) { const v = 200 + Math.round(rnd() * 40 - (rnd() < 0.18 ? 50 : 0)); g.fillStyle = grey(v); g.fillRect(p * pw, f * fh, pw, fh) }
    g.fillStyle = grey(96); for (let f = 0; f < 8; f++) g.fillRect(0, f * fh, w, fh * 0.24);
    g.fillStyle = grey(70); for (let p = 0; p <= 8; p++) g.fillRect(p * pw - 1.5, 0, 3, h); for (let f = 0; f <= 8; f++) g.fillRect(0, f * fh - 1, w, 2) }),
  glassRough: () => canvas(512, 512, (g, w, h) => { const fh = h / 8; g.fillStyle = grey(14); g.fillRect(0, 0, w, h); g.fillStyle = grey(170); for (let f = 0; f < 8; f++) g.fillRect(0, f * fh, w, fh * 0.24);
    g.fillStyle = grey(120); for (let p = 0; p <= 8; p++) g.fillRect(p * w / 8 - 1.5, 0, 3, h) }),
  concrete: () => canvas(256, 256, (g, w, h) => { speckle(g, w, h, 214, 40, 5000, 2, 11); blotch(g, w, h, 30, 60, true, 12); g.fillStyle = grey(150); g.globalAlpha = 0.5; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 1.5); g.globalAlpha = 1 }),
  fill: () => canvas(512, 512, (g, w, h) => { speckle(g, w, h, 222, 50, 22000, 2, 21); blotch(g, w, h, 60, 90, true, 22); blotch(g, w, h, 30, 70, false, 23) }),
  stone: () => canvas(256, 256, (g, w, h) => { const rnd = seeded(31); g.fillStyle = grey(70); g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) for (let x = -(y % 64 ? 24 : 0); x < w; x += 48 + Math.round(rnd() * 16)) { g.fillStyle = grey(150 + Math.round(rnd() * 70)); g.fillRect(x + 2, y + 2, 46, 28) } blotch(g, w, h, 20, 50, true, 32) }),
  solar: () => canvas(128, 128, (g, w, h) => { g.fillStyle = grey(235); g.fillRect(0, 0, w, h); g.fillStyle = grey(150); for (let i = 0; i <= 8; i++) { g.fillRect(i * 16 - 1, 0, 2, h); g.fillRect(0, i * 16 - 1, w, 2) } g.fillStyle = grey(255); g.fillRect(0, 0, w, 3) }),
  asphalt: () => canvas(256, 256, (g, w, h) => { speckle(g, w, h, 150, 70, 9000, 1.5, 41); blotch(g, w, h, 30, 50, true, 42) }),
  // the runway's top, once along its length: edge lines, a dashed centre line, threshold bars and touchdown marks
  runway: () => canvas(4096, 160, (g, w, h) => { speckle(g, w, h, 70, 30, 30000, 2, 51); g.fillStyle = grey(240);
    g.fillRect(0, 6, w, 3); g.fillRect(0, h - 9, w, 3); for (let x = 260; x < w - 260; x += 110) g.fillRect(x, h / 2 - 2, 60, 4);
    for (const x0 of [30, w - 110]) for (let k = 0; k < 8; k++) g.fillRect(x0, 22 + k * 15, 80, 9);
    for (const x0 of [380, w - 470]) { g.fillRect(x0, 40, 90, 12); g.fillRect(x0, h - 52, 90, 12) } }),
  helipad: () => canvas(256, 256, (g, w, h) => { speckle(g, w, h, 80, 26, 3000, 2, 61); g.strokeStyle = grey(245); g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, w * 0.36, 0, 2 * Math.PI); g.stroke();
    g.fillStyle = grey(245); g.fillRect(w * 0.36, h * 0.3, 18, h * 0.4); g.fillRect(w * 0.64 - 18, h * 0.3, 18, h * 0.4); g.fillRect(w * 0.36, h * 0.47, w * 0.28, 16) }),
};
// the water's ripples: a height field of crossing waves that tiles, turned into normals
function waterNormals() {
  const n = 256, rnd = seeded(71), waves = Array.from({ length: 14 }, () => [1 + Math.floor(rnd() * 9), Math.floor(rnd() * 13) - 6, rnd() * 6.28, 0.4 + rnd()]);
  const hgt = (x, y) => waves.reduce((s, [a, b, p, k]) => s + k * Math.sin(2 * Math.PI * (a * x + b * y) / n + p) / Math.hypot(a, b), 0);
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = hgt(x + 1, y) - hgt(x - 1, y), dy = hgt(x, y + 1) - hgt(x, y - 1), l = Math.hypot(dx, dy, 1), i = 4 * (y * n + x);
    data[i] = 128 + 127 * -dx / l; data[i + 1] = 128 + 127 * -dy / l; data[i + 2] = 128 + 127 / l; data[i + 3] = 255 }
  const t = new THREE.DataTexture(data, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t;
}

// a box's geometry with its texture coordinates in metres (so a texture repeats at its real size), the vertical faces'
// counted from the ground so floors line up from one box to the next
function boxGeometry(w, h, d, y0, metres) {
  const g = new THREE.BoxGeometry(w, h, d); if (!metres) return g;
  const uv = g.attributes.uv, size = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < uv.count; i++) { const f = Math.floor(i / 4), [su, sv] = size[f]; uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv + (f === 2 || f === 3 ? 0 : y0)) }
  return g;
}

const KINDS = {   // how each kind of thing looks: its texture (and its size in metres), its surface
  glass: { tex: 'glass', rough: 'glassRough', size: [12, 28.8], metalness: 0.85, roughness: 1, env: 1.4, physical: true },
  building: { tex: 'glass', rough: 'glassRough', size: [9, 21.6], metalness: 0.35, roughness: 1, env: 1 },
  concrete: { tex: 'concrete', size: [16, 16], roughness: 0.88 },
  fill: { tex: 'fill', size: [90, 90], roughness: 1 },
  stone: { tex: 'stone', size: [6, 6], roughness: 0.95 },
  asphalt: { tex: 'asphalt', size: [10, 10], roughness: 0.9 },
  runway: { tex: 'runway', whole: true, roughness: 0.85 },
  helipad: { tex: 'helipad', whole: true, roughness: 0.8 },
  solar: { tex: 'solar', size: [2, 2], metalness: 0.5, roughness: 0.28 },
  white: { roughness: 0.4 },
  pipe: { roughness: 0.45, metalness: 0.35 },
};
const SKY = { turbidity: 2.2, rayleigh: 2.6, mieCoefficient: 0.003, mieDirectionalG: 0.86 };

export function scene(host, { sun = [218, 21], held, picked, onPick = () => {} } = {}) {   // held and picked: the page's colours (the kit's)
  const canvasEl = document.createElement('canvas'); canvasEl.className = 'scene-gl';
  const gl = canvasEl.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
  if (!gl) { host.textContent = 'This browser can\'t draw 3D (it has no WebGL 2).'; return null }
  host.appendChild(canvasEl);
  const r = new THREE.WebGLRenderer({ canvas: canvasEl, context: gl, antialias: true });
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.56;
  r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.localClippingEnabled = true;
  const info = gl.getExtension('WEBGL_debug_renderer_info'), gpu = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 2, 60000);
  const ctl = new OrbitControls(cam, canvasEl); ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.maxPolarAngle = 87 * RAD; ctl.minDistance = 60; ctl.maxDistance = 9000; ctl.screenSpacePanning = false;
  const aniso = r.capabilities.getMaxAnisotropy(), textures = {};
  const tex = (name, srgb = true) => { if (textures[name]) return textures[name]; const t = new THREE.CanvasTexture(TEX[name]()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return textures[name] = t };

  // the sun and the sky it lights; the sky is the light everything else reflects
  const sunDir = new THREE.Vector3(Math.sin(sun[0] * RAD) * Math.cos(sun[1] * RAD), Math.sin(sun[1] * RAD), -Math.cos(sun[0] * RAD) * Math.cos(sun[1] * RAD));   // sun: [azimuth from north, clockwise; elevation]
  const sky = new Sky(); sky.scale.setScalar(50000); for (const k in SKY) sky.material.uniforms[k].value = SKY[k]; sky.material.uniforms.sunPosition.value.copy(sunDir); sc.add(sky);
  const pm = new THREE.PMREMGenerator(r), skyOnly = new THREE.Scene(), sky2 = new Sky(); sky2.scale.setScalar(50000); for (const k in SKY) sky2.material.uniforms[k].value = SKY[k];
  sky2.material.uniforms.sunPosition.value.copy(sunDir); skyOnly.add(sky2); sc.environment = pm.fromScene(skyOnly, 0, 1, 60000).texture; sc.environmentIntensity = 0.42;
  sc.fog = new THREE.FogExp2(0xc4d2dc, 0.0001);
  const light = new THREE.DirectionalLight(0xffdcb4, 5.2); light.position.copy(sunDir).multiplyScalar(2400); light.castShadow = true;
  light.shadow.mapSize.set(4096, 4096);
  Object.assign(light.shadow.camera, { left: -900, right: 900, top: 900, bottom: -900, near: 100, far: 5200 }); light.shadow.camera.updateProjectionMatrix(); light.shadow.bias = -0.0003; light.shadow.normalBias = 0.8; light.shadow.radius = 3;
  sc.add(light, light.target); sc.add(new THREE.HemisphereLight(0xdfeaf5, 0x5b5446, 0.18));

  // the lake to the horizon, a bed under it so what is under the water reads, and the shore's land
  const water = new Water(new THREE.PlaneGeometry(60000, 60000), { textureWidth: 1024, textureHeight: 1024, waterNormals: waterNormals(), sunDirection: sunDir.clone(), sunColor: 0xfff4e0,
    waterColor: 0x0b4258, distortionScale: 1.3, fog: true, alpha: 0.84 });
  water.rotation.x = -Math.PI / 2; water.position.y = -0.3; water.material.transparent = true; water.material.uniforms.size.value = 0.9; water.receiveShadow = true; sc.add(water);
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), new THREE.MeshStandardMaterial({ color: 0x1d2a25, roughness: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.y = -34; sc.add(bed);
  const pieces = new Map(), meshes = [], cranes = [];
  let land = null;

  // a piece: its solids as real meshes (kept below the cut), the plan above the cut as a ghost, its outline for held or
  // picked, a deck where a rising box is cut, and its crane
  function add(id, shapes, { kind = 'concrete', colour, axis = 'up' } = {}) {
    const k = KINDS[kind] ?? KINDS.concrete, group = new THREE.Group(), below = new THREE.Plane(), above = new THREE.Plane();
    const p = { id, kind, group, below, above, axis, solids: [], show: 'built', fraction: 1, crane: null };
    const params = { color: new THREE.Color(k.whole ? 0xffffff : colour ?? 0xcccccc), roughness: k.roughness ?? 0.8, metalness: k.metalness ?? 0, envMapIntensity: k.env ?? 1, clippingPlanes: [below], side: THREE.FrontSide };
    if (k.tex) { params.map = tex(k.tex); if (!k.whole) params.map.repeat.set(1 / k.size[0], 1 / k.size[1]) }
    if (k.rough) { params.roughnessMap = tex(k.rough, false); params.roughnessMap.repeat.set(1 / k.size[0], 1 / k.size[1]) }
    if (k.physical) params.color.multiplyScalar(0.5);   // glass reads darker than the sky it reflects
    p.mat = k.physical ? new THREE.MeshPhysicalMaterial({ ...params, clearcoat: 0.4, clearcoatRoughness: 0.08 }) : new THREE.MeshStandardMaterial(params);
    p.pmat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0, clippingPlanes: [below] });
    p.gmat = new THREE.MeshBasicMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.1, depthWrite: false, clippingPlanes: [above] });
    p.glmat = new THREE.LineBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.55, clippingPlanes: [above] });
    p.mmat = new THREE.LineBasicMaterial({ color: held, transparent: true, opacity: 0.95, depthTest: true });
    p.deck = new THREE.MeshStandardMaterial({ color: 0xb9b6ae, roughness: 0.9 });
    const lo = new THREE.Vector3(Infinity, Infinity, Infinity), hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
    for (const s of shapes) { let geo, pos, quat = null, box = null;
      if (Array.isArray(s)) { const [x0, x1, y0, y1, z0, z1] = s, w = Math.max(0.05, x1 - x0), h = Math.max(0.05, z1 - z0), d = Math.max(0.05, y1 - y0);
        geo = boxGeometry(w, h, d, z0, !k.whole); pos = V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); box = s }
      else { const a = V(...s.from), b = V(...s.to), len = a.distanceTo(b); geo = new THREE.BoxGeometry(s.size, s.size, len); pos = a.clone().add(b).multiplyScalar(0.5);
        quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), b.clone().sub(a).normalize()) }
      const m = new THREE.Mesh(geo, p.mat); m.position.copy(pos); if (quat) m.quaternion.copy(quat); m.castShadow = m.receiveShadow = true; m.userData.piece = id;
      const g = new THREE.Mesh(geo, p.gmat); g.position.copy(pos); if (quat) g.quaternion.copy(quat); g.userData.piece = id; g.renderOrder = 2;
      const edges = new THREE.EdgesGeometry(geo, 30), gl = new THREE.LineSegments(edges, p.glmat), ml = new THREE.LineSegments(edges, p.mmat);
      for (const l of [gl, ml]) { l.position.copy(pos); if (quat) l.quaternion.copy(quat) } gl.renderOrder = 3; ml.renderOrder = 4;
      const cap = box ? new THREE.Mesh(new THREE.BoxGeometry(box[1] - box[0] + 0.6, 0.9, box[3] - box[2] + 0.6), p.deck) : null; if (cap) { cap.castShadow = cap.receiveShadow = true; cap.visible = false; group.add(cap) }
      group.add(m, g, gl, ml); meshes.push(m, g); p.solids.push({ m, g, gl, ml, box, cap });
      geo.computeBoundingBox(); const bb = geo.boundingBox.clone().applyMatrix4(m.matrixWorld.compose(m.position, m.quaternion, m.scale)); lo.min(bb.min); hi.max(bb.max) }
    p.lo = lo; p.hi = hi; pieces.set(id, p); sc.add(group); set(id, {}); return p;
  }
  // the direction a piece grows in, in three's terms: up, or along the ground from one end (site axes: +x east, -y from the north)
  const dirOf = axis => ({ up: [0, 1, 0], '+x': [1, 0, 0], '-x': [-1, 0, 0], '+y': [0, 0, -1], '-y': [0, 0, 1] })[axis] ?? [0, 1, 0];
  // a piece's state: show is hidden, ghost, rising (with fraction) or built; held tints and outlines it, picked outlines it;
  // paint (a colour, or null) colours it in place of its material, a status the page chose; crane, a tower crane while it rises
  function set(id, st) {
    const p = pieces.get(id); if (!p) return; Object.assign(p, st);
    const f = p.show === 'built' ? 1 : p.show === 'rising' ? Math.max(0, Math.min(1, p.fraction ?? 0)) : 0, n = new THREE.Vector3(...dirOf(p.axis));
    const corners = []; for (const x of [p.lo.x, p.hi.x]) for (const y of [p.lo.y, p.hi.y]) for (const z of [p.lo.z, p.hi.z]) corners.push(n.dot(new THREE.Vector3(x, y, z)));
    const s0 = Math.min(...corners), s1 = Math.max(...corners), cut = f >= 1 ? s1 + 1 : f <= 0 ? s0 - 1 : s0 + f * (s1 - s0);
    p.below.set(n.clone().negate(), cut); p.above.set(n.clone(), -cut);
    const shown = p.show !== 'hidden', mat = p.paint ? p.pmat : p.mat; if (p.paint) p.pmat.color.set(p.paint);
    p.mat.emissive.set(p.held ? held : 0x000000); p.mat.emissiveIntensity = p.held ? 0.28 : 0;
    p.mmat.color.set(p.picked ? picked : held); p.mmat.opacity = p.picked ? 1 : 0.9;
    for (const s of p.solids) { s.m.material = mat; s.m.visible = shown && f > 0; s.g.visible = s.gl.visible = shown && f < 1; s.ml.visible = shown && (p.held || p.picked);
      if (s.cap) { s.cap.visible = shown && p.axis === 'up' && f > 0 && f < 1 && cut > s.box[4] + 0.5 && cut < s.box[5] - 0.2; s.cap.position.copy(V((s.box[0] + s.box[1]) / 2, (s.box[2] + s.box[3]) / 2, cut - 0.45)) } }
    craneOn(p, shown && p.crane && f > 0 && f < 1 ? cut : null);
    draw();
  }

  // a tower crane on a rising tower, its mast in the core, its jib turning slowly
  const yellow = new THREE.MeshStandardMaterial({ color: 0xf0b323, roughness: 0.5, metalness: 0.2 }), dark = new THREE.MeshStandardMaterial({ color: 0x2f3337, roughness: 0.6 });
  function craneOn(p, top) {
    if (top == null) { if (p.craneGroup) p.craneGroup.visible = false; return }
    if (!p.craneGroup) { const g = new THREE.Group(), part = (w, h, d, x, y, z, m = yellow) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b };
      g.mast = part(2.4, 1, 2.4, 0, 0.5, 0); const head = new THREE.Group(); g.add(head); g.head = head;
      const jib = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m ?? yellow); b.position.set(x, y, z); b.castShadow = true; head.add(b) };
      jib(62, 1.8, 1.8, 31, 0, 0); jib(20, 1.6, 1.6, -10, 0, 0); jib(6, 3.2, 2.8, -17, -1.6, 0, dark); jib(2.6, 2.4, 2.6, 2.2, -1.6, 1.8, dark); jib(1.4, 7, 1.4, 0, 4.2, 0);
      const hook = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1, 0.15), dark); hook.position.set(38, 0, 0); head.add(hook); g.hook = hook;
      sc.add(g); p.craneGroup = g; cranes.push(g) }
    const g = p.craneGroup, base = p.lo.y, c = p.solids.filter(s => s.box).sort((a, b) => (a.box[1] - a.box[0]) - (b.box[1] - b.box[0]))[0]?.box ?? [0, 0, 0, 0];
    const x = (c[0] + c[1]) / 2, y = (c[2] + c[3]) / 2, h = top - base + 18;
    g.position.copy(V(x, y, 0)); g.position.y = base; g.mast.scale.y = h; g.mast.position.y = h / 2; g.head.position.y = h; g.hook.scale.y = 14; g.hook.position.y = -8; g.visible = true;
  }

  // the shore as the model has it: a strip of land, fading into the haze
  function shore(box) { if (land) return; const [x0, x1, y0, y1, z0, z1] = box, map = tex('fill').clone(); map.repeat.set(1 / 120, 1 / 120); map.needsUpdate = true;
    const m = new THREE.Mesh(boxGeometry(x1 - x0, z1 - z0, y1 - y0, z0, true), new THREE.MeshStandardMaterial({ color: 0x8f8a72, map, roughness: 1 }));
    m.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); m.receiveShadow = true; sc.add(m); land = m }

  // the camera: from a bearing and a height above the horizon, far enough to hold the box
  function fit(box, { bearing = 140, tilt = 26, closer = 1, lift = 0 } = {}) {
    const c = V((box[0] + box[1]) / 2, (box[2] + box[3]) / 2, (box[4] + box[5]) / 2 * 0.6 + lift), rad = 0.5 * Math.hypot(box[1] - box[0], box[3] - box[2], (box[5] - box[4]) * 0.6);
    const vf = cam.fov * RAD, hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect), d = closer * rad / Math.sin(Math.min(vf, hf) / 2);
    cam.position.set(c.x + d * Math.cos(tilt * RAD) * Math.sin(bearing * RAD), c.y + d * Math.sin(tilt * RAD), c.z - d * Math.cos(tilt * RAD) * Math.cos(bearing * RAD));
    ctl.target.copy(c); ctl.update(); draw();
  }
  function focus(ids) {   // turn to a piece: the camera keeps its bearing and moves its target to the piece's middle
    const lo = new THREE.Vector3(Infinity, Infinity, Infinity), hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
    for (const id of ids) { const p = pieces.get(id); if (p) { lo.min(p.lo); hi.max(p.hi) } } if (!isFinite(lo.x)) return;
    const c = lo.clone().add(hi).multiplyScalar(0.5); c.y = Math.min(c.y, 120); const shift = c.clone().sub(ctl.target); goal = { from: ctl.target.clone(), to: c, cam: cam.position.clone(), shift, t0: performance.now() }; draw();
  }
  let goal = null;

  // a tap names a piece (or nothing); a drag turns the view
  let down = null;
  canvasEl.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY] });
  canvasEl.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) { down = null; return } down = null;
    const b = canvasEl.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1), cam);
    const hit = ray.intersectObjects(meshes.filter(m => m.visible && m.parent.visible), false)[0]; onPick(hit ? hit.object.userData.piece : '') });

  // drawing: every frame where the device keeps up (the water moves, the cranes turn), else only when something changed
  let w0 = 0, h0 = 0, want = true, slow = false, frames = 0, spent = 0, raf = 0, last = performance.now(), visible = true;
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (w && h && (w !== w0 || h !== h0)) { w0 = w; h0 = h; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); want = true } };
  function draw() { want = true; if (!raf) raf = requestAnimationFrame(frame) }
  function frame(now) {
    raf = 0; if (!visible) return; size();
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (goal) { const t = Math.min(1, (now - goal.t0) / 700), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; ctl.target.lerpVectors(goal.from, goal.to, e); cam.position.copy(goal.cam).addScaledVector(goal.shift, e); if (t >= 1) goal = null; want = true }
    const moved = ctl.update(); if (!slow) { water.material.uniforms.time.value += dt * 0.6; for (const g of cranes) if (g.visible) g.head.rotation.y += dt * 0.05; }
    if (want || moved || !slow) { const t0 = performance.now(); r.render(sc, cam); const ms = performance.now() - t0; want = false;
      if (frames < 12) { frames++; spent += ms; if (frames === 12 && spent / 12 > 40) slow = true } host.dataset.ms = ms.toFixed(1) }
    if (!slow || goal || moved) raf = requestAnimationFrame(frame);
  }
  ctl.addEventListener('change', draw);
  const ro = new ResizeObserver(() => draw()); ro.observe(host);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) draw() }); io.observe(host);
  addEventListener('visibilitychange', () => { if (!document.hidden) draw() });
  draw();

  return {
    add, set, fit, focus, shore, draw,
    has: id => pieces.has(id),
    get info() { return { gpu, slow, ms: +(host.dataset.ms || 0) } },
    pixels() { r.render(sc, cam); const g = r.getContext(), px = new Uint8Array(4 * 64), w = g.drawingBufferWidth, h = g.drawingBufferHeight; let lit = 0;
      for (let i = 0; i < 64; i++) { g.readPixels(Math.floor((i % 8 + 0.5) * w / 8), Math.floor((Math.floor(i / 8) + 0.5) * h / 8), 1, 1, g.RGBA, g.UNSIGNED_BYTE, px.subarray(4 * i, 4 * i + 4)); if (px[4 * i] + px[4 * i + 1] + px[4 * i + 2] > 30) lit++ } return lit },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); ctl.dispose(); sc.traverse(o => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()) }); for (const t of Object.values(textures)) t.dispose(); pm.dispose(); r.dispose(); canvasEl.remove() },
  };
}
