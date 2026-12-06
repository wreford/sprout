// Sprout's core: the reference evaluator, on one page. This page is the definition of the language
// (docs/REVIEW-SPROUT-2.md has the decisions; 2/sprout/NOTES.md the rules this page had to settle, as questions). A faster
// engine must give the same results. Slow on purpose, and meant to be read.
// The evaluator is written as generators: before each step (one compound expression) it yields, so a host can pause a run
// between any two steps and go on later; an effect (`rfi save`) is yielded to the host, which gives back its result.
export const hooks = { log: s => console.log(s), watch: null, step: null, pause: null, effect: null };   // pause: may the run stop before this step?
import { Fail, fail, load, across, noField, unknown, missing, near, bareStep, like, joined, unordered, already, inBoth, joinedSteps, needs, reads, noName } from './read.js';
export { Fail, fail, load };

// ---- Values: a number, a text, true or false; a cell { f: fields } (a field is { v }, or { lazy, env } worked out when
// asked); a function { fn, env } (a cell with |); a method { m, env } (a cell without | that changes); a word of the host
// { host }. A held input is a thunk { t, env } until it's worked out. Scopes: { names, up } (a cell's fields are its names).
export const STEP = Object.freeze({ step: true }), LIMIT = 400;
export const isCell = v => v instanceof Object && v.f instanceof Map;
export const count = f => { let n = 0; while (f.has(n + 1)) n++; return n };   // #count: from 1 to the first gap
const kindOf = v => typeof v === 'number' ? 'number' : typeof v === 'string' ? 'text' : typeof v === 'boolean' ? 'boolean' : 'cell';
class Changed { constructor(cell, value) { this.cell = cell; this.value = value } }   // a method's changed cell, and its final value
export const G = { names: Object.assign(new Map(), { b: Infinity }), up: null, depth: 0 };
function find(sc, n) { for (let s = sc; s; s = s.up) { const f = s.names.get(n); if (f) { if (FR && !(s.names.b > FR.b0)) FR.names.push(s.names, n, f); return [f, s] } } return [] }
// ---- Holding (the trial, owner 06DEC2026: square brackets always hold). A cell's steps are kept held and worked out when
// read; one memo rule for every held step: kept with the versions of the names it read (a name's version is its binding;
// := makes a new one) and worked out again only when one has a new version; one with an effect runs at most once a turn.
let VER = 0, TURN = 0, FR = null, BIRTH = 0, AT = 0;
const EFFECT = e => hooks.effect ? hooks.effect(e) : fail(`${e.effect}: there is no loop here to carry out effects`);   // the host's handler: exec and call set hooks.effect while they run
export const turn = () => ++TURN, made = { straight: 0, held: 0 };   // made: steps of cells worked out when made, and held
const names = () => Object.assign(new Map(), { b: ++BIRTH });   // a run's names: born now, so a held step worked out later doesn't count them as read
class Held { constructor(it, env) { this.it = it; this.env = env; this.at = ++AT; this.memo = null } get v() { const v = memo(this, () => drive(work(this), EFFECT), this.it), m = this.memo; if (!m.names.length && !m.held.length) this.env = null; return v } }   // read nothing that can change: its names aren't needed again
function* work(h) { const it = h.it, v = yield* chain(it.chain, h.env); hooks.watch?.(it, v, h.env); if (!it.change || it.change.length < 2) return v;   // watch: the editor shows a held step's value once worked out; a change along a path: set in the name's version above
  const [f, fs] = find(h.env, it.change[0]); return yield* setIn(yield* read(f, fs, it), it.change.slice(1), v, it, h.env.depth, h.env) }
function fresh(m) {   // still current: nothing it read has a new version
  if (m.V === VER) return true;
  for (let i = 0; i < m.names.length; i += 3) { const g = m.names[i].get(m.names[i + 1]), f = m.names[i + 2]; if (g !== f && !(g && !(g instanceof Held) && !(f instanceof Held) && 'v' in g && 'v' in f && g.v === f.v)) return false }
  for (let i = 0; i < m.held.length; i += 2) if (m.held[i].memo !== m.held[i + 1] || !fresh(m.held[i + 1])) return false;
  m.V = VER; return true;
}
export const reworked = { n: 0 };   // how many held steps were worked out (the memo rule's tests count them)
function memo(box, go, it) {   // box: a held step (or a lazy field as one cell has it), keeping its memo
  const m = box.memo;
  if (m && (m.fx === TURN || fresh(m))) { if (FR) { FR.held.push(box, m); if (m.fx >= 0) FR.fx = true } return m.v }
  if (box.busy) fail(reads(it), it);
  const fr = { names: [], held: [], fx: false, b0: BIRTH, up: FR }; FR = fr; box.busy = true; reworked.n++; let v;
  try { v = go() } finally { FR = fr.up; box.busy = false }
  box.memo = { v, names: fr.names, held: fr.held, V: VER, fx: fr.fx ? TURN : -1 };
  if (FR) { FR.held.push(box, box.memo); if (fr.fx) FR.fx = true }
  return v;
}
const lazies = new WeakMap();
function* read(f, s, t, depth) {   // a field's value: plain or held (worked out when first read); a held input, worked out once; lazy, worked out in the cell that holds it
  if ('v' in f) return f.v;
  if (f.h) return yield* force(f.h);
  const all = lazies.get(s.names) || lazies.set(s.names, new Map()).get(s.names), box = all.get(f) || all.set(f, {}).get(f);
  return memo(box, () => drive(chain(f.lazy.chain, { names: s.names, up: f.env, depth: deeper(depth ?? s.depth, t) })), f.lazy);
}
// a step of a cell being made, held: a name, a change of one of its names, or a value. Worked out now only where no one
// could tell: a literal; a [ ] (one without | has its own steps held); a name above it in this cell
const plainName = (sc, n) => { for (let s = sc; s; s = s.up) { if (s.self) return; const f = s.names.get(n); if (f) return f instanceof Held || !('v' in f) ? undefined : [f, s.names] } };   // a name holding a plain value, found without running anything
function* hold(s, it) {
  const snap = () => s.snap ??= { names: Object.assign(new Map(s.names), { b: Infinity }), up: s.up, depth: s.depth, fixed: true };   // the names above it
  const ts = it.chain, t = ts[0]; let kept = null;
  if (ts.length === 1 && !it.lazy && !(it.change?.length > 1)) {
    if (t.n !== undefined || t.s !== undefined) kept = { v: t.n ?? t.s };
    else if (t.c && !t.run) kept = { v: yield* make(t.c, t.c.inputs.length || t.c.method ? s : snap()) };
    else if (t.w !== undefined && !t.held) { const f = s.names.get(t.w), p = !f && plainName(s.up, t.w);   // a name above it, or a plain name outside (read now, kept with its version)
      if (f && !(f instanceof Held) && 'v' in f) kept = { v: f.v }; else if (p) { kept = new Held(it, snap()); kept.memo = { v: p[0].v, names: [p[1], t.w, p[0]], held: [], V: VER, fx: -1 } } } }
  if (!it.lazy) { kept ??= new Held(it, snap()); made[kept instanceof Held && !kept.memo ? 'held' : 'straight']++ }
  if (it.change) { const n = it.change[0]; if (!s.names.has(n)) fail(noName(it.change, it, false, near(n, [...s.names.keys()].map(String)), !!find(s.up, n)[0]), it); kept.prev = s.names.get(n); s.names.set(n, kept); s.key = n }   // prev: the step it changed, still run by !
  else if (it.name !== undefined) { if (s.names.has(it.name)) fail(already(it, s.join?.of, !!s.join), it); s.names.set(it.name, kept ?? { lazy: it, env: s.up }); if (!it.lazy) s.key = it.name }
  else { s.names.set(count(s.names) + 1, kept); s.key = undefined }
  if (it.name !== undefined || it.change) s.snap = null;
}
const deeper = (d = 0, t) => d + 1 > LIMIT ? fail(`this goes deeper than ${LIMIT} calls (a recursion that never ends?)`, t) : d + 1;
function* force(h) { if (!('v' in h)) h.v = yield* term(h.t, h.env); return h.v }
function* term(t, sc) {
  if (t.n !== undefined) return t.n;
  if (t.s !== undefined) return t.s;
  if (t.chain) return yield* chain(t.chain, sc);
  if (t.bang) return yield* bang(yield* term(t.bang, sc), t, sc);
  if (t.parts) { let s = ''; for (const [k, p] of t.parts.entries()) s += k % 2 ? show(yield* chain(p, sc)) : p; return s }
  if (t.w !== undefined) { const [f, s] = find(sc, t.w); if (!f) { const m = missingIn(sc, t.w); fail(m ?? unknown(t.w, inReach(sc)), t, !!m) } if (t.held && !f.h) fail(`~${t.w}: ${t.w} isn't a held input`, t);
    if (s.self) return yield* getField(s.self.cell, { f, kind: 'cell', kc: s.kc }, t, sc);   // a word of the cells' words, named in a gene's word: on the same cell
    return yield* read(f, s, t, sc.depth) }
  if (t.run) { const s = { names: names(), up: sc, through: true, depth: sc.depth }, last = yield* steps(t.c, s), it = t.c.items.at(-1);   // ( … ) gives its last step's value
    if (last === undefined) fail('this cell gives no value', t); return it.name === undefined && !it.change && last?.fn ? yield* run(last.fn, last.env, undefined, last, t, sc) : last }   // (f): f sent no message
  return yield* make(t.c, sc);
}
function* make(d, sc) {   // a [ ] written as a value: a function, a method, or a cell whose steps are held
  if (d.inputs.length) return { fn: d, env: sc };
  if (d.method) return { m: d, env: sc };
  const s = { names: new Map(), up: sc, depth: sc.depth, held: true }; yield* steps(d, s); return s.key === undefined ? { f: s.names } : { f: s.names, last: s.key };   // x! gives its last step
}
const every = f => [...f.values()].flatMap(x => { const o = []; for (; x; x = x.prev) if (x instanceof Held) o.push(x); return o }).sort((a, b) => a.at - b.at).forEach(x => x.v);   // x! runs every held step, in order, as ( … ) does
function* bang(v, t, sc) {   // x! : a cell's value, its last step's (a value step's: its last numbered field); a function's, called with no message
  if (v?.t) v = yield* force(v);
  if (isCell(v)) { if (v.stored) fail(unordered, t); const named = v.last !== undefined, k = named ? v.last : count(v.f); if (!named && !k) fail('this cell gives no value', t);
    every(v.f); v = yield* read(v.f.get(k), { names: v.f, depth: sc.depth }, t); if (named) return v }   // a name made or changed last gives its value, as in ( … )
  return v?.fn ? yield* run(v.fn, v.env, undefined, v, t, sc) : v;
}
// a cell's steps, in order, each kept: a name (an error if it's this cell's already), a change (:=), or a value (the next
// numbered field). Gives the last value. A host may ask to go on past a failed step (keepGoing) or give a step's value (seed).
function* steps(d, s) {
  let last; s.key = undefined;   // key: the last step's name, when it wasn't a value
  for (const it of d.items) {
    if (s.held) { yield* hold(s, it); continue }
    if (hooks.pause?.(it)) yield STEP; hooks.step?.(it);
    try {
      const seeded = s.seed?.(it);
      if (it.change) { last = yield* assign(s, it.change, yield* chain(it.chain, s), it); s.key = it.change[0]; continue }   // a change gives what it changed
      if (it.name !== undefined) { const v = it.lazy ? undefined : seeded !== undefined ? seeded : yield* chain(it.chain, s);
        yield* bindIn(s, it, v); if (!it.lazy) { hooks.watch?.(it, v, s); last = v; s.key = it.name } continue }   // a name made gives its value
      last = seeded !== undefined ? seeded : yield* chain(it.chain, s); s.names.set(count(s.names) + 1, { v: last }); s.key = undefined; hooks.watch?.(it, last, s);
    } catch (e) { if (!s.keepGoing || !(e instanceof Fail)) throw e; s.errors.push([it, e]) }
  }
  return last;
}
function* bindIn(s, it, v) {   // x : v makes x here and gives v
  if (s.names.has(it.name)) fail(already(it, s.join?.of, !!s.join), it);
  s.names.set(it.name, it.lazy ? { lazy: it, env: s.up } : { v }); return v;
}
// x := v, or a path (rfi status := v): in this cell, through round brackets, or in the cell a method got its message as
function* assign(s, path, v, t, back) {   // back: a method's change going back through a name (no := written)
  let x = s;
  for (; x && !x.fixed; x = x.through ? x.up : !x.holder && x.up?.holder ? x.up : null) {
    const f = x.names.get(path[0]); if (!f) continue; VER++;
    const nv = path.length > 1 ? yield* setIn(yield* read(f, x, t), path.slice(1), v, t, x.depth, s) : v;
    if (x.holder) { const f = new Map(x.names).set(path[0], { v: nv }); x.names = f; x.holder.cell = like(x.holder.cell, f); x.holder.changed = true; return x.holder.cell }   // a changed copy, given
    x.names.set(path[0], { v: nv }); return nv;
  }
  fail(noName(path, t, back, near(path[0], inReach(s)), !!x && !!find(x, path[0])[0]), t);   // x: a held step's names above it, which a change never reaches past
}
function* setIn(c, [k, ...rest], v, t, depth, sc) {   // a step of the path that isn't a field: the number its name holds, as in reading
  if (isCell(c) && !c.f.has(k) && typeof k === 'string') { const [f, fs] = find(sc, k); const n = f && (yield* read(f, fs, t)); if (typeof n === 'number' && c.f.has(n)) k = n }
  if (!isCell(c) || !c.f.has(k)) fail(`${brief(c)} has no field ${k} to change`, t);
  return like(c, new Map(c.f).set(k, { v: rest.length ? yield* setIn(yield* read(c.f.get(k), { names: c.f, depth }, t), rest, v, t, depth, sc) : v }));
}
// strictly left to right: x y is x's field y if it has one (its own, else its kind's, from where it's used), else y's value
// sent to x. A method's changed cell goes back to the name or path the message came through; the line gives its final value.
const NO = {}, plain = (t, sc) => { if (t.n !== undefined) return t.n; if (t.s !== undefined) return t.s;   // a literal or a plain name: no generator needed
  if (t.w !== undefined && !t.held) { const [f, s] = find(sc, t.w); if (f && 'v' in f && !s.self) return f.v } return NO };
function* chain(ts, sc) {
  let v = plain(ts[0], sc); if (v === NO) { const f = ts.length > 1 && ts[0].w !== undefined && find(sc, ts[0].w)[0]; v = f?.h ?? (yield* term(ts[0], sc)) }   // a held input stays held as a receiver
  let path = ts[0].w !== undefined && !ts[0].held ? [ts[0].w] : null;
  for (let i = 1; i < ts.length; i++) {
    const t = ts[i];
    if (v?.t) {   // a held cell: #count and a number pick from it without working the rest out
      const lit = v.t.c && !v.t.run && !v.t.c.inputs.length;
      if (lit && t.w === '#count') { bareStep(v.t.c); v = v.t.c.items.filter(it => it.name === undefined && !it.change).length; path = null; continue }
      const k = lit && !(t.w !== undefined && field({ f: new Map() }, t.w, sc)) ? yield* term(t, sc) : undefined;
      if (typeof k === 'number') { v = yield* pick(v, k, t, sc); path = null; continue }
      v = yield* force(v); if (k !== undefined) { v = yield* send(v, k, t, sc); path = null; continue } }
    const x = t.w !== undefined && !t.held ? field(v, t.w, sc) : null; let r;
    if (x) { r = x.own && 'v' in x.f && !x.f.v?.fn && !x.f.v?.m && !x.f.v?.host ? x.f.v : x.kind && x.f.v?.host && !x.f.v.now ? { ...x.f.v, recv: v, of: path?.join(' ') } : yield* getField(v, x, t, sc); if (!(r instanceof Changed)) { if (!(x.own && r?.recv === v)) path = path && x.own && !x.f.lazy ? [...path, t.w] : null; v = r; continue } }
    else {
      if (t.w !== undefined && !t.held && !find(sc, t.w)[0]) fail(v?.fn || v?.host ? unknown(t.w, inReach(sc)) : nofield(v, t.w, sc), t);   // a word waiting for its message: the name is what's wrong
      let m; if (t.held) { const [f] = find(sc, t.w); if (!f?.h) fail(`~${t.w}: ${t.w} isn't a held input`, t); m = holds(v) ? f.h : yield* force(f.h) }
      else if (holds(v)) m = { t, env: sc }; else { m = plain(t, sc); if (m === NO) m = yield* term(t, sc) }
      if (v?.host) { r = v.host(v.recv, m, t, sc); if (r?.next) r = yield* r } else r = yield* send(v, m, t, sc); if (!(r instanceof Changed)) { path = path && isCell(v) && typeof m === 'number' ? [...path, m] : null; v = r; continue }
    }
    if (path) { yield* assign(sc, path, r.cell, t, true); v = r.value !== undefined ? r.value : r.cell }   // the change goes back where it came from
    else if (r.value !== undefined) fail('this change is never kept: send the message through a name', t);
    else v = r.cell;
    if (r.value !== undefined) path = null;
  }
  return v?.t ? yield* force(v) : v;
}
const holds = v => typeof v === 'boolean' || !!(v?.fn?.inputs.some(x => x.held) || v?.host?.held);   // takes its message unworked
function kindCell(v, sc) { const k = 'literal-' + kindOf(v), [f, s] = find(sc, k); return f && 'v' in f ? f.v : G.names.get(k).v }
function field(v, name, sc) {
  if (isCell(v)) { if (name === '#count') return { count: true }; const f = v.f.get(name); if (f) return { f, own: true } }
  const kc = kindCell(v, sc), f = kc.f.get(name); return f ? { f, kind: kindOf(v), kc } : null;
}
// a gene's word: a word of the cells' words (found where it's used) not written in a literal- cell's own, sent to a cell
const gene = (v, x) => x.kind === 'cell' && isCell(v) && !x.f.v?.host && !x.f.v?.m && !(x.f.lazy ? x.f.lazy.whole : x.f.v?.fn?.whole) && (!!x.f.lazy || !!x.f.v?.fn);
const layer = (kc, self, gene, env) => ({ names: kc.f, kc, self, gene, up: { names: new Map([['cell', { get v() { return self.cell } }]]), up: env } });
function missingIn(sc, w) { for (let s = sc; s; s = s.up) if (s.self) return needs(s.gene, w, s.self.cell) }   // a name a gene's word reads that the cell hasn't
function* getField(v, x, t, sc) {
  if (x.count) return count(v.f);
  if (x.own) { if (x.f.lazy) return yield* read(x.f, { names: v.f, depth: sc.depth }, t);   // worked out inside the cell that was asked
    const w = x.f.v ?? (yield* read(x.f, { names: v.f, depth: sc.depth }, t));
    if (w?.fn || w?.host) return { ...w, recv: v };   // a method: it will run inside v, with v's fields as its names
    if (w?.m) return yield* run(w.m, w.env, undefined, { recv: v }, t, sc);
    return w }
  if (gene(v, x)) {   // a gene's word: it runs inside the cell (its fields are names), then the words cells answer, on it, then cell
    const w = x.f.v, kin = { kc: x.kc, gene: t?.w };
    if (x.f.lazy) { const go = chain(x.f.lazy.chain, { names: v.f, up: layer(x.kc, { cell: v }, t?.w, x.f.env), depth: deeper(sc.depth, t) });
      if (!x.f.lazy.u?.lib || !t?.u || t.u.lib) return yield* go; try { return yield* go } catch (e) { throw across(e, { word: t.w, example: x.f.lazy.example }, t) } }
    return { ...w, recv: v, ...kin } }
  const word = x.kind, f = x.f;   // a kind's word: the value itself goes by the kind's name (number, text, boolean, cell)
  if (f.lazy) { const go = chain(f.lazy.chain, { names: new Map([[word, { v }]]), up: f.env, depth: deeper(sc.depth, t) });
    if (!f.lazy.u?.lib || !t?.u || t.u.lib) return yield* go; try { return yield* go } catch (e) { throw across(e, { word: t.w, example: f.lazy.example }, t) } }
  const w = f.v;
  if (w?.fn) return { ...w, whole: [word, v] };
  if (w?.host) { if (!w.now) return { ...w, recv: v }; const r = w.host(v, undefined, t, sc); return r?.next ? yield* r : r }
  return w;
}
function* send(v, m, t, sc) {
  if (typeof v === 'boolean') return yield* pick(m, v ? 1 : 2, t, sc);   // true gives the first field of the cell sent, false the second
  if (v?.fn) return yield* run(v.fn, v.env, m, v, t, sc);
  if (v?.host) { const r = v.host(v.recv, m, t, sc); return r?.next ? yield* r : r }
  if (v?.m) fail('a method runs when it is sent to its cell: write cell method', t);
  if (isCell(v)) { if (typeof m === 'number') { const f = v.f.get(m); if (!f) fail(`${brief(v)} has no field ${m}`, t); return yield* read(f, { names: v.f, depth: sc.depth }, t) }
    fail(t.w !== undefined ? nofield(v, t.w, sc) : typeof m === 'string' && v.f.has(m) ? `${brief(v)} was sent the text ${brief(m)}: a text never names a field; write ${m}, without quotes` : `a cell is sent a number, to give that field; ${brief(v)} was sent ${brief(m)}`, t) }
  fail(t.w !== undefined ? nofield(v, t.w, sc) : `${brief(v)} takes no message`, t);
}
function* pick(m, k, t, sc) {   // a held [a, b] gives one field and works out only that one
  if (m?.t?.c && !m.t.run && !m.t.c.inputs.length) { let n = 0; bareStep(m.t.c);
    for (const it of m.t.c.items) if (it.name === undefined && !it.change && ++n === k) return yield* chain(it.chain, { names: names(), up: m.env, depth: sc.depth, through: true });
    fail(`${k === 1 ? 'true' : 'false'} picks field ${k}, and this cell has ${n}: give it [when true, when false]`, t) }
  const c = m?.t ? yield* force(m) : m; if (!isCell(c) || !c.f.has(k)) fail(`true and false pick a field of the cell sent to them: send [this, that]`, t);
  return yield* read(c.f.get(k), { names: c.f, depth: sc.depth }, t);
}
// a call: a new cell (a run) holds the message's names and the body's steps; it gives its last value. Run as a method, its
// names are the receiving cell's fields; a change to one makes a changed copy, given back as Changed.
function* run(d, env, m, callee, t, sc) {
  if (d.u?.lib && t?.u && !t.u.lib) { try { return yield* run1(d, env, m, callee, t, sc) } catch (e) { throw across(e, d, t) } }   // the writer's step sends to the library
  return yield* run1(d, env, m, callee, t, sc);
}
function* run1(d, env, m, callee, t, sc) {
  let up = env, holder = null;
  if (callee.recv) { holder = { cell: callee.recv, changed: false }; up = { names: callee.recv.f, up: callee.kc ? layer(callee.kc, holder, callee.gene, env) : env, holder, depth: sc.depth } }
  else if (callee.whole) up = { names: new Map([[callee.whole[0], { v: callee.whole[1] }]]), up: env };
  const s = { names: names(), up, depth: deeper(sc.depth, t) };
  yield* unpack(d, m, s, t);
  const last = yield* steps(d, s);
  if (holder?.changed) return new Changed(holder.cell, last === holder.cell ? undefined : last);   // ending in a change to the cell that got it: that cell
  if (last === undefined) fail('this gives no value', t);
  return last;
}
function* unpack(d, m, s, t) {   // one name takes the message; several take the fields of the cell sent, by name or position
  const ins = d.inputs; let given;
  if (ins.length === 1) given = [m === undefined ? undefined : m?.t ? m : { v: m }];
  else if (m?.t?.c && !m.t.run && !m.t.c.inputs.length) {   // a [ ] written in place: its fields stay unworked until used
    const named = new Map(), pos = []; for (const it of m.t.c.items) (it.name !== undefined ? named.set(it.name, it) : pos.push(it));
    let k = 0; given = ins.map(x => { const it = named.get(x.name) ?? pos[k++], c = it?.chain;
      return !it ? undefined : c.length === 1 && c[0].held ? (find(m.env, c[0].w)[0]?.h ?? fail(`~${c[0].w}: ${c[0].w} isn't a held input`, c[0])) : { t: { chain: c }, env: m.env } });   // ~x passes x on, still held
  } else { const c = m?.t ? yield* force(m) : m; if (m !== undefined && !isCell(c)) fail(`this takes ${ins.map(x => x.name).join(', ')}: send it a cell`, t);
    let k = 1; given = []; for (const x of ins) { const f = c?.f.get(x.name) ?? c?.f.get(k++); given.push(f && { v: yield* read(f, { names: c.f, depth: s.depth }, t) }) } }
  for (const [k, x] of ins.entries()) {
    let h = given[k];
    if (!h) { if (!x.dflt) fail(missing(d, x.name, m), t); h = { t: { chain: x.dflt }, env: s } }
    s.names.set(x.name, x.held ? { h } : { v: yield* force(h) });
  }
}

// ---- Canonical text, = and the core's words ----
const quote = s => '"' + s.replace(/[\\"{}]/g, c => '\\' + c).replace(/\n/g, '\\n') + '"';
export function show(v, inner, canon, quiet) {   // a value as Sprout text; canon: named fields in order, for = and the hash; quiet: a held step not yet worked out shows as written
  if (typeof v === 'number') return String(+v.toPrecision(15));
  if (typeof v === 'string') return inner ? quote(v) : v;
  if (typeof v === 'boolean' || v == null) return String(v);
  if (v.fn || v.m) return (v.fn || v.m).text;
  if (v.host) return v.host.name || v.name || '[a word of the host]';
  if (v.t) return '[held]';
  const n = count(v.f), keys = [...v.f.keys()].filter(k => !(typeof k === 'number' && k >= 1 && k <= n));
  if (canon) keys.sort((a, b) => String(a) < String(b) ? -1 : 1);
  const val = f => quiet && f instanceof Held && !f.memo ? f.it.text : show(f.v, 1, canon, quiet), one = (k, f) => f.lazy ? `~${k} : ${f.lazy.text}` : `${k} : ${val(f)}`;
  return `[${[...Array.from({ length: n }, (_, i) => v.f.get(i + 1).lazy ? v.f.get(i + 1).lazy.text : val(v.f.get(i + 1))), ...keys.map(k => one(k, v.f.get(k)))].join(', ')}]`;
}
const brief = v => { const s = show(v, 1, 0, 1); return s.length > 60 ? s.slice(0, 59) + '…' : s };
const nofield = (v, w, sc) => noField(brief(v), v, w, [...(isCell(v) ? v.f.keys() : []), ...kindCell(v, sc).f.keys()], kindCell(0, sc).f.has(w));
function inReach(sc) { const out = []; for (let s = sc; s; s = s.up) out.push(...s.names.keys()); return out }   // the names an unknown one may have meant
export const same = (a, b) => a === b || (typeof a === 'number' && typeof b === 'number' ? show(a) === show(b) : typeof a === 'object' && typeof b === 'object' && show(a, 1, 1) === show(b, 1, 1));   // identity is content (numbers to 15 digits; functions: their text)
export const word = (name, fn, o = {}) => ({ host: fn, name, ...o });
const num = (m, t, w) => typeof m === 'number' ? m : fail(`${w} takes a number, not ${brief(m)}`, t);
const txt = (m, t, w) => typeof m === 'string' ? m : fail(`${w} takes a text, not ${brief(m)}`, t);
const cellOf = (m, t, w) => isCell(m) && !m.fn ? m : fail(`${w} takes a cell, not ${brief(m)}`, t);
const cmp = (w, ok, f) => word(w, (l, m, t) => f(l, ok(m, t, w)));
const eq = { '=': word('=', (l, m) => same(l, m)), '!=': word('!=', (l, m) => !same(l, m)) };
const order = ok => Object.fromEntries([['<', (a, b) => a < b], ['>', (a, b) => a > b], ['<=', (a, b) => a <= b], ['>=', (a, b) => a >= b]].map(([w, f]) => [w, cmp(w, ok, f)]));
export const fields = o => ({ f: new Map(Object.entries(o).map(([k, v]) => [k, { v }])) });
// x .. y: [x, y] is exactly [x] .. [y]. A cell written in place on the right runs its steps after x's, on a copy of x's
// names (they see them; a name x has already is an error, := changes it); a cell already made adds its fields after x's
// (a name in both an error). It takes its message held, so a cell written in place is never made on its own.
function* joinHeld(l, m, t, of) {
  if (!(m.t.c && !m.t.run && !m.t.c.inputs.length)) return joinCells(l, yield* force(m), t);
  const s = { names: new Map(l.f), up: m.env, depth: m.env.depth, held: true, join: { of } }; yield* steps(m.t.c, s); return joinedSteps(l, m.t.c, s);
}
const joinCells = (l, m, t) => { const r = cellOf(m, t, '..'), n = count(l.f), k = count(r.f), f = new Map(l.f);
  for (const [key, x] of r.f) { const num = typeof key === 'number' && key >= 1 && key <= k; if (!num && f.has(key)) fail(inBoth(key), t); f.set(num ? n + key : key, x) } return joined(l, r, n, f) };
export const join = word('..', function (l, m, t) { cellOf(typeof l === 'string' ? {f: new Map()} : l, t, '..'); return typeof l === 'string' ? (m?.t ? (function* () { return l + show(yield* force(m)) })() : l + show(m)) : m?.t ? joinHeld(l, m, t, this?.of) : joinCells(l, m, t) });   // a text: what's on the right shown after it
join.host.held = true;   // takes its message held
const kinds = {
  number: { ...eq, ...order(num), ...Object.fromEntries([['+', (a, b) => a + b], ['-', (a, b) => a - b], ['*', (a, b) => a * b], ['/', (a, b) => a / b]].map(([w, f]) => [w, cmp(w, num, f)])),
    floor: word('floor', l => Math.floor(l), { now: true }), sqrt: word('sqrt', l => Math.sqrt(l), { now: true }) },
  text: { ...eq, ...order(txt), '..': join, count: word('count', l => l.length, { now: true }),
    split: word('split', (l, m, t) => list(l.split(txt(m, t, 'split')))) },
  boolean: { ...eq },
  cell: { ...eq, '..': join, join: word('join', (l, m, t) => Array.from({ length: count(l.f) }, (_, i) => show(l.f.get(i + 1).v)).join(txt(m, t, 'join'))),
    pairs: word('pairs', (l, m, t) => list(order1(l.f).map(k => list([k, drive(read(l.f.get(k), { names: l.f, depth: 0 }, t))]))), { now: true }),
    'from-pairs': word('from-pairs', (l, m, t) => fromPairs(l, t), { now: true }) },
};
const asName = k => typeof k === 'string' && /^[^\s[\]():,|"~{}]+$/.test(k) && !/^-?\d/.test(k);   // a text that reads back as a name
// pairs: a cell's fields as [key, value]: the numbered ones in order, then the rest in name order (as = and the hash see them)
const order1 = f => { const n = count(f), rest = [...f.keys()].filter(k => !(typeof k === 'number' && k >= 1 && k <= n)).sort((a, b) => String(a) < String(b) ? -1 : 1); return [...Array.from({ length: n }, (_, i) => i + 1), ...rest] };
function fromPairs(l, t) {   // the other way: each [key, value] a field; a key is a text that reads as a name, or a whole number from 1
  const f = new Map();
  for (let i = 1; i <= count(l.f); i++) { const p = l.f.get(i).v, k = isCell(p) && count(p.f) === 2 ? p.f.get(1).v : fail(`from-pairs takes [key, value] pairs, not ${brief(p)}`, t);
    if (!asName(k) && !(Number.isInteger(k) && k >= 1)) fail(`from-pairs: ${brief(k)} can't name a field (a text that reads as a name, or a whole number from 1)`, t);
    if (f.has(k)) fail(`from-pairs: ${brief(k)} is there twice`, t); f.set(k, { v: p.f.get(2).v }) }
  return { f };
}
export const list = vs => ({ f: new Map(vs.map((v, i) => [i + 1, { v }])) });
for (const k in kinds) G.names.set('literal-' + k, { v: fields(kinds[k]) });
for (const [k, v] of Object.entries({ true: true, false: false, print: word('print', (l, m) => (hooks.log(show(m)), m)), fail: word('fail', (l, m, t) => fail(show(m), t, true)) })) G.names.set(k, { v });

// ---- For hosts: run a file (a cell made from its steps) to the end, answering effects; values to and from JavaScript ----
export function drive(g, effect = EFFECT) {
  for (let r = g.next(); ; ) { if (r.done) return r.value; if (r.value !== STEP && FR) FR.fx = true; r = g.next(r.value === STEP ? undefined : effect(r.value)) }
}
export function start(d, up = G, o = {}) { const s = { names: new Map(), up, depth: 0, keepGoing: o.keepGoing, errors: [], seed: o.seed }; return [s, steps(d, s)] }
export function exec(d, up = G, o = {}) { const [s, g] = start(d, up, o); let last; const was = hooks.effect; if (o.effect) hooks.effect = o.effect;   // the generators run out of JavaScript's stack before the limit: the same error
  try { last = drive(g) } catch (e) { if (e instanceof RangeError) fail(`this goes deeper than ${LIMIT} calls (a recursion that never ends?)`, { line: 1 }); throw e } finally { hooks.effect = was }
  return { cell: { f: s.names }, last, errors: s.errors, scope: s } }
export const scope = (c, up = G) => ({ names: c.f, up, depth: 0 });
export const get = (c, name, up = G) => { const sc = scope(c, up), x = field(c, name, sc); return x ? drive(getField(c, x, null, sc)) : undefined };
export const calling = (fn, m, up = G) => send(fn, m, { line: 0 }, { names: new Map(), up, depth: 0 });   // a call a host can pause
export const call = (fn, m, up = G, effect) => { const was = hooks.effect; if (effect) hooks.effect = effect; try { return drive(calling(fn, m, up)) } finally { hooks.effect = was } };
export const define = (c, name, v) => { VER++; c.f.set(name, { v }) };
export function toJS(v) {
  if (!isCell(v)) return typeof v === 'object' ? null : v;
  const n = count(v.f), parts = Array.from({ length: n }, (_, i) => toJS(v.f.get(i + 1).v)), named = [...v.f].filter(([k]) => !(typeof k === 'number' && k <= n));
  if (!named.length) return parts; const o = {}; for (const [k, f] of named) if ('v' in f) o[k] = toJS(f.v); if (n) o.$ = parts; return o;
}
export function fromJS(x) {
  if (x == null) return false; if (typeof x !== 'object') return x;
  if (Array.isArray(x)) return list(x.map(fromJS));
  const c = list((x.$ || []).map(fromJS)); for (const k in x) if (k !== '$') c.f.set(k, { v: fromJS(x[k]) }); return c;
}
