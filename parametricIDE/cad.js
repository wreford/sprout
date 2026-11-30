// The modeling kernel: sketches with a small constraint solver, features built on Manifold solids, parts, and
// assemblies held together by mates. A model script runs once per rebuild against the words that api() hands it; every
// call remembers the line of code that made it, so the tree, the viewport and the editor can point at each other.
import Module from "./vendor/manifold.js";

let MF = null; // the Manifold module, once loaded
export async function loadKernel() {
  if (!MF) {
    // the page started compiling the kernel's WebAssembly as it loaded (index.html); use that when it is there
    const compiled = typeof window !== "undefined" && window.__kernelWasm ? await window.__kernelWasm : null;
    MF = await Module(compiled ? { instantiateWasm: (imports, ok) => { WebAssembly.instantiate(compiled, imports).then(inst => ok(inst, compiled)); return {}; } } : undefined); MF.setup();
  }
  return MF;
}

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
const AXES = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function axisOf(a) {
  if (Array.isArray(a)) return unit(a);
  const s = String(a).toLowerCase().trim(), neg = s[0] === "-", base = AXES[s.replace(/^[-+]/, "")];
  if (!base) throw new Error(`"${a}" is not a direction: use "x", "y", "z", "-x" … or [x, y, z]`);
  return neg ? mulv(base, -1) : base;
}

// ===================================================================== planes
// SolidWorks' three planes, Y up: Front is XY, Top is XZ (seen from above, sketch v runs toward -Z), Right is YZ.
const PLANES = {
  front: { name: "Front", u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] },
  top: { name: "Top", u: [1, 0, 0], v: [0, 0, -1], n: [0, 1, 0] },
  right: { name: "Right", u: [0, 0, -1], v: [0, 1, 0], n: [1, 0, 0] },
};
const PLANE_ALIAS = { xy: "front", xz: "top", yz: "right" };
export function plane(name = "Front", offset = 0) {
  if (name && name.u) return offset ? { ...name, o: add(name.o, mulv(name.n, offset)) } : name;
  const key = String(name).toLowerCase(), p = PLANES[PLANE_ALIAS[key] || key];
  if (!p) throw new Error(`no plane called "${name}": use "Front", "Top" or "Right"`);
  return { ...p, o: mulv(p.n, offset), offset, label: offset ? `${p.name} Plane ${offset > 0 ? "+" : ""}${fmt(offset)}` : `${p.name} Plane` };
}
const frameOf = pl => mat.basis(pl.u, pl.v, pl.n, pl.o);
const onPlane = (pl, [x, y], z = 0) => add(pl.o, add(add(mulv(pl.u, x), mulv(pl.v, y)), mulv(pl.n, z)));

export const fmt = (v, d = 2) => { const r = +(+v).toFixed(d); return Object.is(r, -0) ? "0" : String(r); };
const fmtVol = v => Math.round(v).toLocaleString("en-US") + " mm³";

// ===================================================================== a rebuild's bookkeeping
// Everything one run of the script makes is collected here: features in order, the Manifold objects to free, and the
// line each call came from.
let R = null;
let LINE_OFFSET = 2;
// the source line of whatever is being made: Sprout models set it as they go (setLine); JavaScript ones read the stack
let LINE = null;
export const setLine = n => { LINE = n; };
// meshes brought in from files (STL, OBJ), by file name: { positions, triangles }. The page fills this; the word
// reference reads it.
export const references = new Map();
const lineHere = () => { if (LINE !== null) return LINE; const m = /model\.js:(\d+)/.exec(new Error().stack || ""); return m ? +m[1] - LINE_OFFSET : 0; };
const keep = x => { if (x && typeof x.delete === "function") R.trash.push(x); return x; };
function note(line, text) { if (!line) return; const l = R.lineNotes.get(line) || []; l.push(text); R.lineNotes.set(line, l); }

// a feature: one row of the FeatureManager tree
function feature(part, kind, icon, opts = {}) {
  const counts = part ? part.counts : R.counts, n = (counts[kind] = (counts[kind] || 0) + 1);
  const rec = { id: R.features.length, kind, icon, name: opts.name || kind + n, line: lineHere(), part, info: "", warn: "", rolled: R.features.length >= R.rollback };
  R.features.push(rec); if (part) part.features.push(rec);
  return rec;
}
function warn(rec, text) { rec.warn = text; R.warnings.push(`${rec.name}: ${text}`); }
// what a feature that works on the body says when it comes first: the order of the lines is the order of building
const NO_BODY = "there is no body yet: put it below a feature that makes one, such as an extrude";

// ===================================================================== sketches
const segs = r => Math.max(24, Math.min(96, Math.ceil(2 * Math.PI * Math.abs(r) / 1.2 / 4) * 4));
function circlePts(r, [cx, cy], n = segs(r)) { const out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return out; }
function insidePoly(p, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

class Sketch {
  constructor(pl) {
    this.plane = plane(pl);
    this.rec = feature(null, "Sketch", "sketch");
    this.rec.sketch = this; this.rec.info = this.plane.label;
    this.contours = [];   // closed outlines from the shape helpers
    this.cuts = [];       // outlines taken away from the region (a shape minus another, in Sprout)
    this.cutting = false; // while true, the shape helpers add to cuts
    this.points = []; this.lines = []; this.arcs = []; this.cons = []; // constrained geometry
    this.dims = [];       // dimensions to draw: { a, b, text, line }
    this.solved = false; this.status = "Fully Defined";
  }
  _shape(pts, dims, label) { const line = lineHere(); (this.cutting ? this.cuts : this.contours).push(pts); for (const d of dims) this.dims.push({ ...d, line }); note(line, label); return this; }

  // round the outside corners of the outline just drawn: shrink it by the radius, then grow it back with round joins
  round(r) {
    const list = this.cutting ? this.cuts : this.contours, last = list[list.length - 1];
    if (!last || !(r > 0)) return this;
    const n = Math.max(4, Math.round(segs(r) / 4)) * 4, cs = keep(keep(keep(new MF.CrossSection([ccw(last)], "Positive")).offset(-r, "Round", 2, n)).offset(r, "Round", 2, n));
    const polys = cs.toPolygons();
    if (polys.length !== 1) { warn(this.rec, `a corner of ${fmt(r)} is too big for this shape`); return this; }
    list[list.length - 1] = polys[0].map(p => [p[0], p[1]]); note(lineHere(), `corners rounded R${fmt(r)}`);
    return this;
  }

  // ---- shape helpers: each one is fully defined by its own numbers. A size of 0 or less makes no outline at all, and
  // the feature using it would only say it "added nothing": better to say which number is wrong, here
  rect(w, h, at = [0, 0]) {
    if (!(w > 0 && h > 0)) throw new Error(`a rectangle's width and height should both be more than 0, not ${fmt(w)} × ${fmt(h)}`);
    const [x, y] = at, a = [x - w / 2, y - h / 2], b = [x + w / 2, y + h / 2];
    return this._shape([[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]],
      [{ a: [a[0], a[1]], b: [b[0], a[1]], text: fmt(w), off: [0, -1] }, { a: [b[0], a[1]], b: [b[0], b[1]], text: fmt(h), off: [1, 0] }], `rectangle ${fmt(w)} × ${fmt(h)}`);
  }
  circle(r, at = [0, 0]) {
    if (!(r > 0)) throw new Error(`a circle's radius should be more than 0, not ${fmt(r)}`);
    return this._shape(circlePts(r, at), [{ a: at, b: [at[0] + r * 0.7071, at[1] + r * 0.7071], text: "Ø" + fmt(2 * r), radial: true }], `circle Ø${fmt(2 * r)}`); }
  polygon(sides, r, at = [0, 0], turnDeg = 0) {
    if (!(sides >= 3) || sides !== Math.round(sides)) throw new Error(`a polygon has a whole number of sides, 3 or more, not ${fmt(sides)}`);
    if (!(r > 0)) throw new Error(`a polygon's radius should be more than 0, not ${fmt(r)}`);
    const pts = []; for (let i = 0; i < sides; i++) { const a = (i / sides + turnDeg / 360) * Math.PI * 2 + Math.PI / 2; pts.push([at[0] + r * Math.cos(a), at[1] + r * Math.sin(a)]); }
    return this._shape(pts, [{ a: at, b: pts[0], text: "R" + fmt(r), radial: true }], `${sides}-sided polygon R${fmt(r)}`);
  }
  slot(length, width, at = [0, 0], turnDeg = 0) {
    if (!(width > 0) || !(length >= 0)) throw new Error(`a slot's width should be more than 0 and its length 0 or more, not ${fmt(length)} × ${fmt(width)}`);
    const r = width / 2, h = length / 2, n = segs(r) / 2, pts = [];
    for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; pts.push([h + r * Math.cos(a), r * Math.sin(a)]); }
    for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + i / n * Math.PI; pts.push([-h + r * Math.cos(a), r * Math.sin(a)]); }
    const t = turnDeg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), place = ([x, y]) => [at[0] + x * c - y * s, at[1] + x * s + y * c];
    return this._shape(pts.map(place), [{ a: place([-h, 0]), b: place([h, 0]), text: fmt(length), off: [-s, c], gap: r }], `slot ${fmt(length)} × ${fmt(width)}`);
  }
  poly(points) {
    if (points.length < 3) throw new Error(`an outline needs 3 points or more to close round an area, not ${points.length}`);
    return this._shape(points.map(p => [+p[0], +p[1]]), [], `outline of ${points.length} points`); }

  // ---- constrained geometry: points, lines and arcs, then dimensions and relations that the solver satisfies
  point(x, y) { const p = { x, y, fixed: false, i: this.points.length, line: lineHere() }; this.points.push(p); return p; }
  line(p, q) { const l = { p, q, kind: "line" }; this.lines.push(l); return l; }
  arc(center, from, to) { const a = { c: center, p: from, q: to, kind: "arc" }; this.arcs.push(a); this._con([center, from, to], P => [Math.hypot(P(1)[0] - P(0)[0], P(1)[1] - P(0)[1]) - Math.hypot(P(2)[0] - P(0)[0], P(2)[1] - P(0)[1])], null, "equal radius"); return a; }
  _con(pts, f, dim, kind = "") { const line = lineHere(); this.cons.push({ pts, f, line, kind: kind || (dim ? "size" : ""), text: dim ? dim.text : kind, code: this.ruleName || "" }); if (dim) this.dims.push({ ...dim, line }); if (kind !== "equal radius") note(line, dim ? dim.text : kind); return this; }
  fix(...ps) { for (const p of ps) p.fixed = true; note(lineHere(), "fixed"); return this; }
  coincident(p, q) { return this._con([p, q], P => [P(0)[0] - P(1)[0], P(0)[1] - P(1)[1]], null, "coincident"); }
  horizontal(a, b) { const [p, q] = b ? [a, b] : [a.p, a.q]; return this._con([p, q], P => [P(0)[1] - P(1)[1]], null, "horizontal"); }
  vertical(a, b) { const [p, q] = b ? [a, b] : [a.p, a.q]; return this._con([p, q], P => [P(0)[0] - P(1)[0]], null, "vertical"); }
  distance(p, q, d) { return this._con([p, q], P => [Math.hypot(P(1)[0] - P(0)[0], P(1)[1] - P(0)[1]) - d], { pts: [p, q], text: fmt(d) }); }
  length(l, d) { return this.distance(l.p, l.q, d); }
  hdistance(p, q, d) { const s = Math.sign(q.x - p.x) || 1; return this._con([p, q], P => [(P(1)[0] - P(0)[0]) * s - d], { pts: [p, q], text: fmt(d), axis: "h" }); }
  vdistance(p, q, d) { const s = Math.sign(q.y - p.y) || 1; return this._con([p, q], P => [(P(1)[1] - P(0)[1]) * s - d], { pts: [p, q], text: fmt(d), axis: "v" }); }
  radius(arc, r) { return this._con([arc.c, arc.p], P => [Math.hypot(P(1)[0] - P(0)[0], P(1)[1] - P(0)[1]) - r], { pts: [arc.c, arc.p], text: "R" + fmt(r), radial: true }); }
  equal(l1, l2) { return this._con([l1.p, l1.q, l2.p, l2.q], P => [Math.hypot(P(1)[0] - P(0)[0], P(1)[1] - P(0)[1]) - Math.hypot(P(3)[0] - P(2)[0], P(3)[1] - P(2)[1])], null, "equal"); }
  parallel(l1, l2) { return this._con([l1.p, l1.q, l2.p, l2.q], P => { const a = sub2(P(1), P(0)), b = sub2(P(3), P(2)); return [(a[0] * b[1] - a[1] * b[0]) / ((Math.hypot(...a) * Math.hypot(...b)) || 1)]; }, null, "parallel"); }
  perpendicular(l1, l2) { return this._con([l1.p, l1.q, l2.p, l2.q], P => { const a = sub2(P(1), P(0)), b = sub2(P(3), P(2)); return [(a[0] * b[0] + a[1] * b[1]) / ((Math.hypot(...a) * Math.hypot(...b)) || 1)]; }, null, "perpendicular"); }
  // a line tangent to an arc where they meet: the line runs square to the arc's radius there
  tangent(l, arc) {
    const at = [arc.p, arc.q].find(p => p === l.p || p === l.q) || arc.p, other = at === l.p ? l.q : l.p;
    return this._con([at, other, arc.c], P => { const a = sub2(P(1), P(0)), b = sub2(P(2), P(0)); return [(a[0] * b[0] + a[1] * b[1]) / ((Math.hypot(...a) * Math.hypot(...b)) || 1)]; }, null, "tangent");
  }

  // Levenberg-Marquardt on every residual; afterwards the Jacobian's rank says how many ways the sketch can still move
  solve() {
    if (this.solved) return; this.solved = true;
    if (!this.points.length) return;
    const free = this.points.filter(p => !p.fixed), n = free.length * 2;
    free.forEach((p, k) => (p.k = k));
    const x = free.flatMap(p => [p.x, p.y]);
    const P = (xs, p) => p.fixed ? [p.x, p.y] : [xs[p.k * 2], xs[p.k * 2 + 1]];
    const res = xs => this.cons.flatMap(c => c.f(i => P(xs, c.pts[i])));
    const norm2 = r => r.reduce((s, v) => s + v * v, 0);
    const jac = xs => { const r0 = res(xs), J = r0.map(() => new Array(n).fill(0)); for (let j = 0; j < n; j++) { const h = 1e-6 * Math.max(1, Math.abs(xs[j])), y = xs.slice(); y[j] += h; const r1 = res(y); for (let i = 0; i < r0.length; i++) J[i][j] = (r1[i] - r0[i]) / h; } return [r0, J]; };
    let lambda = 1e-3, r = res(x);
    for (let it = 0; it < 200 && norm2(r) > 1e-20 && n; it++) {
      const [r0, J] = jac(x), A = [], g = new Array(n).fill(0);
      for (let a = 0; a < n; a++) { A.push(new Array(n).fill(0)); for (let i = 0; i < r0.length; i++) g[a] += J[i][a] * r0[i]; }
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { let s = 0; for (let i = 0; i < r0.length; i++) s += J[i][a] * J[i][b]; A[a][b] = s; }
      for (let a = 0; a < n; a++) A[a][a] += lambda * (A[a][a] + 1e-9);
      const step = solveLinear(A, g.map(v => -v)); if (!step) break;
      const y = x.map((v, i) => v + step[i]), r1 = res(y);
      if (norm2(r1) < norm2(r0)) { x.splice(0, n, ...y); r = r1; lambda = Math.max(1e-9, lambda / 3); } else lambda *= 4;
      if (lambda > 1e9) break;
    }
    free.forEach(p => { p.x = x[p.k * 2]; p.y = x[p.k * 2 + 1]; });
    const said = c => c.code ? `${c.code}${c.text && c.text !== c.code ? " (" + c.text + ")" : ""}` : c.text || c.kind;
    if (norm2(r) > 1e-8) {
      // over defined: the rules that are left unmet, worst first, by the names the code gives them
      const left = this.cons.map(c => ({ c, miss: Math.hypot(...c.f(i => P(x, c.pts[i]))) })).filter(m => m.miss > 1e-4 && m.c.kind !== "equal radius").sort((a, b) => b.miss - a.miss);
      for (const m of left) m.c.state = "unmet";
      this.status = "Over Defined"; this.free = 0;
      warn(this.rec, left.length ? `these can't all be met: ${[...new Set(left.map(m => said(m.c)))].slice(0, 4).join(", ")}` : "its dimensions and relations can't all be met"); return;
    }
    const J = jac(x)[1], full = rank(J, n), dof = n - full; this.free = dof;
    // a point can still move if pinning it would add to what the rules already fix
    for (const p of free) { const ex = new Array(n).fill(0), ey = new Array(n).fill(0); ex[p.k * 2] = 1; ey[p.k * 2 + 1] = 1; p.free = rank([...J, ex, ey], n) > full; }
    // a rule that adds nothing: taking its rows away leaves as much fixed as before (it says what the others already say)
    if (n) { let row = 0; for (const c of this.cons) { const k = c.f(i => P(x, c.pts[i])).length, rest = [...J.slice(0, row), ...J.slice(row + k)]; if (c.kind !== "equal radius" && rank(rest, n) === full) c.state = "spare"; row += k; } }
    this.status = dof > 0 ? `Under Defined (${dof} free)` : "Fully Defined";
  }
  // the closed loops the lines and arcs make, as point lists
  loops() {
    this.solve();
    const root = new Map(), find = p => { while (root.has(p) && root.get(p) !== p) p = root.get(p); return p; };
    for (const c of this.cons) if (c.kind === "coincident") root.set(find(c.pts[1]), find(c.pts[0]));
    const edges = [...this.lines, ...this.arcs].map(e => ({ e, a: find(e.p), b: find(e.q), used: false })), out = [];
    for (const start of edges) {
      if (start.used) continue;
      const chain = [[start, true]]; start.used = true; let at = start.b;
      while (at !== start.a) { const nx = edges.find(x => !x.used && (x.a === at || x.b === at)); if (!nx) break; nx.used = true; const fwd = nx.a === at; chain.push([nx, fwd]); at = fwd ? nx.b : nx.a; }
      if (at !== start.a) { warn(this.rec, "a profile is not closed"); continue; }
      const pts = [];
      for (const [x, fwd] of chain) { const run = edgePts(x.e); if (!fwd) run.reverse(); pts.push(...run.slice(0, -1)); }
      out.push(pts);
    }
    return out;
  }
  // every outline, nested ones become holes: a ring inside one ring is a hole, inside two is solid again
  region() {
    const all = [...this.contours, ...this.loops()].filter(c => c.length >= 3);
    if (!all.length) throw new Error(this.rec.warn === "a profile is not closed" ? "the profile is not closed: each line or arc should start where the one before it ends, and the last end where the first starts" : `${this.rec.name} has nothing closed to use`);
    const within = (c, o) => c.filter(p => insidePoly(p, o)).length >= c.length * 0.9; // overlapping outlines join, nested ones cut
    const depth = all.map((c, i) => all.filter((o, j) => j !== i && within(c, o)).length);
    const union = list => keep(new MF.CrossSection(list.map(ccw), "Positive"));
    const solid = union(all.filter((_, i) => depth[i] % 2 === 0)), holes = all.filter((_, i) => depth[i] % 2 === 1).concat(this.cuts.filter(c => c.length >= 3));
    return holes.length ? keep(solid.subtract(union(holes))) : solid;
  }
  // what the viewport draws: polylines in the sketch's plane
  wires() {
    this.solve();
    const w = [...this.contours, ...this.cuts].map(c => [...c, c[0]]);
    for (const e of [...this.lines, ...this.arcs]) w.push(edgePts(e));
    return w;
  }
}
const area2 = pts => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
const ccw = pts => area2(pts) < 0 ? pts.slice().reverse() : pts;
const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
function edgePts(e) {
  if (e.kind === "line") return [[e.p.x, e.p.y], [e.q.x, e.q.y]];
  const r = Math.hypot(e.p.x - e.c.x, e.p.y - e.c.y), a0 = Math.atan2(e.p.y - e.c.y, e.p.x - e.c.x);
  let a1 = Math.atan2(e.q.y - e.c.y, e.q.x - e.c.x); while (a1 <= a0 + 1e-9) a1 += Math.PI * 2;
  const n = Math.max(4, Math.ceil(segs(r) * (a1 - a0) / (Math.PI * 2))), out = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([e.c.x + r * Math.cos(a), e.c.y + r * Math.sin(a)]); }
  return out;
}
function solveLinear(A, b) {
  const n = b.length, M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-14) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((row, i) => row[n] / row[i]);
}
function rank(J, n) {
  const M = J.map(r => r.slice()); let rk = 0;
  for (let c = 0; c < n && rk < M.length; c++) {
    let p = rk; for (let r = rk + 1; r < M.length; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-7) continue;
    [M[rk], M[p]] = [M[p], M[rk]];
    for (let r = rk + 1; r < M.length; r++) { const f = M[r][c] / M[rk][c]; for (let k = c; k < n; k++) M[r][k] -= f * M[rk][k]; }
    rk++;
  }
  return rk;
}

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
    out.push({ a: P(u), b: P(v), n1, n2, c1: third(t1), c2: third(t2) });
  }
  return out;
}
function straightEdges(solid) {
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
      edges.push({ a, b, dir: g.d, length: cur[1] - cur[0], mid: mulv(add(a, b), 0.5), n1, n2, t1: T1, t2: T2, convex });
    };
    for (const sp of g.spans.slice(1)) { if (sp[0] <= cur[1] + 1e-4) cur[1] = Math.max(cur[1], sp[1]); else { flush(); cur = sp.slice(); } }
    flush();
  }
  return edges;
}
// "|Y" edges parallel to Y, ">Y" the highest ones, "<X" the lowest in X, "all"; joined with "and". Also [x, y, z]
// points (the edge nearest each), or a function of an edge.
function selectEdges(edges, sel, bbox) {
  if (typeof sel === "function") return edges.filter(sel);
  if (Array.isArray(sel) && sel.length && Array.isArray(sel[0])) return [...new Set(sel.map(p => nearestEdge(edges, p)).filter(Boolean))];
  if (Array.isArray(sel) && typeof sel[0] === "number") return [nearestEdge(edges, sel)].filter(Boolean);
  const tol = 1e-3 * Math.max(1, ...bbox.max.map((v, i) => v - bbox.min[i]));
  return String(sel).split(/\s*(?:and|&)\s*/i).reduce((list, term) => {
    const t = term.trim(), m = /^([|><])\s*([xyz])$/i.exec(t);
    if (/^all$/i.test(t)) return list;
    if (!m) throw new Error(`can't read the edge selector "${term}": "|Y" takes the edges along Y, ">Y" the highest ones, "<Y" the lowest, "all" every one; join them with "and"`);
    const k = "xyz".indexOf(m[2].toLowerCase());
    if (m[1] === "|") return list.filter(e => Math.abs(e.dir[k]) > 0.999);
    const lim = m[1] === ">" ? bbox.max[k] : bbox.min[k];
    return list.filter(e => Math.abs(e.a[k] - lim) < tol && Math.abs(e.b[k] - lim) < tol);
  }, edges);
}
function nearestEdge(edges, p) {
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

// ===================================================================== parts and their features
// a pattern's count: whole copies, the original among them. A count of 0 or less copies nothing; NaN is not a count.
// Past MAX_COPIES a pattern is refused before it starts: 100,000 holes would hold the page for minutes.
const MAX_COPIES = 1000;
const copies = n => { if (typeof n !== "number" || isNaN(n)) throw new Error(`a pattern's count should be a number, not ${n}`); return Math.max(1, Math.round(n)); };
class Part {
  constructor(name, opts = {}) {
    this.name = name; this.color = opts.color || null; this.features = []; this.counts = {}; this.connectors = {};
    this.solid = null; this.line = lineHere(); R.parts.push(this); note(this.line, `part "${name}"`);
  }
  // a mesh brought in from a file (an STL or OBJ) as the part's body. A closed mesh becomes a solid like any other;
  // one with gaps or folds cannot, and the part says so.
  imported(mesh, from) {
    const rec = feature(this, "Imported", "part", {}); rec.info = from;
    if (rec.rolled) return rec;
    try {
      const m = new MF.Mesh({ numProp: 3, vertProperties: Float32Array.from(mesh.positions), triVerts: Uint32Array.from(mesh.triangles) }); m.merge();
      const solid = keep(new MF.Manifold(m));
      if (solid.isEmpty() || !(solid.volume() > 0)) throw new Error("empty");
      this.solid = this.solid ? keep(this.solid.add(solid)) : solid; rec.info = `${from} · ${mesh.triangles.length / 3} triangles`;
    } catch (e) { warn(rec, "this mesh has gaps or folds, so it cannot be made a solid"); }
    return rec;
  }
  // a feature whose code went wrong: it is left out and says why in the tree, and the rest of the model is still built
  // `from` is where the feature's own rows began: a row it made before going wrong (a half-made Boss-Extrude1 beside
  // Failed1) is taken out, so the tree shows one row for the one line, and its sketch is kept under the failed row,
  // where it can still be seen and picked
  failed(text, from = R.features.length) {
    const made = R.features.splice(from), sketches = made.filter(f => f.kind === "Sketch");
    for (const f of made) if (f.kind !== "Sketch") { const i = this.features.indexOf(f); if (i >= 0) this.features.splice(i, 1); if (this.counts[f.kind]) this.counts[f.kind]--; }
    for (const s of sketches) { s.id = R.features.length; R.features.push(s); }
    const rec = feature(this, "Failed", "line"); rec.failed = true; warn(rec, text);
    if (sketches.length) { rec.sketchRec = sketches[0]; for (const s of sketches) s.usedBy = rec; }
    return rec;
  }
  // how far the body reaches from a plane, along a direction: enough for a cut or hole to go "through all"
  _reach(pl, dir) {
    if (!this.solid) return 1;
    const b = this.solid.boundingBox(); let most = 0;
    for (const x of [b.min[0], b.max[0]]) for (const y of [b.min[1], b.max[1]]) for (const z of [b.min[2], b.max[2]]) most = Math.max(most, dot(sub([x, y, z], pl.o), dir));
    return most + 1;
  }
  // a hole, a cut or a thread starts on its plane and goes in against the plane's normal; a body wholly on the normal's
  // side is missed altogether. It is the commonest slip (a hole on top, at 0, under a plate 5 thick), so it is said
  // with the plane that would meet the body's far face
  _missed(pl, what) {
    if (!this.solid || this.solid.isEmpty() || this._reach(pl, mulv(pl.n, -1)) > 1 + 1e-6) return null;
    const far = this._reach(pl, pl.n) - 1; if (!(far > 1e-6)) return null;
    const word = { Top: "top", Front: "front", Right: "side" }[pl.name], at = (pl.offset || 0) + far;
    return `${what} goes ${pl.name === "Top" ? "down" : "in"} from the ${pl.label || "plane"} and misses the body, which is all on the other side${word ? `: on its far face it would be on : ${word} + ${fmt(at)}` : ""}`;
  }
  // put a feature's tool into the part: add it, or take it away
  _apply(rec, tool, op) {
    tool = keep(tool.asOriginal()); R.owner.set(tool.originalID(), rec);
    rec.tool = tool; rec.op = op;
    const before = this.solid ? this.solid.volume() : 0;
    if (op === "add") this.solid = this.solid ? keep(this.solid.add(tool)) : tool;
    else if (!this.solid) warn(rec, "there is no body yet to cut: put it below a feature that makes one, such as an extrude");
    else this.solid = keep(this.solid.subtract(tool));
    const delta = (this.solid ? this.solid.volume() : 0) - before;
    rec.delta = delta; rec.info = (delta >= 0 ? "+" : "−") + fmtVol(Math.abs(delta));
    // a cut that leaves nothing at all is almost never meant: say so, rather than show an empty part with no word why
    if (op !== "add" && this.solid && before > 0 && this.solid.isEmpty() && !rec.warn) warn(rec, "took away the whole body: is it bigger than the part, or on the wrong plane?");
    else if (Math.abs(delta) < 1e-6 && !rec.warn) warn(rec, op === "add" ? (tool.isEmpty() ? "made nothing: its shape has no volume" : "added nothing new: it lies inside the body already") : "removed nothing: does it miss the body?");
    note(rec.line, `${rec.name} ${rec.info}`);
    return rec;
  }
  _uses(rec, sk) { if (!(sk instanceof Sketch)) throw new Error("give it a sketch: sketch(\"Top\").rect(…)"); rec.sketchRec = sk.rec; sk.rec.usedBy = rec; }

  // a sketch's region, pushed out along the sketch plane's normal. mid: both ways; reverse: the other way
  extrude(sk, depth, o = {}) {
    const rec = feature(this, "Boss-Extrude", "extrude", o); this._uses(rec, sk);
    if (rec.rolled) return rec;
    if (!(depth > 0)) { warn(rec, depth < 0 ? `a depth of ${fmt(depth)}: depths are more than 0, and reverse : true goes the other way` : "depth must be more than 0"); return rec; }
    let s = keep(sk.region().extrude(depth));
    if (o.mid) s = keep(s.translate([0, 0, -depth / 2])); else if (o.reverse) s = keep(s.translate([0, 0, -depth]));
    return this._apply(rec, keep(s.transform(frameOf(sk.plane))), "add");
  }
  // takes a sketch's region away. depth "through" cuts through everything, both ways; otherwise it cuts against the normal
  cut(sk, depth = "through", o = {}) {
    const rec = feature(this, "Cut-Extrude", "cut", o); this._uses(rec, sk);
    if (rec.rolled) return rec;
    const through = depth === "through" || depth === Infinity, pl = sk.plane;
    if (!through && !(depth > 0)) { warn(rec, depth < 0 ? `a depth of ${fmt(depth)}: depths are more than 0, and reverse : true goes the other way` : "depth must be more than 0, or \"through\""); return rec; }
    const missed = !through && !o.mid && !o.reverse && this._missed(pl, "the cut"); if (missed) { warn(rec, missed); return rec; }
    const below = through ? this._reach(pl, mulv(pl.n, -1)) : 0, d = through ? below + this._reach(pl, pl.n) : depth;
    let s = keep(sk.region().extrude(d));
    s = keep(s.translate([0, 0, through ? -below : o.mid ? -d / 2 : o.reverse ? 0 : -d]));
    rec.info = through ? "through all" : fmt(depth);
    return this._apply(rec, keep(s.transform(frameOf(sk.plane))), "sub");
  }
  // turns a sketch about the sketch's vertical axis (axis "v") or horizontal one ("u")
  revolve(sk, angle = 360, o = {}) {
    const rec = feature(this, o.cut ? "Cut-Revolve" : "Revolve", o.cut ? "cutrev" : "revolve", o); this._uses(rec, sk);
    if (rec.rolled) return rec;
    const pl = sk.plane, aboutU = o.axis === "u" || o.axis === "x";
    if (!(angle !== 0 && isFinite(angle))) { warn(rec, "an angle of 0 turns the shape through nothing: 360 is all the way round"); return rec; }
    let cs = sk.region(); if (aboutU) cs = keep(cs.rotate(90));
    // a shape that reaches across the axis it turns about sweeps through itself: only the side to the right of the axis
    // (up from it, for axis "u") is turned, so say so rather than hand back half of what was drawn without a word
    { const b = cs.bounds();
      if (b.max[0] <= 1e-6) { warn(rec, `the shape is all on the side of the axis that isn't turned: move it across the axis${aboutU ? "" : " (to the right of it, at : [x, …] with x more than 0)"}`); return rec; }
      if (b.min[0] < -1e-6) warn(rec, `the shape crosses the axis it turns about: only the part of it on one side is turned (move it clear with at)`); }
    const s = keep(cs.revolve(96, Math.min(360, Math.abs(angle))));
    const m = aboutU ? mat.basis(mulv(pl.v, -1), mulv(pl.n, -1), pl.u, pl.o) : mat.basis(pl.u, mulv(pl.n, -1), pl.v, pl.o);
    return this._apply(rec, keep(s.transform(m)), o.cut ? "sub" : "add");
  }
  // a smooth skin through cross-sections, one sketch each, in order: each neighbouring pair is joined by the convex
  // hull around both, so every section should be convex. Good for saddles, grips, hulls and handles.
  loft(sections, o = {}) {
    if (!Array.isArray(sections) || sections.length < 2) throw new Error(`a loft runs between two sections or more, each a shape on a plane: loft [[section [circle 20, top], section [rect [30, 30], top + 50]]], not ${Array.isArray(sections) ? sections.length : "no list"}`);
    const rec = feature(this, "Loft", "loft", o);
    sections.forEach((sk, i) => { if (!(sk instanceof Sketch)) throw new Error("loft: every section must be a sketch"); if (i === 0) rec.sketchRec = sk.rec; sk.rec.usedBy = rec; });
    if (rec.rolled) return rec;
    const rings = sections.map(sk => [...sk.contours, ...sk.loops()].flat().map(p => onPlane(sk.plane, p)));
    const pieces = [];
    for (let i = 0; i + 1 < rings.length; i++) pieces.push(keep(MF.Manifold.hull([...rings[i], ...rings[i + 1]])));
    const r = this._apply(rec, keep(MF.Manifold.union(pieces)), o.cut ? "sub" : "add");
    rec.info = `${sections.length} sections ${rec.info}`;
    return r;
  }
  _edgeFeature(kind, icon, sel, size, round, o) {
    const rec = feature(this, kind, icon, o);
    if (rec.rolled) return rec;
    if (!this.solid) { warn(rec, NO_BODY); return rec; }
    const what = round ? "radius" : "size";
    if (!(size > 0)) { warn(rec, `a ${kind.toLowerCase()}'s ${what} must be more than 0`); return rec; }
    // a selector that can't be read is said on this feature's own row (not as a second, failed one)
    const outer = straightEdges(this.solid).filter(e => e.convex), bbox = this.solid.boundingBox(), said = JSON.stringify(typeof sel === "function" ? "that test" : sel);
    let picked; try { picked = selectEdges(outer.filter(e => e.length > size * 0.5), sel, bbox); } catch (err) { warn(rec, err.message); return rec; }
    rec.edges = picked.map(e => [e.a, e.b]);
    if (!picked.length) {
      // edges the selector does find, but too short for this size, are named, so the fix (a smaller size) is plain
      const short = selectEdges(outer, sel, bbox);
      warn(rec, short.length ? `the ${short.length} edge${short.length > 1 ? "s" : ""} matching ${said} ${short.length > 1 ? "are" : "is"} ${fmt(Math.max(...short.map(e => e.length)))} long at most: a ${what} of ${fmt(size)} is too big for them` : `no edges matched ${said}: "|Y" takes the upright edges, ">Y" the top ones, "<Y" the bottom ones, "all" every one`);
      return rec;
    }
    // a size as big as a face it meets would take the face away whole: refused, with the most it can be
    const room = e => Math.min(...[e.t1, e.t2].map(t => { let most = 0; for (const x of [bbox.min[0], bbox.max[0]]) for (const y of [bbox.min[1], bbox.max[1]]) for (const z of [bbox.min[2], bbox.max[2]]) most = Math.max(most, dot(sub([x, y, z], e.a), t)); return most; }));
    const tight = Math.min(...picked.map(room));
    if (size >= tight - 1e-6) { warn(rec, `a ${what} of ${fmt(size)} is as big as the faces it meets (${fmt(tight)} across): make it less than ${fmt(tight)}`); return rec; }
    const tool = keep(MF.Manifold.union(picked.map(e => edgeCutter(e, size, round))));
    this._apply(rec, tool, "sub");
    rec.info = `${picked.length} edge${picked.length > 1 ? "s" : ""} · ${round ? "R" : ""}${fmt(size)}`; R.lineNotes.set(rec.line, [`${rec.name} ${rec.info}`]);
    return rec;
  }
  fillet(edges, r, o = {}) { return this._edgeFeature("Fillet", "fillet", edges, r, true, o); }
  chamfer(edges, d, o = {}) { return this._edgeFeature("Chamfer", "chamfer", edges, d, false, o); }
  // drilled holes, square to a plane, at [u, v] points on it. depth "through", or a number; cbore: [diameter, depth]
  hole(pl, points, dia, o = {}) {
    const rec = feature(this, "Hole", "hole", o);
    if (rec.rolled) return rec;
    const p = plane(pl), list = typeof points[0] === "number" ? [points] : points;
    if (!(dia > 0)) { warn(rec, `a hole's diameter should be more than 0, not ${fmt(dia)}`); return rec; }
    if (o.depth !== undefined && o.depth !== "through" && !(o.depth > 0)) { warn(rec, `a hole's depth should be more than 0, or "through", not ${fmt(o.depth)}`); return rec; }
    if (o.cbore && !(o.cbore[0] > dia && o.cbore[1] > 0)) { warn(rec, `a counterbore is [diameter, depth], wider than the hole (Ø${fmt(dia)}) and more than 0 deep, not [${o.cbore.map(x => fmt(x)).join(", ")}]`); return rec; }
    const missed = this._missed(p, "the hole"); if (missed) { warn(rec, missed); rec.info = `${list.length} × Ø${fmt(dia)}`; return rec; }
    const depth = o.depth && o.depth !== "through" ? o.depth : this._reach(p, mulv(p.n, -1));
    const one = (d, h) => keep(MF.Manifold.cylinder(h + 0.05, d / 2, d / 2, segs(d / 2)));
    const tools = list.map(([u, v]) => {
      let t = keep(one(dia, depth).translate([0, 0, -depth]));
      if (o.cbore) t = keep(t.add(keep(one(o.cbore[0], o.cbore[1]).translate([0, 0, -o.cbore[1]]))));
      return keep(t.transform(mat.mul(frameOf(p), mat.move([u, v, 0]))));
    });
    const done = this._apply(rec, keep(MF.Manifold.union(tools)), "sub");
    rec.info = `${list.length} × Ø${fmt(dia)}${o.cbore ? " cbore" : ""}`; R.lineNotes.set(rec.line, [`${rec.name} ${rec.info}`]);
    return done;
  }
  _copyFeature(kind, icon, src, places, o) {
    const rec = feature(this, kind, icon, o), list = Array.isArray(src) ? src : [src];
    if (rec.rolled) return rec;
    const bad = list.find(s => !s || !s.tool);
    if (bad) { warn(rec, bad && bad.name ? `${bad.code || bad.name} made nothing to copy${bad.rolled ? " (it is rolled back)" : bad.warn ? ` (${bad.warn.split(":")[0]})` : ""}` : "pattern a feature that made geometry (keep what extrude, cut, hole … return)"); return rec; }
    if (!places.length) { warn(rec, "makes no copies: a count of 2 or more makes copies"); return rec; }
    const copies = [];
    for (const s of list) for (const m of places) copies.push(keep(s.tool.transform(m)));
    rec.source = list.map(s => s.name).join(", ");
    const op = list.every(s => s.op === "sub") ? "sub" : "add";
    const r = this._apply(rec, keep(MF.Manifold.union(copies)), op);
    rec.info = `${places.length + 1} × ${rec.source}`; R.lineNotes.set(rec.line, [`${rec.name} ${rec.info}`]);
    return r;
  }
  // copies of a feature in a row (and with dir2, a grid)
  linearPattern(src, dir, count, spacing, o = {}) {
    count = copies(count); const d1 = axisOf(dir), d2 = o.dir2 ? axisOf(o.dir2) : null, n2 = d2 ? copies(o.count2 || 1) : 1, places = [];
    if (count * n2 > MAX_COPIES) throw new Error(`${count * n2} copies is more than a pattern makes (${MAX_COPIES}): a few hundred holes or bosses already take a while to build`);
    for (let i = 0; i < count; i++) for (let j = 0; j < n2; j++) if (i || j) places.push(mat.move(add(mulv(d1, i * spacing), d2 ? mulv(d2, j * (o.spacing2 || 0)) : [0, 0, 0])));
    return this._copyFeature("LPattern", "lpattern", src, places, o);
  }
  // copies of a feature turned about an axis through `center`; a full turn spaces them evenly
  circularPattern(src, axis, count, o = {}) {
    count = copies(count); if (count > MAX_COPIES) throw new Error(`${count} copies is more than a pattern makes (${MAX_COPIES}): a few hundred holes or bosses already take a while to build`);
    const total = o.angle || 360, step = total >= 360 ? total / count : total / Math.max(1, count - 1), places = [];
    for (let i = 1; i < count; i++) places.push(mat.turn(axisOf(axis), step * i, o.center || [0, 0, 0]));
    return this._copyFeature("CirPattern", "cpattern", src, places, o);
  }
  // a mirror image across a plane, of some features, or of the whole body ("body")
  mirror(src, pl = "Right", o = {}) {
    const p = plane(pl), n = p.n, k = 2 * dot(p.o, n);
    const m = [1 - 2 * n[0] * n[0], -2 * n[1] * n[0], -2 * n[2] * n[0], 0, -2 * n[0] * n[1], 1 - 2 * n[1] * n[1], -2 * n[2] * n[1], 0, -2 * n[0] * n[2], -2 * n[1] * n[2], 1 - 2 * n[2] * n[2], 0, k * n[0], k * n[1], k * n[2], 1];
    if (src === "body") {
      const rec = feature(this, "Mirror", "mirror", o); if (rec.rolled) return rec;
      if (!this.solid) { warn(rec, NO_BODY); return rec; }
      rec.source = "body"; const r = this._apply(rec, keep(this.solid.transform(m)), "add"); rec.info = "body across " + p.label; return r;
    }
    const r = this._copyFeature("Mirror", "mirror", src, [m], o); if (!r.warn) { r.info = `${r.source} across ${p.label}`; R.lineNotes.set(r.line, [`${r.name} ${r.info}`]); }
    return r;
  }
  // the body so far, as a whole: moved, turned about an axis, copied along, or kept only where a shape's solid covers it
  _body(kind, icon, info, make) {
    const rec = feature(this, kind, icon); if (rec.rolled) return rec;
    if (!this.solid) { warn(rec, NO_BODY); return rec; }
    this.solid = keep(make(this.solid)); rec.info = info; note(rec.line, `${rec.name} ${info}`); return rec;
  }
  moveBody(by) { return this._body("Move", "lpattern", `by ${by.map(v => fmt(v)).join(", ")}`, s => s.translate(by)); }
  turnBody(axis, deg, about = [0, 0, 0]) { return this._body("Turn", "cpattern", `${fmt(deg)}°`, s => s.transform(mat.turn(axisOf(axis), deg, about))); }
  copyBody(by, count = 1) {
    const n = Math.max(1, Math.min(200, Math.round(count)));
    const rec = this._body("Copy", "lpattern", `${n} cop${n === 1 ? "y" : "ies"}, each ${by.map(v => fmt(v)).join(", ")} on`, s => { let all = s; for (let k = 1; k <= n; k++) all = keep(all.add(keep(s.translate(by.map(v => v * k))))); return all; });
    // the count was cut down or rounded: said, so the number in the code and the copies in the view never disagree quietly
    if (!rec.warn && n !== count) warn(rec, count > 200 ? `makes 200 copies at most, not ${fmt(count)}` : `makes whole copies: ${n}, not ${fmt(count)}`);
    return rec;
  }
  intersect(sk, depth = "through", o = {}) {
    const rec = feature(this, "Intersect", "cut", o); this._uses(rec, sk);
    if (rec.rolled) return rec;
    if (!this.solid) { warn(rec, NO_BODY); return rec; }
    const through = depth === "through" || depth === Infinity, pl = sk.plane, below = through ? this._reach(pl, mulv(pl.n, -1)) : 0, d = through ? below + this._reach(pl, pl.n) : depth;
    let s = keep(sk.region().extrude(d)); s = keep(s.translate([0, 0, through ? -below : o.mid ? -d / 2 : o.reverse ? -d : 0]));
    const before = this.solid.volume(); this.solid = keep(this.solid.intersect(keep(s.transform(frameOf(pl)))));
    rec.info = `kept ${fmtVol(this.solid.volume())} of ${fmtVol(before)}`; note(rec.line, `${rec.name} ${rec.info}`);
    if (this.solid.isEmpty()) warn(rec, "nothing of the body lies inside that shape");
    return rec;
  }
  // ---- Shell: the body hollowed to a wall thickness, open on the faces named (top, bottom, front, back, left, right).
  // The inside is the body shrunk by the thickness: the body moved the thickness each of 26 ways (the faces, edges and
  // corners of a cube) and only what all of them cover kept. Exact on flat walls square to the axes; a curved or slanted
  // wall comes out within about 8% of the thickness, and says so.
  shell(t, open = ["top"], o = {}) {
    const rec = feature(this, "Shell", "shell", o); if (rec.rolled) return rec;
    if (!this.solid) { warn(rec, "there is no body yet to hollow"); return rec; }
    if (!(t > 0)) { warn(rec, "the wall thickness must be more than 0"); return rec; }
    const OPEN = { top: [0, 1, 0], bottom: [0, -1, 0], front: [0, 0, 1], back: [0, 0, -1], right: [1, 0, 0], left: [-1, 0, 0] };
    const odd = (open || []).find(f => !OPEN[String(f).toLowerCase()]);
    if (odd !== undefined) { warn(rec, `shell opens top, bottom, front, back, left or right, not ${odd}: open : ["top"]`); return rec; }
    const outs = (open || []).map(f => OPEN[String(f).toLowerCase()]);
    const dirs = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) dirs.push(unit([x, y, z]));
    // an open face puts no limit that way: the inside runs out through it
    const keepDirs = dirs.filter(d => !outs.some(n => dot(d, n) > 0.1));
    let inner = this.solid; for (const d of keepDirs) inner = keep(inner.intersect(keep(this.solid.translate(mulv(d, -t)))));
    if (inner.isEmpty()) { warn(rec, `a wall of ${fmt(t)} leaves nothing inside: the body is thinner than twice that`); return rec; }
    let tool = inner; for (const n of outs) tool = keep(tool.add(keep(inner.translate(mulv(n, t * 2 + 1)))));
    this._apply(rec, tool, "sub");
    const curved = straightEdges(this.solid).length < 12;
    rec.info = `${fmt(t)} wall${outs.length ? `, open ${open.join(", ")}` : ", closed"}`; if (curved) rec.info += " (curved walls within 8%)";
    R.lineNotes.set(rec.line, [`${rec.name} ${rec.info}`]); return rec;
  }
  // ---- Sweep: a profile carried along a path of points, square to it all the way; each straight run is the skin
  // round the profile at its two ends, and each bend is filled. A convex profile (circle, rectangle, slot) sweeps
  // exactly; a hollow one is swept full (sweep a cut of the inside after, for a pipe).
  sweep(sk, path, o = {}) {
    // a point written twice in a row is a run of no length, with no direction to sweep along: it is passed over
    if (Array.isArray(path)) path = path.filter((p, i) => i === 0 || len(sub(p, path[i - 1])) > 1e-9);
    if (!Array.isArray(path) || path.length < 2) throw new Error("sweep needs a path of two or more different points [x, y, z]: sweep [circle 5, [[0, 0, 0], [0, 100, 0]]]");
    const rec = feature(this, o.cut ? "Cut-Sweep" : "Sweep", "sweep", o); this._uses(rec, sk); if (rec.rolled) return rec;
    const prof = [...sk.contours, ...sk.loops()].flat(); if (prof.length < 3) { warn(rec, "the profile has no area"); return rec; }
    let x = null; const rings = [];
    for (let i = 0; i + 1 < path.length; i++) {
      const a = path[i], b = path[i + 1], z = unit(sub(b, a));
      if (!x) x = Math.abs(z[1]) < 0.9 ? unit(cross([0, 1, 0], z)) : unit(cross(z, [0, 0, 1]));
      else { x = sub(x, mulv(z, dot(x, z))); x = len(x) > 1e-6 ? unit(x) : (Math.abs(z[1]) < 0.9 ? unit(cross([0, 1, 0], z)) : unit(cross(z, [0, 0, 1]))); }
      const y = cross(z, x), at = c => prof.map(([u, v]) => add(c, add(mulv(x, u), mulv(y, v))));
      rings.push([at(a), at(b)]);
    }
    const pieces = rings.map(([r0, r1]) => keep(MF.Manifold.hull([...r0, ...r1])));
    for (let i = 0; i + 1 < rings.length; i++) pieces.push(keep(MF.Manifold.hull([...rings[i][1], ...rings[i + 1][0]])));   // the bend
    const r = this._apply(rec, keep(MF.Manifold.union(pieces)), o.cut ? "sub" : "add");
    let run = 0; for (let i = 0; i + 1 < path.length; i++) run += len(sub(path[i + 1], path[i]));
    rec.info = `${path.length - 1} run${path.length > 2 ? "s" : ""}, ${fmt(run)} long ${rec.info}`; R.lineNotes.set(rec.line, [`${rec.name} ${rec.info}`]);
    return r;
  }
  // ---- Rib: a web of a thickness under a line drawn on a plane, reaching down from the line to the body and stopping
  // where the body's outline does (a gusset in the corner of a bracket, a stiffener under a shelf)
  rib(pl, a, b, t, o = {}) {
    const rec = feature(this, "Rib", "rib", o); if (rec.rolled) return rec;
    if (!this.solid) { warn(rec, "there is no body yet for a rib to stand on"); return rec; }
    if (!(t > 0)) { warn(rec, "the rib's thickness must be more than 0"); return rec; }
    const p = plane(pl), bb = this.solid.boundingBox(); let low = Infinity;
    for (const X of [bb.min[0], bb.max[0]]) for (const Y of [bb.min[1], bb.max[1]]) for (const Z of [bb.min[2], bb.max[2]]) low = Math.min(low, dot(sub([X, Y, Z], p.o), p.v));
    const poly = [a, b, [b[0], low - 1], [a[0], low - 1]], cs = keep(new MF.CrossSection([poly], "EvenOdd"));
    let web = keep(keep(cs.extrude(t)).translate([0, 0, -t / 2])); web = keep(web.transform(frameOf(p)));
    web = keep(web.intersect(keep(this.solid.hull())));
    const r = this._apply(rec, web, "add"); rec.info = `${fmt(t)} thick ${rec.info}`; R.lineNotes.set(rec.line, [`${rec.name} ${rec.info}`]); return r;
  }
  // ---- Draft: the side walls leaned in by an angle, measured from the pull direction (up, unless given), so the part
  // draws out of a mould; the neutral plane (where nothing moves) is the bottom. Exact for walls square to X and Z.
  draft(angle, o = {}) {
    const rec = feature(this, "Draft", "draft", o); if (rec.rolled) return rec;
    if (!this.solid) { warn(rec, NO_BODY); return rec; }
    if (!(angle > 0 && angle < 45)) { warn(rec, "a draft angle is between 0 and 45 degrees"); return rec; }
    const bb = this.solid.boundingBox(), cx = (bb.min[0] + bb.max[0]) / 2, cz = (bb.min[2] + bb.max[2]) / 2, y0 = o.neutral !== undefined ? o.neutral : bb.min[1], k = Math.tan(angle * Math.PI / 180);
    const before = this.solid.volume();
    const pull = (v, c, d) => { const off = v - c, m = Math.min(Math.abs(off), d); return v - Math.sign(off) * m; };
    this.solid = keep(this.solid.warp(v => { const d = Math.max(0, v[1] - y0) * k; v[0] = pull(v[0], cx, d); v[2] = pull(v[2], cz, d); }));
    const delta = this.solid.volume() - before; rec.delta = delta; rec.info = `${fmt(angle)}° · −${fmtVol(Math.abs(delta))}`; note(rec.line, `${rec.name} ${rec.info}`); return rec;
  }
  // ---- Thread: a real thread cut on a round boss (external) or in a hole (internal): a 60° V, the pitch apart, down
  // from a plane at a point on it. Modelled, not cosmetic: it can be printed.
  thread(pl, at, dia, pitch, length, o = {}) {
    const rec = feature(this, o.internal ? "Thread (internal)" : "Thread", "thread", o); if (rec.rolled) return rec;
    if (!this.solid) { warn(rec, "there is no body yet to thread"); return rec; }
    if (!(dia > 0 && pitch > 0 && length > 0)) { warn(rec, "a thread needs a diameter, a pitch and a length, all more than 0"); return rec; }
    if (pitch * 2 > length) { warn(rec, `a pitch of ${fmt(pitch)} over a length of ${fmt(length)} makes less than two turns: is the pitch the third number and the length the fourth?`); return rec; }
    { const missed = this._missed(plane(pl), "the thread"); if (missed) { warn(rec, missed); return rec; } }
    const depth = 0.6134 * pitch, r = dia / 2, n = Math.max(48, segs(r)), rings = Math.ceil(length / pitch * 12);
    // a cylinder with many rings, its surface moved in and out along a helix: the thread's root at r - depth
    const core = keep(keep(keep(MF.CrossSection.circle(o.internal ? r : r, n)).extrude(length, rings)).warp(v => {
      const rr = Math.hypot(v[0], v[1]); if (rr < 1e-6) return;
      const turn = (Math.atan2(v[1], v[0]) / (2 * Math.PI) + 1) % 1, f = ((v[2] / pitch - turn) % 1 + 1) % 1, tri = 1 - Math.abs(2 * f - 1);   // 0 at a crest, 1 at a root
      const want = o.internal ? r - depth + depth * (1 - tri) : r - depth * tri; v[0] *= want / rr; v[1] *= want / rr;
    }));
    const place = m => keep(keep(m.translate([0, 0, -length])).transform(mat.mul(frameOf(plane(pl)), mat.move([at[0], at[1], 0]))));
    let tool;
    if (o.internal) tool = place(core);   // the thread's hole: cut it where a smaller drilled hole was
    else { const sleeve = keep(keep(keep(MF.CrossSection.circle(r + 1, n)).extrude(length, 1))); tool = place(keep(sleeve.subtract(core))); }
    const out = this._apply(rec, tool, "sub");
    rec.info = `M${fmt(dia)} × ${fmt(pitch)}, ${fmt(length)} long${o.internal ? ", internal" : ""}`; R.lineNotes.set(rec.line, [`${rec.name} ${rec.info}`]);
    return out;
  }
  // a named frame on the part for mates to use: a point and the axis through it
  connector(name, at, axis = "z", o = {}) {
    const z = axisOf(axis); let x = o.x ? unit(o.x) : Math.abs(z[1]) < 0.9 ? unit(cross([0, 1, 0], z)) : unit(cross(z, [0, 0, 1]));
    const y = cross(z, x); this.connectors[name] = { name, at, z, frame: mat.basis(x, y, z, at), line: lineHere(), spec: o.spec || null };
    note(lineHere(), `connector "${name}"`); return this;
  }
  get volume() { return this.frozen ? this.frozen.volume : this.solid ? this.solid.volume() : 0; }
}

// ===================================================================== assemblies and mates
class Component {
  constructor(asm, part, o) { this.part = part; this.place = o.at || [0, 0, 0]; this.name = o.name || `${part.name}<${asm.comps.filter(c => c.part === part).length + 1}>`; this.line = lineHere(); }
  // one of the part's connectors, for a mate
  at(n) {
    const c = this.part.connectors[n];
    if (!c) throw new Error(`${this.part.name} has no connector "${n}"${Object.keys(this.part.connectors).length ? ": it has " + Object.keys(this.part.connectors).join(", ") : ""}`);
    return { comp: this, c };
  }
}
class Assembly {
  constructor(name) { this.name = name; this.comps = []; this.mates = []; this.counts = {}; this.line = lineHere(); if (R.assembly) throw new Error("one assembly per model"); R.assembly = this; note(this.line, `assembly "${name}"`); }
  add(part, o = {}) { if (!(part instanceof Part)) throw new Error("add a part to the assembly"); const c = new Component(this, part, o); this.comps.push(c); note(c.line, c.name); return c; }
  _mate(kind, a, b, dofs, extra = {}) {
    const n = (this.counts[kind] = (this.counts[kind] || 0) + 1), m = { kind, name: kind + n, a, b, dofs, line: lineHere(), ...extra };
    this.mates.push(m); note(m.line, m.name + (dofs.length ? " · " + dofs.map(d => fmt(d.value, 1) + d.unit).join(", ") : "")); return m;
  }
  fixed(comp) { return this._mate("Fixed", comp, null, []); }
  coincident(a, b, o = {}) { return this._mate("Coincident", a, b, [], { offset: o.offset || 0, flip: !!o.flip }); }
  concentric(a, b, o = {}) { return this._mate("Concentric", a, b, [{ key: "angle", value: o.angle || 0, min: -180, max: 180, unit: "°" }, { key: "offset", value: o.offset || 0, min: o.min ?? -Math.abs(o.offset || 0) - 100, max: o.max ?? Math.abs(o.offset || 0) + 100, unit: " mm" }], { flip: !!o.flip }); }
  hinge(a, b, o = {}) { return this._mate("Hinge", a, b, [{ key: "angle", value: o.angle || 0, min: o.min ?? -180, max: o.max ?? 180, unit: "°" }], { flip: !!o.flip }); }
  slider(a, b, o = {}) { return this._mate("Slider", a, b, [{ key: "at", value: o.at || 0, min: o.min ?? -100, max: o.max ?? 100, unit: " mm" }], { flip: !!o.flip }); }
}
// a mate's motion between its two connector frames, for the values it is given
function jointOf(m, v) {
  const flip = m.flip ? mat.turn([1, 0, 0], 180) : mat.ident();
  if (m.kind === "Hinge") return mat.mul(mat.turn([0, 0, 1], v.angle), flip);
  if (m.kind === "Slider") return mat.mul(mat.move([0, 0, v.at]), flip);
  if (m.kind === "Concentric") return mat.mul(mat.mul(mat.move([0, 0, v.offset]), mat.turn([0, 0, 1], v.angle)), flip);
  return mat.mul(mat.move([0, 0, m.offset || 0]), flip);
}
// places every component: grounded ones first, then across mates, one link at a time. `values` overrides joint values.
export function solveAssembly(asm, values = {}) {
  const place = new Map(), how = new Map(), clash = [];
  // fixed: where it is drawn, or where it was set, turned about the vertical
  const setOut = c => { if (!c.turn) return mat.move(c.place); const r = c.turn * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r); return mat.basis([cs, 0, -sn], [0, 1, 0], [sn, 0, cs], c.place); };
  for (const m of asm.mates) if (m.kind === "Fixed") { place.set(m.a, setOut(m.a)); how.set(m.a, "fixed"); }
  if (!place.size && asm.comps[0]) { place.set(asm.comps[0], mat.move(asm.comps[0].place)); how.set(asm.comps[0], "fixed"); }
  const valuesOf = m => Object.fromEntries(m.dofs.map(d => { const o = values[m.name] && values[m.name][d.key]; return [d.key, Math.max(d.min, Math.min(d.max, o ?? d.value))]; }));
  for (let pass = 0, moved = true; moved && pass < 50; pass++) {
    moved = false;
    for (const m of asm.mates) {
      if (m.kind === "Fixed") continue;
      const A = m.a.comp, B = m.b.comp, J = jointOf(m, valuesOf(m));
      if (place.has(A) && !place.has(B)) { place.set(B, mat.mul(mat.mul(mat.mul(place.get(A), m.a.c.frame), J), mat.rigidInverse(m.b.c.frame))); how.set(B, "mated"); moved = true; }
      else if (place.has(B) && !place.has(A)) { place.set(A, mat.mul(mat.mul(mat.mul(place.get(B), m.b.c.frame), mat.rigidInverse(J)), mat.rigidInverse(m.a.c.frame))); how.set(A, "mated"); moved = true; }
    }
  }
  for (const m of asm.mates) if (m.kind !== "Fixed" && place.has(m.a.comp) && place.has(m.b.comp)) {
    const want = mat.mul(mat.mul(mat.mul(place.get(m.a.comp), m.a.c.frame), jointOf(m, valuesOf(m))), mat.rigidInverse(m.b.c.frame)), got = place.get(m.b.comp);
    if (want.some((v, i) => Math.abs(v - got[i]) > 1e-4)) clash.push(m.name);
  }
  for (const c of asm.comps) if (!place.has(c)) { place.set(c, mat.move(c.place)); how.set(c, "floating"); }
  return { place, how, values: Object.fromEntries(asm.mates.map(m => [m.name, valuesOf(m)])), clash };
}

// ===================================================================== running a model script
const API_NAMES = ["part", "sketch", "plane", "assembly", "deg", "rad"];
const DECLARED = /^(?:const|let|var)\s+(.+)$/;
// the names a script declares at its top level, for the values shown at the ends of lines
function topNames(code) {
  const out = []; let depth = 0;
  code.split("\n").forEach((raw, i) => {
    const l = raw.replace(/\/\/.*$/, "");
    if (depth === 0) { const m = DECLARED.exec(l.trim()); if (m) for (const k of m[1].matchAll(/(?:^|,)\s*([A-Za-z_$][\w$]*)\s*=(?![=>])/g)) out.push({ name: k[1], line: i + 1 }); }
    for (const ch of l.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g, "")) { if ("([{".includes(ch)) depth++; else if (")]}".includes(ch)) depth = Math.max(0, depth - 1); }
  });
  return out;
}
const compile = body => new Function(...API_NAMES, body + "\n//# sourceURL=model.js");
// once: the offset is the engine's, and does not change between builds (it compiled a throwaway function every build)
function calibrate() { if (calibrate.done) return; calibrate.done = true; try { const s = compile("return new Error().stack")(); const m = /model\.js:(\d+)/.exec(s); if (m) LINE_OFFSET = +m[1] - 1; } catch (e) {} }

// lazy: a feature's tool is only drawn when it is hovered or selected, so its sharp edges (the dearest part of a mesh)
// are found the first time they are asked for, not for every feature on every build
function meshOf(solid, lazy = false) {
  const m = solid.getMesh(), stride = m.numProp, nv = m.vertProperties.length / stride, pos = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = m.vertProperties[i * stride + k];
  const runs = []; for (let i = 0; i < m.runOriginalID.length; i++) runs.push({ from: m.runIndex[i] / 3, to: m.runIndex[i + 1] / 3, rec: R.owner.get(m.runOriginalID[i]) || null });
  const tri = new Uint32Array(m.triVerts), edgesOf = () => { const edges = sharpEdges(pos, tri), lines = new Float32Array(edges.length * 6); edges.forEach((e, i) => lines.set([...e.a, ...e.b], i * 6)); return lines; };
  if (!lazy) return { pos, tri, runs, lines: edgesOf() };
  let lines = null; const out = { pos, tri, runs };
  Object.defineProperty(out, "lines", { enumerable: true, get: () => lines || (lines = edgesOf()) });
  return out;
}
const boxOf = s => { const b = s.boundingBox(); return { min: [...b.min], max: [...b.max] }; };

// Parts kept from the build before. A part whose features and inputs are exactly what they were is not built again:
// its mesh, its feature rows and its notes are taken as they stood. The key is made by the bridge from what the part's
// cell works out to (so a number changed anywhere that reaches the part changes the key) and from where its lines are.
const partCache = new Map(); let buildNo = 0;
const linesOf = recs => { const s = new Set(); for (const f of recs) { if (f.line) s.add(f.line); for (const k of ["dims", "points", "rules", "glyphs"]) for (const x of f[k] || []) if (x.line) s.add(x.line); } return s; };

// Runs a script. Returns the model: parts with their meshes, every feature, the assembly, and notes for each line.
import { buildSprout } from "./sprout-model.js";
export function run(code, opts = {}) {
  if (!MF) throw new Error("the kernel is still loading");
  calibrate();
  R = { features: [], parts: [], assembly: null, trash: [], owner: new Map(), lineNotes: new Map(), warnings: [], counts: {}, rollback: opts.rollback ?? Infinity };
  // the model is a Sprout program (sprout-model.js); the words it uses make these
  const api = { Part: (name, o) => new Part(name, o), Sketch: pl => new Sketch(pl), plane, Assembly: name => new Assembly(name), setLine, reference: name => references.get(name) || null, since: () => R.features.length };
  // keeping parts between builds: off when rolled back, or when asked for a build from scratch
  const keeping = R.rollback === Infinity && !opts.fresh; buildNo++; let reused = 0;
  if (keeping) Object.assign(api, {
    mark: () => ({ features: R.features.length, warnings: R.warnings.length, sketches: R.counts.Sketch || 0 }),
    kept: key => { const e = partCache.get(key); return e && e.used !== buildNo ? e : null; },   // one part a build may take each kept one
    // take a kept part as it stood: its rows go back in the tree in order, its notes back on their lines
    reuse(part, e) {
      e.used = buildNo; reused++;
      // the part has moved up or down the file (a line put in above it): every line it names moves with it
      const d = part.line - e.line0;
      if (d && e.line0) {
        const move = x => { if (x && x.line) x.line += d; };
        for (const f of e.recs) { move(f); for (const k of ["dims", "points", "rules", "glyphs"]) for (const x of f[k] || []) move(x); }
        for (const c of Object.values(e.connectors)) move(c);
        for (const h of e.hints) move(h);
        e.notes = e.notes.map(([line, texts]) => [line + d, texts]);
        for (const k of ["saysLine", "sourceLine"]) if (e.says[k]) e.says[k] += d;
        if (e.says.price) e.says.price = { ...e.says.price, line: e.says.price.line + d };
        e.line0 = part.line;
      }
      for (const f of e.recs) { f.id = R.features.length; f.rolled = false; if (f.part) f.part = part; R.features.push(f); }
      part.features = e.partFeatures; part.connectors = e.connectors; part.frozen = e.plain;
      for (const [line, texts] of e.notes) R.lineNotes.set(line, texts.slice());
      R.warnings.push(...e.warnings); R.counts.Sketch = (R.counts.Sketch || 0) + e.sketches;
    },
  });
  try {
    let changes = [], anchor = null, viewpoints = [], storeys = [], boundary = null, authorities = [], decisions = [], actions = [], sessions = [], requirements = [], labels = []; let values = {}, names = [], notes = [], light = null, checks = [], hints = [], estimate = { currency: null, lines: [] };
    const tSprout = performance.now();
    try { ({ values, names, notes, light, checks, requirements, hints, estimate, changes, anchor, viewpoints, storeys, boundary, authorities, decisions, actions, sessions, labels } = buildSprout(code, api)); }
    finally { setLine(null); }
    // what was made, as plain data the page can keep after the Manifold objects are freed
    const parts = R.parts.map((p, i) => ({
      index: i, name: p.name, color: p.color, line: p.line, features: p.features, connectors: p.connectors,
      kind: p.kind || null, tag: p.tag || null, spec: p.spec || null, saysLine: p.saysLine || 0, price: p.price || null, source: p.source || null, sourceLine: p.sourceLine || 0,
      ...(p.frozen || { mesh: p.solid && !p.solid.isEmpty() ? meshOf(p.solid) : null, volume: p.volume, area: p.solid ? p.solid.surfaceArea() : 0,
        bbox: p.solid && !p.solid.isEmpty() ? boxOf(p.solid) : null, genus: p.solid ? p.solid.genus() : 0 }),
    }));
    for (const f of R.features) {
      if (f.frozen) continue;   // kept from the build before, already worked out
      if (f.tool) { const t = f.tool; f.toolMesh = meshOf(t, true); delete f.tool; }
      if (f.kind === "Sketch") {
        const sk = f.sketch;
        try { sk.solve(); } catch (e) {}
        f.status = sk.status; f.wires = sk.wires().map(w => w.map(p => onPlane(sk.plane, p)));
        f.planeFrame = { o: sk.plane.o, u: sk.plane.u, v: sk.plane.v, n: sk.plane.n };
        f.dims = sk.dims.map(d => d.pts ? { ...d, a: [d.pts[0].x, d.pts[0].y], b: [d.pts[1].x, d.pts[1].y] } : d)
          .map(d => ({ text: d.text, line: d.line, state: (sk.cons.find(c => c.line === d.line && c.text === d.text) || {}).state || "", radial: !!d.radial, a: onPlane(sk.plane, d.a), b: onPlane(sk.plane, d.b), side: d.off ? add(mulv(sk.plane.u, d.off[0]), mulv(sk.plane.v, d.off[1])) : null, gap: d.gap || 0 }));
        // the solver's working, for the view: each point (pinned, held by the rules, or still free to move) and a
        // mark for each relation, placed at the middle of what it ties together
        const GLYPH = { horizontal: "—", vertical: "|", parallel: "∥", perpendicular: "⊥", equal: "=", tangent: "⌒", coincident: "•" };
        f.points = sk.points.map(p => ({ at: onPlane(sk.plane, [p.x, p.y]), fixed: !!p.fixed, free: !!p.free, line: p.line }));
        f.glyphs = sk.cons.filter(c => GLYPH[c.kind]).map(c => ({ at: onPlane(sk.plane, [c.pts.reduce((s, p) => s + p.x, 0) / c.pts.length, c.pts.reduce((s, p) => s + p.y, 0) / c.pts.length]), text: GLYPH[c.kind], what: c.kind, code: c.code, line: c.line, state: c.state || "" }));
        f.rules = sk.cons.filter(c => c.kind !== "equal radius").map(c => ({ code: c.code, kind: c.kind, text: c.text, line: c.line, state: c.state || "" }));
        f.free = sk.free || 0;
        if (sk.status !== "Fully Defined") f.info = sk.plane.label + " · " + sk.status;
        R.lineNotes.set(f.line, [`${f.name} on ${sk.plane.label} · ${sk.status}`, ...(R.lineNotes.get(f.line) || []).filter(t => !/^Sketch/.test(t))]);
      }
    }
    // keep what was built for next time, and let go of what this build had no use for
    if (keeping) {
      R.parts.forEach((p, i) => {
        if (!p.cacheKey || p.frozen) return;
        const recs = R.features.slice(p.recFrom, p.recTo), lines = linesOf(recs); lines.add(p.line); for (const c of Object.values(p.connectors)) if (c.line) lines.add(c.line);
        for (const f of recs) { f.frozen = true; f.sketch = null; }
        const q = parts[i];
        partCache.set(p.cacheKey, { used: buildNo, line0: p.line, recs, partFeatures: p.features, connectors: p.connectors, plain: { mesh: q.mesh, volume: q.volume, area: q.area, bbox: q.bbox, genus: q.genus },
          notes: [...R.lineNotes].filter(([line]) => lines.has(line)).map(([line, texts]) => [line, texts.slice()]), warnings: R.warnings.slice(p.warnFrom, p.warnTo), sketches: recs.filter(f => f.kind === "Sketch").length, hints: p.hintsMade || [], says: { kind: p.kind, tag: p.tag, spec: p.spec, saysLine: p.saysLine, price: p.price, source: p.source, sourceLine: p.sourceLine } });
      });
      for (const [k, e] of partCache) if (e.used !== buildNo) partCache.delete(k);
    }
    const asm = R.assembly;
    const model = { reused, parts, features: R.features, assembly: asm, lineNotes: R.lineNotes, warnings: R.warnings, values, names, notes, light, anchor: anchor || null, viewpoints: viewpoints || [], storeys: storeys || [], boundary: boundary || null, authorities: authorities || [], decisions: decisions || [], actions: actions || [], sessions: sessions || [], labels: labels || [], requirements: requirements || [], buildMs: performance.now() - tSprout, checks, hints, estimate, changes: changes || [], partOf: new Map(R.parts.map((p, i) => [p, i])) };
    return model;
  } finally {
    for (const x of R.trash) { try { x.delete(); } catch (e) {} }
    R.trash = [];
  }
}

// a binary STL of meshes, each with its own placement
// how much two placed bodies overlap, in mm³ (with detail, also the box the overlap fills): each is { mesh, place }
// as the viewport gets them
// many overlaps at once (the clash test): each mesh made a solid once for the whole batch, however many components
// share it, moved into place once per component, and all of them freed at the end. pairs: [[i, j]] into items
// ([{ mesh, place }]); gives the volume of each pair's overlap.
export function overlaps(items, pairs) {
  const base = new Map(), placed = new Map(), made = [];
  const solidOf = k => {
    if (placed.has(k)) return placed.get(k);
    const it = items[k]; let m = base.get(it.mesh);
    if (!m) { m = new MF.Manifold(new MF.Mesh({ numProp: 3, vertProperties: Float32Array.from(it.mesh.pos), triVerts: Uint32Array.from(it.mesh.tri) })); made.push(m); base.set(it.mesh, m); }
    const t = m.transform(it.place); made.push(t); placed.set(k, t); return t;
  };
  try { return pairs.map(([i, j]) => { const x = solidOf(i).intersect(solidOf(j)); made.push(x); return x.volume(); }); }
  finally { for (const m of made) try { m.delete(); } catch (e) {} }
}
export function overlap(a, b, detail = false) {
  const made = [], solid = x => { const m = new MF.Manifold(new MF.Mesh({ numProp: 3, vertProperties: Float32Array.from(x.mesh.pos), triVerts: Uint32Array.from(x.mesh.tri) })); made.push(m); const t = m.transform(x.place); made.push(t); return t; };
  try { const i = solid(a).intersect(solid(b)); made.push(i); return detail ? { volume: i.volume(), ...(i.isEmpty() ? {} : boxOf(i)) } : i.volume(); }
  finally { for (const m of made) try { m.delete(); } catch (e) {} }
}
// the same bodies as a Wavefront OBJ with its materials file: one object per body, coloured as on screen.
// items: [{ name, mesh, place, colour: [r, g, b] each 0 to 1 }]; gives { obj, mtl } as text, in millimetres, y up.
export function toOBJ(items, base = "model") {
  const n = v => { const s = v.toFixed(4); return s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s; }, word = s => String(s).replace(/[^\w.<>-]+/g, "_");
  const out = [`# Xtrud, millimetres, y up`, `mtllib ${base}.mtl`], colours = new Map(); let first = 1;
  for (const { name, mesh, place, colour } of items) {
    const key = colour.map(c => Math.round(c * 255).toString(16).padStart(2, "0")).join("");
    if (!colours.has(key)) colours.set(key, colour);
    out.push(`o ${word(name)}`, `usemtl colour-${key}`);
    for (let i = 0; i < mesh.pos.length; i += 3) { const p = mat.point(place, [mesh.pos[i], mesh.pos[i + 1], mesh.pos[i + 2]]); out.push(`v ${n(p[0])} ${n(p[1])} ${n(p[2])}`); }
    for (let t = 0; t < mesh.tri.length; t += 3) out.push(`f ${mesh.tri[t] + first} ${mesh.tri[t + 1] + first} ${mesh.tri[t + 2] + first}`);
    first += mesh.pos.length / 3;
  }
  const mtl = [...colours].map(([key, c]) => `newmtl colour-${key}\nKd ${c.map(n).join(" ")}\nKa 0 0 0\nKs 0.2 0.2 0.2\nNs 40\nd 1\nillum 2\n`).join("\n");
  return { obj: out.join("\n") + "\n", mtl };
}
export function toSTL(items) {
  let n = 0; for (const it of items) n += it.mesh.tri.length / 3;
  const buf = new ArrayBuffer(84 + n * 50), dv = new DataView(buf);
  const head = "Xtrud STL"; for (let i = 0; i < head.length; i++) dv.setUint8(i, head.charCodeAt(i));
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
