// Sprout's core: the reference evaluator, on one page. This page is the definition of the language
// (docs/REVIEW-SPROUT-2.md has the decisions; 2/sprout/NOTES.md the rules this page had to settle, as questions). A faster
// engine must give the same results. Slow on purpose, and meant to be read.
// The evaluator is written as generators: before each step (one compound expression) it yields, so a host can pause a run
// between any two steps and go on later; an effect (`rfi save`) is yielded to the host, which gives back its result.
export const hooks = { log: s => console.log(s), watch: null, step: null, pause: null };   // pause: may the run stop before this step?
export class Fail extends Error {}   // an error stops the run; the host turns it into an event
const where = t => `${t?.u?.name ? t.u.name + ' ' : ''}line ${t?.line ?? '?'}`;
export const fail = (msg, t) => { throw Object.assign(new Fail(t ? `${where(t)}: ${msg}` : msg), { line: t?.line, unit: t?.u }) };

// ---- Text to tokens: numbers, words, texts, punctuation. Lines and indents are settled here. ----
const RX = [['n', /-?\d+(\.\d+)?/y], ['w', /[^\s[\]():,|"~{}]+/y], ['p', /:=|[[\]():,|~]/y]];
const blank = /[ \t\r]*\n/y, space = /[ \t\r]+/y, indent = /[ \t]*/y, ESC = { '{': '{', '}': '}', '"': '"', '\\': '\\', n: '\n' };
const at = (rx, s, i) => { rx.lastIndex = i; return rx.exec(s)?.[0] ?? null };
function text(src, i, t) {   // "…{step}…" from the quote at i: [end, pieces]; the odd pieces are Sprout
  const segs = ['']; let j = i + 1;
  for (; src[j] !== '"'; j++) {
    if (j >= src.length) fail('a " is never closed', t);
    if (src[j] === '\\' && ESC[src[j + 1]]) segs[segs.length - 1] += ESC[src[++j]];
    else if (src[j] === '{') { let d = 1, e = j + 1;   // count braces to the matching one, skipping texts inside
      for (; d; e++) { if (e >= src.length) fail('a { is never closed', t); if (src[e] === '"') e = text(src, e, t)[0]; else d += src[e] === '{' ? 1 : src[e] === '}' ? -1 : 0 }
      segs.push(src.slice(j + 1, e - 1), ''); j = e - 1 }
    else segs[segs.length - 1] += src[j];
  }
  return [j, segs];
}
// Lines, inside brackets or not: a line indented further than the line above opens a cell, the line's last term, unless
// the line above ends with a comma, an open bracket or | (then it carries on). The same indent starts a new step; a smaller
// one closes cells back to the line it lines up with. Each bracket keeps its own indents.
function tokens(src, u, line = 1) {
  const out = [], open = [], push = (k, v, at = i, end = i) => out.push({ k, v, line, u, at, end, col: at - src.lastIndexOf('\n', at - 1) - 1 }); let i = 0, m;
  const skipBlank = () => { while ((m = at(blank, src, i)) !== null) { i += m.length; line++ } };
  skipBlank(); let here = at(indent, src, i).length; const frames = [[{ n: here }]];
  const close = () => { for (const e of frames.pop().reverse()) if (e.block) { push(']'); out.at(-1).ind = true } };
  while (i < src.length) {
    if (src[i] === '\n') {
      i++; line++; skipBlank();
      const n = here = at(indent, src, i).length, last = out.at(-1)?.k, st = frames.at(-1);
      if (i + n >= src.length || '])'.includes(src[i + n])) continue;   // the end, or a closing bracket ends its own lines
      if (',[(|'.includes(last ?? '-')) { if (n > st.at(-1).n) st.push({ n }); continue }   // the step carries on
      if (n > st.at(-1).n) { st.push({ n, block: true }); push('['); Object.assign(out.at(-1), { col: 1e9, ind: true }); continue }
      while (n < st.at(-1).n && st.length > 1) if (st.pop().block) push(']');
      if (n !== st.at(-1).n) fail('this indent lines up with no line above', { line, u });
      push(','); continue;
    }
    if ((m = at(space, src, i))) { i += m.length; continue }
    if (src[i] === '"') { const [e, segs] = text(src, i, { line, u }); push(segs.length > 1 ? 'i' : 's', segs.length > 1 ? segs : segs[0], i, e + 1);
      line += src.slice(i, e).split('\n').length - 1; i = e + 1; continue }
    const r = RX.find(([, rx]) => at(rx, src, i)); if (!r) fail(`can't read ${src[i]}`, { line, u });
    m = at(r[1], src, i); const s = i; i += m.length;
    if (r[0] === 'n') push('n', +m, s);
    else if (r[0] === 'w') { if (m === '!') push('!', m, s); else if (m.endsWith('!') && m !== '!=') { push('w', m.slice(0, -1), s, i - 1); push('!', '!', i - 1) } else push('w', m, s) }
    else { if ('[('.includes(m)) { open.push({ c: m, line }); frames.push([{ n: here }]) }
      if ('])'.includes(m)) { if (open.pop()?.c !== (m === ']' ? '[' : '(')) fail(`this ${m} matches nothing`, { line, u }); close() } push(m, m, s) }
  }
  if (open.length) fail(`a ${open.at(-1).c} is never closed`, { line: open.at(-1).line, u });
  close(); return out;
}

// ---- Tokens to cells. One pass, left to right; only ':', ':=' and '|' look back at the words before them. ----
export function load(src, name = '') { const p = { t: tokens(src, { name }), i: 0, src }, d = cell(p, null); if (p.i <= p.t.length) fail('this ] matches nothing', p.t[p.i - 1]); return d }
function cell(p, open) {   // the steps up to the matching ] or )
  const d = { inputs: [], items: [] }; let raw = [], cur = [], lhs = null, op = null, bar = false, t;
  const end = () => { const f = (lhs || cur)[0]; if (f) { if (lhs && !cur.length) fail(`nothing after ${op}`, f); raw.push({ lhs, op, chain: cur, line: f.line, u: f.u, col: f.col, at: f.at }) } cur = []; lhs = op = null };
  for (; (t = p.t[p.i++]) && t.k !== ']' && t.k !== ')';) {
    if (t.k === ',') end();
    else if (t.k === ':' || t.k === ':=') { if (lhs || !cur.length) fail(`only names may stand before ${t.k}`, t); lhs = cur; op = t.k; cur = [] }
    else if (t.k === '|') { end(); if (bar) fail('a cell has one |', t); bar = true; raw.forEach(it => inputs(d, it)); raw = [] }
    else if (t.k === '!') { if (!cur.length) fail('! goes after a value', t); const b = cur.pop(); cur.push({ bang: b, line: b.line, u: t.u, col: b.col, at: b.at, end: t.end }) }
    else cur.push(parse(p, t));
  }
  end(); const last = p.t[p.i - 2];
  for (const it of raw) d.items.push(step(it, p, last));
  d.text = '[' + p.src.slice(open && !open.ind ? open.end : open ? open.at : 0, t ? t.at : p.src.length).trim().replace(/\s+/g, ' ') + ']';
  const own = new Set();   // a cell without | that changes a name it doesn't own is a method: it runs when sent, inside the cell that got it
  d.method = !d.inputs.length && d.items.some(it => { if (it.name !== undefined) own.add(it.name); return it.change && !own.has(it.change[0]) });
  return d;
}
function step(it, p, last) {
  const s = { chain: it.chain, line: it.line, u: it.u, col: it.col, text: it.chain.length ? p.src.slice(it.chain[0].at ?? it.at, it.chain.at(-1).end ?? last?.end).trim() : '' };
  if (!it.lhs) return s;
  const x = it.lhs[0], name = x.w ?? x.n;
  if (it.op === ':') { if (it.lhs.length > 1 || name === undefined) fail(': makes one name: to change a field, write cell field := …', it);
    if (name === '#count') fail('#count is worked out by the core', it); return { ...s, name, lazy: !!x.held } }
  if (x.w === undefined || it.lhs.some(y => y.held || (y.w ?? y.n) === undefined)) fail('only a name, and the fields to one, may stand before :=', it);
  return { ...s, change: it.lhs.map(y => y.w ?? y.n) };
}
const inputs = (d, it) => (it.lhs || it.chain).forEach((x, k, ws) => {
  if (x.w === undefined || it.op === ':=') fail('only names may stand before |', x);
  d.inputs.push({ name: x.w, held: !!x.held, dflt: it.lhs && k === ws.length - 1 ? it.chain : null });
});
function parse(p, t) {
  const { line, u, col, at, end } = t, here = { line, u, col, at, end };
  if (t.k === 'w') return { w: t.v, ...here };
  if (t.k === 'n') return { n: t.v, ...here };
  if (t.k === 's') return { s: t.v, ...here };
  if (t.k === '~') { const n = p.t[p.i++]; if (n?.k !== 'w') fail('~ goes before a name', t); return { w: n.v, held: true, ...here, end: n.end } }
  if (t.k === '[' || t.k === '(') { const c = cell(p, t); return { c, run: t.k === '(', ...here, end: p.t[p.i - 1]?.end } }
  if (t.k === 'i') return { parts: t.v.map((s, k) => k % 2 ? inner(s, t) : s), ...here };
  fail(`${t.k} can't start a step`, t);
}
function inner(src, t) {   // the one step inside { } in a text
  const d = cell({ t: tokens(src, t.u, t.line), i: 0, src }, null);
  if (d.items.length !== 1 || d.items[0].name !== undefined || d.items[0].change || d.inputs.length) fail('put one step inside { } in a text', t);
  return d.items[0].chain;
}

// ---- Values: a number, a text, true or false; a cell { f: fields } (a field is { v }, or { lazy, env } worked out when
// asked); a function { fn, env } (a cell with |); a method { m, env } (a cell without | that changes); a word of the host
// { host }. A held input is a thunk { t, env } until it's worked out. Scopes: { names, up } (a cell's fields are its names).
export const STEP = Object.freeze({ step: true }), LIMIT = 400;
export const isCell = v => v instanceof Object && v.f instanceof Map;
export const count = f => { let n = 0; while (f.has(n + 1)) n++; return n };   // #count: from 1 to the first gap
const kindOf = v => typeof v === 'number' ? 'number' : typeof v === 'string' ? 'text' : typeof v === 'boolean' ? 'boolean' : 'cell';
class Changed { constructor(cell, value) { this.cell = cell; this.value = value } }   // a method's changed cell, and its final value
export const G = { names: new Map(), up: null, depth: 0 };
function find(sc, n) { for (let s = sc; s; s = s.up) { const f = s.names.get(n); if (f) return [f, s] } return [] }
const lazies = new WeakMap();
function* read(f, s, t, depth) {   // a field's value: plain; a held input, worked out once; lazy, worked out in the cell that holds it
  if ('v' in f) return f.v;
  if (f.h) return yield* force(f.h);
  const memo = lazies.get(s.names) || lazies.set(s.names, new Map()).get(s.names); if (memo.has(f)) return memo.get(f);
  const v = yield* chain(f.lazy.chain, { names: s.names, up: f.env, depth: deeper(depth ?? s.depth, t) }); memo.set(f, v); return v;
}
const deeper = (d = 0, t) => d + 1 > LIMIT ? fail(`this goes deeper than ${LIMIT} calls (a recursion that never ends?)`, t) : d + 1;
function* force(h) { if (!('v' in h)) h.v = yield* term(h.t, h.env); return h.v }
function* term(t, sc) {
  if (t.n !== undefined) return t.n;
  if (t.s !== undefined) return t.s;
  if (t.chain) return yield* chain(t.chain, sc);
  if (t.bang) return yield* bang(yield* term(t.bang, sc), t, sc);
  if (t.parts) { let s = ''; for (const [k, p] of t.parts.entries()) s += k % 2 ? show(yield* chain(p, sc)) : p; return s }
  if (t.w !== undefined) { const [f, s] = find(sc, t.w); if (!f) fail(`unknown name ${t.w}`, t); if (t.held && !f.h) fail(`~${t.w}: ${t.w} isn't a held input`, t); return yield* read(f, s, t, sc.depth) }
  if (t.run) { const s = { names: new Map(), up: sc, through: true, depth: sc.depth }; yield* steps(t.c, s); return yield* bang({ f: s.names }, t, sc) }   // ( … ) is [ … ]!
  return yield* make(t.c, sc);
}
function* make(d, sc) {   // a [ ] written as a value: a function, a method, or a cell whose plain fields are worked out now
  if (d.inputs.length) return { fn: d, env: sc };
  if (d.method) return { m: d, env: sc };
  const s = { names: new Map(), up: sc, depth: sc.depth, through: true }; yield* steps(d, s); return { f: s.names };   // a change made in it goes back out
}
function* bang(v, t, sc) {   // x! : a cell's value, its last numbered field; a function's, called with no message
  if (v?.t) v = yield* force(v);
  if (isCell(v)) { const n = count(v.f); if (!n) fail('this cell gives no value', t); v = yield* read(v.f.get(n), { names: v.f, depth: sc.depth }, t) }
  return v?.fn ? yield* run(v.fn, v.env, undefined, v, t, sc) : v;
}
// a cell's steps, in order, each kept: a name (an error if it's this cell's already), a change (:=), or a value (the next
// numbered field). Gives the last value. A host may ask to go on past a failed step (keepGoing) or give a step's value (seed).
function* steps(d, s) {
  let last;
  for (const it of d.items) {
    if (hooks.pause?.(it)) yield STEP; hooks.step?.(it);
    try {
      const seeded = s.seed?.(it);
      if (it.change) { yield* assign(s, it.change, yield* chain(it.chain, s), it); continue }
      if (it.name !== undefined) { if (s.names.has(it.name)) fail(`${it.name} is a name here already: write ${it.name} := … to change it`, it);
        const v = it.lazy ? undefined : seeded !== undefined ? seeded : yield* chain(it.chain, s);
        s.names.set(it.name, it.lazy ? { lazy: it, env: s.up } : { v }); if (!it.lazy) hooks.watch?.(it, v, s); continue }
      last = seeded !== undefined ? seeded : yield* chain(it.chain, s); s.names.set(count(s.names) + 1, { v: last }); hooks.watch?.(it, last, s);
    } catch (e) { if (!s.keepGoing || !(e instanceof Fail)) throw e; s.errors.push([it, e]) }
  }
  return last;
}
// x := v, or a path (rfi status := v): in this cell, through round brackets, or in the cell a method got its message as
function* assign(s, path, v, t) {
  for (let x = s; x; x = x.through ? x.up : !x.holder && x.up?.holder ? x.up : null) {
    const f = x.names.get(path[0]); if (!f) continue;
    const nv = path.length > 1 ? yield* setIn(yield* read(f, x, t), path.slice(1), v, t, x.depth) : v;
    if (x.holder) { const f = new Map(x.names).set(path[0], { v: nv }); x.names = f; x.holder.cell = { f }; x.holder.changed = true }   // a changed copy
    else x.names.set(path[0], { v: nv });
    return;
  }
  fail(`${path[0]} isn't a name of this cell: := changes a name that exists here (: makes a new one)`, t);
}
function* setIn(c, [k, ...rest], v, t, depth) {
  if (!isCell(c) || !c.f.has(k)) fail(`${brief(c)} has no field ${k} to change`, t);
  return { f: new Map(c.f).set(k, { v: rest.length ? yield* setIn(yield* read(c.f.get(k), { names: c.f, depth }, t), rest, v, t, depth) : v }) };
}
// strictly left to right: x y is x's field y if it has one (its own, else its kind's, from where it's used), else y's value
// sent to x. A method's changed cell goes back to the name or path the message came through; the line gives its final value.
const NO = {}, plain = (t, sc) => { if (t.n !== undefined) return t.n; if (t.s !== undefined) return t.s;   // a literal or a plain name: no generator needed
  if (t.w !== undefined && !t.held) { const [f] = find(sc, t.w); if (f && 'v' in f) return f.v } return NO };
function* chain(ts, sc) {
  let v = plain(ts[0], sc); if (v === NO) { const f = ts.length > 1 && ts[0].w !== undefined && find(sc, ts[0].w)[0]; v = f?.h ?? (yield* term(ts[0], sc)) }   // a held input stays held as a receiver
  let path = ts[0].w !== undefined && !ts[0].held ? [ts[0].w] : null;
  for (let i = 1; i < ts.length; i++) {
    const t = ts[i];
    if (v?.t) {   // a held cell: #count and a number pick from it without working the rest out
      const lit = v.t.c && !v.t.run && !v.t.c.inputs.length;
      if (lit && t.w === '#count') { v = v.t.c.items.filter(it => it.name === undefined && !it.change).length; path = null; continue }
      const k = lit && !(t.w !== undefined && field({ f: new Map() }, t.w, sc)) ? yield* term(t, sc) : undefined;
      if (typeof k === 'number') { v = yield* pick(v, k, t, sc); path = null; continue }
      v = yield* force(v); if (k !== undefined) { v = yield* send(v, k, t, sc); path = null; continue } }
    const x = t.w !== undefined && !t.held ? field(v, t.w, sc) : null; let r;
    if (x) { r = x.own && 'v' in x.f && !x.f.v?.fn && !x.f.v?.m && !x.f.v?.host ? x.f.v : x.kind && x.f.v?.host && !x.f.v.now ? { ...x.f.v, recv: v } : yield* getField(v, x, t, sc); if (!(r instanceof Changed)) { if (!(x.own && r?.recv === v)) path = path && x.own && !x.f.lazy ? [...path, t.w] : null; v = r; continue } }
    else {
      if (t.w !== undefined && !t.held && !find(sc, t.w)[0]) fail(`${brief(v)} has no field ${t.w}`, t);
      let m; if (t.held) { const [f] = find(sc, t.w); if (!f?.h) fail(`~${t.w}: ${t.w} isn't a held input`, t); m = holds(v) ? f.h : yield* force(f.h) }
      else if (holds(v)) m = { t, env: sc }; else { m = plain(t, sc); if (m === NO) m = yield* term(t, sc) }
      if (v?.host) { r = v.host(v.recv, m, t, sc); if (r?.next) r = yield* r } else r = yield* send(v, m, t, sc); if (!(r instanceof Changed)) { path = path && isCell(v) && typeof m === 'number' ? [...path, m] : null; v = r; continue }
    }
    if (path) { yield* assign(sc, path, r.cell, t); v = r.value !== undefined ? r.value : r.cell }   // the change goes back where it came from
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
function* getField(v, x, t, sc) {
  if (x.count) return count(v.f);
  if (x.own) { if (x.f.lazy) return yield* read(x.f, { names: v.f, depth: sc.depth }, t);   // worked out inside the cell that was asked
    const w = x.f.v ?? (yield* read(x.f, { names: v.f, depth: sc.depth }, t));
    if (w?.fn || w?.host) return { ...w, recv: v };   // a method: it will run inside v, with v's fields as its names
    if (w?.m) return yield* run(w.m, w.env, undefined, { recv: v }, t, sc);
    return w }
  const word = x.kind, f = x.f;   // a kind's word: the value itself goes by the kind's name (number, text, boolean, cell)
  if (f.lazy) return yield* chain(f.lazy.chain, { names: new Map([[word, { v }]]), up: f.env, depth: deeper(sc.depth, t) });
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
    fail(t.w !== undefined ? `${brief(v)} has no field ${t.w}` : `a cell is sent a number, to give that field; ${brief(v)} was sent ${brief(m)}`, t) }
  fail(t.w !== undefined ? `${brief(v)} has no field ${t.w}` : `${brief(v)} takes no message`, t);
}
function* pick(m, k, t, sc) {   // a held [a, b] gives one field and works out only that one
  if (m?.t?.c && !m.t.run && !m.t.c.inputs.length) { let n = 0;
    for (const it of m.t.c.items) if (it.name === undefined && !it.change && ++n === k) return yield* chain(it.chain, { names: new Map(), up: m.env, depth: sc.depth, through: true });
    fail(`${k === 1 ? 'true' : 'false'} picks field ${k}, and this cell has ${n}`, t) }
  const c = m?.t ? yield* force(m) : m; if (!isCell(c) || !c.f.has(k)) fail(`true and false pick a field of the cell sent to them: send [this, that]`, t);
  return yield* read(c.f.get(k), { names: c.f, depth: sc.depth }, t);
}
// a call: a new cell (a run) holds the message's names and the body's steps; it gives its last value. Run as a method, its
// names are the receiving cell's fields; a change to one makes a changed copy, given back as Changed.
function* run(d, env, m, callee, t, sc) {
  let up = env, holder = null;
  if (callee.recv) { holder = { cell: callee.recv, changed: false }; up = { names: callee.recv.f, up: env, holder, depth: sc.depth } }
  else if (callee.whole) up = { names: new Map([[callee.whole[0], { v: callee.whole[1] }]]), up: env };
  const s = { names: new Map(), up, depth: deeper(sc.depth, t) };
  yield* unpack(d, m, s, t);
  const last = yield* steps(d, s);
  if (holder?.changed) return new Changed(holder.cell, last);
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
    if (!h) { if (!x.dflt) fail(`${x.name} is missing: send ${ins.length > 1 ? 'a cell with it' : 'it'}`, t); h = { t: { chain: x.dflt }, env: s } }
    s.names.set(x.name, x.held ? { h } : { v: yield* force(h) });
  }
}

// ---- Canonical text, = and the core's words ----
const quote = s => '"' + s.replace(/[\\"{}]/g, c => '\\' + c).replace(/\n/g, '\\n') + '"';
export function show(v, inner, canon) {   // a value as Sprout text; canon: named fields in order, for = and the hash
  if (typeof v === 'number') return String(+v.toPrecision(15));
  if (typeof v === 'string') return inner ? quote(v) : v;
  if (typeof v === 'boolean' || v == null) return String(v);
  if (v.fn || v.m) return (v.fn || v.m).text;
  if (v.host) return v.host.name || v.name || '[a word of the host]';
  if (v.t) return '[held]';
  const n = count(v.f), keys = [...v.f.keys()].filter(k => !(typeof k === 'number' && k >= 1 && k <= n));
  if (canon) keys.sort((a, b) => String(a) < String(b) ? -1 : 1);
  const one = (k, f) => f.lazy ? `~${k} : ${f.lazy.text}` : `${k} : ${show(f.v, 1, canon)}`;
  return `[${[...Array.from({ length: n }, (_, i) => show(v.f.get(i + 1).v ?? v.f.get(i + 1).lazy?.text, 1, canon)), ...keys.map(k => one(k, v.f.get(k)))].join(', ')}]`;
}
const brief = v => { const s = show(v, 1); return s.length > 60 ? s.slice(0, 59) + '…' : s };
export const same = (a, b) => a === b || (typeof a === 'number' && typeof b === 'number' ? show(a) === show(b) : typeof a === 'object' && typeof b === 'object' && show(a, 1, 1) === show(b, 1, 1));   // identity is content (numbers to 15 digits; functions: their text)
export const word = (name, fn, o = {}) => ({ host: fn, name, ...o });
const num = (m, t, w) => typeof m === 'number' ? m : fail(`${w} takes a number, not ${brief(m)}`, t);
const txt = (m, t, w) => typeof m === 'string' ? m : fail(`${w} takes a text, not ${brief(m)}`, t);
const cellOf = (m, t, w) => isCell(m) && !m.fn ? m : fail(`${w} takes a cell, not ${brief(m)}`, t);
const cmp = (w, ok, f) => word(w, (l, m, t) => f(l, ok(m, t, w)));
const eq = { '=': word('=', (l, m) => same(l, m)), '!=': word('!=', (l, m) => !same(l, m)) };
const order = ok => Object.fromEntries([['<', (a, b) => a < b], ['>', (a, b) => a > b], ['<=', (a, b) => a <= b], ['>=', (a, b) => a >= b]].map(([w, f]) => [w, cmp(w, ok, f)]));
export const fields = o => ({ f: new Map(Object.entries(o).map(([k, v]) => [k, { v }])) });
export const join = word('..', (l, m, t) => {   // the right side's numbered run after the left's; named fields merge, the right side wins
  if (typeof l === 'string') return l + show(m);
  const r = cellOf(m, t, '..'), n = count(l.f), k = count(r.f), f = new Map(l.f);
  for (const [key, x] of r.f) f.set(typeof key === 'number' && key >= 1 && key <= k ? n + key : key, x); return { f };
});
const kinds = {
  number: { ...eq, ...order(num), ...Object.fromEntries([['+', (a, b) => a + b], ['-', (a, b) => a - b], ['*', (a, b) => a * b], ['/', (a, b) => a / b]].map(([w, f]) => [w, cmp(w, num, f)])),
    floor: word('floor', l => Math.floor(l), { now: true }) },
  text: { ...eq, ...order(txt), '..': join, size: word('size', l => l.length, { now: true }),
    split: word('split', (l, m, t) => list(l.split(txt(m, t, 'split')))) },
  boolean: { ...eq },
  cell: { ...eq, '..': join, join: word('join', (l, m, t) => Array.from({ length: count(l.f) }, (_, i) => show(l.f.get(i + 1).v)).join(txt(m, t, 'join'))) },
};
export const list = vs => ({ f: new Map(vs.map((v, i) => [i + 1, { v }])) });
for (const k in kinds) G.names.set('literal-' + k, { v: fields(kinds[k]) });
for (const [k, v] of Object.entries({ true: true, false: false, print: word('print', (l, m) => (hooks.log(show(m)), m)), fail: word('fail', (l, m, t) => fail(show(m), t)) })) G.names.set(k, { v });

// ---- For hosts: run a file (a cell made from its steps) to the end, answering effects; values to and from JavaScript ----
export function drive(g, effect = e => fail(`${e.effect}: there is no loop here to carry out effects`)) {
  for (let r = g.next(); ; ) { if (r.done) return r.value; r = g.next(r.value === STEP ? undefined : effect(r.value)) }
}
export function start(d, up = G, o = {}) { const s = { names: new Map(), up, depth: 0, keepGoing: o.keepGoing, errors: [], seed: o.seed }; return [s, steps(d, s)] }
export function exec(d, up = G, o = {}) { const [s, g] = start(d, up, o); const last = drive(g, o.effect); return { cell: { f: s.names }, last, errors: s.errors, scope: s } }
export const scope = (c, up = G) => ({ names: c.f, up, depth: 0 });
export const get = (c, name, up = G) => { const sc = scope(c, up), x = field(c, name, sc); return x ? drive(getField(c, x, null, sc)) : undefined };
export const calling = (fn, m, up = G) => send(fn, m, { line: 0 }, { names: new Map(), up, depth: 0 });   // a call a host can pause
export const call = (fn, m, up = G, effect) => drive(calling(fn, m, up), effect);
export const define = (c, name, v) => c.f.set(name, { v });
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
