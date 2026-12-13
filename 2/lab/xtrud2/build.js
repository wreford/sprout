// Xtrůd 2.0, the seed: a model is a Sprout 2.0 page (words.sp's words, then the model's own lines) whose `model` is a
// tree of plain cells; this builds the tree with the kernel (cad.js). Solids are remembered by what they are made
// from, so a rebuild makes again only what a changed number reaches, and a part that is moved or patterned is built
// once and placed many times. Plain JavaScript; runs the same in a browser and in Node.
import { loadKernel, keep, drain, mat, vec, segs, ccw, fillet, nearestEdge, meshOf } from "./cad.js";

const AXES = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
const REV = 96;   // sides of a revolve, as Xtrůd 1.0
const args = n => ["of", "body", "tool"].filter(k => n[k] !== undefined);

// Names that last through edits (decision 109). Each solid a model makes (box, cylinder, extrude, revolve, fillet) takes
// the nearest name given above it (named), else its word; a pattern inside a solid numbers its copies (hole-1, hole-2…)
// and a name used more than once is numbered in order. Its faces are named by the word: a box's left, right, front,
// back, bottom and top (−X +X −Y +Y −Z +Z); a cylinder's bottom, top and wall; an extrude's bottom, top and side-k on
// the k-th edge of its outline; a revolve's side-k; a fillet's face. So plate.top, hole-2.wall, fillet-1.face. Manifold
// carries each triangle's original solid and face through every boolean, so a face keeps its name wherever it goes.
const MAKES = new Set(["box", "cylinder", "extrude", "revolve", "fillet"]);
export function nameTree(tree) {
  const made = [];
  const walk = (n, name, copy) => {
    if (!n || typeof n !== "object" || !n.op) return n;
    if (n.op === "named") return walk(n.of, n.name, copy);
    if (n.op === "row" || n.op === "ring") return { op: "union", of: Array.from({ length: n.n }, (_, i) =>
      ({ ...(n.op === "row" ? { op: "at", by: n.step.map(v => v * i) } : { op: "turn", axis: "z", deg: 360 * i / n.n }), of: walk(n.of, name, `${copy}-${i + 1}`) })) };
    const m = { ...n }; for (const k of args(n)) m[k] = Array.isArray(n[k]) ? n[k].map(x => walk(x, name, copy)) : walk(n[k], name, copy);
    if (MAKES.has(n.op)) made.push(m.name = (name ?? n.op) + copy);
    return m;
  };
  const out = walk(tree, undefined, ""), count = new Map(), k = new Map();
  for (const x of made) count.set(x, (count.get(x) || 0) + 1);
  (function number(n) { if (!n || typeof n !== "object") return; for (const a of args(n)) [n[a]].flat().forEach(number);   // in build order: what a thing is made of first
    if (MAKES.has(n.op) && count.get(n.name) > 1) { const i = (k.get(n.name) || 0) + 1; k.set(n.name, i); n.name += "-" + i; } })(out);
  return out;
}
const SIDES = ["left", "right", "front", "back", "bottom", "top"];
const side = (pts, [x, y]) => { let best = 0, bd = Infinity;   // the outline edge nearest a point: side-1 runs from the first point to the second
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1)));
    const e = Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t); if (e < bd) { bd = e; best = i; } });
  return "side-" + (best + 1); };
function faceOf(n, d, c) {   // a face's name from its normal and a point on it, in the solid's own place
  const flat = Math.abs(d[2]) > 0.99 ? (d[2] > 0 ? "top" : "bottom") : null;
  switch (n.op) {
    case "box": { const k = d.findIndex(v => Math.abs(v) > 0.5); return SIDES[k * 2 + (d[k] > 0)]; }
    case "cylinder": return flat || "wall";
    case "extrude": return flat || side(n.profile, c);
    case "revolve": return side(n.profile, [Math.hypot(c[0], c[1]), c[2]]);
    default: return "face";
  }
}
// a solid made new: its own original, its faces named once, here, where they are plain
function original(raw, n, key, B) {
  const s = keep(raw).asOriginal(), m = s.getMesh(), faces = new Map(), P = i => [0, 1, 2].map(k => m.vertProperties[i * m.numProp + k]);
  for (let t = 0; t < m.faceID.length; t++) if (!faces.has(m.faceID[t])) {
    const [a, b, c] = [0, 1, 2].map(k => P(m.triVerts[t * 3 + k]));
    faces.set(m.faceID[t], faceOf(n, vec.unit(vec.cross(vec.sub(b, a), vec.sub(c, a))), vec.mulv(vec.add(vec.add(a, b), c), 1 / 3)));
  }
  B.names.set(s.originalID(), { name: n.name, faces, key });
  return s;
}
// each triangle's name, in getMesh's order
export function faceNames(s, names) {
  const m = s.getMesh(), out = new Array(m.triVerts.length / 3).fill("?");
  for (let r = 0; r < m.runOriginalID.length; r++) { const o = names.get(m.runOriginalID[r]); if (o) for (let t = m.runIndex[r] / 3; t < m.runIndex[r + 1] / 3; t++) out[t] = o.name + "." + o.faces.get(m.faceID[t]); }
  return out;
}
// a fillet's edges: each entry of near is an [x, y, z] point (the edge nearest it) or two face names (the edge between)
function filletOf(n, body, key, B) {
  const names = faceNames(body, B.names), there = new Set(names), solids = [...new Set(names.map(x => x.split(".")[0]))].sort();
  const pick = edges => n.near.map(p => {
    if (typeof p[0] === "number") return nearestEdge(edges, p);
    for (const f of p) if (!there.has(f)) { const [who] = f.split(".");
      throw new Error(solids.includes(who) ? `${n.name}: ${who} has no face ${f.slice(who.length + 1)} now; its faces are ${[...there].filter(x => x.startsWith(who + ".")).map(x => x.slice(who.length + 1)).sort().join(", ")}`
        : `${n.name}: nothing called ${who} is left; there are ${solids.join(", ")}`); }
    const e = edges.filter(e => { const f = e.tris.map(t => names[t]); return f.includes(p[0]) && f.includes(p[1]); });
    if (!e.length) throw new Error(`${n.name}: ${p[0]} and ${p[1]} don't meet in a straight outside edge`);
    return e; }).flat();
  return body.subtract(original(fillet(body, n.r, pick), n, key, B));
}

// what one build needs: the kernel, the solids kept from the build before, and which of them this build used
function solidOf(n, B) {
  const key = JSON.stringify(n), had = B.cache.get(key);
  B.used.add(key); if (had) return had;
  const MF = B.MF, M = MF.Manifold, sub = x => solidOf(x, B); let s;
  switch (n.op) {
    case "box": s = original(M.cube(n.size, false), n, key, B); break;
    case "cylinder": s = original(M.cylinder(n.h, n.r, n.r, segs(n.r)), n, key, B); break;
    case "extrude": s = original(keep(new MF.CrossSection([ccw(n.profile)], "Positive")).extrude(n.depth), n, key, B); break;
    case "revolve": s = original(keep(new MF.CrossSection([ccw(n.profile)], "Positive")).revolve(REV), n, key, B); break;
    case "union": s = M.union(n.of.map(sub)); break;
    case "subtract": s = sub(n.body).subtract(sub(n.tool)); break;
    case "fillet": s = filletOf(n, sub(n.body), key, B); break;
    case "at": s = sub(n.of).translate(n.by); break;
    case "turn": s = sub(n.of).transform(turnOf(n)); break;
    default: throw new Error(`${n.op ? `"${n.op}"` : "this"} is not a solid: a model is made of box, cylinder, extrude, revolve, union, subtract, fillet, at, turn, row and ring`);
  }
  B.cache.set(key, s); B.made++;
  return s;
}
const turnOf = n => { const a = AXES[n.axis]; if (!a) throw new Error(`turn: "${n.axis}" is not an axis: "x", "y" or "z"`); return mat.turn(a, n.deg); };
const SOLID = new Set(["box", "cylinder", "extrude", "revolve", "union", "subtract", "fillet"]);
// does this tree hold a part? Then moving and patterning it place instances; else they make one solid
const hasPart = n => n.op === "part" || n.op === "assembly" || (!SOLID.has(n.op) && [n.of].flat().some(x => x && x.op && hasPart(x)));

// instances: [{ key (the part's solid), name, m (where it stands) }]
function placed(n, B) {
  if (!hasPart(n)) return [{ key: JSON.stringify(n), node: n, name: "part", m: mat.ident() }];
  const moved = (list, m) => list.map(i => ({ ...i, m: mat.mul(m, i.m) }));
  switch (n.op) {
    case "part": return [{ key: JSON.stringify(n.of), node: n.of, name: n.name, m: mat.ident() }];
    case "assembly": return n.of.flatMap(x => placed(x, B));
    case "at": return moved(placed(n.of, B), mat.move(n.by));
    case "turn": return moved(placed(n.of, B), turnOf(n));
    case "row": { const a = placed(n.of, B); return Array.from({ length: n.n }, (_, i) => moved(a, mat.move(n.step.map(v => v * i)))).flat(); }
    case "ring": { const a = placed(n.of, B); return Array.from({ length: n.n }, (_, i) => moved(a, mat.turn(AXES.z, 360 * i / n.n))).flat(); }
  }
  throw new Error(`"${n.op}" can't hold a part`);
}

// a mesh's centre of mass: the signed tetrahedra from the origin to each triangle
function centreOf({ pos, tri }) {
  const c = [0, 0, 0], P = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]; let w = 0;
  for (let t = 0; t < tri.length; t += 3) { const a = P(tri[t]), b = P(tri[t + 1]), d = P(tri[t + 2]), v = vec.dot(a, vec.cross(b, d)); w += v; for (let k = 0; k < 3; k++) c[k] += v * (a[k] + b[k] + d[k]); }
  return c.map(x => x / (4 * w));
}

// build a tree: { parts: [{ name, mesh, names (each triangle's face), volume, area, centre, triangles, places: [matrix…] }],
// volume, area, centre, triangles, instances, made }.
// `cache` is a Map kept between builds of the same model (pass the same one again to rebuild).
export async function build(tree, cache = new Map()) {
  const B = { MF: await loadKernel(), cache, names: cache.names ??= new Map(), used: new Set(), made: 0 }, parts = new Map();
  try {
    for (const i of placed(tree, B)) {
      let p = parts.get(i.key);
      if (!p) { const s = solidOf(nameTree(i.node), B); let mesh = cache.meshes?.get(i.key); if (!mesh) { mesh = meshOf(s); (cache.meshes ??= new Map()).set(i.key, mesh); }
        parts.set(i.key, p = { name: i.name, mesh, names: faceNames(s, B.names), volume: s.volume(), area: s.surfaceArea(), centre: centreOf(mesh), triangles: mesh.tri.length / 3, places: [] }); }
      p.places.push(i.m);
    }
  } finally { drain(); }
  // let go of what this build didn't use
  for (const [k, s] of cache) if (!B.used.has(k)) { s.delete(); cache.delete(k); }
  for (const [id, o] of B.names) if (!B.used.has(o.key)) B.names.delete(id);
  if (cache.meshes) for (const k of cache.meshes.keys()) if (!parts.has(k)) cache.meshes.delete(k);
  const list = [...parts.values()], sum = f => list.reduce((t, p) => t + f(p) * p.places.length, 0);
  const volume = sum(p => p.volume), centre = [0, 1, 2].map(k => list.reduce((t, p) => t + p.places.reduce((u, m) => u + p.volume * mat.point(m, p.centre)[k], 0), 0) / volume);
  return { parts: list, volume, area: sum(p => p.area), centre, triangles: sum(p => p.triangles), instances: sum(() => 1), made: B.made };
}
export const free = cache => { for (const s of cache.values()) s.delete(); cache.clear(); cache.meshes?.clear(); cache.names?.clear(); };

// Sprout 2.0: the words, then a model's page; its `model` as plain data. `sprout` is { C, up } (lab.js's sprout()).
export function treeOf({ C, up }, words, source, name = "model.sp") {
  const page = C.exec(C.load(words + "\n" + source, name), up).cell, model = C.get(page, "model", up);
  if (model === undefined) throw new Error("a model's page ends in a name called model");
  return C.toJS(model);
}
