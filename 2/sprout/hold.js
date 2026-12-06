// Holding (the trial, owner 06DEC2026: square brackets always hold, and every field follows a copy), shared by the
// referee (core.js) and the compiler (compile.js). A cell's step is kept held: worked out when read, from the names above
// it in the cell that was asked (a copy's, when a copy changed one) and then the names outside. One memo rule: a held step
// is kept with the versions of the names it read (a name's version is its binding; := makes a new one) and worked out
// again only when one has a new version; a step with an effect (print included) runs at most once a turn.
import { Fail, fail, reads } from './read.js';
export const H = { VER: 0, TURN: 0, FR: null, BIRTH: 0, EARLY: false };   // FR: the held step being worked out; EARLY: worked out as made (the compiler's)
export const made = { straight: 0, held: 0, early: 0 }, reworked = { n: 0 };   // for the measurements and the memo rule's tests
export const turn = () => ++H.TURN, born = () => ++H.BIRTH;
export const ABORT = { abort: true };   // an effect met while a step is worked out early: it is kept held instead
export const effected = () => { if (H.EARLY) throw ABORT; if (H.FR) H.FR.fx = true };
export const slotOf = f => f.slot ?? f.pos ?? -1;   // where a field's name sits in its cell (a change keeps the place of what it changed)
// a held step: it (the step), env (the names outside), home (the cell's fields it reads the names above it from), pos (its
// place), slot (its name's place), prev (for a change, the version it changed). The engine gives work(h).
export class Hold {
  constructor(it, env, home, pos, slot, prev) { this.it = it; this.env = env; this.home = home; this.pos = pos; this.slot = slot; this.prev = prev; this.memo = null; this.ok = -1; this.busy = false }
  get name() { return this.it.name ?? this.it.change?.[0] }
  get v() { return memo(this, () => this.work(), this.it) }
  scope() { return { names: new View(this), up: this.env, depth: this.env.depth, fixed: true } }   // fixed: a change never reaches past it
  to(home, slot) { const h = Object.assign(Object.create(Object.getPrototypeOf(this)), this, { home, ok: -1, busy: false }); if (h.prev instanceof Hold && h.prev.pos > slot) h.prev = h.prev.to(home, slot); return h }
}
// the names a held step sees in its cell: those made above it (newest version), its own name as the version before it
export function see(h, k) { if (k === h.name) return h.prev ?? undefined; const f = h.home.get(k); return f !== undefined && slotOf(f) < h.pos ? f : undefined }
class View {
  constructor(h) { this.h = h; this.b = Infinity }
  get(k) { const f = see(this.h, k); if (H.FR && f !== undefined) H.FR.own.push(k, f, null); return f }
  has(k) { return see(this.h, k) !== undefined }
  *keys() { for (const k of this.h.home.keys()) if (see(this.h, k) !== undefined) yield k }
}
// a copy whose field changed (:= in .. or along a path, or a method's change): its held steps below that field now read it
export function rebind(c, slot) { for (const [k, f] of c) if (f instanceof Hold && f.home !== c && f.pos > slot) c.set(k, f.to(c, slot)) }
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
  if (m && (m.fx === H.TURN || fresh(m, box))) { if (F) { F.held.push(box, m); if (m.fx >= 0) F.fx = true } return m.v }
  if (box.busy) fail(reads(it), it);
  const fr = { names: [], own: [], held: [], fx: false, b0: H.BIRTH }; H.FR = fr; box.busy = true; reworked.n++; let v;
  try { v = go() } finally { H.FR = F; box.busy = false }
  for (let i = 1; i < fr.own.length; i += 3) if (fr.own[i] instanceof Hold) fr.own[i + 1] = fr.own[i].memo;
  box.memo = { v, names: fr.names.length ? fr.names : NONE, own: fr.own.length ? fr.own : null, held: fr.held.length ? fr.held : NONE, fx: fr.fx ? H.TURN : -1 }; box.ok = H.VER;   // NONE: one empty list shared, not one each
  if (F) { F.held.push(box, box.memo); if (fr.fx) F.fx = true }
  return v;
}
const NONE = Object.freeze([]);
export const track = (c, k, f) => { if (H.FR && !(c.b > H.FR.b0)) H.FR.names.push(c, k, f) };   // an outside name read while a held step is worked out
// a step held as it is made: its name, place and the version it changes; kept: what the engine made straight away, if anything
export function place(s, it, kept, mk) {
  const n = it.name ?? it.change?.[0], pos = s.pos++;
  if (it.change) { const old = s.names.get(n); if (!old) return null;
    const k = kept ? Object.assign(kept, { slot: slotOf(old), pos }) : mk(pos, slotOf(old), old); if (kept) k.prev = old;
    s.names.set(n, k); H.VER++; if (s.join) rebind(s.names, slotOf(old)); s.key = n; return k }   // a new version of n: what read it follows
  const k = kept ? Object.assign(kept, { slot: pos }) : mk(pos, pos, undefined);
  if (n !== undefined) { s.names.set(n, k); s.key = n } else { s.names.set((s.names.n ?? countOf(s.names)) + 1, k); s.key = undefined }
  return k;
}
const countOf = f => { let n = 0; while (f.has(n + 1)) n++; return n };
// x! runs every held step of a cell, in order, as ( … ) does (the versions a later := replaced included)
export const every = f => [...f].flatMap(([, x]) => { const o = []; for (; x; x = x.prev) if (x instanceof Hold) o.push(x); return o }).sort((a, b) => a.pos - b.pos).forEach(x => x.v);
export const lazyOf = f => f.lazy ?? (f instanceof Hold ? f.it : null);   // a kind's or a gene's word: its step
export const valOf = f => f instanceof Hold ? undefined : f.v;   // a word's value when it is one, without working a held step out
// a field changed in a copy of a cell (along a path, or by a method): the new version takes the old one's place
export const changed = (c, k, v) => { const old = c.get(k), slot = old ? slotOf(old) : -1; c.set(k, { v, slot }); if (old) rebind(c, slot); return c };
// the names a cell's steps use (to tell a [ ] that reads no name above it, made straight away)
export const wordsOf = c => c.used ??= (function w(c, o) { for (const it of c.items) for (const t of it.chain) one(t, o); c.inputs.forEach(x => x.dflt?.forEach(t => one(t, o))); return o
  function one(t, o) { if (t.w !== undefined) o.add(t.w); if (t.chain) t.chain.forEach(x => one(x, o)); if (t.bang) one(t.bang, o); if (t.parts) t.parts.forEach((p, k) => k % 2 && p.forEach(x => one(x, o))); if (t.c) w(t.c, o) } })(c, new Set());
// worked out now if that can't be told apart from later (no effect, no mistake); else left held. The compiler makes cells
// this way (the strategy held: early), and a short value in an error message shows what it can
export function early(h) { const F = H.FR, was = H.EARLY; H.FR = null; H.EARLY = true;
  try { h.v; return true } catch (e) { if (e === ABORT || e instanceof Fail || e instanceof RangeError) return false; throw e } finally { H.FR = F; H.EARLY = was } }
