// Holding (the trial, owner 06DEC2026: square brackets always hold, and every field follows a copy), shared by the
// referee (core.js) and the compiler (compile.js). A cell's step is kept held: worked out when read, from the names above
// it in the cell that was asked (a copy's, when a copy changed one) and then the names outside. One memo rule: a held step
// is kept with the versions of the names it read (a name's version is its binding; := makes a new one) and worked out
// again only when one has a new version; a step with an effect (print included) runs at most once a turn.
import { Fail, fail, reads, heldEffect } from './read.js';
export const H = { TRY: 0, VER: 0, TURN: 0, FR: null, BIRTH: 0, EARLY: false, CELL: null };   // CELL: the step of a cell being worked out   // FR: the held step being worked out; EARLY: worked out as made (the compiler's)
export const made = { straight: 0, held: 0, early: 0 }, reworked = { n: 0 };   // for the measurements and the memo rule's tests
export const turn = () => ++H.TURN, born = () => ++H.BIRTH;
export const ABORT = { abort: true };   // an effect met while a step is worked out early: it is kept held instead
// an effect sent: in a held step of a cell while a turn of the loop carries effects out (real), the error the reader
// gives for one it can see; early (the compiler working a step out as it makes the cell, stood in), kept held instead
export const effected = (w, real) => { if (real && H.CELL) { try { fail(heldEffect(w, H.CELL), H.CELL) } catch (e) { e.held = true; throw e } } if (H.EARLY) throw ABORT; if (H.TRY) fail(`${w} inside try: try refuses effects, so nothing it tries can change anything. Try the work alone, then send ${w} after, with what try gave`); if (H.FR) H.FR.fx = true };   // TRY: inside try (problem 10)
export const slotOf = f => f.slot ?? f.pos ?? -1;   // where a field's name sits in its cell (a change keeps the place of what it changed)
// a held step: it (the step), env (the names outside), home (the cell's fields it reads the names above it from), pos (its
// place), slot (its name's place), prev (for a change, the version it changed). The engine gives work(h).
export class Hold {
  constructor(it, env, home, pos, slot, prev) { this.it = it; this.env = env; this.home = home; this.pos = pos; this.slot = slot; this.prev = prev; this.memo = null; this.ok = -1; this.busy = false; this.wait = false }
  get name() { return this.it.name ?? this.it.change?.[0] }
  get v() { const v = memo(this, null, this.it); if (this.env) settle(this); return v }
  scope() { return new View(this) }   // a scope whose names are the cell's above it; fixed: a change never reaches past it
  to(home, slot) { const h = Object.assign(Object.create(Object.getPrototypeOf(this)), this, { home, ok: -1, busy: false }); if (h.prev instanceof Hold && h.prev.pos > slot) h.prev = h.prev.to(home, slot); return h }
}
// the names a held step sees in its cell: those made above it (newest version), its own name as the version before it
export function see(h, k) { if (k === h.name) return h.prev ?? undefined; const f = h.home.get(k); return f !== undefined && slotOf(f) < h.pos ? f : undefined }
class View {
  constructor(h) { this.h = h; this.b = Infinity; this.names = this; this.up = h.env; this.depth = h.env.depth; this.fixed = true; this.blank = null }
  get(k) { const f = see(this.h, k); if (f !== undefined) for (let F = H.FR; F; F = F.up) { if (F.box === this.h) { add(F, 'own', k, f, null); break } F.outer = true } return f }   // a cell's names read by its own held step,
  // also from inside a step it runs on the way (a [ ] it sends, as in y : f [x]): that step's frame is marked, so it isn't kept as a plain value (problem 18)
  has(k) { return see(this.h, k) !== undefined }
  *keys() { for (const k of this.h.home.keys()) if (see(this.h, k) !== undefined) yield k }
}
// a copy whose field changed (:= in .. or along a path, or a method's change): its held steps below that field now read it
// A held step below it is rebound to the copy (sharing its memo, so only what read the change works out again); a field
// kept as a plain value with its step (it read names above it) is worked out again from its step if it read a changed name
export function rebind(c, slot, name, self) {   // self: the change itself
  const below = []; for (const [k, f] of c) if (f !== self && f.pos > slot && (f instanceof Hold || f.it)) below.push([k, f]);   // a held step already of this cell works itself out again when read
  const changed = new Set([name]), hits = []; below.sort((a, b) => a[1].pos - b[1].pos);
  for (const [k, f] of below) { const hit = [...stepWords(f.it)].some(w => changed.has(w)); if (hit && typeof k === 'string') changed.add(k); hits.push(hit) }
  // the change kept as a value with its step, reading a field that reads the change: a loop, left held, so reading it says so
  const loop = self?.it && !(self instanceof Hold) && [...stepWords(self.it)].some(w => w !== name && changed.has(w));
  if (loop) c.set(name, H.make(self.it, self.up, c, self.pos, self.slot, self.prev));
  below.forEach(([k, f], i) => { if (f instanceof Hold) { if (f.home !== c) c.set(k, f.to(c, slot)) } else if (hits[i]) { const h = H.make(f.it, f.up, c, f.pos, f.slot, f.prev); c.set(k, loop ? h : H.firm(h)) } });
}
export const stepWords = it => it.words ??= (s => { const one = t => { if (t.w !== undefined) s.add(t.w); if (t.chain) t.chain.forEach(one); if (t.bang) one(t.bang); if (t.parts) t.parts.forEach((p, k) => k % 2 && p.forEach(one)); if (t.c) wordsOf(t.c).forEach(w => s.add(w)) }; it.chain.forEach(one); return s })(new Set());
export const top = c => { let t = -1; for (const [, f] of c) t = Math.max(t, f.pos ?? f.slot ?? -1); return t };   // the last place in a cell
const same = (g, f) => !(g instanceof Hold) && !(f instanceof Hold) && 'v' in g && 'v' in f && g.v === f.v;
export function fresh(m, box) {   // still current: nothing it read has a new version
  if (box.ok === H.VER && box.memo === m) return true;
  const n = m.names; for (let i = 0; i < n.length; i += 3) { const g = n[i].get(n[i + 1]), f = n[i + 2]; if (g !== f && !(g && same(g, f))) return false }
  const o = m.own; if (o) for (let i = 0; i < o.length; i += 3) { const g = see(box, o[i]), f = o[i + 1], mf = o[i + 2];
    if (g === f || (g instanceof Hold && f instanceof Hold && g.it === f.it && mf && g.memo === mf && fresh(mf, g)) || (g && same(g, f))) continue; return false }
  const hd = m.held; for (let i = 0; i < hd.length; i += 2) if (hd[i].memo !== hd[i + 1] || !fresh(hd[i + 1], hd[i])) return false;
  if (box.memo === m) box.ok = H.VER; return true;
}
export function memo(box, go, it) {   // box: a held step (or a lazy name as one run has it), keeping its memo
  const m = box.memo, F = H.FR;
  if (m && (m.fx === H.TURN || fresh(m, box))) { if (F) { if (live(m)) add(F, 'held', box, m); if (m.fx >= 0) F.fx = true } return m.v }
  if (box.busy) fail(reads(it), it);
  const fr = { names: NONE, own: NONE, held: NONE, fx: false, b0: H.BIRTH, box, up: F, outer: false }; H.FR = fr; box.busy = true; reworked.n++; let v;   // NONE until something is read
  const C = H.CELL; if (box instanceof Hold && !box.it.free) H.CELL = box.it;   // free: a step of a message (read.js)
  try { v = go ? go() : box.work() } finally { H.FR = F; box.busy = false; H.CELL = C }
  for (let i = 1; i < fr.own.length; i += 3) if (fr.own[i] instanceof Hold) fr.own[i + 1] = fr.own[i].memo;
  box.memo = { v, names: fr.names, own: fr.own.length ? fr.own : null, held: fr.held, fx: fr.fx ? H.TURN : -1 }; box.ok = H.VER;
  if (F) { if (live(box.memo)) add(F, 'held', box, box.memo); if (fr.fx) F.fx = true }
  return v;
}
const live = m => m.names.length > 0 || m.held.length > 0;   // could still get a new version (a step that read only what can't change can't)
// a held step worked out that read no name above it in its cell: once every run whose names it read has ended (nothing
// can give those a new version), it keeps only its value: its names and its step's outside let go. A run's names: run
export function settle(h) {
  const m = h.memo; if (!m || m.own || !h.env || h.wait) return;
  for (let i = 0; i < m.names.length; i += 3) { const c = m.names[i]; if (c.pend !== DEAD) { h.wait = true; return void (c.pend ??= []).push(h) } }   // asked again when that run ends
  for (let i = 0; i < m.held.length; i += 2) if (live(m.held[i + 1])) return;
  if (!fresh(m, h)) return;   // a name it read got a new version since (an effect kept it for the turn): worked out again when next read
  m.names = NONE; m.held = NONE; h.env = null;
}
export const DEAD = Object.freeze([]);   // a run's pend once it has ended: its names are final
export function ended(c) { const p = c.pend; c.pend = DEAD; if (p && p !== DEAD) for (const h of p) { h.wait = false; settle(h) } }   // a run's names: final
export const NOTHING = Object.freeze([]); const NONE = NOTHING, add = (F, k, a, b, c) => { let x = F[k]; if (x === NONE) x = F[k] = []; c === undefined && k === 'held' ? x.push(a, b) : x.push(a, b, c) };   // NONE: one empty list shared, not one each
export const track = (c, k, f) => { const F = H.FR; if (F === null || c.run === undefined) return; const m = c.mut; if ((m && (m.size === 0 || !m.has(k))) || c.pend === DEAD || c.b > F.b0) return; add(F, 'names', c, k, f) };   // an outside name read while a held step is worked out: only a run's names (a page's too, while it runs) can get a new version; a finished run's, a cell's and the library's are final
// a step held as it is made: its name, place and the version it changes; kept: what the engine made straight away, if anything
export function place(s, it, kept, mk) {
  const n = it.name ?? it.change?.[0], pos = s.pos++;
  if (it.change) { const old = s.names.get(n); if (!old) return null;
    const k = kept ?? mk(pos, slotOf(old), old); if (kept) { kept.slot = slotOf(old); kept.pos = pos; kept.prev = old }
    s.names.set(n, k); H.VER++; rebind(s.names, slotOf(old), n, k); s.key = n; return k }   // a new version of n: what read it follows
  const k = kept ?? mk(pos, pos, undefined); if (kept) kept.slot = pos;
  if (n !== undefined) { s.names.set(n, k); s.key = n } else { s.names.set((s.names.n ?? countOf(s.names)) + 1, k); s.key = undefined }
  return k;
}
const countOf = f => { let n = 0; while (f.has(n + 1)) n++; return n };
// x! runs every held step of a cell, in order, as ( … ) does (the versions a later := replaced included)
export const every = f => [...f].flatMap(([, x]) => { const o = []; for (; x; x = x.prev) if (x instanceof Hold) o.push(x); return o }).sort((a, b) => a.pos - b.pos).forEach(x => x.v);
export const lazyOf = f => f.lazy ?? (f instanceof Hold && f.env ? f.it : null);   // a kind's or a gene's word: its step (one that let go of its outside, read nothing that changes: its value, as true: problem 19)
export const valOf = f => f instanceof Hold && f.env ? undefined : f.v;   // a word's value when it is one, without working a held step out
// a field changed in a copy of a cell (along a path, or by a method): the new version takes the old one's place
export const changed = (c, k, v) => { const old = c.get(k), slot = old ? slotOf(old) : -1; c.set(k, { v, slot }); if (old) rebind(c, slot, k); return c };
// the names a cell's steps use (to tell a [ ] that reads no name above it, made straight away)
export const wordsOf = c => c.used ??= (function w(c, o) { for (const it of c.items) for (const t of it.chain) one(t, o); c.inputs.forEach(x => x.dflt?.forEach(t => one(t, o))); return o
  function one(t, o) { if (t.w !== undefined) o.add(t.w); if (t.chain) t.chain.forEach(x => one(x, o)); if (t.bang) one(t.bang, o); if (t.parts) t.parts.forEach((p, k) => k % 2 && p.forEach(x => one(x, o))); if (t.c) w(t.c, o) } })(c, new Set());
// worked out now if that can't be told apart from later (no effect, no mistake); else left held. The compiler makes cells
// this way (the strategy held: early), and a short value in an error message shows what it can
export function early(h) { const F = H.FR, was = H.EARLY; H.FR = null; H.EARLY = true;
  try { h.v; return true } catch (e) { if (e === ABORT || (e instanceof Fail && !e.held) || e instanceof RangeError) return false; throw e } finally { H.FR = F; H.EARLY = was } }
// a held step that is a name outside, read as it is made: kept with that name's version while its run can still change it
export const named = (k, f, c, w) => { k.memo = { v: f.v, names: c.run && c.pend !== DEAD ? [c, w, f] : NONE, own: null, held: NONE, fx: -1 }; k.ok = H.VER; settle(k) };
// the names a run (or a page) can give a new version: those it changes with := (round brackets and the cells written in
// it included, not the cells that take a message, which run on their own). Only reads of these are kept with versions
// and those it sends a method that changes its receiver (rfi close: rfi gets a new version though no := is written): a
// method is known when the code that defines it is read, before any run (METHODS, the names they are kept under)
export const METHODS = new Set();
export function mutableOf(d) {
  if (d.mut && d.mutN === METHODS.size) return d.mut;
  if (!d.text.includes(":=") && ![...METHODS].some(w => d.text.includes(w))) { d.mutN = METHODS.size; return d.mut = FIXED }   // the quick test: no := and no method's name in its text (one empty set shared by the many runs that change nothing)
  const m = new Set();
  const cell = c => { for (const it of c.items) { if (it.change) m.add(it.change[0]); chain(it.chain) } };
  const chain = ts => { if (ts[0]?.w !== undefined && ts.some((t, i) => i > 0 && METHODS.has(t.w))) m.add(ts[0].w);
    for (const t of ts) { if (t.chain) chain(t.chain); if (t.bang) chain([t.bang]); if (t.parts) t.parts.forEach((p, k) => k % 2 && chain(p)); if (t.c && !t.c.inputs.length) cell(t.c) } };
  cell(d); d.mutN = METHODS.size; return d.mut = m.size ? m : FIXED;
}
// a cell's steps that hold a method changing the cell that gets it: a cell without | that changes a name it doesn't make,
// or one with | that changes a name that isn't its input or its own (the receiver's field); or a name already one
export function methodsIn(d) {
  for (const it of d.items) { const t = it.chain; if (it.name === undefined || t.length !== 1) continue;
    const c = t[0].c; if (c && !t[0].run && (c.method || (c.inputs.length && c.text.includes(':=') && changesOutside(c))) || (t[0].w !== undefined && METHODS.has(t[0].w))) METHODS.add(String(it.name)) }   // (:= in its text: the quick test first)
}
const changesOutside = c => { const own = new Set([...c.inputs.map(x => x.name), ...c.items.map(i => i.name).filter(n => n !== undefined)]); for (const n of mutableOf(c)) if (!own.has(n)) return true; return false };
const FIXED = new Set();
export const usesAny = (ws, c) => { for (const w of ws) if (c.has(w)) return true; return false };
// does a step's chain (or a cell's steps) use any of these names? (no list made: asked once per definition, when compiled)
export const readsAny = (ts, names) => { for (const t of ts) if ((t.w !== undefined && names.has(t.w)) || (t.chain && readsAny(t.chain, names)) || (t.bang && readsAny([t.bang], names)) || (t.parts && t.parts.some((p, k) => k % 2 && readsAny(p, names))) || (t.c && cellReadsAny(t.c, names))) return true; return false };
export const cellReadsAny = (c, names) => c.items.some(i => readsAny(i.chain, names)) || c.inputs.some(x => x.dflt && readsAny(x.dflt, names));
