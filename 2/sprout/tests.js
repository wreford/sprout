// Sprout's rules, one small program each, with what it should print. Run: node 2/sprout/tests.js
// Every test registered below runs; the runner counts them and fails if any didn't.
import * as S from './core.js';
import { readFileSync } from 'node:fs';
import { format } from './format.js';

let out = []; S.hooks.log = s => out.push(s);
const libText = readFileSync(new URL('./lib.sp', import.meta.url), 'utf8');
const lib = S.exec(S.load(libText, 'lib')).cell, up = S.scope(lib);
const go = (src, bare) => { out = [];
  try { const r = S.exec(S.load(src), bare ? undefined : up); return [...out, S.show(r.last)].join(' | ') }
  catch (e) { if (!(e instanceof S.Fail)) throw e; return [...out, 'stopped: ' + e.message].join(' | ') } };
const libLine = w => libText.split('\n').findIndex(l => l.includes(w)) + 1;

const tests = [
  // ---- cells and names
  ['fields and numbered fields are one thing', '[1 : 1] = [1]', 'true'],
  ['#count runs from 1 to the first gap; an unnamed step takes #count + 1', '[[a : 1, 7, 8] #count, [1 : "x", 3 : "z"] #count, [2 : "b", "a"]]', '[2, 1, ["a", "b"]]'],
  ['#count is the core\'s', '[#count : 4]', 'stopped: line 1: #count is worked out by the core'],
  ['there is no count word', '[1, 2] count', 'stopped: line 1: [1, 2] has no field count'],
  ['a record\'s own count field clashes with nothing', '[count : 40, 7, 8, 9] each [x | x + 1]', '[8, 9, 10]'],
  ['text is never a field name', '"status" : 1', 'stopped: line 1: : makes one name: to change a field, write cell field := …'],
  ['a cell sent a text is an error', '[status : 1] "status"', 'stopped: line 1: a cell is sent a number, to give that field; [status : 1] was sent "status"'],
  ['there is no @: a cell sent a number gives that field', 'crews : ["a", "b"]\ni : 2\n[crews 2, crews i]', '["b", "b"]'],
  ['@ is just an unknown name', '[1, 2] @ 1', 'stopped: line 1: [1, 2] has no field @'],
  ['# notes are real fields, part of =', '[[a : 1, #note : "x"] = [a : 1], [a : 1, #note : "x"] #note]', '[false, "x"]'],
  // ---- sending
  ['strictly left to right', '2 + 3 * 4', '20'],
  ['x y: the field wins; x (y) always sends the value', 'x : 2\nc : [2 : "two", x : 1]\n[c x, c (x)]', '[1, "two"]'],
  ['there are no operators: + is an ordinary name', '[[+ : 5] +, [a b | a + b] [1, 2]]', '[5, 3]'],
  ['a line carries on only after a comma, an open bracket or |', 'xs : [1,\n  2]\nys : [\n  3\n  4\n]\n[xs, ys]', '[[1, 2], [3, 4]]'],
  ['after a name like + the next line is not a continuation', 'total : 1 + 2 +\n  3\ntotal', 'stopped: line 2: + takes a number, not [3]'],
  ['one message: _ and right are gone', '[_ * 2] 21', 'stopped: line 1: unknown name _'],
  ['[|] is []', '[|] = []', 'true'],
  ['several names unpack one cell, by name or position', 'f : [a b | a - b]\n[f [10, 3], f [b : 3, a : 10]]', '[7, 7]'],
  ['a missing input is an error', 'f : [a b | a - b]\nf [1]', 'stopped: line 2: b is missing: send a cell with it'],
  ['a default stands in for a missing input', 'f : [a b : 10 | a - b]\nf [1]', '-9'],
  // ---- declaring and changing
  [': makes a new name; an error if it is one already', 'x : 1\nx : 2', 'stopped: line 2: x is a name here already: write x := … to change it'],
  [':= changes a name; an error if there is none', 'y := 2', 'stopped: line 1: y isn\'t a name of this cell: := changes a name that exists here (: makes a new one)'],
  ['a name inside a cell may be one outside it', 'x : 1\nc : [x : 2]\n[x, c x]', '[1, 2]'],
  [':= with a path changes a copy, and original stays', 'rfi : [status : "open"]\noriginal : rfi\nrfi status := "closed"\n[original status, rfi status]', '["open", "closed"]'],
  [':= to a field that isn\'t there is an error', 'rfi : [status : "open"]\nrfi due := 5', 'stopped: line 2: [status : "open"] has no field due to change'],
  // ---- running, holding, laziness
  ['( … ) is [ … ]!: it runs, may hold : and :=, and gives its last value', '(a : 1, a := a + 1, a * 10)', '20'],
  ['! is postfix: a cell\'s value', 'x : [4, 5]\n[x!, [1, 2]!]', '[5, 2]'],
  ['round brackets run: (f) is f with no message, an error', 'f : [x | x]\n(f)', 'stopped: line 2: x is missing: send it'],
  ['a cell with | is called; without | it gives itself; a name gives its value', 'double : [n | n * 2]\nd : [1, 2]\ng : double\n[double 5, d, g 3]', '[10, [1, 2], 6]'],
  ['plain fields are worked out when the cell is made', 'c : [a : print "made"]\n"after"', 'made | after'],
  ['copies carry plain values; ~ fields are worked out in the cell asked', 'c : [quantity : 40, rate : 125, cost : quantity * rate, ~fresh : quantity * rate]\nd : c .. [quantity : 50]\n[d cost, d fresh]', '[5000, 6250]'],
  ['~ inputs are held: worked out once, when read', 'twice : [~x | x + x]\ntwice (print 5)', '5 | 10'],
  ['a held input never read is never worked out', 'skip : [~x | 0]\nskip (print 1)', '0'],
  ['~x passes a held input on, still held', 'skip : [~x | 0]\npass : [~x | skip ~x]\npass (print 1)', '0'],
  ['a held cell gives only the field picked', '[true [1, print "no"], false [print "no", 2]]', '[1, 2]'],
  ['there is no not and no isn\'t', 'not true', 'stopped: line 1: unknown name not'],
  // ---- methods
  ['a method runs inside the cell that got the message; its change goes back to the name', 'rfi : [status : "open", close : [status := "closed"]]\noriginal : rfi\nrfi close\n[original status, rfi status]', '["open", "closed"]'],
  ['… or to the path it came through', 'project : [rfis : [[status : "open", close : [status := "closed"]]]]\nproject rfis 1 close\nproject rfis 1 status', 'closed'],
  ['a method with changes and a final value: the change kept, the line gives the value', 'rfi : [status : "open", close-with : [n | status := "closed", n]]\n[rfi close-with "done", rfi status]', '["done", "closed"]'],
  ['through no name the changed cell is the value', 'make : [x | [status : "open", close : [status := "closed"]]]\n(make 1) close status', 'closed'],
  ['… and a change with a final value kept by nothing is an error', 'make : [x | [s : 1, bump : [s := 2, "done"]]]\n(make 1) bump', 'stopped: line 2: this change is never kept: send the message through a name'],
  ['a method sees the receiver\'s fields as names, and its own input first', 'c : [a : 1, b : 2, sum : [b | a + b]]\nc sum 10', '11'],
  ['a field holding a cell is not a method', 'p : [location : [x : 120, y : 45]]\np location x', '120'],
  // ---- kinds
  ['a kind\'s word names the whole value: number', 'literal-number : literal-number .. [~double : number * 2]\n4 double', '8'],
  ['units: ~mm : quantity [number, 0.001]', '[200 mm amount, (3.6 m * 2.4 m) power, 2 m = (2 m)]', '[0.2, 2, true]'],
  ['words for plain values come from where they are used', 'k : [literal-number : literal-number .. [~twice : number * 2], f : [x | x twice]]\nk f 5', '10'],
  ['… and nowhere else', 'k : [literal-number : literal-number .. [~twice : number * 2], v : 4 twice]\n[k v, 5 twice]', 'stopped: line 2: 5 has no field twice'],
  ['number, text and cell words in the library', '["a b" words, 15 %, 17 mod 5, [1, 2, 3] last]', '[["a", "b"], 0.15, 2, 3]'],
  // ---- errors
  ['a missing field is an error, and an error stops the run', 'print 1\n[a : 1] b\nprint 2', '1 | stopped: line 2: [a : 1] has no field b'],
  ['Sprout raises one with fail', 'fail "no rate for this"', 'stopped: line 1: no rate for this'],
  ['match: the result after the first key equal; any matches everything; only that result runs', 'f : [x | x match [1, "one", any, print "many"]]\n[f 1]', '["one"]'],
  ['match with no match and no any is an error', '5 match [1, "a"]', `stopped: lib line ${libLine('nothing matched')}: nothing matched 5, and there is no any`],
  ['match with an odd number of items is an error', '1 match [1]', `stopped: lib line ${libLine('match takes keys')}: match takes keys and results in pairs: this has 1 items`],
  ['true match for several conditions', 'g : [n | true match [n > 89, "A", n > 79, "B", any, "C"]]\n[g 95, g 85, g 10]', '["A", "B", "C"]'],
  ['and, or: the right side is held', '[1 > 2 and (print "no"), 1 < 2 or (print "no"), 1 < 2 and (2 < 3)]', '[false, true, true]'],
  // ---- joining
  ['.. adds the right\'s numbered run after the left\'s; named fields merge, the right wins', '[[1, 2] .. [3], [a : 1, 1] .. [a : 2, 9], "a" .. 5]', '[[1, 2, 3], [1, 9, a : 2], "a5"]'],
  // ---- defined by the language
  ['functions are equal by content', '[[x | x] = [x | x], [x | x] = [y | y]]', '[true, false]'],
  ['the recursion depth limit', 'f : [n | f n]\nf 1', 'stopped: line 1: this goes deeper than 400 calls (a recursion that never ends?)'],
  // ---- the library
  ['lists of things in cells: each, keep, fold, take, drop, times', 'xs : [1, 2, 3, 4]\n[xs each [x | x * 2], xs keep [x | x > 2], xs fold [0, [a b | a + b]], xs take 2, xs drop 3, 3 times [i | i * i]]', '[[2, 4, 6, 8], [3, 4], 10, [1, 2], [4], [1, 4, 9]]'],
  ['each works out its fields, so its effects happen (review, section 4, 3)', '[1, 2] each [x | print x]\n"done"', '1 | 2 | done'],
  ['sort 2,000 numbers without going deep; equal ones keep their order', 'xs : (2000 times [i | i * 7 mod 1999]) sort [a b | a < b]\n[xs #count, xs take 3, xs last, [[k : 1, n : "a"], [k : 0, n : "b"], [k : 1, n : "c"]] sort [a b | a k < (b k)] each [r | r n]]', '[2000, [0, 1, 2], 1998, ["b", "a", "c"]]'],
  ['a quantity is finite: it can be shown whole (review, section 4, 5)', '2 m', '[#kind : "quantity", amount : 2, power : 1, ~m : measure [amount, power + 1], ~cm : measure [amount / 100, power + 1], ~mm : measure [amount / 1000, power + 1], * : [b | measure [amount * (b amount), power + (b power)]], + : [b | if (b power = power) [measure [amount + (b amount), power], fail "can\'t add {b amount} (power {b power}) to {amount} (power {power})"]]]'],
  ['adding different powers is an error', '2 m + (3 m * 2 m)', "stopped: lib line " + libLine('+ : [b | if (b power') + ": can't add 6 (power 2) to 2 (power 1)"],
  // ---- reading text
  ['an indent that lines up with nothing', 'x : 1\n    y : 2\n  z : 3', 'stopped: line 3: this indent lines up with no line above'],
  ['a bracket never closed', 'x : [1, 2\ny : 3', 'stopped: line 1: a [ is never closed'],
  ['interpolation; \\{ writes a brace; square brackets in text are plain', 'p : [x : 7]\n"score {p x}, set \\{1\\} [a]"', 'score 7, set {1} [a]'],
];

let failed = 0, ran = 0;
const extra = [];
// a run can stop before any step and go on later: the pause fuzzer stops before every one, on random programs and the
// pages, and the results are the same (registered here; phase 2 adds the loop's)
// format: every page, the editor and the library, written out canonically, read back as the same cells
const shape = d => JSON.stringify(d, (k, v) => ['line', 'u', 'col', 'at', 'end', 'text', 'method'].includes(k) ? undefined : v);
for (const f of ['lib.sp', '../host/view.sp', '../editor/editor.sp', '../editor/pages/counter.sp', '../editor/pages/punch-list.sp']) {
  const src = readFileSync(new URL(f, import.meta.url), 'utf8');
  extra.push([`format reads back the same: ${f}`, () => { const o = format(src); return [shape(S.load(o)) === shape(S.load(src)), format(o) === o].join() }, 'true,true']);
}

for (const [name, src, want, bare] of tests) { const got = go(src, bare); ran++; if (got !== want) { failed++; console.log(`FAIL ${name}\n  want: ${want}\n  got:  ${got}`) } }
for (const [name, f, want] of extra) { let got; try { got = f() } catch (e) { got = 'threw: ' + e.message } ran++; if (got !== want) { failed++; console.log(`FAIL ${name}\n  want: ${want}\n  got:  ${got}`) } }
const n = tests.length + extra.length;
if (ran !== n) { failed++; console.log(`FAIL only ${ran} of ${n} tests ran`) }
console.log(failed ? `${failed} failed of ${n} (${ran} ran)` : `all ${n} passed (${ran} ran)`);
process.exitCode = failed ? 1 : 0;
