// Sprout's reader: text to cells (numbers, words, texts, punctuation; lines and indents; the steps of each cell). Shared
// by the compiler (compile.js) and the referee the tests check it against.
export class Fail extends Error {}   // an error stops the run; the host turns it into an event
const where = t => `${t?.u?.name ? t.u.name + ' ' : ''}line ${t?.line ?? '?'}`;
export const fail = (msg, t, said, of) => { throw Object.assign(new Fail(t ? `${where(t)}: ${msg}` : msg), { line: t?.line, unit: t?.u, msg, said, of }) };   // said: by fail in Sprout; of: the value it was asked of (the IDE shows it)
// How deep a run may go (decision 96): the page's own calls count (a cell sent a message, a tail call too, a lazy name or
// a gene's word written in the page), at most LIMIT waiting on each other; a library word's own calls don't (of: the
// cell or step called, from the library or not), so both engines count the same however a word is made underneath.
// LIMIT is low enough that JavaScript's stack doesn't run out first; if it ever does, the same error is given at the
// last of the page's calls (lastCall), never JavaScript's own.
export const LIMIT = 100;
// The migration's hook (tools/sprout/batch.mjs): with spots set to a list, a rule of a batch that would stop a page notes
// where it fired ({ u, at, end } and what for) and lets the old reading stand, so the tool can rewrite the page there
export const FIX = { spots: null };
// Chronicle experiment: bind the complete step with : and :=. Legacy reader remains selectable.
export const binding = { mode: "step" };
let lastCall = null;
const tooDeep = `this goes more than ${LIMIT} calls deep, a call inside a call (a cell that calls itself and never stops?): give it a case that stops, as in f : [n | if (n = 0) [0, f (n - 1)]]; to go through many items, use each or fold, which don't go deeper`;
export const peak = { v: 0 };   // the deepest a run went: a remembered answer (compile.js) is given only where working it out wouldn't go too deep
export const deeper = (d = 0, t, of) => { if (of?.u?.lib) return d; if (t) lastCall = t; if (d + 1 > peak.v) peak.v = d + 1; return d + 1 > LIMIT ? fail(tooDeep, t) : d + 1 };
export const outOfStack = e => { if (!(e instanceof RangeError)) return e; try { fail(tooDeep, lastCall ?? { line: 1 }) } catch (x) { return x } };

// ---- Messages in plain words, the same from both engines. A library word that fails names the writer's line and the word
// (across: where a step of the writer's sends to the library), with the word's example when the message isn't the word's own.
export function across(e, d, t) {
  if (!(e instanceof Fail) || !e.unit?.lib) return e;
  const msg = `${d.word && !e.msg.startsWith(d.word + ' ') && e.msg.split(/[ :]/)[1] !== d.word ? d.word + ': ' : ''}${e.msg}${!e.said && !e.late && d.example ? ` (as in ${d.example})` : ''}`;
  return Object.assign(new Fail(`${where(t)}: ${msg}`), { line: t.line, unit: t.u, msg, said: e.said, late: e.late, of: e.of });   // late: stopped by the time limit
}
// No step gives Infinity or NaN (the owner, 07DEC2026): dividing by zero, a number too big to hold, a square root or a
// logarithm with no answer are errors, each in these words on both engines (a, b: the numbers as shown)
export const byZero = a => `${a} / 0: dividing by zero has no answer. Check the divisor first: if (days = 0) [none, cost / days]`;
const BIG = 'is too big to hold (the largest is about 10^308). Count in a bigger unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first';
const tooBig = (a, w, b, size) => `${a} ${w} ${b}: the answer, about 10^${size}, ${BIG}`;
const noRoot = a => `${a} sqrt: a negative number has no square root here. Check it first: if (x < 0) [none, x sqrt]`;
// the core's arithmetic, shared by both engines: the answer, or the error (a result that isn't finite came from one that was)
export const arithmetic = show => { const fin = (r, a, w, b, t) => r - r === 0 ? r : fail(tooBig(show(a), w, show(b), sizeOf(a, w, b)), t);
  return { '+': (a, b, t) => fin(a + b, a, '+', b, t), '-': (a, b, t) => fin(a - b, a, '-', b, t), '*': (a, b, t) => fin(a * b, a, '*', b, t),
    '/': (a, b, t) => b === 0 ? fail(byZero(show(a)), t) : fin(a / b, a, '/', b, t), sqrt: (l, m, t) => l < 0 ? fail(noRoot(show(l)), t) : Math.sqrt(l) } };
const sizeOf = (a, w, b) => { const l = x => Math.log10(Math.abs(x)); return Math.floor(w === '*' ? l(a) + l(b) : w === '/' ? l(a) - l(b) : Math.max(l(a), l(b)) + 0.302) };   // + and -: past 10^308 by at most double
const apart = (a, b) => { const m = a.length, n = b.length, d = Array.from({ length: n + 1 }, (_, j) => j);   // edits between two names
  for (let i = 1; i <= m; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= n; j++) { const q = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q } } return d[n] };
export function near(w, names) {   // the name w was most likely meant to be: one or two letters off (one for short names)
  let best = null, k = w.length < 5 ? 1 : 2; if (w.length < 3) return null;
  for (const n of [...new Set(names)].filter(n => typeof n === 'string' && n !== w && /^[a-z]/i.test(n) && !n.startsWith('literal-')).sort()) { const x = apart(w, n); if (x <= k && (best === null || x < k)) { best = n; k = x } }
  return best;
}
const NUMBER = /^-?\d+(\.\d+)?$/;
// x has no field w: a number written as a text, or a near miss among the fields and the kind's words
export const noField = (shown, v, w, names, numberHas) => `${shown} has no field ${w}${typeof v === 'string' && NUMBER.test(v) && numberHas ? `: "${v}" is a text; write ${v}, without quotes` : (n => n ? `: did you mean ${n}?` : '')(near(String(w), names))}`;
// a change along a path to a field that isn't there: a near miss among the fields
export const noChange = (shown, w, names) => `${shown} has no field ${w} to change${(n => n ? `: did you mean ${n}?` : '')(near(String(w), names))}`;
// an unknown name: a sum written without spaces (n-1 is one name), or a near miss among the names in reach
export function unknown(w, names) {
  const m = /^([^\d+*/-][^+*/]*?)([-+*/])(.+)$/.exec(w), all = [...names];
  if (m && all.includes(m[1]) && (NUMBER.test(m[3]) || all.includes(m[3]))) return `unknown name ${w}: a name can hold ${m[2]}, so write ${m[1]} ${m[2]} ${m[3]}, with spaces`;
  if (w[0] === '-' && all.includes(w.slice(1))) return `unknown name ${w}: - is a word, not part of a name, so write 0 - ${w.slice(1)} for the number the other way`;   // problem 16
  const n = near(w, all); return `unknown name ${w}${n ? `: did you mean ${n}?` : ''}`;
}
// an uncertain number (the owner's rulings, 12DEC2026): a cell that says is-certain : false (ring 2's uncertain numbers).
// The core: comparing one, = against a number, if and match on one are errors that point to its odds; a plain number on
// the left is made an uncertain one of the same samples first, so 2 + x is (x - x + 2) + x
export const unsure = v => v instanceof Object && v.f && typeof v.f.get === 'function' && v.f.get('is-certain')?.v === false;
export const unsureRight = (a, w) => `${a} ${w} x: x is an uncertain number, a range rather than one figure, so ${w} has no yes or no. Ask its odds: x ${w[0] === '<' ? 'odds-over' : 'odds-under'} ${a}, or compare a percentile: ${a} ${w} (x p80)`;
export const unsureTest = w => `${w} on an uncertain number: it is a range rather than one figure, so it has no yes or no. Ask its odds (x odds-under 21 > 0.8) or compare a percentile (x p80 < 21)`;
export const ARITH = new Set(['+', '-', '*', '/']);
// a name made or a change written bare as a result of if or match: picked, it would never run (only a result is worked out)
export function bareStep(c) { const it = c.items.find(i => i.change || i.name !== undefined); if (!it) return;
  const step = it.change ? `${it.change.join(' ')} := ${it.text}` : `${it.lazy ? '~' : ''}${it.name} : ${it.text}`;
  fail(`${step} would never run: if and match pick a result from this cell, and a ${it.change ? 'change' : 'name made'} written bare isn't one; put it in round brackets to make it a result: (${step})`, it) }
// a cell remembers its last step when that wasn't a value (x! gives it); a changed copy keeps that, and a record from the store
// (whose fields have no order) stays one. x .. y: y's last step, else x's when y adds only names.
export const like = (c, f) => c.last === undefined && !c.stored ? { f } : { f, last: c.last, stored: c.stored };
export const joined = (l, r, n, f) => r.last !== undefined ? { f, last: typeof r.last === 'number' ? n + r.last : r.last } : r.f.has(1) ? { f } : like(l, f);
// x .. y (the owner: [x, y] is exactly [x] .. [y]): a name y makes that x has already, and a name in two cells already made
export const already = (it, of, join) => `${it.name} is ${join ? `a field of ${of || 'the cell before ..'}` : 'a name here'} already: to change it, write ${it.name} := ${it.text}`;
export const inBoth = k => `${k} is in both: change it in the second with ${k} := …, or leave one out`;
// the cell x .. y makes: y's steps written after x's (in place: run on a copy of x's names), else y's fields after x's
export const joinedSteps = (l, d, s) => !d.items.length ? like(l, s.names) : s.key !== undefined ? { f: s.names, last: s.key } : { f: s.names };
// a gene's word (a word joined onto the words cells answer, written outside a literal- cell's own) reading a field the cell lacks
export const needs = (word, w, cell) => { const fs = [...cell.f.keys()].filter(k => typeof k === 'string' && k[0] !== '#');
  return `${word ? word + ' ' : 'this word '}needs a ${w} field; this cell has ${fs.length ? fs.slice(0, 10).join(', ') + (fs.length > 10 ? ', …' : '') : 'none'}` };
// := (or a method's change going back, back) to a name that isn't there; or, from a held step (worked out when read), to
// a name outside its cell, which it may never change
export const noName = (path, t, back, near, held) => held ? `${back ? `${t.w ?? 'this'} changes ${path[0]}` : `${path.join(' ')} := … changes ${path[0]}`}, a name outside this cell, but a step in [ ] is held (worked out when it is read), so it never changes a name outside it. Make the change a step of its own before the cell, or run it now with ( … ): (${path.join(' ')} := …)`
  : back ? `${t.w ?? 'this'} changes ${path[0]}, which is made outside this cell: a cell that takes a message never changes a name made outside it, so change ${path[0]} where it is made`
  : `${path[0]} isn't a name of this cell: := changes a name that exists here (: makes a new one)${near ? `; did you mean ${near}?` : ''}`;
// a held step read while it is being worked out (square brackets hold: c : [a : c a] reads a through c)
export const reads = it => it.name !== undefined ? `${it.name} reads itself: working out ${it.name} (${it.text}) needs ${it.name} again, through a name that leads back to it. Give ${it.name} a value that doesn't read it, as in ${it.name} : 0`
  : `this step reads itself: working out ${it.text} needs its own value again, through a name that leads back to it`;
export const unordered ='this record was read from the store, where its fields have no order, so ! has no last step to give: name the field you want (as in rfi status)';
// a step of a run whose value is a word still waiting for its message (a word sent to a value, given nothing after it): its
// value is thrown away, so the word never runs (problem 3)
export const waiting = v => !!((v?.host && 'recv' in v) || (v?.fn && (v.recv || v.whole)));
export const idle = (v, it) => `${it.text}: ${v.name ?? v.fn?.word ?? 'this word'} is still waiting for its message here, so this step does nothing. Send it what it takes (as in ${it.text} [ … ]), or if it takes nothing, the host gives it as a word that runs at once`;
// a cell with inputs (or a word still waiting) asked for its fields: it has none until it is sent its message (problem 20)
export const noFields = (shown, w) => `${shown} takes a message, so it has no fields for ${w}: send it its message first, and ask what it gives`;
// a word on the right of + or < that is still waiting for its message (a < f [x] compares a with f: problem 1)
export const notNumber = (w, shown, m) => m?.fn || m?.host ? `${w} takes a number, not ${shown}: that is a word still waiting for its message, because a line is read strictly left to right (a ${w} f [x] sends ${w} the word f). Put the right side in round brackets: a ${w} (f [x])` : `${w} takes a number, not ${shown}`;
// x := x: a change to itself (in s .. [c := c], the right-hand c is s's own field, not the name outside: problem 2)
// : and := take one message (the design of 15DEC2026): a right side of more than a thing and one message is an error that
// shows the brackets; .. is one of the three marks, so each side of a .. is counted on its own (x : a .. b .. c is fine)
export const manyMessages = (lhs, op, text, fixed) => `${lhs} ${op} ${text}: ${op} takes one message, so this would ${op === ':' ? 'name' : 'rebind'} ${lhs} as the first thing and send the rest on from there. Put the message in round brackets: ${lhs} ${op} ${fixed}`;
export const toItself = w => `${w} := ${w} changes ${w} to itself, so it does nothing: inside a cell (as in s .. [${w} := ${w}]) the right-hand ${w} is the cell's own field, not the ${w} outside. Give the outside one another name first: new-${w} : ${w}, then s .. [${w} := new-${w}]`;
// an input missing: what the cell takes, and how to send it
export function missing(d, name, sent) {
  const who = d.word ?? 'this cell', ins = d.inputs.map(x => x.name);
  if (sent === undefined) return `${who} takes ${ins.length > 1 ? `[${ins.join(', ')}]` : ins[0]} and was sent nothing: send it one (${who} …); round brackets run a cell as it stands`;
  return ins.length > 1 ? `${name} is missing: ${who} takes [${ins.join(', ')}]` : `${name} is missing: send it`;
}

// ---- Text to tokens: numbers, words, texts, punctuation. Lines and indents are settled here. ----
const RX = [['n', /-?\d+(\.\d+)?/y], ['w', /[^\s[\]():,|"~{}]+/y], ['p', /:=|[[\]():,|~]/y]];
const blank = /[ \t\r]*(--(?=[ \t\r\n])[^\n]*)?\n/y, space = /[ \t\r]+/y, indent = /[ \t]*/y, ESC = { '{': '{', '}': '}', '"': '"', '\\': '\\', n: '\n' };
const at = (rx, s, i) => { rx.lastIndex = i; return rx.exec(s)?.[0] ?? null };
function text(src, i, t) {   // "…{step}…" from the quote at i: [end, pieces]; the odd pieces are Sprout
  const segs = ['']; segs.starts = []; let j = i + 1;   // starts: where each Sprout piece begins, so its tokens' places are the file's
  for (; src[j] !== '"'; j++) {
    if (j >= src.length) fail('a " is never closed', t);
    if (src[j] === '\\' && ESC[src[j + 1]]) segs[segs.length - 1] += ESC[src[++j]];
    else if (src[j] === '{') { let d = 1, e = j + 1;   // count braces to the matching one, skipping texts inside
      for (; d; e++) { if (e >= src.length) fail('a { is never closed', t); if (src[e] === '"') e = text(src, e, t)[0]; else d += src[e] === '{' ? 1 : src[e] === '}' ? -1 : 0 }
      segs.starts.push(j + 1); segs.push(src.slice(j + 1, e - 1), ''); j = e - 1 }
    else segs[segs.length - 1] += src[j];
  }
  return [j, segs];
}
// Lines, inside brackets or not: a line indented further than the line above opens a cell, the line's last term, unless
// the line above ends with a comma, an open bracket or | (then it carries on). The same indent starts a new step; a smaller
// one closes cells back to the line it lines up with. Each bracket keeps its own indents.
function tokens(src, u, line = 1, base = 0) {   // base: where src sits in the file (a piece of a text), so at and end are the file's
  const out = [], open = [], push = (k, v, at = i, end = i) => out.push({ k, v, line, u, at: at + base, end: end + base, col: at - src.lastIndexOf('\n', at - 1) - 1 }); let i = 0, m;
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
    if (src[i] === '-' && src[i + 1] === '-' && /[ \t\r\n]/.test(src[i + 2] ?? '\n')) { const e = src.indexOf('\n', i); i = e < 0 ? src.length : e; continue }   // -- starts a comment, to the end of the line
    if (src[i] === '"') { const [e, segs] = text(src, i, { line, u }); segs.starts = segs.starts.map(x => x + base); push(segs.length > 1 ? 'i' : 's', segs.length > 1 ? segs : segs[0], i, e + 1);
      line += src.slice(i, e).split('\n').length - 1; i = e + 1; continue }
    const r = RX.find(([, rx]) => at(rx, src, i)); if (!r) fail(`can't read ${src[i]}`, { line, u });
    m = at(r[1], src, i); const s = i; i += m.length;
    if (r[0] === 'n') { if (+m - +m !== 0) fail(`this number, ${m.length} digits long, ${BIG}`, { line, u }); push('n', +m, s) }
    else if (r[0] === 'w') { if (m === '!') push('!', m, s); else if (m.endsWith('!') && m !== '!=') { push('w', m.slice(0, -1), s, i - 1); push('!', '!', i - 1) } else push('w', m, s) }
    else { if ('[('.includes(m)) { open.push({ c: m, line }); frames.push([{ n: here }]) }
      if ('])'.includes(m)) { const o = open.pop(); if (o?.c !== (m === ']' ? '[' : '(')) fail(o ? `this ${m} would close the ${o.c} on line ${o.line}, which is never closed: close it with ${o.c === '(' ? ')' : ']'} first` : `this ${m} matches nothing`, { line, u }); close() } push(m, m, s) }   // Bloom's friction 12
  }
  if (open.length) fail(`a ${open.at(-1).c} is never closed`, { line: open.at(-1).line, u });
  close(); return out;
}

// ---- Tokens to cells. One pass, left to right; only ':', ':=' and '|' look back at the words before them. ----
export function load(src, name = '') { const p = { t: tokens(src, { name }), i: 0, src }, d = cell(p, null); if (p.i <= p.t.length) fail('this ] matches nothing', p.t[p.i - 1]); heldEffects(d); pureWords(d); return d }
// An effect written in a step of a cell that is made ([ ] as a value, or the right side of ..) would wait until the step is
// read, so it might never happen: an error when the page is read. Known effects: the host's, and a cell with | or a method
// of this page whose steps send one (found to a fixed point). A page's tests cell runs its steps with every effect stood
// in, so it may call update; an effect reached through anything else is the same error when it is first reached (hold.js).
export const EFFECTS = ['save', 'swap', 'notify', 'later', 'wait', 'print', 'records-or', 'begun-with'], FIRST = new Set(['wait', 'print']);   // ask: the view word until the host gives the effect (problem 8)
export const heldEffect = (w, it) => `${w} waits until this cell is read, so it might never happen: a step written in [ ] is worked out only when something reads it. Move it into the run, as a step of update (as in r : … ${w} …, then use r), or into round brackets where the run reaches it: ${it?.text ?? ''}`;
// the words of a chain, and of the chains inside it: any (every word written) and heads (the first word of each chain)
const words = (ts, o = { any: new Set(), heads: new Set() }) => { if (ts[0]?.w !== undefined) o.heads.add(ts[0].w);
  for (const t of ts) { if (t.w !== undefined) o.any.add(t.w); if (t.chain) words(t.chain, o); if (t.bang) words([t.bang], o); if (t.parts) t.parts.forEach((q, k) => k % 2 && words(q, o)); if (t.c) { t.c.items.forEach(i => words(i.chain, o)); t.c.inputs.forEach(x => x.dflt && words(x.dflt, o)) } } return o };
// Words found pure (the owner, 10DEC2026; decision 99): a page's own words (a cell with | named at its top) that send no
// effect and read nothing that can change in a turn: no host word that reads the store, the clock or the world (READS), no
// effect (EFFECTS), no name the page makes twice or changes with :=, and no word of the page that isn't pure (to a fixed
// point, as heldEffects). Marked on the cell (c.pure); the engine may then remember its answers (compile.js, call). The
// engine checks again as it runs: a host word not marked pure, reached while a remembered answer is worked out, keeps it
// from being remembered and unmarks the word, so a word this misses costs speed, never an answer.
export const READS = ['records', 'history', 'was', 'at-now', 'app', 'view-of', 'live', 'versions', 'changes-since', 'changes-to', 'run-step', 'check', 'check-typed', 'guard', 'seed', 'undo', 'field-labels', 'blocks', 'block-edit'];
function pureWords(d) {
  const bad = new Set([...EFFECTS, ...READS]), made = new Set(), defs = [];
  for (const it of d.items) { if (it.change) { bad.add(String(it.change[0])); continue } if (it.name === undefined) continue; const n = String(it.name);
    if (made.has(n)) bad.add(n); made.add(n); const t = it.chain; if (t.length === 1 && t[0].c && !t[0].run && t[0].c.inputs.length && !t[0].c.method) defs.push([n, t[0].c, words([t[0]]).any]) }
  for (let grew = true; grew;) { grew = false; for (const [n, , ws] of defs) if (!bad.has(n) && [...ws].some(w => bad.has(w))) { bad.add(n); grew = true } }
  d.pure = []; for (const [n, c] of defs) if (!bad.has(n)) { c.pure = true; d.pure.push(n) }
}
function heldEffects(d) {
  // a step's words: any of them may be a host's effect sent to a value (r save); a word of this page sends only when it is
  // called, first in its chain (figures [s, x], not start price, a field that happens to share the name)
  const host = new Set(EFFECTS), sends = new Set(), kinds = new Set();   // wait and print are sent first in a step (wait [for : …], print x): after a value, a field of that name (p wait: problem 13)
  const sent = o => [...o.any].find(w => (host.has(w) && !FIRST.has(w)) || kinds.has(w)) ?? [...o.heads].find(w => sends.has(w) || FIRST.has(w));
  // a word this page gives a kind or a gene (literal-k : literal-k .. gene .. [ … ]) is sent after a value (x ping), so it
  // sends wherever it is written in a chain, not only first (problem 5)
  const own = []; for (const it of d.items) if (String(it.name).startsWith('literal-')) for (const t of it.chain) { if (t.c && !t.run) own.push(...t.c.items);
    const g = t.w !== undefined && d.items.find(x => x.name === t.w && x.chain.length === 1 && x.chain[0].c && !x.chain[0].run && !x.chain[0].c.inputs.length); if (g) own.push(...g.chain[0].c.items) }
  const defs = []; (function collect(c) { for (const it of c.items) { const t = it.chain; if (it.name !== undefined && t.length === 1 && t[0].c && !t[0].run && (t[0].c.inputs.length || t[0].c.method)) defs.push([String(it.name), words([t[0]])]);
    for (const x of t) { if (x.c) collect(x.c); if (x.chain) collect({ items: [{ chain: x.chain }] }) } } })(d);
  for (let grew = true; grew;) { grew = false; for (const [n, ws] of defs) if (!sends.has(n) && sent(ws)) { sends.add(n); grew = true }
    for (const it of own) if (it.name !== undefined && !kinds.has(String(it.name)) && sent(words(it.chain))) { kinds.add(String(it.name)); grew = true } }
  const walk = (c, held) => { for (const it of c.items) { if (c === d && it.name === 'tests') continue; const ts = it.chain, def = ts.length === 1 && ts[0].c && !ts[0].run;
      if (held && !def) { const w = sent(words(ts)); if (w) fail(heldEffect(w, it), it) }
      chain(ts) } };
  const chain = ts => ts.forEach((t, i) => { if (t.chain) chain(t.chain); if (t.bang) chain([t.bang]); if (t.parts) t.parts.forEach((q, k) => k % 2 && chain(q));
    if (t.c) { const made = !t.run && !t.c.inputs.length && (ts[i - 1]?.w === '..' || (i === 0 && !t.c.method));   // made: written as a value, or the right side of .. (whose := are changes to the left's)
      if (!made && !t.run && !t.c.inputs.length) for (const it of t.c.items) it.free = true;   // a message ([a, b] sent to a cell with |, if's and match's results): read by what it's sent to, so its steps may send effects
      walk(t.c, made) } });
  walk(d, false);
}
// how deeply brackets may be written inside each other (decision 96): deeper is a mistake to say, not JavaScript's to crash on
export const NEST = 100;
function cell(p, open) {   // the steps up to the matching ] or )
  if (open && (p.nest = (p.nest ?? 0) + 1) > NEST) fail(`this is written more than ${NEST} brackets deep, a cell inside a cell: give the inner cells names of their own, as in inner : [a : 1] then outer : [b : inner]`, open);
  const d = { inputs: [], items: [], u: p.t[0]?.u }; let raw = [], cur = [], lhs = null, op = null, bar = false, t;
  const end = () => { const f = (lhs || cur)[0]; if (f) { if (lhs && !cur.length) fail(`nothing after ${op}`, f); raw.push({ lhs, op, chain: wrap(cur, p), line: f.line, u: f.u, col: f.col, at: f.at }) } cur = []; lhs = op = null };
  for (; (t = p.t[p.i++]) && t.k !== ']' && t.k !== ')';) {
    if (t.k === ',') end();
    else if (t.k === ':' || t.k === ':=') { if (!cur.length || cur.at(-1).op) fail(`only names may stand before ${t.k}`, t); if (lhs) cur.push({ op: t.k, tok: t }); else { lhs = cur; op = t.k; cur = [] } }
    else if (t.k === '|') { end(); if (bar) fail('a cell has one |', t); bar = true; raw.forEach(it => inputs(d, it)); raw = [] }
    else if (t.k === '!') { if (!cur.length || cur.at(-1).op) fail('! goes after a value', t); const b = cur.pop();
      cur.push(b.c && !b.run && !b.c.inputs.length ? { ...b, run: true, square: true, end: t.end } : { bang: b, line: b.line, u: t.u, col: b.col, at: b.at, end: t.end }) }   // [ … ]! written in place runs in place: it is ( … )
    else cur.push(parse(p, t));
  }
  end(); const last = p.t[p.i - 2]; if (open) p.nest--;
  for (const it of raw) d.items.push(step(it, p, last));
  d.text = '[' + p.src.slice(open && !open.ind ? open.end : open ? open.at : 0, t ? t.at : p.src.length).trim().replace(/\s+/g, ' ') + ']';
  if (open && open.k !== '(' && !d.inputs.length) for (const it of d.items) if (it.lazy) fail(`~${it.name} : ~ on a field adds nothing now: every field of a cell is worked out when it is read, and follows a copy's changes. Write ${it.name} : ${it.text} (~ still holds a name in a run, [x | ~y : …], and an input, [~b | …])`, it);
  const own = new Set();   // a cell without | that changes a name it doesn't own is a method: it runs when sent, inside the cell that got it
  d.method = !d.inputs.length && d.items.some(it => { if (it.name !== undefined) own.add(it.name); return it.change && !own.has(it.change[0]) });
  return d;
}
function wrap(ts, p) {   // a := b := 3 is a := (b := 3): a : or := after the step's first wraps its own two sides in round brackets
  const i = ts.findIndex(x => x.op); if (i < 0) return ts;
  const lhs = ts.slice(0, i), chain = wrap(ts.slice(i + 1), p), f = lhs[0], e = chain.at(-1); if (!e) fail(`nothing after ${ts[i].op}`, ts[i].tok);
  const it = step({ lhs, op: ts[i].op, chain, line: f.line, u: f.u, col: f.col, at: f.at }, p);
  const c = { inputs: [], items: [it], u: f.u, text: '[' + p.src.slice(f.at, e.end).trim().replace(/\s+/g, ' ') + ']', method: !!it.change };
  return [{ c, run: true, line: f.line, u: f.u, col: f.col, at: f.at, end: e.end }];
}
const pathChange = t => t?.run && !t.c.inputs.length && t.c.items.length === 1 && t.c.items[0].change?.length > 1;   // (b y := 3)
function step(it, p, last) {
  const written = it.chain; if (it.lhs) { oneMessage(it, p); it.chain = flat(it.chain) }
  const s = { chain: it.chain, line: it.line, u: it.u, col: it.col, text: written.length ? p.src.slice(written[0].at ?? it.at, written.at(-1).end ?? last?.end).trim() : '' }; if (it.chain !== written) s.written = written;
  const used = (it.lhs || it.chain.length > 1) && it.chain.find(pathChange);   // a path change whose value goes on: it gives its root, rarely what was meant
  if (used) { const c = used.c.items[0], one = `${c.change.join(' ')} := ${c.text}`;
    fail(`${one} gives the whole new ${c.change[0]} here, not ${c.text}: a change along a path gives its root's new value. Make the change its own step (${one}), then use ${c.change.join(' ')}`, c) }
  if (!it.lhs) return s;
  const x = it.lhs[0], name = x.w ?? x.n;
  if (it.op === ':') { const y = it.lhs.at(-1); if (it.lhs.length > 1 && y.w !== undefined && it.lhs.slice(0, -1).some(z => z.w === undefined)) fail(`${y.w} : follows a value with no comma between: what : gives (a default too) runs to the next comma, so put one before ${y.w}, as in [a b : 1, ${y.w} : 2 | …]`, it);   // problem 22
    if (it.lhs.length > 1 || name === undefined) fail(': makes one name: to change a field, write cell field := …', it);
    if (name === '#count') fail('#count is worked out by the core', it);
    if (it.chain.length === 1 && it.chain[0].c && !it.chain[0].run) it.chain[0].c.word = String(name);   // a cell knows the name it was made as
    const own = String(name).startsWith('literal-') && it.chain.at(-1)?.c && !it.chain.at(-1).run && it.chain.at(-1).c;   // literal-k : … .. [ … ]: the words written in a kind's own cell
    if (own) for (const w of own.items) { w.whole = true; if (w.chain.length === 1 && w.chain[0].c) w.chain[0].c.whole = true }   // see the value as the kind's name (cell); a gene's words see its fields
    return { ...s, name, lazy: !!x.held } }
  if (x.w === undefined || it.lhs.some(y => y.held || (y.w ?? y.n) === undefined)) fail('only a name, and the fields to one, may stand before :=', it);
  if (it.lhs.length === 1 && it.chain.length === 1 && it.chain[0].w === x.w && !it.chain[0].held) fail(toItself(x.w), it);
  return { ...s, change: it.lhs.map(y => y.w ?? y.n) };
}
// x : (a b c): the brackets the one-message rule asks for hold the whole message, so the step is read as a b c itself (as
// before the rule); (f) stays, as it runs f, and so does [ … ]! written in place
const flat = ts => { let t; while (ts.length === 1 && (t = ts[0]).run && !t.square && !t.c.inputs.length && t.c.items.length === 1 && t.c.items[0].name === undefined && !t.c.items[0].change && t.c.items[0].chain.length > 1) ts = t.c.items[0].chain; return ts };
// the chain after : or :=, each piece between .. marks at most a thing and one message; else the error, or the spot for the migration
function oneMessage(it, p) {
  if (binding.mode === "step" && !FIX.spots) return;
  const pieces = []; let cur = []; for (const t of it.chain) { if (t.w === '..' && !t.held) { pieces.push(cur); cur = [] } else cur.push(t) } pieces.push(cur);
  const long = pieces.filter(q => q.length > 2); if (!long.length) return;
  if (FIX.spots) { for (const q of long) FIX.spots.push({ u: it.u, at: q[0].at, end: q.at(-1).end, rule: 'one message' }); return }
  const text = q => p.src.slice(q[0].at, q.at(-1).end).trim().replace(/\s+/g, ' ');
  fail(manyMessages(it.lhs.map(y => (y.held ? '~' : '') + (y.w ?? y.n)).join(' '), it.op, text(it.chain), pieces.map(q => q.length > 2 ? `(${text(q)})` : text(q)).join(' .. ')), it);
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
  if (t.k === '~') { const n = p.t[p.i++];   // ~( … ) holds what ( … ) would run: it is [ … ] (the trial: ! and ~ are inverses)
    if (n?.k === '(') { const c = cell(p, n); return { c, run: false, tilde: true, ...here, end: p.t[p.i - 1]?.end } }
    if (n?.k !== 'w') fail(`~ goes before a name or round brackets: ~x passes a held input on, ~( … ) holds what ( … ) would run`, t); return { w: n.v, held: true, ...here, end: n.end } }
  if (t.k === '[' || t.k === '(') { const c = cell(p, t); return { c, run: t.k === '(', ...here, end: p.t[p.i - 1]?.end } }
  if (t.k === 'i') return { parts: t.v.map((s, k) => k % 2 ? inner(s, t, p.src, t.v.starts[(k - 1) / 2]) : s), ...here };
  fail(`${t.k} can't start a step`, t);
}
function inner(src, t, whole, start) {   // the one step inside { } in a text; its tokens' places are the file's (whole, from start)
  const d = cell({ t: tokens(src, t.u, t.line, start), i: 0, src: whole }, null);
  if (d.items.length !== 1 || d.items[0].name !== undefined || d.items[0].change || d.inputs.length) fail('put one step inside { } in a text', t);
  return d.items[0].chain;
}
