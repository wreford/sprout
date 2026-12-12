// Xtrůd 2.0, the seed: a model is a Sprout 2.0 page (words.sp's words, then the model's own lines) whose `model` is a
// tree of plain cells; this builds the tree with the kernel (cad.js). Solids are remembered by what they are made
// from, so a rebuild makes again only what a changed number reaches, and a part that is moved or patterned is built
// once and placed many times. Plain JavaScript; runs the same in a browser and in Node.
import { loadKernel, keep, drain, mat, segs, ccw, fillet, meshOf } from "./cad.js";

const AXES = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
const REV = 96;   // sides of a revolve, as Xtrůd 1.0
const args = n => ["of", "body", "tool"].filter(k => n[k] !== undefined);

// what one build needs: the kernel, the solids kept from the build before, and which of them this build used
function solidOf(n, B) {
  const key = JSON.stringify(n), had = B.cache.get(key);
  B.used.add(key); if (had) return had;
  const MF = B.MF, M = MF.Manifold, sub = x => solidOf(x, B); let s;
  switch (n.op) {
    case "box": s = M.cube(n.size, false); break;
    case "cylinder": s = M.cylinder(n.h, n.r, n.r, segs(n.r)); break;
    case "extrude": s = keep(new MF.CrossSection([ccw(n.profile)], "Positive")).extrude(n.depth); break;
    case "revolve": s = keep(new MF.CrossSection([ccw(n.profile)], "Positive")).revolve(REV); break;
    case "union": s = M.union(n.of.map(sub)); break;
    case "subtract": s = sub(n.body).subtract(sub(n.tool)); break;
    case "fillet": s = fillet(sub(n.body), n.r, n.near); break;
    case "at": s = sub(n.of).translate(n.by); break;
    case "turn": s = sub(n.of).transform(turnOf(n)); break;
    case "row": { const a = sub(n.of); s = M.union(Array.from({ length: n.n }, (_, i) => i ? keep(a.translate(n.step.map(v => v * i))) : a)); break; }
    case "ring": { const a = sub(n.of); s = M.union(Array.from({ length: n.n }, (_, i) => i ? keep(a.rotate([0, 0, 360 * i / n.n])) : a)); break; }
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

// build a tree: { parts: [{ name, mesh, volume, triangles, places: [matrix…] }], volume, triangles, instances, made }.
// `cache` is a Map kept between builds of the same model (pass the same one again to rebuild).
export async function build(tree, cache = new Map()) {
  const B = { MF: await loadKernel(), cache, used: new Set(), made: 0 }, parts = new Map();
  try {
    for (const i of placed(tree, B)) {
      let p = parts.get(i.key);
      if (!p) { const s = solidOf(i.node, B); let mesh = cache.meshes?.get(i.key); if (!mesh) { mesh = meshOf(s); (cache.meshes ??= new Map()).set(i.key, mesh); }
        parts.set(i.key, p = { name: i.name, mesh, volume: s.volume(), triangles: mesh.tri.length / 3, places: [] }); }
      p.places.push(i.m);
    }
  } finally { drain(); }
  // let go of what this build didn't use
  for (const [k, s] of cache) if (!B.used.has(k)) { s.delete(); cache.delete(k); }
  if (cache.meshes) for (const k of cache.meshes.keys()) if (!parts.has(k)) cache.meshes.delete(k);
  const list = [...parts.values()], sum = f => list.reduce((t, p) => t + f(p) * p.places.length, 0);
  return { parts: list, volume: sum(p => p.volume), triangles: sum(p => p.triangles), instances: sum(() => 1), made: B.made };
}
export const free = cache => { for (const s of cache.values()) s.delete(); cache.clear(); cache.meshes?.clear(); };

// Sprout 2.0: the words, then a model's page; its `model` as plain data. `sprout` is { C, up } (lab.js's sprout()).
export function treeOf({ C, up }, words, source, name = "model.sp") {
  const page = C.exec(C.load(words + "\n" + source, name), up).cell, model = C.get(page, "model", up);
  if (model === undefined) throw new Error("a model's page ends in a name called model");
  return C.toJS(model);
}
