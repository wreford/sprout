// Sprout's rules, one small program each, with what it should print. Run: node 2/sprout/tests.js
import { load, exec, show, hooks, on, within, top, define, toJS, get } from './core.js';
import { readFileSync } from 'node:fs';
import { format } from './format.js';

let out = []; hooks.log = s => out.push(s);
const lib = exec(load(readFileSync(new URL('./lib.sp', import.meta.url), 'utf8'), 'lib'));
if (out.length) { console.log('the library has a mistake:\n' + out.join('\n')); process.exit(1) }
const go = (src, bare) => { out = [];
  try { const s = exec(load(src), bare ? undefined : lib), v = show(s.result); return [...out, v].join(' | ') }
  catch (e) { return [...out, 'stopped: ' + e.message].join(' | ') } };

const tests = [
  // reading text
  ['left to right, no precedence', '2 + 3 * 4', '20'],
  ['an operator takes one term', '10 - 2 - 3', '5'],
  ['a - against digits is the number', '3 - -5', '8'],
  ['brackets for a calculation', '2 * (3 + 4)', '14'],
  ['an operator at the end of a line carries on', '1 + 2 +\n3', '6'],
  ['after a comma the item carries on: a flat list', 'xs : [1,\n  2,\n  3]\nxs', '[1, 2, 3]'],
  ['inside [ ], the same indent starts a new item', 'xs : [\n  1\n  2\n]\nxs', '[1, 2]'],
  ['after an operator the line carries on', 'total : 1 + 2 +\n  3\ntotal', '6'],
  ['indentation means the same inside brackets', 'f : [x | x match\n    1, "one"\n    any, "many"]\n[f 1, f 2]', '["one", "many"]'],
  ['an indent that lines up with nothing, inside brackets', 'f : [x |\n    x + 1\n  x]', 'stopped: line 3: this indent lines up with no line above'],
  ['indented lines open a cell', 'wall :\n  height : 3\n  width : 2\nwall width', '2'],
  ['an indented cell is the line\'s last term', 'f : [c | c a + (c b)]\nf\n  a : 1\n  b : 2', '3'],
  ['an indent that lines up with nothing', 'x : 1\n    y : 2\n  z : 3', 'stopped: line 3: this indent lines up with no line above'],
  ['a bracket never closed', 'x : [1, 2\ny : 3', 'stopped: line 1: a [ is never closed'],
  ['a bracket that matches nothing', 'x : 1]', 'stopped: line 1: this ] matches nothing'],
  ['only names before :', '3 : 4', 'stopped: line 1: only names may stand before :'],
  ['no comment syntax: -- is just a word', 'x : 2 -- two\nx * 3', 'note: line 1: 2 has no field -- | note: line 1: unknown word two | note: line 2: * doesn\'t work on false | false'],
  ['#fields are notes about their cell, read with plain sends', 'stair :\n  #type : "stair"\n  #why-180 : [note : "the code\'s limit", by : "ab"]\n  rise : 180\n[stair rise, stair #type, stair #why-180 note]', '[180, "stair", "the code\'s limit"]'],
  ['a #name field is never read unless asked for: commenting out', '#old : [print "never"]\n#older : print "never"\nf : [n | #why : print "no", n + 1]\nprint (f 1)', '2 | 2'],
  ['a #name field must still read as Sprout', '#old : [1, 2\nx : 1', 'stopped: line 1: a [ is never closed'],
  ['a function written with indents', 'fact :\n  n |\n  if (n < 2)\n    1\n    n * (fact (n - 1))\nfact 5', '120'],
  // items
  ['a run gives its last part, bindings skipped', 'a : 1\n2\n3\nz : 9', '3'],
  ['no parts gives false', 'a : 1', 'false', true],
  ['a binding is not a value', 'y : (x : 5)', 'stopped: line 1: a binding is not a value: write [x : 5], not (x : 5)'],
  ['[x : 5] is a cell with that field', '[x : 5] x', '5'],
  ['effects happen in the order written', 'a : print 1\nprint 2\nb : print 3', '1 | 2 | 3 | 2'],
  // names
  ['a name can be bound again: each use sees the nearest above', 'a : 1\nb : a\na : 2\n[b, a]', '[1, 2]'],
  ['a field read from outside is the last binding', 'c : [a : 1, a : 2]\nc a', '2'],
  ['x : x .. […] means the x before', 'x : [a : 1]\nx : x .. [b : 2]\n[x a, x b]', '[1, 2]'],
  ['inside x : [y : x], x is the one before', 'x : 1\nx : [y : x]\nx y', '1'],
  ['a function may call itself', 'f : [n | if (n = 0) [0, n + (f (n - 1))]]\nf 4', '10'],
  ['a name bound below is not in reach', 'print y\ny : 1', 'note: line 1: y is bound below, on line 2: bind it before it is used | false | false'],
  ['functions may call each other', 'even : [n | if (n = 0) [true, odd (n - 1)]]\nodd : [n | if (n = 0) [false, even (n - 1)]]\n[even 10, odd 7, even 3]', '[true, true, false]'],
  ['a function may use a name bound below it', 'f : [n | g n + 1]\ng : [n | n * 2]\nf 3', '7'],
  ['a value that needs itself, through a function, is an error naming both lines', 'f : [n | a + n]\na : f 1\na', 'note: line 1: a on line 2 needs its own value here, on line 1: a loop | note: line 1: + doesn\'t work on false | false'],
  ['unknown word', 'print zz', 'note: line 1: unknown word zz | false | false'],
  ['a path on the left: x y : 5 means x : x .. [y : 5]', 'x : [a : 1]\nx b : 2\nx a + (x b)', '3'],
  ['a deeper path', 'p : [foot : [length : 6]]\np foot width : 3\n[p foot length, p foot width]', '[6, 3]'],
  ['nesting is scope', 'a : 1\nc : [b : a + 1, d : [e : b + a]]\nc d e', '3'],
  ['a run is a cell: no local variables, its bindings are its fields', 'f : [n | double : n * 2, double + 1]\nf 4', '9'],
  // sends
  ['x y: the field wins over the name', 'y : 1\nc : [y : 2]\nc y', '2'],
  ['x y: else y\'s value is sent to x', 'y : 3\nf : [n | n * 2]\nf y', '6'],
  ['x "y": a field by its text', 'c : [size : 4]\nc "size"', '4'],
  ['x "y": else the text is sent', 'f : [t | t .. "!"]\nf "hi"', 'hi!'],
  ['_ is the input of a cell that names none', '[_ * 2] 21', '42'],
  ['a function is sent its input even when it shares a name with a list word', 'f : [n | n]\ncount : 3\nf count', '3'],
  ['nothing takes the send', '5 6', 'note: line 1: 5 takes no input | false'],
  ['no such field', 'print (3 foo)', 'note: line 1: 3 has no field foo | false | false'],
  ['an operator on the wrong kind', '1 + "a"', 'note: line 1: + can\'t take 1 and "a" | false'],
  // inputs
  ['several names unpack by position', 'f : [a b | a - b]\nf [10, 3]', '7'],
  ['… or by field name, then the next part', 'f : [a b | a - b]\nf [b : 3, 10]', '7'],
  ['a missing input is false or its default', 'f : [x y : 10 | x - y]\ng : [a b | b]\n[f [1], f [5, 2], g [1]]', '[-9, 3, false]'],
  ['inputs are eager', 'skip : [x | 0]\nskip (print 1)', '1 | 0'],
  ['~x is lazy: worked out once, when read', 'twice : [~x | x + x]\ntwice (print 5)', '5 | 10'],
  ['~x never read is never worked out', 'skip : [~x | 0]\nskip (print 1)', '0'],
  ['~x in the body is its code; one word answers name', 'f : [~x | (~x) name]\nf hello', 'hello'],
  ['isn\'t uses the code', 'a : [done : true]\n[a isn\'t done, a isn\'t open]', `note: lib line ${readFileSync(new URL('./lib.sp', import.meta.url), 'utf8').split('\n').findIndex(l => l.includes("isn't : ")) + 1}: [done : true] has no field open | [false, true]`],
  ['lazy parts of a cell sent in place', 'when : [c ~then | if (c) [then, 0]]\nwhen [1 > 2, print "no"]', '0'],
  // cells are worked out when read
  ['a cell\'s items wait to be read', 'c : [print 1, print 2]\nc @ 2', '2 | 2'],
  ['has: whether a cell has a field', '[[a : 1] has "a", [a : 1] has "b"]', '[true, false]'],
  ['every cell knows its part count', '[[1, false, 3] count, [] count, [false] @ 1]', '[3, 0, false]'],
  ['@ indexes from 1; past the end is false', '[[10, 20] @ 1, [10, 20] @ 3]', '[10, false]'],
  ['.. appends lists, merges cells (right wins), joins text', '[[1] .. [2, 3], [a : 1, b : 2] .. [b : 3] b, "ab" .. "cd"]', '[[1, 2, 3], 3, "abcd"]'],
  ['identity is content', '[[1, [a : 2]] = [1, [a : 2]], [a : 1] != [a : 2]]', '[true, true]'],
  // kinds
  ['a method: left is the value it was read from', 'literal-number : literal-number .. [squared : [left * left]]\n5 squared', '25'],
  ['a method that takes input: right', 'literal-number : literal-number .. [plus : [left + right]]\n3 plus 4', '7'],
  ['a kind is fixed where the value is made', 'inner : [literal-number : literal-number .. [twice : [left * 2]], v : 4]\n[inner v twice, 5 twice]', 'note: line 2: 5 has no field twice | [8, false]'],
  ['an operation\'s result takes its left side\'s kind', 'k : [literal-number : literal-number .. [twice : [left * 2]], v : 4 + 1]\nk v twice', '10'],
  ['left decides', 'literal-number : literal-number .. [+ : [r | "plus"]]\n[1 + 2, 1 - 2]', '["plus", -1]'],
  ['a cell mentioning left inside a method is data, not another method', 'literal-number : literal-number .. [pair : [[left, left * 2]]]\n3 pair', '[3, 6]'],
  ['extending a kind has its own word: literal-text', 'literal-text : literal-text .. [shout : [left .. "!"]]\n"hi" shout', 'hi!'],
  ['text .. always joins', 'text : "a"\n[text .. "b", "a" .. "b" .. 3]', '["ab", "ab3"]'],
  ['a kind extended inside a cell stays inside it', 'c : [literal-text : literal-text .. [shout : [left .. "!"]], v : "in" shout]\n[c v, "out" shout]', 'note: line 2: "out" has no field shout | ["in!", false]'],
  ['a field name may be an operator', 'v : [* : [r | r * 10]]\nv * 3', '30'],
  // booleans and choices
  ['a boolean sent a cell picks a part; only that part runs', '[true [1, print "no"], false [print "no", 2]]', '[1, 2]'],
  ['if: two branches on indented lines', 'x : 5\nif (x > 2)\n  "big"\n  "small"', 'big'],
  ['and, or: the right side is lazy', '[1 > 2 and (print "no"), 1 < 2 or (print "no"), 1 < 2 and (2 < 3)]', '[false, true, true]'],
  ['not', '[not true, not (1 > 2)]', '[false, true]'],
  ['match: key, result pairs; any is the catch-all', 'f :\n  x |\n  x match\n    1, "one"\n    2, "two"\n    any, "many"\n[f 1, f 2, f 7]', '["one", "two", "many"]'],
  ['match on text, with indented lines', 's : "close"\ns match\n  "open", 1\n  "close", 2', '2'],
  ['true match for several conditions', 'grade :\n  n |\n  true match\n    n > 89, "A"\n    n > 79, "B"\n    any, "C"\n[grade 95, grade 85, grade 10]', '["A", "B", "C"]'],
  ['match works out only the chosen result', '2 match [1, print "no", 2, "yes"]', 'yes'],
  ['match with nothing matching gives false', '3 match [1, "one"]', 'false'],
  // the library's lists, numbers, text
  ['lists', 'xs : [1, 2, 3, 4]\n[xs each [_ * 2], xs keep [_ > 2], xs fold [0, [a b | a + b]], xs drop 1, xs last, xs take 2]', '[[2, 4, 6, 8], [3, 4], 10, [2, 3, 4], 4, [1, 2]]'],
  ['fold keeps order', '["a", "b", "c"] fold ["", [a b | a .. b]]', 'abc'],
  ['times', '3 times [_ * _]', '[1, 4, 9]'],
  ['a long list doesn\'t go deep', '(3000 times [_]) fold [0, [a b | a + b]]', '4501500'],
  ['sort', '[[3, 1, 2] sort [a b | a < b], ["pear", "fig", "apple"] sort [a b | a < b], [] sort [a b | a < b]]', '[[1, 2, 3], ["apple", "fig", "pear"], []]'],
  ['sort 2,000 numbers without going deep', 'xs : (2000 times [_ * 7 mod 1999]) sort [a b | a < b]\n[xs count, xs take 4, xs last]', '[2000, [0, 1, 2, 3], 1998]'],
  ['sort keeps equal ones in the order they came', '[[k : 1, n : "a"], [k : 0, n : "b"], [k : 1, n : "c"], [k : 0, n : "d"]] sort [a b | a k < (b k)] each [_ n]', '["b", "d", "a", "c"]'],
  ['lists made by the library know the library\'s words', '[1, 2, 3] each [_ + 1] keep [_ > 2] count', '2'],
  ['percent and mod are sends', '[15 %, 17 mod 5, -7 mod 3]', '[0.15, 2, 2]'],
  ['units: 3.6 m * 2.4 m is an area', 'a : 3.6 m * 2.4 m\nl : 2 m + (30 cm)\n[a amount, a power, l amount, l power]', '[8.64, 2, 2.3, 1]'],
  ['text: lines, words, split, join, size', 't : "a b\\nc"\n[t lines count, t words, "x,y" split ",", ["a", "b"] join "-", t size]', '[2, ["a", "b\nc"], ["x", "y"], "a-b", 5]'],
  ['interpolation; \\{ writes a brace; square brackets in text are plain', 'p : [x : 7]\n"score {p x}, set \\{1\\} [a] {"in" .. "ner"}"', 'score 7, set {1} [a] inner'],
  ['a quote inside text', '"say \\"hi\\""', 'say "hi"'],
  // errors
  ['endless recursion is an error event', 'f : [n | f n]\nf 1', 'note: line 1: this goes too deep (a recursion that never ends?) | false'],
  ['a cycle in a definition', 'x : [a : 1, b : c, c : b] c', 'note: line 1: c is bound below, on line 1: bind it before it is used | false'],
];

let failed = 0;
for (const [name, src, want, bare] of tests) { const got = go(src, bare); if (got !== want) { failed++; console.log(`FAIL ${name}\n  want: ${want}\n  got:  ${got}`) } }
const extra = [
  // a host may rebind the error handler, here to stop the run
  ['a rebound error handler', () => { const was = on.error; on.error = e => { throw new Error(e.message) };
    try { return go('print 1\nprint (3 foo)\nprint 2') } finally { on.error = was } }, '1 | stopped: line 2: 3 has no field foo'],
  // a step past its time budget is stopped: an error event, not a hung page
  ['the time budget', () => { out = []; const d = load('fib : [n | if (n < 2) [n, fib (n - 1) + (fib (n - 2))]]\nfib 40');
    const t = Date.now(), v = within(50, () => exec(d, lib).result, top(lib)); return [...out, show(v), Date.now() - t < 1000].join(' | ').replace(/^note: (lib )?line \d+:/, 'note: line N:') }, 'note: line N: this took longer than 50 ms, so it was stopped | false | true'],
];
// format: every page, the editor and the library, written out canonically, read back as the same cells (notes included);
// formatting the output again changes nothing
const shape = d => JSON.stringify(d, (k, v) => ['line', 'u', 'col', 'path', 'value', 'field', 'takes', 'method'].includes(k) ? undefined : v);
for (const f of ['lib.sp', '../host/view.sp', '../editor/editor.sp', '../editor/pages/counter.sp', '../editor/pages/punch-list.sp']) {
  const src = readFileSync(new URL(f, import.meta.url), 'utf8'), out = format(src), notes = t => (t.match(/^\s*#\S* :/gm) || []).length;
  extra.push([`format reads back the same: ${f}`, () => [shape(load(out)) === shape(load(src)), format(out) === out, notes(out) === notes(src)].join(), 'true,true,true']);
}
extra.push(['format: indents, pairs, paths, texts, and #fields where they were written', () => format('#why-f : "f"\nf : [x | x match [1, "one", any, "a \\"quote\\" {x}"]]\np q : 2\n#last : 1'),
  '#why-f : "f"\nf :\n  x |\n  x match\n    1, "one"\n    any, "a \\"quote\\" {x}"\n\np q : 2\n#last : 1\n']);
// ---- runs, pausable by default (2/host/loop.js): sliced at any item boundary, a run gives what it gives at once
const L = await import('../host/loop.js');
const seeded = n => () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648;
function loopScope(store) { const sc = exec(load(''), lib), w = L.loopWords(store, sc); for (const k in w) define(sc, k, w[k]); return sc }
function program(rand, n) {   // a random program: arithmetic, cells, pinned reads, work orders, at-once blocks, list work
  const out = [], vs = ['v0'], pick = () => vs[Math.floor(rand() * vs.length)]; out.push('v0 : 1');
  for (let k = 1; k < n; k++) { const r = rand();
    if (r < .3) { out.push(`v${k} : ${pick()} * 3 + (${pick()} mod 5)`); vs.push(`v${k}`) }
    else if (r < .45) out.push(`c${k} : [x : ${pick()}, y : "t${k}"]`);
    else if (r < .6) { out.push(`v${k} : get "r${k % 3}"`); vs.push(`v${k}`) }
    else if (r < .7) out.push(`e${k} : put ["w${k}", ${pick()}]`);
    else if (r < .8) out.push(`f${k} : at-once [p : print "p${k}", q : print "q${k}"]`);
    else { out.push(`v${k} : 5 times [_ * ${k}] fold [0, [a b | a + b]]`); vs.push(`v${k}`) } }
  return out.join('\n') + '\n[' + vs.join(', ') + ']';
}
function store3() { const st = L.memStore(); st.write('r0', 10); st.write('r1', 20); st.write('r2', 30); return st }
function runIt(src, budget, store = store3(), onStep = () => {}) {
  out = []; const r = L.begin(load(src), loopScope(store), store); while (!L.step(r, budget)) { out.push('|'); onStep(r, store) }
  return { r, store, answer: show(r.s.result), orders: L.orders(r).map(o => show(o)).join(';'), log: out.join(' ') };
}
extra.push(['runs: sliced at random item boundaries, the same answers and work orders as at once (50 random programs)', () => {
  const rand = seeded(7); let same = 0, pauses = 0, split = 0;
  for (let t = 0; t < 50; t++) { const src = program(rand, 40), a = runIt(src, Infinity), b = runIt(src, () => rand() > .4);
    pauses += b.r.steps - 1; same += a.answer === b.answer && a.orders === b.orders && a.r.steps === 1;
    split += /p\d+ \| q/.test(b.log) }   // at-once never splits
  return [same, pauses > 200, split].join() }, '50,true,0']);
extra.push(['runs: a change during a sliced run reworks only what depends on it, and the answer is right', () => {
  const src = 'a : get "r0"\nb : a * 2\nc : 10\nd : c + 1\ne : b + d\ne', store = store3();
  const x = runIt(src, i => i < 1 || i === 3, store, (r, st) => r.steps === 1 && st.write('r0', 100));   // after a, r0 changes
  return [x.answer, x.r.reworks, x.r.reworked.join(), x.r.todo.length].join() }, '211,1,4,0']);   // a, b, e and the last line, which reads e
extra.push(['runs: the retry cap: after two reworks the rest is worked out at once', () => {
  const src = 'a : get "r0"\nb : a * 2\nc : 5\nd : c + 1\nb + d';
  const x = runIt(src, () => false, store3(), (r, st) => st.write('r0', r.steps));   // a write after every step
  return [x.r.reworks, x.r.atOnce, x.answer === String(x.store.read('r0') * 2 + 6)].join() }, '3,true,true']);
extra.push(['runs: effects only when the run finishes, never half done', () => {
  const store = store3(), r = L.begin(load('a : put ["w", 1]\nb : put ["x", 2]\nc : 3'), loopScope(store), store), seen = [];
  while (!L.step(r, () => false)) seen.push(store.read('w') ?? '-', store.read('x') ?? '-');
  return [seen.join(''), store.read('w'), store.read('x')].join() }, '----,1,2']);
extra.push(['runs: reads are pinned: a value read late sees the version the run began on', () => {
  const store = store3(), r = L.begin(load('a : 1\nb : 2\nlate : get "r0"\nlate'), loopScope(store), store); let early = null;
  L.step(r, () => false); store.write('r0', 99); L.step(r, () => false); L.step(r, () => false); early = show(r.s.slots[2].val);
  const pinned = L.oldestPin(); while (!L.step(r, () => false)); return [early, show(r.s.result), pinned, L.oldestPin()].join() }, '10,99,3,Infinity']);
// the notebook (2/host/worker.js's check): after a field bound again, an edit reruns every cell that reads it
globalThis.onmessage ??= null; globalThis.postMessage ??= () => {};
const W = await import('../host/worker.js'); await W.prepare(async u => readFileSync(new URL(u), 'utf8'));
extra.push(['notebook: x : 1, x : x + 1, y : x * 10; the first edited to x : 5 gives 5, 6, 60', () => {
  const vals = r => toJS(get(r, 'cells')).map(c => c.out.s ?? '').join(',');
  const a = vals(W.check('x : 1\nx : x + 1\ny : x * 10')), b = vals(W.check('x : 5\nx : x + 1\ny : x * 10'));
  return [a, b].join(' then ') }, ',2,20 then ,6,60']);
let ran = 0;   // every test pushed above runs here, after the last one is pushed
for (const [name, f, want] of extra) { const got = f(); ran++; if (got !== want) { failed++; console.log(`FAIL ${name}\n  want: ${want}\n  got:  ${got}`) } }
const n = tests.length + extra.length;
if (ran !== extra.length) { failed++; console.log(`FAIL only ${ran} of ${extra.length} extra tests ran`) }
console.log(failed ? `${failed} failed of ${n}` : `all ${n} passed`);
process.exitCode = failed ? 1 : 0;
