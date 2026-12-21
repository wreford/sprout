// The 3D viewport: shaded bodies with their edges, a grid on the Top plane, an axis triad, orbit/pan/zoom with an
// orthographic camera, standard views, picking a face back to its feature, and highlights for whatever is selected.
import * as THREE from "three";
import { OrbitControls } from "three";
import { Walker } from "./walk.js";

const SECTION = 0x5c5c5c, SEL = 0x262626, TINT = 0xb0b0b0, SKETCH_FULL = 0x15181d, SKETCH_UNDER = 0x5a5a5a, EDGE = 0x1b1f26;
const CREASE = Math.cos(30 * Math.PI / 180);
// the colour the hover shows on a body's edges: a clear blue, so it stands out from the near-black edges round it
const HOVER = 0x00a3b8;
// a section's cut face: the body's colour, darker and a little greyer, so it reads as cut material and not as a face
const capColour = c => new THREE.Color(SECTION).lerp(c || new THREE.Color(SECTION), 0.45).multiplyScalar(0.62);
// people who ask their system for less motion get the camera's moves without the fly between views
const calm = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };

// a non-indexed geometry whose normals are smooth across shallow angles and sharp across creases
export function creasedGeometry(mesh) {
  const { pos, tri } = mesh, nt = tri.length / 3, fn = new Float32Array(nt * 3);
  const vtris = new Map();
  for (let t = 0; t < nt; t++) {
    const a = tri[t * 3] * 3, b = tri[t * 3 + 1] * 3, c = tri[t * 3 + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1;
    fn[t * 3] = x / l; fn[t * 3 + 1] = y / l; fn[t * 3 + 2] = z / l;
    for (let k = 0; k < 3; k++) { const v = tri[t * 3 + k], l2 = vtris.get(v); if (l2) l2.push(t); else vtris.set(v, [t]); }
  }
  const P = new Float32Array(nt * 9), N = new Float32Array(nt * 9);
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) {
    const v = tri[t * 3 + k], o = (t * 3 + k) * 3;
    P[o] = pos[v * 3]; P[o + 1] = pos[v * 3 + 1]; P[o + 2] = pos[v * 3 + 2];
    let x = 0, y = 0, z = 0;
    for (const s of vtris.get(v)) if (fn[s * 3] * fn[t * 3] + fn[s * 3 + 1] * fn[t * 3 + 1] + fn[s * 3 + 2] * fn[t * 3 + 2] > CREASE) { x += fn[s * 3]; y += fn[s * 3 + 1]; z += fn[s * 3 + 2]; }
    const l = Math.hypot(x, y, z) || 1; N[o] = x / l; N[o + 1] = y / l; N[o + 2] = z / l;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}
const lineGeometry = flat => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(flat instanceof Float32Array ? flat : new Float32Array(flat), 3)); return g; };
const matrixOf = m => new THREE.Matrix4().fromArray(m);
const fmt3 = v => (+v.toFixed(1)).toLocaleString("en-US");
// the edges where a face turned toward `d` meets one turned away: a body's outline seen along d (local coordinates)
function silhouette(mesh, d) {
  if (!mesh.adj) {
    const { pos, tri } = mesh, nt = tri.length / 3, nv = pos.length / 3, fn = new Float32Array(nt * 3), seen = new Map(), pairs = [];
    for (let t = 0; t < nt; t++) {
      const a = tri[t * 3] * 3, b = tri[t * 3 + 1] * 3, c = tri[t * 3 + 2] * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
      fn[t * 3] = uy * vz - uz * vy; fn[t * 3 + 1] = uz * vx - ux * vz; fn[t * 3 + 2] = ux * vy - uy * vx;
      for (let k = 0; k < 3; k++) {
        const p = tri[t * 3 + k], q = tri[t * 3 + (k + 1) % 3], key = p < q ? p * nv + q : q * nv + p, other = seen.get(key);
        if (other === undefined) seen.set(key, t); else { pairs.push(Math.min(p, q), Math.max(p, q), other, t); seen.delete(key); }
      }
    }
    mesh.adj = { fn, pairs: Int32Array.from(pairs) };
  }
  const { fn, pairs } = mesh.adj, pos = mesh.pos, out = [];
  for (let i = 0; i < pairs.length; i += 4) {
    const s = pairs[i + 2] * 3, t = pairs[i + 3] * 3;
    const a = fn[s] * d[0] + fn[s + 1] * d[1] + fn[s + 2] * d[2], b = fn[t] * d[0] + fn[t + 1] * d[1] + fn[t + 2] * d[2];
    if ((a > 0) !== (b > 0)) { const p = pairs[i] * 3, q = pairs[i + 1] * 3; out.push(pos[p], pos[p + 1], pos[p + 2], pos[q], pos[q + 1], pos[q + 2]); }
  }
  return new Float32Array(out);
}
function labelSprite(text, color) {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
  g.font = "700 40px -apple-system,system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = color; g.fillText(text, 32, 34);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); s.scale.set(0.62, 0.62, 1); return s;
}

// ---- rendering looks: a surface finish, a lighting rig with a matching reflection map, a background
export const FINISHES = {
  cad: { label: "CAD" },
  matte: { label: "Matte", roughness: 0.9, metalness: 0 },
  satin: { label: "Satin", roughness: 0.5, metalness: 0.05, clearcoat: 0.2 },
  gloss: { label: "Gloss", roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06 },
  metal: { label: "Metal", roughness: 0.3, metalness: 1 },
  chrome: { label: "Chrome", roughness: 0.05, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.02 },
  clay: { label: "Clay" },
  xray: { label: "X-ray" },
  blueprint: { label: "Blueprint" },
  // flat colour with no shine, as in a city-pop poster
  poster: { label: "Poster", roughness: 1, metalness: 0 },
};
const PRINT = { face: 0x2b5fa6, edge: 0xffffff, picked: 0x6fa3ec };
// hemi: sky, ground, strength; key and fill: colour and strength; env: the reflection map's sky, horizon, ground and
// the bright panels in it ([x, y, w, h] in 0..1 of the map)
export const LIGHTS = {
  // the house style (after Hiroshi Nagai): a high summer sun throwing hard shadows, a deep blue sky in everything
  summer: { label: "Summer", hemi: [0x8fd0ff, 0xe2d3ad, 1.35], key: [0xfff3dc, 3.3], fill: [0x9fd4ff, 0.35], env: ["#1d58c4", "#a9e1f7", "#d9cfb4", [[0.48, 0.06, 0.05, 0.08]]], envStrength: 1 },
  studio: { label: "Studio", hemi: [0xffffff, 0x8090a0, 1.6], key: [0xffffff, 1.9], fill: [0xdfe8ff, 0.7], env: ["#ececec", "#cccccc", "#5f5f5f", [[0.1, 0.18, 0.16, 0.16], [0.55, 0.12, 0.22, 0.12], [0.8, 0.3, 0.08, 0.2]]], envStrength: 1 },
  daylight: { label: "Daylight", hemi: [0xcfe6ff, 0x8a7a5c, 1.4], key: [0xfff1d6, 2.6], fill: [0xa9c8ff, 0.5], env: ["#7fb2ec", "#e8f1fb", "#7b6a4f", [[0.3, 0.12, 0.05, 0.08]]], envStrength: 1.1 },
  sunset: { label: "Sunset", hemi: [0xffc29a, 0x4a3b5a, 1.1], key: [0xffa060, 2.8], fill: [0x8090ff, 0.6], env: ["#ffb27a", "#ff8c66", "#3d2f4a", [[0.15, 0.42, 0.12, 0.06]]], envStrength: 1.2 },
  dramatic: { label: "Dramatic", hemi: [0x9aa6ff, 0x101010, 0.6], key: [0xffffff, 3.2], fill: [0xff9a5c, 0.9], env: ["#0d0f14", "#1c2028", "#050608", [[0.45, 0.05, 0.1, 0.5], [0.05, 0.4, 0.04, 0.2]]], envStrength: 1.3 },
  // a grey sky: light from everywhere, hardly any from the sun, so shapes read without hard shadows
  overcast: { label: "Overcast", hemi: [0xe3e8ee, 0x9a9da1, 2.5], key: [0xffffff, 0.6], fill: [0xe6ecf3, 0.9], env: ["#d6dbe1", "#c6cbd1", "#8b8f94", []], envStrength: 1 },
  // a shop floor: a grey room under two rows of strip lights, which show up as bright bars on anything shiny
  warehouse: { label: "Warehouse", hemi: [0xf2f5ff, 0x4a4d52, 1.2], key: [0xf7fbff, 1.9], fill: [0xcfd8e8, 0.6], env: ["#7b8088", "#666a71", "#3c3f44", [[0.04, 0.05, 0.17, 0.05], [0.28, 0.05, 0.17, 0.05], [0.52, 0.05, 0.17, 0.05], [0.76, 0.05, 0.17, 0.05], [0.04, 0.2, 0.17, 0.05], [0.28, 0.2, 0.17, 0.05], [0.52, 0.2, 0.17, 0.05], [0.76, 0.2, 0.17, 0.05]]], envStrength: 1.4 },
};
export const BACKDROPS = {
  summer: { label: "Summer sky", css: "linear-gradient(180deg,#1b54c0 0%,#2f7fdb 34%,#79c3ef 66%,#d9f0f4 88%,#f4efe2 100%)" },
  studio: { label: "Studio", css: "" },
  white: { label: "White", css: "#ffffff" },
  dark: { label: "Dark", css: "radial-gradient(120% 90% at 50% 30%,#353535 0%,#191919 60%,#0e0e0e 100%)" },
  sunset: { label: "Sunset", css: "linear-gradient(180deg,#ffe0b8 0%,#f6a77e 45%,#7b5a86 100%)" },
  night: { label: "Night", css: "radial-gradient(90% 70% at 50% 100%,#3b3a6a 0%,#1a1f45 45%,#070a1c 100%)" },
  blueprint: { label: "Blueprint", css: "linear-gradient(#ffffff14 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,#ffffff14 1px,transparent 1px) 0 0/24px 24px,linear-gradient(#ffffff22 1px,transparent 1px) 0 0/120px 120px,linear-gradient(90deg,#ffffff22 1px,transparent 1px) 0 0/120px 120px,#173e75" },
};
function envMap(renderer, [sky, horizon, ground, panels]) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, 256); grad.addColorStop(0, sky); grad.addColorStop(0.5, horizon); grad.addColorStop(0.56, ground); grad.addColorStop(1, ground);
  g.fillStyle = grad; g.fillRect(0, 0, 512, 256); g.fillStyle = "#ffffff";
  for (const [x, y, w, h] of panels) { g.filter = "blur(3px)"; g.fillRect(x * 512, y * 256, w * 512, h * 256); }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer), out = pm.fromEquirectangular(t).texture; t.dispose(); pm.dispose(); return out;
}
function surface(color, finish) {
  const f = FINISHES[finish] || FINISHES.cad, common = { color, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide };
  if (finish === "cad" || !FINISHES[finish]) return new THREE.MeshPhongMaterial({ ...common, specular: 0x2a2f36, shininess: 48 });
  if (finish === "xray") return new THREE.MeshPhongMaterial({ ...common, transparent: true, opacity: 0.2, depthWrite: false, specular: 0x222222, shininess: 30 });
  if (finish === "clay") { const m = new THREE.MeshStandardMaterial({ ...common, color: 0xd5d5d5, roughness: 0.86, metalness: 0 }); m.userData.fixed = 0xd5d5d5; return m; }
  if (finish === "blueprint") { const m = new THREE.MeshBasicMaterial({ ...common, color: PRINT.face }); m.userData.fixed = PRINT.face; return m; }
  const { label, ...p } = f; return new THREE.MeshPhysicalMaterial({ ...common, ...p });
}

// a backdrop painted onto a canvas, for clips and stills (the on-screen one is CSS)
export function paintBackdrop(ctx, w, h, name) {
  const g = (...stops) => { const gr = ctx.createLinearGradient(0, 0, 0, h); stops.forEach(([at, c]) => gr.addColorStop(at, c)); return gr; };
  if (name === "white") ctx.fillStyle = "#ffffff";
  else if (name === "dark") { const r = ctx.createRadialGradient(w / 2, h * 0.3, 0, w / 2, h * 0.3, Math.max(w, h) * 0.75); r.addColorStop(0, "#353535"); r.addColorStop(0.6, "#191919"); r.addColorStop(1, "#0e0e0e"); ctx.fillStyle = r; }
  else if (name === "sunset") ctx.fillStyle = g([0, "#ffe0b8"], [0.45, "#f6a77e"], [1, "#7b5a86"]);
  else if (name === "summer") ctx.fillStyle = g([0, "#1b54c0"], [0.34, "#2f7fdb"], [0.66, "#79c3ef"], [0.88, "#d9f0f4"], [1, "#f4efe2"]);
  else if (name === "blueprint") ctx.fillStyle = "#173e75";
  else if (name === "night") { const r = ctx.createRadialGradient(w / 2, h, 0, w / 2, h, Math.max(w, h) * 0.95); r.addColorStop(0, "#3b3a6a"); r.addColorStop(0.45, "#1a1f45"); r.addColorStop(1, "#070a1c"); ctx.fillStyle = r; }
  else ctx.fillStyle = g([0, "#f5f5f5"], [0.55, "#e3e3e3"], [1, "#bdbdbd"]);
  ctx.fillRect(0, 0, w, h);
  if (name === "blueprint") {   // a fine grid and a coarse one, as on drafting film
    const step = Math.max(w, h) / 64;
    for (let i = 0, x = 0; x < w + step; i++, x += step) { ctx.fillStyle = i % 5 ? "#ffffff14" : "#ffffff26"; ctx.fillRect(Math.round(x), 0, 1, h); }
    for (let i = 0, y = 0; y < h + step; i++, y += step) { ctx.fillStyle = i % 5 ? "#ffffff14" : "#ffffff26"; ctx.fillRect(0, Math.round(y), w, 1); }
  }
}
// a direction part of the way round to another, along the great circle: the camera swings at an even pace and keeps its
// distance, where a straight blend cut through the middle (and, front to back, passed through nothing at all and jumped)
function slerpDir(a, b, k) {
  const dot = Math.max(-1, Math.min(1, a.dot(b)));
  if (dot > 0.9995) return a.clone().lerp(b, k).normalize();
  let axis = new THREE.Vector3().crossVectors(a, b);
  if (axis.lengthSq() < 1e-10) axis = Math.abs(a.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);   // opposite: swing round the vertical (top to bottom: over the front)
  return a.clone().applyAxisAngle(axis.normalize(), Math.acos(dot) * k).normalize();
}
const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

export class Viewport {
  constructor(el, opts) {
    this.el = el; this.opts = opts; this.style = 0; this.bodies = []; this.dimEls = []; this.envs = {};
    this.look = { finish: "clay", light: "studio", backdrop: "studio", shadow: false, grid: true };
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.autoClear = false; el.appendChild(r.domElement);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.localClippingEnabled = true;
    this.section = null;   // { axis: "x" | "y" | "z", at: 0..1 across the model, flip }
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -500000, 500000);   // deep enough for a building site
    this.camera.position.set(300, 260, 300); this.camera.zoom = 1; this.half = 120;
    const c = this.controls = new OrbitControls(this.camera, r.domElement);
    c.enableDamping = true; c.dampingFactor = 0.16; c.zoomToCursor = true; c.screenSpacePanning = true;
    c.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.PAN };
    // light that rides with the camera, so every view is lit the same way
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8090a0, 1.6); this.scene.add(this.hemi);
    this.key = new THREE.DirectionalLight(0xffffff, 1.9); this.fill = new THREE.DirectionalLight(0xdfe8ff, 0.7);
    this.camera.add(this.key, this.fill); this.key.position.set(0.6, 1, 0.9); this.fill.position.set(-1, -0.4, 0.4);
    this.key.target.position.set(0, 0, -1); this.fill.target.position.set(0, 0, -1); this.camera.add(this.key.target, this.fill.target);
    this.scene.add(this.camera);
    // a sun fixed in the world, only for the ground shadow, and the ground that catches it
    this.sun = new THREE.DirectionalLight(0xffffff, 0); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0004; this.sun.shadow.radius = 6;
    this.scene.add(this.sun, this.sun.target);
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.28 })); this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true; this.ground.visible = false;
    this.scene.add(this.ground);
    this.world = new THREE.Group(); this.overlay = new THREE.Group(); this.sketches = new THREE.Group(); this.onion = new THREE.Group();
    this.scene.add(this.world, this.sketches, this.overlay, this.onion);
    this.batch = new THREE.Group(); this.world.add(this.batch); this.groups = []; this.unhide = [];
    this.scene.onBeforeRender = () => this._batch(); this.scene.onAfterRender = () => { for (const o of this.unhide) o.visible = true; };
    this.grid = new THREE.GridHelper(400, 40, 0x9a9a9a, 0xc8c8c8); this.grid.material.transparent = true; this.grid.material.opacity = 0.55; this.grid.material.depthWrite = false; this.scene.add(this.grid);
    this.origin = this._originMark(); this.scene.add(this.origin);
    this._triad();
    this.ray = new THREE.Raycaster();
    let down = null;
    r.domElement.addEventListener("pointerdown", e => { down = [e.clientX, e.clientY, e.button]; this.tw = null; });
    // a hand on the view stops a fly that is still going, rather than the fly fighting the drag or the wheel
    r.domElement.addEventListener("wheel", () => { this.tw = null; }, { passive: true });
    // walking, the wheel zooms the walker's lens (the orbit controls rest meanwhile)
    r.domElement.addEventListener("wheel", e => { if (!this.walk || !e.deltaY) return; e.preventDefault(); this.walk.lens(Math.sign(e.deltaY)); this.dirty = true; }, { passive: false });
    // a right click that does not drag opens a menu for what is under it; a middle click that does not drag turns the
    // view about the point clicked; a long press on a touch screen opens the menu too
    r.domElement.addEventListener("contextmenu", e => e.preventDefault());
    let press = 0;
    r.domElement.addEventListener("pointerdown", e => { clearTimeout(press); if (e.pointerType === "touch" && !this.walk) press = setTimeout(() => { if (down && this.opts.onMenu) { const at = { clientX: down[0], clientY: down[1] }; down = null; this.opts.onMenu(this._hit(at), at); } }, 550); });
    r.domElement.addEventListener("pointermove", e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) clearTimeout(press); });
    r.domElement.addEventListener("pointerup", e => {
      clearTimeout(press); if (this.walk || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) >= 4) return;
      if (down[2] === 2 && this.opts.onMenu) { down = null; this.opts.onMenu(this._hit(e), e); }
      else if (down[2] === 1) { const h = this._hit(e); if (h) this.pivotAt(h.point); }
    });
    r.domElement.addEventListener("pointerup", e => {
      if (this.walk) { down = null; return; }
      if (down && down[2] === 0 && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 4) { const ax = this._triadHit(e); if (ax) this.view(ax); else this._pick(e); }
      down = null;
    });
    // the hover's ray is cast once a frame at most: a mouse reports moves faster than the screen draws, and on a big
    // site each cast tests thousands of components
    let hoverEv = null;
    r.domElement.addEventListener("pointermove", e => {
      if (this.walk) return;
      if (down) { hoverEv = null; if (this.opts.onHover) this.opts.onHover(null, e); return; }
      if (!hoverEv) requestAnimationFrame(() => { const ev = hoverEv; hoverEv = null; if (ev && !down && !this.walk) this._hover(ev); });
      hoverEv = e;
    });
    r.domElement.addEventListener("dblclick", e => { if (this.walk) return; const h = this._hit(e); if (h) this.zoomTo(h.body.key); else this.fit(); });
    r.domElement.addEventListener("pointerleave", e => { hoverEv = null; if (this.opts.onHover) this.opts.onHover(null, e); });
    new ResizeObserver(() => this.resize()).observe(el);
    this.resize();
    // frames a second, smoothed: the time between drawn frames
    this.fps = 0; let lastFrame = 0;
    // drawn when something changed, not on every frame: any call into the view, the camera moving, a pointer over the
    // picture, or anything animating (a tween, a driver, walking, AR, a playable model's glow, a clip) marks it. Idle,
    // it still draws twice a second, as a net for a change made some other way. A phone's battery is the reason.
    this.dirty = true; let lastDraw = 0;
    const proto = Object.getPrototypeOf(this);
    for (const k of Object.getOwnPropertyNames(proto)) {
      if (k === "constructor" || k === "render" || k.startsWith("_") || k === "boxOf" || k === "box" || k === "viewpoint" || k === "eye") continue;
      const d = Object.getOwnPropertyDescriptor(proto, k); if (!d || typeof d.value !== "function") continue;
      const f = d.value; this[k] = (...args) => { this.dirty = true; return f.apply(this, args); };
    }
    this.controls.addEventListener("change", () => { this.dirty = true; });
    for (const ev of ["pointermove", "pointerdown", "pointerup", "wheel", "touchmove"]) r.domElement.addEventListener(ev, () => { this.dirty = true; }, { passive: true });
    const loop = () => {
      requestAnimationFrame(loop); const now = performance.now();
      const busy = this.driver || this.tw || this.walk || this.playable || this.cap;
      if (!busy) this.controls.update();   // damping: it reports a change while it settles
      if (!busy && !this.dirty && now - lastDraw < 4000) return;   // idle: draw only when something changed (every change marks it dirty), with a slow heartbeat as a safety net
      if (lastFrame && now - lastFrame < 200) { const f = 1000 / Math.max(1, now - lastFrame); this.fps = this.fps ? this.fps * 0.9 + f * 0.1 : f; } lastFrame = now;
      // a slow device: while the view is busy (playing, walking, gliding) and frames come slower than 12 a second for
      // two seconds, it lightens itself, once: real pixels only, and shadows held still instead of drawn each frame
      if (busy && !this.lite && this.fps && this.fps < 12) { this.slowSince = this.slowSince || now; if (now - this.slowSince > 2000) this.lighten(); } else this.slowSince = 0;
      if (this.driver) this.driver(performance.now()); else if (busy) { this._tween(); this.controls.update(); }
      this._breathe(now); this.dirty = false; lastDraw = now; this.render();
    };
    loop();
  }
  _originMark() {
    const g = new THREE.Group(), m = new THREE.LineBasicMaterial({ color: 0x555555, depthTest: false, transparent: true, opacity: 0.9 });
    g.add(new THREE.LineSegments(lineGeometry([-4, 0, 0, 4, 0, 0, 0, -4, 0, 0, 4, 0, 0, 0, -4, 0, 0, 4]), m));
    g.renderOrder = 5; return g;
  }
  _triad() {
    this.triScene = new THREE.Scene(); this.triCam = new THREE.OrthographicCamera(-1.55, 1.55, 1.55, -1.55, -10, 10);
    const axes = [[[1, 0, 0], "#d6372f", "X"], [[0, 1, 0], "#2f9b45", "Y"], [[0, 0, 1], "#2b64c8", "Z"]];
    for (const [d, col, name] of axes) {
      const dir = new THREE.Vector3(...d), arrow = new THREE.ArrowHelper(dir, new THREE.Vector3(), 1, new THREE.Color(col), 0.28, 0.14);
      arrow.line.material.linewidth = 2; this.triScene.add(arrow);
      const s = labelSprite(name, col); s.position.copy(dir.clone().multiplyScalar(1.32)); this.triScene.add(s);
    }
  }
  // the triad answers a click: on an axis's letter, the view looks along that axis at the model (X: from the right, Y:
  // from the top, Z: from the front); clicked again, from the other side. The view name, or null when it missed.
  _triadHit(e) {
    const rect = this.renderer.domElement.getBoundingClientRect(), x = e.clientX - rect.left, y = rect.bottom - e.clientY;
    const s = this._triadSize(), x0 = (this.inset || 0) + 6, y0 = 30;
    if (x < x0 || x > x0 + s || y < y0 || y > y0 + s) return null;
    this.triCam.updateMatrixWorld(); let best = null, near = 0.22;   // within about a fifth of the triad
    for (const [d, name, other] of [[[1, 0, 0], "right", "left"], [[0, 1, 0], "top", "bottom"], [[0, 0, 1], "front", "back"]]) {
      const p = new THREE.Vector3(...d).multiplyScalar(1.32).project(this.triCam), px = x0 + (p.x + 1) / 2 * s, py = y0 + (p.y + 1) / 2 * s, dist = Math.hypot(px - x, py - y) / s;
      if (dist < near) { near = dist; const look = this.camera.position.clone().sub(this.controls.target).normalize(); best = look.dot(new THREE.Vector3(...d)) > 0.999 ? other : name; }
    }
    return best;
  }
  _triadSize() { return Math.min(96, Math.max(64, this.w * 0.09)); }
  resize() {
    if (this.cap) return;   // a clip or still owns the canvas size until it ends
    const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1; this.w = w; this.h = h;
    this.renderer.setSize(w, h, false); this.renderer.domElement.style.width = w + "px"; this.renderer.domElement.style.height = h + "px";
    this._frustum();
  }
  // inset: pixels on the left covered by the tree (insetRight: on the right, by the rendering panel); the picture's centre moves right to make room
  _frustum() {
    const a = this.w / this.h, c = this.camera, shift = ((this.inset || 0) - (this.insetRight || 0)) / 2 * (2 * this.half / this.h);
    c.left = -this.half * a - shift; c.right = this.half * a - shift; c.top = this.half; c.bottom = -this.half; c.updateProjectionMatrix();
  }
  setInset(px, right = this.insetRight || 0) { this.inset = px; this.insetRight = right; this._frustum(); }
  invalidate() { this.dirty = true; }
  lighten() {
    if (this.lite) return; this.lite = true;
    if (this.renderer.getPixelRatio() > 1) { this.renderer.setPixelRatio(1); this.resize(); }
    this.renderer.shadowMap.autoUpdate = false; this.renderer.shadowMap.needsUpdate = true;
    this.dirty = true; if (this.onLighten) this.onLighten();
  }
  render() {
    if (this._groundDirty) this._placeGround();
    this._sizeDots();
    const r = this.renderer; r.setViewport(0, 0, this.w, this.h); r.setScissorTest(false); r.clear();
    if (this.walk) { this.walk.step(performance.now()); if (this._groundDirty) this._placeGround(); r.render(this.scene, this.walk.cam); if (this.playMarks && this.playMarks.length) this._placePlayMarks(); return; }   // through the camera: the model alone, in perspective
    r.render(this.scene, this.camera);
    if (this.cap) { if (this.onRendered) this.onRendered(); return; }   // product shots: the model alone
    // the triad, bottom left, turned with the camera
    const s = this._triadSize(); r.clearDepth(); r.setViewport((this.inset || 0) + 6, 30, s, s);
    this.triCam.position.copy(this.camera.position).sub(this.controls.target).normalize().multiplyScalar(4); this.triCam.up.copy(this.camera.up); this.triCam.lookAt(0, 0, 0);
    r.render(this.triScene, this.triCam);
    this._placeDims(); if (this.playMarks && this.playMarks.length) this._placePlayMarks(); if (this.pathEls && this.pathEls.length) this._placePath();
    if (this.cogEl && this.cogG) { const p = this.cogG.position.clone().project(this.camera); this.cogEl.style.transform = `translate(${(p.x + 1) / 2 * this.w}px,${(1 - p.y) / 2 * this.h}px) translate(-50%,-180%)`; }
    if (this.measureEl) { const p = this.measureAt.clone().project(this.camera); this.measureEl.style.transform = `translate(${(p.x + 1) / 2 * this.w}px,${(1 - p.y) / 2 * this.h}px) translate(-50%,-140%)`; }
  }

  // marks that keep their size on screen (measuring dots, the snap mark, the centre of gravity): `dot` is a fraction of
  // the view's height
  _sizeDots() {
    const cam = this.eye(), half = this.half / this.camera.zoom, tan = cam.isPerspectiveCamera ? Math.tan(cam.fov * Math.PI / 360) : 0;
    const size = (o, at) => o.scale.setScalar(o.userData.dot * (tan ? cam.position.distanceTo(at) * tan : half));
    if (this.measureG) for (const o of this.measureG.children) if (o.userData.dot) size(o, o.position);
    if (this.cogG) size(this.cogG, this.cogG.position);
    if (this.snapG) { this.snapG.visible = !!this.snapOn && !this.cap; if (this.snapG.visible) { size(this.snapG, this.snapG.position); this.snapG.quaternion.copy(cam.quaternion); } }
  }
  // in measuring, a ring where a click would land: filled when it has snapped to a corner. null takes it away.
  showSnap(point, snapped = false) {
    if (!this.snapG) {
      this.snapG = new THREE.Group(); this.snapG.userData.dot = 0.011; this.snapG.renderOrder = 11;
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 1, 24), new THREE.MeshBasicMaterial({ color: HOVER, depthTest: false, side: THREE.DoubleSide }));
      const fill = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), new THREE.MeshBasicMaterial({ color: HOVER, depthTest: false, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
      ring.renderOrder = fill.renderOrder = 11; this.snapG.add(ring, fill); this.scene.add(this.snapG);
    }
    this.snapOn = !!point; this.snapG.visible = this.snapOn; if (!point) return;
    this.snapG.position.copy(point); this.snapG.children[1].visible = !!snapped;   // turned to face the eye as it is drawn
  }
  // the working marks laid over the model (measuring, the centre of gravity, the snap ring, the schedule's boxes and
  // path): shown while working, left out of stills and drawing sheets
  _marks(tools = false) { return (tools ? [this.measureG, this.cogG, this.snapG] : [this.measureG, this.cogG, this.snapG, this.boxes, this.progress, this.pathG]).filter(Boolean); }
  // the camera that draws the picture now: the walker's, or the orbiting one
  eye() { return this.walk ? this.walk.cam : this.camera; }
  // walking inside the model: a person's eye, gravity and walls (walk.js); the orbit controls rest meanwhile
  startWalk() {
    if (this.walk) return this.walk;
    this.walk = new Walker(this); const w = this.walk;
    w.keep = { grid: this.grid.visible, origin: this.origin.visible, shadow: this.look.shadow };
    w.cam.add(this.key, this.fill, this.key.target, this.fill.target); this.scene.add(w.cam); this.scene.add(w.figure);
    this.setLook({ shadow: true }); this.grid.visible = false; this.origin.visible = false; this.controls.enabled = false; this.setHover(null);
    return w;
  }
  stopWalk() {
    if (!this.walk) return; const k = this.walk.keep;
    this.camera.add(this.key, this.fill, this.key.target, this.fill.target); this.scene.remove(this.walk.cam); this.scene.remove(this.walk.figure);
    this.grid.visible = k.grid; this.origin.visible = k.origin; this.setLook({ shadow: k.shadow }); this.controls.enabled = true;
    this.walk = null;
  }
  // ---- product shots: clips and slow stills, rendered at a set size with only the model, its shadow and a backdrop
  _enterCapture(w, h, { backdrop = this.look.backdrop, transparent = false, shadow = true, edges = this.look.finish === "blueprint", fill = 1.12 } = {}) {
    const keep = { w: this.w, h: this.h, inset: this.inset, insetRight: this.insetRight, ratio: this.renderer.getPixelRatio(), look: { ...this.look }, half: this.half, zoom: this.camera.zoom,
      target: this.controls.target.clone(), pos: this.camera.position.clone(), shown: [this.grid, this.origin, this.overlay, this.sketches, this.onion].map(o => o.visible), dims: this.dimEls.map(d => d.el.style.display), edges: this.bodies.map(b => b.edges.visible), marks: this._marks(true).map(o => [o, o.visible]) };
    this.cap = keep; keep.backdrop = backdrop; this._relabel(); this.tw = null; this.controls.enabled = false;
    for (const [o] of keep.marks) o.visible = false;   // a product shot has no measuring dots in it (a schedule's boxes stay: they are the point of one)
    for (const el of [this.measureEl, this.cogEl]) if (el) el.style.visibility = "hidden";
    for (const o of [this.grid, this.origin, this.overlay, this.sketches, this.onion]) o.visible = false;
    if (this.secSheet) this.secSheet.visible = false;
    for (const d of this.dimEls) d.el.style.display = "none";
    for (const b of this.bodies) { if (b.mat.emissive) b.mat.emissive.setHex(0); if (!edges) b.edges.visible = false; }
    if (shadow && !this.look.shadow) { this.look.shadow = true; this.ground.visible = true; }
    this._groundDirty = true;
    this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false); this.renderer.domElement.classList.add("capturing");
    this.w = w; this.h = h; this.inset = 0; this.insetRight = 0;
    if (!transparent) { const c = document.createElement("canvas"); c.width = w; c.height = h; paintBackdrop(c.getContext("2d"), w, h, backdrop); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.scene.background = t; }
    // frame the model to fill the shot, looking the way the view looks now
    this._frustum(); this._frame(this.camera.position.clone().sub(this.controls.target).normalize(), false, fill);
  }
  _leaveCapture() {
    const k = this.cap; if (!k) return; this.cap = null; this.driver = null;
    if (this.scene.background) { this.scene.background.dispose(); this.scene.background = null; }
    [this.grid, this.origin, this.overlay, this.sketches, this.onion].forEach((o, i) => o.visible = k.shown[i]);
    if (this.secSheet) this.secSheet.visible = true;
    for (const [o, v] of k.marks || []) o.visible = v;
    for (const el of [this.measureEl, this.cogEl]) if (el) el.style.visibility = "";
    this.dimEls.forEach((d, i) => d.el.style.display = k.dims[i] || "");
    this.bodies.forEach((b, i) => { if (k.edges[i] !== undefined) b.edges.visible = k.edges[i]; });
    this.look = k.look; this.ground.visible = k.look.shadow;
    this.renderer.setPixelRatio(k.ratio); this.renderer.domElement.classList.remove("capturing");
    this.inset = k.inset; this.insetRight = k.insetRight; this.controls.enabled = true;
    this.half = k.half; this.camera.zoom = k.zoom; this.controls.target.copy(k.target); this.camera.position.copy(k.pos); this.camera.lookAt(k.target);
    this.resize(); this._groundDirty = true; this._relabel();
  }
  async still({ w = 3840, h = 2160, samples = 64, backdrop, transparent = false, vignette = true, shadow = true, caption = "", onProgress = () => {} } = {}) {
    this._enterCapture(w, h, { backdrop, transparent, shadow });
    if (!shadow) this.ground.visible = false;
    this.driver = () => {};   // hold the main loop's camera still; this loop renders
    const out = document.createElement("canvas"); out.width = w; out.height = h; const ctx = out.getContext("2d");
    const sh = this.sun.shadow, small = Math.max(w, h) <= 1400; sh.mapSize.set(small ? 2048 : 4096, small ? 2048 : 4096); if (sh.map) { sh.map.dispose(); sh.map = null; }
    this._placeGround();
    const c = this.camera, base = { l: c.left, r: c.right, t: c.top, b: c.bottom }, sunAt = this.sun.position.clone(), keyAt = this.key.position.clone();
    const spread = sunAt.distanceTo(this.sun.target.position) * 0.12, px = (base.r - base.l) / w, py = (base.t - base.b) / h;
    try {
      for (let i = 0; i < samples; i++) {
        const jx = (Math.random() - 0.5) * px, jy = (Math.random() - 0.5) * py;
        c.left = base.l + jx; c.right = base.r + jx; c.top = base.t + jy; c.bottom = base.b + jy; c.updateProjectionMatrix();
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * spread;
        this.sun.position.set(sunAt.x + Math.cos(a) * r, sunAt.y, sunAt.z + Math.sin(a) * r);
        this.key.position.set(keyAt.x + (Math.random() - 0.5) * 0.25, keyAt.y + (Math.random() - 0.5) * 0.25, keyAt.z);
        const R = this.renderer; R.setViewport(0, 0, w, h); R.clear(); R.render(this.scene, c);
        ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(R.domElement, 0, 0);
        onProgress((i + 1) / samples);
        // a breath between samples: a frame where there is one, a short timer where a browser holds frames back (an iPhone
        // pauses them in a frame that's out of sight, which is where CORE renders its pictures)
        if (i % 2 === 1) await new Promise(r => { requestAnimationFrame(r); setTimeout(r, 40); });
      }
    } finally {
      c.left = base.l; c.right = base.r; c.top = base.t; c.bottom = base.b; c.updateProjectionMatrix();
      this.sun.position.copy(sunAt); this.key.position.copy(keyAt);
      sh.mapSize.set(2048, 2048); if (sh.map) { sh.map.dispose(); sh.map = null; }
      this._leaveCapture();
    }
    if (vignette && !transparent) {
      ctx.globalAlpha = 1; const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.hypot(w, h) * 0.6);
      v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.22)"); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
    }
    if (caption) {   // a quiet caption, bottom left: the first line bold, the rest smaller
      const [head, ...rest] = caption.split("\n"), u = Math.min(w, h) / 40, dark = ["dark", "night", "blueprint", "sunset"].includes(backdrop || this.look.backdrop);
      ctx.globalAlpha = 1; ctx.fillStyle = dark ? "#ffffffd9" : "#1d2530d9"; ctx.textBaseline = "alphabetic";
      ctx.font = `700 ${Math.round(u * 1.2)}px Helvetica, Arial, sans-serif`; ctx.fillText(head, u * 1.6, h - u * 1.6 - rest.length * u * 1.3);
      ctx.font = `400 ${Math.round(u * 0.8)}px Helvetica, Arial, sans-serif`; rest.forEach((t, i) => ctx.fillText(t, u * 1.6, h - u * 1.6 - (rest.length - 1 - i) * u * 1.3));
    }
    return new Promise(done => out.toBlob(done, "image/png"));
  }

  // ---- build replay: show only the faces made by features up to `upTo` (a feature id), or everything with null.
  // Faces remember the feature that made them, so this needs no rebuild, though material a later cut removes never
  // appears.
  setReveal(upTo) {
    if (!this.hidden) this.hidden = new THREE.MeshBasicMaterial({ visible: false });
    for (const b of this.bodies) {
      const g = b.shell.geometry; g.clearGroups();
      if (upTo === null || upTo === undefined) { b.shell.material = b.mat; b.shell.visible = this.style !== 2; b.edges.visible = this.cap ? this.look.finish === "blueprint" : this.style === 0 || this.style === 2; if (b.cap) b.cap.visible = !!this.sectionPlane && b.shell.visible; continue; }
      let any = false;
      for (const r of b.mesh.runs) { const on = !r.rec || r.rec.id <= upTo; any = any || on; g.addGroup(r.from * 3, (r.to - r.from) * 3, on ? 0 : 1); }
      b.shell.material = [b.mat, this.hidden]; b.edges.visible = false; if (b.cap) b.cap.visible = false;
      b.shell.visible = any || this.style === 2;
    }
  }
  // ---- measuring: dots at the picked points, a line between them, and the distance at its middle
  showMeasure(points, text) {
    if (!this.measureG) { this.measureG = new THREE.Group(); this.measureG.renderOrder = 9; this.scene.add(this.measureG); }
    const g = this.measureG; while (g.children.length) { const o = g.children.pop(); o.geometry.dispose(); o.material.dispose(); }
    if (this.measureEl) { this.measureEl.remove(); this.measureEl = null; }
    const P = points.map(p => new THREE.Vector3(...p));
    // the dots are drawn one unit across and sized each frame, so they stay the same size on screen as the view zooms
    for (const p of P) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: 0x2a2a2a, depthTest: false })); s.position.copy(p); s.renderOrder = 9; s.userData.dot = 0.014; g.add(s); }
    if (P.length >= 2) {
      const l = new THREE.Line(lineGeometry(P.flatMap(p => p.toArray())), new THREE.LineBasicMaterial({ color: 0x2a2a2a, depthTest: false })); l.renderOrder = 9; g.add(l);
      if (P.length === 2 && text === undefined) {
        text = fmt3(P[0].distanceTo(P[1])) + " mm";
        // the distance's three legs, dashed in the triad's colours (X red, Y green, Z blue), so ΔX ΔY ΔZ can be seen
        const at = P[0].clone(), d = P[1].clone().sub(P[0]), L = d.length();
        for (const [k, hex] of [[0, 0xd6372f], [1, 0x2f9b45], [2, 0x2b64c8]]) {
          const step = d.getComponent(k); if (Math.abs(step) < L * 0.01) continue;
          const to = at.clone(); to.setComponent(k, at.getComponent(k) + step);
          const leg = new THREE.Line(lineGeometry([...at.toArray(), ...to.toArray()]), new THREE.LineDashedMaterial({ color: hex, dashSize: L / 40, gapSize: L / 60, depthTest: false, transparent: true, opacity: 0.85 }));
          leg.computeLineDistances(); leg.renderOrder = 9; leg.userData.leg = "xyz"[k]; g.add(leg); at.copy(to);
        }
      }
      if (text) {
        const el = document.createElement("div"); el.className = "measure"; el.textContent = text;
        this.el.parentElement.appendChild(el); this.measureEl = el; this.measureAt = P.length === 3 ? P[1].clone() : P[0].clone().add(P[1]).multiplyScalar(0.5);
      }
    }
  }
  // the centre of gravity: a quartered ball and a label, kept on top of everything
  // boxes drawn in the model's space, for the schedule's workspaces: [{ min, max, dark }], or nothing to clear them
  showBoxes(list) {
    if (this.boxes) { this.scene.remove(this.boxes); this.boxes.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); this.boxes = null; }
    if (!list || !list.length) return;
    this.boxes = new THREE.Group();
    for (const b of list) {
      const size = b.max.map((v, i) => Math.max(1, v - b.min[i])), geo = new THREE.BoxGeometry(...size), hex = b.dark ? 0x111111 : 0x6a6a6a;
      const solid = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: b.dark ? 0.42 : 0.12, depthWrite: false }));
      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: hex }));
      for (const o of [solid, edge]) { o.position.set(...b.min.map((v, i) => v + size[i] / 2)); this.boxes.add(o); }
    }
    this.scene.add(this.boxes);
  }
  // activities as boxes over the work they do, each filled from the bottom by how far it has got: list of
  // { min, max, fill (0 to 1), colour, critical }. null clears them.
  showProgress(list) {
    if (this.progress) { this.scene.remove(this.progress); this.progress.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); this.progress = null; }
    if (!list || !list.length) return;
    this.progress = new THREE.Group();
    for (const b of list) {
      const size = b.max.map((v, i) => Math.max(1, v - b.min[i])), centre = b.min.map((v, i) => v + size[i] / 2), colour = new THREE.Color(b.colour || "#7a7a7a");
      const shell = new THREE.BoxGeometry(...size);
      const air = new THREE.Mesh(shell, new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.07, depthWrite: false }));
      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(shell), new THREE.LineBasicMaterial({ color: b.critical ? 0x1a1a1a : colour, transparent: true, opacity: b.critical ? 0.9 : 0.7 }));
      for (const o of [air, edge]) { o.position.set(...centre); this.progress.add(o); }
      const f = Math.max(0, Math.min(1, b.fill || 0));
      if (f > 0) {
        const h = size[1] * f, fill = new THREE.Mesh(new THREE.BoxGeometry(size[0] * 0.998, h, size[2] * 0.998), new THREE.MeshStandardMaterial({ color: colour, roughness: 0.85, metalness: 0, transparent: f < 1, opacity: f < 1 ? 0.88 : 1 }));
        fill.position.set(centre[0], b.min[1] + h / 2, centre[2]); fill.castShadow = true; fill.receiveShadow = true; this.progress.add(fill);
      }
    }
    this.scene.add(this.progress);
  }
  // the path of construction (AWP): each work area's footprint outlined on the ground and numbered in the order it is
  // built, joined by a path from one to the next. list: [{ label, min, max, colour }] in order; null clears it.
  showPath(list) {
    if (this.pathG) { this.scene.remove(this.pathG); this.pathG.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); this.pathG = null; }
    for (const el of this.pathEls || []) el.remove(); this.pathEls = [];
    if (!list || !list.length) return;
    const g = this.pathG = new THREE.Group(), floor = Math.min(...list.map(b => b.min[1])) + 2, centres = [];
    for (const b of list) {
      const c = new THREE.Color(b.colour || "#2f8fd8"), w = b.max[0] - b.min[0], d = b.max[2] - b.min[2];
      const pad = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.28, depthWrite: false }));
      pad.rotation.x = -Math.PI / 2; pad.position.set(b.min[0] + w / 2, floor, b.min[2] + d / 2); g.add(pad);
      const ring = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 1, d)), new THREE.LineBasicMaterial({ color: c })); ring.position.copy(pad.position); g.add(ring);
      centres.push(new THREE.Vector3(pad.position.x, b.max[1] + Math.max(200, (b.max[1] - b.min[1]) * 0.08), pad.position.z));
      const el = document.createElement("div"); el.className = "pathMark"; el.innerHTML = `<i>${list.indexOf(b) + 1}</i><span></span>`; el.querySelector("span").textContent = b.label; el.style.setProperty("--c", b.colour || "#2f8fd8");
      this.el.parentElement.appendChild(el); this.pathEls.push(el); el.at = centres[centres.length - 1];
    }
    if (centres.length > 1) { const curve = new THREE.CatmullRomCurve3(centres), line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(centres.length * 24)), new THREE.LineDashedMaterial({ color: 0x1a1a1a, dashSize: this.radius() / 30, gapSize: this.radius() / 50 })); line.computeLineDistances(); g.add(line); }
    this.scene.add(g);
  }
  _placePath() {
    const placed = [];
    for (const el of this.pathEls || []) {
      const p = el.at.clone().project(this.eye()), sx = (p.x + 1) / 2 * this.w, sy = (1 - p.y) / 2 * this.h; el.hidden = p.z > 1;
      // where numbers crowd, they step down one under another and keep their names short
      let y = sy; while (placed.some(q => Math.abs(q[0] - sx) < 140 && Math.abs(q[1] - y) < 30)) y += 30;
      placed.push([sx, y]); el.style.transform = `translate(${sx}px,${y}px)`;
    }
  }
  showCoG(point) {
    if (this.cogG) { this.scene.remove(this.cogG); this.cogG.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); this.cogG = null; }
    if (this.cogEl) { this.cogEl.remove(); this.cogEl = null; }
    if (!point) return;
    const r = 1, g = this.cogG = new THREE.Group(); g.position.set(...point); g.renderOrder = 10; g.userData.dot = 0.03;   // sized each frame, as the measuring dots are
    for (let i = 0; i < 8; i++) {   // the classic symbol: alternate black and white eighths of a ball
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8, (i % 4) * Math.PI / 2, Math.PI / 2, i < 4 ? 0 : Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: (i + (i < 4 ? 0 : 1)) % 2 ? 0xffffff : 0x111111, depthTest: false }));
      s.renderOrder = 10; g.add(s);
    }
    this.scene.add(g);
    const el = document.createElement("div"); el.className = "measure cog"; el.textContent = "CoG"; this.el.parentElement.appendChild(el); this.cogEl = el;
  }
  // ---- drawings: one view of the model, square to `dir` (pointing from the model to the camera), rendered at an exact
  // size. style "lines": white faces, black sharp edges and outlines, hidden lines hidden; "shaded": the model's colours
  // with black edges. The frustum is the box [cx ± halfW] × [cy ± halfH] in the view's own right/up axes.
  renderView({ dir, up, center, halfW, halfH, wpx, hpx, style = "lines" }) {
    const d = new THREE.Vector3(...dir).normalize(), u = new THREE.Vector3(...up).normalize(), c = new THREE.Vector3(...center), cam = this.camera, R = this.renderer;
    const keep = { ratio: R.getPixelRatio(), size: R.getSize(new THREE.Vector2()), bg: this.scene.background, cap: this.cap, driver: this.driver,
      pos: cam.position.clone(), up: cam.up.clone(), q: cam.quaternion.clone(), f: [cam.left, cam.right, cam.top, cam.bottom, cam.zoom],
      shown: [this.grid, this.origin, this.overlay, this.sketches, this.onion, this.ground].map(o => o.visible), marks: [...this._marks(), this.secSheet].filter(Boolean).map(o => [o, o.visible]),
      bodies: this.bodies.map(b => ({ mat: b.shell.material, edges: b.edges.visible, color: b.edges.material.color.getHex(), wire: b.wire.visible })) };
    this.cap = keep.cap || {}; this.driver = () => {};
    const extra = [], white = new THREE.MeshBasicMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide });
    try {
      for (const o of [this.grid, this.origin, this.overlay, this.sketches, this.onion, this.ground]) o.visible = false;
      for (const [o] of keep.marks) o.visible = false;   // no measuring dots, snap ring or cutting sheet on a drawing
      for (const b of this.bodies) {
        b.edges.visible = true; b.edges.material.color.setHex(0x000000); b.wire.visible = false;
        if (b.mat.emissive) b.mat.emissive.setHex(0);
        if (style === "lines") {
          b.shell.material = white;
          // outlines: edges between a face turned toward the viewer and one turned away
          const m = b.place, local = [m[0] * d.x + m[1] * d.y + m[2] * d.z, m[4] * d.x + m[5] * d.y + m[6] * d.z, m[8] * d.x + m[9] * d.y + m[10] * d.z];
          const l = new THREE.LineSegments(lineGeometry(silhouette(b.mesh, local)), new THREE.LineBasicMaterial({ color: 0x000000 }));
          b.obj.add(l); extra.push([b.obj, l]);
        }
      }
      this.scene.background = new THREE.Color(0xffffff);
      cam.up.copy(u); cam.position.copy(c).addScaledVector(d, 5000); cam.lookAt(c);
      cam.left = -halfW; cam.right = halfW; cam.top = halfH; cam.bottom = -halfH; cam.zoom = 1; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      R.setPixelRatio(1); R.setSize(wpx, hpx, false); R.setViewport(0, 0, wpx, hpx); R.setScissorTest(false); R.clear(); R.render(this.scene, cam);
      const out = document.createElement("canvas"); out.width = wpx; out.height = hpx; out.getContext("2d").drawImage(R.domElement, 0, 0);
      return out;
    } finally {
      for (const [o, l] of extra) { o.remove(l); l.geometry.dispose(); l.material.dispose(); }
      white.dispose();
      this.bodies.forEach((b, i) => { const k = keep.bodies[i]; b.shell.material = k.mat; b.edges.visible = k.edges; b.edges.material.color.setHex(k.color); b.wire.visible = k.wire; });
      [this.grid, this.origin, this.overlay, this.sketches, this.onion, this.ground].forEach((o, i) => o.visible = keep.shown[i]);
      for (const [o, v] of keep.marks) o.visible = v;
      this.scene.background = keep.bg;
      cam.position.copy(keep.pos); cam.up.copy(keep.up); cam.quaternion.copy(keep.q); [cam.left, cam.right, cam.top, cam.bottom, cam.zoom] = keep.f; cam.updateProjectionMatrix();
      R.setPixelRatio(keep.ratio); this.cap = keep.cap; this.driver = keep.driver;
      if (!this.cap) this.resize(); else R.setSize(keep.size.x, keep.size.y, false);
    }
  }

  // ---- the model
  // bodies: [{ key, part, mesh, color, place }]
  // one shaded geometry and one set of edges for each part's mesh, shared by every component made from it (a plant
  // places one column hundreds of times); the wireframe is made only when that style is shown. A geometry is let go
  // when no component uses its mesh any more.
  _shared(mesh) {
    this.geoms = this.geoms || new Map(); let g = this.geoms.get(mesh);
    if (!g) { g = { shell: creasedGeometry(mesh), edges: lineGeometry(mesh.lines), wire: null }; this.geoms.set(mesh, g); }
    return g;
  }
  _wire(b) { const g = this._shared(b.mesh); if (!g.wire) g.wire = new THREE.WireframeGeometry(g.shell); if (b.wire.geometry !== g.wire) b.wire.geometry = g.wire; }
  setBodies(bodies) {
    // a component whose shape and colour are as they were keeps its objects and materials: it is only moved (an edit to
    // one number usually changes one part; 1,778 components were made afresh, three materials each, every rebuild)
    const old = new Map(this.bodies.map(b => [b.key, b])), kept = new Set();
    const reuse = b => { const o = old.get(b.key); return o && !kept.has(o) && o.mesh === b.mesh && (o.color || "") === (b.color || "") ? o : null; };
    const next = bodies.filter(b => b.mesh), keeps = next.map(reuse);
    keeps.forEach(o => { if (o) kept.add(o); });
    for (const b of this.bodies) { if (kept.has(b)) continue; if (b.cap) b.cap.material.dispose(); for (const m of [b.mat, b.edges.material, b.wire.material]) m.dispose(); this.world.remove(b.obj); }
    const live = new Set(next.map(b => b.mesh));
    for (const [mesh, g] of this.geoms || []) if (!live.has(mesh)) { g.shell.dispose(); g.edges.dispose(); if (g.wire) g.wire.dispose(); this.geoms.delete(mesh); }
    const noWire = this.noWire || (this.noWire = new THREE.BufferGeometry());
    this.bodies = next.map((b, i) => {
      const o = keeps[i];
      if (o) {
        o.obj.matrix.copy(matrixOf(b.place)); o.obj.matrixWorldNeedsUpdate = true; o.obj.visible = true;
        // its colour from the code again (a colour set in the Look panel since is put back by the page, as on a fresh build)
        const base = new THREE.Color(b.color || "#b7c2cf");
        if (o.mat.emissive) o.mat.emissive.setHex(0); if (o.mat.userData.fixed !== undefined) o.mat.color.setHex(o.mat.userData.fixed); else o.mat.color.copy(base); o.shell.material = o.mat;
        const nb = { ...b, obj: o.obj, shell: o.shell, edges: o.edges, wire: o.wire, mat: o.mat, base, cap: o.cap };
        o.shell.userData.body = nb; return nb;
      }
      const obj = new THREE.Group(); obj.matrixAutoUpdate = false; obj.matrix.copy(matrixOf(b.place));
      const shared = this._shared(b.mesh), color = new THREE.Color(b.color || "#b7c2cf");
      const mat = surface(color, this.look.finish);
      const shell = new THREE.Mesh(shared.shell, mat); shell.userData.body = b; shell.castShadow = true; shell.receiveShadow = !!this.selfShadow; obj.add(shell);
      const edges = new THREE.LineSegments(shared.edges, new THREE.LineBasicMaterial({ color: EDGE }));
      const wire = new THREE.LineSegments(shared.wire || noWire, new THREE.LineBasicMaterial({ color: 0x46505c, transparent: true, opacity: 0.35 }));
      obj.add(edges, wire); this.world.add(obj);
      return { ...b, obj, shell, edges, wire, mat, base: color.clone() };
    });
    this.setStyle(this.style); this._groundDirty = true; this._applySection(); this._sizeGrid();
    if (this.look.finish === "blueprint") for (const b of this.bodies) b.edges.material.color.setHex(PRINT.edge);
  }
  // ---- repeated parts drawn together: the components made from one part's mesh are drawn as one instanced mesh (their
  // faces, their cut faces and their edges, each with its own colour), not one draw each (a tower of 11,000 parts was
  // 33,000 draws). Each body keeps its own objects for picking and for every look the page gives it; just before each
  // drawing, a body that looks plain (shown, solid, not lit, its own material) is drawn by its group and its own objects
  // are hidden for that drawing, so anything that changes one body's look simply takes it out of the group.
  _regroup() {
    for (const g of this.groups) for (const o of [g.shell, g.cap, g.edges]) { this.batch.remove(o); o.dispatchEvent({ type: "dispose" }); }
    const by = new Map(); for (const b of this.bodies) by.has(b.mesh) ? by.get(b.mesh).push(b) : by.set(b.mesh, [b]);
    const mats = this.batchMats || (this.batchMats = [null, new THREE.MeshBasicMaterial({ side: THREE.BackSide }), new THREE.LineBasicMaterial()]);
    const each = (o, n) => Object.assign(o, { instanceMatrix: o.instanceMatrix || new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16), instanceColor: new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3), count: 0, frustumCulled: false, raycast() {} });
    this.groups = [...by.values()].filter(l => l.length > 1).map(bodies => {
      const geo = this._shared(bodies[0].mesh), n = bodies.length;
      const shell = each(new THREE.InstancedMesh(geo.shell, mats[0], n), n), cap = each(new THREE.InstancedMesh(geo.shell, mats[1], n), n);
      // three.js instances meshes only; a line drawn with an instance's matrix and colour is the same shader, so the edges
      // are a LineSegments that says it is instanced
      const edges = each(Object.assign(new THREE.LineSegments(geo.edges, mats[2]), { isInstancedMesh: true, morphTexture: null }), n);
      shell.castShadow = true; this.batch.add(shell, cap, edges);
      return { bodies, shell, cap, edges };
    });
    this.groupsOf = this.bodies;
  }
  _batch() {
    for (const o of this.unhide) o.visible = true;   // (a drawing that failed never put them back)
    this.unhide = []; if (this.groupsOf !== this.bodies) this._regroup(); if (!this.groups.length) return;
    const mats = this.batchMats, planes = this.sectionPlane ? [this.sectionPlane] : [];
    if (!mats[0] || mats[0].userData.finish !== this.look.finish) { if (mats[0]) mats[0].dispose(); mats[0] = surface(new THREE.Color(1, 1, 1), this.look.finish); mats[0].color.setRGB(1, 1, 1); mats[0].userData.finish = this.look.finish; for (const g of this.groups) g.shell.material = mats[0]; }
    for (const m of mats) m.clippingPlanes = planes;
    const side = planes.length ? THREE.FrontSide : THREE.DoubleSide; if (mats[0].side !== side) { mats[0].side = side; mats[0].needsUpdate = true; }
    // one body into a group's next free instance: its matrix and colour, and its own object hidden for this drawing
    const put = (to, obj, b, colour) => {
      const i = to.count++, M = to.instanceMatrix, C = to.instanceColor, m = b.obj.matrix.elements, c = [colour.r, colour.g, colour.b];
      for (let k = 0; k < 16; k++) if (M.array[i * 16 + k] !== Math.fround(m[k])) { M.array.set(m, i * 16); M.needsUpdate = true; break; }
      for (let k = 0; k < 3; k++) if (C.array[i * 3 + k] !== Math.fround(c[k])) { C.array.set(c, i * 3); C.needsUpdate = true; break; }
      obj.visible = false; this.unhide.push(obj);
    };
    for (const g of this.groups) {
      for (const o of [g.shell, g.cap, g.edges]) o.count = 0;
      g.shell.receiveShadow = !!this.selfShadow;
      for (const b of g.bodies) {
        if (!b.obj.visible) continue;
        const m = b.mat, e = b.edges.material;
        if (b.shell.visible && b.shell.material === m && m.type === mats[0].type && !m.transparent && !(m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0)) put(g.shell, b.shell, b, m.color);
        if (b.cap && b.cap.visible) put(g.cap, b.cap, b, b.cap.material.color);
        if (b.edges.visible && !e.transparent) put(g.edges, b.edges, b, e.color);
      }
    }
  }
  // ---- labels: words that float in the model and always face the eye (the word label). Each is drawn once onto a
  // canvas, large, with a soft halo of the backdrop's opposite so it reads on light and dark alike, and shown as a
  // sprite its own size in mm. They are drawn over everything, can't be picked, and are in stills and clips.
  setLabels(list = []) {
    if (!this.labelsG) { this.labelsG = new THREE.Group(); this.labelsG.renderOrder = 12; this.scene.add(this.labelsG); }
    const g = this.labelsG, dark = this._darkBackdrop(), old = new Map(g.children.map(s => [s.userData.key, s])), keep = new Set();
    for (const l of list) {
      const key = JSON.stringify([l.text, l.colour, l.anchor, dark]);
      let s = old.get(key); if (s && keep.has(s)) s = null;
      if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, depthWrite: false, transparent: true, toneMapped: false })); s.renderOrder = 12; s.userData.key = key; this._paintLabel(s, l, dark); g.add(s); }
      keep.add(s); s.userData.label = l; s.position.set(...l.at); s.scale.set(s.userData.aspect * s.userData.em * l.size, s.userData.em * l.size, 1);
    }
    for (const s of [...g.children]) if (!keep.has(s)) { g.remove(s); s.material.map.dispose(); s.material.dispose(); }
    this.labelDark = dark;
  }
  _darkBackdrop(name = (this.cap && this.cap.backdrop) || this.look.backdrop) { return ["dark", "night", "blueprint"].includes(name); }
  // the words onto a canvas: ink and a halo, measured so the sprite's centre can sit at the anchor
  _paintLabel(s, l, dark) {
    const c = document.createElement("canvas"), g = c.getContext("2d"), font = px => `600 ${px}px Inter, -apple-system, system-ui, "Segoe UI", Helvetica, Arial, sans-serif`;
    let px = 112; g.font = font(px); let tw = g.measureText(l.text).width;
    if (tw > 3600) { px = Math.max(24, Math.floor(px * 3600 / tw)); g.font = font(px); tw = g.measureText(l.text).width; }
    const pad = Math.ceil(px * 0.2), lineH = Math.ceil(px * 1.2);
    c.width = Math.max(2, Math.ceil(tw) + 2 * pad); c.height = lineH + 2 * pad;
    // the ink: the label's own colour, unless it would all but vanish into the backdrop (dark grey on the dark
    // backdrop), when the view's ink is used instead; the halo is the backdrop's own tone, so it parts the words from
    // the parts behind them without outlining them
    const plain = dark ? "#f2f4f7" : "#1c1f24", lum = hex => { const c = new THREE.Color(hex); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; };
    const back = dark ? 0.015 : 0.9, own = l.colour && lum(l.colour), ink = l.colour && (Math.max(own, back) + 0.05) / (Math.min(own, back) + 0.05) >= 2 ? l.colour : plain;
    const y = c.height / 2 + px * 0.04;
    g.font = font(px); g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round";
    g.lineWidth = px * 0.16; g.strokeStyle = dark ? "rgba(14,16,20,0.55)" : "rgba(255,255,255,0.8)";
    g.shadowColor = dark ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.9)"; g.shadowBlur = px * 0.12;
    g.strokeText(l.text, pad, y); g.shadowBlur = 0; g.fillStyle = ink; g.fillText(l.text, pad, y);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; s.material.map = t; s.material.needsUpdate = true;
    // size is the height of a line of letters: the canvas is that much taller, with the halo's room round it
    s.userData.em = c.height / px; s.userData.aspect = c.width / c.height;
    const ax = pad / c.width, ay = pad / c.height;
    s.center.set(l.anchor === "left" ? ax : l.anchor === "right" ? 1 - ax : 0.5, l.anchor === "bottom" ? ay : l.anchor === "top" ? 1 - ay : 0.5);
  }
  // the backdrop the labels are drawn for changed (the Look panel, or a still on another backdrop): drawn again
  _relabel() { if (this.labelsG && this.labelsG.children.length && this._darkBackdrop() !== this.labelDark) this.setLabels(this.labelsG.children.map(s => s.userData.label).filter(Boolean)); }
  place(key, m) { const b = this.bodies.find(x => x.key === key); if (b) { b.place = m; b.obj.matrix.copy(matrixOf(m)); b.obj.matrixWorldNeedsUpdate = true; this._groundDirty = true; } }
  // ---- section view: a plane cuts the model; what it cuts shows as solid section colour. The plane sits at `at`
  // (0..1) across the model's box along the axis and keeps the low side, or the high side with flip.
  setSection(s) { this.section = s && s.axis ? { at: 0.5, flip: false, ...s } : null; this._applySection(); }
  _sectionPlane() {
    const s = this.section; if (!s) return null;
    const bb = new THREE.Box3(); for (const b of this.bodies) { b.obj.updateMatrixWorld(true); bb.expandByObject(b.shell); }
    if (bb.isEmpty()) return null;
    const k = { x: 0, y: 1, z: 2 }[s.axis], lo = bb.min.getComponent(k), hi = bb.max.getComponent(k), at = lo + (hi - lo) * Math.min(0.999, Math.max(0.001, s.at));
    const n = new THREE.Vector3(); n.setComponent(k, s.flip ? 1 : -1);
    return new THREE.Plane(n, s.flip ? -at : at);
  }
  _applySection() {
    const plane = this._sectionPlane(), planes = plane ? [plane] : [];
    // nothing to do when there was no cut and still is none: an animated assembly asks for this every frame, and marking
    // every material for a new shader each time was most of the cost of a frame
    const was = this.sectionPlane, sameBodies = this._secBodies === this.bodies;
    this.sectionPlane = plane; this._secBodies = this.bodies;
    if (!plane && !was && !this.secSheet && sameBodies) return;
    // the cutting plane itself: a faint sheet with an outline, a little larger than the model
    if (this.secSheet) { this.scene.remove(this.secSheet); this.secSheet.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); this.secSheet = null; }
    if (plane) {
      const bb = new THREE.Box3(); for (const b of this.bodies) bb.expandByObject(b.shell);
      const size = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3()), k = { x: 0, y: 1, z: 2 }[this.section.axis];
      const dims = [0, 1, 2].filter(i => i !== k).map(i => size.getComponent(i) * 1.15 + 1);
      const g = this.secSheet = new THREE.Group(), geo = new THREE.PlaneGeometry(dims[0], dims[1]);
      g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: SECTION, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false })));
      g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: SECTION, transparent: true, opacity: 0.7 })));
      c.setComponent(k, -plane.constant * plane.normal.getComponent(k)); g.position.copy(c);
      if (k === 0) g.rotation.y = Math.PI / 2; else if (k === 1) g.rotation.x = -Math.PI / 2;
      g.visible = !this.cap; this.scene.add(g);
    }
    // a material needs a new shader only when the number of cutting planes changes; moving the cut only moves a uniform
    // (a rebuild keeps most bodies and their materials: those need nothing new either)
    const recompile = !!plane !== !!was;
    for (const b of this.bodies) {
      const side = plane ? THREE.FrontSide : THREE.DoubleSide;
      for (const m of [b.mat, b.edges.material, b.wire.material]) {
        const had = (m.clippingPlanes || []).length, turn = m === b.mat && m.side !== side; m.clippingPlanes = planes; if (turn) m.side = side;
        if (recompile || turn || had !== planes.length) m.needsUpdate = true;   // once, however many reasons
      }
      // the cut face: the body's inside, seen through the cut, drawn flat in a darker shade of the body's own colour, so
      // where one part ends and the next begins still reads in the section
      if (plane && !b.cap) { b.cap = new THREE.Mesh(b.shell.geometry, new THREE.MeshBasicMaterial({ color: capColour(b.base), side: THREE.BackSide })); b.obj.add(b.cap); }
      if (b.cap) { b.cap.visible = !!plane && b.shell.visible; const had = (b.cap.material.clippingPlanes || []).length; b.cap.material.clippingPlanes = planes; if (recompile || had !== planes.length) b.cap.material.needsUpdate = true; }
    }
  }
  // the grid on the Top plane: a round size a little over twice the model's reach, in 40 squares
  _sizeGrid() {
    const r = this.radius(), raw = r * 2.4, step = Math.pow(10, Math.floor(Math.log10(raw))), size = [1, 2, 5, 10].map(k => k * step).find(v => v >= raw) || raw;
    if (this.gridSize === size) return;
    const was = this.grid, g = new THREE.GridHelper(size, 40, 0x9a9a9a, 0xc8c8c8); g.material.transparent = true; g.material.opacity = 0.55; g.material.depthWrite = false; g.visible = was.visible;
    this.scene.remove(was); was.geometry.dispose(); was.material.dispose(); this.scene.add(g); this.grid = g; this.gridSize = size;
  }
  // a new colour for every body of one part, without rebuilding anything
  recolor(partIndex, hex) {
    for (const b of this.bodies) if (b.partIndex === partIndex) { b.base.set(hex); if (b.mat.userData.fixed === undefined) b.mat.color.set(hex); if (b.cap) b.cap.material.color.copy(capColour(b.base)); }
  }
  // finish, light, backdrop, shadow, grid: any of them, the rest stay as they are
  setLook(o = {}) {
    const was = this.look; this.look = { ...was, ...o }; const L = this.look, rig = LIGHTS[L.light] || LIGHTS.studio;
    if (L.finish !== was.finish) { for (const b of this.bodies) { const m = surface(b.base, L.finish); b.mat.dispose(); b.mat = m; b.shell.material = m; } this._applySection(); }
    for (const b of this.bodies) b.edges.material.color.setHex(L.finish === "blueprint" ? PRINT.edge : EDGE);
    this.hemi.color.setHex(rig.hemi[0]); this.hemi.groundColor.setHex(rig.hemi[1]); this.hemi.intensity = rig.hemi[2];
    this.key.color.setHex(rig.key[0]); this.key.intensity = rig.key[1]; this.fill.color.setHex(rig.fill[0]); this.fill.intensity = rig.fill[1];
    this.scene.environment = L.finish === "cad" || L.finish === "blueprint" ? null : (this.envs[L.light] = this.envs[L.light] || envMap(this.renderer, rig.env));
    this.scene.environmentIntensity = rig.envStrength;
    this.el.parentElement.style.background = (BACKDROPS[L.backdrop] || BACKDROPS.studio).css;
    this.el.parentElement.classList.toggle("grain", !!L.grain);   // lo-fi: a faint film grain over the picture
    this.el.parentElement.classList.toggle("darkBg", L.backdrop === "dark" || L.backdrop === "night" || L.backdrop === "blueprint");
    this._relabel();
    this.grid.visible = L.grid; this.origin.visible = L.grid;
    // the sun. As drawn by default the key light rides with the camera and the sun only casts the ground's shadow. Give
    // the sun a direction (look.sun: degrees round from Z, degrees up) or ask for shadows on the model (look.selfShadow)
    // and the sun becomes the key light itself, standing still in the world, so light and shadow agree.
    // A model may set its own sun in code (the word light): while it is open that wins over the panel's.
    const own = this.modelLight;
    this.sunAt = own ? [own.around, own.height] : L.sun || null; this.selfShadow = own ? own.shadows || !!L.selfShadow : !!L.selfShadow;
    this.sunLit = this.sunAt || this.selfShadow ? (own && own.strength) || rig.key[1] : 0;
    if (this.sunLit) { this.key.intensity = 0; this.sun.color.set((own && own.colour) || rig.key[0]); } else this.sun.color.setHex(0xffffff);
    for (const b of this.bodies) if (b.shell.receiveShadow !== this.selfShadow) { b.shell.receiveShadow = this.selfShadow; b.mat.needsUpdate = true; }
    this.ground.visible = L.shadow; this.sun.intensity = 0; this._groundDirty = true;
    this.ground.material.opacity = L.shadowStrength ?? 0.28;
  }
  // the map under the model (GIS): a picture `mm` across, north up, centred on the origin, turned so its north points
  // where the anchor says; laid just under the model. null takes it away.
  setMap(canvas, mm, turn = 0) {
    if (this.map) { this.scene.remove(this.map); this.map.children[0].geometry.dispose(); this.map.children[0].material.map.dispose(); this.map.children[0].material.dispose(); this.map = null; }
    if (!canvas) { this.render && this.render(); return; }
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(mm, mm), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, depthWrite: true }));
    plane.rotation.x = -Math.PI / 2; plane.receiveShadow = false;
    const g = new THREE.Group(); g.add(plane); g.rotation.y = turn * Math.PI / 180;
    const bb = this.box(); g.position.y = bb.isEmpty() ? 0 : bb.min.y - 2; g.renderOrder = -1;
    this.map = g; this.scene.add(g); this.grid.visible = false;
  }
  // a model's own light, from its code (null for none): { height, around, colour, strength, shadows }
  setModelLight(l) { const was = JSON.stringify(this.modelLight || null); this.modelLight = l || null; if (JSON.stringify(this.modelLight) !== was) this.setLook({}); }
  // the ground sits just under the model, and the sun's shadow box covers it
  _placeGround() {
    this._groundDirty = false; if (!this.look.shadow && !this.sunLit) return;
    const bb = this.box(); if (bb.isEmpty()) return;
    const c = bb.getCenter(new THREE.Vector3()), size = bb.getSize(new THREE.Vector3()), r = Math.max(size.x, size.z, size.y) * 1.6 + 20, at = this.sunAt;
    this.ground.position.set(c.x, bb.min.y - 0.5, c.z); this.ground.scale.set(r * 2, r * 2, 1);
    if (at) { const a = at[0] * Math.PI / 180, h = Math.max(5, Math.min(90, at[1])) * Math.PI / 180, d = r * 1.8; this.sun.position.set(c.x + Math.sin(a) * Math.cos(h) * d, c.y + Math.sin(h) * d, c.z + Math.cos(a) * Math.cos(h) * d); }
    else this.sun.position.set(c.x + r * 0.35, bb.max.y + r, c.z + r * 0.45);
    this.sun.target.position.copy(c); this.sun.target.updateMatrixWorld();
    const sc = this.sun.shadow.camera; sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 1; sc.far = r * 4 + size.y; sc.updateProjectionMatrix();
    // a surface that takes shadows must not shadow itself: push the lookup out along the surface by about two texels
    this.sun.shadow.normalBias = this.selfShadow ? r * 2 / 2048 * 2.5 : 0;
    this.sun.intensity = this.sunLit || 0.0001;   // by default it casts the shadow and adds no light of its own
  }
  setStyle(i) {
    this.style = i;
    for (const b of this.bodies) { if (i === 2) this._wire(b); b.shell.visible = i !== 2; b.edges.visible = i === 0 || i === 2; b.wire.visible = i === 2; }
    for (const b of this.bodies) if (b.cap) b.cap.visible = !!this.sectionPlane && b.shell.visible;
  }
  // the world box of everything shown
  // the world box of the bodies, or of the sketches while there are no bodies yet
  // shown: only the bodies not hidden (H, isolate, a schedule's day), so fitting frames what can be seen
  box(shown = false) {
    const bb = new THREE.Box3(); for (const b of this.bodies) { if (shown && !b.obj.visible) continue; b.obj.updateMatrixWorld(true); bb.expandByObject(b.shell); }
    if (shown && bb.isEmpty()) return this.box();
    if (bb.isEmpty()) { this.sketches.updateMatrixWorld(true); bb.expandByObject(this.sketches); }
    return bb;
  }
  radius() { const bb = this.box(); return bb.isEmpty() ? 60 : bb.getBoundingSphere(new THREE.Sphere()).radius; }
  boxOf(key) { const b = this.bodies.find(x => x.key === key); if (!b) return null; b.obj.updateMatrixWorld(true); return new THREE.Box3().setFromObject(b.shell); }
  // in Play, the bodies that answer a click breathe a soft light, so what can be clicked can be seen; the one under the
  // pointer stays lit. keys: a Set of body keys, or null to stop.
  setPlayable(keys, labels = {}) {
    for (const b of this.bodies) if (b.mat && b.mat.emissive) b.mat.emissive.setScalar(0);
    for (const el of this.playMarks || []) el.remove();
    this.playable = keys && keys.size ? keys : null; this.playMarks = [];
    // a ringing mark over each, with its name, that follows the body as it moves
    if (this.playable) for (const key of this.playable) {
      const el = document.createElement("div"); el.className = "playMark"; el.dataset.key = key; el.innerHTML = `<i></i><span></span>`; el.querySelector("span").textContent = labels[key] || "";
      el.onclick = () => { const b = this.bodies.find(x => x.key === key); if (b && this.opts.onPick) this.opts.onPick({ body: b, rec: null, point: null }); };
      this.el.parentElement.appendChild(el); this.playMarks.push(el);
    }
  }
  _placePlayMarks() {
    const placed = [];
    for (const el of this.playMarks || []) {
      const b = this.bodies.find(x => x.key === el.dataset.key); if (!b) { el.hidden = true; continue; }
      b.obj.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(b.shell); if (bb.isEmpty()) { el.hidden = true; continue; }
      const p = bb.getCenter(new THREE.Vector3()).project(this.eye()); el.hidden = p.z > 1 || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.05;
      el.style.transform = `translate(${(p.x + 1) / 2 * this.w}px,${(1 - p.y) / 2 * this.h}px)`;
      // a name only where it has room: on a phone, far off while walking, or where another name already stands, a dot
      const sx = (p.x + 1) / 2 * this.w, sy = (1 - p.y) / 2 * this.h, crowded = placed.some(q => Math.abs(q[0] - sx) < 120 && Math.abs(q[1] - sy) < 26);
      const far = this.w < 600 || crowded || (this.walk && bb.distanceToPoint(this.walk.cam.position) > 7000 * this.walk.scale);
      el.classList.toggle("far", !!far); if (!far && !el.hidden) placed.push([sx, sy]);
    }
  }
  _breathe(now) {
    if (!this.playable || this.cap) return;
    const u = 0.5 - 0.5 * Math.cos(now / 420);
    for (const b of this.bodies) if (this.playable.has(b.key) && b.mat && b.mat.emissive) b.mat.emissive.setScalar(b.key === this.hoverKey ? 0.34 : 0.05 + 0.17 * u);
  }
  // hover glow: the body under the pointer shows its edges in selection blue
  setHover(key) {
    if (this.hoverKey === key) return;
    const was = this.bodies.find(b => b.key === this.hoverKey);
    if (was) { was.edges.material.color.setHex(this.look.finish === "blueprint" ? PRINT.edge : EDGE); was.edges.visible = this.style === 0 || this.style === 2; }
    this.hoverKey = key; const b = this.bodies.find(x => x.key === key);
    if (b && !this.cap) { b.edges.material.color.setHex(HOVER); b.edges.visible = true; }
  }
  getCamera() { const d = this.camera.position.clone().sub(this.controls.target).normalize(); return { t: this.controls.target.toArray(), d: d.toArray(), h: this.half / this.camera.zoom }; }
  setCamera(c) { this._apply({ t: new THREE.Vector3(...c.t), d: new THREE.Vector3(...c.d), h: c.h }); }
  // fly to one body, keeping the view direction, so it fills most of the view
  // the view on several bodies at once (the components a piece of work installs)
  zoomToKeys(keys) {
    const bb = new THREE.Box3(); for (const k of keys) { const b = this.boxOf(k); if (b && !b.isEmpty()) bb.union(b); } if (bb.isEmpty()) return;
    const dir = this.camera.position.clone().sub(this.controls.target).normalize(), r = bb.getBoundingSphere(new THREE.Sphere()).radius;
    this._go(bb.getCenter(new THREE.Vector3()), dir, Math.max(5, r * 1.15), true);
  }
  zoomTo(key) {
    const bb = this.boxOf(key); if (!bb) return;
    const dir = this.camera.position.clone().sub(this.controls.target).normalize(), r = bb.getBoundingSphere(new THREE.Sphere()).radius;
    this._go(bb.getCenter(new THREE.Vector3()), dir, Math.max(5, r * 1.15), true);
  }
  // the view as it stands, and back to one (saved viewpoints): what it looks at, where from, how much it takes in
  viewpoint() { const t = this.controls.target, d = this.camera.position.clone().sub(t).normalize(); return { look: t.toArray(), from: t.clone().add(d.multiplyScalar(this.half / this.camera.zoom * 4)).toArray(), size: 2 * this.half / this.camera.zoom }; }
  goViewpoint(vp) { const t = new THREE.Vector3(...vp.look), d = new THREE.Vector3(...vp.from).sub(t); if (d.lengthSq() < 1e-9) d.set(1, 0.8, 1); this._go(t, d.normalize(), Math.max(5, vp.size / 2), true); }
  fit(animate = true) { this._frame(this.camera.position.clone().sub(this.controls.target).normalize(), animate); }
  view(name) {
    const dirs = { front: [0, 0, 1], top: [0, 1, 0.0001], right: [1, 0, 0], iso: [1, 0.82, 1], back: [0, 0, -1], bottom: [0, -1, 0.0001], left: [-1, 0, 0] };
    this._frame(new THREE.Vector3(...dirs[name]).normalize(), true);
  }
  // square to a face: the camera looks against the face's outward normal (straight down on a floor, nudged a hair off
  // vertical so the view keeps its up)
  lookAlong(normal) {
    const d = new THREE.Vector3(...(normal.toArray ? normal.toArray() : normal)).normalize(); if (Math.abs(d.y) > 0.9999) d.z += 0.0001;
    this._frame(d.normalize(), true);
  }
  // looks along `dir` at the model's box, measured as the camera will see it, so it fills the free part of the view
  _frame(dir, animate, margin = 1.18) {
    const bb = this.box(true); if (bb.isEmpty()) bb.set(new THREE.Vector3(-50, 0, -50), new THREE.Vector3(50, 40, 50));
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize(), up = new THREE.Vector3().crossVectors(dir, right);
    const lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
    for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) {
      const p = new THREE.Vector3(x, y, z), u = p.dot(right), v = p.dot(up);
      lo[0] = Math.min(lo[0], u); hi[0] = Math.max(hi[0], u); lo[1] = Math.min(lo[1], v); hi[1] = Math.max(hi[1], v);
    }
    // labels face the eye, so each takes up its own width and height round its anchor, whichever way the view looks
    if (this.labelsG && this.labelsG.visible) for (const l of this.labelsG.children) {
      const u = l.position.dot(right), v = l.position.dot(up), w = l.scale.x, h = l.scale.y, cx = l.center.x, cy = l.center.y;
      lo[0] = Math.min(lo[0], u - cx * w); hi[0] = Math.max(hi[0], u + (1 - cx) * w); lo[1] = Math.min(lo[1], v - cy * h); hi[1] = Math.max(hi[1], v + (1 - cy) * h);
    }
    const c = bb.getCenter(new THREE.Vector3()), mid = right.clone().multiplyScalar((lo[0] + hi[0]) / 2 - c.dot(right)).add(up.clone().multiplyScalar((lo[1] + hi[1]) / 2 - c.dot(up))).add(c);
    const room = Math.max(0.2, (this.w - (this.inset || 0) - (this.insetRight || 0)) / this.h);
    this._go(mid, dir, Math.max(8, Math.max((hi[1] - lo[1]) / 2, (hi[0] - lo[0]) / 2 / room) * margin), animate);
  }
  // the keyboard's camera: turn round the model by degrees (around the vertical, and up or down, stopping short of
  // straight over or under it), zoom by a factor, or slide the view by a fraction of its size
  // where the camera is headed: the end of a fly still going (so key presses in quick succession add up), or where it is
  _aim() { return this.tw ? { t: this.tw.to.t.clone(), d: this.tw.to.d.clone(), h: this.tw.to.h } : { t: this.controls.target.clone(), d: this.camera.position.clone().sub(this.controls.target).normalize(), h: this.half / this.camera.zoom }; }
  orbit(around, up = 0) {
    const aim = this._aim(), t = aim.t, d = aim.d.applyAxisAngle(new THREE.Vector3(0, 1, 0), around * Math.PI / 180);
    if (up) {
      const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), d); if (right.lengthSq() < 1e-9) right.set(1, 0, 0);
      const tipped = d.clone().applyAxisAngle(right.normalize(), -up * Math.PI / 180);
      if (Math.abs(tipped.y) < 0.9999 && tipped.clone().setY(0).dot(d.clone().setY(0)) > 0) d.copy(tipped);   // never over the top
    }
    this._go(t, d.normalize(), aim.h, true);
  }
  zoomBy(f) { const aim = this._aim(); this._go(aim.t, aim.d, Math.max(1, aim.h / f), true); }
  panBy(fx, fy) {
    const aim = this._aim(), right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), aim.d); if (right.lengthSq() < 1e-9) right.set(1, 0, 0);
    right.normalize(); const up = new THREE.Vector3().crossVectors(aim.d, right).normalize();
    this._go(aim.t.addScaledVector(right, fx * aim.h * 2).addScaledVector(up, fy * aim.h * 2), aim.d, aim.h, true);
  }
  // turn about a point: the view keeps its direction and size and slides so the point is in the middle
  pivotAt(point) { this._go(new THREE.Vector3(...(point.toArray ? point.toArray() : point)), this.camera.position.clone().sub(this.controls.target).normalize(), this.half / this.camera.zoom, true); }
  _go(center, dir, half, animate) {
    const from = { t: this.controls.target.clone(), d: this.camera.position.clone().sub(this.controls.target).normalize(), h: this.half / this.camera.zoom };
    const to = { t: center.clone(), d: dir.clone(), h: half };
    if (!animate || calm()) { this.tw = null; this._apply(to); return; }
    // a longer turn takes a little longer, so a half turn (front to back) doesn't whip round
    const turn = Math.acos(Math.max(-1, Math.min(1, from.d.dot(to.d))));
    this.tw = { from, to, t0: performance.now(), ms: 380 + 180 * turn / Math.PI };
  }
  _apply({ t, d, h }) { this.controls.target.copy(t); this.camera.position.copy(t).add(d.clone().multiplyScalar(1000)); this.half = h; this.camera.zoom = 1; this._frustum(); this.camera.lookAt(t); }
  _tween() {
    if (!this.tw) return;
    const { from, to, t0, ms } = this.tw, k = Math.min(1, (performance.now() - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    this._apply({ t: from.t.clone().lerp(to.t, e), d: slerpDir(from.d, to.d, e), h: from.h + (to.h - from.h) * e });
    if (k >= 1) this.tw = null;
  }

  // ---- highlights: a feature's tool, a part, a sketch with its dimensions, a mate's axes, a plane
  clearHighlight() {
    for (const g of [this.overlay, this.sketches]) while (g.children.length) { const o = g.children.pop(); o.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); }); }
    for (const b of this.bodies) { if (b.mat.userData.fixed !== undefined) b.mat.color.setHex(b.mat.userData.fixed); else b.mat.color.copy(b.base); if (b.mat.emissive) b.mat.emissive.setHex(0); }
    this.setDims([]);
  }
  tintBody(key, hex = TINT) { const b = this.bodies.find(x => x.key === key); if (!b) return; if (b.mat.emissive) { b.mat.emissive.setHex(hex); b.mat.emissive.multiplyScalar(0.28); } else b.mat.color.setHex(PRINT.picked); }
  showTool(mesh, place, op) {
    const g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.copy(matrixOf(place));
    const geo = creasedGeometry(mesh);
    g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: op === "sub" ? 0x9a9a9a : SEL, transparent: true, opacity: op === "sub" ? 0.32 : 0.3, depthTest: op !== "sub", depthWrite: false, side: THREE.DoubleSide })));
    g.add(new THREE.LineSegments(lineGeometry(mesh.lines), new THREE.LineBasicMaterial({ color: op === "sub" ? 0x555555 : SEL, transparent: true, opacity: 0.95, depthTest: false })));
    g.renderOrder = 4; g.children.forEach(c => (c.renderOrder = 4)); this.overlay.add(g);
  }
  showEdges(segs, place) {
    const flat = segs.flatMap(([a, b]) => [...a, ...b]); if (!flat.length) return;
    const l = new THREE.LineSegments(lineGeometry(flat), new THREE.LineBasicMaterial({ color: SEL, depthTest: false })); l.matrixAutoUpdate = false; l.matrix.copy(matrixOf(place)); l.renderOrder = 6; this.overlay.add(l);
    for (const [a, b] of segs) { const s = new THREE.Mesh(new THREE.SphereGeometry(this.half * 0.012, 10, 8), new THREE.MeshBasicMaterial({ color: SEL, depthTest: false })); s.position.fromArray(a.map((v, i) => (v + b[i]) / 2)).applyMatrix4(matrixOf(place)); s.renderOrder = 6; this.overlay.add(s); }
  }
  showSketch(rec, place, withDims) {
    const g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.copy(matrixOf(place));
    const color = rec.status === "Fully Defined" ? SKETCH_FULL : rec.status === "Over Defined" ? 0xd6372f : SKETCH_UNDER;
    for (const w of rec.wires) g.add(new THREE.Line(lineGeometry(w.flat()), new THREE.LineBasicMaterial({ color, depthTest: false })));
    if (withDims) {
      const pf = rec.planeFrame, sz = this.half * 0.12, out = [];
      for (const d of rec.dims) {
        const a = new THREE.Vector3(...d.a), b = new THREE.Vector3(...d.b);
        if (d.radial) { out.push(a, b); this._dim(g, [a, b], b, d); continue; }
        const along = b.clone().sub(a), side = d.side ? new THREE.Vector3(...d.side) : new THREE.Vector3().crossVectors(new THREE.Vector3(...pf.n), along).normalize();
        const off = side.clone().multiplyScalar(sz + (d.gap || 0)), a2 = a.clone().add(off), b2 = b.clone().add(off);
        this._dim(g, [a, a2.clone().add(side.clone().multiplyScalar(sz * 0.25)), b, b2.clone().add(side.clone().multiplyScalar(sz * 0.25)), a2, b2], a2.clone().add(b2).multiplyScalar(0.5), d);
      }
    }
    if (withDims) {
      // the solver's working: each point (pinned, held by the rules, or free), and a mark for each relation
      const marks = g.userData.dims = g.userData.dims || [];
      for (const p of rec.points || []) marks.push({ at: new THREE.Vector3(...p.at), point: p.fixed ? "pinned" : p.free ? "free" : "held", line: p.line });
      for (const m of rec.glyphs || []) marks.push({ at: new THREE.Vector3(...m.at), glyph: m.what, text: m.text, line: m.line, state: m.state, code: m.code });
    }
    g.renderOrder = 7; g.children.forEach(c => (c.renderOrder = 7)); this.sketches.add(g);
    if (withDims) { g.updateMatrixWorld(true); this.setDims(g.userData.dims || [], g); }
  }
  _dim(g, pts, at, d) {
    const l = new THREE.LineSegments(lineGeometry(pts.flatMap(p => [p.x, p.y, p.z])), new THREE.LineBasicMaterial({ color: 0x23272e, depthTest: false })); g.add(l);
    (g.userData.dims = g.userData.dims || []).push({ at, text: d.text, line: d.line, state: d.state || "" });
  }
  setDims(list, g) {
    const box = document.getElementById("dims"); box.innerHTML = ""; this.dimEls = [];
    const stacked = new Map();   // relation marks that fall on the same spot sit side by side
    const trouble = { unmet: " · cannot be met with the others", spare: " · adds nothing: the others already say it" };
    for (const d of list) {
      const el = document.createElement(d.point ? "i" : "button"); let nudge = "";
      if (d.point) { el.className = "skpt " + d.point; el.title = d.point === "pinned" ? "pinned here" : d.point === "held" ? "held by the rules" : "free: nothing says where this is yet"; }
      else if (d.glyph) {
        el.className = "glyph " + (d.state || ""); el.textContent = d.text; el.title = `${d.code ? d.code + ": " : ""}${d.glyph}${trouble[d.state] || ""} (line ${d.line})`;
        const k = d.at.toArray().map(v => Math.round(v * 10)).join(), n = stacked.get(k) || 0; stacked.set(k, n + 1); nudge = ` translate(${12 + n * 17}px,-12px)`;
        el.onclick = () => this.opts.onDim && this.opts.onDim(d.line, "");
      } else {
        el.className = "dim " + (d.state || ""); el.textContent = d.text; el.title = `line ${d.line}: click to go to this number in the code${trouble[d.state] || ""}`;
        el.onclick = () => this.opts.onDim && this.opts.onDim(d.line, d.text);
      }
      box.appendChild(el);
      this.dimEls.push({ el, at: d.at.clone().applyMatrix4(g.matrixWorld), nudge });
    }
  }
  _placeDims() {
    for (const d of this.dimEls) { const p = d.at.clone().project(this.camera); d.el.style.transform = `translate(${(p.x + 1) / 2 * this.w}px,${(1 - p.y) / 2 * this.h}px) translate(-50%,-50%)${d.nudge || ""}`; }
  }
  showPlane(pf, size = 70) {
    const { o, u, v, n } = pf, m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...u), new THREE.Vector3(...v), new THREE.Vector3(...n)).setPosition(...o);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(size * 2, size * 2), new THREE.MeshBasicMaterial({ color: 0xbdbdbd, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(size * 2, size * 2)), new THREE.LineBasicMaterial({ color: 0x6a6a6a, transparent: true, opacity: 0.8 }));
    for (const x of [q, edge]) { x.matrixAutoUpdate = false; x.matrix.copy(m); this.overlay.add(x); }
  }
  showAxis(points, axis, hex = 0xc2409a) {
    const a = new THREE.Vector3(...points), d = new THREE.Vector3(...axis).normalize(), L = this.half * 0.9;
    const l = new THREE.Line(lineGeometry([...a.clone().addScaledVector(d, -L).toArray(), ...a.clone().addScaledVector(d, L).toArray()]), new THREE.LineDashedMaterial({ color: hex, dashSize: L * 0.05, gapSize: L * 0.03, depthTest: false }));
    l.computeLineDistances(); l.renderOrder = 8; this.overlay.add(l);
    const s = new THREE.Mesh(new THREE.SphereGeometry(this.half * 0.016, 12, 10), new THREE.MeshBasicMaterial({ color: hex, depthTest: false })); s.position.copy(a); s.renderOrder = 8; this.overlay.add(s);
  }
  // the model as it was before a drag, faint, so the change shows (Greenhouse's onion skin)
  setOnion(on) {
    while (this.onion.children.length) { const o = this.onion.children.pop(); o.geometry.dispose(); o.material.dispose(); }
    if (!on) return;
    for (const b of this.bodies) { const l = new THREE.LineSegments(b.edges.geometry.clone(), new THREE.LineBasicMaterial({ color: 0x777777, transparent: true, opacity: 0.55, depthTest: false })); l.matrixAutoUpdate = false; l.matrix.copy(b.obj.matrix); l.renderOrder = 3; this.onion.add(l); }
  }

  // ---- picking: the face under the pointer, back to the feature that made it
  _hit(e) {
    const r = this.renderer.domElement.getBoundingClientRect(), p = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    this.ray.setFromCamera(p, this.eye());
    const sp = this.sectionPlane;   // what a section has cut away can't be clicked
    const hit = this.ray.intersectObjects(this.bodies.filter(b => b.shell.visible || this.style === 2).map(b => b.shell), false).find(h => !sp || sp.distanceToPoint(h.point) >= -1e-6);
    if (!hit) return null;
    // a corner near the cursor wins: snap to the nearest corner of the face hit, when it is within 10 pixels
    const pos = hit.object.geometry.attributes.position, m = hit.object.matrixWorld, f = hit.faceIndex * 3;
    let snap = null, best = 10;
    for (let k = 0; k < 3; k++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos, f + k).applyMatrix4(m), s = v.clone().project(this.eye());
      const d = Math.hypot((s.x - p.x) / 2 * r.width, (s.y - p.y) / 2 * r.height);
      if (d < best) { best = d; snap = v; }
    }
    if (snap) hit.point = snap;
    const body = hit.object.userData.body, run = body.mesh.runs.find(x => hit.faceIndex >= x.from && hit.faceIndex < x.to);
    const normal = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : null;
    // the same point and normal in the part's own coordinates, for features made on the face clicked
    const inv = hit.object.matrixWorld.clone().invert(), local = { point: hit.point.clone().applyMatrix4(inv).toArray(), normal: hit.face ? hit.face.normal.toArray() : null };
    return { body, rec: run && run.rec, point: hit.point, snapped: !!snap, normal, local, obj: hit.object };
  }
  // where the pointer meets the plane of a face hit earlier, in that part's own coordinates (drawing on a face can run
  // past its edges)
  // where the pointer meets the level plane at height y, in world coordinates (dragging a component across the site)
  levelPoint(e, y) {
    const r = this.renderer.domElement.getBoundingClientRect(), p = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    this.ray.setFromCamera(p, this.eye()); const out = new THREE.Vector3();
    return this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), out) ? out.toArray() : null;
  }
  facePoint(e, h) {
    const r = this.renderer.domElement.getBoundingClientRect(), p = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    this.ray.setFromCamera(p, this.eye());
    const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(h.normal, h.point), out = new THREE.Vector3();
    return this.ray.ray.intersectPlane(pl, out) ? out.applyMatrix4(h.obj.matrixWorld.clone().invert()).toArray() : null;
  }
  // what is under a point on the screen, as the walker sees it
  walkPick(x, y) {
    if (!this.walk) return null; const r = this.renderer.domElement.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1), this.walk.cam);
    const h = this.ray.intersectObjects(this.walk.solids(), false)[0]; return h ? { body: h.object.userData.body, point: h.point } : null;
  }
  _pick(e) { const h = this._hit(e); this.opts.onPick && this.opts.onPick(h); }
  _hover(e) {
    const ax = this.cap ? null : this._triadHit(e);   // over the triad's letters: a hand, and a word on what a click does
    this.renderer.domElement.title = ax ? `Look from the ${ax}` : "";
    if (ax) { this.renderer.domElement.style.cursor = "pointer"; if (this.opts.onHover) this.opts.onHover(null, e); return; }
    const h = this.cap ? null : this._hit(e); this.renderer.domElement.style.cursor = h && (!this.playable || this.playable.has(h.body.key)) ? (this.opts.crosshair && this.opts.crosshair() ? "crosshair" : "pointer") : ""; if (this.opts.onHover) this.opts.onHover(h, e); }
}
