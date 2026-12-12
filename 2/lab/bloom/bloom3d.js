// Bloom in 3D, sponsored by Xtrůd: the same world, genes and Sprout, drawn in three dimensions. Bodies are built with
// Xtrůd's geometry kernel (Manifold, parametricIDE/vendor, Apache 2.0) the way Xtrůd's features build them: a revolved
// body, a shell filleted (smoothed and refined), spines swept along the back, a tail lofted as a hull between sections,
// legs and a lure extruded; size scales it all. Never Xtrůd's language: 2/ runs only Sprout 2.0. One mesh per gene
// combination, cached, drawn as GPU instances with three.js (parametricIDE/vendor, MIT), as the Site app does.
// The sea floor rises to a shore and land: a slab extruded and warped by a height field.
const S3 = 0.1;   // world units to scene units
let MF = null, T = null;
async function kernel() {
  if (!MF) { const Module = (await import('../../../parametricIDE/vendor/manifold.js')).default; MF = await Module(); MF.setup() }
  T ??= await import('../../../parametricIDE/vendor/three.min.js'); return MF;
}
import { heightAt, physics, stopPhysics, HIGH } from './physics.js';
import { COLONY, speciesRGB, geneRGB } from './draw.js';

// ---- a creature's body: each gene adds its part
function bodyOf(c) {
  const { Manifold, CrossSection } = MF, x = c.fx, keep = [], k = m => (keep.push(m), m), size = Math.sqrt(x.size);
  let b = k(k(new CrossSection([[[0, -1], [0.55, -0.85], [0.75, -0.2], [0.65, 0.5], [0.35, 0.9], [0, 1]]])).revolve(20));   // revolved: nose to tail along y
  b = k(k(b.rotate([0, 0, -90])).scale([1.5, 0.8, 0.7]));   // now along x
  if (x.armour > 0) { const shell = k(k(k(k(Manifold.sphere(1, 18)).scale([1.25, 0.9, 0.85])).translate([0, 0, 0.12])).intersect(k(k(Manifold.cube([4, 4, 2], true)).translate([0, 0, 0.9]))));
    b = k(k(k(b.add(shell)).smoothOut(60, 0.4)).refine(2)) }   // a shell, filleted where it meets the body
  if (x.prick > 0) for (let i = 0; i < 5; i++) { const t = -0.8 + i * 0.4, z = 0.55 * Math.cos(t * 1.1);   // spines swept along the back
    b = k(b.add(k(k(k(CrossSection.circle(0.09, 6)).extrude(0.55, 1, 0, [0.05, 0.05])).translate([t, 0, z])))) }
  if (x.speed > 0 || x.current) { const fin = [[-1.3, 0, 0, 0.32], [-1.9, 0, 0, 0.18], [-2.4, 0, 0.1, 0.05]].map(([px, py, pz, r]) => k(k(Manifold.sphere(r, 8)).translate([px, py, pz])));
    for (let i = 0; i + 1 < fin.length; i++) b = k(b.add(k(Manifold.hull([fin[i], fin[i + 1]])))) }   // a tail lofted as a hull between sections
  else b = k(b.add(k(Manifold.hull([k(k(Manifold.sphere(0.25, 8)).translate([-1.3, 0, 0])), k(k(Manifold.cube([0.05, 0.9, 0.3], true)).translate([-1.8, 0, 0]))]))));
  // more parts, each from a gene, sized by its strength (Xtrůd's kernel: spheres, extrusions, revolves, hulls)
  const add = m => { if (!keep.includes(m)) keep.push(m); b = k(b.add(m)) }, sph = (r, [x0, y0, z0]) => k(k(Manifold.sphere(r, 10)).translate([x0, y0, z0]));
  for (const s of [1, -1]) add(sph(0.12 * (1 + (x.brain ?? 0) * 0.5), [1.05, s * 0.32, 0.28]));   // eyes, bigger with a big brain
  if (x.flock > 0 || x.speed > 0.1) add(Manifold.hull([sph(0.05, [0.3, 0, 0.6]), sph(0.05, [-0.6, 0, 0.5]), sph(0.04, [-0.2, 0, 0.6 + 0.4 * Math.min(1.5, x.flock + x.speed)])]));   // a dorsal fin, taller for schoolers and sprinters
  if (x.speed > 0.1 || x.current) for (const s of [1, -1]) add(Manifold.hull([sph(0.05, [0.3, s * 0.6, -0.1]), sph(0.05, [-0.2, s * 0.6, -0.1]), sph(0.04, [-0.1, s * (0.9 + 0.3 * Math.max(0, x.speed)), -0.3])]));   // pectoral fins
  if (x.armour > 0) for (const t of [-0.6, 0, 0.6]) add(k(k(CrossSection.circle(0.82, 16)).subtract(k(CrossSection.circle(0.7, 16)))).extrude(0.08 + x.armour * 0.1).rotate([0, 90, 0]).translate([t, 0, 0]));   // banded plates, thicker the stronger
  if (x.lure > 0) add(k(k(CrossSection.circle(0.06, 6)).translate([0.5, 0])).revolve(18).rotate([0, 90, 0]).translate([0.7, 0, 0]));   // a frill round the neck
  if (x.toxin > 0) for (let q = 0; q < 6; q++) add(sph(0.09 + x.toxin * 0.02, [-0.6 + q * 0.25, (q % 2 ? 1 : -1) * 0.62, 0.1]));   // warts that warn
  if (x.light) for (const s of [1, -1]) add(Manifold.hull([sph(0.03, [0, 0, 0.55]), sph(0.03, [-0.6, s * 0.7, 0.7]), sph(0.03, [0.3, s * 0.55, 0.75])]));   // leaves on the back
  if (c.hunter) for (const s of [1, -1]) add(k(k(CrossSection.circle(0.12, 8)).extrude(0.45 + (x.bite ?? 0) * 0.08, 1, 0, [0.05, 0.05])).rotate([0, 90, 0]).translate([1.2, 0, s * 0.18]));   // upper and lower jaw
  if (c.hunter) b = k(b.add(k(k(k(k(CrossSection.circle(0.3, 10)).extrude(0.6, 1, 0, [0.1, 0.1])).rotate([0, 90, 0])).translate([1.35, 0, 0]))));   // a beak of a mouth
  if (x.lure > 0) b = k(b.add(k(k(k(CrossSection.circle(0.04, 6)).extrude(0.9)).translate([0.9, 0, 0.3]))).add(k(k(Manifold.sphere(0.18, 10)).translate([0.9, 0, 1.25]))));
  b = k(b.scale([size, size, size]));
  const m = b.getMesh(), n = m.vertProperties.length / m.numProp, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = m.vertProperties[i * m.numProp]; pos[i * 3 + 1] = m.vertProperties[i * m.numProp + 2]; pos[i * 3 + 2] = -m.vertProperties[i * m.numProp + 1] }   // z up to y up
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(new Uint32Array(m.triVerts), 1)); g.computeVertexNormals();
  for (const o of new Set(keep)) o.delete?.(); return { g, tris: m.triVerts.length / 3 };
}

const LEGS = [[0.7, 1], [0.7, -1], [-0.1, 1], [-0.1, -1], [-0.8, 1], [-0.8, -1]];
function legGeometry() {   // one leg, extruded down from the hip, swung by its matrix as the creature walks
  const m = MF.CrossSection.circle(0.09, 6).extrude(1.1).translate([0, 0, -1.1]).getMesh(), n = m.vertProperties.length / m.numProp, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = m.vertProperties[i * m.numProp]; pos[i * 3 + 1] = m.vertProperties[i * m.numProp + 2]; pos[i * 3 + 2] = -m.vertProperties[i * m.numProp + 1] }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(new Uint32Array(m.triVerts), 1)); g.computeVertexNormals(); return g;
}
export async function renderer3d(canvas, world, W, H) {
  await kernel(); const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.setClearColor(0x02040c); const scene = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, 0.5, 2000); scene.fog = new T.Fog(0x02040c, 120, 420);
  const sky = new T.HemisphereLight(0x9fd8ff, 0x101830, 1.1); scene.add(sky); const sun = new T.DirectionalLight(0xffffff, 1.4); sun.position.set(40, 120, 60); scene.add(sun);
  // soft shadows from the sun, over the whole world
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 10, far: 400 }); sun.target.position.set(W * S3 / 2, 0, H * S3 / 2); scene.add(sun.target);
  const caustic = { value: 0 };   // light through water: moving bright lines on the sea floor, stronger in the shallows
  // the terrain: a slab extruded, refined and warped by the height field (Xtrůd's extrude and warp)
  const h = heightAt(W, H), t0 = performance.now();
  let slab = MF.CrossSection.square([W * S3, H * S3]).extrude(1, 0).refineToLength(1.6);
  slab = slab.warp(v => { if (v[2] > 0.5) v[2] = h(v[0] / S3, v[1] / S3) * 1.2; else v[2] = -14 });
  const tm = slab.getMesh(), tn = tm.vertProperties.length / tm.numProp, tp = new Float32Array(tn * 3), tc = new Float32Array(tn * 3);
  for (let i = 0; i < tn; i++) { const x = tm.vertProperties[i * tm.numProp], y = tm.vertProperties[i * tm.numProp + 1], z = tm.vertProperties[i * tm.numProp + 2];
    tp.set([x, z, y], i * 3); const land = z > 0.4; tc.set(land ? [0.32 + z * 0.03, 0.29 + z * 0.02, 0.22] : [0.07, 0.13 + z * 0.01, 0.2], i * 3) }
  const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.BufferAttribute(tp, 3)); tg.setAttribute('color', new T.BufferAttribute(tc, 3)); tg.setIndex(new T.BufferAttribute(new Uint32Array(tm.triVerts), 1)); tg.computeVertexNormals();
  const tmat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T.DoubleSide });
  tmat.onBeforeCompile = sh => { sh.uniforms.caustic = caustic;
    sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'uniform float caustic; varying vec3 vW;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    vec3 causticGlow = vec3(0.0);
    if (vW.y < 0.0) { float t = caustic; float c = sin(vW.x * 1.3 + t) * sin(vW.z * 1.1 - t * 0.8) + sin((vW.x + vW.z) * 0.7 + t * 1.3) * 0.6;
      causticGlow = vec3(0.55, 0.85, 1.0) * pow(abs(c), 3.0) * 0.35 * clamp(1.0 + vW.y * 0.12, 0.2, 1.0); }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += causticGlow;') };
  const terrain = new T.Mesh(tg, tmat); terrain.receiveShadow = true; scene.add(terrain);
  // god rays: a few soft shafts of light down from the surface, drifting slowly
  const rayMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { day: { value: 1 } },
    vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float day; varying vec2 vU; void main() { float a = smoothstep(0.0, 0.5, vU.y) * (1.0 - abs(vU.x - 0.5) * 2.0) * 0.07 * day; gl_FragColor = vec4(0.6, 0.85, 1.0, a); }' });
  const rays = Array.from({ length: 7 }, (_, k) => { const m = new T.Mesh(new T.PlaneGeometry(6, 16), rayMat); m.position.set(20 + k * 19, -7, 20 + (k * 37) % 60); m.rotation.z = 0.25; scene.add(m); return m });
  const terrainMs = performance.now() - t0;
  const water = new T.Mesh(new T.PlaneGeometry(W * S3 * 1.4, H * S3 * 1.4), new T.MeshStandardMaterial({ color: 0x1d5f8a, transparent: true, opacity: 0.12, roughness: 0.2, depthWrite: false }));
  water.rotation.x = -Math.PI / 2; water.position.set(W * S3 / 2, 0, H * S3 / 2); scene.add(water);
  // plankton as points
  const PMAX = 9000, pp = new Float32Array(PMAX * 3), pc = new Float32Array(PMAX * 3), pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('color', new T.BufferAttribute(pc, 3));
  scene.add(new T.Points(pg, new T.PointsMaterial({ size: 0.35, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false })));
  // camera: orbit, zoom, pinch; follow one creature
  const o = { yaw: -0.6, pitch: 0.5, dist: 32, at: new T.Vector3(W * S3 / 2, 0, H * S3 / 2), follow: -1, film: true, cut: 0 }, pts = new Map();
  // trails behind fast swimmers (the last few places of up to 600 of the fastest) and splashes where walkers cross the shore
  const TR = 600, TL = 8, trp = new Float32Array(TR * TL * 3), trc = new Float32Array(TR * TL * 3), trg = new T.BufferGeometry(), hist = new Map();
  trg.setAttribute('position', new T.BufferAttribute(trp, 3)); trg.setAttribute('color', new T.BufferAttribute(trc, 3));
  scene.add(new T.Points(trg, new T.PointsMaterial({ size: 0.28, vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false, blending: T.AdditiveBlending })));
  const rings = Array.from({ length: 30 }, () => { const m = new T.Mesh(new T.RingGeometry(0.6, 0.8, 24), new T.MeshBasicMaterial({ color: 0xcfefff, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m });
  let ringAt = 0; const wasUnder = new Uint8Array(1 << 16);
  const splash = (x, z) => { const m = rings[ringAt++ % rings.length]; m.position.set(x, 0.05, z); m.scale.setScalar(0.5); m.material.opacity = 0.8; m.visible = true; m.born = performance.now() };
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', e => { o.down = [e.clientX, e.clientY]; pts.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId) });
  canvas.addEventListener('pointerup', e => pts.delete(e.pointerId)); canvas.addEventListener('pointercancel', e => pts.delete(e.pointerId));
  canvas.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; if (o.film && Math.hypot(e.clientX - o.down[0], e.clientY - o.down[1]) > 6) { o.film = false; o.follow = -1 } /* a drag takes the camera over */
    if (pts.size === 2) { const [a, b] = [...pts.values()], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); pts.set(e.pointerId, [e.clientX, e.clientY]); const [c, d] = [...pts.values()]; o.dist = Math.min(400, Math.max(8, o.dist * d0 / Math.max(1, Math.hypot(c[0] - d[0], c[1] - d[1])))); return }
    o.yaw -= (e.clientX - p[0]) * 0.006; o.pitch = Math.min(1.45, Math.max(0.12, o.pitch + (e.clientY - p[1]) * 0.005)); pts.set(e.pointerId, [e.clientX, e.clientY]) });
  canvas.addEventListener('wheel', e => { e.preventDefault(); o.dist = Math.min(400, Math.max(8, o.dist * Math.exp(e.deltaY * 0.001))) }, { passive: false });
  const meshes = new Map(), mat = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), one = new T.Vector3(1.6, 1.6, 1.6) /* bodies drawn bigger: fins and jaws seen */, colr = new T.Color();
  // bodies that undulate as they swim: a wave runs down each body, nothing at the nose, most at the tail; worked out on
  // the GPU in the vertex shader, its phase from where the creature is, so no two swim in step
  const wave = { value: 0 }, bodyMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }); bodyMat.fog = false;   // the fog would wash the colours out
  bodyMat.onBeforeCompile = sh => { sh.uniforms.wave = wave;
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.4;');   // a creature glows a little in its own colour, so the blue water can't wash it out
    sh.vertexShader = 'uniform float wave;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float ph = instanceMatrix[3][0] * 1.7 + instanceMatrix[3][2] * 1.3; float tail = clamp(-position.x * 0.6 + 0.4, 0.0, 1.6);
    transformed.z += sin(position.x * 2.4 - wave * 6.0 + ph) * 0.18 * tail;`) };
  const COL = [0x4dd1ff, 0xff8c52, 0xc79bff]; let built = 0, buildMs = 0;
  const meshFor = c => { let m = meshes.get(c.id); if (m) return m; const t = performance.now(), { g, tris } = bodyOf(c); buildMs += performance.now() - t; built++;
    m = new T.InstancedMesh(g, bodyMat, 256); m.tris = tris; m.frustumCulled = false; m.castShadow = true; scene.add(m); meshes.set(c.id, m); return m };
  const yOf = (i, A) => A.z[i] * 1.2;   // the physics' height, in scene units
  let legs = new T.InstancedMesh(legGeometry(), new T.MeshStandardMaterial({ color: 0xd9d4c7, roughness: 0.6 }), 1024); legs.frustumCulled = false; scene.add(legs);
  const phase = new Float32Array(1 << 16), hip = new T.Vector3(), lq = new T.Quaternion(), sw = new T.Quaternion(), X = new T.Vector3(0, 0, 1), sc = new T.Vector3();
  const R = { kind: 'WebGL 3D', snow: 0, meshes, terrainMs, get built() { return built }, get buildMs() { return buildMs }, o,
    pick(cx, cy) {   // the creature nearest a point on the screen
      const A = world.A, b = canvas.getBoundingClientRect(); let best = -1, bd = 900;
      for (let i = 0; i < A.n; i++) if (A.alive[i]) { const c = world.combos.list[A.combo[i]]; v.set(A.x[i] * S3, yOf(i, A), A.y[i] * S3).project(cam); if (v.z > 1) continue;
        const sx = (v.x + 1) / 2 * b.width + b.left, sy = (1 - v.y) / 2 * b.height + b.top, d = (sx - cx) ** 2 + (sy - cy) ** 2; if (d < bd) { bd = d; best = i } }
      return best },
    draw(w, view, time) {
      const cw = canvas.clientWidth, ch = canvas.clientHeight, dpr = globalThis.bloomDPR?.() ?? Math.min(2, devicePixelRatio); if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) { r.setPixelRatio(dpr); r.setSize(cw, ch, false); cam.aspect = cw / ch; cam.updateProjectionMatrix() }
      const A = w.A, L = w.combos.list, counts = new Map();
      for (let i = 0; i < A.n; i++) if (A.alive[i]) counts.set(A.combo[i], (counts.get(A.combo[i]) ?? 0) + 1);
      for (const [id, m] of meshes) if (!counts.has(id)) m.count = 0;
      const fill = new Map(); let nl = 0, walkers = 0; for (let i = 0; i < A.n; i++) if (A.alive[i] && L[A.combo[i]].fx.walk) walkers++;
      if (walkers * 6 > legs.instanceMatrix.count) { scene.remove(legs); const g = legs.geometry, mt = legs.material; legs.dispose(); legs = new T.InstancedMesh(g, mt, walkers * 12); legs.frustumCulled = false; scene.add(legs) }
      for (const [id, n] of counts) { let m = meshFor(L[id]); if (m.instanceMatrix.count < n) { scene.remove(m); m.dispose(); const big = new T.InstancedMesh(m.geometry, m.material, Math.max(n, m.instanceMatrix.count * 2)); big.tris = m.tris; big.frustumCulled = false; big.castShadow = true; scene.add(big); meshes.set(id, big); m = big } fill.set(id, [m, 0]) }
      for (let i = 0; i < A.n; i++) { if (!A.alive[i]) continue; const c = L[A.combo[i]], f = fill.get(A.combo[i]), m = f[0];
        v.set(A.x[i] * S3, yOf(i, A), A.y[i] * S3); q.setFromAxisAngle(up, Math.atan2(-A.vy[i], A.vx[i])); mat.compose(v, q, one); m.setMatrixAt(f[1], mat);
        if (c.fx.walk && nl + 6 <= legs.instanceMatrix.count) { const s = Math.sqrt(c.fx.size), speed = Math.hypot(A.vx[i], A.vy[i]); phase[i & 0xffff] += speed * 0.35;   // legs that swing in pairs as it walks
          for (let l = 0; l < 6; l++) { const [lx, ly] = LEGS[l]; const st = phase[i & 0xffff] + (l % 2 ? Math.PI : 0) + l; hip.set(lx * s * 1.5, -0.35 * s + Math.max(0, Math.cos(st)) * 0.18 * s * Math.min(1, speed * 2), ly * 0.35 * s).applyQuaternion(q).add(v); sw.setFromAxisAngle(X, Math.sin(st) * 0.6 * Math.min(1, speed));   // a step: swing forward with the foot lifted, back on the ground
            lq.copy(q).multiply(sw); mat.compose(hip, lq, sc.set(s, s, s)); legs.setMatrixAt(nl++, mat) } }
        { const rgb = world.tint === 'designer' ? COLONY[A.col[i]] : world.tint === 'species' ? speciesRGB(A.sp[i]) : geneRGB(c); colr.setRGB(rgb[0], rgb[1], rgb[2]).offsetHSL(0, 0.35, -0.05).multiplyScalar(0.6 + 0.4 * Math.min(1, A.e[i])) } m.setColorAt(f[1], colr); f[1]++ }
      legs.count = nl; legs.instanceMatrix.needsUpdate = true;
      for (const [m, n] of fill.values()) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true }
      const fn = Math.min(PMAX, A.fn); for (let k = 0; k < fn; k++) { const x = A.fx[k], y = A.fy[k]; pp[k * 3] = x * S3; pp[k * 3 + 1] = Math.min(-0.5, h(x, y) * 1.2 + 2 + (k % 7) * 0.5); pp[k * 3 + 2] = y * S3;
        if (A.ft[k]) pc.set([0.85, 0.3, 0.35], k * 3); else pc.set([0.55, 0.9, 0.85], k * 3) }
      pg.setDrawRange(0, fn); pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;
      // trails: each frame the fastest swimmers' places, kept a few frames, fading
      { let nfast = 0; const keep = new Map();
        for (let i = 0; i < A.n && nfast < TR; i++) if (A.alive[i] && A.z[i] < -0.3 && Math.hypot(A.vx[i], A.vy[i]) > 1.2) { const h0 = hist.get(i) ?? []; h0.unshift([A.x[i] * S3, yOf(i, A), A.y[i] * S3]); if (h0.length > TL) h0.pop(); keep.set(i, h0); nfast++ }
        hist.clear(); let k = 0; for (const [i, h0] of keep) { hist.set(i, h0); const rgb = world.tint === 'designer' ? COLONY[A.col[i]] : world.tint === 'species' ? speciesRGB(A.sp[i]) : geneRGB(L[A.combo[i]]);
          h0.forEach((p, j) => { if (j === 0) return; trp.set(p, k * 3); const f = (1 - j / TL) * 0.6; trc.set([rgb[0] * f, rgb[1] * f, rgb[2] * f], k * 3); k++ }) }
        trg.setDrawRange(0, k); trg.attributes.position.needsUpdate = true; trg.attributes.color.needsUpdate = true }
      // splashes: a walker coming out of the water, or going in
      for (let i = 0; i < A.n; i++) if (A.alive[i] && L[A.combo[i]].fx.walk) { const under = A.z[i] < 0.2 ? 1 : 0, k = i & 0xffff; if (wasUnder[k] !== under && wasUnder[k] !== 2) splash(A.x[i] * S3, A.y[i] * S3); wasUnder[k] = under }
      for (const m of rings) if (m.visible) { const age = (performance.now() - m.born) / 1000; m.scale.setScalar(0.5 + age * 3); m.material.opacity = Math.max(0, 0.8 - age); if (age > 0.8) m.visible = false }
      // the film camera: drifts round the sea and now and then picks a creature to follow, the newest species first
      if (o.film) { o.yaw += 0.0015; if (performance.now() > o.cut) { o.cut = performance.now() + 9000; const sp = world.species ?? []; let pick = -1;
          for (let s = sp.length - 1; s >= 0 && pick < 0; s--) for (let i = 0; i < A.n; i++) if (A.alive[i] && A.sp[i] === s) { pick = i; break }
          o.follow = pick; o.dist = 24 + Math.random() * 14; o.pitch = 0.35 + Math.random() * 0.3 } }
      if (o.follow >= 0 && A.alive[o.follow]) { const c = L[A.combo[o.follow]]; o.at.lerp(v.set(A.x[o.follow] * S3, yOf(o.follow, A), A.y[o.follow] * S3), 0.15) } else o.follow = -1;
      cam.position.set(o.at.x + o.dist * Math.cos(o.pitch) * Math.sin(o.yaw), o.at.y + o.dist * Math.sin(o.pitch), o.at.z + o.dist * Math.cos(o.pitch) * Math.cos(o.yaw)); cam.lookAt(o.at);
      wave.value = time / 60; caustic.value = time / 40;
      // day and night: about three minutes a day; the sun swings round, the sky dims, the shafts of light fade at night
      const day = 0.5 + 0.5 * Math.sin(time / 1800), dl = Math.max(0.05, day);
      sun.intensity = 0.15 + 1.4 * dl; sky.intensity = 0.35 + 0.8 * dl; sun.position.set(W * S3 / 2 + Math.cos(time / 1800) * 120, 40 + 100 * dl, H * S3 / 2 + 60);
      r.setClearColor(new T.Color(0x02040c).lerp(new T.Color(0x0e2a44), dl * 0.6)); scene.fog.color.copy(r.getClearColor(new T.Color())); rayMat.uniforms.day.value = dl;
      for (const [k, m] of rays.entries()) { m.position.x = 20 + k * 19 + Math.sin(time / 300 + k) * 4; m.lookAt(cam.position.x, m.position.y, cam.position.z) }
      r.render(scene, cam); return A.n;
    } };
  world.lite = true;   // the 3D camera: fewer behaviours worked out a turn, so more creatures on screen
  return R;
}
export { HIGH };
export function stop3d(world) { world.lite = false }   // back to the top-down camera: the world is unchanged
