// The numbers strategy, wasm: a run over numbers and cells of numbers written out as a WebAssembly module in the page, byte
// by byte (no toolchain), and run there. Loaded only when the strategy is chosen (harness.js); compile.js asks it first,
// for each cell with | that holds fold, each or times, and does the work itself when the answer is "not this one".
//
// The subset (anything else, anywhere in the run, and the whole run is done in JavaScript as before):
//   values   numbers (doubles, as the referee's), true and false, cells of numbers (numbered fields only), and cells of
//            records given as a message or found outside (numbered fields, each a record with the same named fields,
//            each a number or a cell of numbers)
//   steps    name : chain, and a last step with no name; no :=, no ~, no text
//   chains   a number written; a name (the run's, an input's, or outside it: a number, true, false, a cell as above, or a
//            cell with | that is inlined, never itself); ( one step ); [a, b] of numbers; a cell sent a number (its field);
//            a record's named field; #count; the core's + - * / < > <= >= and floor; the library's max, min, mod, times,
//            fold, each, count, last and ..; if (test) [a, b]; sqrt
//   inputs   as values above, or a cell with | (inlined where it is sent its message, as one found outside)
// Each word must be the one the library or the core gives (by its text, as compile.js's faster words check); a page's
// own + or fold is done in JavaScript. A field asked for that isn't there, an answer that is Infinity or NaN (dividing by zero, too big, a square root of a negative), a number that isn't whole, times sent
// something that isn't finite: the module stops (a trap) and the run is done again in JavaScript, which gives the error
// with its line. Nothing in the subset has an effect, so running again is safe.
import * as C from './compile.js';
import { lazyOf } from './hold.js';
const { find, kindIn, isCell, list, ext, G } = C.inside;

// ---- bytes
const uleb = n => { const o = []; do { let b = n & 127; n >>>= 7; if (n) b |= 128; o.push(b) } while (n); return o };
const sleb = n => { const o = []; for (;;) { const b = n & 127; n >>= 7; if ((n === 0 && !(b & 64)) || (n === -1 && (b & 64))) { o.push(b); return o } o.push(b | 128) } };
const f64c = x => [0x44, ...new Uint8Array(new Float64Array([x]).buffer)], i32c = x => [0x41, ...sleb(x)];
const vec = xs => [...uleb(xs.length), ...xs.flat()], str = s => vec([...new TextEncoder().encode(s)]), section = (id, b) => [id, ...uleb(b.length), ...b];
const F64 = 0x7c, I32 = 0x7f, HEAD = 4096;   // the header: where each input's numbers are, written by JavaScript before a run
const op = { get: i => [0x20, ...uleb(i)], set: i => [0x21, ...uleb(i)], tee: i => [0x22, ...uleb(i)], ld: (o = 0) => [0x2b, 3, ...uleb(o)], st: [0x39, 3, 0], ild: (o = 0) => [0x28, 2, ...uleb(o)],
  top: [0x23, 0], settop: [0x24, 0], ensure: [0x10, 0], trap: [0x00], add: [0x6a], sub: [0x6b], mul: [0x6c], shl: [0x74], ge_u: [0x4f], eq: [0x46], ne: [0x47], f2i: [0xaa], i2f: [0xb7], floor: [0x9c], sqrt: [0x9f] };
const at8 = (p, i) => [...op.get(p), ...op.get(i), ...i32c(3), ...op.shl, ...op.add];   // p + i * 8
const F = { '+': 0xa0, '-': 0xa1, '*': 0xa2, '/': 0xa3, '<': 0x63, '>': 0x64, '<=': 0x65, '>=': 0x66 };

// ---- the library's and the core's words, as found where the run is: the subset takes only these
const LIB = { max: '[n | if (number > n) [number, n]]', min: '[n | if (number < n) [number, n]]', mod: '[n | if (n = 0) [fail "{number} mod 0: dividing by zero has no answer. Check the divisor first: if (n = 0) [none, x mod n]", number - (n * (number / n floor))]]', times: '[f | spread [1, number, [i | v : f i, [v]]]]',
  fold: '[start f | go : [acc a b | mid : ((a + b) / 2 floor), if (a > b) [acc, if (a = b) [f [acc, cell a], go [go [acc, a, mid], mid + 1, b]]]] go [start, 1, cell #count]]', each: '[f | spread [1, cell #count, [i | v : f (cell i), [v]]]]' };
const LAZY = { count: 'cell #count', last: 'cell (cell #count)' };
const core = (k, w) => G.names.get('literal-' + k).v.f.get(w)?.v;
function wordOf(g, env, kind, w) {   // which of the subset's words w is on this kind, here; null if none (or not the library's own)
  const f = kindIn(env, 'literal-' + kind).f.get(w); g.guards.push(() => kindIn(env, 'literal-' + kind).f.get(w) === f); if (!f) return null;
  const L = lazyOf(f); if (L) return LAZY[w] === L.text ? w : 'other';   // a word that is a step (a held field of the kind's cell)
  if (kind === 'number' && (F[w] || w === 'floor' || w === 'sqrt')) return f.v === core('number', w) ? w : 'other';
  if (kind === 'cell' && w === '..') return f.v === C.join ? w : 'other';
  return f.v?.fn && LIB[w] === f.v.fn.text ? w : 'other';
}

// ---- types: num, bool, nums (a cell of numbers: where it starts, how many), recs (records, held as columns), rec (one of
// them: its place), fn (a cell with |, inlined where it is sent its message)
const NUM = { k: 'num' }, BOOL = { k: 'bool' }, NUMS = { k: 'nums' };
const width = t => ({ num: [F64], bool: [I32], nums: [I32, I32], rec: [I32] })[t.k] ?? [];
const same = (a, b) => a.k === b.k && a.r === b.r;
class No extends Error {}
const no = () => { throw new No() };
function shapeOf(v) {   // a value's type as a message, from its first record (marshal checks every one)
  if (typeof v === 'number') return 'n'; if (typeof v === 'boolean') return 'b';
  if (v?.fn && !v.recv && !v.whole) return 'F';
  if (!isCell(v) || v.fn || v.m) return null;
  const f = v.f, n = f.n, named = f.m?.size ?? 0;
  if (!named && (!n || typeof f.a[0].v === 'number')) return 'N';
  if (named || !('v' in f.a[0]) || !isCell(f.a[0].v)) return null;
  const r = f.a[0].v.f; if (r.n || !r.m?.size) return null;
  const ks = []; for (const [k, x] of r.m) { if (typeof k !== 'string' || !('v' in x)) return null; const s = shapeOf(x.v); if (s !== 'n' && s !== 'N') return null; ks.push(k + ':' + s) }
  return 'R{' + ks.sort().join(',') + '}';
}

// ---- the code: a chain at a time, each giving its type and the bytes that leave its value on the stack
class Gen {
  constructor() { this.locals = []; this.slots = []; this.guards = []; this.inline = []; this.caps = new Map() }
  local(ty) { this.locals.push(ty); return this.locals.length - 1 }
  store(t) { const L = width(t).map(ty => this.local(ty)); return { b: { t, L }, c: L.slice().reverse().flatMap(op.set) } }
  load(b) { return b.L.flatMap(op.get) }
  slot(kind, from, shape) {   // an input or a cell found outside: header places, and locals loaded from them at the start
    const s = { kind, from, shape, at: HEAD - 8 * (this.slots.reduce((n, x) => n + x.n, 0) + 1) }; this.slots.push(s); if (s.at < 8) no();
    if (kind === 'n') { s.n = 1; const L = this.local(F64); s.pro = [...i32c(0), ...op.ld(s.at), ...op.set(L)]; return { t: NUM, L: [L] } }
    if (kind === 'b') { s.n = 1; const L = this.local(I32); s.pro = [...i32c(0), ...op.ild(s.at), ...op.set(L)]; return { t: BOOL, L: [L] } }
    const ld = k => { const L = this.local(I32); s.pro.push(...i32c(0), ...op.ild(s.at - 8 * k), ...op.set(L)); return L }; s.pro = [];
    if (kind === 'N') { s.n = 2; return { t: NUMS, L: [ld(0), ld(1)] } }
    const fs = shape.slice(2, -1).split(',').map(x => x.split(':')), r = { len: ld(0), fields: new Map() }; let k = 1;   // records: how many, then each field's columns
    for (const [name, ty] of fs) r.fields.set(name, ty === 'n' ? { t: NUM, col: ld(k++) } : { t: NUMS, offs: ld(k++), data: ld(k++) });
    s.n = k; s.fields = fs; return { t: { k: 'recs', r }, L: [] };
  }
  chain(ts, fr) {
    let v = this.term(ts[0], fr);
    for (let i = 1; i < ts.length; i++) i = this.next(v, ts, i, fr, x => (v = x));
    return v;
  }
  term(t, fr) {
    if (!t) no();
    if (t.n !== undefined) return { t: NUM, c: f64c(t.n) };
    if (t.w !== undefined && !t.held) return this.name(t.w, fr);
    if (t.c && t.run && t.c.items.length === 1 && !t.c.inputs.length && t.c.items[0].name === undefined && !t.c.items[0].change) return this.chain(t.c.items[0].chain, fr);
    const items = literal(t); if (!items) no();   // [a, b]: a cell of numbers, made here
    const vs = items.map(ch => this.chain(ch, fr)); if (vs.some(v => v.t !== NUM)) no();
    return this.append({ t: NUMS, c: [...op.top, ...i32c(0)] }, vs);
  }
  name(w, fr) {
    let root = fr; for (let f = fr; f; root = f, f = f.up) { const b = f.names.get(w); if (b) return { t: b.t, c: this.load(b), b } }
    const env = fr.env, recv = root.recv, look = () => recv?.f.get(w) ?? find(env, w)[0], f = look();   // a method's names: the fields of the cell it was sent to, then its place's
    this.guards.push(() => look() === f && (!f || f.v === v));     if (!f || !('v' in f)) no(); const v = f.v;
    if (typeof v === 'number') return { t: NUM, c: f64c(v) };
    if (typeof v === 'boolean') return { t: BOOL, c: i32c(+v) };
    if (v?.fn && !v.recv && !v.whole) return { t: { k: 'fn', d: v.fn, env: v.env }, c: [] };
    const s = shapeOf(v); if (!s || s === 'n' || s === 'b') no();
    let b = this.caps.get(v); if (!b) this.caps.set(v, b = this.slot(s[0], v, s));
    return { t: b.t, c: this.load(b), b };
  }
  next(v, ts, i, fr, set) {   // ts[i] sent to v (strictly left to right); gives the place of the last term it used
    const t = ts[i], k = v.t.k, env = fr.env;
    if (k === 'num') {
      if (t.w === undefined || t.held) no();
      const w = wordOf(this, env, 'number', t.w);
      const fin = () => { const r = this.local(F64); return [...op.tee(r), ...op.get(r), ...op.get(r), F['-'], ...f64c(0), 0x62, 0x04, 0x40, ...op.trap, 0x0b] };   // Infinity or NaN (r - r isn't 0): stop, and JavaScript gives the error with its line
      if (w === 'floor' || w === 'sqrt') { set({ t: NUM, c: [...v.c, ...op[w], ...(w === 'sqrt' ? fin() : [])] }); return i }
      if (w === 'times') { set(this.loop(v, null, lambda(ts[i + 1], 1), fr, 'times')); return i + 1 }
      if (!(w in F) && !(w in LIB)) no();
      const a = this.term(ts[i + 1], fr); if (a.t !== NUM) no();
      if (F[w]) { const sum = '+-*/'.includes(w); set({ t: sum ? NUM : BOOL, c: [...v.c, ...a.c, F[w], ...(sum ? fin() : [])] }); return i + 1 }
      const x = this.local(F64), y = this.local(F64), gx = op.get(x), gy = op.get(y);
      const c = w === 'mod' ? [...gx, ...gy, ...gx, ...gy, F['/'], ...op.floor, F['*'], F['-'], ...fin()] : [...gx, ...gy, ...gx, ...gy, F[w === 'max' ? '>' : '<'], 0x1b];
      set({ t: NUM, c: [...v.c, ...op.set(x), ...a.c, ...op.set(y), ...c] }); return i + 1;
    }
    if (k === 'bool') {   // [a, b] sent to true or false: the field it picks, worked out alone
      const items = t.c && !t.run && !t.c.inputs.length && t.c.items.every(it => it.name === undefined && !it.change) ? t.c.items : null; if (!items?.length) no();
      const a = this.chain(items[0].chain, fr), b = items[1] ? this.chain(items[1].chain, fr) : null; if (b && !same(a.t, b.t)) no();
      const r = this.store(a.t);
      set({ t: a.t, c: [...v.c, 0x04, 0x40, ...a.c, ...r.c, 0x05, ...(b ? [...b.c, ...r.c] : op.trap), 0x0b, ...this.load(r.b)] }); return i;
    }
    if (k === 'nums' || k === 'recs') {
      if (t.w === '#count') { set({ t: NUM, c: [...this.len(v), ...op.i2f] }); return i }
      const w = t.w !== undefined && !t.held ? wordOf(this, env, 'cell', t.w) : null;
      if (w === 'count') { set({ t: NUM, c: [...this.len(v), ...op.i2f] }); return i }
      if (w === 'last') { const h = this.hold(v); set(this.pick(v, h, [...this.load(h.n), ...op.i2f])); return i }
      if (w === 'fold' || w === 'each') { const m = ts[i + 1];
        if (w === 'each') { set(this.loop(v, null, lambda(m, 1), fr, 'each')); return i + 1 }
        const items = literal(m); if (items?.length !== 2) no();
        set(this.loop(v, items[0], lambda(items[1].length === 1 ? items[1][0] : null, 2), fr, 'fold')); return i + 1 }
      if (w === '..') { if (k !== 'nums') no(); const items = literal(ts[i + 1]);
        if (items) { const vs = items.map(ch => this.chain(ch, fr)); if (vs.some(x => x.t !== NUM)) no(); set(this.append(v, vs)); return i + 1 }
        const r = this.term(ts[i + 1], fr); if (r.t !== NUMS) no(); set(this.append(v, null, r)); return i + 1 }
      if (w) no();
      const m = this.term(t, fr); if (m.t !== NUM) no();   // a cell sent a number: that field
      const h = this.hold(v), K = this.local(F64), gk = op.get(K);
      const check = [...m.c, ...op.tee(K), ...gk, ...op.floor, 0x62, ...gk, ...f64c(1), 0x63, 0x72, ...gk, ...this.load(h.n), ...op.i2f, 0x64, 0x72, 0x04, 0x40, ...op.trap, 0x0b];   // whole, from 1, to how many
      set(this.pick(v, h, gk, check)); return i;
    }
    if (k === 'rec') { const f = t.w !== undefined && !t.held && v.t.r.fields.get(t.w); if (!f) no();
      const I = this.local(I32), base = [...v.c, ...op.set(I)];
      if (f.t === NUM) { set({ t: NUM, c: [...base, ...at8(f.col, I), ...op.ld()] }); return i }
      const o = [...op.get(f.offs), ...op.get(I), ...i32c(2), ...op.shl, ...op.add], s = this.local(I32);
      set({ t: NUMS, c: [...base, ...o, ...op.ild(), ...op.tee(s), ...i32c(3), ...op.shl, ...op.get(f.data), ...op.add, ...o, ...op.ild(4), ...op.get(s), ...op.sub] }); return i;
    }
    if (k === 'fn') {   // a cell with | from outside, sent its message: its steps written here, in its own place
      const d = v.t.d; if (this.inline.includes(d) || this.inline.length > 30 || !plain(d)) no();
      let ms; if (d.inputs.length === 1) ms = [this.term(t, fr)];
      else { const items = literal(t); if (items?.length !== d.inputs.length) no(); ms = items.map(ch => this.chain(ch, fr)) }
      const own = { names: new Map(), up: null, env: v.t.env }, c = [];
      ms.forEach((m, j) => { const s = this.store(m.t); c.push(...m.c, ...s.c); own.names.set(d.inputs[j].name, s.b) });
      this.inline.push(d); const r = this.steps(d, own); this.inline.pop();
      set({ t: r.t, c: [...c, ...r.c] }); return i;
    }
    no();
  }
  len(v) { if (v.t.k === 'recs') return [...v.c, ...op.get(v.t.r.len)]; const s = this.store(NUMS); return [...v.c, ...s.c, ...op.get(s.b.L[1])] }
  hold(v) { if (v.t.k === 'recs') return { n: { L: [v.t.r.len] }, c: v.c }; const s = this.store(NUMS); return { p: { L: [s.b.L[0]] }, n: { L: [s.b.L[1]] }, c: [...v.c, ...s.c] } }
  pick(v, h, k, check) {   // field k (a whole number from 1 to how many) of a held cell; without check, k is known to be in range (last)
    check ??= [...this.load(h.n), ...i32c(0), ...op.eq, 0x04, 0x40, ...op.trap, 0x0b];
    const I = this.local(I32), idx = [...k, ...op.f2i, ...i32c(1), ...op.sub, ...op.set(I)];
    if (v.t.k === 'recs') return { t: { k: 'rec', r: v.t.r }, c: [...h.c, ...check, ...idx, ...op.get(I)] };
    return { t: NUM, c: [...h.c, ...check, ...idx, ...at8(h.p.L[0], I), ...op.ld()] };
  }
  // xs .. [a, b] (vs) or xs .. ys (r): added past xs's end when nothing has been put there since, else xs copied to the top first
  append(v, vs, r) {
    const s = this.store(NUMS), [P, N] = s.b.L, c = [...v.c, ...s.c], T = vs ? vs.map(() => this.local(F64)) : [];
    let Q, M; if (vs) vs.forEach((x, j) => c.push(...this.free(x.c), ...op.set(T[j]))); else { const q = this.store(NUMS); [Q, M] = q.b.L; c.push(...r.c, ...q.c) }
    const more = vs ? i32c(vs.length) : op.get(M), bytes = n => [...n, ...i32c(3), ...op.shl];
    c.push(...op.get(P), ...bytes(op.get(N)), ...op.add, ...op.top, ...op.ne, 0x04, 0x40,   // not at the top: copy xs there
      ...op.top, ...bytes(op.get(N)), ...op.add, ...bytes(more), ...op.add, ...op.ensure, ...op.top, ...op.get(P), ...bytes(op.get(N)), 0xfc, 10, 0, 0, ...op.top, ...op.set(P), 0x0b,
      ...op.get(P), ...bytes(op.get(N)), ...op.add, ...bytes(more), ...op.add, ...op.ensure);
    if (vs) T.forEach((x, j) => c.push(...at8(P, N), ...op.get(x), ...op.st.slice(0, 2), ...uleb(8 * j)));
    else c.push(...at8(P, N), ...op.get(Q), ...bytes(op.get(M)), 0xfc, 10, 0, 0);
    c.push(...op.get(N), ...more, ...op.add, ...op.set(N), ...at8(P, N), ...op.settop, ...op.get(P), ...op.get(N));
    return { t: NUMS, c };
  }
  // fold, each and times: the cell given (its message's names bound to this item and the value so far) written in a loop
  loop(v, start, d, fr, w) {
    const c = [], I = this.local(I32), own = { names: new Map(), up: fr, env: fr.env }; let N, item, acc, out;
    if (w === 'times') { const X = this.local(F64); N = this.local(I32);   // 1 to n: n finite; less than 1 gives none
      c.push(...v.c, ...op.tee(X), ...op.get(X), F['-'], ...f64c(0), 0x62, 0x04, 0x40, ...op.trap, 0x0b, ...op.get(X), ...f64c(1), F['>='], 0x04, 0x7f, ...op.get(X), ...op.floor, ...op.f2i, 0x05, ...i32c(0), 0x0b, ...op.set(N));
      const Y = this.local(F64); item = { t: NUM, L: [Y] } }
    else if (v.t.k === 'recs') { c.push(...v.c); N = v.t.r.len; item = { t: { k: 'rec', r: v.t.r }, L: [I] } }
    else { const s = this.store(NUMS); c.push(...v.c, ...s.c); N = s.b.L[1]; const Y = this.local(F64); item = { t: NUM, L: [Y] }; item.P = s.b.L[0] }
    if (w === 'fold') { const a = this.chain(start, fr); if (!['num', 'bool', 'nums'].includes(a.t.k)) no(); const s = this.store(a.t); c.push(...a.c, ...s.c); acc = s.b; own.names.set(d.inputs[0].name, acc) }
    else { out = this.local(I32); c.push(...op.top, ...op.tee(out), ...op.get(N), ...i32c(3), ...op.shl, ...op.add, ...op.tee(this.local(I32)), ...op.ensure, ...op.get(this.locals.length - 1), ...op.settop) }
    own.names.set(d.inputs[w === 'fold' ? 1 : 0].name, item);
    const body = this.steps(d, own);
    const getItem = w === 'times' ? [...op.get(I), ...i32c(1), ...op.add, ...op.i2f, ...op.set(item.L[0])] : item.P !== undefined ? [...at8(item.P, I), ...op.ld(), ...op.set(item.L[0])] : [];
    let keep;
    if (w === 'fold') { if (!same(body.t, acc.t)) no(); keep = [...body.c, ...acc.L.slice().reverse().flatMap(op.set)] }
    else { if (body.t !== NUM) no(); keep = [...at8(out, I), ...body.c, ...op.st] }
    c.push(...i32c(0), ...op.set(I), 0x02, 0x40, 0x03, 0x40, ...op.get(I), ...op.get(N), ...op.ge_u, 0x0d, 1, ...getItem, ...keep, ...op.get(I), ...i32c(1), ...op.add, ...op.set(I), 0x0c, 0, 0x0b, 0x0b);
    c.push(...(w === 'fold' ? this.load(acc) : [...op.get(out), ...op.get(N)]));
    return { t: w === 'fold' ? acc.t : NUMS, c };
  }
  steps(d, fr) {   // a run's steps: names bound in order, the last step (with no name) its value
    const c = []; let last;
    d.items.forEach((it, j) => {
      if (it.change || it.lazy || String(it.name).startsWith('literal-')) no();
      const v = this.chain(it.chain, fr);
      if (it.name !== undefined) { if (fr.names.has(it.name) || j === d.items.length - 1) no(); const s = this.store(v.t); c.push(...v.c, ...s.c); fr.names.set(it.name, s.b) }
      else if (j === d.items.length - 1) { c.push(...v.c); last = v.t }
      else c.push(...v.c, ...width(v.t).map(() => 0x1a));
    });
    if (!last || last.k === 'fn') no(); return { t: last, c: last.k === 'num' || last.k === 'bool' ? this.free(c) : c };
  }
  // a number or true or false worked out: the room it took is given back (nothing it made can be reached from it), so a
  // loop of runs, or an item added to a cell at the top, doesn't leave its working behind
  free(c) { const S = this.local(I32); return [...op.top, ...op.set(S), ...c, ...op.get(S), ...op.settop] }
}
const plain = d => !d.method && d.inputs.every(x => !x.held && !x.dflt) && new Set(d.inputs.map(x => x.name)).size === d.inputs.length;
const literal = t => t?.c && !t.run && !t.c.inputs.length && !t.c.method && t.c.items.every(it => it.name === undefined && !it.change) ? t.c.items.map(it => it.chain) : null;
const lambda = (t, n) => t?.c && !t.run && t.c.inputs.length === n && plain(t.c) ? t.c : no();

// ---- the module: a cell for room (ensure), the run, its memory and where free room starts (top)
// ensure grows the memory by what is short plus all it holds (at least double), else by what is short (past the most,
// the run traps and is done in JavaScript): V8 counts each grow as external memory, and hundreds of small ones set off full collections
function module(g, body, res) {
  const groups = []; for (const ty of g.locals) groups.at(-1)?.[1] === ty ? groups.at(-1)[0]++ : groups.push([1, ty]);
  const short = [0x20, 0, 0x3f, 0, ...i32c(16), 0x74, 0x6b, ...i32c(16), 0x76, ...i32c(1), 0x6a], failed = [0x40, 0, ...i32c(-1), 0x46, 0x04, 0x40];   // pages short; grow, and if it can't
  const ensure = [0x20, 0, 0x3f, 0, ...i32c(16), 0x74, 0x4b, 0x04, 0x40, ...short, 0x3f, 0, 0x6a, ...failed, ...short, ...failed, 0x00, 0x0b, 0x0b, 0x0b, 0x0b];
  const code = (locals, b) => { const x = [...vec(locals.map(([n, ty]) => [...uleb(n), ty])), ...b]; return [...uleb(x.length), ...x] };
  return new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0,
    ...section(1, vec([[0x60, ...vec([I32]), ...vec([])], [0x60, ...vec([]), ...vec(res)]])), ...section(3, vec([[0], [1]])),
    ...section(5, vec([[1, 1, ...uleb(32768)]])), ...section(6, vec([[I32, 1, ...i32c(HEAD), 0x0b]])),
    ...section(7, vec([[...str('run'), 0, 1], [...str('mem'), 2, 0], [...str('top'), 3, 0]])),
    ...section(10, vec([code([], ensure), code(groups, [...body, 0x0b])]))]);
}
export const stats = { ran: 0, compiled: 0, compileMs: 0, declined: 0, trapped: 0 };
function build(d, env, recv, shapes, fns = []) {
  const t0 = performance.now(), g = new Gen(), fr = { names: new Map(), up: null, env, recv };
  d.inputs.forEach((x, j) => fr.names.set(x.name, shapes[j] === 'F' ? { t: { k: 'fn', d: fns[j].fn, env: fns[j].env }, L: [] } : g.slot(shapes[j][0], ['in', j], shapes[j])));
  const r = g.steps(d, fr), res = width(r.t); if (r.t.k === 'rec') no();
  const bytes = module(g, [...g.slots.flatMap(s => s.pro), ...r.c], res);
  const inst = new WebAssembly.Instance(new WebAssembly.Module(bytes)); stats.compiled++; const ms = performance.now() - t0; stats.compileMs += ms;
  return { env, recv, fns: shapes.map((s, j) => s === 'F' ? fns[j] : null), guards: g.guards, slots: g.slots, t: r.t, x: inst.exports, bytes: bytes.length, ms };
}
// the message's values written into the module's memory, as each slot says; false when one isn't what its shape says
export function marshal(e, given) {
  const vals = e.slots.map(s => s.from[0] === 'in' ? given[s.from[1]] : s.from);
  let need = HEAD;
  for (const [j, s] of e.slots.entries()) { const v = vals[j];
    if (s.kind === 'N') need += 8 * v.f.n;
    else if (s.kind === 'R') { const n = v.f.n; for (const [name, ty] of s.fields) need += ty === 'n' ? 8 * n : 8 * Math.ceil((n + 1) / 2) + 8 * count2(v, name); } }
  const mem = e.x.mem, room = need - mem.buffer.byteLength; if (room > 0 && mem.grow(Math.ceil(room / 65536)) < 0) return false;
  const D = new Float64Array(mem.buffer), U = new Int32Array(mem.buffer); let top = HEAD;
  for (const [j, s] of e.slots.entries()) { const v = vals[j], h = s.at >> 3;
    if (s.kind === 'n') { if (typeof v !== 'number') return false; D[h] = v; continue }
    if (s.kind === 'b') { if (typeof v !== 'boolean') return false; U[h * 2] = +v; continue }
    if (!isCell(v) || v.fn || (v.f.m?.size)) return false;
    const n = v.f.n, a = v.f.a;
    if (s.kind === 'N') { U[h * 2] = top; U[h * 2 - 2] = n; const b = top >> 3; for (let i = 0; i < n; i++) { const f = a[i]; if (!('v' in f) || typeof f.v !== 'number') return false; D[b + i] = f.v } top += 8 * n; continue }
    U[h * 2] = n; let k = 1;
    for (let i = 0; i < n; i++) { const r = a[i].v; if (!isCell(r) || r.fn || r.f.n || r.f.m?.size !== s.fields.length) return false }
    for (const [name, ty] of s.fields) {
      if (ty === 'n') { U[(h - k++) * 2] = top; const b = top >> 3;
        for (let i = 0; i < n; i++) { const x = a[i].v.f.m.get(name); if (!x || !('v' in x) || typeof x.v !== 'number') return false; D[b + i] = x.v }
        top += 8 * n; continue }
      const offs = top, data = offs + 8 * Math.ceil((n + 1) / 2); U[(h - k++) * 2] = offs; U[(h - k++) * 2] = data; let o = 0;
      for (let i = 0; i < n; i++) { U[(offs >> 2) + i] = o; const x = a[i].v.f.m.get(name); if (!x || !('v' in x) || !isCell(x.v) || x.v.fn || x.v.f.m?.size) return false;
        const c = x.v.f; for (let q = 0; q < c.n; q++) { const y = c.a[q]; if (!('v' in y) || typeof y.v !== 'number') return false; D[(data >> 3) + o++] = y.v } }
      U[(offs >> 2) + n] = o; top = data + 8 * o }
  }
  e.x.top.value = top; return true;
}
const count2 = (v, name) => { let t = 0; for (let i = 0; i < v.f.n; i++) { const c = v.f.a[i].v?.f?.m?.get(name)?.v; t += isCell(c) ? c.f.n : 0 } return t };   // numbers in all of a field's cells
// compile.js asks this for a run about to start: its value, or undefined (then the run is done in JavaScript)
// A run a page's or a host's own step starts (depth 1 at most: a library word adds none, decision 96), or a library word's anywhere (one with a note's example: forecast's
// monte-carlo, network's levels-pass): a page's inner cell sent its message from inside a loop done in JavaScript would
// copy its message into the module every time; a library word is sent its message once for a whole piece of work. A
// library word's inner cell (no example of its own) is sent from inside its word's loop at any depth, so it is left too.
ext.wasm = function (d, env, m, depth, recv) {
  if (d.wasmNo || (d.example === undefined && (depth > 1 || d.u?.lib))) return;
  if (d.wasmLoops === undefined) d.wasmLoops = plain(d) && /(^|[\s[(])(fold|each|times)([\s\])]|$)/.test(d.text);
  if (!d.wasmLoops || m?.t || m === undefined) return;
  const given = d.inputs.length === 1 ? [m] : gather(d, m); if (!given) return;
  const shapes = given.map(shapeOf); if (shapes.includes(null)) return;
  const key = shapes.join(' '), cache = d.wasm ??= new Map(); let e = cache.get(key);
  if (!e || e.env !== env || e.recv !== recv || !sameFns(e, given) || !e.guards.every(f => f())) {
    try { e = build(d, env, recv, shapes, given) } catch (x) { if (!(x instanceof No)) throw x; e = { env, recv, fns: given.map(v => v?.fn ? v : null), no: true, guards: [] }; stats.declined++ }
    cache.set(key, e); if (cache.size > 8) d.wasmNo = true }
  if (e.no || !marshal(e, given)) return;
  let r; try { r = e.x.run() } catch (x) { if (!(x instanceof WebAssembly.RuntimeError)) throw x; stats.trapped++; return }
  stats.ran++;
  if (e.t.k === 'num') return r; if (e.t.k === 'bool') return r === 1;
  const [p, n] = r, D = new Float64Array(e.x.mem.buffer, p, n); return list(Array.from(D));
};
// a cell with | given as an input is written into the code: the same definition in the same place, or the code is made again
const sameFns = (e, given) => (e.fns ?? []).every((f, j) => !f || (given[j]?.fn === f.fn && given[j].env === f.env));
function gather(d, m) {   // several names take the fields of the cell sent, by name or position (compile.js's gather)
  if (!isCell(m) || m.fn) return null; let k = 1; const out = [];
  for (const x of d.inputs) { const f = m.f.get(x.name) ?? m.f.get(k++); if (!f || !('v' in f)) return null; out.push(f.v) }
  return out;
}
export const inspect = (fn, m) => { const given = fn.fn.inputs.length === 1 ? [m] : gather(fn.fn, m); return build(fn.fn, fn.env, fn.recv, given.map(shapeOf), given) };   // for measuring: a fresh module, and its compile time
