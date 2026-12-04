// Sprout's core: the reference evaluator, on one page. This page is the definition of the language (NOTES.md lists the
// rules it had to settle); anything faster must give the same answers. Slow on purpose, and meant to be read.

// ---- The loop's skeleton: a queue, one step per event, one listener for each kind (a host may rebind it). A mistake
// while running is an error event: by default it logs a note, and the mistaken expression gives false.
export const hooks = { log: s => console.log(s), watch: null, step: null };
export const on = { error: e => { hooks.log('note: ' + e.message) } };
const queue = []; let draining = false;
export function emit(name, data) {
  queue.push([name, data]); if (draining) return; draining = true;
  try { while (queue.length) { const [n, d] = queue.shift(); on[n]?.(d) } } finally { draining = false }
}

// ---- Text to tokens: numbers, words, texts, punctuation. Lines and indents are settled here. ----
const where = t => `${t.u?.name ? t.u.name + ' ' : ''}line ${t.line}`;
const stop = (t, msg) => { throw Object.assign(new Error(`${where(t)}: ${msg}`), { line: t.line, unit: t.u }) };   // stops the load
const OPS = new Set(['+', '-', '*', '/', '<', '>', '<=', '>=', '=', '!=', '..', '@']);
const RX = [['n', /-?\d+(\.\d+)?/y], ['w', /[^\s[\]():,|"~{}]+/y], ['p', /[[\]():,|~]/y]];
const blank = /[ \t\r]*\n/y, space = /[ \t\r]+/y, indent = /[ \t]*/y, ESC = { '{': '{', '}': '}', '"': '"', '\\': '\\', n: '\n' };
const at = (rx, s, i) => { rx.lastIndex = i; return rx.exec(s)?.[0] ?? null };
function text(src, i, t) {   // "…{chain}…" from the quote at i: [end, pieces]; the odd pieces are Sprout
  const segs = ['']; let j = i + 1;
  for (; src[j] !== '"'; j++) {
    if (j >= src.length) stop(t, 'a " is never closed');
    if (src[j] === '\\' && ESC[src[j + 1]]) segs[segs.length - 1] += ESC[src[++j]];
    else if (src[j] === '{') { let d = 1, e = j + 1;   // count braces to the matching one, skipping texts inside
      for (; d; e++) { if (e >= src.length) stop(t, 'a { is never closed'); if (src[e] === '"') e = text(src, e, t)[0]; else d += src[e] === '{' ? 1 : src[e] === '}' ? -1 : 0 }
      segs.push(src.slice(j + 1, e - 1), ''); j = e - 1 }
    else segs[segs.length - 1] += src[j];
  }
  return [j, segs];
}
// Lines, inside brackets or not: a line indented further than the line above opens a cell, the line's last term, unless
// the line above ends with a comma, an open bracket, | or an operator (then it carries on). The same indent starts a new
// item; a smaller one closes cells back to the line it lines up with. Each bracket keeps its own indents.
function tokens(src, u, line = 1) {
  const out = [], open = [], push = (k, v) => out.push({ k, v, line, u, col: i - src.lastIndexOf('\n', i - 1) - 1 }); let i = 0, m;
  const skipBlank = () => { while ((m = at(blank, src, i)) !== null) { i += m.length; line++ } };
  skipBlank(); let here = at(indent, src, i).length; const frames = [[{ n: here }]];
  const close = () => { for (const e of frames.pop().reverse()) if (e.block) push(']') };
  while (i < src.length) {
    if (src[i] === '\n') {
      i++; line++; skipBlank();
      const n = here = at(indent, src, i).length, last = out.at(-1)?.k, st = frames.at(-1);
      if (i + n >= src.length || '])'.includes(src[i + n])) continue;   // the end, or a closing bracket ends its own lines
      if (last === 'op' || ',[(|'.includes(last)) { if (n > st.at(-1).n) st.push({ n }); continue }   // the item carries on
      if (n > st.at(-1).n) { st.push({ n, block: true }); push('['); out.at(-1).col = 1e9; continue }
      while (n < st.at(-1).n && st.length > 1) if (st.pop().block) push(']');
      if (n !== st.at(-1).n) stop({ line, u }, 'this indent lines up with no line above');
      push(','); continue;
    }
    if ((m = at(space, src, i))) { i += m.length; continue }
    if (src[i] === '"') { const [e, segs] = text(src, i, { line, u }); push(segs.length > 1 ? 'i' : 's', segs.length > 1 ? segs : segs[0]);
      line += src.slice(i, e).split('\n').length - 1; i = e + 1; continue }
    const r = RX.find(([, rx]) => at(rx, src, i)); if (!r) stop({ line, u }, `can't read ${src[i]}`);
    m = at(r[1], src, i); i += m.length;
    if (r[0] === 'n') push('n', +m); else if (r[0] === 'w') push(OPS.has(m) ? 'op' : 'w', m);
    else { if ('[('.includes(m)) { open.push({ c: m, line }); frames.push([{ n: here }]) }
      if ('])'.includes(m)) { if (open.pop()?.c !== (m === ']' ? '[' : '(')) stop({ line, u }, `this ${m} matches nothing`); close() } push(m) }
  }
  if (open.length) stop({ line: open.at(-1).line, u }, `a ${open.at(-1).c} is never closed`);
  close(); return out;
}

// ---- Tokens to cells. One pass, left to right; only ':' and '|' look back at the words before them. ----
export function load(src, name = '') { const p = { t: tokens(src, { name }), i: 0 }, d = cell(p); if (p.i <= p.t.length) stop(p.t[p.i - 1], 'this ] matches nothing'); return d }
const check = ts => ts.forEach((t, k) => t.op && (!k || !ts[k + 1] || ts[k + 1].op) && stop(t, `${t.op} needs one term on each side`));
function cell(p) {
  const d = { inputs: [], items: [] }; let raw = [], cur = [], lhs = null, bar = false;
  const end = () => { const f = (lhs || cur)[0]; if (f) { if (lhs && !cur.length) stop(f, 'nothing after :'); raw.push({ lhs, chain: cur, line: f.line, u: f.u, col: f.col }) } cur = []; lhs = null };
  for (let t; (t = p.t[p.i++]) && t.k !== ']';) {
    if (t.k === ',') end();
    else if (t.k === ':') { if (lhs || !cur.length || !cur.every(x => x.w || (cur.length === 1 && x.op))) stop(t, 'only names may stand before :'); lhs = cur; cur = [] }
    else if (t.k === '|') { end(); if (bar) stop(t, 'a cell has one |'); bar = true; raw.forEach(it => inputs(d, it)); raw = [] }
    else cur.push(term(p, t));
  }
  end();
  for (const it of raw) { check(it.chain); if (!it.lhs) d.items.push(it);
    else if (it.lhs.some(x => x.lazy)) stop(it, '~ marks an input: put | after it'); else d.items.push(bind(it.lhs.map(x => x.w || x.op), it.chain, it)) }
  return finish(d);
}
function finish(d) {   // a cell that takes input is a function; one that mentions left is a method (read as a field, left is the receiver)
  d.takes = d.inputs.length > 0 || uses(d, w => w === '_' || w === 'right', false); d.method = uses(d, w => w === 'left', true); return d;
}
const inputs = (d, it) => (it.lhs || it.chain).forEach((x, k, ws) => {
  if (!x.w) stop(x, 'only names may stand before |');
  d.inputs.push({ name: x.w, lazy: x.lazy, dflt: it.lhs && k === ws.length - 1 ? (check(it.chain), it.chain) : null });
});
function bind([n, ...rest], chain, at, before = []) {   // a path on the left: x y z : v means x : x .. [y : (x y) .. [z : v]]
  const { line, u, col } = at; if (!rest.length) { if (chain.length === 1 && chain[0].c) chain[0].c.field = true; return { name: n, chain, line, u, col } }
  const path = [...before, n], read = { g: path.map(w => ({ w, line, u })), line, u };
  return { name: n, line, u, col, path: before.length ? undefined : [n, ...rest], value: chain, chain: [read, { op: '..', line, u }, { c: finish({ inputs: [], items: [bind(rest, chain, at, path)] }), line, u }] };
}
function term(p, t) {
  const { line, u, col } = t;
  if (t.k === 'w' || t.k === 'op' || t.k === 'n' || t.k === 's') return { [t.k]: t.v, line, u, col };
  if (t.k === '~') { const n = p.t[p.i++]; if (n?.k !== 'w') stop(t, '~ goes before a name'); return { w: n.v, lazy: true, line, u } }
  if (t.k === '[') return { c: cell(p), line, u, col };
  if (t.k === 'i') return { parts: t.v.map((s, k) => k % 2 ? inner(s, t) : s), line, u };
  if (t.k === '(') { const g = []; for (let x; (x = p.t[p.i++]).k !== ')';) { if (':,|'.includes(x.k)) stop(x, x.k === ':' ?
    'a binding is not a value: write [x : 5], not (x : 5)' : '( ) holds one chain'); g.push(term(p, x)) } if (!g.length) stop(t, '( ) is empty'); check(g); return { g, line, u } }
  stop(t, `${t.k} can't start a term`);
}
function inner(src, t) {   // the one chain inside { } in a text
  const d = cell({ t: tokens(src, t.u, t.line), i: 0 });
  if (d.items.length !== 1 || d.items[0].name || d.inputs.length) stop(t, 'put one chain inside { } in a text');
  return d.items[0].chain;
}
// does cell d use a word (pred)? Not inside cells that take input of their own (for _ and right); for left, not inside a
// cell that is the whole value of a plain cell's field (that one is its own method)
function uses(d, pred, left) {
  const inChain = ts => ts.some(t => (t.w && !t.lazy && pred(t.w)) || (t.g && inChain(t.g)) || (t.parts && t.parts.some((s, k) => k % 2 && inChain(s)))
    || (t.c && (left || !t.c.takes) && within(t.c)));
  const within = c => c.items.some(it => !(left && it.name && !c.takes && it.chain.length === 1 && it.chain[0].c) && inChain(it.chain)) || c.inputs.some(x => x.dflt && inChain(x.dflt));
  return within(d);
}

// ---- Running. A value: a number or text { k, n } { k, s }; a cell { k, names, parts } (and fn/up for a cell that takes
// input, host for a word written in JavaScript, b for true and false). k is the value's kind: the kind cell in scope
// where it was made; an operation's result takes its left side's kind. A slot is a field or part, worked out when first read.
let here = { line: 0 }, deadline = Infinity, ticks = 0;
class Stop extends Error {}
const isCell = v => !!v?.names, done = (name, val, idx = -1) => ({ name, idx, done: true, val });
const scope = up => ({ names: new Map(), parts: [], up });
const add = (s, f) => { const a = s.names.get(f.name); a ? a.push(f) : s.names.set(f.name, [f]); return f };
// a name read where `L` points (a cell, and how far down it: `at`): the nearest binding above, in this cell, then out.
// A binding's own name inside its value means the one before it. Inside a cell that takes input (a function: its body
// runs later) every binding of the cells around it is in reach, its own and those below it included (the nearest above,
// else the first below), so functions can call each other.
function find(L, n, ok) {
  let below = null;
  for (let fn = false; L; L = L.s.up) { fn ||= L.incl; const a = L.s.names.get(n); if (!a) continue;
    for (let i = a.length - 1; i >= 0; i--) { const f = a[i]; if ((f.idx < L.at || (f.idx === L.at && fn)) && (!ok || ok(f))) return { f } }
    const later = a.find(f => f.idx >= L.at && (!ok || ok(f))); if (later && fn) return { f: later }; below ??= later }
  return { below };
}
const G = scope(null), top = s => ({ s, at: Infinity, incl: true });
const kind = (env, n) => { const { f } = find(env, 'literal-' + n, f => !f.busy); return f ? force(f) : G.names.get('literal-' + n)[0].val };   // literal-number…: kinds are cells in scope
const lex = (env, b) => { const { f } = find(env, String(b)); return f && !f.busy ? force(f) : G.names.get(String(b))[0].val };
const num = (env, n) => ({ k: kind(env, 'number'), n }), txt = (env, s) => ({ k: kind(env, 'text'), s });
const list = (env, vs) => ({ k: kind(env, 'cell'), names: new Map(), parts: vs.map(v => done(null, v)) });
export function fail(env, msg, t = here) { const e = { message: `${where(t)}: ${msg}`, line: t.line, unit: t.u }; return on.error(e) ?? lex(env, false) }
export function force(f) {
  if (f.done) return f.val;
  if (f.link) return force(f.link);
  if (f.busy) return fail(f.env, `${f.name} is used inside its own definition`, f.item);
  f.busy = true; let v; try { v = chain(f.item.chain, f.env) } finally { f.busy = false }
  f.done = true; f.val = v; hooks.watch?.(f, v); return v;
}
function chain(ts, env) {   // strictly left to right; an operator takes the next one term
  here = ts[0]; hooks.step?.(here);
  if (!(++ticks & 1023) && Date.now() > deadline) throw new Stop();
  let v = value(ts[0], env);
  for (let i = 1; i < ts.length; i++) v = ts[i].op ? operate(v, ts[i], ts[++i], env) : send(v, ts[i], env);
  return v;
}
const thunk = (t, env) => ({ item: { chain: [t], line: t.line, u: t.u }, env });
function value(t, env) {
  if (t.n !== undefined) return num(env, t.n);
  if (t.s !== undefined) return txt(env, t.s);
  if (t.lazy) { const { f } = find(env, t.w); if (!f?.lazy) return fail(env, `~${t.w}: ${t.w} is not a lazy input`, t);   // the code given, not its value
    const ex = (f.link.item || { chain: [] }).chain, v = { k: kind(env, 'code'), names: new Map(), parts: [] };
    if (ex.length === 1 && ex[0].w) add(v, done('name', txt(env, ex[0].w))); return v }
  if (t.w) { const { f, below } = find(env, t.w);
    if (f?.busy) return fail(env, `${t.w} on line ${f.item?.line} needs its own value here, on line ${t.line}: a loop`, t);
    return f ? force(f) : fail(env, below ? `${t.w} is bound below, on line ${below.item?.line}: bind it before it is used` : `unknown word ${t.w}`, t) }
  if (t.g) return chain(t.g, env);
  if (t.parts) return txt(env, t.parts.map((s, k) => k % 2 ? show(chain(s, env)) : s).join(''));
  const d = t.c, k = kind(env, 'cell');   // a [ ] written as a value: a function, or a cell whose items wait to be read
  if (d.takes || (d.method && d.field)) return { k: null, names: new Map(), parts: [], fn: d, up: { ...env, incl: true } };   // no kind: f y always sends y
  const s = { k, ...scope(env) };
  d.items.forEach((it, i) => { const f = { name: it.name, idx: i, item: it, env: { s, at: i, incl: false } }; it.name ? add(s, f) : s.parts.push(f) });
  return s;
}
function fieldOf(v, n) { return v.names?.get(n)?.at(-1) ?? v.k?.names.get(n)?.at(-1) }   // its own field, else its kind's
const takes = v => !!(v.fn?.takes || (v.host && v.takes));
function read(v, f, t, env) {   // a field read: a method gets left (the value it was read from), and runs now unless it takes input
  const m = force(f);
  if (m.fn?.method && m.left === undefined) return m.fn.takes ? { ...m, left: v } : run(m.fn, m.up, null, v).result;
  if (m.host && m.method) return m.takes ? { ...m, left: v } : m.host(v, null, env, t);
  return m;
}
const call = (m, a, env, t) => m.host ? m.host(m.left, a, env, t) : run(m.fn, m.up, a, m.left).result;
const brief = v => { const t = show(v, true, { room: 40 }); return t.length > 60 ? t.slice(0, 59) + '…' : t };
function send(v, t, env) {   // x y: x's field y if it has one; else y's value goes to x as its input
  const name = t.w && !t.lazy ? t.w : t.s, f = name !== undefined && fieldOf(v, name);
  if (f) return read(v, f, t, env);
  if (takes(v)) return call(v, thunk(t, env), env, t);
  const r = name === undefined && value(t, env), g = r?.s !== undefined && fieldOf(v, r.s);   // a text worked out: that field
  if (g) return read(v, g, t, env);
  return fail(env, name !== undefined || r?.s !== undefined ? `${brief(v)} has no field ${name ?? r.s}` : `${brief(v)} takes no input`, t);
}
function operate(v, t, rt, env) {   // an operator is a field too, and takes the next one term
  const f = fieldOf(v, t.op), m = f && read(v, f, t, env);
  return m && takes(m) ? call(m, thunk(rt, env), env, t) : fail(env, `${t.op} doesn't work on ${brief(v)}`, t);
}
// run a cell that takes input: a new cell, its inputs and then every item worked out in order; it gives its last part
export const run = (d, up, a, left, seed) => { const s = open(d, up, a, left, seed); go(s); return s };
// a run opened: its cell, its inputs and its items, none worked out yet (seed, for hosts: an item's value kept from before)
export function open(d, up, a, left, seed) {
  const s = { k: kind(up, 'cell'), ...scope(up), next: 0 }, ins = d.inputs;   // a run is a cell
  if (left !== undefined) add(s, done('left', left));
  if (!ins.length && a) { const v = force(a); add(s, done('_', v)); add(s, done('right', v)) }
  let given = [a]; if (ins.length > 1 && a) {   // several names unpack the cell sent: by field name, else the next part
    const v = force(a); if (!isCell(v)) return { slots: [], next: 0, result: fail(up, `this takes ${ins.length} inputs: send it a cell`) };
    let k = 0; given = ins.map(x => fieldOf({ names: v.names }, x.name) ?? v.parts[k++]);
  }
  ins.forEach((x, k) => { const g = given[k] ?? (x.dflt ? { item: { chain: x.dflt, line: x.dflt[0].line }, env: { s, at: -1, incl: false } } : done(x.name, lex(up, false)));
    add(s, x.lazy ? { name: x.name, idx: -1, lazy: true, link: g } : done(x.name, force(g))) });
  const slots = s.slots = d.items.map((it, i) => { const f = { name: it.name, idx: i, item: it, env: { s, at: i, incl: false } }, v = seed?.(it);
    if (v !== undefined) Object.assign(f, { done: true, val: v }); it.name ? add(s, f) : s.parts.push(f); return f });
  return s;
}
// a run's items worked out in order, each kept, while more() allows: a host may stop between any two items and go on
// later (a #name field is a note, by convention: read only when asked for). True once the run has its result.
export function go(s, more) {
  while (s.next < s.slots.length) { if (more && !more(s.next)) return false; const f = s.slots[s.next++]; f.name?.[0] === '#' || force(f) }
  s.result ??= s.parts.length ? force(s.parts.at(-1)) : lex(top(s), false); return true;
}
// identity is content: equal numbers, equal texts, cells with the same fields and parts (a function: only itself)
function same(a, b) {
  if (a === b) return true; if (a.n !== undefined || b.n !== undefined) return a.n === b.n; if (a.s !== undefined || b.s !== undefined) return a.s === b.s;
  if (a.fn || a.host || b.fn || b.host || !isCell(a) || !isCell(b) || a.names.size !== b.names.size || a.parts.length !== b.parts.length) return false;
  for (const [n, f] of a.names) { const g = b.names.get(n); if (!g || !same(force(f.at(-1)), force(g.at(-1)))) return false }
  return a.parts.every((f, k) => same(force(f), force(b.parts[k])));
}
export function show(v, inner, room = { room: 2000 }) {
  if ((room.room -= 4) < 0) return '…';
  if (v.n !== undefined) return String(+v.n.toPrecision(12));
  if (v.s !== undefined) return inner ? `"${v.s}"` : v.s;
  if (v.b !== undefined) return String(v.b);
  if (v.fn) return `[${v.fn.inputs.map(x => (x.lazy ? '~' : '') + x.name).join(' ')} | …]`;
  if (v.host) return '[JavaScript]';
  return `[${[...[...v.names].map(([n, f]) => `${n} : ${show(force(f.at(-1)), 1, room)}`), ...v.parts.map(f => show(force(f), 1, room))].join(', ')}]`;
}

// ---- The core's words: the kinds, with the few things only JavaScript can do, true and false, and print. ----
const word = (takes, fn, method = true) => ({ names: new Map(), parts: [], host: fn, takes, method });
const arg = (a, ok, l, env, t, what) => { const r = force(a); return ok(r) ? r : (fail(env, `${what} can't take ${brief(l)} and ${brief(r)}`, t), null) };
const kindOf = fields => { const k = scope(null); for (const n in fields) add(k, done(n, fields[n])); return k };
const isNum = r => r.n !== undefined, isText = r => r.s !== undefined;
const compare = (ok, f) => Object.fromEntries(Object.entries(f).map(([o, g]) => [o, word(true, (l, a, env, t) => { const r = arg(a, ok, l, env, t, o); return r ? lex(env, g(l, r)) : lex(env, false) })]));
const equal = { '=': word(true, (l, a, env) => lex(env, same(l, force(a)))), '!=': word(true, (l, a, env) => lex(env, !same(l, force(a)))) };
const math = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b };
const order = cmp => ({ '<': (a, b) => cmp(a, b) < 0, '>': (a, b) => cmp(a, b) > 0, '<=': (a, b) => cmp(a, b) <= 0, '>=': (a, b) => cmp(a, b) >= 0 });
// .. is one word, the one way to put things together: text joins (showing what's on the right), lists append, cells merge
// (the right side wins). A kind is a cell, so literal-text .. [shout : …] merges.
const join = word(true, (l, a, env, t) => { if (l.s !== undefined) return { k: l.k, s: l.s + show(force(a)) };
  const r = arg(a, isCell, l, env, t, '..'); if (!r) return lex(env, false);
  const v = { ...(r.fn || r.host ? r : l), k: l.k, b: l.b, names: new Map(l.names), parts: [...l.parts, ...r.parts] };
  for (const [n, fs] of r.names) v.names.set(n, [...(v.names.get(n) || []), ...fs]); return v });
const kinds = {
  number: { ...equal, ...compare(isNum, order((a, b) => a.n - b.n)), floor: word(false, l => ({ k: l.k, n: Math.floor(l.n) })),
    ...Object.fromEntries(Object.entries(math).map(([o, g]) => [o, word(true, (l, a, env, t) => { const r = arg(a, isNum, l, env, t, o); return r ? { k: l.k, n: g(l.n, r.n) } : lex(env, false) })])) },
  text: { ...equal, ...compare(isText, order((a, b) => a.s < b.s ? -1 : a.s > b.s ? 1 : 0)), size: word(false, (l, _, env) => num(env, l.s.length)),
    '..': join,
    split: word(true, (l, a, env, t) => { const r = arg(a, isText, l, env, t, 'split'); return r ? list(env, l.s.split(r.s).map(s => ({ k: l.k, s }))) : lex(env, false) }) },
  cell: { ...equal, count: word(false, (l, _, env) => num(env, l.parts.length)), has: word(true, (l, a, env) => lex(env, !!l.names.get(force(a).s))),
    '@': word(true, (l, a, env, t) => { const r = arg(a, isNum, l, env, t, '@'), f = r && l.parts[r.n - 1]; return f ? force(f) : lex(env, false) }),
    '..': join,
    join: word(true, (l, a, env, t) => { const r = arg(a, isText, l, env, t, 'join'); return r ? txt(env, l.parts.map(f => show(force(f))).join(r.s)) : lex(env, false) }) },
  code: { ...equal },
};
const K = n => G.names.get('literal-' + n)[0].val;
for (const n in kinds) add(G, done('literal-' + n, kindOf(kinds[n])));
for (const n in kinds) K(n).k = K('cell');   // a kind is a cell, so it knows .. and =
// true and false: a boolean sent a cell gives one of its parts (true the first, false the second); only that one is worked out
for (const b of [true, false]) add(G, done(String(b), { ...word(true, (l, a, env, t) => { const c = force(a);
  return isCell(c) ? (c.parts[b ? 0 : 1] ? force(c.parts[b ? 0 : 1]) : lex(env, false)) : fail(env, `${b} picks a part of a cell: send it [this, that]`, t) }, false), b, k: K('cell') }));
add(G, done('print', word(true, (l, a) => { const v = force(a); hooks.log(show(v)); return v }, false)));   // the one effect in the core

// ---- For hosts: run a file in a scope; work within a time budget; values to and from JavaScript. ----
export const globals = G;
export function within(ms, fn, env = top(G)) {   // a step that runs past its budget, or goes too deep, is stopped and becomes an error event
  const was = deadline; deadline = Math.min(was, Date.now() + ms);
  try { return fn() } catch (e) { if (e instanceof Stop && was === Infinity) return fail(env, `this took longer than ${ms} ms, so it was stopped`);
    if (e instanceof RangeError) return fail(env, 'this goes too deep (a recursion that never ends?)'); throw e } finally { deadline = was }
}
export const exec = (d, up = G, seed) => { let s = null; const v = within(Infinity, () => (s = run(d, top(up), null, undefined, seed)).result); return s || Object.assign(scope(top(up)), { result: v }) };
export const define = (s, name, v) => add(s, done(name, v, -Infinity));
export const get = (v, name) => { const f = isCell(v) && fieldOf(v, name); return f ? read(v, f, here, top(G)) : undefined };
export const apply = (fn, v, env) => takes(fn) ? call(fn, done(null, v), env, here) : fail(env, `${brief(fn)} takes no input`);
export { word, list, same, isCell, top };
export function toJS(v) {
  if (v.n !== undefined) return v.n; if (v.s !== undefined) return v.s; if (v.b !== undefined) return v.b; if (v.fn || v.host) return null;
  const parts = v.parts.map(f => toJS(force(f))); if (!v.names.size) return parts;
  const o = {}; for (const [n, f] of v.names) o[n] = toJS(force(f.at(-1))); if (parts.length) o.$ = parts; return o;
}
export function fromJS(x, env) {
  if (typeof x === 'number') return num(env, x); if (typeof x === 'string') return txt(env, x); if (typeof x === 'boolean' || x == null) return lex(env, !!x);
  if (Array.isArray(x)) return list(env, x.map(y => fromJS(y, env)));
  const v = list(env, (x.$ || []).map(y => fromJS(y, env))); for (const n in x) if (n !== '$') add(v, done(n, fromJS(x[n], env))); return v;
}
