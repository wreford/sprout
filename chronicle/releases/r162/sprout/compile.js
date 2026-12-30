// Sprout 2.0's compiler: each cell written becomes JavaScript the first time it is made or sent a message (new Function),
// and that code is kept and run directly. It gives the referee's results (2/sprout/tests.js checks every program on both).
// A run started by the loop can stop between its own steps (one level deep) and go on in a later turn: open() and
// advance(). A step that sends a message runs to the end. A wait anywhere throws, and the loop runs the run again from
// the top (2/host). A send in tail position goes no deeper on JavaScript's stack, but counts toward the depth limit (decision 96).
import { Fail, fail, load, deeper, peak, outOfStack, LIMIT, across, noField, unknown, missing, near, bareStep, like, joined, unordered, already, inBoth, joinedSteps, needs, reads, noName, noChange, arithmetic, unsure, unsureRight, unsureTest, ARITH, waiting, idle, noFields, notNumber } from './read.js';
import { H, Hold, memo, track, place, rebind, top, every, lazyOf, valOf, effected, changed, wordsOf, early, settle, ended, named, DEAD, mutableOf, methodsIn, slotOf, stepWords, usesAny, readsAny, cellReadsAny, NOTHING, ABORT, turn, made, reworked } from './hold.js';
export { turn, made, reworked };
export { Fail, fail, load, unsure };
export const hooks = { log: s => console.log(s), watch: null, step: null, effect: null, seed: null };   // seed: the page's seed, given by the host (page-seed; 2026 when none)   // effect: a host's handler for effects
export { LIMIT };
// a cell's fields in memory: the numbered ones (1 to n, no gap) in an array, the named ones in a Map, made only when there
// are some. Copies share the array: a cell made by adding past the end of another (x .. [item]) adds to the same array
// when nothing has added past that end yet, so the older cell, which reads only its own n, never sees it. Changing a
// numbered field a copy shares copies the array first. Answers, = and the canonical text are the same as with one Map.
export class Fields {
  constructor(a = [], n = a.length, m = null) { this.a = a; this.n = n; this.m = m; this.lazyScan = undefined }
  get(k) { return typeof k === 'number' && k >= 1 && k <= this.n && k % 1 === 0 ? this.a[k - 1] : this.m?.get(k) }
  has(k) { return this.get(k) !== undefined }
  set(k, x) {
    this.lazyScan = undefined; // an actual changed field invalidates only this immutable version
    if (typeof k === 'number' && k % 1 === 0 && k >= 1 && k <= this.n + 1) {
      if (k <= this.n || this.a.length !== this.n) this.a = this.a.slice(0, this.n);   // shared: copied before it changes
      this.a[k - 1] = x; if (k > this.n) { this.n++; this.m?.delete(k); for (let j; this.m?.has(j = this.n + 1);) { this.a.push(this.m.get(j)); this.m.delete(j); this.n++ } } return this }
    (this.m ??= new Map()).set(k, x); return this;
  }
  copy() { return new Fields(this.a, this.n, this.m && new Map(this.m)) }
  get size() { return this.n + (this.m ? this.m.size : 0) }
  *keys() { for (let i = 1; i <= this.n; i++) yield i; if (this.m) yield* this.m.keys() }
  *[Symbol.iterator]() { for (let i = 1; i <= this.n; i++) yield [i, this.a[i - 1]]; if (this.m) yield* this.m }
}
class Names extends Fields { constructor(mut) { super(); this.run = 1; this.mut = mut; this.pend = null; this.blank = null } }   // b: when it was made (a held step doesn't count names made while it is worked out as read)   // a run's names: which can get new versions, and the held steps waiting for it to end
export const isCell = v => v instanceof Object && v.f instanceof Fields;
export const count = f => f.n;   // #count: from 1 to the first gap
const kindOf = v => typeof v === 'number' ? 'number' : typeof v === 'string' ? 'text' : typeof v === 'boolean' ? 'boolean' : 'cell';
class Changed { constructor(cell, value) { this.cell = cell; this.value = value } }   // a method's changed cell, and its final value
class Tail { constructor(fn, m, at) { this.fn = fn; this.m = m; this.at = at } }   // a send in tail position, made by the run that holds it
export const G = { names: new Fields(), up: null, depth: 0 }; G.names.b = Infinity;
// ---- strategies: each construct the compiler handles can be done more than one way, all giving the same answers (the
// referee judges: tests.js runs every combination). use says which one runs; choose() changes it and forgets the code made.
export const STRATEGIES = {
  run: { steps: "a run's steps one at a time, each chain its own function", written: "a run's steps in one function, names read from its cell",
    vars: "a run's names as plain JavaScript variables, its cell built only when something needs it" },
  branch: { send: 'if (test) [a, b]: if sent its test, then the answer sent the cell', inline: 'if (test) [a, b]: the branch picked and worked out in place' },
  sum: { send: 'a + b: the word + sent', inline: 'a + b: worked out straight when + is the core\'s' },
  words: { sprout: "each, keep, fold, take, drop, sort, times: the library's Sprout", js: 'each, keep, fold, take, drop, sort, times: plain JavaScript underneath' },
  join: { copy: 'x .. [item]: the cell copied', shared: 'x .. [item]: added past the end of a shared array' },
  kinds: { walk: "a kind's words: looked for in every place out from here", skip: "a kind's words: places that can't hold one skipped" },
  field: { look: "x y: y looked for as x's field, else its value sent to x", slot: "x y: x's own field y read straight, after a quick check (else looked for)" },
  send: { look: 'f [a, b]: the message worked out and sent through the general send', direct: 'f [a, b]: when f is a cell with |, the message worked out here and f called straight' },
  held: { read: 'a step of a cell worked out when first read', early: 'a step of a cell worked out as it is made, kept held when that would fail or send an effect (then worked out, or failing, when read)' },
  memo: { off: 'every call worked out', on: "a pure word's answer remembered for the same message (decision 99)" },
  query: { load: "a kind's records all read, then kept, sorted and totalled in Sprout", sql: 'keep, sort, #count and sum-by over stored records worked out in SQLite when they translate exactly (decision 100)' },
  numbers: { js: 'a run over numbers: JavaScript, as everything else', wasm: 'a run over numbers and cells of numbers that a page starts, or a library word: written as WebAssembly in the page (wasm.js, loaded first), else JavaScript' },
};
export const use = { held: 'early', run: 'vars', branch: 'inline', sum: 'inline', words: 'js', join: 'shared', kinds: 'skip', field: 'slot', send: 'direct', numbers: 'js', memo: 'on', query: 'load' };   // query sql: built and tested, off until the owner takes it up again (decision 100)
export const ext = { wasm: null };   // wasm.js puts itself here when loaded
let E = 0;   // the code made so far is for this choice
export function choose(o) { for (const k in o) if (!STRATEGIES[k]?.[o[k]]) throw new Error(`no strategy ${k}: ${o[k]}`);
  if (o.numbers === 'wasm' && !ext.wasm) throw new Error('the numbers strategy wasm needs 2/sprout/wasm.js loaded first'); const RUNTIME = ['numbers', 'memo', 'query'];   // read as code runs, so the code made stays (Bloom chooses numbers for each group of creatures every turn)
  const remake = Object.keys(o).some(k => use[k] !== o[k] && !RUNTIME.includes(k)); Object.assign(use, o); if (remake) { E++; code = new WeakMap() } }
const litFrees = new WeakMap(), litFree = c => { let r = litFrees.get(c); if (r === undefined) { r = true; for (const k of c.f.m?.keys() ?? []) if (String(k).startsWith('literal-')) { r = false; break } litFrees.set(c, r) } return r };   // a cell with no kind word of its own: a method run on it can skip it when finding kinds
const NONE = new Fields(); NONE.b = Infinity; NONE.run = 1;   // the names of a place that never has any (a picked field's, a held field's): no Map made for it
// a place's names: its own; in a run, then the fields of the cell its message was sent to (hold), or a kind word's value (whole)
function at(s, n) {
  let f = s.names.get(n); if (f) { if (H.FR !== null) track(s.names, n, f); return [f, s] }
  if (s.hold && (f = s.hold.cell.f.get(n))) return [f, { names: s.hold.cell.f, depth: s.depth }];
  if (s.hold?.kc) { if ((f = s.hold.kc.f.get(n))) return [{ v: getField(s.hold.cell, { f, kind: 'cell', kc: s.hold.kc }, { w: n }, s) }, s]; if (n === 'cell') return [{ v: s.hold.cell }, s] }   // in a gene's word: the cells' words, on the same cell, then the cell
  if (s.whole && s.whole[0] === n) return [s.whole[2] ??= { v: s.whole[1] }, s];
}
const find = (sc, n) => { for (let s = sc; s; s = s.up) { const r = at(s, n); if (r) return r } return [] };
// where the compiler found a name: D places out (or past the source's F places, in the host's), and which places on the
// way can hold it at run time though the code doesn't say so (runs: the receiving cell's fields, a kind word's value).
// The run goes straight there; a name not bound there yet (an earlier step) is looked for further out, as before.
function resolve(ctx, w) { const dyn = new Set(); let d = 0; for (let f = ctx; f; f = f.up, d++) { if (f.names.has(w)) return { key: w, D: d, dyn }; if (f.run) dyn.add(d) } return { key: w, D: -1, F: d, dyn } }
let defines = 0;
function lk(s, x) {
  if (!x.F && x.D < 0) return host(s, x);
  for (let d = 0, sc = s; ; d++, sc = sc.up) {
    if (d === 0 || d === x.D || x.dyn.has(d)) { const r = at(sc, x.key); if (r) return r }
    if (d === x.D) return find(sc.up, x.key);
    if (x.D < 0 && d === x.F - 1) return host(sc.up, x);
  }
}
function host(sc, x) { if (x.top === sc && x.ep === defines) { const [f, s] = x.hit; if (H.FR && s.names.get(x.key) === f) track(s.names, x.key, f); return x.hit } const r = find(sc, x.key); if (r.length) Object.assign(x, { top: sc, ep: defines, hit: r }); return r }   // the host's names, kept per place
const look = (s, t) => t.own ? [s.names.get(t.w), s] : t.site ? lk(s, t.site) : find(s, t.w);
// before a file runs, each cell written in it learns its place: its names, and whether it is a run
function prepare(d, up) {
  methodsIn(d);   // its methods that change their receiver, known before anything runs
  d.holds = d.inputs.some(x => x.held); d.fast = FAST[d.text]; d.same = d.text === '[x | x]';   // same: a cell that gives its message back, as if does   // a library word with a faster version underneath (only while its text is the library's own)
  const f = { names: new Set([...d.inputs.map(x => x.name), ...d.items.filter(i => i.name !== undefined).map(i => i.name)]), run: d.inputs.length > 0 || !!d.method || !!d.joined || d.items.some(i => i.whole), up };   // a run, the right side of .. (its names are the left's too), or a kind's own cell (its words see the value) from the start; a cell whose step is used as a kind's or a gene's word becomes one when first used so (asWord)
  for (const x of d.inputs) if (x.dflt) placed(x.dflt, f);
  for (const it of d.items) { placed(it.chain, f); if (it.whole) it.word = true }
}
// a cell's step used as a kind's or a gene's word runs with the value's names, or the fields of the cell that answers it,
// in its cell's place: that place holds names known only at run time, so its code is made again knowing that (once)
function asWord(it) { const f = it.chain.ctx; if (!f || it.word) return; f.run = it.word = true;   // its place, and its step's code made again
  const cell = c => { c.varsE = c.genE = -1; for (const x of c.inputs) if (x.dflt) chain(x.dflt); for (const i of c.items) chain(i.chain) };
  const chain = ts => { code.delete(ts); for (const t of ts) { t.site = undefined; if (t.one) code.delete(t.one); if (t.bang) chain([t.bang]); if (t.chain) chain(t.chain); if (t.parts) t.parts.forEach((p, k) => k % 2 && chain(p)); if (t.c) cell(t.c) } };
  chain(it.chain) }
function placed(ts, ctx) {
  ts.ctx = ctx;
  const one = t => { t.ctx = ctx; if (t.bang) one(t.bang); if (t.chain) placed(t.chain, ctx); if (t.parts) t.parts.forEach((p, k) => k % 2 && placed(p, ctx));
    if (t.c) t.run && single(t.c) ? placed(t.c.items[0].chain, ctx) : prepare(t.c, ctx) };
  ts.forEach((t, i) => { if (t.c && !t.run && ts[i - 1]?.w === '..') t.c.joined = true; one(t) });
}
let epoch = 0;   // a kind made again anywhere: the kinds each scope found are looked for again
const setName = (names, k, f) => { if (typeof k === 'string' && k.startsWith('literal-')) epoch++; names.set(k, f) };

// ---- the code: a step's chain as a JavaScript function (s: the scope, tail: is this send the run's last)
const AR = arithmetic(show), OPS = { '+': AR['+'], '-': AR['-'], '*': AR['*'], '/': AR['/'], '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b };
let code = new WeakMap();
// Chronicle AOT experiment: generated JS bodies can be supplied as actual static functions.
// The exact parameter/body tuple is checked, never merely a short hash. Edited code falls
// through to the original compiler. K (AST refs) and R (runtime) are always bound afresh.
const generated = new Map();
export const aotStats = { reused: 0, compiled: 0 };
export let aotTrace = null;
export function traceAot(on = true) { aotTrace = on ? new Map() : null; return aotTrace }
export function registerAot(entries) { for (const [parts, fn] of entries) generated.set(JSON.stringify(parts), fn) }
function compiledFn(...parts) {
  const key = JSON.stringify(parts), hit = generated.get(key);
  if (aotTrace) aotTrace.set(key, parts);
  if (hit) { aotStats.reused++; return hit }
  aotStats.compiled++; return new Function(...parts)
}
const single = c => !c.inputs.length && c.items.length === 1 && c.items[0].name === undefined && !c.items[0].change;   // ( one step ): worked out in place
function compile(ts) {   // strictly left to right; a plain sum or comparison is worked out straight, when the word in scope is the core's
  const K = [], fn = compiledFn('R', 'K', 's', 'tail', `let v, X;\n${chainSrc(ts, K, 'tail')};\nreturn v?.t ? R.force(v) : v`); return (s, tail) => fn(R, K, s, tail);
}
function chainSrc(ts, K, tl, z = 0, o = null) {   // o: a run written with plain variables (vars): its names bound so far, and how many branch places in   // a chain as statements that leave its value in v (X: the path a change goes back to); z: how deep in branches
  const k = t => (K.push(t), `K[${K.length - 1}]`), q = JSON.stringify, v = 'v' + (z || ''), X = 'X' + (z || '');
  if (ts.ctx) for (const t of ts) if (t.w !== undefined) t.site ??= resolve(t.ctx ?? ts.ctx, t.w);
  const jv = t => o && t.w !== undefined && !t.held && t.site?.D === o.off && o.bound.has(t.w) ? '$' + o.names.get(t.w) : null;   // a name bound already, as its variable
  const inl = ts => `(() => { let v${z + 1}, X${z + 1}; ${chainSrc(ts, K, 'false', z + 1, o)}; return v${z + 1}?.t ? R.force(v${z + 1}) : v${z + 1} })()`;   // a chain in this same place, worked out here
  const one = t => t.n !== undefined ? String(t.n) : t.s !== undefined ? q(t.s) : t.bang ? `R.bang(${one(t.bang)}, ${k(t)}, s)`
    : t.parts ? (o ? `(${t.parts.map((p, i) => i % 2 ? `R.text(${inl(p)}, s, ${k(t)})` : q(p)).join(' + ')})` : `R.parts(${k(t)}, s)`)
    : t.chain ? (o ? inl(t.chain) : `R.run1(${k(t)}.chain, s)`) : t.c ? (t.run ? (single(t.c) ? (v => t.c.items[0].chain.length === 1 ? `R.bang1(${v}, ${k(t)}, s)` : v)(o ? inl(t.c.items[0].chain) : `R.run1(${k(t)}.c.items[0].chain, s)`) : `R.round(${k(t)}, s)`) : `R.make(${k(t)}.c, s)`)
    : jv(t) ?? (t.own ? `R.mine(s, ${q(t.w)}, ${k(t)})` : `R.name(s, ${k(t)})`);
  const msg = t => { const x = t.w !== undefined && jv(t); return x ? `, ${x}` : '' };   // a message that is a bound name: its value, given
  const f = ts[0], path = ts.length > 1 && f.w !== undefined && !f.held;
  if (ts[0].w !== undefined) ts[0].site ??= resolve(ts[0].ctx ?? ts.ctx, ts[0].w);
  let body = `${v} = ${path ? (jv(f) ?? (f.own ? `R.mineHead(s, ${q(f.w)}, ${k(f)})` : `R.head(s, ${k(f)})`)) : one(f)}; ${X} = ${path ? `{ p: [${q(f.w)}] }` : 'null'}`;
  for (let i = 1; i < ts.length; i++) {
    const t = ts[i], n = ts[i + 1], last = i === ts.length - 1 ? `, ${tl}` : '';
    if (use.branch === 'inline' && i === 1 && path && t.c && t.run && n && i + 1 === ts.length - 1 && branches(n)) {   // if (test) [a, b]: when if is the library's (it gives its message back), the field true or false picks is worked out here
      const pick = b => `{ const s${z + 1} = s; { const s = { names: R.NONE, up: s${z + 1}, depth: s${z + 1}.depth, through: true${use.kinds === 'skip' ? `, kup: s${z + 1}` : ''} }; let v${z + 1}, X${z + 1}; ${chainSrc(n.c.items[b].chain, K, tl, z + 1, o && { ...o, off: o.off + 1 })}; ${v} = v${z + 1}?.t ? R.force(v${z + 1}) : v${z + 1} } }`;
      body += `;\nif (${v}?.fn?.same && !R.hooks.step) { R.deeper(s.depth, ${k(t)}, ${v}.fn); ${v} = ${one(t)}; ${X} = null;
  if (${v} === true) ${pick(0)} else if (${v} === false) ${pick(1)} else ${v} = R.next(${v}, ${k(n)}, s, ${X}, ${tl}) }
else { ${v} = R.next(${v}, ${k(t)}, s, ${X}); ${v} = R.next(${v}, ${k(n)}, s, ${X}, ${tl}) }`; i++; continue }
    if (use.sum === 'inline' && t.w !== undefined && !t.held && n && (OPS[t.w] || t.w === '=' || t.w === '!=') && (n.n !== undefined || n.s !== undefined || (n.w !== undefined && !n.held) || (n.c && n.run && single(n.c)))) {   // a + (b * c) too: the round worked out only once + is known to be the core's
      body += `;\nif (R.plain(${v}, ${q(t.w)}, s)) { ${v} = R.op(${q(t.w)}, ${v}, ${one(n)}, ${k(n)}, s); if (${X}) ${X}.p = null } else { ${v} = R.next(${v}, ${k(t)}, s, ${X}, false${msg(t)}); ${v} = R.next(${v}, ${k(n)}, s, ${X}, ${i + 1 === ts.length - 1 ? tl : 'false'}${msg(n)}) }`; i++; continue }
    if (use.field === 'slot' && t.w !== undefined && !t.held && !jv(t)) {   // x's own plain field, read straight; anything else looked for as before
      body += `;\n{ const f = ${v} instanceof Object && ${v}.f instanceof R.Fields ? ${v}.f.get(${q(t.w)}) : undefined;
  if (f !== undefined && 'v' in f && !(f.v instanceof Object && (f.v.fn || f.v.m || f.v.host))) { ${v} = f.v; if (${X}?.p) ${X}.p.push(${q(t.w)}) } else ${v} = R.next(${v}, ${k(t)}, s, ${X}, ${last ? tl : 'false'}) }`; continue }
    if (use.send === 'direct' && t.w === undefined && !t.held && (t.c || t.chain || t.n !== undefined || t.s !== undefined || t.parts)) {   // f [a, b]: a cell with | (not a method, not taking its message held) called straight
      body += `;\nif (${v}?.fn && !${v}.recv && !${v}.whole && !${v}.fn.holds) { ${v} = R.direct(${v}, ${one(t)}, ${k(t)}, s, ${last ? tl : 'false'}); ${X} = null } else ${v} = R.next(${v}, ${k(t)}, s, ${X}, ${last ? tl : 'false'})`; continue }
    if (msg(t)) { body += `;\n${v} = R.sendName(${v}, ${k(t)}, s, ${X}, ${last ? tl : 'false'}${msg(t)})`; continue }   // f x, x a name bound here: a plain cell with | called straight
    body += `;\n${v} = R.next(${v}, ${k(t)}, s, ${X}, ${last ? tl : 'false'}${msg(t)})`;
  }
  return body;
}
const branches = t => t.c && !t.run && !t.c.inputs.length && t.c.items.length === 2 && t.c.items.every(it => it.name === undefined && !it.change);   // [a, b], written in place
// ---- a run written out whole: its steps one after another in one function, and the names its own steps bound earlier
// (and its inputs) read straight from its cell. Only while nothing watches steps (a host's step and watch hooks).
function own(ts, seen) {   // the terms of a chain in this same place that name something already bound here
  for (const t of ts) { if (t.w !== undefined && !t.held && seen.has(t.w)) t.own = true; if (t.bang) own([t.bang], seen); if (t.chain) own(t.chain, seen);
    if (t.parts) t.parts.forEach((p, k) => k % 2 && own(p, seen)); if (t.c && t.run && single(t.c)) own(t.c.items[0].chain, seen) }
}
function written(d) {
  const K = [], q = JSON.stringify, seen = new Set(d.inputs.map(x => x.name)); let src = 'let v, X, n = 0, last;';
  d.items.forEach((it, i) => {
    own(it.chain, seen); K.push(it); const at = `K[${K.length - 1}]`, ch = tl => `${chainSrc(it.chain, K, tl)};\nif (v?.t) v = R.force(v)`;
    if (it.change) src += `\n{ ${ch('false')}; last = R.assign(s, ${q(it.change)}, v, ${at}) }`;
    else if (it.name !== undefined) {
      if (seen.has(it.name)) src += `\nR.fail(${q(already(it))}, ${at});`;
      else src += it.lazy ? `\nR.setName(s.names, ${q(it.name)}, { lazy: ${at}, env: s.up });` : `\n{ ${ch('false')}; R.setName(s.names, ${q(it.name)}, { v }); last = v }`;
      seen.add(it.name) }
    else src += `\n{ ${ch(i === d.items.length - 1 ? 'tail' : 'false')}; if (v instanceof R.Tail) return v;${i < d.items.length - 1 ? ` R.idle(v, ${at});` : ''} s.names.set(++n, { v }); last = v }`;
  });
  const fn = compiledFn('R', 'K', 's', 'tail', src + '\nreturn last'); return (s, tail) => fn(R, K, s, tail);
}
// ---- a run with its names as plain JavaScript variables (strategy run: vars). Its cell is a small object whose names a
// closure answers from the variables, and only once they are bound, so a cell made inside it, a branch, a held message
// or a change sent back finds them as before. Runs with held inputs, defaults, := or ~ fields are written the other way.

class VarScope { constructor(up, depth, hold, whole, kup) { this.up = up; this.depth = depth; this.hold = hold; this.whole = whole; this.kup = kup; this.fn = null; this.names = this; this.mut = null; this.pend = null; this.blank = null }
  get(n) { return this.fn(n) } has(n) { return this.fn(n) !== undefined } set(n, f) { this.fn(n, f); return this } *keys() { for (const n of this.all) if (this.fn(n)) yield n } }
VarScope.prototype.run = 1;   // a run's names: able to get new versions until it ends
function vars(d) {
  if (d.inputs.some(x => x.held || x.dflt) || d.items.some(it => it.change || it.lazy)) return null;
  const names = new Map(), all = [...d.inputs.map(x => x.name), ...d.items.filter(it => it.name !== undefined).map(it => it.name)];
  if (new Set(all).size !== all.length) return null;
  all.forEach((w, i) => names.set(w, i));
  const K = [], q = JSON.stringify, o = { names, bound: new Set(d.inputs.map(x => x.name)), off: 0 }, when = new Map(d.inputs.map(x => [x.name, -1]));
  let src = '', at = 0;
  d.items.forEach((it, i) => {
    K.push(it); const at = K.length - 1, ch = tl => `let v, X; ${chainSrc(it.chain, K, tl, 0, { ...o, bound: new Set(o.bound) })};\nif (v?.t) v = R.force(v)`;
    src += `\ni = ${i};`;
    if (it.name !== undefined) { src += `\n{ ${ch('false')}; last = $${names.get(it.name)} = v }`; o.bound.add(it.name); when.set(it.name, i) }
    else src += `\n{ ${ch(i === d.items.length - 1 ? 'tail' : 'false')}; if (v instanceof R.Tail) { i = 1e9; R.ended(s); return v }${i < d.items.length - 1 ? ` R.idle(v, K[${at}]);` : ''} last = v }`;
  });
  const cases = [...names].map(([w, j]) => `case ${q(w)}: ${when.get(w) < 0 ? '' : `if (i <= ${when.get(w)}) return; `}if (f) $${j} = f.v; else return { v: $${j} }; return;`).join('\n    ');
  const ins = d.inputs.length === 1 ? `$0 = m === undefined ? R.missing(d, ${q(d.inputs[0].name)}, m, t) : m?.t ? R.force(m) : m;`
    : `const g = R.gather(d, m, depth, t); ${d.inputs.map((x, j) => `$${j} = g[${j}] ? R.force(g[${j}]) : R.missing(d, ${q(x.name)}, m, t);`).join(' ')}`;
  const body = `const s = R.vscope(d, env, callee, depth), tail = !s.hold; let i = -1, last, ${all.map((_, j) => '$' + j).join(', ')};
s.fn = (n, f) => { switch (n) {
    ${cases} } };
${ins}${src}
i = 1e9; return R.close(s, last, t)`;
  if (globalThis.SPDBG) console.log(d.text, "\n", body);
  const fn = compiledFn('R', 'K', 'd', 'env', 'm', 'callee', 't', 'depth', body); return (env, m, callee, t, depth) => fn(R, K, d, env, m, callee, t, depth);
}
const chainOf = t => t.one ??= Object.assign([t], { ctx: t.ctx });
const runChain = (ts, s, tail) => (code.get(ts) || (code.set(ts, compile(ts)), code.get(ts)))(s, tail);

// ---- holding (2/sprout/hold.js, shared with the referee): a cell's steps held, worked out when read
class Held extends Hold { work() { const it = this.it, sc = this.scope(), v = runChain(it.chain, sc); hooks.watch?.(it, v, sc); if (!it.change || it.change.length < 2) return v;   // watch: the editor shows a held step's value once worked out; a change along a path: set in the version before it
  return setIn(read(this.prev, { names: this.home, depth: sc.depth }, it), it.change.slice(1), v, it, sc.depth, sc) } }
const lazies = new WeakMap();
function read(f, s, t, depth) {   // a field's value: plain or held (worked out when first read); a held input, worked out once; a lazy name of a run
  if ('v' in f) return f.v;
  if (f.h) return force(f.h);
  const all = lazies.get(s.names) || lazies.set(s.names, new Map()).get(s.names), box = all.get(f) || all.set(f, {}).get(f);
  return memo(box, () => runChain(f.lazy.chain, { names: s.names, up: f.env, depth: deeper(depth ?? s.depth, t, f.lazy) }), f.lazy);
}
// a step of a cell being made, held (as the referee's hold); with the strategy held: early, worked out as it is made unless
// that would fail or send an effect (then it stays held, and works out or fails when read, as the referee's)
let found = null;   // where plainName found its name
const plainName = (sc, n) => { for (let s = sc; s; s = s.up) { const f = s.names.get(n); if (f) { found = s.names; return f instanceof Hold || !('v' in f) ? undefined : f } if (s.hold || s.whole) return } };
function hold(s, it) {
  if (it.change && !s.names.has(it.change[0])) fail(noName(it.change, it, false, near(it.change[0], [...s.names.keys()].map(String)), !!find(s.up, it.change[0])[0]), it);
  if (it.name !== undefined && s.names.has(it.name)) fail(already(it, s.join?.of, !!s.join), it);
  const ts = it.chain, t = ts[0]; let kept = null, p;
  if (ts.length === 1 && !(it.change?.length > 1)) {
    if (t.n !== undefined || t.s !== undefined) kept = { v: t.n ?? t.s };
    else if (t.c && !t.run && (t.c.inputs.length || t.c.method || !usesAny(wordsOf(t.c), s.names))) kept = { v: make(t.c, t.c.inputs.length || t.c.method ? s : s.up.blank ??= blank(s.up)) };   // blank: in the cell's place, none of its names
    else if (t.w !== undefined && !t.held && !s.names.has(t.w) && (p = plainName(s.up, t.w))) kept = 'name' }
  if (kept === 'name' && found.mut && !found.mut.has(t.w)) kept = { v: p.v };   // a name its run never changes: its value, plain
  let h = null;
  if (!kept && use.held === 'early' && !it.change && !(s.join ? usesAny(stepWords(it), s.names) : it.reads ??= usesAny(stepWords(it), s.names))) kept = quick(it, s.up.blank ??= blank(s.up), s.up, s.names, s.pos);   // reads: (made, not joined) the names above it are the same every time   // reads no name of its cell: worked out in the names outside, as a plain value where nothing it read can change
  if (!kept && use.held === 'early') { const old = it.change && s.names.get(it.change[0]); h = new Held(it, s.up, s.names, s.pos, old ? slotOf(old) : s.pos, old || undefined); const r = firm(h); if (r !== h) kept = r }
  const k = place(s, it, kept === 'name' ? null : kept, (pos, slot, prev) => h ?? new Held(it, s.up, s.names, pos, slot, prev));
  if (kept === 'name') named(k, p, found, t.w);
  made[k instanceof Hold && !k.memo ? 'held' : 'straight']++;
}
// the strategy held: early. A held step worked out as it is made, where no one could tell (no mistake, no effect): kept as
// its value when nothing it read can change; with its step and the long-lived names outside it (not its run's) when it
// read names above it in its cell, so a copy that changes one works it out again; else held, letting go of what it read
// once that is final
const frames = [];   // quick's frames, one a level, used again
const blank = up => ({ names: NONE, up, depth: up.depth, fixed: true, blank: null, kup: use.kinds === 'skip' ? up.kup ?? up : null });   // the cell's place with none of its names (kinds found further out)
function quick(it, sc, up, f, pos) {   // up, f, pos: the cell's outside, its fields and the step's place (for a held step)
  const F = H.FR, was = H.EARLY, fr = frames[frames.n = (frames.n ?? 0) + 1] ??= { box: null }; fr.names = fr.own = fr.held = NOTHING; fr.fx = false; fr.b0 = H.BIRTH; fr.up = F; fr.outer = false; H.FR = fr; H.EARLY = true; const C = H.CELL; if (!it.free) H.CELL = it;
  try { let v = runChain(it.chain, sc); if (v?.t) v = force(v); hooks.watch?.(it, v, sc); made.early++;
    if (fr.outer) return null;   // it read a name of a cell around it (a [ ] sent by that cell's held step): held, so a copy works it out again
    if (fr.names === NOTHING && fr.held === NOTHING) return { v, slot: 0 };
    const h = new Held(it, up, f, pos, pos, undefined); h.memo = { v, names: fr.names, own: null, held: fr.held, fx: -1 }; h.ok = H.VER; settle(h); return h }   // it read a name that can still change: held, with what it read
  catch (e) { if (e === ABORT || (e instanceof Fail && !e.held) || e instanceof RangeError) return null; throw e } finally { H.FR = F; H.EARLY = was; H.CELL = C; frames.n-- }
}
function firm(h) {
  if (use.held !== 'early' || !early(h)) return h; made.early++; const m = h.memo;
  if (m.names.length || m.held.length) { settle(h); return h }
  if (!m.own) return { v: m.v, slot: h.slot, pos: h.pos };
  let up = h.env; while (up && (up.names.run || up.fixed) && !up.hold && !up.whole) up = up.up;   // the names outside its runs: the page's and the library's
  if (!up || up.hold || up.whole) { settle(h); return h }
  const names = new Map();   // of its runs' names, only those its step uses, as they are now (they can't change: none was read with a version)
  for (const w of stepWords(h.it)) for (let s = h.env; s !== up; s = s.up) { const f = s.names.get(w); if (f === undefined) continue; if (f instanceof Hold || !('v' in f) || (s.names.run && s.names.pend !== DEAD && (!s.names.mut || s.names.mut.has(w)))) { settle(h); return h } names.set(w, f); break }
  return { v: m.v, slot: h.slot, pos: h.pos, it: h.it, up: names.size ? { names, up, depth: h.env.depth } : up };
}
H.make = (it, env, home, pos, slot, prev) => new Held(it, env, home, pos, slot, prev); H.firm = firm;
function force(h) { if (!('v' in h)) h.v = runChain(h.t.chain || chainOf(h.t), h.env); return h.v }
// a cell made the way its definition says, worked out once when it is compiled (plan): each step a literal, a [ ] made, a
// step worked out straight (it reads no name above it), or, for the few others, the holding code
const planOf = d => { const seen = new Set(); return d.items.map(it => { const ts = it.chain, t = ts[0], one = ts.length === 1; let k = 0;
  if (it.change || it.lazy || (it.name !== undefined && (seen.has(it.name) || String(it.name).startsWith('literal-')))) k = 0;
  else if (one && (t.n !== undefined || t.s !== undefined)) k = 1;
  else if (one && t.c && !t.run && (t.c.inputs.length || t.c.method)) k = 3;
  else if (one && t.c && !t.run) k = seen.size && cellReadsAny(t.c, seen) ? 0 : 4;
  else if (!seen.size || !readsAny(ts, seen)) k = 2;
  if (it.name !== undefined) seen.add(it.name); return k }) };
// (the cell's place, the scope s, is made only when a step needs it: a [ ] with | closes over it; the holding code uses it)
function made1(d, sc) {
  const p = d.planE === E ? d.plan : (d.planE = E, d.plan = planOf(d)), f = new Fields(), its = d.items; let s = null, key;
  const place = i => { if (s) s.pos = i; else s = scopeOf(d, sc, f, i); return s }, b = () => sc.blank ??= blank(sc);
  for (let i = 0; i < its.length; i++) { const it = its[i], k = p[i]; let r;
    if (k === 1) r = { v: it.chain[0].n ?? it.chain[0].s, slot: i };
    else if (k === 3) r = { v: make(it.chain[0].c, place(i)), slot: i };
    else if (k === 4) r = { v: make(it.chain[0].c, b()), slot: i };
    else if (k === 2 && (r = quick(it, b(), sc, f, i))) r.slot = i;
    else { hold(place(i), it); key = s.key; continue }
    made.straight++;
    if (it.name !== undefined) { f.set(it.name, r); key = it.name } else { f.set(f.n + 1, r); key = undefined } }
  return key === undefined ? { f } : { f, last: key };
}
const scopeOf = (d, sc, f, pos) => ({ names: f, up: sc, depth: sc.depth, held: true, fixed: true, pos, blank: null, kup: use.kinds === 'skip' && (d.plain ??= !d.items.some(x => String(x.name).startsWith('literal-'))) ? sc.kup ?? sc : null });
function make(d, sc) {   // a [ ] written as a value: a cell with | (sent a message), a method, or a cell whose steps are held
  if (d.inputs.length) return { fn: d, env: sc };
  if (d.method) return { m: d, env: sc };
  if (use.held === 'early') return made1(d, sc);
  const s = scopeOf(d, sc, new Fields(), 0); steps(d, s); return s.key === undefined ? { f: s.names } : { f: s.names, last: s.key };   // x! gives its last step
}
function bang(v, t, sc) {   // x! : a cell's value, its last step's (a value step's: its last numbered field); a cell with |, sent no message
  if (v?.t) v = force(v);
  if (isCell(v)) { if (v.stored) fail(unordered, t); const named = v.last !== undefined, k = named ? v.last : count(v.f); if (!named && !k) fail('this cell gives no value', t);
    every(v.f); v = read(v.f.get(k), { names: v.f, depth: sc.depth }, t); if (named) return v }   // a name made or changed last gives its value, as in ( … )
  return v?.fn ? call(v, undefined, t, sc) : v;
}
// a cell's steps, in order, each kept: a name (an error if it's this cell's already), a change (:=), or a value (the next
// numbered field). Gives the last value. A host may ask to go on past a failed step (keepGoing) or give a step's value (seed).
function step(d, i, s, tail) {
  const it = d.items[i]; if (s.held) return hold(s, it); hooks.step?.(it);
  try {
    const seeded = s.seed?.(it);
    if (it.change) { s.last = assign(s, it.change, runChain(it.chain, s), it); s.key = it.change[0]; return }   // a change gives what it changed
    if (it.name !== undefined) { const v = it.lazy ? undefined : seeded !== undefined ? seeded : runChain(it.chain, s);
      bindIn(s, it, v); if (!it.lazy) { hooks.watch?.(it, v, s); s.last = v; s.key = it.name } return }   // a name made gives its value
    const v = seeded !== undefined ? seeded : runChain(it.chain, s, tail); if (v instanceof Tail) return v; if (i < d.items.length - 1 && waiting(v)) fail(idle(v, it), it);
    s.names.set(count(s.names) + 1, { v }); hooks.watch?.(it, v, s); s.last = v; s.key = undefined;
  } catch (e) { if (!s.keepGoing || !(e instanceof Fail)) throw e; s.errors.push([it, e]) }
}
function steps(d, s, tail) { s.last = s.key = undefined;   // key: the last step's name, when it wasn't a value
  for (let i = 0; i < d.items.length; i++) { const r = step(d, i, s, tail && i === d.items.length - 1); if (r) return r } return s.last }
function bindIn(s, it, v) {   // x : v makes x here and gives v
  if (s.names.has(it.name)) fail(already(it, s.join?.of, !!s.join), it);
  setName(s.names, it.name, it.lazy ? { lazy: it, env: s.up } : { v }); return v;
}
// x := v, or a path (rfi status := v): in this cell, through round brackets, or in the cell a method got its message as
function assign(s, path, v, t, back) {   // back: a method's change going back through a name (no := written)
  let x = s;
  for (; x && !x.fixed; x = x.through ? x.up : null) {
    let f = x.names.get(path[0]); if (f || x.hold?.cell.f.has(path[0])) H.VER++;
    if (f && back && x.names.mut && !x.names.mut.has(path[0])) x.names.mut = new Set([...x.names.mut, path[0]]);   // a method not known when the run was compiled: what is read from now on keeps its version
    if (f) { const nv = path.length > 1 ? setIn(read(f, x, t), path.slice(1), v, t, x.depth, s) : v; setName(x.names, path[0], { v: nv }); return nv }
    if (x.hold && (f = x.hold.cell.f.get(path[0]))) { const h = x.hold, nv = path.length > 1 ? setIn(read(f, { names: h.cell.f, depth: x.depth }, t), path.slice(1), v, t, x.depth, s) : v;
      h.cell = like(h.cell, changed(h.cell.f.copy(), path[0], nv)); h.changed = true; return h.cell }   // a changed copy of the cell the message was sent to, given
  }
  fail(noName(path, t, back, near(path[0], inReach(s)), !!x && !!find(x, path[0])[0]), t);   // x: a held step's names above it, which a change never reaches past
}
function setIn(c, [k, ...rest], v, t, depth, sc) {   // a step of the path that isn't a field: the number its name holds, as in reading
  if (isCell(c) && !c.f.has(k) && typeof k === 'string') { const [f, fs] = find(sc, k); const n = f && read(f, fs, t); if (typeof n === 'number' && c.f.has(n)) k = n }
  if (!isCell(c) || !c.f.has(k)) fail(noChange(brief(c), k, isCell(c) ? [...c.f.keys()] : []), t);
  return like(c, changed(c.f.copy(), k, rest.length ? setIn(read(c.f.get(k), { names: c.f, depth }, t), rest, v, t, depth, sc) : v));
}
const holds = v => typeof v === 'boolean' || !!(v?.fn?.inputs.some(x => x.held) || v?.host?.held);   // takes its message unworked
const LIT = { number: 'literal-number', text: 'literal-text', boolean: 'literal-boolean', cell: 'literal-cell' }, kindCell = (v, sc) => kindIn(sc, LIT[kindOf(v)]);
function kindIn(sc, k) {   // a value's kind: the literal- cell in reach where it's used; a file's or a library's scope keeps what it found
  for (let s = sc; s; s = s.up) {
    while (s.kup) s = s.kup;   // runs that can't hold a kind word, skipped
    if (s.kinds?.e === epoch && k in s.kinds) return s.kinds[k];
    const [f] = at(s, k) ?? []; if (f) { if (!('v' in f)) return G.names.get(k).v; if (s.long) { if (s.kinds?.e !== epoch) s.kinds = { e: epoch }; s.kinds[k] = f.v } return f.v }   // a file's own kind word (genes.sp's scaled): kept too
    if (s.long) { const v = s.up ? kindIn(s.up, k) : G.names.get(k).v; if (s.kinds?.e !== epoch) s.kinds = { e: epoch }; return s.kinds[k] = v }
  }
  return G.names.get(k).v;
}
function field(v, name, sc) {
  if (isCell(v)) { if (name === '#count') return { count: true }; const f = v.f.get(name); if (f) return { f, own: true } }
  else if (v?.fn || v?.host || v?.m) { if (name === '#count') return { count: true }; if (find(sc, name)[0]) return null }   // a name after a word waiting for its message is its value, sent (problem 11)
  const kc = kindCell(v, sc), f = kc.f.get(name); return !f ? null : name !== '=' && name !== '!=' && (v?.fn || v?.host || v?.m) ? { none: name } : { f, kind: kindOf(v), kc };   // a cell with | has no fields, so no word for them (problem 20)
}
// a gene's word (as the referee): a word of the cells' words not written in a literal- cell's own, sent to a cell
const gene = (v, x) => { const L = lazyOf(x.f), w = L ? null : x.f.v; return x.kind === 'cell' && isCell(v) && !w?.host && !w?.m && !(L ? L.whole : w?.fn?.whole) && (!!L || !!w?.fn) };
function missingIn(sc, w) { for (let s = sc; s; s = s.up) if (s.hold?.kc) return needs(s.hold.gene, w, s.hold.cell) }   // a name a gene's word reads that the cell hasn't
function getField(v, x, t, sc) {
  if (x.count || x.none) return isCell(v) ? count(v.f) : fail(noFields(brief(v), x.none ?? '#count'), t);
  if (x.own) { if (x.f.lazy) return read(x.f, { names: v.f, depth: sc.depth }, t);   // worked out inside the cell that was asked
    const w = x.f.v ?? read(x.f, { names: v.f, depth: sc.depth }, t);
    if (w?.fn || w?.host) return { ...w, recv: v };   // a method: it will run inside v, with v's fields as its names
    if (w?.m) return run(w.m, w.env, undefined, { recv: v }, t, sc);
    return w }
  if (gene(v, x)) {   // a gene's word: it runs inside the cell (its fields are names), then the words cells answer, on it, then cell
    const kin = { kc: x.kc, gene: t?.w };
    const L = lazyOf(x.f); if (L) { asWord(L); const go = () => runChain(L.chain, { names: v.f, up: x.f.env, depth: deeper(sc.depth, t, L), hold: { cell: v, changed: false, ...kin } });
      if (!L.u?.lib || !t?.u || t.u.lib) return go(); try { return go() } catch (e) { throw across(e, { word: t.w, example: L.example }, t) } }
    return { ...x.f.v, recv: v, ...kin } }
  const word = x.kind, f = x.f;   // a kind's word: the value itself goes by the kind's name (number, text, boolean, cell)
  const L = lazyOf(f); if (L) { asWord(L); const go = () => runChain(L.chain, { names: new Fields().set(word, { v }), up: f.env, depth: deeper(sc.depth, t, L) });
    if (!L.u?.lib || !t?.u || t.u.lib) return go(); try { return go() } catch (e) { throw across(e, { word: t.w, example: L.example }, t) } }
  const w = f.v;
  if (w?.fn) return { ...w, whole: [word, v] };
  if (w?.host) return w.now ? w.host(v, undefined, t, sc) : { ...w, recv: v };
  return w;
}
function send(v, m, t, sc, tail) {
  if (typeof v === 'boolean') return pick(m, v ? 1 : 2, t, sc, tail);   // true gives the first field of the cell sent, false the second
  if (v?.fn) return tail && !v.recv ? new Tail(v, m, t) : call(v, m, t, sc);
  if (v?.host) { if (!v.pure) unpure++; return v.host(v.recv, m, t, sc) }
  if (v?.m) fail('a method runs when it is sent to its cell: write cell method', t);
  if (isCell(v)) { if (typeof m === 'number') { const f = v.f.get(m); if (!f) fail(`${brief(v)} has no field ${m}`, t, undefined, v); return read(f, { names: v.f, depth: sc.depth }, t) }
    if (unsure(v) && isCell(m)) fail(unsureTest('if'), t);   // if (x) [a, b]: x picks one
    fail(t.w !== undefined ? nofield(v, t.w, sc) : typeof m === 'string' && v.f.has(m) ? `${brief(v)} was sent the text ${brief(m)}: a text never names a field; write ${m}, without quotes` : `a cell is sent a number, to give that field; ${brief(v)} was sent ${brief(m)}`, t, undefined, v) }
  fail(t.w !== undefined ? nofield(v, t.w, sc) : `${brief(v)} takes no message`, t, undefined, v);
}
function pick(m, k, t, sc, tail) {   // a held [a, b] gives one field and works out only that one
  if (m?.t?.c && !m.t.run && !m.t.c.inputs.length) { let n = 0; bareStep(m.t.c);
    for (const it of m.t.c.items) if (it.name === undefined && !it.change && ++n === k) return runChain(it.chain, { names: NONE, up: m.env, depth: sc.depth, through: true }, tail);
    fail(`${k === 1 ? 'true' : 'false'} picks field ${k}, and this cell has ${n}: give it [when true, when false]`, t) }
  const c = m?.t ? force(m) : m; if (!isCell(c) || !c.f.has(k)) fail(`true and false pick a field of the cell sent to them: send [this, that]`, t);
  return read(c.f.get(k), { names: c.f, depth: sc.depth }, t);
}
// one step of a chain after its first: x's field y, else y's value sent to x; a method's change goes back where it came from
function next(v, t, s, X, tail, pre) {   // pre: the message's value, when it is a name the code already has
  if (v?.t) {   // a held cell: #count and a number pick from it without working the rest out
    const lit = v.t.c && !v.t.run && !v.t.c.inputs.length;
    if (lit && t.w === '#count') { bareStep(v.t.c); if (X) X.p = null; return v.t.c.items.filter(it => it.name === undefined && !it.change).length }
    const k = lit && !(t.w !== undefined && field({ f: NONE }, t.w, s)) ? runChain(chainOf(t), s) : undefined;
    if (typeof k === 'number') { if (X) X.p = null; return pick(v, k, t, s, tail) }
    v = force(v); if (k !== undefined) { if (X) X.p = null; return send(v, k, t, s, tail) } }
  const x = t.w !== undefined && !t.held ? field(v, t.w, s) : null; let r;
  if (x) { r = x.own && 'v' in x.f && !x.f.v?.fn && !x.f.v?.m && !x.f.v?.host ? x.f.v : getField(v, x, t, s);
    if (r?.host && r.recv === v && X?.p) r.of = X.p.join(' ');   // .. names the cell it changes a copy of, in its errors
    if (!(r instanceof Changed)) { if (X && !(x.own && r?.recv === v)) X.p = X.p && x.own && !x.f.lazy ? [...X.p, t.w] : null; return r } }
  else {
    let m;
    if (t.held) { const [f] = look(s, t); if (!f?.h) fail(`~${t.w}: ${t.w} isn't a held input`, t); m = holds(v) ? f.h : force(f.h) }
    else if (holds(v)) { if (t.w !== undefined && !look(s, t)[0]) fail(v?.fn || v?.host ? missingIn(s, t.w) ?? unknown(t.w, inReach(s)) : nofield(v, t.w, s), t, undefined, v); m = { t, env: s } }   // as the referee: a name that is nowhere is what's wrong
    else if (pre !== undefined) m = pre;
    else if (t.w !== undefined) { const [f, o] = look(s, t); if (!f) fail(v?.fn || v?.host ?  missingIn(s, t.w) ?? unknown(t.w, inReach(s)) : nofield(v, t.w, s), t, undefined, v); m = 'v' in f ? f.v : read(f, o, t, s.depth) }
    else m = runChain(chainOf(t), s);
    r = send(v, m, t, s, tail); if (r instanceof Tail) return r;
    if (!(r instanceof Changed)) { if (X) X.p = X.p && isCell(v) && typeof m === 'number' ? [...X.p, m] : null; return r }
  }
  if (X?.p) { assign(s, X.p, r.cell, t, true); v = r.value !== undefined ? r.value : r.cell }   // the change goes back where it came from
  else if (r.value !== undefined) fail('this change is never kept: send the message through a name', t);
  else v = r.cell;
  if (r.value !== undefined && X) X.p = null;
  return v;
}
// a call: a new cell (a run) holds the message's names and the body's steps; it gives its last value. A send in tail
// position comes back as a Tail and is made here, in a loop, without going deeper.
// a run's time limit: a host runs f within ms (a check, a draw, a turn), and a run still going then is stopped at the
// call it is making (every call is counted, a tail call too, and the clock read every 1,024); limits inside limits keep the soonest
export const RUNAWAY = 5000;
let sent = 0, until = Infinity, said = RUNAWAY;
export function within(ms, f, total = ms) { const was = [until, said]; until = Math.min(until, performance.now() + ms); said = total; try { return f() } finally { [until, said] = was } }
const late = t => { try { fail(`this ran for ${said / 1000} s without finishing, so it was stopped and nothing it did was kept: does a cell go through far more items than meant, or call itself with the same message? Each call should come nearer to a case that stops, as in f : [n | if (n = 0) [0, f (n - 1)]]`, t) } catch (e) { throw Object.assign(e, { late: true }) } };
// a pure word's answers remembered (decision 99): per word made (a closure), keyed by the message when it is a number, a
// text, a boolean or a cell of only those (cells never change, so by identity; checked once a cell). Not for a debugger's
// steps, nor a word sent a held [ ] (its fields may never be worked out). A host word not marked pure reached meanwhile
// (unpure counts them) means it wasn't pure after all: nothing kept, the mark taken off. A word whose answers come back
// seldom (fewer than 1 in 8 after 512 calls) stops remembering, so remembering never costs more than a little.
let unpure = 0; const memos = new WeakMap(), plainCells = new WeakMap();
let budget = 0;   // a message checked looks at no more than 256 fields: a big cell is never a key (checking it would cost more than it saves)
const plainMsg = m => { budget = 256; return plainIn(m) };
const plainIn = m => { if (typeof m !== 'object') return typeof m !== 'number' || !Object.is(m, -0); if (!isCell(m) || m.fn || m.host || m.m) return false;
  let ok = plainCells.get(m); if (ok !== undefined) return ok; if ((budget -= m.f.size) < 0) return false;
  ok = true; for (const [, x] of m.f) if (x.lazy || !('v' in x) || !plainIn(x.v)) { ok = false; break } if (ok || budget >= 0) plainCells.set(m, ok); return ok };
function remembered(v, m, t, sc, from) {
  let M = memos.get(v); if (!M) memos.set(v, M = { prim: new Map(), cells: new WeakMap(), calls: 0, hits: 0 });
  const box = typeof m === 'object' ? M.cells : M.prim; M.calls++;
  const k = box.get(m); if (k && from + k.need <= LIMIT) { M.hits++; return k.r }
  const u = unpure, p0 = peak.v; peak.v = 0; let r;
  try { r = plain(v, m, t, sc, from) } finally { const need = Math.max(0, peak.v - from); peak.v = Math.max(p0, peak.v); if (unpure !== u) v.fn.pure = false; else if (r !== undefined && !(r instanceof Changed)) box.set(m, { r, need }) }
  if (M.calls > 512 && M.hits * 8 < M.calls) v.nomemo = true;
  return r;
}
function call(v, m, t, sc, from = sc.depth) {
  if (v.fn.pure && use.memo === 'on' && !v.nomemo && !v.recv && !v.whole && !v.kc && !hooks.step && !hooks.watch && !m?.t && plainMsg(m)) return remembered(v, m, t, sc, from);
  return plain(v, m, t, sc, from);
}
function plain(v, m, t, sc, from = sc.depth) {   // from: the depth of the run that sends (a tail call's, made in calls)
  if (v.fn.u?.lib && t.u && !t.u.lib) { const d = v.fn; try { return calls(v, m, t, sc, deeper(from, t, v.fn)) } catch (e) { throw across(e, d, t) } }   // the writer's step sends to the library
  return calls(v, m, t, sc, deeper(from, t, v.fn));
}
function calls(v, m, t, sc, depth) {
  for (;;) {
    if (++sent > 1023) { sent = 0; if (performance.now() > until) late(t) }
    const r = run(v.fn, v.env, m, v, t, sc, depth); if (!(r instanceof Tail)) return r;
    if (r.fn.fn.u?.lib && r.at.u && !r.at.u.lib) return call(r.fn, r.m, r.at, sc, depth);
    ({ fn: v, m, at: t } = r); depth = deeper(depth, t, v.fn);   // a tail call goes no deeper on JavaScript's stack, but counts, as in the referee (decision 96)
  }
}
function run(d, env, m, callee, t, sc, depth = deeper(sc.depth, t, d)) {
  if (use.numbers === 'wasm' && !hooks.step && !hooks.watch && !callee.whole && !callee.kc) { const r = ext.wasm(d, env, m, depth, callee.recv); if (r !== undefined) return r }
  if (use.run === 'vars' && !hooks.step && !hooks.watch && !(d.fast && use.words === 'js') && d.inputs.length) { if (d.varsE !== E) { d.varsE = E; d.vars = vars(d) } if (d.vars) return d.vars(env, m, callee, t, depth) }
  const s = open(d, env, m, callee, t, sc, depth);
  if (d.fast && use.words === 'js' && (!(s.whole?.[1] instanceof Object) || isCell(s.whole[1]))) { const r = d.fast(s, d); if (r !== SLOW) return r }   // a word sent to a cell with | runs the definition, for its error
  const last = d.inputs.length && use.run !== 'steps' && !hooks.step && !hooks.watch ? (d.genE === E ? d.gen : (d.genE = E, d.gen = written(d)))(s, !s.hold) : steps(d, s, !s.hold);
  if (last instanceof Tail) { ended(s.names); return last } return close(s, last, t);
}
function open(d, env, m, callee, t, sc, depth) {   // a run's cell, its message unpacked; its steps not yet worked out
  const s = { names: new Names(mutableOf(d)), up: env, depth, hold: callee.recv ? { cell: callee.recv, changed: false, kc: callee.kc, gene: callee.gene } : null, whole: callee.whole ?? null, kup: null };
  if (use.kinds === 'skip' && !s.hold && (d.plain ??= ![...d.inputs, ...d.items].some(x => String(x.name).startsWith('literal-')))) s.kup = env.kup ?? env;   // no kind word made here: kinds are found further out
  unpack(d, m, s, t); return s;
}
function close(s, last, t) {
  ended(s.names);   // its names are final: held steps that read only them let go
  if (s.hold?.changed) return new Changed(s.hold.cell, last === s.hold.cell ? undefined : last);   // ending in a change to the cell that got it: that cell
  if (last === undefined) fail('this gives no value', t);
  return last;
}
function unpack(d, m, s, t) {   // one name takes the message; several take the fields of the cell sent, by name or position
  const ins = d.inputs, given = gather(d, m, s.depth, t);
  for (const [k, x] of ins.entries()) {
    let h = given[k];
    if (!h) { if (!x.dflt) fail(missing(d, x.name, m), t); h = { t: { chain: x.dflt }, env: s } }
    s.names.set(x.name, x.held ? { h } : { v: force(h) });
  }
}
function gather(d, m, depth, t) {   // what each input is given: a value, or a held one
  const ins = d.inputs; let given;
  if (ins.length === 1) given = [m === undefined ? undefined : m?.t ? m : { v: m }];
  else if (m?.t?.c && !m.t.run && !m.t.c.inputs.length) {   // a [ ] written in place: its fields stay unworked until used
    const named = new Map(), pos = []; for (const it of m.t.c.items) (it.name !== undefined ? named.set(it.name, it) : pos.push(it));
    let k = 0; given = ins.map(x => { const it = named.get(x.name) ?? pos[k++], c = it?.chain;
      return !it ? undefined : c.length === 1 && c[0].held ? (find(m.env, c[0].w)[0]?.h ?? fail(`~${c[0].w}: ${c[0].w} isn't a held input`, c[0])) : { t: { chain: c }, env: { names: NONE, up: m.env, depth: m.env.depth, through: true } } });   // ~x passes x on, still held
  } else { const c = m?.t ? force(m) : m; if (m !== undefined && !isCell(c)) fail(`this takes ${ins.map(x => x.name).join(', ')}: send it a cell`, t);
    let k = 1; given = []; for (const x of ins) { const f = c?.f.get(x.name) ?? c?.f.get(k++); given.push(f && { v: read(f, { names: c.f, depth }, t) }) } }
  return given;
}
const R = {
  force, next, bang, make, OPS, run1: (ts, s) => runChain(ts, s),
  bang1: (v, t, sc) => v?.fn ? call(v, undefined, t, sc) : v,   // ( x ) is [x]!: x, and a cell with | sent no message
  round(t, sc) { const s = { names: new Names(mutableOf(t.c)), up: sc, through: true, depth: sc.depth }, last = steps(t.c, s), it = t.c.items.at(-1); ended(s.names);   // ( … ) gives its last step's value
    if (last === undefined) fail('this cell gives no value', t); return it.name === undefined && !it.change && it.chain.length === 1 && last?.fn ? call(last, undefined, t, sc) : last },   // (f): f sent no message; (a b) that makes a cell with inputs gives it
  parts(t, s) { let o = ''; for (const [k, p] of t.parts.entries()) o += k % 2 ? R.text(runChain(p, s), s, t) : p; return o },
  text(v, s, t) { const x = unsure(v) && field(v, 'shown', s); return x ? getField(v, x, t, s) : show(v) },   // in a text, an uncertain number gives its range ("{x}")
  Tail, fail, setName, ended, assign, NONE, deeper, hooks, show, gather, close, Fields,
  direct: (v, m, t, s, tail) => tail ? new Tail(v, m, t) : call(v, m, t, s),
  sendName(v, t, s, X, tail, pre) {   // as next gives it: not a field of v or a word of its kind, so pre sent to v, and no path goes on
    if (v?.fn && !v.recv && !v.whole && !v.fn.holds && !(isCell(v) && (v.f.get(t.w) || typeof pre === 'number'))) { if (X) X.p = null; return tail ? new Tail(v, pre, t) : call(v, pre, t, s) }
    return next(v, t, s, X, tail, pre) },
  missing: (d, w, m, t) => fail(missing(d, w, m), t),
  idle: (v, it) => { if (waiting(v)) fail(idle(v, it), it) },
  vscope(d, env, callee, depth) { const hold = callee.recv ? { cell: callee.recv, changed: false, kc: callee.kc, gene: callee.gene } : null;
    const s = new VarScope(env, depth, hold, callee.whole ?? null, use.kinds === 'skip' && (!hold || !callee.kc && litFree(callee.recv)) && (d.plain ??= ![...d.inputs, ...d.items].some(x => String(x.name).startsWith('literal-'))) ? env.kup ?? env : null);
    s.mut = mutableOf(d); s.all = d.all ??= [...d.inputs.map(x => x.name), ...d.items.filter(it => it.name !== undefined).map(it => it.name)]; return s },
  mine(s, w, t) { const f = s.names.get(w); return 'v' in f ? f.v : read(f, s, t, s.depth) },   // a name this run bound already
  mineHead(s, w, t) { const f = s.names.get(w); return 'v' in f ? f.v : f.h ?? read(f, s, t, s.depth) },
  name(s, t) { const [f, o] = look(s, t); if (!f) { const m = missingIn(s, t.w); fail(m ?? unknown(t.w, inReach(s)), t, !!m) } if (t.held && !f.h) fail(`~${t.w}: ${t.w} isn't a held input`, t); return 'v' in f ? f.v : read(f, o, t, s.depth) },
  head(s, t) { const [f, o] = look(s, t); if (!f) { const m = missingIn(s, t.w); fail(m ?? unknown(t.w, inReach(s)), t, !!m) } return 'v' in f ? f.v : f.h ?? read(f, o, t, s.depth) },   // a held input stays held as a receiver
  plain(v, w, s) { if (v?.t || (isCell(v) && v.f.has(w))) return false;
    let b = s; while (b.kup) b = b.kup; const k = kindOf(v), c = b.long ? (b.ops?.e === epoch ? b.ops : (b.ops = { e: epoch }))[k] ??= {} : null;   // a file's scope keeps the answer, per kind and word, until a kind word changes
    if (c && w in c) return c[w]; const f = kindIn(b, LIT[k]).f.get(w), r = !!f && valOf(f) === CORE[k]?.[w] && CORE[k]?.[w] !== undefined; if (c) c[w] = r; return r },
  op(w, a, b, t, s) { if (w === '=' || w === '!=') { sureEq(a, b, t, w); return w === '=' ? same(a, b) : !same(a, b) } if (unsure(b)) return lifted(a, w, b, t, s); if (typeof b !== typeof a) fail(typeof a === 'number' ? notNumber(w, brief(b), b) : `${w} takes a text, not ${brief(b)}`, t); return OPS[w](a, b, t) },
};

// ---- the library's words for cells and numbers, faster underneath: each result made once, never grown by .. a field at a
// time. They give the Sprout definitions' results (lib.sp; tests.js checks them against the referee on random inputs): the
// same messages to the same cells in the same order, so the same effects; every send goes through the term the definition
// sends it from, so an error has the same line. Anything out of the ordinary, before any message is sent, runs the definition.
const SLOW = {}, ok = f => !!(f?.fn || f?.host) && !f.recv;
function termOf(d, is, i) {   // the term at place i of the first chain in d that is() picks: what the definition sends from
  let hit; const chains = c => { for (const it of c.items) { look(it.chain); if (hit) return } }, look = ts => {
    if (!hit && is(ts)) hit = ts[i]; for (const t of ts) { if (hit) return; if (t.c) chains(t.c); if (t.chain) look(t.chain); if (t.bang) look([t.bang]) } };
  chains(d); return hit;
}
const word0 = w => ts => ts[0]?.w === w, at1 = (c, i, s) => read(c.f.get(i), { names: c.f, depth: s.depth });
const yes = (r, d, s, env) => typeof r === 'boolean' ? r : send(r, { t: d.pick ??= termOf(d, ts => ts[0]?.w === 'if' && ts[2]?.c, 2), env: { names: env ?? NONE, up: s, depth: s.depth, through: true } }, d.pick, s);   // what if makes of anything but true or false
const lazyIn = c => { const f = c.f; if (f.lazyScan !== undefined) return f.lazyScan; for (let i = 0; i < f.n; i++) if (f.a[i].lazy) return f.lazyScan = true; if (f.m) for (const x of f.m.values()) if (x.lazy) return f.lazyScan = true; return f.lazyScan = false }; // on-demand per Fields version; has/get no longer rescan a plain index for every key
// The standard unique reducer otherwise searches every preceding element.
// Fuse only the library's own reducer over dense, already-known primitives.
// Held/effectful/structural values, custom folds, debugger and arbitrary user
// reducers retain the ordinary Sprout evaluation and = semantics.
const UNIQUE_REDUCER = '[seen x | if (seen keep [s | s = x] #count > 0) [seen, seen .. [x]]]';
function primitiveUnique(c, f, start, n, t) {
  if (n < 32 || hooks.step || hooks.watch || !f.fn?.u?.lib || f.fn.u.name !== 'lib' || f.fn.text !== UNIQUE_REDUCER || !isCell(start) || start.f.size || c.f.size !== n) return SLOW;
  const seen = new Set(), out = [];
  for (let i = 1; i <= n; i++) {
    if ((i & 1023) === 0 && performance.now() > until) late(t); // retain the turn time budget
    const field = c.f.get(i);
    if (!field || !Object.prototype.hasOwnProperty.call(field, 'v') || field.lazy || field.h) return SLOW; // never force a held input speculatively
    const v = field.v, type = typeof v;
    if (type !== 'string' && type !== 'boolean' && (type !== 'number' || !Number.isFinite(v))) return SLOW;
    // Sprout same() compares finite numbers by their 15-digit canonical text,
    // not JS number identity. Type prefix keeps text/numbers/booleans distinct.
    const key = type === 'number' ? 'n' + show(v) : type === 'string' ? 's' + v : 'b' + v;
    if (!seen.has(key)) { seen.add(key); out.push(v) }
  }
  return list(out);
}
const FAST = {
  '[f | spread [1, cell #count, [i | v : f (cell i), [v]]]]'(s, d) { const f = s.names.get('f').v, c = s.whole[1], n = count(c.f), T = d.T ??= termOf(d, word0('f'), 1);
    if (!ok(f)) return SLOW; const out = []; for (let i = 1; i <= n; i++) out.push(send(f, at1(c, i, s), T, s)); return list(out) },
  '[f | spread [1, cell #count, [i | v : cell i, if (f v) [[v], []]]]]'(s, d) { const f = s.names.get('f').v, c = s.whole[1];
    const q = asked(c, 'keep', () => ok(f) && where(f)); if (q) return q;
    const n = count(c.f), T = d.T ??= termOf(d, word0('f'), 1); if (!ok(f)) return SLOW; const out = []; for (let i = 1; i <= n; i++) { const v = at1(c, i, s); if (yes(send(f, v, T, s), d, s, new Fields().set('v', { v }))) out.push(v) } return list(out) },
  '[start f | go : [acc a b | mid : ((a + b) / 2 floor), if (a > b) [acc, if (a = b) [f [acc, cell a], go [go [acc, a, mid], mid + 1, b]]]] go [start, 1, cell #count]]'(s, d) {
    const f = s.names.get('f').v, c = s.whole[1], n = count(c.f), T = d.T ??= termOf(d, word0('f'), 1); let acc = s.names.get('start').v;
    if (!ok(f)) return SLOW; const unique = primitiveUnique(c, f, acc, n, T); if (unique !== SLOW) return unique; for (let i = 1; i <= n; i++) acc = send(f, list([acc, at1(c, i, s)]), T, s); return acc },
  '[n | spread [1, n min (cell #count), [i | [cell i]]]]'(s, d) { const n = s.names.get('n').v, c = s.whole[1], q = asked(c, 'take', () => Number.isInteger(n) && n >= 0 && { n }); if (q) return q;
    const T = d.T ??= termOf(d, ts => ts[0]?.w === 'cell' && ts[1]?.w === 'i', 1);
    if (!Number.isInteger(n)) return SLOW; const out = [], m = Math.min(n, count(c.f)); for (let i = 1; i <= m; i++) out.push(send(c, i, T, s)); return list(out) },
  '[n | spread [n + 1, cell #count, [i | [cell i]]]]'(s, d) { const n = s.names.get('n').v, c = s.whole[1], T = d.T ??= termOf(d, word0('cell'), 1);
    if (!Number.isInteger(n)) return SLOW; const out = []; for (let i = n + 1; i <= count(c.f); i++) out.push(send(c, i, T, s)); return list(out) },
  '[f | spread [1, number, [i | v : f i, [v]]]]'(s, d) { const f = s.names.get('f').v, n = s.whole[1], T = d.T ??= termOf(d, word0('f'), 1);
    if (!ok(f) || !Number.isFinite(n)) return SLOW; const out = []; for (let i = 1; i <= n; i++) out.push(send(f, i, T, s)); return list(out) },
  // has, without (lib.sp), group (ext.sp): on the core's pairs and from-pairs; a cell with a lazy field runs the definition (pairs works it out)
  '[name | cell pairs keep [k v | k = name] #count > 0]'(s) { const c = s.whole[1]; if (lazyIn(c)) return SLOW; return c.f.has(s.names.get('name').v) },
  '[name | found : (cell pairs keep [k v | k = name]), if (found #count > 0) [found 1 2, none]]'(s) { const c = s.whole[1], name = s.names.get('name').v, x = c.f.get(name);
    if (lazyIn(c)) return SLOW; if (!x && typeof name === 'string') { const [f] = find(s, 'none'); return f && 'v' in f ? f.v : SLOW }   // a text not there: none, found where the definition finds it
    return x && 'v' in x ? x.v : SLOW },
  '[name | cell pairs keep [k v | k != name] from-pairs]'(s) { const c = s.whole[1], name = s.names.get('name').v; if (lazyIn(c)) return SLOW;
    const f = new Fields(); for (const k of order1(c.f)) if (k !== name) f.set(k, { v: c.f.get(k).v }); return { f } },
  '[f | ks : (cell each f) ids : (ks fold [[], [seen k | if (seen keep [s | s = k] #count > 0) [seen, seen .. [k]]]]) ids each [k | [k, spread [1, cell #count, [i | if (ks i = k) [[cell i], []]]]]] from-pairs]'(s, d) {
    const f = s.names.get('f').v, c = s.whole[1], n = count(c.f), T = d.T ??= termOf(d, ts => ts[0]?.w === 'cell' && ts[1]?.w === 'each', 2); if (!ok(f)) return SLOW;
    const groups = new Map(), sameKey = k => typeof k === 'number' ? 'n' + show(k) : typeof k === 'string' ? 's' + k : typeof k === 'boolean' ? 'b' + k : 'o' + show(k, 1, 1);
    for (let i = 1; i <= n; i++) { const v = at1(c, i, s), k = send(f, v, T, s), key = sameKey(k); (groups.get(key) ?? groups.set(key, [k, []]).get(key))[1].push(v) }
    return fromPairs(list([...groups.values()].map(([k, vs]) => list([k, list(vs)]))), d.FP ??= termOf(d, ts => ts[0]?.w === 'ids' && ts[1]?.w === 'each', 3)) },
  // sort: the definition's own merge sort, step for step, so less is asked the same questions in the same order
  '[less | #before : "how many of xs (sorted) come before m: those less than m; an equal one keeps its place after m" before : [xs m | go : [lo hi | mid : ((lo + hi) / 2 floor), if (lo >= hi) [lo, if (less [xs (mid + 1), m]) [go [mid + 1, hi], go [lo, mid]]]], go [0, xs #count]] #split : "a\'s middle m, with what comes before it from both sides merged, then what comes after" split : [a b | half : ((a #count + 1) / 2 floor) m : a half j : before [b, m] (merge [a take (half - 1), b take j]) .. [m] .. (merge [a drop half, b drop j]) ] merge : [a b | if (a #count = 0) [b, split [a, b]]] go : [xs | half : (xs #count / 2 floor), if (xs #count < 2) [xs, merge [go (xs take half), go (xs drop half)]]] go cell]'(s, d) {
    const less = s.names.get('less').v, c = s.whole[1], q = asked(c, 'sort', () => ok(less) && orderOf(less)); if (q) return q;
    const T = d.T ??= termOf(d, word0('less'), 1); if (!ok(less)) return SLOW;
    if (less.fn?.text === '[a b | a < b]') { const xs = Array.from({ length: count(c.f) }, (_, i) => c.f.get(i + 1)?.v);   // numbers least first: nothing to ask (a forecast's runs)
      if (xs.every(x => typeof x === 'number' && !Number.isNaN(x))) return list(xs.sort((x, y) => x - y)) }
    d.pick ??= termOf(d, ts => ts[0]?.w === 'if' && ts[1]?.c?.items?.[0]?.chain?.[0]?.w === 'less', 2);
    const lt = (x, y) => yes(send(less, list([x, y]), T, s), d, s);
    const before = (xs, m) => { let lo = 0, hi = xs.length; for (;;) { const mid = Math.floor((lo + hi) / 2); if (lo >= hi) return lo; if (lt(xs[mid], m)) lo = mid + 1; else hi = mid } };
    const split = (a, b) => { const half = Math.floor((a.length + 1) / 2), m = a[half - 1], j = before(b, m); const left = merge(a.slice(0, half - 1), b.slice(0, j)); return [...left, m, ...merge(a.slice(half), b.slice(j))] };
    const merge = (a, b) => a.length === 0 ? b : split(a, b);
    const go = xs => { const half = Math.floor(xs.length / 2); return xs.length < 2 ? xs : merge(go(xs.slice(0, half)), go(xs.slice(half))) };
    return list(go(Array.from({ length: count(c.f) }, (_, i) => at1(c, i + 1, s)))) },
  '[key amount | ks : (cell each key), ks unique each [k | [k, spread [1, cell #count, [i | if (ks i = k) [[amount (cell i)], []]]] fold [0, [a b | a + b]]]] from-pairs]'(s, d) {
    const key = s.names.get('key').v, amount = s.names.get('amount').v, c = s.whole[1], F = ok(key) && ok(amount) && [fieldOf(key), fieldOf(amount)];
    const q = asked(c, 'sum-by', () => F && F[0] && F[1] && F); if (!q) return SLOW;
    try { return fromPairs(q, d.FP ??= termOf(d, word0('ks'), 1)) } catch (e) { return SLOW } },   // keys from-pairs won't take: the definition, for its own error
};

// ---- stored records as a cell (decision 100): "rfis" records gives a cell whose items are read from SQLite only when
// something looks at them; its #count is counted in SQL when first wanted. keep, sort and sum-by (above) hand a step that translates exactly
// to the host (ext.query), which answers in SQL with another such cell, or with undefined when its checks say the
// records aren't plain enough (a field missing, a type the comparison would fail on): then everything runs as before.
const queries = new WeakMap();
export function stored(n, load, q) { const f = new Fields([], 0); let real = null; const all = () => real ??= (f.a = load());   // n: a number, or a function asked once when #count is first wanted
  Object.defineProperty(f, 'n', typeof n === 'function' ? { get() { const k = n(); Object.defineProperty(f, 'n', { value: k, writable: true }); return k }, set(k) { Object.defineProperty(f, 'n', { value: k, writable: true }) }, configurable: true } : { value: n, writable: true });
  f.a = new Proxy([], { get: (_, k) => { const a = all(), x = a[k]; return typeof x === 'function' ? x.bind(a) : x }, has: (_, k) => k in all() });
  if (q) queries.set(f, q); return { f } }
function asked(c, op, spec) { const q = use.query === 'sql' && ext.query && queries.get(c.f); if (!q) return; const x = spec(); return x ? ext.query(q, op, x) : undefined }
// a step written only with a record's own fields, the core's comparisons, and/or, and values fixed before it runs (a
// literal, a name, a name's fields): [r | r status = "Open" and (r due < day)] as { f, op, v } joined by and/or
const SQLOPS = new Set(['=', '!=', '<', '>', '<=', '>=']);
const coreKinds = env => { const w = (k, x) => { const f = kindIn(env, LIT[k]).f.get(x); return f && valOf(f) };   // the words the step uses are the core's and the library's own
  return ['number', 'text'].every(k => [...SQLOPS].every(o => w(k, o) === CORE[k][o])) && w('boolean', '=') === CORE.boolean['='] && w('boolean', '!=') === CORE.boolean['!=']
    && w('boolean', 'and')?.fn?.text === '[~b | if (boolean) [b, false]]' && w('boolean', 'or')?.fn?.text === '[~b | if (boolean) [true, b]]' };
function fixed(t, env, x) {   // a value known before the step runs: a literal, a name's value or its fields (never x)
  if ('n' in t || 's' in t) return t.n ?? t.s;
  const ts = t.w !== undefined ? [t] : t.run && t.c && t.c.items.length === 1 && !t.c.inputs.length && !t.c.items[0].name && !t.c.items[0].change ? t.c.items[0].chain : null;
  if (!ts || ts.some(y => y.w === undefined || y.held) || ts[0].w === x) return;
  const [f] = find(env, ts[0].w); if (!f || !('v' in f)) return; let v = f.v;
  for (const y of ts.slice(1)) { if (!isCell(v) || v.fn || v.host) return; const g = v.f.get(y.w); if (!g || !('v' in g)) return; v = g.v }
  return typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean' ? v : undefined;
}
function where(fn) { const d = fn.fn; if (d.inputs.length !== 1 || d.inputs[0].held || d.items.length !== 1 || d.items[0].name !== undefined || d.items[0].change || !coreKinds(fn.env)) return;
  const x = d.inputs[0].name, cond = ts => { if (ts[0]?.w !== x || ts[1]?.w === undefined || ts[1].held || !SQLOPS.has(ts[2]?.w) || !ts[3]) return;
      const v = fixed(ts[3], fn.env, x); if (v === undefined) return; let c = { f: ts[1].w, op: ts[2].w, v };
      for (let i = 4; i < ts.length; i += 2) { const w = ts[i].w, r = ts[i + 1]; if ((w !== 'and' && w !== 'or') || !r?.run || !r.c || r.c.inputs.length || r.c.items.length !== 1 || r.c.items[0].name !== undefined || r.c.items[0].change) return;
        const b = cond(r.c.items[0].chain); if (!b) return; c = { [w]: [c, b] } } return c };
  return cond(d.items[0].chain) }
function orderOf(fn) { const d = fn.fn, ts = d.items[0]?.chain; if (d.inputs.length !== 2 || d.inputs.some(x => x.held) || d.items.length !== 1 || d.items[0].name !== undefined || !coreKinds(fn.env)) return;
  const [a, b] = d.inputs.map(x => x.name), r = ts[3]?.run && ts[3].c && !ts[3].c.inputs.length && ts[3].c.items.length === 1 && ts[3].c.items[0].name === undefined && !ts[3].c.items[0].change && ts[3].c.items[0].chain;   // a f < (b f)
  return ts.length === 4 && r?.length === 2 && ts[0].w === a && r[0].w === b && ts[1].w !== undefined && ts[1].w === r[1].w && (ts[2].w === '<' || ts[2].w === '>') && ![...ts, ...r].some(t => t.held) ? { f: ts[1].w, desc: ts[2].w === '>' } : undefined }
function fieldOf(fn) { const d = fn.fn, ts = d.items[0]?.chain; return d.inputs.length === 1 && !d.inputs[0].held && d.items.length === 1 && d.items[0].name === undefined && ts.length === 2 && ts[0].w === d.inputs[0].name && ts[1].w !== undefined && !ts[1].held ? ts[1].w : undefined }

// ---- canonical text, = (by structure) and the core's words
const quote = s => '"' + s.replace(/[\\"{}]/g, c => '\\' + c).replace(/\n/g, '\\n') + '"';
export function show(v, inner, canon, quiet) {   // a value as Sprout text; canon: named fields in order; quiet: a held step not yet worked out shows as written
  if (typeof v === 'number') return String(+v.toPrecision(15));
  if (typeof v === 'string') return inner ? quote(v) : v;
  if (typeof v === 'boolean' || v == null) return String(v);
  if (v.fn || v.m) return (v.fn || v.m).text;
  if (v.host) return v.host.name || v.name || '[a word of the host]';
  if (v.t) return '[held]';
  const {n, m} = v.f, keys = m ? [...m.keys()].filter(k => !(typeof k === 'number' && k >= 1 && k <= n)) : [];
  if (canon) keys.sort((a, b) => String(a) < String(b) ? -1 : 1);
  const val = f => quiet && f instanceof Hold && !f.memo && !early(f) ? f.it.text : show(f.v, 1, canon, quiet), one = (k, f) => f.lazy ? `~${k} : ${f.lazy.text}` : `${k} : ${val(f)}`;
  const out = new Array(n + keys.length);
  for (let i = 0; i < n; i++) { const f = v.f.a[i]; out[i] = f.lazy ? f.lazy.text : val(f) }
  for (let i = 0; i < keys.length; i++) { const k = keys[i]; out[n + i] = one(k, v.f.get(k)) }
  return `[${out.join(', ')}]`;
}
const brief = v => { const s = show(v, 1, 0, 1); return s.length > 60 ? s.slice(0, 59) + '…' : s };
const nofield = (v, w, sc) => noField(brief(v), v, w, [...(isCell(v) ? v.f.keys() : []), ...kindCell(v, sc).f.keys()], kindIn(sc, LIT.number).f.has(w));
function inReach(sc) { const out = []; for (let s = sc; s; s = s.up) { out.push(...s.names.keys()); if (s.hold) out.push(...s.hold.cell.f.keys(), ...(s.hold.kc?.f.keys() ?? [])); if (s.whole) out.push(s.whole[0]) } return out }   // the names an unknown one may have meant
export function same(a, b) {   // identity is content: numbers to 15 digits, cells field by field, a cell with | by its text
  if (a === b) return true;
  if (typeof a === 'number' && typeof b === 'number') return show(a) === show(b);
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (a.fn || a.m || b.fn || b.m) return (a.fn || a.m)?.text === (b.fn || b.m)?.text && !!(a.fn || a.m) && !!(b.fn || b.m);
  if (a.host || b.host) return show(a) === show(b);
  if (!isCell(a) || !isCell(b) || a.f.size !== b.f.size) return false;
  const af = a.f, bf = b.f;
  // Keep the previous read order, including any held value before a missing
  // numbered field. The second cell may share the array but have its own bounds.
  for (let i = 0; i < af.n; i++) if (!sameField(af.a[i], i < bf.n ? bf.a[i] : bf.m?.get(i + 1))) return false;
  if (af.m) for (const [k, f] of af.m) if (!sameField(f, bf.get(k))) return false;
  return true;
}
function sameField(f, g) { return !!g && !!f.lazy === !!g.lazy && (f.lazy ? f.lazy.text === g.lazy.text : same(f.v, g.v)) }
export const word = (name, fn, o = {}) => ({ host: fn, name, ...o });
const num = (m, t, w) => typeof m === 'number' ? m : fail(notNumber(w, brief(m), m), t);
const txt = (m, t, w) => typeof m === 'string' ? m : fail(`${w} takes a text, not ${brief(m)}`, t);
const cellOf = (m, t, w) => isCell(m) && !m.fn ? m : fail(`${w} takes a cell, not ${brief(m)}`, t);
const cmp = (w, ok, f) => word(w, (l, m, t) => f(l, ok(m, t, w), t));
const sureEq = (l, m, t, w) => { if ((unsure(l) && (typeof m === 'number' || unsure(m))) || (unsure(m) && (typeof l === 'number' || unsure(l)))) fail(unsureTest(w), t) };   // = on an uncertain number and a number, or two (= none is still asked)
const eq = { '=': word('=', (l, m, t) => (sureEq(l, m, t, '='), same(l, m))), '!=': word('!=', (l, m, t) => (sureEq(l, m, t, '!='), !same(l, m))) };
function lifted(l, w, m, t, sc) {   // a plain number on the left of an uncertain one: made one with the same samples, each l (x - x + l), then w sent
  if (!ARITH.has(w)) fail(unsureRight(show(l), w), t);
  const to = (c, w, b) => { const y = field(c, w, sc); if (!y) fail(`${w} takes a number, not ${brief(m)}`, t); return send(getField(c, y, t, sc), b, t, sc) };
  return to(to(to(m, '-', m), '+', l), w, m) }
const sure = ws => { for (const w in ws) { const h = ws[w].host; ws[w] = word(w, (l, m, t, sc) => unsure(m) ? lifted(l, w, m, t, sc) : h(l, m, t, sc)) } return ws };   // a number's words, an uncertain one on the right
const order = ok => Object.fromEntries([['<', (a, b) => a < b], ['>', (a, b) => a > b], ['<=', (a, b) => a <= b], ['>=', (a, b) => a >= b]].map(([w, f]) => [w, cmp(w, ok, f)]));
export const fields = o => { const f = new Fields(); for (const k in o) f.set(k, { v: o[k] }); return { f } };
export const list = vs => ({ f: new Fields(vs.map(v => ({ v }))) });
// x .. y: [x, y] is exactly [x] .. [y] (as the referee): a cell written in place runs its steps on a copy of x's names; a
// cell already made adds its fields after x's, a name in both an error
const copied = l => use.join === 'shared' ? l.f.copy() : new Fields(l.f.a.slice(0, l.f.n), l.f.n, l.f.m && new Map(l.f.m));   // shares l's numbered fields, and adds past their end
function joinCells(l, m, t) { const r = cellOf(m, t, '..'), n = count(l.f), k = count(r.f), f = copied(l);
  for (const [key, x] of r.f) { const num = typeof key === 'number' && key >= 1 && key <= k; if (!num && f.has(key)) fail(inBoth(key), t); f.set(num ? n + key : key, x) } return joined(l, r, n, f) }
export const join = word('..', function (l, m, t) {
  if (typeof l === 'string') return l + show(m?.t ? force(m) : m);   // a text: what's on the right shown after it
  cellOf(l, t, '..');
  if (!m?.t) return joinCells(l, m, t);
  if (!(m.t.c && !m.t.run && !m.t.c.inputs.length)) return joinCells(l, force(m), t);
  const s = { names: copied(l), up: m.env, depth: m.env.depth, held: true, fixed: true, join: { of: this?.of }, pos: top(l.f) + 1 }; steps(m.t.c, s); return joinedSteps(l, m.t.c, s);
}); join.host.held = true;   // takes its message held
const fieldsOf = (l, t, w) => isCell(l) ? l : fail(noFields(brief(l), w), t);   // the core's words on a cell's fields
const asName = k => typeof k === 'string' && /^[^\s[\]():,|"~{}]+$/.test(k) && !/^-?\d/.test(k);   // a text that reads back as a name
// pairs: a cell's fields as [key, value]: the numbered ones in order, then the rest in name order (as = and the hash see them)
const order1 = f => { const n = count(f), rest = [...f.keys()].filter(k => !(typeof k === 'number' && k >= 1 && k <= n)).sort((a, b) => String(a) < String(b) ? -1 : 1); return [...Array.from({ length: n }, (_, i) => i + 1), ...rest] };
function fromPairs(l, t) {   // the other way: each [key, value] a field; a key is a text that reads as a name, or a whole number from 1
  const f = new Fields();
  for (let i = 1; i <= count(l.f); i++) { const p = l.f.get(i).v, k = isCell(p) && count(p.f) === 2 ? p.f.get(1).v : fail(`from-pairs takes [key, value] pairs, not ${brief(p)}`, t);
    if (!asName(k) && !(Number.isInteger(k) && k >= 1)) fail(`from-pairs: ${brief(k)} can't name a field (a text that reads as a name, or a whole number from 1)`, t);
    if (f.has(k)) fail(`from-pairs: ${brief(k)} is there twice`, t); f.set(k, { v: p.f.get(2).v }) }
  return { f };
}
const CORE = {
  number: { ...eq, ...sure({ ...order(num), ...Object.fromEntries(['+', '-', '*', '/'].map(w => [w, cmp(w, num, OPS[w])])) }), floor: word('floor', l => Math.floor(l), { now: true }), sqrt: word('sqrt', AR.sqrt, { now: true }) },
  text: { ...eq, ...order(txt), '..': join, count: word('count', l => l.length, { now: true }), split: word('split', (l, m, t) => list(l.split(txt(m, t, 'split')))) },
  boolean: { ...eq },
  cell: { ...eq, '..': join, join: word('join', (l, m, t) => Array.from({ length: count(fieldsOf(l, t, 'join').f) }, (_, i) => show(l.f.get(i + 1).v)).join(txt(m, t, 'join'))),
    pairs: word('pairs', (l, m, t) => list(order1(fieldsOf(l, t, 'pairs').f).map(k => list([k, read(l.f.get(k), { names: l.f, depth: 0 }, t)]))), { now: true }),
    'from-pairs': word('from-pairs', (l, m, t) => fromPairs(fieldsOf(l, t, 'from-pairs'), t), { now: true }) },
};
for (const k in CORE) { for (const w in CORE[k]) CORE[k][w].pure = true; G.names.set('literal-' + k, { v: fields(CORE[k]) }) }   // the core's words are pure (decision 99)
for (const [k, v] of Object.entries({ true: true, false: false, print: word('print', (l, m) => (effected('print', !!hooks.effect?.real), hooks.log(show(m)), m)), fail: word('fail', (l, m, t) => fail(show(m), t, true)) })) G.names.set(k, { v });
// try [ … ] (problem 10): its steps run as a run of their own, with every effect refused; [ok : the last value], or
// [error : the message] when one stops it (a run stopped by the time limit is not caught)
const tried = word('try', (l, m, t) => { H.TRY++; try { let v; if (m?.t?.c && !m.t.run && !m.t.c.inputs.length) { const s = { names: new Names(mutableOf(m.t.c)), up: m.env, depth: m.env.depth }; v = steps(m.t.c, s); ended(s.names) } else v = m?.t ? force(m) : m;
  if (v === undefined) fail('try was given nothing to try: send it a step in [ ], as in try [x / y]', t); return fields({ ok: v }) } catch (e) { if (!(e instanceof Fail) || e.late) throw e; return fields({ error: e.message }) } finally { H.TRY-- } });
tried.host.held = true; G.names.set('try', { v: tried });
G.names.set('page-seed', { get v() { return hooks.seed ?? 2026 } });   // the page's seed, given by the host as it runs the page (2026 when it gives none): ring 3's draws read it
export const effect = e => { unpure++; effected(e.effect, !!hooks.effect?.real); return hooks.effect ? hooks.effect(e) : fail(`${e.effect}: there is no loop here to carry out effects`) };

// ---- for hosts: a run the loop started, opened and then worked out a step at a time (one level deep); the other ways in
export function openFile(d, up = G, o = {}) { if (!d.ctx) { prepare(d, null); d.ctx = true } return { d, s: { names: new Names(mutableOf(d)), up, depth: 0, keepGoing: o.keepGoing, errors: [], seed: o.seed, long: true }, i: 0 } }
export function openCall(fn, m, up = G) { const sc = { names: new Fields(), up, depth: 0 }, depth = deeper(0, undefined, fn.fn); return { d: fn.fn, s: open(fn.fn, fn.env, m, fn, { line: 0 }, sc, depth), i: 0, call: fn } }
export function advance(r, more = () => true) {   // the run's steps while more() says so (at least one); true once it has its result
  const n = r.d.items.length;
  for (let first = true; r.i < n; first = false) {
    if (!first && !more()) return false;
    const x = step(r.d, r.i, r.s, !!r.call && r.i === n - 1); r.i++;
    if (x instanceof Tail) { r.s.last = call(x.fn, x.m, x.at, r.s); r.tailed = true }
  }
  r.result = r.call && !r.tailed ? close(r.s, r.s.last, { line: 0 }) : (ended(r.s.names), r.s.last); return true;   // a page run to its end: its names are final
}
export const deep = f => { try { return f() } catch (e) { throw outOfStack(e) } };   // JavaScript's stack ran out first: the same error, at the last call made
export function exec(d, up = G, o = {}) {
  const was = hooks.effect; if (o.effect) hooks.effect = o.effect;
  try { const r = openFile(d, up, o); deep(() => advance(r)); return { cell: { f: r.s.names }, last: r.s.last, errors: r.s.errors, scope: r.s } } finally { hooks.effect = was }
}
export const scope = (c, up = G) => ({ names: c.f, up, depth: 0, long: true });
export const get = (c, name, up = G) => { const sc = scope(c, up), x = field(c, name, sc); return x ? getField(c, x, null, sc) : undefined };
export const call1 = (fn, m, up = G, fx) => { const was = hooks.effect; if (fx) hooks.effect = fx; try { return send(fn, m, { line: 0 }, { names: new Fields(), up, depth: 0 }) } finally { hooks.effect = was } };
export { call1 as call };
export const inside = { find, kindIn, isCell, list, ext, G, queries };   // for wasm.js
export const define = (c, name, v) => { defines++; H.VER++; setName(c.f, name, { v }) };
export function toJS(v) {
  if (!isCell(v)) return typeof v === 'object' ? null : v;
  const n = count(v.f), a = v.f.a, vals = new Array(n); for (let i = 0; i < n; i++) vals[i] = toJS(a[i].v);
  const named = v.f.m ? [...v.f.m] : [];   // the named fields (and numbered ones past a gap): never at 1 to n
  if (!named.length) return vals; const o = {}; for (const [k, f] of named) if ('v' in f) o[k] = toJS(f.v); if (n) o.$ = vals; return o;
}
export function fromJS(x) {
  if (x == null) return false; if (typeof x !== 'object') return x;
  if (Array.isArray(x)) { const a = new Array(x.length); for (let i = 0; i < x.length; i++) { const y = x[i]; a[i] = { v: y === null || y === undefined ? false : typeof y === 'object' ? fromJS(y) : y } } return { f: new Fields(a) } }
  const a = x.$ ? x.$.map(y => ({ v: fromJS(y) })) : []; let m = null;   // as list then set: a text key is always a named field
  for (const k in x) { if (k === '$') continue; const y = x[k]; (m ??= new Map()).set(k, { v: y === null || y === undefined ? false : typeof y === 'object' ? fromJS(y) : y }) }
  return { f: new Fields(a, a.length, m) };
}
