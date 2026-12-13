// Xtrůd 2.0's geometry, the seed: the pure pieces of Xtrůd 1.0's kernel (parametricIDE/cad.js, © 2026 TaskIAP, MIT),
// copied on 12DEC2026 as plain JavaScript with nothing of Xtrůd's language, its feature tree or its line notes: the
// vector and matrix helpers, the sharp and straight edges of a mesh, the cutter a fillet takes off one straight convex
// edge, a mesh out of a solid, and binary STL. The copied lines are unchanged but for `keep` (below), STL's header, the two triangles each edge
// joins (`tris`, so an edge can be named by its faces) and a fillet giving back its cutter (build.js takes it away).
// The solids are Manifold's (Apache 2.0, © the Manifold authors), loaded as a vendored library from
// parametricIDE/vendor with its licence beside it (LICENSE-manifold.txt), as the Site app and Bloom do; three.js (MIT)
// is loaded from the same folder by the page that draws.
let MF = null; // the Manifold module, once loaded
const NODE = typeof process !== "undefined" && !!process.versions?.node;
export async function loadKernel() {
  if (!MF) {
    const Module = (await import("../../../parametricIDE/vendor/manifold.js")).default;
    // Node has no fetch for a file: hand the kernel its WebAssembly as bytes
    const wasmBinary = NODE ? (await import("node:fs")).readFileSync(new URL("../../../parametricIDE/vendor/manifold.wasm", import.meta.url)) : undefined;
    MF = await Module(wasmBinary ? { wasmBinary } : undefined); MF.setup();
  }
  return MF;
}
// Manifold's objects live in WebAssembly's memory and are freed by hand: what a build makes on the way is kept here and
// let go when the build is done (drain); what a build keeps (a part's solid) is its builder's to free.
const TRASH = [];
export const keep = x => { if (x && typeof x.delete === "function") TRASH.push(x); return x; };
export const drain = () => { for (const x of TRASH.splice(0)) x.delete(); };

// ===================================================================== little vector and matrix helpers
// Vectors are [x, y, z]. Matrices are 4×4, column-major, 16 numbers (what Manifold and three.js both take).
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mulv = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]);
const unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mat = {
  ident: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  basis: (x, y, z, o = [0, 0, 0]) => [...x, 0, ...y, 0, ...z, 0, ...o, 1],
  move: v => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, v[0], v[1], v[2], 1],
  mul(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; }
    return o;
  },
  // the inverse of a rotation plus a move: transpose the rotation, turn the move back
  rigidInverse(m) {
    const t = [m[12], m[13], m[14]], x = [m[0], m[4], m[8]], y = [m[1], m[5], m[9]], z = [m[2], m[6], m[10]];
    const cols = [[m[0], m[1], m[2]], [m[4], m[5], m[6]], [m[8], m[9], m[10]]];
    return mat.basis(x, y, z, cols.map(c => -dot(c, t)));
  },
  // a turn of `deg` degrees about `axis` through `at`
  turn(axis, deg, at = [0, 0, 0]) {
    const [x, y, z] = unit(axis), a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    const r = [c + x * x * k, y * x * k + z * s, z * x * k - y * s, 0, x * y * k - z * s, c + y * y * k, z * y * k + x * s, 0, x * z * k + y * s, y * z * k - x * s, c + z * z * k, 0, 0, 0, 0, 1];
    return mat.mul(mat.move(at), mat.mul(r, mat.move(mulv(at, -1))));
  },
  point: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]],
  dir: (m, d) => [m[0] * d[0] + m[4] * d[1] + m[8] * d[2], m[1] * d[0] + m[5] * d[1] + m[9] * d[2], m[2] * d[0] + m[6] * d[1] + m[10] * d[2]],
};
export const vec = { add, sub, mulv, dot, cross, len, unit };
export const fmt = (v, d = 2) => { const r = +(+v).toFixed(d); return Object.is(r, -0) ? "0" : String(r); };

const segs = r => Math.max(24, Math.min(96, Math.ceil(2 * Math.PI * Math.abs(r) / 1.2 / 4) * 4));
function circlePts(r, [cx, cy], n = segs(r)) { const out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return out; }
export { segs, circlePts };
const area2 = pts => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
const ccw = pts => area2(pts) < 0 ? pts.slice().reverse() : pts;
export { ccw };

// ===================================================================== edges of a solid, for fillets and chamfers
// The sharp edges of the triangle mesh, with runs along one straight line merged into one edge. Each straight edge
// knows the two faces it joins, which is all a fillet or chamfer needs.
const SHARP = Math.cos(28 * Math.PI / 180);
export function sharpEdges(pos, tri) {
  const key = (a, b) => a < b ? a * 4194304 + b : b * 4194304 + a, faces = new Map(), normals = [];
  const P = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  for (let t = 0; t < tri.length / 3; t++) {
    const [a, b, c] = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]];
    normals.push(unit(cross(sub(P(b), P(a)), sub(P(c), P(a)))));
    for (const [u, v] of [[a, b], [b, c], [c, a]]) { const k = key(u, v), f = faces.get(k); if (f) f.push(t); else faces.set(k, [t, u, v]); }
  }
  const out = [];
  for (const [, f] of faces) {
    if (f.length < 4) continue;
    const [t1, u, v, t2] = f, n1 = normals[t1], n2 = normals[t2];
    if (dot(n1, n2) > SHARP) continue;
    const third = t => { for (let k = 0; k < 3; k++) { const i = tri[t * 3 + k]; if (i !== u && i !== v) return P(i); } };
    out.push({ a: P(u), b: P(v), n1, n2, c1: third(t1), c2: third(t2), tris: [t1, t2] });
  }
  return out;
}
export function straightEdges(solid) {
  const m = solid.getMesh(), stride = m.numProp, pos = new Float64Array(m.vertProperties.length / stride * 3);
  for (let i = 0; i < pos.length / 3; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = m.vertProperties[i * stride + k];
  const groups = new Map(), r = v => Math.round(v * 1e3) / 1e3;
  for (const s of sharpEdges(pos, m.triVerts)) {
    let d = unit(sub(s.b, s.a)); const big = Math.abs(d[0]) > 1e-6 ? 0 : Math.abs(d[1]) > 1e-6 ? 1 : 2; if (d[big] < 0) d = mulv(d, -1);
    const foot = sub(s.a, mulv(d, dot(s.a, d))), nk = [s.n1, s.n2].map(n => n.map(r).join(",")).sort().join("|");
    const k = d.map(r).join(",") + "@" + foot.map(r).join(",") + "#" + nk;
    const t0 = dot(s.a, d), t1 = dot(s.b, d), g = groups.get(k) || { d, foot, s, spans: [] };
    g.spans.push([Math.min(t0, t1), Math.max(t0, t1)]); groups.set(k, g);
  }
  const edges = [];
  for (const g of groups.values()) {
    g.spans.sort((p, q) => p[0] - q[0]);
    let cur = g.spans[0].slice();
    const flush = () => {
      const a = add(g.foot, mulv(g.d, cur[0])), b = add(g.foot, mulv(g.d, cur[1])), { n1, n2, c1, c2 } = g.s;
      const t1 = unit(cross(n1, g.d)), t2 = unit(cross(n2, g.d)), s1 = dot(sub(c1, a), t1) < 0 ? -1 : 1, s2 = dot(sub(c2, a), t2) < 0 ? -1 : 1;
      const T1 = mulv(t1, s1), T2 = mulv(t2, s2), convex = dot(sub(c2, a), n1) < 0;
      edges.push({ a, b, dir: g.d, length: cur[1] - cur[0], mid: mulv(add(a, b), 0.5), n1, n2, t1: T1, t2: T2, convex, tris: g.s.tris });
    };
    for (const sp of g.spans.slice(1)) { if (sp[0] <= cur[1] + 1e-4) cur[1] = Math.max(cur[1], sp[1]); else { flush(); cur = sp.slice(); } }
    flush();
  }
  return edges;
}
// "|Y" edges parallel to Y, ">Y" the highest ones, "<X" the lowest in X, "all"; joined with "and". Also [x, y, z]
// points (the edge nearest each), or a function of an edge.
export function nearestEdge(edges, p) {
  let best = null, bd = Infinity;
  for (const e of edges) { const t = Math.max(0, Math.min(e.length, dot(sub(p, e.a), e.dir))), d = len(sub(p, add(e.a, mulv(e.dir, t)))); if (d < bd) { bd = d; best = e; } }
  return best;
}
// the sliver of material a fillet (an arc) or chamfer (a line) takes off one straight convex edge
function edgeCutter(e, size, round) {
  const phi = Math.acos(Math.max(-1, Math.min(1, dot(e.t1, e.t2)))), Y = unit(sub(e.t2, mulv(e.t1, dot(e.t2, e.t1))));
  const t2 = [Math.cos(phi), Math.sin(phi)], eps = Math.max(0.02, size * 0.02), pts = [];
  const tan = round ? size / Math.tan(phi / 2) : size, p1 = [tan, 0], p2 = [t2[0] * tan, t2[1] * tan];
  const out1 = [0, -1], out2 = [-Math.sin(phi), Math.cos(phi)]; // outward normals of the two faces, in the section
  pts.push([p1[0] + out1[0] * eps, p1[1] + out1[1] * eps], [(out1[0] + out2[0]) * eps, (out1[1] + out2[1]) * eps], [p2[0] + out2[0] * eps, p2[1] + out2[1] * eps]);
  if (round) {
    const d = size / Math.sin(phi / 2), c = [d * Math.cos(phi / 2), d * Math.sin(phi / 2)];
    const a1 = Math.atan2(p1[1] - c[1], p1[0] - c[0]), span = Math.PI - phi, n = Math.max(6, Math.ceil(segs(size) * span / (2 * Math.PI)));
    for (let i = 0; i <= n; i++) { const a = a1 - span + span * i / n; pts.push([c[0] + size * Math.cos(a), c[1] + size * Math.sin(a)]); }
  } else pts.push(p2, p1);
  const Z = cross(e.t1, Y), start = dot(Z, e.dir) > 0 ? e.a : e.b, along = e.length + 2 * eps;
  const cs = keep(new MF.CrossSection([pts], "EvenOdd"));
  return keep(keep(cs.extrude(along)).transform(mat.basis(e.t1, Y, Z, sub(start, mulv(Z, eps)))));
}

// a fillet of radius r on the straight convex edges pick(edges) chooses: the material to take off, as its own
// original (so its faces can be named), or an error that says why not (1.0's _edgeFeature, without its feature row)
export function fillet(solid, r, pick) {
  if (!(r > 0)) throw new Error("a fillet's radius must be more than 0");
  const outer = straightEdges(solid).filter(e => e.convex && e.length > r * 0.5);
  const picked = [...new Set(pick(outer).filter(Boolean))];
  if (!picked.length) throw new Error("a fillet found no straight outside edge near its points");
  return keep(MF.Manifold.union(picked.map(e => edgeCutter(e, r, true)))).asOriginal();
}

// a solid's mesh: positions and triangles, and its sharp edges as lines when asked (1.0's meshOf, without the feature runs)
export function meshOf(solid) {
  const m = solid.getMesh(), stride = m.numProp, nv = m.vertProperties.length / stride, pos = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = m.vertProperties[i * stride + k];
  const tri = new Uint32Array(m.triVerts), out = { pos, tri }; let lines = null;
  Object.defineProperty(out, "lines", { get: () => { if (!lines) { const edges = sharpEdges(pos, tri); lines = new Float32Array(edges.length * 6); edges.forEach((e, i) => lines.set([...e.a, ...e.b], i * 6)); } return lines; } });
  return out;
}

// binary STL of [{ mesh, place }]: every instance written out where it stands
export function toSTL(items) {
  let n = 0; for (const it of items) n += it.mesh.tri.length / 3;
  const buf = new ArrayBuffer(84 + n * 50), dv = new DataView(buf);
  const head = "Xtrud 2.0 STL"; for (let i = 0; i < head.length; i++) dv.setUint8(i, head.charCodeAt(i));
  dv.setUint32(80, n, true);
  let o = 84;
  for (const { mesh, place } of items) {
    const P = i => mat.point(place, [mesh.pos[i * 3], mesh.pos[i * 3 + 1], mesh.pos[i * 3 + 2]]);
    for (let t = 0; t < mesh.tri.length; t += 3) {
      const a = P(mesh.tri[t]), b = P(mesh.tri[t + 1]), c = P(mesh.tri[t + 2]), nn = unit(cross(sub(b, a), sub(c, a)));
      for (const v of [nn, a, b, c]) for (const k of v) { dv.setFloat32(o, k, true); o += 4; }
      dv.setUint16(o, 0, true); o += 2;
    }
  }
  return buf;
}
