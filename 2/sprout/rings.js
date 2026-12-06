// Sprout's library, its rings in order (docs/SPROUT-LIBRARY.md): lib.sp (1, standard), ext.sp (2, extended),
// batteries.sp (3, batteries included), and the specialty files a page names (4). Each runs inside the cell of the ring
// below; specialty files each inside ring 3's. One loader for every engine and host: read(path) gives a file's text,
// path relative to this folder (files() lists them, for a host that fetches first). Rings 2 and 3 load at start.
import { load, fail } from './read.js';
export const files = (specialty = []) => ['lib.sp', 'ext.sp', 'batteries.sp', ...specialty.map(s => `specialty/${s}.sp`)];
const unit = f => f.replace(/^specialty\/|\.sp$/g, '');

// a file's words (its top-level names, and those it adds to a kind: literal-k : literal-k .. [ … ]), every name it makes
// (fields and inputs, anywhere in it) and every name it uses
export function words(d) { const out = [];
  for (const it of d.items) if (it.name !== undefined && it.name[0] !== '#') { out.push(it.name); const c = it.chain.at(-1)?.c; if (it.name.startsWith('literal-') && c) out.push(...c.items.map(x => x.name).filter(n => n !== undefined && n[0] !== '#')) }
  return out }
function names(d, made = new Set(), used = new Set()) {
  const terms = ts => { for (const t of ts) { if (t.w !== undefined) used.add(t.w); if (t.c) names(t.c, made, used); if (t.bang) terms([t.bang]); if (t.parts) t.parts.forEach((p, k) => k % 2 && terms(p)) } };
  for (const x of d.inputs) { made.add(x.name); if (x.dflt) terms(x.dflt) }
  for (const it of d.items) { if (it.name !== undefined) made.add(it.name); terms(it.chain) }
  return { made, used };
}
// the ring check: a file may not name a word that only a higher ring makes
export function check(texts) {   // texts: [[file, text], …], in ring order; specialty files are all ring 4
  const ring = f => f.startsWith('specialty/') ? 4 : files().indexOf(f) + 1;
  const found = texts.map(([f, src]) => { const d = load(src, unit(f)); return { f, r: ring(f), words: new Set(words(d)), ...names(d) } });
  for (const a of found) for (const w of a.used) {
    const above = found.find(b => b.r > a.r && b.words.has(w));
    if (above && !found.some(b => b.r <= a.r && b.made.has(w))) fail(`${a.f} names ${w}, a word of ${above.f} (ring ${above.r}): a ring uses only what is below and beside it`);
  }
}
// a library file, marked as one (so an error in it is told at the writer's line), each word given its note's example
function marked(d) {
  if (d.u) d.u.lib = true;
  const one = c => { for (const it of c.items) { const m = typeof it.chain[0]?.s === 'string' && / Example: (.*) gives /.exec(it.chain[0].s), w = it.name === '#count-word' ? 'count' : String(it.name).slice(1);
    const x = m && it.name[0] === '#' && c.items.find(y => y.name === w); if (x) (x.chain.length === 1 && x.chain[0].c ? x.chain[0].c : x).example = m[1] } };
  one(d); for (const it of d.items) if ((String(it.name).startsWith('literal-') || it.chain.length === 1) && it.chain.at(-1)?.c && !it.chain.at(-1).c.inputs.length) one(it.chain.at(-1).c);   // a kind's own words, and a gene's
  return d;
}
// the library on an engine (core.js or compile.js): the scope pages run in, each ring's cell (top first), and kind(k), the
// top ring's literal-k for a host to add its own words to
export function library(E, read, specialty = []) {
  const texts = files(specialty).map(f => [f, read(f)]); check(texts);
  const [lib, ext, bat, ...spec] = texts.map(([f, src]) => [unit(f), src]), cells = [];
  let up = E.G;
  for (const [name, src] of [lib, ext, bat]) { const c = E.exec(marked(E.load(src, name)), up).cell; cells.unshift(c); up = E.scope(c, up) }
  const r3 = up; for (const [name, src] of spec) { const c = E.exec(marked(E.load(src, name)), r3).cell; cells.unshift(c); up = E.scope(c, up) }
  return { up, cells, kind: k => cells.find(c => c.f.has(k)).f.get(k).v };
}
