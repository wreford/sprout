// Sprout's rules, one small program each, with what it should print. Run: node 2/sprout/tests.js
// Every test registered below runs; the runner counts them and fails if any didn't.
import * as S from './core.js';   // the referee: the evaluator every compiled result is checked against
import * as C from './compile.js';
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { format } from './format.js';
import * as B from './blocks.js';
import * as H from './harness.js';
import { library } from './rings.js';
import { changes } from '../host/changes.js';
const WA = await import('./wasm.js');   // the numbers strategy wasm: loaded first, so every set can choose it

let out = []; S.hooks.log = s => out.push(s);
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
C.hooks.log = s => out.push(s);
const SL = library(S, read), CL = library(C, read), up = SL.up, cup = CL.up;   // the library, rings 1 to 3, on each engine
const run = (E, scope) => (src, bare) => { out = [];
  try { const r = E.exec(E.load(src), bare ? undefined : scope), v = E.show(r.last); return [...out, v].join(' | ') }   // shown first: showing reads held steps, whose prints come then
  catch (e) { if (!(e instanceof S.Fail)) throw e; return [...out, 'stopped: ' + e.message].join(' | ') } };
const go = run(S, up), goC = run(C, cup);   // every program: the referee, then the compiled code
const lineOf = (f, w) => read(f).split('\n').findIndex(l => l.includes(w)) + 1;

const tests = [
  // ---- cells and names
  ['fields and numbered fields are one thing', '[1 : 1] = [1]', 'true'],
  ['#count runs from 1 to the first gap; an unnamed step takes #count + 1', '[[a : 1, 7, 8] #count, [1 : "x", 3 : "z"] #count, [2 : "b", "a"]]', '[2, 1, ["a", "b"]]'],
  ['#count is the core\'s', '[#count : 4]', 'stopped: line 1: #count is worked out by the core'],
  ['count on cells and texts; a record\'s own count field wins', '[[1, 2] count, "abc" count, [count : 40, 7] count]', '[2, 3, 40]'],
  ['… and the library\'s words use #count, so a record\'s count field clashes with nothing', '[count : 40, 7, 8, 9] each [x | x + 1]', '[8, 9, 10]'],
  ['text is never a field name', '"status" : 1', 'stopped: line 1: : makes one name: to change a field, write cell field := …'],
  ['a cell sent a text is an error', '[status : 1] "status"', 'stopped: line 1: [status : 1] was sent the text "status": a text never names a field; write status, without quotes'],
  ['there is no @: a cell sent a number gives that field', 'crews : ["a", "b"]\ni : 2\n[crews 2, crews i]', '["b", "b"]'],
  ['@ is just an unknown name', '[1, 2] @ 1', 'stopped: line 1: [1, 2] has no field @'],
  ['# notes are real fields, part of =', '[[a : 1, #note : "x"] = [a : 1], [a : 1, #note : "x"] #note]', '[false, "x"]'],
  // ---- sending
  ['strictly left to right', '2 + 3 * 4', '20'],
  ['x y: the field wins; x (y) always sends the value', 'x : 2\nc : [2 : "two", x : 1]\n[c x, c (x)]', '[1, "two"]'],
  ['there are no operators: + is an ordinary name', '[[+ : 5] +, [a b | a + b] [1, 2]]', '[5, 3]'],
  ['a line carries on only after a comma, an open bracket or |', 'xs : [1,\n  2]\nys : [\n  3\n  4\n]\n[xs, ys]', '[[1, 2], [3, 4]]'],
  ['after a name like + the next line is not a continuation', 'total : (1 + 2 +\n  3)\ntotal', 'stopped: line 2: + takes a number, not [3]'],
  ['one message: _ and right are gone', 'f : [x | _ * 2]\nf 21', 'stopped: line 1: unknown name _'],
  ['[|] is []', '[|] = []', 'true'],
  ['no self, no left: a method names fields, never the whole receiver', '[[a : 1, m : [self]] m, [a : 1, m : [left]] m]', 'stopped: line 1: unknown name self'],
  ['several names unpack one cell, by name or position', 'f : [a b | a - b]\n[f [10, 3], f [b : 3, a : 10]]', '[7, 7]'],
  ['a missing input is an error', 'f : [a b | a - b]\nf [1]', 'stopped: line 2: b is missing: f takes [a, b]'],
  ['a default stands in for a missing input', 'f : [a b : 10 | a - b]\nf [1]', '-9'],
  // ---- declaring and changing
  [': makes a new name; an error if it is one already', 'x : 1\nx : 2', 'stopped: line 2: x is a name here already: to change it, write x := 2'],
  [':= changes a name; an error if there is none', 'y := 2', 'stopped: line 1: y isn\'t a name of this cell: := changes a name that exists here (: makes a new one)'],
  ['a name inside a cell may be one outside it', 'x : 1\nc : [x : 2]\n[x, c x]', '[1, 2]'],
  [':= with a path changes a copy, and original stays', 'rfi : [status : "open"]\noriginal : rfi\nrfi status := "closed"\n[original status, rfi status]', '["open", "closed"]'],
  [':= to a field that isn\'t there is an error', 'rfi : [status : "open"]\nrfi due := 5', 'stopped: line 2: [status : "open"] has no field due to change'],
  [':= along a path follows a name\'s number, as reading does', 'xs : [[s : 1], [s : 1]]\np : 2\nxs p s := 9\nxs', '[[s : 1], [s : 9]]'],
  [':= along a path: a field of that name comes first', 'xs : [p : [s : 1], 2 : [s : 1]]\np : 2\nxs p s := 9\n[xs p s, xs 2 s]', '[9, 1]'],
  // : and := give a value (a trial: the owner, 06DEC2026, "We should try to make : and := an expression"; the meaning the assistant's)
  [': gives its value; a name made inside round brackets stays inside them', 'y : ((x : 5) + 1)\n[y, (a : 1, a + 1)]\nx', 'stopped: line 3: unknown name x'],
  ['… so (x : 5) + 1 is 6, and a bind never makes a numbered field', '[(x : 5) + 1, [a : 1] #count]', '[6, 0]'],
  ['… and inside round brackets a name may be one outside them', 'f : [a | (a : 1) + a]\nf 2', '3'],
  ['a name made as the last step of a run is the run\'s value', 'f : [n | m : (n * 2)]\nf 4', '8'],
  ['a result of if or match in round brackets gives the name\'s value', 'f : [n | if (n > 1) [(y : "big"), (y : "small")]]\ng : [n | n match [1, (k : "one"), any, (k : "many")]]\n[f 2, f 0, g 1, g 5]', '["big", "small", "one", "many"]'],
  [':= gives the name\'s new whole value; the old one stays', 's : [view : [project : "a"], n : 1]\nu : [state is | is match ["", state, any, (state view project := is)]]\n[u [s, "b"], u [s, ""], s]', '[[view : [project : "b"], n : 1], [view : [project : "a"], n : 1], [view : [project : "a"], n : 1]]'],
  ['… along a path through a name\'s number', 'p : 2\nxs : [[s : 1], [s : 1]]\n(xs p s := 9, [xs, xs 1])', '[[[s : 1], [s : 9]], [s : 1]]'],
  ['… as the last step of a run', 'f : [x | x := (x + 1)]\ng : [r | r status := "closed", r court := "-"]\n[f 4, g [status : "open", court : "us", id : 3]]', '[5, [status : "closed", court : "-", id : 3]]'],
  ['in a method, a change to the cell that got the message gives that cell, and goes back to the name', 'c : [n : 1, add : [k | n := (n + k)]]\nd : (c add 2)\n[d n, c n]', '[3, 3]'],
  ['… a name made after it is the final value', 'c : [n : 1, add : [k | n := (n + k), done : "yes"]]\n(d : (c add 2), [d, c n])', '["yes", 3]'],
  ['… and through no name the changed cell is still the value', 'make : [x | [n : 1, add : [k | n := (n + k)]]]\n(make 1) add 2 n', '3'],
  ['(x : v) where x is a name already in those round brackets: the writer\'s line', 'f : [a |\n  (b : 1, b : 2)]\nf 2', 'stopped: line 2: b is a name here already: to change it, write b := 2'],
  ['(x := v) where x is no name: the writer\'s line and a near miss', 'f : [n |\n  total : (n + 1)\n  (totl := (total * 2))]\nf 3', 'stopped: line 3: totl isn\'t a name of this cell: := changes a name that exists here (: makes a new one); did you mean total?'],
  ['a change written bare as a result of match would never run: the writer\'s line and the fix', 'update : [state event |\n  event on match\n    "find", state find := event text\n    any, state]\nupdate [[find : ""], [on : "find", text : "duct"]]', 'stopped: line 3: state find := event text would never run: if and match pick a result from this cell, and a change written bare isn\'t one; put it in round brackets to make it a result: (state find := event text)'],
  ['… and of if, rather than the unchanged value', 'f : [s | if (s n > 1) [s note := "big", s]]\nf [n : 2, note : ""]', 'stopped: line 1: s note := "big" would never run: if and match pick a result from this cell, and a change written bare isn\'t one; put it in round brackets to make it a result: (s note := "big")'],
  ['a name made bare as a result of if would never run either: the writer\'s line and the fix', 'f : [n | if (n > 1) [y : "big", "small"]]\nf 2', 'stopped: line 1: y : "big" would never run: if and match pick a result from this cell, and a name made written bare isn\'t one; put it in round brackets to make it a result: (y : "big")'],
  // ( … ) is [ … ]! (the owner, 06DEC2026): a cell keeps its steps in written order and x! gives its last step's value
  ['x! gives a cell\'s last step, whatever it is', '[[1, a : 2]!, [a : 2]!, [x : 1, x := 2]!, [4, 5]!]', '[2, 2, 2, 5]'],
  ['… a cell kept in a name remembers it, and so do its changed copies and what .. makes of it', 'c : [1, a : 2]\nd : [a : 1, 5]\nc a := 7\n[c!, d!, (c .. [9])!, (c .. [z : 4])!, ([9] .. c)!]', '[7, 5, 9, 4, 7]'],
  ['[ … ]! written in place runs in place, as ( … ) does: it changes a name outside and gives its new value', 'x : 1\na : [x := 3]!\nb : x\nc : (x := 4)\n[a, b, c, x]', '[3, 3, 4, 4]'],
  ['… but a step held in [ ] never changes a name outside: it says how to run it now', 'x : 1\n[(x := 3), x]', 'stopped: line 2: x := … changes x, a name outside this cell, but a step in [ ] is held (worked out when it is read), so it never changes a name outside it. Make the change a step of its own before the cell, or run it now with ( … ): (x := …)'],
  ['… while a cell kept and sent later is a method, as before', 'x : 1\nc : [x := 3]\n[c!, x]', '[[x := 3], 1]'],
  ['a := b := 3 is a := (b := 3): it sets both', 'a : 1\nb : 2\na := b := 3\n[a, b]', '[3, 3]'],
  ['a path change whose value goes on to a name: the writer\'s line and the fix', 'a : 1\nb : [y : 2]\na := b y := 3', 'stopped: line 3: b y := 3 gives the whole new b here, not 3: a change along a path gives its root\'s new value. Make the change its own step (b y := 3), then use b y'],
  ['… or on along a chain', 'b : [y : 2]\n(b y := 3) y + 1', 'stopped: line 2: b y := 3 gives the whole new b here, not 3: a change along a path gives its root\'s new value. Make the change its own step (b y := 3), then use b y'],
  // ---- running, holding, laziness
  ['( … ) runs when reached, may hold : and :=, and gives its last step\'s value', '(a : 1, a := (a + 1), a * 10)', '20'],
  ['! is postfix: a cell\'s value, its last step\'s', 'x : [4, 5]\n[x!, [1, 2]!]', '[5, 2]'],
  ['round brackets run: (f) is f with no message, an error', 'f : [x | x]\n(f)', 'stopped: line 2: f takes x and was sent nothing: send it one (f …); round brackets run a cell as it stands'],
  ['a cell with | is called; without | it gives itself; a name gives its value', 'double : [n | n * 2]\nd : [1, 2]\ng : double\n[double 5, d, g 3]', '[10, [1, 2], 6]'],
  // square brackets always hold (the trial, owner 06DEC2026): a cell's steps run when read, kept with the versions they read
  ['a field is worked out when it is read: one nobody reads never runs', 'c : [a : (1 + 1), b : fail "never read"]\nc a', '2'],
  ['… so an effect in a field, which would wait until read and might never happen, stops the page when it is read, with the fix', 'n : 1\nc : [a : print "made", b : (n + 1)]\n"after"', 'stopped: line 2: print waits until this cell is read, so it might never happen: a step written in [ ] is worked out only when something reads it. Move it into the run, as a step of update (as in r : … print …, then use r), or into round brackets where the run reaches it: print "made"'],
  ['… a word of the page that sends one too (save, here, through keep)', 'keep : [r | r save]\nf : [x | x]\nc : [ok : f 1, kept : keep [id : 1]]', 'stopped: line 3: keep waits until this cell is read, so it might never happen: a step written in [ ] is worked out only when something reads it. Move it into the run, as a step of update (as in r : … keep …, then use r), or into round brackets where the run reaches it: keep [id : 1]'],
  ['… but a cell of the run, or round brackets, runs it now', 'r : print "now"\nc : (print "also now", [a : r])\nc a', 'now | also now | now'],
  ['… an error in a field nobody reads doesn\'t stop the run', 'c : [a : fail "broken", b : 2]\nc b', '2'],
  ['… a field follows the newest version of a name it read, and only that', 'size : 12\nother : 1\nc : [a : (size * 2), b : other]\nx : c a\nsize := 16\n[x, c a, c b]', '[24, 32, 1]'],
  ['… a field sees the names above it in its cell, else outside', 'title : "outer"\nr : [t : title, c : [u : title], title : "inner", w : title]\n[r t, r c u, r w]', '["outer", "outer", "inner"]'],
  ['… a field that reads itself says so', 'c : [a : c a]\nc a', 'stopped: line 1: a reads itself: working out a (c a) needs a again, through a name that leads back to it. Give a a value that doesn\'t read it, as in a : 0'],
  ['… x! runs every step, in order, as ( … ) does', 'c : [a : 1, a := (a + 1), a * 10]\nc!', '20'],
  ['~( … ) holds what ( … ) would run: it is [ … ]', '[~(1, 2) = [1, 2], ~(a : 1, a + 1)!, (a : 1, a + 1)]', '[true, 2, 2]'],
  ['every field follows a copy (owner, 06DEC2026): a field is worked out in the cell asked, with its changes', 'c : [quantity : 40, rate : 125, cost : (quantity * rate)]\nd : c .. [quantity := 50]\n[c cost, d cost]', '[5000, 6250]'],
  ['… so ~ on a field adds nothing, and says so', 'c : [quantity : 40, ~cost : (quantity * 2)]', 'stopped: line 1: ~cost : ~ on a field adds nothing now: every field of a cell is worked out when it is read, and follows a copy\'s changes. Write cost : (quantity * 2) (~ still holds a name in a run, [x | ~y : …], and an input, [~b | …])'],
  ['~ inputs are held: worked out once, when read', 'twice : [~x | x + x]\ntwice (print 5)', '5 | 10'],
  ['a held input never read is never worked out', 'skip : [~x | 0]\nskip (print 1)', '0'],
  ['~x passes a held input on, still held', 'skip : [~x | 0]\npass : [~x | skip ~x]\npass (print 1)', '0'],
  ['a held cell gives only the field picked', '(a : true [1, print "no"], b : false [print "no", 2], [a, b])', '[1, 2]'],
  ['there is no not and no isn\'t', 'not true', 'stopped: line 1: unknown name not'],
  // ---- methods
  ['a method runs inside the cell that got the message; its change goes back to the name', 'rfi : [status : "open", close : [status := "closed"]]\noriginal : rfi\nrfi close\n[original status, rfi status]', '["open", "closed"]'],
  ['… or to the path it came through', 'project : [rfis : [[status : "open", close : [status := "closed"]]]]\nproject rfis 1 close\nproject rfis 1 status', 'closed'],
  ['a method with changes and a final value: the change kept, the line gives the value', 'rfi : [status : "open", close-with : [n | status := "closed", n]]\n(d : (rfi close-with "done"), [d, rfi status])', '["done", "closed"]'],
  ['through no name the changed cell is the value', 'make : [x | [status : "open", close : [status := "closed"]]]\n(make 1) close status', 'closed'],
  ['… and a change with a final value kept by nothing is an error', 'make : [x | [s : 1, bump : [s := 2, "done"]]]\n(make 1) bump', 'stopped: line 2: this change is never kept: send the message through a name'],
  ['a method sees the receiver\'s fields as names, and its own input first', 'c : [a : 1, b : 2, sum : [b | a + b]]\nc sum 10', '11'],
  ['a field holding a cell is not a method', 'p : [location : [x : 120, y : 45]]\np location x', '120'],
  // ---- kinds
  ['a kind\'s word names the whole value: number', 'literal-number : literal-number .. [double : (number * 2)]\n4 double', '8'],
  ['units: mm : quantity [number, 0.001]', '[200 mm amount, (3.6 m * (2.4 m)) power, 2 m = (2 m)]', '[0.2, 2, true]'],
  ['words for plain values come from where they are used', 'k : [literal-number : literal-number .. [twice : (number * 2)], f : [x | x twice]]\nk f 5', '10'],
  ['… and nowhere else', 'k : [literal-number : literal-number .. [twice : (number * 2)], v : 4 twice]\n[k v, 5 twice]', 'stopped: line 2: 5 has no field twice'],
  ['number, text and cell words in the library', '["a b" words, 15 %, 17 mod 5, [1, 2, 3] last]', '[["a", "b"], 0.15, 2, 3]'],
  // ---- errors
  ['a missing field is an error, and an error stops the run', 'print 1\n[a : 1] b\nprint 2', '1 | stopped: line 2: [a : 1] has no field b'],
  ['Sprout raises one with fail', 'fail "no rate for this"', 'stopped: line 1: no rate for this'],
  ['match: (the result after the first key equal; any matches everything; only that result runs)', 'f : [x | x match [1, "one", any, print "many"]]\n(a : f 1, [a])', '["one"]'],
  ['match with no match and no any is an error', '5 match [1, "a"]', 'stopped: line 1: match: nothing matched 5, and there is no any'],
  ['match with an odd number of items is an error', '1 match [1]', 'stopped: line 1: match takes keys and results in pairs: this has 1 items'],
  ['true match for several conditions', 'g : [n | true match [n > 89, "A", n > 79, "B", any, "C"]]\n[g 95, g 85, g 10]', '["A", "B", "C"]'],
  ['and, or: (the right side is held)', '(a : (1 > 2 and (print "no")), b : (1 < 2 or (print "no")), [a, b, 1 < 2 and (2 < 3)])', '[false, true, true]'],
  // ---- joining
  // [x, y] is exactly [x] .. [y] (the owner, 06DEC2026)
  ['.. writes the right cell\'s steps after the left\'s: numbered steps go on, a change is a rebind', '[[1, 2] .. [3], [a : 1, 1] .. [a := 2, 9], "a" .. 5]', '[[1, 2, 3], [1, 9, a : 2], "a5"]'],
  ['… the right side\'s steps see the left\'s names', '[a : 1] .. [b : (a + 1)]', '[a : 1, b : 2]'],
  ['… so [x, y] and [x] .. [y] are the same cell, its last step too', '[[a : 1, b : (a + 1), 7] = ([a : 1] .. [b : (a + 1), 7]), ([a : 1, 2] .. [b : 3])!, ([1] .. [a : 2])!]', '[true, 3, 2]'],
  ['… and the changed copy is a copy: the left stays as it was', 'r : [status : "Open"]\nc : r .. [status := "Closed"]\n[r status, c status]', '["Open", "Closed"]'],
  ['a name the left has already is the error a name made twice is, with the line to write', 'rfi : [status : "Open"]\nrfi .. [status : "Closed"]', 'stopped: line 2: status is a field of rfi already: to change it, write status := "Closed"'],
  ['… and between two cells already made', 'a : [x : 1]\nb : [x : 2]\na .. b', 'stopped: line 3: x is in both: change it in the second with x := …, or leave one out'],
  ['… a typo in a change is caught, not added', 'r : [status : "Open"]\nr .. [stauts := "Closed"]', 'stopped: line 2: stauts isn\'t a name of this cell: := changes a name that exists here (: makes a new one); did you mean status?'],
  ['… and along a path, with the field meant', 'r : [status : "Open"]\nr stauts := "Closed"', 'stopped: line 2: [status : "Open"] has no field stauts to change: did you mean status?'],
  // ---- defined by the language
  ['functions are equal by content', '[[x | x] = [x | x], [x | x] = [y | y]]', '[true, false]'],
  ['brackets written more than 100 deep are a mistake the reader names, not a crash (stress test K8, K7)', '('.repeat(5000) + '1' + ')'.repeat(5000), 'stopped: line 1: this is written more than 100 brackets deep, a cell inside a cell: give the inner cells names of their own, as in inner : [a : 1] then outer : [b : inner]'],
  ['… and 100 deep is fine', 'x : ' + '[a : '.repeat(100) + '1' + ']'.repeat(100) + '\nx' + ' a'.repeat(100), '1'],
  ['the recursion depth limit', 'f : [n | 1 + (f n)]\nf 1', 'stopped: line 1: this goes more than 100 calls deep, a call inside a call (a cell that calls itself and never stops?): give it a case that stops, as in f : [n | if (n = 0) [0, f (n - 1)]]; to go through many items, use each or fold, which don\'t go deeper'],
  // ---- the library
  ['lists of things in cells: each, keep, fold, take, drop, times', 'xs : [1, 2, 3, 4]\n[xs each [x | x * 2], xs keep [x | x > 2], xs fold [0, [a b | a + b]], xs take 2, xs drop 3, 3 times [i | i * i]]', '[[2, 4, 6, 8], [3, 4], 10, [1, 2], [4], [1, 4, 9]]'],
  ['each works out its fields, so its effects happen (review, section 4, 3)', '[1, 2] each [x | print x]\n"done"', '1 | 2 | done'],
  ['sort 2,000 numbers without going deep; equal ones keep their order', 'xs : ((2000 times [i | i * 7 mod 1999]) sort [a b | a < b])\n[xs #count, xs take 3, xs last, [[k : 1, n : "a"], [k : 0, n : "b"], [k : 1, n : "c"]] sort [a b | a k < (b k)] each [r | r n]]', '[2000, [0, 1, 2], 1998, ["b", "a", "c"]]'],
  ['a quantity is finite: plain data, its words a gene (review, section 4, 5)', '2 m', '[#kind : "quantity", amount : 2, power : 1]'],
  ['adding different powers is an error', '2 m + (3 m * (2 m))', "stopped: line 1: +: can't add 6 (power 2) to 2 (power 1)"],
  // ---- the cost of waiting (ring 3; the owner, 12DEC2026): free while the work held has float, found through a component, a range from the runs
  ['the cost of waiting, rule 1: an open item costs nothing a day while the work it holds has float (free until the day before its late start, then what a day of delay costs); today\'s figure counts only the items past their float', 'n : network [[[id : "a", start : "2027-04-19", days : 5], [id : "b", start : "2027-04-19", days : 2]], weekdays, "2027-04-19"]\nw : cost-of-waiting [n, [[id : "rfi-1", holds : ["b"]], [id : "rfi-2", holds : ["a"]]], [1000, 1000, 1000], 20, draws 1]\n[w items each [i | [i id, i costing, i free, i p80]], w items each [i | wait-line [i, w]], wait-today w, w next]', '[[["rfi-1", false, "2027-04-21", 0], ["rfi-2", true, "2027-04-16", 1000]], ["free until 21APR2027, then $1,000 a day", "its float ran out 16APR2027: $1,000 a day now"], "$1,000 a day", "2027-04-21"]'],
  ['the cost of waiting, rule 2: an open item is found through a component it names (the activity that builds it) and through a requirement\'s component, and its line says what it holds and through what', 'acts : [[id : "a", name : "Stair", start : "2027-04-20", pct : 0, wbs : ""], [id : "b", name : "Ramp", start : "2027-04-21", pct : 0, wbs : ""], [id : "c", name : "Power", start : "2027-04-22", pct : 0, wbs : ""]]\nkinds : [rfis : [[id : "rfi-1", status : "Open", due : "2027-04-22", links : "component-stair"], [id : "rfi-2", status : "Open", due : "2027-04-23", links : "requirement-301"], [id : "rfi-3", status : "Open", due : "2027-04-23", links : "c"], [id : "rfi-4", status : "Open", due : "2027-04-23", links : "component-line"]], requirements : [[id : "requirement-301", status : "Met", links : "component-ramp"]], components : [[id : "component-stair", activity : "a"], [id : "component-ramp", activity : "b"], [id : "component-line"]]]\nopen-items [kinds, acts] each [i | "{i id} {holds-said [i, acts]}"]', '["rfi-1 holds Stair through component-stair", "rfi-2 holds Ramp through requirement-301, component-ramp", "rfi-3 holds Power"]'],
  ['the cost of waiting, rule 2 when an id or a WBS can\'t name a field (2b, 1.2) or an id is given twice: open-items makes no lookup and gives each record every activity, so it finds the same items (decision 139)', '[open-items [[rfis : [[id : "rfi-1", status : "Open", links : "2b"]]], [[id : "2b", start : "2027-04-20", pct : 0, wbs : ""]]], open-items [[rfis : [[id : "rfi-2", status : "Open", wbs : "1.2"]]], [[id : "a", start : "2027-04-20", pct : 0, wbs : "1.2"]]], open-items [[rfis : [[id : "rfi-3", status : "Open", links : "a"]]], [[id : "a", start : "2027-04-20", pct : 0, wbs : ""], [id : "a", start : "2027-04-21", pct : 0, wbs : ""]]]] each [items | items each [i | [i id, i holds]]]', '[[["rfi-1", ["2b"]]], [["rfi-2", ["a"]]], [["rfi-3", ["a", "a"]]]]'],
  ['the cost of waiting, rule 3: the range comes from the runs: where the float runs out in some runs and not in others, today\'s figure is a range; where every run agrees, one figure, never X to X; and each run draws what a day costs', 'one : [high day | n : network [[[id : "a", start : "2027-04-19", days : 10, low : 10, high : high], [id : "b", start : "2027-04-19", days : 10, low : 10, high : 10]], weekdays, "2027-04-19"], w : cost-of-waiting [n, [[id : "rfi-1", holds : ["b"]]], day, 200, draws 1], [wait-today w, wait-line [w items 1, w]]]\n[one [12, [400, 400, 400]], one [10, [400, 400, 400]], one [10, [14000, 18000, 23000]]]', '[["$0 to $400 a day", "its float ran out 16APR2027: $0 to $400 a day now"], ["$400 a day", "its float ran out 16APR2027: $400 a day now"], ["$18,200 to $19,900 a day", "its float ran out 16APR2027: $18,200 to $19,900 a day now"]]'],
  // ---- errors in plain words, at the writer's line (REPORT.md, finding 7 and the table in 20), the same from both engines
  ['take forgives at the edge (rule 6): more than there are gives them all', 'xs : [1, 2]\nn : 5\n[xs take n, xs take 1, [] take 3]', '[[1, 2], [1], []]'],
  ['a library word that fails names the writer\'s line', 'xs : [1, 2]\nn : 5\nn match [1]', 'stopped: line 3: match takes keys and results in pairs: this has 1 items'],
  ['… from inside a cell that takes a message too, and a core error there carries the word\'s example', 'f : [xs |\n  xs fold [[a b | a + b], 0]]\nf [1, 2]', 'stopped: line 2: fold: 0 takes no message (as in [1, 2, 3, 4] fold [0, [a b | a + b]])'],
  ['… and a kind word worked out when asked', '[] last', 'stopped: line 1: last: [] has no field 0 (as in [1, 2, 3] last)'],
  ['… but a mistake in the writer\'s own cell, sent by a library word, stays at its line', '[1, 2] each [x |\n  x foo]', 'stopped: line 2: 1 has no field foo'],
  ['a near miss of a field: did you mean', 'rfi : [status : "open", due : 5]\nrfi stauts', 'stopped: line 2: [status : "open", due : 5] has no field stauts: did you mean status?'],
  ['a near miss of a name in reach', 'total : 5\nf : [x | x + totl]\nf 1', 'stopped: line 2: unknown name totl: did you mean total?'],
  ['… and of a name to change', 'total : 5\ntotl := 6', 'stopped: line 2: totl isn\'t a name of this cell: := changes a name that exists here (: makes a new one); did you mean total?'],
  ['a number written as a text', 'qty : "40"\nqty + 5', 'stopped: line 2: "40" has no field +: "40" is a text; write 40, without quotes'],
  ['a sum written without spaces is one name', 'n : 3\nn-1', 'stopped: line 2: unknown name n-1: a name can hold -, so write n - 1, with spaces'],
  ['a method sent from inside a cell that takes a message can\'t change a name made outside it', 'rfi : [status : "open", close : [status := "closed"]]\nclose-it : [note | rfi close]\nclose-it "done"', 'stopped: line 2: close changes rfi, which is made outside this cell: a cell that takes a message never changes a name made outside it, so change rfi where it is made'],
  ['after = the next word is a field of the answer: the same error from both engines', '1 = 2 count', 'stopped: line 1: false has no field count'],
  ['… and after >= (a sum needs round brackets)', 'x : 1\nx >= 0.1 / 2', 'stopped: line 2: true has no field /'],
  // dividing by zero is an error, never a silent Infinity or NaN (the owner, 07DEC2026; stress test K15's division part)
  ['dividing by zero is an error that says what, where, the values and a fix', 'cost : 120\ndays : 0\ncost / days', 'stopped: line 3: 120 / 0: dividing by zero has no answer. Check the divisor first: if (days = 0) [none, cost / days]'],
  ['… zero by zero too', '[0 / 0]', 'stopped: line 1: 0 / 0: dividing by zero has no answer. Check the divisor first: if (days = 0) [none, cost / days]'],
  ['… minus zero is zero', 'x : (0 - 0)\n1 / (x * -1)', 'stopped: line 2: 1 / 0: dividing by zero has no answer. Check the divisor first: if (days = 0) [none, cost / days]'],
  ['… inside a cell that takes a message, at the line of its step', 'rate : [cost days |\n  cost / days]\nrate [120, 0]', 'stopped: line 2: 120 / 0: dividing by zero has no answer. Check the divisor first: if (days = 0) [none, cost / days]'],
  ['… inside a library word\'s step, at the writer\'s line', '[1, 2] fold [0, [a b |\n  a + (b / 0)]]', 'stopped: line 2: 1 / 0: dividing by zero has no answer. Check the divisor first: if (days = 0) [none, cost / days]'],
  ['… and checked first, it gives the answer asked for', 'rate : [cost days | if (days = 0) [none, cost / days]]\n[rate [120, 4], rate [120, 0] = none]', '[30, true]'],
  ['mod 0 is an error too, with its own message at the writer\'s line', 'n : 0\n17 mod n', 'stopped: line 2: 17 mod 0: dividing by zero has no answer. Check the divisor first: if (n = 0) [none, x mod n]'],
  ['… from inside a cell', 'f : [n | 3 times [i | n mod (i - 1)]]\nf 5', 'stopped: line 1: 5 mod 0: dividing by zero has no answer. Check the divisor first: if (n = 0) [none, x mod n]'],
  ['a percent never divides by zero; PERT\'s table of no width is empty', '[0 %, pert-table [2, 2, 2]]', '[0, []]'],
  // …and no step gives Infinity or NaN by any path (the owner, 07DEC2026): too big, a square root or logarithm with no answer
  ['a product too big to hold is an error that says the size and a fix', 'n : 1' + '0'.repeat(200) + '\nf : [x | x * x]\nf n', 'stopped: line 2: 1e+200 * 1e+200: the answer, about 10^400, is too big to hold (the largest is about 10^308). Count in a bigger unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first'],
  ['… a sum and a difference too', 'n : 1' + '0'.repeat(307) + '\n[n * 9 + (n * 9), 0 - (n * 9) - (n * 9)]', 'stopped: line 2: 9e+307 + 9e+307: the answer, about 10^308, is too big to hold (the largest is about 10^308). Count in a bigger unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first'],
  ['… a quotient too', 'n : 1' + '0'.repeat(300) + '\nn / 0.000000001', 'stopped: line 2: 1e+300 / 1e-9: the answer, about 10^309, is too big to hold (the largest is about 10^308). Count in a bigger unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first'],
  ['… and a number written too big to hold, when it is read', 'x : 1\ny : 1' + '0'.repeat(320), 'stopped: line 2: this number, 321 digits long, is too big to hold (the largest is about 10^308). Count in a bigger unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first'],
  ['a square root of a negative number is an error, at the writer\'s line', 'xs : [4, -9]\nxs each [x |\n  x sqrt]', 'stopped: line 3: -9 sqrt: a negative number has no square root here. Check it first: if (x < 0) [none, x sqrt]'],
  ['a logarithm of 0 or less is an error with its own message', '[2 ln > 0, 0 ln]', 'stopped: line 1: 0 ln: only a number above 0 has a logarithm. Check it first: if (x <= 0) [none, x ln]'],
  ['exp past 709.78 is too big to hold, said at once', '[709 exp > 0, 800 exp]', 'stopped: line 1: 800 exp: the answer, about 10^347, is too big to hold (the largest is about 10^308). Count in a bigger unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first'],
  ['raised-to: too big, zero to a power below 0, a negative number to a part power', '[-2 raised-to 3, 2 raised-to 10 + 0.5 floor, 2 raised-to 2000]', 'stopped: line 1: 2 raised-to 2000: the answer, about 10^602, is too big to hold (the largest is about 10^308). Count in a bigger unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first'],
  ['… zero to a power below 0', '0 raised-to -1', 'stopped: line 1: 0 raised-to -1: zero to a power below 0 is dividing by zero, which has no answer. Check it first: if (x = 0) [none, x raised-to y]'],
  ['… a negative number to a part power', '-8 raised-to 0.5', 'stopped: line 1: -8 raised-to 0.5: a negative number to a power that isn\'t whole has no answer here. Check it first: if (x < 0) [none, x raised-to y]'],
  ['a text read as a number with more than 308 digits is an error', '"' + '9'.repeat(320) + '" number', 'stopped: line 1: number: a text of 320 digits is too big to hold as a number (the largest is about 10^308). Check its length first: if (t count > 300) [none, t number]'],
  ['… while a name that is there is still sent', 'f : [~x | x]\nn : 3\n[f n, true n]', 'stopped: line 3: true and false pick a field of the cell sent to them: send [this, that]'],
  ['if with one branch, false', 'if (0 > 1) ["big"]', 'stopped: line 1: false picks field 2, and this cell has 1: give it [when true, when false]'],
  // ---- reading text
  ['an indent that lines up with nothing', 'x : 1\n    y : 2\n  z : 3', 'stopped: line 3: this indent lines up with no line above'],
  ['a bracket never closed', 'x : [1, 2\ny : 3', 'stopped: line 1: a [ is never closed'],
  ['interpolation; \\{ writes a brace; square brackets in text are plain', 'p : [x : 7]\n"score {p x}, set \\{1\\} [a]"', 'score 7, set {1} [a]'],
  // ---- uncertain numbers (the owner's rulings, 12DEC2026; decision 107): a library, ring 2's gene uncertain and ring 3's shapes
  ['an uncertain number: the same name twice is the same samples, so x - x is exactly 0', 'x : tri [8, 10, 16]\n[(x - x) samples = (0 certain samples), (x - x) p80, (x + x - (x * 2)) mean, (x / x) p50]', '[true, 0, 0, 1]'],
  ['… the same seed gives the same answers (here, on both engines and under every set of strategies); another seed, others', 'pour : (tri [8, 10, 16] named "pour")\ncure : (7 ± 1 named "cure")\nfinish : (pour + cure + 2)\nagain : ((tri [8, 10, 16] named "pour") + (7 ± 1 named "cure") + 2)\nother : ((pour seeded 7) + (cure seeded 7) + 2)\n[finish p50 * 1000 floor, finish p80 * 1000 floor, finish odds-under 21, finish shown, (finish - again) mean, other p80 * 1000 floor]', '[20232, 21933, 0.654, "20.2 to 21.9 (P50 to P80)", 0, 21949]'],
  ['… the four curves mix, sample by sample', 'tri [8, 10, 16] + (normal [0, 1]) / (pert [1, 2, 3]) p80 * 1000 floor', '7362'],
  ['… a plain number mixes in on the right; max and min of two', 'x : sampled [3, 4]\n[(x + 2) samples, (x * 2 - 1 / 2) samples, (x max 3.5 min (sampled [9, 3.6])) samples, (10 certain - (sampled (sample-count times [i | 4]))) mean]', '[[5, 6], [2.5, 3.5], [3.5, 3.6], 6]'],
  ['… and on the left (the owner, 12DEC2026; the core makes the plain number one of the same samples first)', 'x : sampled [1, 2]\n[(2 + x) samples, (10 - x) samples, (6 / x) samples, (2 * x) samples]', '[[3, 4], [9, 8], [6, 3], [2, 4]]'],
  ['… two with different numbers of samples don\'t line up', 'sampled [1, 2] * (sampled [1, 2, 3])', 'stopped: line 1: *: the number on the left has 2 samples and the one on the right 3: uncertain numbers mix sample by sample, so both need the same number of them (drawn ones have 500)'],
  ['… no Infinity or NaN: a sample of 0 to divide by, and a product too big, are the errors they always are', 'x : sampled [1, 2]\nx / (sampled [1, 0])', 'stopped: line 2: 2 / 0: dividing by zero has no answer. Check the divisor first: if (days = 0) [none, cost / days] (as in (sampled [4, 6] / 2) samples)'],
  ['… too big', 'big : 1' + '0'.repeat(200) + '\nsampled [1, big] * big', 'stopped: line 2: 1e+200 * 1e+200: the answer, about 10^400, is too big to hold (the largest is about 10^308). Count in a bigger unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first'],
  ['comparing an uncertain number is an error that points to its odds (the gene answers < > <= >= itself)', 'finish : (20 ± 2)\nfinish < 21', 'stopped: line 2: <: the number on the left is uncertain, so < 21 has no yes or no. Ask its odds: x odds-under 21, or compare a percentile: x p80 < 21'],
  ['… > points to odds-over', 'finish : (20 ± 2)\nif (finish >= 21) ["late", "fine"]', 'stopped: line 2: >=: the number on the left is uncertain, so >= 21 has no yes or no. Ask its odds: x odds-over 21, or compare a percentile: x p80 >= 21'],
  ['… and its odds and percentiles are plain numbers, which compare', 'finish : sampled [19, 20, 21, 22]\n[finish odds-under 21 > 0.5, finish p80 < 21, finish p-at 25]', '[true, false, 20]'],
  ['comparing with a plain number on the left is the ruled error too, pointing the other way', 'x : sampled [1, 2]\n2 < x', 'stopped: line 2: 2 < x: x is an uncertain number, a range rather than one figure, so < has no yes or no. Ask its odds: x odds-over 2, or compare a percentile: 2 < (x p80)'],
  ['… = against a number is the ruled error; against none it is asked as before (x else 0 works)', 'x : sampled [1, 2]\nprint [x = none, x else 0 p50, x != none]\nx = 2', '[false, 2, true] | stopped: line 3: = on an uncertain number: it is a range rather than one figure, so it has no yes or no. Ask its odds (x odds-under 21 > 0.8) or compare a percentile (x p80 < 21)'],
  ['… and so is match', 'x : sampled [1, 2]\nx match [1, "one", any, "other"]', 'stopped: line 2: match: = on an uncertain number: it is a range rather than one figure, so it has no yes or no. Ask its odds (x odds-under 21 > 0.8) or compare a percentile (x p80 < 21)'],
  ['… and if', 'x : sampled [1, 2]\nif (x) ["yes", "no"]', 'stopped: line 2: if on an uncertain number: it is a range rather than one figure, so it has no yes or no. Ask its odds (x odds-under 21 > 0.8) or compare a percentile (x p80 < 21)'],
  ['shown in a text, an uncertain number gives its range, never one figure', 'x : sampled [20.04, 21, 22.38, 19, 25]\n"finish: {x}, {x p50}"', 'finish: 21 to 25 (P50 to P80), 21'],
  ['the shapes draw from the page\'s seed, which the host gives (page-seed; 2026 when it gives none)', '[page-seed, (tri [8, 10, 16]) seed, (tri [8, 10, 16] seeded page-seed - (tri [8, 10, 16])) mean]', '[2026, 2026, 0]'],
  ['the ruled spellings: a page\'s own p50, mean, shown and named still mean its values after a word waiting for its message (problem 17)', 'p50 : 3\nmean : [a | a * 2]\nshown : [b : 1]\nnamed : [r | r 1]\nx : sampled [1, 2, 3, 4]\n[x p50, x mean, [a : 0] .. shown, [[7]] each named, 2 >= p50, [4, 5] each mean]', '[3, 2.5, [a : 0, b : 1], [7], false, [8, 10]]'],
  ['… and asking is safe on any cell: a cell with inputs sent - or < says what it said before, on both engines', 'f : [x | x]\nf - 1', 'stopped: line 2: [x | x] takes a message, so it has no fields for -: send it its message first, and ask what it gives'],
  ['a cell that isn\'t an uncertain number has no - and no <, as before; a quantity\'s * and + are as they were', '[(2 m * (3 m)) power, (2 m + (3 m)) amount]\n[1, 2] - 1', 'stopped: line 2: -: [1, 2] has no field -'],
  ['a shape\'s three guesses come in order; only a number from a shape has draws to name', '[tri [8, 10, 16] numbers, 12 ± 3 + 1 mean > 12]\ntri [8, 20, 16]', 'stopped: line 2: tri [8, 20, 16]: the three are low, likely and high, in that order, each no less than the one before'],
  ['… named after arithmetic', 'a : (12 ± 3 + 1)\na named "x"', 'stopped: line 2: named: only a number made from a shape (tri, pert, ±, normal) has draws of its own to name: name it where it is made, before any arithmetic'],
  // ---- the design of 15DEC2026 (docs/SPROUT-DESIGN.md), batch 1: -- comments; : and := take one message (the error shows the brackets)
  ['one message: a chain in round brackets that makes a cell with inputs gives it, so a word made by a word can be named', 'twice : [n | [x | x * n]]\ndouble : (twice 2)\ndouble 21', '42'],
  ['-- starts a comment, to the end of its line; a line that is only a comment is blank', 'a : 1 -- one\n-- a whole line\nb : [x : 2,\n  -- a note inside, indented\n  y : (a + x)] -- two\n[a, b y, 0 - 1, 3] -- 2', '[1, 3, -1, 3]'],
  [': takes one message: a thing and one message after it, else the error shows the brackets to write', 'total : 2 * 3 + 1', 'stopped: line 1: total : 2 * 3 + 1: : takes one message, so this would name total as the first thing and send the rest on from there. Put the message in round brackets: total : (2 * 3 + 1)'],
  ['… := too, and a default', 'x : 1\nx := x + 1 + 1', 'stopped: line 2: x := x + 1 + 1: := takes one message, so this would rebind x as the first thing and send the rest on from there. Put the message in round brackets: x := (x + 1 + 1)'],
  ['… each side of a .. counts on its own: a join of pieces needs no brackets (count on named fields is 0, problem 4)', 'x : [a : 1] .. [b : 2] .. [c : 3]\ny : x .. [d : 4] count\n[x, y]', '[[a : 1, b : 2, c : 3], 0]'],
  ['… a long piece after .. is the error', 'x : [a : 1] .. [b : 2]\ny : x .. [d : 4] count first\ny', 'stopped: line 2: y : x .. [d : 4] count first: : takes one message, so this would name y as the first thing and send the rest on from there. Put the message in round brackets: y : x .. ([d : 4] count first)'],
  ['… a thing and one message, a run, a held cell, a text: each is one', 'a : (2 * 3)\nb : (2 * 3 + 1)\nc : [1, 2] count\nd : "{a} and {b}"\nf : [a b : 1 | a + b]\n[a, b, c, d, f [1]]', '[6, 7, 2, "6 and 7", 2]'],
  // ---- the first batch of language fixes (the owner, 13DEC2026: "Fix Sprout."; docs/SPROUT-PROBLEMS.md, tag sprout-2.0-beta.0)
  ['a copy works out again a field that reads the fields above it through a [ ] it sends (problem 18; the engines disagreed)', 'dbl : [a | a 1 * 2]\nc : [x : 1, z : 2, y : dbl [x], w : [a b | a + b] [x, z]]\n[(c .. [x := 5]) y, (c .. [x := 6]) w, c y, c w]', '[10, 8, 2, 3]'],
  ['a name after a word waiting for its message is that name\'s value, though cells answer a word of that name (problem 11)', 'count : 2\nlast : 1\nxs : [5, 6, 7]\nf : [a | a + 1]\n[xs take count, 1 + count, f last, xs each [x | x] take last]', '[[5, 6], 3, 2, [5]]'],
  ['a step of a run left as a word still waiting for its message is an error, not a step that does nothing (problem 3)', 'f : [n |\n  n +\n  n * 2]\nf 3', 'stopped: line 2: n +: + is still waiting for its message here, so this step does nothing. Send it what it takes (as in n + [ … ]), or if it takes nothing, the host gives it as a word that runs at once'],
  ['… as a run\'s last value, or kept in a cell, it is a value, to be sent later', 'add : [n | n +]\n[(add 2) 3, [1, 2] each]', '[5, [f | spread [1, cell #count, [i | v : f (cell i), [v]]]]]'],
  ['an effect sent by a kind\'s or a gene\'s word of the page, in a held step, is the load error (problem 5: it never ran, silently)', 'pinging : [ping : [m | print m]]\nliteral-number : literal-number .. pinging\nc : [a : (5 ping 1)]\n7', 'stopped: line 3: ping waits until this cell is read, so it might never happen: a step written in [ ] is worked out only when something reads it. Move it into the run, as a step of update (as in r : … ping …, then use r), or into round brackets where the run reaches it: (5 ping 1)'],
  ['a gene\'s word reading a field the cell lacks: the same words on both engines, wherever the name stands (problem 21)', 'g : [area : [k | w * h * k]]\nliteral-cell : literal-cell .. g\n[w : 2] area 1', 'stopped: line 1: area needs a h field; this cell has w'],
  ['… and the library\'s own', '[samples : [1, 2]] + 2', 'stopped: line 1: + needs a power field; this cell has samples'],
  ['a cell with | asked for its fields (get, has, pairs, each, #count) is a Sprout error that says so, not JavaScript\'s (problem 20)', 'f : [x | x]\nprint [f = f, f != [y | y]]\nf get "a"', '[true, true] | stopped: line 3: [x | x] takes a message, so it has no fields for get: send it its message first, and ask what it gives'],
  ['… each and #count on one', 'f : [x | x]\nprint (f #count)\nf each [y | y]', 'stopped: line 2: [x | x] takes a message, so it has no fields for #count: send it its message first, and ask what it gives'],
  ['a kind\'s or a gene\'s word may name true and other names outside, on both engines (problem 19)', 'g : [yes : true, two : (1 + 1)]\nliteral-cell : literal-cell .. g\nliteral-number : literal-number .. [sure : true]\n[[a : 1] yes, [a : 1] two, 5 sure, 5 is-certain]', '[true, 2, true, true]'],
  ['two inputs with defaults need a comma between them, and the error says so (problem 22)', 'f : [a b : 1 c : 2 | a + b + c]\nf [1]', 'stopped: line 1: c : follows a value with no comma between: what : gives (a default too) runs to the next comma, so put one before c, as in [a b : 1, c : 2 | …]'],
  ['a name written with - in front is one unknown name, and the error says to write 0 - it (problem 16)', 'half : 3\n[-1, -half]', 'stopped: line 2: unknown name -half: - is a word, not part of a name, so write 0 - half for the number the other way'],
  ['a field named wait (or print) read after a value is a field, not the effect word (problem 13)', 'p : [wait : 3, print : 4]\nc : [a : p wait, b : p print]\n[c a, c b]', '[3, 4]'],
  ['ask is the view word until the host gives the effect, so a cell may hold an ask button (problem 8)', 'ask : [t | [tag : "ask", text : t]]\nc : [b : ask "Photo"]\nc b text', 'Photo'],
  ['as-id keeps letters and digits, so a title makes an id (problem 12)', '["Priya Raman" as-id, "Director, capital projects" as-id, "Benoît O\'Brien" as-id, "?!" as-id]', '["priya-raman", "director-capital-projects", "benoît-o-brien", "someone"]'],
  ['when (test) [value]: the value, or none, with nothing to write for the other case (problem 9)', '[when (2 < 3) [10] else 0, when (2 > 3) [10] else 0, when (2 > 3) [1 / 0] else 5]', '[10, 0, 5]'],
  ['try [ … ]: [ok : its value] or [error : what stopped it], with effects refused inside (problem 10)', 'x : 0\na : try [10 / 2]\nb : try [10 / x]\nc : try [print "hi", 1]\nd : try [a : 2, a * 3]\n[a, b, c, d]', '[[ok : 5], [error : "line 3: 10 / 0: dividing by zero has no answer. Check the divisor first: if (days = 0) [none, cost / days]"], [error : "print inside try: try refuses effects, so nothing it tries can change anything. Try the work alone, then send print after, with what try gave"], [ok : 6]]'],
  ['a comparison whose right side is a word still waiting says to put it in round brackets (problem 1)', 'f : [x | x * 2]\na : 3\na < f [2]', 'stopped: line 3: < takes a number, not [x | x * 2]: that is a word still waiting for its message, because a line is read strictly left to right (a < f [x] sends < the word f). Put the right side in round brackets: a < (f [x])'],
  ['x := x changes nothing: in s .. [c := c] the right-hand c is s\'s own (problem 2)', 's : [c : 1]\nc : 5\ns .. [c := c]', 'stopped: line 3: c := c changes c to itself, so it does nothing: inside a cell (as in s .. [c := c]) the right-hand c is the cell\'s own field, not the c outside. Give the outside one another name first: new-c : c, then s .. [c := new-c]'],
  ['a ] that would close a ( says which ( is left open, and where (Bloom\'s friction 12)', 'e : 1\nx : e * (0.5 + (e * 0.2)]', 'stopped: line 2: this ] would close the ( on line 2, which is never closed: close it with ) first'],
  ['… a name that is no name in reach is still a word of the word\'s kind', 'f : [a | a]\n[f = f, f = [a | a], f != f]', '[true, true, false]'],
];

// Sprout beside Python and JavaScript (2/sprout-beside.html): each Sprout example gives what the page shows under it, on
// both engines; the script beside them runs the Python and JavaScript too and checks the page shows each as it is
const BESIDE = '../lab/beside/', besidePage = read('../sprout-beside.html'), unesc = h => h.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
for (const f of readdirSync(new URL(BESIDE, import.meta.url)).filter(f => f.endsWith('.sp'))) {
  const [, out = '', err] = new RegExp(`<pre class="out" data-of="${f}">([^]*?)(?:\\n?<span class="stopped">([^]*?)</span>)?</pre>`).exec(besidePage) ?? [];
  tests.push([`the page beside Python and JavaScript shows what ${f} gives`, read(BESIDE + f), [...(out ? unesc(out).split('\n') : []), ...(err ? ['stopped: ' + unesc(err)] : [])].join(' | ')]) }

let failed = 0, ran = 0;
const extra = [];
extra.push(['the page beside Python and JavaScript shows each program as it is, what it prints and the counts measured', () => spawnSync('node', [new URL(BESIDE + 'check.js', import.meta.url).pathname], { encoding: 'utf8' }).stdout.trim(), 'all match']);
// one colouring of Sprout (2/host/colour.js), by what the compiler knows: a sample line's spans carry what each name is
const K = await import('../host/colour.js'), libWords = await K.libraryWords(f => read('../' + f));
extra.push(['the colouring marks what each name is: made, a message\'s, what := changes (one path), the page\'s word, a path, a name nothing makes, the library\'s word; and the bracket that matches', () => {
  K.know({ words: [...libWords, { w: 'close-rfi', of: '' }], names: ['update', 'state', 'event', 'rfis', 'i', 'status'] });
  const line = 'update : [state event | state rfis i status := "Closed", close-rfi [state, event id], totl count]';
  return [...K.colour(line).matchAll(/<(?:i|span) class="([^"]+)">([^<]*)/g)].filter(m => m[1] !== 'punct').map(m => `${m[1]} ${m[2]}`.trim()).join(', ') + ' | ' + K.matching(line, 9) },
  'bind update, input state, input event, path change, change state, change rfis, change i, change status, text &quot;Closed&quot;, own close-rfi, path event id, unknown totl, lib count | 9,96']);
// the rings (docs/SPROUT-LIBRARY.md): loading fails when a ring's file names a word made only in a higher ring
const misread = (f, more) => g => read(g) + (g === f ? more : '');
const loading = r => { try { library(S, r); return 'loaded' } catch (e) { return e.message } };
extra.push(['the ring check: a ring may not name a word of a higher ring', () => [loading(misread('lib.sp', '\ntwo : quantity [2, 1]')), loading(misread('lib.sp', '\npairs-of : [xs | xs group [x | x]]')), loading(misread('ext.sp', '\nmid : ([1, 2] keep [x | x > 1])'))].join(' | '),
  'lib.sp names quantity, a word of ext.sp (ring 2): a ring uses only what is below and beside it | lib.sp names group, a word of ext.sp (ring 2): a ring uses only what is below and beside it | loaded']);
// rule 7: every library word's # note (#word, beside it or at the top of its file; count's is #count-word, since #count
// is the core's) ends with "Example: step gives value", the value as Sprout shows it. Every example runs, on both engines.
const noteOf = (d, w) => d.items.find(x => x.name === '#' + (w === 'count' ? 'count-word' : w))?.chain[0]?.s;
const examples = new Map(), noNote = [];
for (const f of ['lib.sp', 'ext.sp', 'batteries.sp']) { const d = S.load(read(f)), own = x => x.name !== undefined && x.name[0] !== '#';
  for (const it of d.items.filter(own)) { const kind = it.name.startsWith('literal-') && it.chain.at(-1)?.c;
    const genes = it.name.startsWith('literal-') && !kind && it.chain.filter(t => t.w !== undefined && t.w !== '..' && t.w !== it.name).map(t => d.items.find(x => x.name === t.w)?.chain[0]?.c).filter(Boolean);   // literal-cell : literal-cell .. dated .. …: each gene's words
    for (const [c, w] of kind ? kind.items.filter(own).map(x => [kind, x.name]) : genes.length ? genes.flatMap(g => g.items.filter(own).map(x => [g, x.name])) : [[d, it.name]]) {
      const note = noteOf(c, w) ?? noteOf(d, w), m = note?.match(/ Example: (.*) gives (.*)$/);
      if (m) examples.set(note, [`the example in ${f}'s note on ${w}`, m[1], m[2]]); else noNote.push(`${f} ${w}`) } } }
extra.push(['2/sprout/llms.txt, the library for language models, is made from the rings as they are now (node tools/sprout/llms.mjs)', () => spawnSync(process.execPath, [new URL('../../tools/sprout/llms.mjs', import.meta.url).pathname, '--check'], { encoding: 'utf8' }).stdout.trim(), '2/sprout/llms.txt is up to date']);
extra.push(['every library word has a # note ending with an example', () => noNote.join(', ') || 'all have one', 'all have one']);
tests.push(...examples.values());
// a run can stop before any step and go on later: the pause fuzzer stops before every one, on random programs and the
// pages, and the results are the same (registered here; phase 2 adds the loop's)
// format: every page, the editor and the library, written out canonically, read back as the same cells
const shape = d => JSON.stringify(d, (k, v) => ['line', 'u', 'col', 'at', 'end', 'text', 'method'].includes(k) ? undefined : v);
const APPS = readdirSync(new URL('../apps/', import.meta.url)).filter(f => f.endsWith('.sp')).map(f => '../apps/' + f);   // every 2.0 app (docs/ROUNDS.md, how an app is made)
for (const f of ['lib.sp', 'ext.sp', 'batteries.sp', '../host/view.sp', '../editor/editor.sp', '../ide/ide.sp', '../editor/pages/counter.sp', '../editor/pages/punch-list.sp', ...APPS]) {
  const src = readFileSync(new URL(f, import.meta.url), 'utf8');
  extra.push([`format reads back the same: ${f}`, () => { const o = format(src); return [shape(S.load(o)) === shape(S.load(src)), format(o) === o].join() }, 'true,true']);
}
// blocks (blocks.js): every cell of every page in 2/apps/ and 2/editor/, as the editor cuts them, to blocks and back is the
// same text, character for character; and each block has a row for each step the reader made
const cellsOf = src => { const lines = src.split('\n'), its = S.load(src).items; return its.map((it, k) => { let end = (its[k + 1]?.line ?? lines.length + 1) - 1; while (end > it.line && !lines[end - 1].trim()) end--; return lines.slice(it.line - 1, end).join('\n') }) };
const stepsIn = d => d.items.length + d.items.reduce((n, it) => n + it.chain.reduce((m, t) => m + (t.c ? stepsIn(t.c) : t.bang?.c ? stepsIn(t.bang.c) : 0), 0), 0);
const rowsIn = rs => rs.reduce((n, r) => n + (r.k === 'pair' ? 2 : 1) + [...r.chips, ...(r.val || [])].reduce((m, c) => m + (c.rows ? rowsIn(c.rows) : c.t === 'bang' && c.$[0].rows ? rowsIn(c.$[0].rows) : 0), 0), 0);
extra.push(['blocks: every cell of every page, to blocks and back, is the same text, a row for each step', () => { const bad = []; let n = 0;
  for (const f of ['../editor/editor.sp', '../ide/ide.sp', '../editor/pages/counter.sp', '../editor/pages/punch-list.sp', ...APPS]) for (const t of cellsOf(read(f))) { n++; const b = B.blocks(t);
    if (B.text(b) !== t || rowsIn(b.rows) !== stepsIn(S.load(t))) bad.push(`${f}: ${t.slice(0, 40)}`) }
  return bad.length ? bad.join(' | ') : `${n > 500} the same` }, 'true the same']);
{ const u = 'update :\n  state event |\n  event match\n    "add", (state count := (state count + 1), state)\n    "take", (state count := (state count - 1), state)\n    any, state';
  const m = B.blocks(u).rows[0].chips[0].rows[0].chips[2], rows = m.rows.map(r => [r.at, r.end]), at = u.indexOf('"add"');
  extra.push(['blocks: match pairs as key → result rows; a rebind row shows its target; a path is one group', () => [m.rows.length, m.rows[0].k, m.rows[0].val[0].rows[0].k, m.rows[0].val[0].rows[0].target[0].$.map(l => l.s).join(' ')].join(), '3,pair,rebind,state count']);
  extra.push(['blocks: a slot filled, rows moved, copied and deleted, written as text; the rest of the cell keeps its layout', () => [
    B.edit(u, { act: 'fill', from: at, to: at + 5, put: '"plus"' }).text.split('\n')[3], B.edit(u, { act: 'move', rows, row: 0, to: 1 }).text.split('\n').slice(3).join(' / '),
    B.edit(u, { act: 'copy', rows, row: 2 }).text.split('\n').length, B.edit(u, { act: 'delete', rows, row: 1 }).text.split('\n').slice(3).join(' / '),
    ['delete', 'move', 'copy'].map(act => B.edit('x : [a, b, c]', { act, rows: [[5, 6], [8, 9], [11, 12]], row: 2, to: 0 }).text).join(' / ')].join(' | '),
    '    "plus", (state count := (state count + 1), state) |     "take", (state count := (state count - 1), state) /     "add", (state count := (state count + 1), state) /     any, state | 7 |     "add", (state count := (state count + 1), state) /     any, state | x : [a, b] / x : [c, a, b] / x : [a, b, c, c]']);
  // each mistake a blocks edit can meet says what, where, why and a fix, and nothing is changed
  extra.push(['blocks: an edit that would not read, or has nothing to put, or no such row, says why and how to fix it', () => [B.edit(u, { act: 'fill', from: at, to: at + 5, put: '[oops' }).error,
    B.edit(u, { act: 'fill', from: at, to: at + 5, put: ' ' }).error, B.edit(u, { act: 'delete', rows: [[0, 3]], row: 0 }).error, B.edit(u, { act: 'copy', rows, row: 7 }).error].join(' | '),
    '[oops can\'t go in place of "add": a [ is never closed, so nothing was changed. Put a name, a number (5) or a text in quotes ("Open"); a bracket must close in the same slot | nothing to put there: pick a word from the list, or type a value (5, "Open", or a name) | a block keeps at least one row: put something in its place instead, or delete the whole cell from its card | there is no row 8 in that block: it has 3']); }

// the slot rules: a held slot takes a cell, if keeps [when true, when false], match keeps its pairs; each refusal says
// what, where and its fix, and nothing is changed; an empty held slot says what it needs
{ const v = 'x : (if (a) [1, 2])\ny : (a match [1, 2, 3, 4])\nz : (a keep [])';
  extra.push(['blocks: a slot only takes what fits, and an empty one says what it needs', () => [B.rules(v).length, B.edit(v, { act: 'fill', from: 12, to: 18, put: '5' }).error,
    B.edit(v, { act: 'delete', rows: [[13, 14], [16, 17]], row: 0 }).error, B.edit(v, { act: 'fill', from: 33, to: 45, put: '[1, 2, 3]' }).error, B.edit(v, { act: 'fill', from: 12, to: 18, put: '[3, 4]' }).ok,
    B.blocks(v).rows[2].chips.at(-1).needs, B.blocks('w : (if (a) [])').rows[0].chips.at(-1).needs].join(' | '),
    `0 | 5 can't go in place of [1, 2]: a held slot takes a cell, so nothing was changed. Write it in [ ], as [r | r status = "Open"] | that delete would break a rule, so nothing was changed: if takes [when true, when false], two steps, and the one on line 1 has 1: put back the step it lost, or use match for more than two | that fill would break a rule, so nothing was changed: match takes pairs, a key and then what it gives, and the one on line 2 has 3 steps, so 3 gives nothing: add what it gives after it, or delete the pair | true | needs a cell to keep | needs [when true, when false]`]);
  extra.push(['blocks: no shipped page breaks a slot rule', () => ['../editor/editor.sp', '../ide/ide.sp', '../editor/pages/counter.sp', '../editor/pages/punch-list.sp', ...APPS].flatMap(f => B.rules(read(f))).join(' | ') || 'none', 'none']); }

// ---- the loop in SQLite (2/host/loop.js): turns, effects held to the end, waits, pausing, the safety rule, cascades
const quiet = console.error, warn = console.warn; console.error = console.warn = () => {};   // SQLite says it has no OPFS in Node
const sq = await (await import('../../engine/vendor/sqlite/sqlite3.js')).default({ print() {}, printErr() {}, wasmBinary: readFileSync(new URL('../../engine/vendor/sqlite/sqlite3.wasm', import.meta.url)) });
console.error = quiet; console.warn = warn;
const LP = await import('../host/loop.js'), E = await import('../host/store-worker.js');
function world(pages = {}, db = new sq.oo1.DB(':memory:'), limit) {   // the compiled code: a store (1.0's, in memory unless given), a loop over it, and pages that listen to events (kind → [source, word])
  E.ready(db); LP.ready(db, LP.SCHEMA);
  const mine = C.fields({ 'made-up': C.exec(C.load(readFileSync(new URL('../apps/made-up.sp', import.meta.url), 'utf8'), 'made-up'), cup).cell }), sc = C.scope(mine, cup), w = { db, results: [], fails: [] };
  const effects = { save: { carry: (e, r) => w.loop.store(e.kind, e.cell, r), adds: e => !w.loop.exists(e.kind, String(C.get(e.cell, 'id', sc))) },
    notify: { carry: e => db.exec({ sql: `insert into events(kind, data, cause, depth) select 'notify', ?, event, depth + 1 from now`, bind: [JSON.stringify(C.toJS(e.cell))] }), adds: () => true } };
  w.loop = LP.makeLoop(db, { up: sc, effects, who: 'unknown', fields: () => [], limit,
    route(ev) { const p = pages[ev.kind]; if (!p) return null; db.exec({ sql: 'insert or ignore into code values (?, ?)', bind: [LP.hash(p[0]), p[0]] });
      const page = C.exec(C.load(p[0]), sc).cell; return { fn: C.get(page, p[1], sc), msg: C.fromJS(JSON.parse(ev.data)), page: ev.kind, hash: LP.hash(p[0]), word: p[1] } },
    done: (ev, v) => w.results.push(C.show(v, 1)), failed: (ev, e) => w.fails.push(e.message) });
  for (const [k, f] of Object.entries({ ...w.loop.words, save: C.word('save', c => C.effect({ effect: 'save', cell: c }), { now: true }), notify: C.word('notify', c => C.effect({ effect: 'notify', cell: c }), { now: true }) }))
    if (k === 'wait') C.define(mine, k, f);
  C.define(mine, 'literal-cell', C.join.host(CL.kind('literal-cell'), C.fields({ notify: C.word('notify', c => C.effect({ effect: 'notify', cell: c }), { now: true }) })));
  C.define(mine, 'literal-text', C.join.host(CL.kind('literal-text'), C.fields({ records: w.loop.words.records, was: w.loop.words.was, save: C.word('save', (kind, c) => C.effect({ effect: 'save', cell: c, kind })) })));
  w.run = (budget = Infinity, between = () => {}) => { for (let ev; (ev = w.loop.next());) { const r = w.loop.begin(ev); if (!r) { db.exec({ sql: `update events set state = 'done' where id = ?`, bind: [ev.id] }); continue } while (!w.loop.step(r, budget)) between(r) } };
  w.q = sql => db.selectValues(sql).join();
  return w;
}
const RFI = '"rfis" save [id : "1", status : "Open"]';
// how deep a page may go (decision 96): its own calls, every one (a tail call too), at most 100, however many the library
// makes underneath, the same on both engines and on a cold engine as on a warm one (stress test K1 to K6, K19). Each engine
// runs in a fresh process, every program eight times in a row: the first run is the cold one.
extra.push(['how deep a page may call itself is 100 of its own calls on both engines, cold or warm, a tail call and a call through match or each alike, and the error names the line', () => {
  const progs = { plus: n => `f : [n | if (n = 0) [0, 1 + (f (n - 1))]]\nf ${n}`, match: n => `f : [n | n match [0, 0, any, f (n - 1)]]\nf ${n}`, tail: n => `f : [n acc | if (n = 0) [acc, f [n - 1, acc + 1]]]\nf [${n}, 0]`,
    each: n => `f : [n | if (n = 0) [0, ([1] each [x | f (n - 1)]) 1]]\nf ${n / 2}` };
  const srcs = [...Object.values(progs).flatMap(f => [f(98), f(100)]), 'x : 1\n\n\nf : [n | n match [0, 0, any, f n]]\nf 1'];
  return ['./core.js', './compile.js'].map(e => { const js = `import * as E from '${new URL(e, import.meta.url)}'; import { library } from '${new URL('./rings.js', import.meta.url)}'; import { readFileSync } from 'node:fs';
    const L = library(E, f => readFileSync(new URL(f, '${new URL('./', import.meta.url)}'), 'utf8')), srcs = ${JSON.stringify(srcs)};
    console.log(srcs.map(src => [...new Set(Array.from({ length: 8 }, () => { try { return E.show(E.exec(E.load(src), L.up).last, 1) } catch (x) { return x instanceof E.Fail ? (x.message.match(/^line [0-9]+/) || [x.message])[0] + (x.message.includes('more than 100 calls deep') ? ' too deep' : '') : 'JavaScript: ' + x.message } }))].join(' then ')).join(', '))`;
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', js], { encoding: 'utf8' }); return r.stdout.trim() || r.stderr.slice(0, 300) }).join(' / ') },
  ['98, line 1 too deep, 0, line 1 too deep, 98, line 1 too deep, 0, line 1 too deep, line 4 too deep', '98, line 1 too deep, 0, line 1 too deep, 98, line 1 too deep, 0, line 1 too deep, line 4 too deep'].join(' / ')]);
// a turn that never ends (stress test K18): a tail call for ever is stopped by the depth limit, a long run by the turn's
// time limit (5 s; here 50 ms); either way nothing it did is kept, and the next event runs
extra.push(['a turn that calls itself for ever, or runs past its time, is stopped: nothing kept, the line named, and the loop goes on', () => {
  const w = world({ go: [`go : [m | ${RFI}, f : [n | f n], f 1]`, 'go'], long: [`long : [m | ${RFI}, 10000 times [i | 10000 times [j | j] count]]`, 'long'], ok: ['ok : [m | "fine"]', 'ok'] }, undefined, 50);
  for (const k of ['go', 'long', 'ok']) w.loop.push(k, {}, { retries: 0 }); w.run();
  return [w.q('select count(*) from records'), w.results.join(), ...w.fails.map(f => f.replace(/(calls deep|without finishing).*/, '$1'))].join(' | ') },
  '0 | "fine" | line 1: this goes more than 100 calls deep | line 1: times: this ran for 0.05 s without finishing']);
// an effect in a held step of a cell, reached through a name the reader can't see: in a turn, the same error when reached
extra.push(['an effect reached in a held step through a name (a cell with | passed in) stops the turn, saying where and what to do', () => {
  const w = world({ go: ['go : [m |\n  h : [x | x notify]\n  k : [f | c : [a : f [id : 1]], c a]\n  k h]', 'go'] }); w.loop.push('go', {}, { retries: 0 }); w.run();
  return [w.q('select count(*) from events where kind = \'notify\''), w.fails[0]].join(' | ') },
  '0 | line 3: notify waits until this cell is read, so it might never happen: a step written in [ ] is worked out only when something reads it. Move it into the run, as a step of update (as in r : … notify …, then use r), or into round brackets where the run reaches it: f [id : 1]']);
// …while a message's steps ([a, b] sent to a cell with |) are read by what they're sent to, so an effect there runs, in its turn
extra.push(['an effect in a step of a message ([…] sent to a cell with |) runs in its turn (PULSE posts, the editor saves)', () => {
  const w = world({ go: ['go : [m |\n  both : [a b | b]\n  both [1, "rfis" save [id : "1", status : "Open"]]\n  "ok"]', 'go'] }); w.loop.push('go', {}, { retries: 0 }); w.run();
  return [w.q('select count(*) from records'), w.fails.length].join() }, '1,0']);
// five of the six pages that had an effect in a held step (written for cells made at once), in their old forms: each stops at load; the sixth (the report) reached it only through another page, so only when reached, in a turn (the test above, through a name)
extra.push(['the pages that put an effect in a cell\'s step, as they were written before: each stops when it is read, at the step', () => [
  ['../apps/daily.sp', 'found : ("daily" records-or samples), s .. [today := e today, at := e today, view := (e project view-of), trades := firms, reports := found]', 's .. [today := e today, at := e today, view := (e project view-of), trades := firms, reports := ("daily" records-or samples)]'],
  ['../apps/path.sp', '  go : (acts each [a | "activities" save a], risks each [r | "risks" save r], items count times [j | (items j kind) save (kept j)])', '  go : [acts each [a | "activities" save a], risks each [r | "risks" save r], items count times [j | (items j kind) save (kept j)]]'],
  ['../apps/today.sp', '  go : (if (wide = false and ("path" is-in (s0 pages))) [[on : "plan"] later, []])\n  s1 : ready .. [cards := cs]', '  s1 : ready .. [cards := cs, go : [on : "plan"] later]'],
  ['../apps/home.sp', 'refreshed : [s | needing : needs-you s, can : (s apps keep [x | tileable x] each [x | [name : x name, title : ((app-titles get (x name)) else (x title))]]), ts : (can keep [x | x name is-in (s layout order)] each [x | f : (if (x name = "path" and (s path ready)) [[figures : (s path sum), chart : (s path chart)], figured [s, x name]]), [name : x name, title : x title, figures : f figures, chart : f chart]]), s .. [catalogue := can, tiles := ts, briefing := briefing-for s, site-rows := site-rows-for s, log := changes-since (s looked), todo := needing]]', 'refreshed : [s | needing : needs-you s, can : (s apps keep [x | tileable x] each [x | [name : x name, title : ((app-titles get (x name)) else (x title))]]), s .. [catalogue := can, tiles := (can keep [x | x name is-in (s layout order)] each [x | f : (if (x name = "path" and (s path ready)) [[figures : (s path sum), chart : (s path chart)], figured [s, x name]]), [name : x name, title : x title, figures : f figures, chart : f chart]]), briefing := briefing-for s, site-rows := site-rows-for s, log := changes-since (s looked), todo := needing]]'],
  ['../apps/pulse.sp', '    (cs : commands-of [s, name] .. (if (id = "") [[], record-commands [s, name, id]]), s2 .. [menu := [app : name, id : id, commands : cs, ids : found, typed : now-typed]])', '    s2 .. [menu := [app : name, id : id, commands : commands-of [s, name] .. (if (id = "") [[], record-commands [s, name, id]]), ids : found, typed : now-typed]]'],
].map(([f, now, was]) => { const src = read(f); if (!src.includes(now)) return `${f}: its form changed`; let said = 'loaded';
  try { C.load(src.replace(now, was)) } catch (e) { said = /waits until this cell is read, so it might never happen/.test(e.message) && e.line === src.slice(0, src.indexOf(now)).split('\n').length + (/^\n/.test(now) ? 1 : 0) ? 'stopped there' : e.message } return said }).join(), Array(5).fill('stopped there').join()]);
extra.push(['an effect is allowed in a run and in round brackets, never in a held step: 100 random pages stop at load exactly when one has one, at its line', () => {
  const rand = seeded(27), r = n => Math.floor(rand() * n); let ok = 0, differ = '';
  for (let k = 0; k < 100; k++) {
    const lines = ['x : 1', 'f : [y | print y]', 'g : [y | y + 1]'], bad = [];
    for (let i = 1, n = 2 + r(5); i <= n; i++) { const kind = r(7), line = lines.length + 1;
      lines.push([`p${i} : (print ${i})`, `c${i} : [a : (x + ${i}), b : (a * 2)]`, `c${i} : [a : (x + ${i}), b : print ${i}]`, `b${i} : (x > 0) [${i}, print ${i}]`, `r${i} : f ${i}`, `c${i} : [a : f ${i}]`, `c${i} : [a : g ${i}, b : (a > 1) [print a, a]]`][kind]);
      if ([2, 5, 6].includes(kind)) bad.push(line) }
    const src = lines.join('\n'), want = bad.length ? `line ${bad[0]}` : 'loads', a = go(src), b = goC(src), said = o => /waits until this cell is read/.test(o) ? (o.match(/line \d+/) || [''])[0] : /stopped/.test(o) ? o : 'loads';
    if (said(a) === want && said(b) === want && a === b) ok++; else differ ||= `${src}\n    want ${want}; referee ${a}; compiled ${b}` }
  return differ || `${ok} as they should` }, '100 as they should']);
extra.push(['a turn is all or nothing: effects are held until the run finishes, and a failed turn leaves its event in place', () => {
  const w = world({ go: [`go : [m | ${RFI}, fail "late"]`, 'go'] }); w.loop.push('go', {}, { retries: 0 }); w.run();
  return [w.q('select count(*) from records'), w.q("select state || ' ' || tries from events where kind = 'go'"), w.fails[0]].join(' | ') }, '0 | waiting 1 | line 1: late']);
extra.push(['a turn that finishes: its effect carried out, its event done, the event it causes pointing at it, and who and what recorded', () => {
  const w = world({ go: [`go : [m | ${RFI}, "ok"]`, 'go'] }); w.loop.push('go', {}); w.run();
  return [w.results.join(), w.q('select count(*) from records'), w.q("select kind || ':' || state || ':' || coalesce(cause, '-') || ':' || depth from events order by id"), w.q("select who || ' ' || page || ' ' || length(hash) || ' ' || coalesce(grant_by, 'no grant') from turns")].join(' | ') },
  '"ok" | 1 | go:done:-:0,changed:done:1:1 | unknown go 16 no grant']);
extra.push(['a wait ends the turn and its transaction; its event wakes the run, run again from the top with done effects given from its log', () => {
  const w = world({ go: [`go : [m | ${RFI}, got : wait [for : "approval"], "rfis" save [id : "2", by : got who], got who]`, 'go'] });
  w.loop.push('go', {}); w.run(); const before = [w.q('select count(*) from records'), w.q("select state from waits"), w.q("select count(*) from code")].join(' ');
  w.loop.push('approval', { who: 'ann' }); w.run();
  return [before, w.q('select count(*) from records'), w.q("select state from waits"), w.results.join()].join(' | ') }, '1 waiting 1 | 2 | done | "ann"']);
extra.push(['after a wait, reads are current; was gives the copy read before it', () => {
  const w = world({ go: [`go : [m | r : ("rfis" records 1), got : wait [for : "approval"], now : ("rfis" records 1), [r status, now status, ("rfis" was r) status]]`, 'go'], seed: [`go : [m | ${RFI}, true]`, 'go'], close: [`go : [m | "rfis" save [id : "1", status : "Closed"], true]`, 'go'] });
  w.loop.push('seed', {}); w.run(); w.loop.push('go', {}); w.run(); w.loop.push('close', {}); w.run(); w.loop.push('approval', {}); w.run();
  return w.results.at(-1) }, '["Closed", "Closed", "Open"]']);
extra.push(['a woken run that fresh reads take another way before its wait is an error at that line', () => {
  const w = world({ go: [`go : [m | n : ("rfis" records count), if (n = 0) ["rfis" save [id : "9"], 0], wait [for : "approval"], n]`, 'go'], seed: [`go : [m | ${RFI}, true]`, 'go'] });
  w.loop.push('go', {}); w.run(); w.loop.push('seed', {}); w.run(); w.loop.push('approval', {}); w.run();
  return w.fails.at(-1) }, 'after the wait this run sent wait [for : "approval"] where it had sent save: what it read now took it another way']);
extra.push(['a run can pause between its own steps, in turns: the result is the same', () => {
  const src = 'go : [m | xs : (30 times [i | i * 3]), ys : (xs each [x | x mod 7]), ys fold [0, [a b | a + b]]]';
  const a = world({ go: [src, 'go'] }), b = world({ go: [src, 'go'] }); let pauses = 0;
  a.loop.push('go', {}); a.run(); b.loop.push('go', {}); b.run(0, () => pauses++)
  return [a.results.join() === b.results.join(), pauses].join() }, 'true,2']);
extra.push(['the safety rule: a paused run that read a kind changed meanwhile, and changes things, is run again whole', () => {
  const w = world({ go: [`go : [m | n : ("rfis" records count), "counts" save [id : "rfis", n : n], n]`, 'go'], seed: [`go : [m | ${RFI}, true]`, 'go'], zero: ['go : [m | "counts" save [id : "rfis", n : 0], true]', 'go'] });
  w.loop.push('zero', {}); w.run(); w.loop.push('go', {}); const ev = w.loop.next(), r = w.loop.begin(ev);
  w.loop.step(r, 0); w.loop.step(r, 0)   // part way: then another turn adds an rfi
  w.loop.push('seed', {}); const e2 = w.db.selectObject("select id, kind, data, depth from events where kind = 'seed'"); w.loop.step(w.loop.begin(e2));
  while (!w.loop.step(r)); return [r.reruns, w.results.at(-1)].join() }, '1,1']);
extra.push(['… but a run that only adds, or reads nothing, is not checked', () => {
  const w = world({ go: [`go : [m | n : ("rfis" records count), "log" save [id : "a{n}", n : n], n]`, 'go'], seed: [`go : [m | ${RFI}, true]`, 'go'] });
  w.loop.push('go', {}); const r = w.loop.begin(w.loop.next()); w.loop.step(r, 0)
  w.loop.push('seed', {}); const e2 = w.db.selectObject("select id, kind, data, depth from events where kind = 'seed'"); w.loop.step(w.loop.begin(e2));
  while (!w.loop.step(r)); return [r.reruns, w.results.at(-1)].join() }, '0,0']);
extra.push(['a cascade of events more than 3 deep fails its turn (EVENT-LOOP rule 6)', () => {
  const w = world({ go: ['go : [m | [kind : "ping", id : "{m kind}{m v}"] notify, true]', 'go'], notify: ['go : [m | [kind : "x", id : "{m id}"] notify, true]', 'go'] });
  w.loop.push('go', { kind: 'k', v: 1 }); w.run(); return [w.q("select max(depth) from events where state = 'done'"), w.q("select max(depth) from events"), w.fails.some(f => /more than 3 deep/.test(f))].join() }, '2,3,true']);
extra.push(['a person\'s event with nothing ahead is written in its turn\'s one transaction: no row before, one done row and its turn after; a failed one is kept as a row', () => {
  const w = world({ go: [`go : [m | ${RFI}, "ok"]`, 'go'], bad: ['go : [m | fail "no"]', 'go'] }); w.loop.push('go', {}, { now: true }); const before = w.q('select count(*) from events');
  w.run(); const after = [w.q("select kind || ':' || state || ':' || coalesce(cause, '-') from events order by id"), w.q('select event from turns')].join(' ');
  w.loop.push('bad', {}, { retries: 0, now: true }); w.run(); w.loop.push('x', {}); w.loop.push('y', {}, { now: true });
  return [before, after, w.q("select state || ' ' || tries from events where kind = 'bad'"), w.q("select kind from events where state = 'waiting' and tries = 0 order by id")].join(' | ') },
  '0 | go:done:-,changed:done:1 1 | waiting 1 | x,y']);
extra.push(['a database with an older shape (the loop\'s waits before 05DEC2026): its table set aside with its rows, the current one made, and the RFI app raises one in CORE\'s kind', () => {
  const db = new sq.oo1.DB(':memory:'); db.exec("create table waits(id integer primary key, kind text not null); insert into waits(kind) values ('old')");
  const rfi = read('../apps/rfi.sp').split('\ntests :')[0] + '\ngo : [m | s : update [start .. [draft := [title : "Stair 2 nosing", question : "", due : "2027-04-26"]], [on : "raise"]], s note]';
  const w = world({ go: [rfi, 'go'] }, db); w.loop.push('go', {}, { now: true }); w.run(); LP.ready(db, LP.SCHEMA);
  return [w.fails.join() || w.results.join(), w.q("select kind || ' ' || id || ' ' || data from records"), w.q("select kind || ' ' || id || ' ' || coalesce(who, '-') || ' ' || turn from changes"), w.q('select kind from waits_before_shape_2'), w.q('pragma user_version')].join(' | ') },
  '"rfi-001 raised." | rfis rfi-001 {"id":"rfi-001","title":"Stair 2 nosing","on":"2027-04-19","due":"2027-04-26","status":"Draft","court":"Contractor","cost":"TBD","days":0} | rfis rfi-001 unknown 1 | old | 2']);
extra.push(['what runs next: a due time in the future waits; then priority, due time, arrival', () => {
  const w = world(); w.loop.push('later', {}, { due: Date.now() + 60000 }); w.loop.push('a', {}); w.loop.push('b', {}, { priority: 1 });
  return [w.loop.next().kind, w.db.selectValue("select count(*) from events where state = 'waiting'")].join() }, 'b,3']);
extra.push(['one door: the change log is only ever added to, and pages reach the store only through their words', () => {
  const w = world(); let refused = ''; try { E.keep(w.db, [['a', 'b', '{}', 0]]); w.db.exec("update changes set data = 'd'") } catch (e) { refused = /only ever added/.test(e.message) }
  return [refused, go('sql "drop table records"'), go('db')].join(' | ') }, 'true | stopped: line 1: unknown name sql | stopped: line 1: unknown name db']);
extra.push(['the editor\'s History says what changed from the version before, in sentences (2/host/changes.js)', () => {
  return changes('title : "A"\nstart :\n  count : 0, step : 1\nupdate : [s e | s]\n#n : "x"\n', 'title : "B"\nstart :\n  count : 5, step : 1, top : 9\nupdate : [s e | s .. [count : 1]]\nclose : [s | s]\n').join('; ') },
  'title changed from "A" to "B"; start count changed from 0 to 5; start gained top; the cell update changed; a cell close was added; the note #n was taken out']);
globalThis.onmessage ??= null; globalThis.postMessage ??= () => {};   // the worker's scope (its words) for the pages
const W = await import('../host/worker.js'); await W.prepare(async u => readFileSync(new URL(u), 'utf8'), new sq.oo1.DB(':memory:'));   // the worker's scope on a database in memory
// every shipped page reads in the editor (the owner's phone once showed a page that didn't): the worker's own check, as the
// editor opens a page, loads it and finds no mistake, the editor's own tests cell included
extra.push(['every shipped page reads in the editor, with no mistakes', () => ['../editor/editor.sp', '../ide/ide.sp', '../editor/pages/counter.sp', '../editor/pages/punch-list.sp', ...APPS]
  .map(f => { const r = C.toJS(W.check(read(f))); return r.loads && r.ok ? '' : `${f}: ${r.errors[0]?.line}: ${r.errors[0]?.message}` }).filter(Boolean).join(' | ') || 'all read', 'all read']);
// CORE's demonstration in that store, written as CORE writes it the first time (one transaction, one event)
const { seedRows, past } = await import('../demo/demo.js');
{ const rows = seedRows(null,{detail:false}); E.write(W.store(), { put: rows.map(([k, id, r, pos]) => [k, id, JSON.stringify(r), pos]), seed: true, past: past(rows) }) }
// the demonstration holds together: every id a record names (in its links or any other field) is a record of the seed, and
// every person a record names (its manager, owner, raiser, chair, who it went to, who made or approved it) is a contact (a firm by its id is an id)
{ const rows = seedRows(null,{detail:false}), ids = new Set(rows.map(r => r[1])), names = new Set(rows.filter(r => r[0] === 'contacts').map(r => r[2].name)), missing = [];
  const idLike = /^(rfi|submittal|punch|action|issue|risk|requirement|standard-requirement|assumption|decision|lesson|meeting|permit|commitment|change-order|potential-change|component|assembly|activity|milestone|design-package|construction-work-(area|package)|installation-work-package|engineering-work-package|procedure|safety|inventory|trailer|module|organization|contact|position|grant|factor|standard|opportunity|interaction|fleet|laydown|time)-[\w.-]*\w$/;
  const walk = (id, v) => { if (typeof v === 'string') { for (const t of v.split(/\s*,\s*/).map(t => t.replace(/[.;:]$/, ''))) if (idLike.test(t) && !ids.has(t)) missing.push(`${id} names ${t}`) }
    else if (Array.isArray(v)) v.forEach(x => walk(id, x)); else if (v && typeof v === 'object') Object.values(v).forEach(x => walk(id, x)) };
  for (const [k, id, r] of rows) { for (const [f, v] of Object.entries(r)) if (f !== 'id') walk(id, v);
    if (k !== 'field-reports') for (const f of ['pm', 'owner', 'by', 'raised', 'chair', 'person', 'approvedBy', ...(k === 'rfis' ? ['to'] : [])]) if (typeof r[f] === 'string' && r[f] && !/^\d{4}-\d\d-\d\d$/.test(r[f]) && !idLike.test(r[f]) && !names.has(r[f])) missing.push(`${id}'s ${f} ${r[f]} is no contact`) }
  extra.push(['the demonstration holds together: every id a record names is a record, every person it names a contact', () => missing.join(' | ') || 'all found', 'all found']) }
{ const d = W.store(), n = d.selectValue('select count(*) from changes'), got = [n > 500, E.write(d, { put: [['rfis', 'rfi-001', '{}', 0]], seed: true }), d.selectValue('select count(*) from changes') === n, d.selectValues('select kind from events').join()].join();
  extra.push(['the demonstration is written once, as one event, seeded; a second seed writes nothing', () => got, 'true,0,true,seeded']) }
{ const d = W.store(), kept = E.write(d, { put: [['notes-test', 'n-1', '{}', 0]] }), st = d.selectValues("select state from events where kind = 'changed' and data->>'kind' = 'notes-test'").join(); let refused = '';
  d.exec("insert into drafts values ('p', 1, 'x', 0, 'a')"); for (const q of ["update drafts set source = 'b'", 'delete from drafts']) try { d.exec(q) } catch (e) { refused += /only ever added/.test(e.message) }
  extra.push(['CORE\'s own write queues its event done when no 2.0 page listens for changes; drafts are only ever added', () => [kept, st, refused].join(), '1,done,truetrue']) }
// the counter whose update calls itself for ever (stress test K18): the worker answers, the turn is stopped and keeps
// nothing, and the next tap is answered as well (the store is free again)
{ const src = read('../editor/pages/counter.sp').replace('"add", (state count := (state count + 1), state)', '"add", (f : [n | f n], f 1)');
  await W.opened('counter', src, '2027-04-19'); const a = await W.sent('add'), b = await W.sent('take'), ev = W.store().selectValues("select tries from events where kind = 'ui' order by id").join();
  extra.push(['an app\'s update that calls itself for ever is stopped: the worker answers, nothing is kept, the next tap works', () => [a.count, b.count, ev].join(' | '), '0 | -1 | 0,1,0']) }
// the editor (stress test finding 17): after a check runs out of time, a check while typing gets a keystroke's 100 ms, not
// 5 s, until a check finishes again; the check when typing rests still gets the 5 s
{ const loopy = j => `x : (100000 times [i | 100000 times [j | j + ${j}] count])\ny : 1`, msg = r => C.toJS(r).errors[0]?.message ?? 'no mistake';
  const first = msg(W.check(loopy(0))), t0 = performance.now(), typed = msg(W.check(loopy(1), true)), ms = performance.now() - t0, fixed = msg(W.check('x : 3\ny : 1', true));
  extra.push(['a page that runs out of time in the editor: the next keys are checked in 100 ms, not 5 s each, and saying why; a fix checks as usual', () =>
    [first.replace(/ without finishing.*/, ''), ms < 1000, typed.replace(/\. The last.*/, ''), fixed].join(' | '), 'times: this ran for 5 s | true | still running after 100 ms | no mistake']) }
// an app's first open on the worker's own scope (its words records, save, view-of, and the made-up page), through the
// real loop on SQLite in memory: its begin event reads CORE's records (the daily report and toolbox talks, which CORE lacks, save their
// made-up ones once), and a second open reads the same
const SHOWS = { 'org-chart': 'position-general-manager', portfolio: 'harbour-island', site: 'component-hi-tower-t1', register: 'issue-hi-01', rfi: 'rfi-hi-01', minutes: 'meeting-hi-01', punch: 'punch-hi-07', submittals: 'submittal-hi-06', 'change-orders': 'potential-change-hi-01', daily: 'daily-2027-04-16', 'toolbox-talks': 'toolbox-talk-02', path: 'activity-hi-site-power', pulse: 'contact-hi-01', today: 'harbour-island', home: 'harbour-island', report: 'risk-hi-01', schedule: 'activity-hi-site-power', wbs: 'construction-work-area-hi-general-1', carbon:'component-hi-island-fill',holdback:'commitment-hi-01','learning-curve':'standard-compound-design','lessons-ahead':'lesson-hi-01','milestones-ahead':'milestone-harbour-island-reclamation-1','people-on-site':'activity-hi-reclaim-dredge',rentals:'trailer-101','till-receipt':'commitment-hi-01' };
for (const f of APPS.filter(f => /^kind : "app"$/m.test(read(f)))) { const name = f.slice(8, -3), src = read(f), n = () => W.store().selectValue('select count(*) from records');
  let a, one, b, two, c; try { a = n(); one = await W.opened(name, src, '2027-04-19'); b = n(); two = await W.opened(name, src, '2027-04-19'); c = n() } catch (e) { one = 'threw: ' + e.message }
  extra.push([`the app ${name}: its begin event, through the real loop, reads CORE's records (${SHOWS[name]}), and a second open reads the same`, () =>
    [one.includes(`"${SHOWS[name]}`), b >= a, c === b, one === two].join(), 'true,true,true,true']); }
// The Harbour compact fixture is still independent of the two newer projects.
// Retired demo IDs are a separate source-regression check; ordinary construction nouns are not project IDs.
{ const { execSync } = await import('node:child_process'), root = new URL('../../', import.meta.url).pathname, { seedRows } = await import('../demo/demo.js');
  const rows = seedRows(null,{detail:false}), kinds = k => rows.filter(r => r[0] === k).map(r => r[1]).join(), other = rows.filter(([, , r]) => r.project && r.project !== 'harbour-island').map(r => r[1]);
  const hits = execSync(`git -C ${root} grep -l -I -E -i "riverside|northshore|lakeview|sunfield|glenridge|(^|[^[:alnum:]])pr-12([^[:alnum:]]|$)|(^|[^[:alnum:]])v-102([^[:alnum:]]|$)|capital.projects|project-office-construction" -- 2/apps 2/host 2/demo 2/lab 2/index.html ':!2/lab/beside' ':!2/lab/xtrud2' ':!2/apps/*.html' || true`, { encoding: 'utf8' }).split('\n').filter(Boolean)
    .concat(execSync(`git -C ${root} grep -l -I -F "Project Office Construction" -- 2/apps 2/host 2/demo 2/lab 2/index.html ':!2/lab/beside' ':!2/lab/xtrud2' ':!2/apps/*.html' || true`, { encoding: 'utf8' }).split('\n').filter(Boolean));
  extra.push(['Harbour compact seed: one scoped project, no portfolio, records isolated; retired demo IDs not referenced in current sources', () => [kinds('projects'), kinds('portfolios') || 'no portfolio', other.join() || 'none other', hits.join(', ') || 'none named'].join(' | '), 'harbour-island | no portfolio | none other | none named']); }
// 2.0 runs only Sprout 2.0 (the owner, 10DEC2026): nothing under 2/ loads the older Sprouts (sproutsql/, sprout3/) or
// Xtrůd's Sprout, except the two pages that time them against 2.0 on purpose
{ const { execSync } = await import('node:child_process'), root = new URL('../../', import.meta.url).pathname;
  const hits = execSync(`git -C ${root} grep -l -I -E "sprout3|sproutsql|parametricIDE/(lang|sprout|interp)" -- 2 ':!*.md' ':!2/log.html' ':!2/architecture.html' ':!2/sprout/tests.js' || true`, { encoding: 'utf8' }).split('\n').filter(Boolean).filter(f => !['2/lab/perf.html', '2/perf-real.js', '2/editor/site-source-manifest.json'].includes(f));
  extra.push(['2.0 loads only Sprout 2.0: no older Sprout under 2/, except the pages that time it', () => hits.join(', ') || 'none', 'none']); }
// 2.0 off 1.0's code (decision 105): nothing under 2/ loads a file from 1.0's workspace/, pulse/ or parametricIDE/ (an
// import, a script, a style or a picture by its path: ../, src=/ or url(/), except the vendored libraries in
// parametricIDE/vendor/; a link to one of 1.0's pages is fine. The journals and this file are left out (they name them in prose)
{ const { execSync } = await import('node:child_process'), root = new URL('../../', import.meta.url).pathname;
  const hits = execSync(`git -C ${root} grep -n -o -I --untracked -E "(\\.\\./|src=.?/|url\\(.?/)(workspace|pulse|parametricIDE)/[^\\"'\\\` )]*" -- 2 ':!*.md' ':!2/log.html' ':!2/log' ':!2/architecture.html' ':!2/sprout/tests.js' || true`, { encoding: 'utf8' })
    .split('\n').filter(l => l && !l.includes('parametricIDE/vendor/'));
  // Current first-party Xtrůd CAD is deliberately shared through the older URL.
  // Permit only these exact import/navigation boundaries, not all CAD files or
  // their callers; another dependency on old workspace/pulse remains a failure.
  const allowed = new Set(['2/apps/design-impact.js:url("/parametricIDE/','2/apps/iwp-cad-export.js:../parametricIDE/cad.js','2/apps/iwp-cad-export.js:../parametricIDE/zip.js','2/apps/iwp-cad-export.test.mjs:../parametricIDE/zip.js','2/apps/xtrud.html:../parametricIDE/','2/demo/harbour-island/detail-design.test.mjs:../parametricIDE/harbour-parts-model.js','2/demo/harbour-island/detail-design.test.mjs:../parametricIDE/current-sprout.js','2/host/site-xr-model.js:../parametricIDE/harbour-parts-model.js','2/host/site-xr.js:../parametricIDE/usdz.js']);
  const unexpected = hits.filter(l => !allowed.has(l.replace(/:(\d+):/, ':').replace("url('/parametricIDE/",'url("/parametricIDE/')));
  extra.push(['2.0 loads nothing from retired 1.0 workspace/pulse or unrelated CAD; current explicit CAD bridges and vendor libraries only', () => unexpected.join(', ') || 'none', 'none']); }
// PULSE's capture (11DEC2026): a report taken through the steps (a kind, its fix, a photo, a needed field left empty then
// written) posts as a card and is kept as a field-reports record with 2.0's fields (as 1.0's PULSE made them when 2.0 copied
// them, 13DEC2026; 2.0's own since: decision 105); with no signal it waits in the outbox and posts when the signal
// returns; the clock books time records to the quarter hour
{ const like = ['id', 'type', 'title', 'project', 'at', 'level', 'location', 'fields', 'notes', 'by', 'fix', 'photo', 'compass', 'about'];
  const d = W.store(), n = k => d.selectValue('select count(*) from records where kind = ?', [k]);
  await W.opened('pulse', read('../apps/pulse.sp'), '2027-04-19', 'Priya Raman');
  await W.sent({on:'signal',online:true});await W.sent({on:'capture'});const taking=await W.sent({on:'kind',is:'hazard'});
  const stale = await W.sent({on:'fix',for:'retired-capture',latitude:1,longitude:2,accuracy:999});
  const staleIgnored = !stale.took.fix?.latitude;
  const steps = [{ on: 'fix', for:taking.took.id, latitude: 43.6532, longitude: -79.3832, accuracy: 8, compass: 312.4, time: '2027-04-19T14:00:00.000Z', zone: '-04:00', text: '43.65320, -79.38320 ±8.0 m' },
    { on: 'step', is: 'details' }];
  for (const e of steps) await W.sent(e); const refused = (await W.sent({ on: 'file' })).took.say;
  for (const e of [{ on: 'value', part: 'what', text: 'Open edge at stair 2, no guardrail' }, { on: 'value', part: 'severity', is: '4' }, { on:'shot',text:'data:image/jpeg;base64,AAAA',name:'IMG_1.jpg' }]) await W.sent(e);
  const s = await W.sent({ on: 'file' }), m = s.messages.at(-1), rec = JSON.parse(d.selectValue("select data from records where kind = 'field-reports' and id = ?", [m.capture.id]));
  const have = Object.keys(rec).every(k => like.includes(k)) && ['id', 'type', 'title', 'at', 'fields', 'by', 'fix', 'photo', 'compass', 'about'].every(k => k in rec);
  const beforeOffline=n('field-reports');await W.sent({ on: 'signal', online: false }); for (const e of [{ on: 'capture' }, { on: 'kind', is: 'rfi' }, { on: 'value', part: 'question', text: 'Is the edge form to stay?' }]) await W.sent(e);
  const off = await W.sent({ on: 'file' }), waiting = [off.outbox.length, n('field-reports')], back = await W.sent({ on: 'signal', online: true }), postedCount=n('field-reports');
  await W.sent({ on: 'time' }); await W.sent({ on: 'clock-in', is: 'general-safety' }); await W.sent({ on: 'fix', for: 'clock', text: '43.65320, -79.38320 ±8.0 m' }); const t = await W.sent({ on: 'stop' });
  // A photo-only hazard is deliberately fast now; the default title must not
  // imply a safety clearance and no location can appear without a valid fix.
  await W.sent({on:'capture'});await W.sent({on:'quick-kind',is:'hazard'});await W.sent({on:'shot',text:'data:image/jpeg;base64,AAAA',name:'IMG_2.jpg'});const photoState=await W.sent({on:'file'}),photoId=photoState.messages.at(-1).capture.id,photoRec=JSON.parse(d.selectValue("select data from records where kind='field-reports' and id=?",[photoId]));
  extra.push(['PULSE photo-only: explicitly unconfirmed hazard, no invented location or clearance',()=>[photoRec.title,photoRec.photo.name,photoRec.fields.madeSafe||'',!photoRec.fix].join(' | '),'Hazard photo | IMG_2.jpg |  | true']);
  extra.push(['PULSE 2.0 captures: a report through its steps posts as a card and is kept as a field-reports record with 2.0\'s fields; offline it waits in the outbox and posts when the signal returns; the clock books time', () =>
    [staleIgnored, refused, m.kind, m.text, rec.title, rec.fields.severity, rec.fix.accuracy, rec.compass, rec.photo.name, have, waiting.join('/'), back.outbox.length, back.messages.at(-1).text.split(':')[0], postedCount - waiting[1], t.hours.at(-1).hours, t.hours.at(-1).note].join(' | '),
    'true | Complete this field: What is the hazard. | field-report | Hazard hazard-20270419-' + m.capture.id.split('-').slice(2).join('-') + ': Open edge at stair 2, no guardrail | Open edge at stair 2, no guardrail | 4 | 8 | 312.4 | IMG_1.jpg | true | 1/' + beforeOffline + ' | 0 | RFI ' + back.messages.at(-1).capture.id + ' | 1 | 0.25 | From PULSE, clocked in at 43.65320, -79.38320 ±8.0 m']) }
// the held-brackets trial: an effect first read by draw (a step held in [ ]) is refused, saying where to move it
{ let said = ''; try { W.drawing({ effect: 'save' }) } catch (e) { said = e.message }
  extra.push(['an effect met while a page is drawn says it was not carried out, why, and where to write it', () => said,
    'save was sent while the page was drawn, so it was not carried out: a step written in [ ] runs when it is first read, and draw read this one. Make it a step of the update\'s own run, where it runs in its turn, as in found : "daily" records-or samples, then reports := found']) }
// WHAT-IF (PATH, round 20): a fork of the project, through the real loop on the store: nothing on it reaches the store
// until Apply; Apply is one turn (who, and a decision with why) and saves what the same change made by hand saves
{ const d = W.store(), all = () => d.selectValue('select group_concat(kind || id || data) from records'), rec = id => d.selectValue("select data from records where kind = 'activities' and id = ?", [id]);
  let got; try {
    await W.opened('path', read('../apps/path.sp'), '2027-04-19', 'Priya Raman');
    const n0 = d.selectValue('select max(n) from changes'), was = all(), act = 'activity-hi-site-power';
    for (const e of [{ on: 'try' }, { on: 'form', is: 'Working days' }, { on: 'draft', field: 'act', is: act }, { on: 'draft', field: 'n', text: '9' }, { on: 'add-change' },
      { on: 'form', is: 'Risk' }, { on: 'draft', field: 'n', text: '8' }, { on: 'draft', field: 'cost', text: '9000' }, { on: 'add-change' }, { on: 'form', is: 'Crew' }, { on: 'draft', field: 'crew', is: 'riggers' }, { on: 'draft', field: 'n', text: '2' }, { on: 'add-change' }]) await W.sent(e);
    const fork = (await W.sent({ on: 'apply' })), untouched = all() === was && d.selectValue('select max(n) from changes') === n0;
    await W.sent({ on: 'why', text: 'the electricians are short a hand' }); const after = await W.sent({ on: 'apply' }), a = rec(act);
    const made = d.selectObjects('select kind, who, turn from changes where n > ?', [n0]), turn = made[0]?.turn, dec = JSON.parse(d.selectValue("select data from records where kind = 'decisions' order by pos desc limit 1"));
    const event = d.selectValue('select e.data from turns t join events e on e.id = t.event where t.id = ?', [turn]);
    await W.sent({ on: 'days', id: act, text: '4' }); await W.sent({ on: 'days', id: act, text: '9' });
    got = [fork.forks[0].changes.length, /^Say why first/.test(fork.note), untouched, new Set(made.map(m => m.turn)).size, made.every(m => m.who === 'Priya Raman'), [...new Set(made.map(m => m.kind))].sort().join(' '), dec.why, dec.by, /"apply"/.test(event), after.forks.length, a === rec(act)].join();
  } catch (e) { got = 'threw: ' + e.message }
  extra.push(['WHAT-IF: a fork of PATH (working days, a risk, a second crew) leaves the store untouched until Apply; Apply is one turn by its person, with a decision saying why, and saves what the same change by hand saves', () => got, '3,true,true,1,true,activities decisions risks,the electricians are short a hand,Priya Raman,true,0,true']) }
// while typing, the tests cell waits (a key in the monthly report took up to 2 s with it): a check while typing leaves it as
// it was; the check at rest runs it, and a test the change broke shows then
{ const src = read('../editor/pages/counter.sp'), bad = src.replace('+ 1), state)', '+ 2), state)'), ran = r => { const c = C.toJS(r).cells.find(c => c.name === 'tests'); return [c.ran, c.errors.length] };
  extra.push(['while typing, a check leaves the tests cell for when typing rests; at rest it runs, and both tests the change broke show', () => { W.check(src); return [ran(W.check(bad, true)), ran(W.check(bad))].join() }, 'false,0,true,2']); }
// the editor runs again only what an edit changed: typing 7 into the counter's start runs start and about (which uses it), not update
{ const src = read('../editor/pages/counter.sp'), ran = r => C.toJS(r).cells.filter(c => c.ran).map(c => c.name).join(' ');
  extra.push(['a check while typing runs again only the cells an edit changed and the cells that use them', () => { W.check(src); return ran(W.check(src.replace('[count : 0]', '[count : 7]'), true)) }, 'start about']) }
// round 13's pain: a page naming a cell not written yet still runs as an app; the mistake is only where that cell is used
{ const src = read('../editor/pages/counter.sp').replace('"take", (', '"half", halved state\n    "take", (').replace('tests :', 'tests :\n  halved [count : 4] = [count : 2]'); let got;
  try { got = await W.opened('counter', src, '2027-04-19') } catch (e) { got = 'threw: ' + e.message }
  extra.push(['a page with a cell not written yet (halved) still runs as an app, from its start', () => got, '[count : 0]']) }
// The time machine (decision 94), for every app at once: as of a date is the log replayed to then; undo is a reverse change
// (and undo of undo the change again); the log is never edited, only added to; looking back keeps nothing
{ const d = W.store(), L = W.looper(), day = s => { const [y, m, n] = s.split('-').map(Number); return new Date(y, m - 1, n + 1).getTime() - 1 };
  const replay = (kind, until) => { const m = new Map(); for (const [id, x] of d.selectArrays('select id, data from changes where kind = ? and n <= ? order by n', [kind, L.place(until)])) x === null ? m.delete(id) : m.set(id, JSON.parse(x)); return m };
  const asOf = (kind, date) => { L.cut = L.place(day(date)); try { return new Map(C.toJS(L.words.records.host(kind)).map(r => [r.id, r])) } finally { L.cut = null } };
  const same = (kind, date) => { const a = asOf(kind, date), b = replay(kind, day(date)), keep = o => JSON.stringify(Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v !== null)));
    return a.size === b.size && [...b].every(([id, x]) => a.has(id) && keep(a.get(id)) === keep(x)) ? `${a.size}` : `DIFFERENT: ${a.size} against ${b.size}` };
  extra.push(['as of a date is the change log replayed to then (the demonstration\'s past: RFIs, punch items, activities on four days)', () =>
    ['2027-01-03', '2027-03-01', '2027-04-06', '2027-04-19'].map(t => ['rfis', 'punch', 'activities'].map(k => same(k, t)).join(' ')).join(' | '), '0 0 0 | 1 7 70 | 5 7 70 | 6 7 70']);
  extra.push(['as of a date, a record is as it was: rfi-hi-07 open on 31MAR2027, answered by Rui Costa on 06APR2027, closed on 08APR2027; the site offices\' pad slipped on 08APR2027', () =>
    [['2027-03-31', 'rfi-hi-07', 'status'], ['2027-04-06', 'rfi-hi-07', 'status'], ['2027-04-08', 'rfi-hi-07', 'status'], ['2027-04-07', 'activity-hi-quay-pad', 'finish'], ['2027-04-08', 'activity-hi-quay-pad', 'finish']].map(([t, id, f]) => asOf(id.startsWith('rfi') ? 'rfis' : 'activities', t).get(id)[f]).join(), 'Open,Answered,Closed,2027-04-09,2027-04-13']);
  const punch = read('../apps/punch.sp'), status = () => JSON.parse(d.selectValue("select data from records where kind = 'punch' and id = 'punch-hi-01'")).status;
  const log = () => d.selectValue("select count(*) || ' ' || sum(length(coalesce(data, '')) + n + at) from changes where n <= ?", [n0]);
  let n0, before, got = [];
  try { await W.opened('punch', punch, '2027-04-19'); n0 = d.selectValue('select max(n) from changes'); before = log();
    got.push(status()); await W.sent({ on: 'set', id: 'punch-hi-01', part: 'status', is: 'Done' }); got.push(status());
    const turn = d.selectValue("select turn from changes where id = 'punch-hi-01' order by n desc limit 1");
    await W.sent({ host: 'time', event: { on: 'undo' } }); got.push(status(), d.selectValue("select e.data->>'turn' from turns t join events e on e.id = t.event where t.page = 'undo' order by t.id desc limit 1") === turn);
    await W.sent({ host: 'time', event: { on: 'undo' } }); got.push(status(), d.selectValue('select max(n) from changes') - n0, log() === before) }
  catch (e) { got.push('threw: ' + e.message) }
  extra.push(['undo is a reverse change, through the loop: punch-hi-01 Done, undone (the undo\'s event names the turn it undid), and the undo undone; three changes added, none before them edited', () => got.join(), 'Open,Done,Open,true,Done,3,true']);
  let back = [];
  try { const s = await W.sent({ host: 'time', event: { on: 'back', text: '2027-03-01' } }); back.push(s.today === '2027-03-01');
    const said = []; const was = globalThis.postMessage; globalThis.postMessage = m => said.push(m);
    try { await W.sent({ on: 'set', id: 'punch-hi-01', part: 'status', is: 'Closed' }) } finally { globalThis.postMessage = was }
    back.push(status(), said.flatMap(m => m.notes || []).some(n => /you're looking back at 01MAR2027, so punch-hi-01 wasn't saved: what was is only read\. Tap Back to today/.test(n)));
    await W.sent({ host: 'time', event: { on: 'now' } }); back.push(L.cut) }
  catch (e) { back.push('threw: ' + e.message) }
  extra.push(['looking back keeps nothing: the app\'s today is that day, a save says why it wasn\'t kept and what to do; Back to today comes back', () => back.join(), 'true,Done,true,']);
  // (any view since: a part drawn already goes again as { same: 1 }, a pure word's remembered answer, decision 99)
  // every app at once, with no code of its own: each opens as of 01MAR2027 (its today that day, its records as they were) and draws
  for (const f of APPS.filter(f => /^kind : "app"$/m.test(read(f)))) { const name = f.slice(8, -3); let r;
    try { await W.opened(name, read(f), '2027-04-19'); const said = [], was = globalThis.postMessage; globalThis.postMessage = m => said.push(m);
      try { r = JSON.stringify(await W.sent({ host: 'time', event: { on: 'back', text: '2027-03-01' } })).includes('"2027-03-01"') + ',' + said.some(m => JSON.stringify(m?.view?.$?.[0] ?? {}).includes('As of 01MAR2027')) } finally { globalThis.postMessage = was }
      await W.sent({ host: 'time', event: { on: 'now' } }) } catch (e) { r = 'threw: ' + e.message }
    extra.push([`the app ${name} as of 01MAR2027: its today that day, and the slim line at the top says so`, () => r, 'true,true']) }
  // stored records' keep, sort, take and sum-by as SQL (decision 100): random programs, each the same with query sql and load
  { const r = spawnSync(process.execPath, [new URL('../lab/stress/sql-harness.js', import.meta.url).pathname, '150', '80'], { encoding: 'utf8' });
    extra.push(['keep, sort, take and sum-by over stored records give the same answers in SQL as read into Sprout: 80 random programs', () => r.status === 0 ? 'same' : (r.stdout + r.stderr).slice(-400), 'same']) }
  // what changed since, as sentences, for the RFI app's kinds and the project in view (Harbour Island)
  let since = '';
  try { await W.opened('rfi', read('../apps/rfi.sp'), '2027-04-19'); await W.sent({ on: 'project', is: 'harbour-island' }); const said = [], was = globalThis.postMessage; globalThis.postMessage = m => said.push(m);
    try { await W.sent({ host: 'time', event: { on: 'back', text: '2027-04-01' } }); await W.sent({ host: 'time', event: { on: 'list' } }) } finally { globalThis.postMessage = was }
    const all = JSON.stringify(said.at(-1).view); await W.sent({ host: 'time', event: { on: 'now' } }); since = ['rfi-hi-03 answered by Aiko Tanaka', 'rfi-hi-07 closed by Priya Raman', 'rfi-hi-02 added by Aisha Benali'].map(s => all.includes(s)).join() } catch (e) { since = 'threw: ' + e.message }
  extra.push(['looking back to 01APR2027, what changed since, in sentences (change-said)', () => since, 'true,true,true']) }
// the cost of waiting is one definition (ring 3): PATH, the project home and TODAY, each opened on the demonstration through the
// real loop with PATH kept as a page, give the same figures: today's, what a day costs, the next float to run out, and
// the first item's line; and none of them prints a range whose ends are the same (Harbour Island in view)
{ const d = W.store(), keep = n => d.exec({ sql: 'insert into versions values (?, 1, ?, ?, ?)', bind: [n, '', 'shipped', read(`../apps/${n}.sp`)] }); let got;
  try { keep('path'); const st = {}; for (const n of ['path', 'home', 'today']) { await W.opened(n, read(`../apps/${n}.sp`), '2027-04-19', 'Priya Raman'); st[n] = await W.sent({ on: 'project', is: 'harbour-island' }) }
    const said = w => goC(`w : [day : [p50 : ${w.day.p50}, p80 : ${w.day.p80}], today : [p50 : ${w.today.p50}, p80 : ${w.today.p80}]]\n"{wait-today w} | {money-range [w day p50, w day p80]} | ${w.next}"`);
    const p = st.path.plan.waits, first = p.items.filter(i => !i['under-way']).sort((a, b) => a.free < b.free ? -1 : a.free > b.free ? 1 : 0)[0], h = st.home.path, line = w => goC(`wait-line [[under-way : false, costing : ${first.costing}, free : "${first.free}", p50 : ${first.p50}, p80 : ${first.p80}], [day : [p50 : ${w.day.p50}, p80 : ${w.day.p80}]]]`);
    got = [/^(nothing a day today|\$[\d,]+( to \$[\d,]+)? a day) \| \$[\d,]+ to \$[\d,]+ \| \d{4}-\d\d-\d\d$/.test(said(p)), said(p) === `${h.figure} | ${h.day} | ${h.next}`, said(p) === said(st.today.path.waits), h.rows[0].id === first.id && h.rows[0].line === line(p) && line(p) === line(st.today.path.waits), /^free until \d\d[A-Z]{3}\d{4}, then \$[\d,]+ to \$[\d,]+ a day$/.test(line(p)), h.held === p.items.length, !/(\$[\d,]+) to \1( |$)/.test(JSON.stringify([said(p), h, line(p)]))].join(' | ') } catch (e) { got = 'threw: ' + e.message }
  extra.push(['the cost of waiting is one definition: PATH, the project home and TODAY show the same figures for the demonstration (today\'s, what a day costs, the next float to run out, the first item\'s line), and no range is printed with both ends the same', () => got,
    'true | true | true | true | true | true | true']) }   // the store has the tests' own changes by now, so the figures are checked for agreeing, not pinned (by hand: decision 106)
// the host's words for the pages, on the referee (the worker runs compiled code): check gives the worker's check, as values
const sview = S.scope(S.exec(S.load(readFileSync(new URL('../host/view.sp', import.meta.url), 'utf8'), 'view'), up).cell, up);
const sref = S.scope(S.fields({ check: S.word('check', (l, m) => { const r = S.fromJS(C.toJS(W.check(m))); S.define(r, 'page', S.fields({})); return r }), 'check-typed': S.word('check-typed', (l, m) => { const r = S.fromJS(C.toJS(W.check(m, true))); S.define(r, 'page', S.fields({})); return r }),
  guard: S.word('guard', (l, m) => { try { const r = S.fields({ ok: true, errors: S.list([]) }); S.define(r, 'value', S.call(m.f.get(1).v, m.f.get(2).v, sview)); return r } catch (e) { return S.fromJS({ ok: false, errors: [e.message] }) } }),
  'literal-cell': S.join.host(SL.kind('literal-cell'), S.fields(Object.fromEntries(['save', 'swap', 'notify', 'draft', 'later'].map(w => [w, S.word(w, function* (c) { return yield { effect: w, cell: c } }, { now: true })])))),
  'literal-text': S.join.host(SL.kind('literal-text'), S.fields({ save: S.word('save', function* (k, c) { return yield { effect: 'save', cell: c, kind: k } }) })) }), sview);
// the pause fuzzer: random programs and the pages, each run alone and run interleaved with another, a step at a time
function program(rand, n) {   // a random program: sums, cells, copies with :=, functions, each and fold, match, held inputs
  const out = ['v0 : 1'], vs = ['v0'], pick = () => vs[Math.floor(rand() * vs.length)];
  for (let k = 1; k < n; k++) { const r = rand();
    if (r < .3) out.push(`v${k} : (${pick()} * 3 + (${pick()} mod 5))`);
    else if (r < .45) out.push(`v${k} : [x : ${pick()}, y : "t{${pick()}}"] x`);
    else if (r < .6) out.push(`v${k} : (c : [n : ${pick()}, bump : [n := (n + 1)]], c bump, c n)`);
    else if (r < .75) out.push(`v${k} : (${pick()} match [1, 10, 2, 20, any, ${pick()}])`);
    else if (r < .85) out.push(`v${k} : (if (${pick()} > 5) [${pick()}, ${pick()} + 1])`);
    else out.push(`v${k} : (5 times [i | i * ${k}] fold [0, [a b | a + b]])`);
    vs.push(`v${k}`) }
  return out.join('\n') + '\n[' + vs.join(', ') + ']';
}
const alone = src => S.show(S.exec(S.load(src), up).last, 1);
function together(a, b) {   // two runs, a step of one then a step of the other, to the end
  const [, ga] = S.start(S.load(a), up), [, gb] = S.start(S.load(b), up); let ra = {}, rb = {}; S.hooks.pause = () => true;
  try { while (!ra.done || !rb.done) { if (!ra.done) ra = ga.next(); if (!rb.done) rb = gb.next() } } finally { S.hooks.pause = null }
  return [S.show(ra.value, 1), S.show(rb.value, 1)];
}
extra.push(['the pause fuzzer: 60 random programs, paused before every step and interleaved two by two, give the results they give alone', () => {
  let rand = (n => () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648)(7), same = 0;
  for (let t = 0; t < 30; t++) { const a = program(rand, 25), b = program(rand, 25), [x, y] = together(a, b); same += (x === alone(a)) + (y === alone(b)) }
  return same }, 60]);
function togetherC(a, b) {   // compiled: two runs, a step of one then a step of the other (pausing only between the steps of the cell begun)
  const ra = C.openFile(C.load(a), cup), rb = C.openFile(C.load(b), cup); let da = false, db = false;
  while (!da || !db) { if (!da) da = C.advance(ra, () => false); if (!db) db = C.advance(rb, () => false) }
  return [C.show(ra.s.last, 1), C.show(rb.s.last, 1)];
}
extra.push(['the compiled pause fuzzer: 60 random programs, paused between every step and interleaved two by two, give the referee\'s results', () => {
  let rand = (n => () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648)(11), same = 0;
  for (let t = 0; t < 30; t++) { const a = program(rand, 25), b = program(rand, 25), [x, y] = togetherC(a, b); same += (x === alone(a)) + (y === alone(b)) }
  return same }, 60]);
// the library's words faster underneath (compile.js) against their Sprout definitions (the referee runs lib.sp): random
// inputs, with prints (effects), errors raised partway, answers that aren't true or false, and words sent the wrong thing
function wordProgram(rand) {
  const r = n => Math.floor(rand() * n), xs = '[' + Array.from({ length: r(12) }, () => r(9) - 2).join(', ') + ']', k = r(6), say = rand() < .5;
  const f = rand() < .1 ? '7' : `[x | ${say ? `print x, ` : ''}${rand() < .15 ? `if (x = ${k}) [fail "no {x}", 0], ` : ''}x * 2]`;
  const test = rand() < .1 ? '[x | x]' : `[x | ${say ? 'print x, ' : ''}x > ${k - 2}]`, less = rand() < .1 ? '[a b | 1]' : `[a b | ${say ? 'print [a, b], ' : ''}a < b]`;
  return [`${xs} each ${f}`, `${xs} keep ${test}`, `${xs} fold [0, [a b | ${say ? 'print a, ' : ''}a + b]]`, `${xs} take ${r(14)}`, `${xs} drop ${r(5)}`, `${xs} sort ${less}`, `${r(8)} times ${f}`,
    `[${Array.from({ length: r(8) }, () => `[k : ${r(3)}, n : "${'abcdefgh'[r(8)]}"]`).join(', ')}] sort [a b | a k < (b k)] each [e | e n]`][r(8)];
}
// ( … ) is [ … ]! (the owner, 06DEC2026): random steps in brackets, values, names made, names and paths outside changed and
// mistakes, written both ways, give the same value, the same names changed and the same errors, on both engines
function bracketed(rand) {
  const r = n => Math.floor(rand() * n), val = () => rand() < .01 ? 'q' : ['3', 'a', 'b', 'p x', '(a + 1)'][r(5)];   // q: a name that isn't there
  let k = 0; const nv = () => { const v = val(); return v === 'a' ? '(a + 1)' : v };   // never a := a, an error (problem 2)
  const one = () => [() => val(), () => `n${k++} : ${val()}`, () => `a := ${nv()}`, () => `p x := ${val()}, p x`, () => `m${k} : 1, m${k++} := ${val()}`, () => `b := a := ${nv()}`, () => `n0 : ${val()}`][r(7)]();
  const group = d => '\u0001' + Array.from({ length: 1 + r(3) }, () => d < 2 && rand() < .3 ? '(' + group(d + 1) + ' + 1)' : one()).join(', ') + '\u0002';
  const lines = ['a : 1', 'b : 2', 'p : [x : 5]']; for (let k = 0; k < 4; k++) lines.push(rand() < .5 ? `v${k} : ${group(0)}` : group(0)); lines.push('[a, b, p]');
  const src = lines.join('\n'); return [src.replace(/\u0001/g, '(').replace(/\u0002/g, ')'), src.replace(/\u0001/g, '[').replace(/\u0002/g, ']!')];
}
extra.push(['( … ) and [ … ]! written in place agree, on the referee and compiled: 200 random programs, values, names changed and errors', () => {
  const rand = (n => () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648)(13); let ok = 0, stopped = 0, differ = '';
  for (let t = 0; t < 200; t++) { const [a, b] = bracketed(rand), got = [go(a), goC(a), go(b), goC(b)];
    if (got.every(x => x === got[0])) { ok++; if (/stopped/.test(got[0])) stopped++ } else differ ||= `${a}\n    ${got.join('\n    ')}` }
  return differ || (stopped > 20 && stopped < 120 ? `${ok} agree` : `${ok} agree, but ${stopped} stopped`) }, '200 agree']);
// [x, y] is exactly [x] .. [y] (the owner, 06DEC2026): random cells, split anywhere, give the same value, last step, names
// changed outside and errors (a name made twice is named as the left's field when it comes from the left), on both engines
function split(rand) {
  const r = n => Math.floor(rand() * n), val = () => rand() < .02 ? 'q' : ['3', 'a', 'b', 'n0', '(n1 + 1)', 'p x'][r(6)];
  const made = [], steps = Array.from({ length: 2 + r(4) }, () => [() => val(), () => { const n = `n${r(3)}`; made.push(n); return `${n} : ${val()}` }, () => made.length ? `${made[r(made.length)]} := ${val()}` : val(), () => `[n${r(2)} : ${val()}] n${r(2)}`][r(4)]());   // := only to a name the cell made (else it is a method)
  const at = 1 + r(steps.length - 1), head = 'a : 1\nb : 2\nn0 : 0\nn1 : 0\np : [x : 5]\n', tail = '\n[c, c!, a, n0, n1]';
  return [`${head}c : [${steps.join(', ')}]${tail}`, `${head}c : [${steps.slice(0, at).join(', ')}] .. [${steps.slice(at).join(', ')}]${tail}`];
}
extra.push(['[x, y] and [x] .. [y] agree, on the referee and compiled: 300 random cells split anywhere, values, last steps, names changed and errors', () => {
  const rand = (n => () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648)(29); let ok = 0, stopped = 0, differ = '';
  const same = s => s.replace(/is a field of the cell before \.\. already/, 'is a name here already');
  for (let t = 0; t < 300; t++) { const [a, b] = split(rand), got = [go(a), goC(a), go(b), goC(b)].map(same);
    if (got.every(x => x === got[0])) { ok++; if (/stopped/.test(got[0])) stopped++ } else differ ||= `${a}\n  ${b}\n    ${got.join('\n    ')}` }
  return differ || (stopped > 20 && stopped < 200 ? `${ok} agree` : `${ok} agree, but ${stopped} stopped`) }, '300 agree']);
extra.push(['x! on a record read from the store is an error that says why (compiled, as the loop runs it)', () => {
  const rec = LP.fromRecord('{"id":"rfi-1","status":"Open"}'); try { C.exec(C.load('r!'), C.scope(C.fields({ r: rec }), cup)); return 'ran' } catch (e) { return e.message } },
  'line 1: this record was read from the store, where its fields have no order, so ! has no last step to give: name the field you want (as in rfi status)']);
extra.push(['the library\'s words, faster underneath, give their Sprout definitions\' results: 400 random programs, prints and errors included', () => {
  const rand = (n => () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648)(5); let same = 0, errors = 0, differ = '';
  for (let t = 0; t < 400; t++) { const p = wordProgram(rand), a = go(p), b = goC(p); if (a === b) same++; else differ ||= `${p}\n    referee:  ${a}\n    compiled: ${b}`; if (/stopped/.test(a)) errors++ }
  return differ || `${same} same, ${errors} of them errors` }, '400 same, 18 of them errors']);
// has, without, group: random cells and keys, prints and errors included, the fast versions against the definitions (random
// numbers by mulberry32: the simple generator above cycles within a few programs here)
function pairsProgram(rand) {
  const r = n => Math.floor(rand() * n), name = () => ['"a"', '"b"', '"c"', '1', '2', '"x y"', 'true'][r(7)];
  const rec = () => '[' + [...new Set(Array.from({ length: r(4) }, () => 'abc'[r(3)]))].map(k => `${k} : ${r(3)}`).join(', ') + (rand() < .3 ? (r(2) ? ', ' : '') + r(9) : '') + ']';
  const xs = '[' + Array.from({ length: r(8) }, rec).join(', ') + ']', say = rand() < .5;
  const key = rand() < .2 ? '[i | [1]]' : rand() < .2 ? '[i | "x y"]' : `[i | ${say ? 'print i, ' : ''}${rand() < .4 ? 'if (i has "a") [fail "no a", 0], ' : ''}if (i has "b") [i b, "none"]]`;
  return [`${rec()} has ${name()}`, `${rec()} without ${name()}`, `${xs} group ${key}`, `${xs} group ${key} pairs each [k v | [k, v #count]]`, `${rec()} fields`][r(5)];
}
extra.push(['has, without and group, faster underneath, give their Sprout definitions\' results: 300 random programs, prints and errors included', () => {
  const rand = (a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 })(9); let same = 0, errors = 0, differ = '';
  for (let t = 0; t < 300; t++) { const p = pairsProgram(rand), a = go(p), b = goC(p); if (a === b) same++; else differ ||= `${p}\n    referee:  ${a}\n    compiled: ${b}`; if (/stopped/.test(a)) errors++ }
  return differ || `${same} same, ${errors} of them errors` }, '300 same, 65 of them errors']);
// genes (the owner, 06DEC2026: composable behaviours found by duck typing): ring 3 joins dated, ball-in-court and ranked
// onto the words every cell answers; any cell with the fields answers them
tests.push(
  ['a gene\'s words work on any cell with the fields: an RFI, a punch item, a submittal', '[[id : "rfi-004", due : "2027-04-12", status : "Open", court : "Designer", to : "Rui Costa"] is-late "2027-04-19", [id : "punch-01", due : "2027-04-20", status : "Open", trade : "Carpentry"] is-late "2027-04-19", [id : "sub-01", due : "2027-04-01", status : "Approved", reviewer : "Aiko Tanaka"] is-late "2027-04-19"]', '[true, false, false]'],
  ['… one ball for the three: by court for an RFI, by status for a punch item and a submittal', '[[court : "Designer", to : ""] ball, [court : "Owner"] ball, [status : "Open", trade : "Carpentry"] ball, [status : "Done", trade : "Carpentry"] ball, [status : "Submitted", reviewer : "Aiko Tanaka"] ball, [status : "Revise and resubmit", from : "org-05"] ball, [status : "Closed"] ball]', '["the designer", "the owner", "Carpentry", "us", "Aiko Tanaka", "org-05", ""]'],
  ['… inside a gene\'s word the fields are names, and so are the cells\' other words, on the same cell (rank reads closed-statuses)', '[[status : "Answered"] rank, [status : "Draft"] rank, [status : "Open", due : "a"] before [status : "Open", due : "b"]]', '[3, 2, true]'],
  ['… and a cell\'s own field comes first', '[ball : "mine", court : "Owner"] ball', 'mine'],
  ['a gene\'s word reading a field the cell lacks says which it needs and which the cell has', '[id : "rfi-9", title : "Stair nosing", status : "Open"] is-late "2027-04-19"', 'stopped: line 1: is-late needs a due field; this cell has id, title, status'],
  ['… through another word of the cells too (ball reads status when a cell has no court)', '[id : "submittal-9", title : "Joint sealants"] ball', 'stopped: line 1: ball needs a status field; this cell has id, title'],
  ['a page joins a gene onto its cells\' words; a cell outside that page answers nothing of it', 'loud : [shout : "{title}!"]\npage : [r | literal-cell : literal-cell .. loud, r shout]\n[page [title : "Pour"], [title : "Pour"] has "shout"]', '["Pour!", false]'],
  ['… there, without it, the word is no field of the cell', 'loud : [shout : "{title}!"]\npage : [r | literal-cell : literal-cell .. loud, r shout]\n[title : "Pour"] shout', 'stopped: line 3: [title : "Pour"] has no field shout: did you mean shown?'],
  ['two genes giving one word in a scope: the ordinary error of a name in both', 'a : [w : [x | 1]]\nb : [w : [x | 2]]\nliteral-cell : literal-cell .. a .. b', 'stopped: line 3: w is in both: change it in the second with w := …, or leave one out'],
  ['… and a gene giving a word the cells already answer', 'g : [count : [x | 0]]\nliteral-cell : literal-cell .. g', 'stopped: line 2: count is in both: change it in the second with count := …, or leave one out'],
  ['words written in literal-cell\'s own cell still see the cell whole, as cell, so a record\'s fields never break them', '[cell : 5, f : 7, 1, 2] each [x | x * 10]', '[10, 20]'],
);
tests.push(
  ['pairs: (numbered fields in order), then the rest by name', '[4, 5, x : 1, b : 2] pairs', '[[1, 4], [2, 5], ["b", 2], ["x", 1]]'],
  ['from-pairs: (back to a cell; a key must read as a name)', '[["status", "open"]] from-pairs status', 'open'],
  ['from-pairs: (a text that can\'t be a name is an error)', '[["a b", 1]] from-pairs', 'stopped: line 1: from-pairs: "a b" can\'t name a field (a text that reads as a name, or a whole number from 1)'],
  ['for k v in pairs, the Sprout way', 'rfi : [status : "open", due : 5]\nrfi pairs each [k v | "{k} is {v}"]', '["due is 5", "status is open"]'],
  ['has, fields, without', 'r : [a : 1, b : 2]\n[r has "a", r has "c", r fields, r without "a"]', '[true, false, ["a", "b"], [b : 2]]'],
  ['group: (one field per key), in the order keys first appear', '[[k : "n", v : 1], [k : "s", v : 2], [k : "n", v : 3]] group [i | i k] pairs each [k v | [k, v each [i | i v]]]', '[["n", [1, 3]], ["s", [2]]]'],
);
// ---- the held-brackets trial (owner, 06DEC2026): [ ]! = ( ), ~( ) = [ ], ~x = [x]; one memo rule with versions
const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
function heldSteps(rand, one) {   // a few steps: names made and changed, values, an error now and then (no effect: a held step may not send one); x is outside (one: a single value)
  const r = n => Math.floor(rand() * n), pick = a => a[r(a.length)], made = [];
  const val = (d = 0) => pick([() => String(r(9)), () => made.length ? pick(made) : '1', () => 'x', () => d < 2 ? `(${val(d + 1)} + ${val(d + 1)})` : '2',
    () => d < 2 ? `(${val(d + 1)} max 0)` : '3', () => rand() < .3 ? 'fail "broken"' : '4', () => d < 2 ? `[${val(d + 1)}, ${val(d + 1)}] ${1 + r(2)}` : '5'])();
  if (one) return val();
  const out = []; for (let k = 1, n = 1 + r(5); k <= n; k++) { const c = rand();
    if (c < .4) { out.push(`a${k} : ${val()}`); made.push(`a${k}`) } else if (c < .55 && made.length) { const m = pick(made), v = val(); out.push(`${m} := ${v === m ? v + ' + 1' : v}`) } else out.push(val()) }   // never a1 := a1, an error (problem 2)
  return out.join(', ');
}
extra.push(['[ ]! is ( ), ~( ) is [ ], ~x is [x]: 200 random programs agree (value, x afterwards, errors), compiled and on the referee', () => {
  const rand = seeded(20); let same = 0, errors = 0, differ = '';
  for (let k = 0; k < 200; k++) { const s = heldSteps(rand), e = heldSteps(rand, true);
    const forms = [`x : 7\nv : (${s})\n[v, x]`, `x : 7\nv : [${s}]!\n[v, x]`, `x : 7\nc : [${s}]\nv : c!\n[v, x]`, `x : 7\nc : ~(${s})\nv : c!\n[v, x]`];
    const fields = [`x : 7\ng : [z | ~f : ${e}, [f, f]]\ng 0`, `x : 7\nc : [f : ${e}]\n[c f, c f]`];   // ~f, a lazy name of a run, is a field held: [f]
    const a = forms.map(f => go(f)), b = forms.map(f => goC(f)), fa = fields.map(f => go(f)), fb = fields.map(f => goC(f));
    if ([...a, ...b].every(o => o === a[0]) && [...fa, ...fb].every(o => o === fa[0])) { same++; if (/stopped/.test(a[0])) errors++ }
    else differ ||= `${s} / ${e}\n    ${[...a, ...b, ...fa, ...fb].join('\n    ')}` }
  return differ || `${same} same, ${errors} stopped` }, '200 same, 61 stopped']);
const tally = E => E.scope(E.fields({ tally: E.word('tally', () => E.reworked.n) }), E === S ? up : cup);   // tally 0: how many held steps have been worked out
const counted = (E, src) => { out = []; try { const v = E.show(E.exec(E.load(src), tally(E)).last); return [...out, v].join(' | ') } catch (e) { return 'stopped: ' + e.message } };
extra.push(['the memo rule: settings font-size := 16, and everything that read it follows; nothing else is worked out again (compiled and on the referee)', () => {
  const src = 'settings : [font-size : 12, debug : false]\ntheme : [size : settings font-size, double : (size * 2), label : "size {settings font-size}", gap : (5 * 2)]\n' +
    't0 : tally 0\nn1 : ((theme double, theme label, theme gap, tally 0) - t0)\nn2 : ((theme double, theme label, theme gap, tally 0) - t0 - n1)\nsettings font-size := 16\n' +
    'n3 : ((theme double, theme label, theme gap, tally 0) - t0 - n1 - n2)\n[n2, n3, theme double, theme label, theme gap]';   // n1, the first reads, is 0 where the compiler worked them out as it made them
  return [counted(S, src), counted(C, src)].join(' · ') }, '[0, 3, 32, "size 16", 10] · [0, 3, 32, "size 16", 10]']);
extra.push(['the memo rule on 60 random cells: a setting changed, the fields that read it (or read one that did) worked out again, the rest kept; values as a cell made afresh (compiled and on the referee)', () => {
  const rand = seeded(7), r = n => Math.floor(rand() * n); let ok = 0, differ = '';
  for (let k = 0; k < 60; k++) {
    const n = 2 + r(6), deps = [], fs = [];
    for (let i = 1; i <= n; i++) { if (rand() < .2) { fs.push(`f${i} : ${r(9)}`); deps.push(null); continue }   // a literal: made straight away, never worked out
      const refs = Array.from({ length: 1 + r(2) }, () => rand() < .5 || i === 1 ? `s${1 + r(3)}` : `f${1 + r(i - 1)}`); fs.push(`f${i} : (${refs.join(' + ')} + ${r(5)})`);
      deps.push(new Set(refs.flatMap(x => x[0] === 's' ? [x] : [...(deps[+x.slice(1) - 1] ?? [])]))) }
    const ch = `s${1 + r(3)}`, all = Array.from({ length: n }, (_, i) => `c f${i + 1}`).join(', '), follow = deps.filter(d => d?.has(ch)).length;
    const src = `s1 : 1\ns2 : 2\ns3 : 3\nc : [${fs.join(', ')}]\nt0 : tally 0\nn1 : ((${all}, tally 0) - t0)\nn2 : ((${all}, tally 0) - t0 - n1)\n${ch} := 10\nn3 : ((${all}, tally 0) - t0 - n1 - n2)\n` +
      `d : [${fs.join(', ')}]\n[n2, n3, [${all}] = [${all.replace(/c f/g, 'd f')}]]`, want = `[0, ${follow}, true]`, a = counted(S, src), b = counted(C, src);
    if (a === want && b === want) ok++; else differ ||= `${src}\n    want ${want}; referee ${a}; compiled ${b}` }
  return differ || `${ok} kept and followed as they should` }, '60 kept and followed as they should']);
// a method's change going back (rfi close, no := written) is a new version of the name too: a cell made earlier follows it
tests.push(['a cell made before a method changes a name it read follows the change, as with :=', 'go : [z | r : [n : 1, bump : [n := (n + 1)], by : [k | n := (n + k)]], c : [a : (r n * 2), b : (a + 1), k : 5], r bump, r by 3, [c a, c b, c k, r n]]\ngo 0', '[10, 11, 5, 5]'],
  ['… and on a page', 'r : [n : 1, bump : [n := (n + 1)]]\nc : [a : (r n * 2), d : [r n]]\nr bump\n[c a, c d 1]', '[4, 2]']);
extra.push(['the random cells made before methods change what they read, then read: 100 programs agree, compiled and on the referee', () => {
  const rand = seeded(9), r = n => Math.floor(rand() * n); let same = 0, differ = '';
  for (let k = 0; k < 100; k++) {
    const fs = []; for (let i = 1, n = 1 + r(5); i <= n; i++) fs.push(`f${i} : ${[() => `r n * ${1 + r(3)}`, () => i > 1 ? `f${1 + r(i - 1)} + ${r(5)}` : '7', () => String(r(9)), () => `[r n, ${r(4)}] ${1 + r(2)}`][r(4)]()}`);
    const sends = Array.from({ length: r(3) }, () => rand() < .5 ? 'r bump' : `r by ${1 + r(4)}`), reads = fs.map((_, i) => `c f${i + 1}`).join(', ');
    const src = `go : [z | r : [n : ${r(5)}, bump : [n := n + 1], by : [k | n := n + k]], c : [${fs.join(', ')}], ${[...sends, `[${reads}, r n]`].join(', ')}]\ngo 0`, a = go(src), b = goC(src);
    if (a === b) same++; else differ ||= `${src}\n    referee: ${a}\n    compiled: ${b}` }
  return differ || `${same} same` }, '100 same']);
extra.push(['a held step with an effect runs at most once a turn, even when a name it read changes; in the next turn it follows (compiled and on the referee)', () => [S, C].map(E => {
  const sent = [], was = E.hooks.effect; E.hooks.effect = e => (sent.push(E.show(e.cell)), true);
  const ping = E === S ? S.word('ping', function* (l, m) { return yield { effect: 'ping', cell: m } }) : C.word('ping', (l, m) => C.effect({ effect: 'ping', cell: m }));
  try { const r = E.exec(E.load('s : 1\nc : [a : (ping s, s * 2)]\nr1 : c a\ns := 5\nr2 : c a\n[r1, r2]'), E.scope(E.fields({ ping }), E === S ? up : cup)), v = E.show(r.last), c = r.cell.f.get('c').v;
    const same = E.show(E.get(c, 'a')); E.turn(); return [v, same, E.show(E.get(c, 'a')), 'sent ' + sent.join(', ')].join(' | ') } finally { E.hooks.effect = was } }).join(' · '),
  '[2, 2] | 2 | 10 | sent 1, 5 · [2, 2] | 2 | 10 | sent 1, 5']);
extra.push(['the compiled pause fuzzer on the example pages: paused between every step, the same cell as the referee\'s', () => {
  const vt = readFileSync(new URL('../host/view.sp', import.meta.url), 'utf8');
  const sv = S.scope(S.exec(S.load(vt, 'view'), up).cell, up), cv = C.scope(C.exec(C.load(vt, 'view'), cup).cell, cup);
  const withSave = (E, sc, w) => { const c = E.fields({ 'literal-text': E.join.host((E === S ? SL : CL).kind('literal-text'), E.fields({ save: w })) }); return E.scope(c, sc) };
  const ss = withSave(S, sv, S.word('save', function* (k, c) { return yield { effect: 'save', cell: c, kind: k } })), cs = withSave(C, cv, C.word('save', (k, c) => C.effect({ effect: 'save', cell: c, kind: k })));
  return ['../editor/pages/counter.sp', '../editor/pages/punch-list.sp'].map(f => { const src = readFileSync(new URL(f, import.meta.url), 'utf8');
    S.hooks.effect = () => true; const ref = S.show(S.exec(S.load(src), ss).cell, 1, 1), was = C.hooks.effect; C.hooks.effect = () => true; S.hooks.effect = null;   // shown: its held steps read, their effects given true
    try { const r = C.openFile(C.load(src), cs); while (!C.advance(r, () => false)); return C.show({ f: r.s.names }, 1, 1) === ref } finally { C.hooks.effect = was } }).join() }, 'true,true']);
extra.push(['the compiled pause fuzzer on the editor page: paused between every step, the same cell as the referee\'s', () => {
  const src = readFileSync(new URL('../editor/editor.sp', import.meta.url), 'utf8'), vt = readFileSync(new URL('../host/view.sp', import.meta.url), 'utf8');
  S.hooks.effect = () => true; const ref = S.show(S.exec(S.load(src), sref).cell, 1, 1); S.hooks.effect = null;
  const cv = C.scope(C.exec(C.load(vt, 'view'), cup).cell, cup);   // the host's words, here: (check gives the referee)'s check, as values
  const words = C.fields({ check: C.word('check', (l, m) => { const r = C.fromJS(C.toJS(W.check(m))); C.define(r, 'page', C.fields({})); return r }), 'check-typed': C.word('check-typed', (l, m) => { const r = C.fromJS(C.toJS(W.check(m, true))); C.define(r, 'page', C.fields({})); return r }),
    guard: C.word('guard', (l, m) => { try { const r = C.fields({ ok: true, errors: C.list([]) }); C.define(r, 'value', C.call(m.f.get(1).v, m.f.get(2).v, cv)); return r } catch (e) { return C.fromJS({ ok: false, errors: [e.message] }) } }),
    'literal-cell': C.join.host(CL.kind('literal-cell'), C.fields({ draft: C.word('draft', c => C.effect({ effect: 'draft', cell: c }), { now: true }) })) });
  const was = C.hooks.effect; C.hooks.effect = () => true;
  try { const r = C.openFile(C.load(src), C.scope(words, cv)); let steps = 0; while (!C.advance(r, () => false)) steps++; return [C.show({ f: r.s.names }, 1, 1) === ref, steps > 20].join() } finally { C.hooks.effect = was } }, 'true,true']);
// every app's tests cell (each step a check of its update and draw, true when it holds), on both engines, with the view
// words and save as the host has them (its effects not carried out); the site suite then opens it, does its main action
// and checks it was saved
const appScope = (E, lib, L) => { const v = E.scope(E.exec(E.load(read('../host/view.sp'), 'view'), lib).cell, lib);
  const save = E === S ? S.word('save', function* (k, c) { return yield { effect: 'save', cell: c, kind: k } }) : C.word('save', (k, c) => C.effect({ effect: 'save', cell: c, kind: k }));
  const later = E === S ? S.word('later', function* (c) { return yield { effect: 'later', cell: c } }, { now: true }) : C.word('later', c => C.effect({ effect: 'later', cell: c }), { now: true });
  const made = E.exec(E.load(read('../apps/made-up.sp'), 'made-up'), lib).cell;   // the made-up project, as the host reads it
  return E.scope(E.fields({ 'made-up': made, 'literal-text': E.join.host(L.kind('literal-text'), E.fields({ save })), 'literal-cell': E.join.host(L.kind('literal-cell'), E.fields({ later })) }), v) };
const appTests = (E, sc, src) => { const page = E.exec(E.load(src), sc, { effect: () => true }).cell, t = E.get(page, 'tests', sc);
  if (!E.isCell(t) || !E.count(t.f)) return 'no tests cell'; const bad = []; for (let k = 1; k <= E.count(t.f); k++) if (t.f.get(k).v !== true) bad.push(`step ${k} gives ${E.show(t.f.get(k).v, 1)}`);
  return bad.length ? bad.join('; ') : `${E.count(t.f)} true` };
for (const f of APPS) extra.push([`the app ${f.slice(3)}: every step of its tests cell gives true, on the referee and compiled`, () => { const src = read(f), was = C.hooks.effect; C.hooks.effect = S.hooks.effect = () => true;   // a page's held steps may send effects when its tests read them
  try { const a = appTests(S, appScope(S, up, SL), src), b = appTests(C, appScope(C, cup, CL), src); return a === b && /^\d+ true$/.test(a) ? 'all true' : `referee: ${a} | compiled: ${b}` } finally { C.hooks.effect = was; S.hooks.effect = null } }, 'all true']);
extra.push(['the pause fuzzer on the pages: each page file paused before every step gives the same cell', () => {
  return ['../editor/pages/counter.sp', '../editor/pages/punch-list.sp', '../editor/editor.sp'].map(f => { const src = readFileSync(new URL(f, import.meta.url), 'utf8');
    const run = pause => { S.hooks.pause = pause; S.hooks.effect = () => true; try { return S.show(S.exec(S.load(src), sref).cell, 1, 1) } finally { S.hooks.pause = S.hooks.effect = null } };
    return run(null) === run(() => true) }).join() }, 'true,true,true']);
// the numbers strategy wasm (wasm.js): random numeric programs, and the real work, each a cell a page's step sends its
// message to; the referee's results, with how many ran in WebAssembly, stopped there (done again in JavaScript) or were
// declined (outside the subset)
function numProgram(rand) {
  const r = n => Math.floor(rand() * n), pick = a => a[r(a.length)], nums = ['xs'], ns = ['n'], wild = rand() < .3;   // wild: with pieces outside the subset (=, text, keep)
  const lit = () => pick(['0', '1', '2', '3', '-1', '0.5', '7', '-2.25', '10', '0.1']);
  const num = (d = 0) => { const a = () => d > 2 ? pick([lit(), pick(ns)]) : num(d + 1);
    return pick([lit, () => pick(ns), () => pick(ns), () => `(${a()} ${pick(['+', '-', '*', '/'])} ${a()})`, () => `(${a()} ${pick(['max', 'min', 'mod'])} ${a()})`, () => `(${a()} floor)`,
      () => `(${pick(nums)} #count)`, () => `(${pick(nums)} count)`, () => `(${pick(nums)} last)`, () => `(${pick(nums)} ${pick(['1', '2', '4', pick(ns), '1.5'])})`,
      () => `(${pick(nums)} fold [${a()}, [a b | a ${pick(['+', 'max', '*'])} b]])`, () => `if (${a()} ${pick(['<', '>', '<=', '>='])} ${a()}) [${a()}, ${a()}]`,
      () => `((${a()}) ${pick(['=', '!='])} (${a()}) match [true, 1, any, 2])`, () => `("t{${a()}}" count)`].slice(0, wild ? 14 : 12))() };
  const list = (d = 0) => pick([() => pick(nums), () => `(${r(6)} times [i | i ${pick(['+', '*', '-'])} ${num(2)}])`, () => `(${pick(nums)} each [x | x ${pick(['*', '+', 'mod'])} ${num(2)}])`,
    () => `(${pick(nums)} .. [${num(2)}, ${num(2)}])`, () => `(${pick(nums)} .. ${d > 1 ? pick(nums) : list(d + 1)})`, () => `[${num(2)}]`, () => '[]',
    () => `(${pick(nums)} fold [[], [acc x | acc .. [x ${pick(['+', '*'])} ${num(2)}]]])`, () => `(${pick(nums)} keep [x | x > 1])`].slice(0, wild ? 9 : 8))();
  const steps = [];
  for (let k = 1; k < 2 + r(5); k++) { if (rand() < .5) { steps.push(`l${k} : ${list()}`); nums.push(`l${k}`) } else { steps.push(`v${k} : ${num()}`); ns.push(`v${k}`) } }
  steps.push(rand() < .5 ? list() : num());
  const xs = '[' + Array.from({ length: r(8) }, () => pick(['1', '2', '3', '0.5', '-4', '9', '2.5'])).join(', ') + ']';
  return `go : [xs n |\n  ${steps.join('\n  ')}\n]\ngo [${xs}, ${pick(['2', '3', '0', '1.5', '-1'])}]`;
}
const inWasm = f => { const was = { ...WA.stats }; const got = H.under({ ...H.DEFAULT, numbers: 'wasm' }, f); return [got, ['ran', 'trapped', 'declined'].map(k => WA.stats[k] - was[k])] };
extra.push(['the numbers strategy wasm gives the referee\'s results: 300 random numeric programs, errors included', () => {
  const rand = (a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 })(21);
  let same = 0, differ = '', errors = 0; const tally = [0, 0, 0];
  for (let t = 0; t < 300; t++) { const p = numProgram(rand), a = go(p), [b, k] = inWasm(() => goC(p)); k.forEach((x, j) => tally[j] += x);
    if (a === b) same++; else differ ||= `${p}\n    referee: ${a}\n    wasm:    ${b}`; if (/stopped/.test(a)) errors++ }
  return differ || `${same} same, ${errors} of them errors; ${tally[0]} ran in WebAssembly, ${tally[1]} stopped there, ${tally[2]} declined` }, '300 same, 124 of them errors; 90 ran in WebAssembly, 44 stopped there, 60 declined']);
extra.push(['the numbers strategy wasm: dividing by zero and mod 0 stop in WebAssembly, and JavaScript gives the referee\'s error at its line', () =>
  ['go : [xs n |\n  t : (xs fold [0, [a b | a + b]])\n  t / n\n]\ngo [[1, 2], 0]', 'go : [xs n |\n  xs each [x | x mod n]\n]\ngo [[1, 2], 0]'].map(p => { const a = go(p), [b, k] = inWasm(() => goC(p));
    return a === b && k[1] === 1 ? a : `referee: ${a} · wasm: ${b} · ${k}` }).join(' | '),
  'stopped: line 3: 3 / 0: dividing by zero has no answer. Check the divisor first: if (days = 0) [none, cost / days] | stopped: line 2: 1 mod 0: dividing by zero has no answer. Check the divisor first: if (n = 0) [none, x mod n]']);
extra.push(['the numbers strategy wasm runs an uncertain number\'s draws and its arithmetic, and gives the referee\'s samples', () => {
  const p = 'a : (tri [8, 10, 16] named "pour")\nb : (pert [3, 5, 9] named "cure")\n(a + b * a - 2 max b) samples fold [0, [s x | s + x]]', a = go(p), [b, k] = inWasm(() => goC(p));
  return a === b && k[0] >= 5 && !k[1] ? 'the same, in WebAssembly' : `referee: ${a} · wasm: ${b} · ${k}` }, 'the same, in WebAssembly']);
extra.push(['the numbers strategy wasm: too big and a square root of a negative stop in WebAssembly, and JavaScript gives the referee\'s error at its line', () =>
  ['go : [xs n |\n  xs fold [0, [a b | a + (b * n * n * n * n)]]\n]\ngo [[1, 2], 1' + '0'.repeat(80) + ']', 'go : [xs n |\n  xs each [x | x - n sqrt]\n]\ngo [[1, 2], 5]'].map(p => { const a = go(p), [b, k] = inWasm(() => goC(p));
    return a === b && k[1] === 1 ? a : `referee: ${a} · wasm: ${b} · ${k}` }).join(' | '),
  'stopped: line 2: 1e+240 * 1e+80: the answer, about 10^320, is too big to hold (the largest is about 10^308). Count in a bigger unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first | stopped: line 2: -4 sqrt: a negative number has no square root here. Check it first: if (x < 0) [none, x sqrt]']);
const W5 = await import('../perf-real.js'), works = [
  ['the forward pass, 200 activities', W5.cpm2, 'acts', JSON.stringify(W5.activities(200)).replace(/"(\w+)":/g, '$1 : ').replace(/[{}]/g, m => m === '{' ? '[' : ']')],
  ['02\'s forward pass, inside a cell', read('../experiments/02-critical-path.sp').split('\n#forward')[0].replace('n : 2000', 'n : 200') + '\ngo : [ps | ef : (activities fold [[], [acc a | acc .. [(max-of [a preds each [p | acc p], 0]) + (a dur)]]]), ef fold [0, [m x | m max x]]]\ngo 1'],
  ['11\'s Monte Carlo, 20 runs', read('../experiments/11-monte-carlo.sp').split('\nruns :')[0] + '\ngo : [runs | runs times [r | one-run r] fold [0, [s x | s + x]]]\ngo 20'],
  ['a sum over 2,000 numbers', 'go : [xs | xs fold [0, [a b | a + b]]]', 'xs', `[${Array.from({ length: 2000 }, (_, i) => (i * 7919 % 1000) / 8).join(', ')}]`],
];
extra.push(['the numbers strategy wasm gives the referee\'s results on the forward pass, 02, 11 and a sum, each in WebAssembly', () => works.map(([what, src, name, data]) => {
  const p = name ? `${src}\n${name} : ${data}\ngo ${name}` : src, a = go(p), [b, k] = inWasm(() => goC(p));
  return a === b && k[0] === 1 ? 'same' : `${what}: ${a.slice(0, 40)} · ${b.slice(0, 40)} · ${k}` }).join(), 'same,same,same,same']);
// the schedule's core (ring 3): random networks with lags, start to start and PERT, on the referee, compiled (every set of
// strategies, below) and with the numbers strategy wasm, which runs the forward and backward passes and the runs
function netProgram(rand) {
  const n = 3 + Math.floor(rand() * 6), ids = Array.from({ length: n }, (_, i) => `t-${i + 1}`), q = s => `"${s}"`;
  const acts = ids.map((id, i) => { const earlier = ids.slice(0, i), some = () => earlier.filter(() => rand() < 0.35), after = some(), wth = some().filter(x => !after.includes(x)), lagged = [...after, ...wth].filter(() => rand() < 0.4);
    const days = rand() < 0.15 ? 0 : 1 + Math.floor(rand() * 8), done = [0, 0, 0, 0, 100, 50][Math.floor(rand() * 6)];
    return `[id : ${q(id)}, start : ${q(`2027-04-${String(12 + Math.floor(rand() * 14)).padStart(2, '0')}`)}, days : ${days}, low : ${Math.max(0, days - 2)}, high : ${days + Math.floor(rand() * 5)}${rand() < 0.06 ? ', curve : "pert"' : ''}${done ? `, done : ${done}` : ''}, after : [${after.map(q)}], with : [${wth.map(q)}], lag : [${lagged.map(x => `${x} : ${Math.floor(rand() * 4) - 1}`)}]]` });
  return `acts : [${acts.sort(() => rand() - 0.5).join(', ')}]\nnet : network [acts, weekdays, "2027-04-19"]\nds : (net acts each [a | length [a, a likely, 0]])\nes : early-starts [net acts, ds]\nend : finish-of [es, ds]\nls : late-starts [net acts, ds, end]\nd : draws ${1 + Math.floor(rand() * 9)}\nmc : monte-carlo [net acts, net risks, 6, d]\n[es, ls, end, mc, schedule net finish]`;
}
extra.push(['the schedule\'s core: 30 random networks (lags, start to start, PERT, done and started) give the referee\'s dates, floats and runs, as built and in WebAssembly', () => {
  const rand = (a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 })(33);
  let same = 0, differ = '', inW = 0;
  for (let t = 0; t < 30; t++) { const p = netProgram(rand), a = go(p), b = goC(p), [c, k] = inWasm(() => goC(p)); inW += k[0];
    if (a === b && b === c && !/stopped/.test(a)) same++; else differ ||= `${p}\n    referee:  ${a}\n    compiled: ${b}\n    wasm:     ${c}` }
  return differ || `${same} same; ${inW} runs in WebAssembly` }, '30 same; 287 runs in WebAssembly']);
// a library word reached from inside another (forecast's monte-carlo and risk-costs, network's levels-pass) runs in WebAssembly too
extra.push(['forecast runs its Monte Carlo in WebAssembly, inside the library, and gives the referee\'s P50, P80 and runs', () => {
  const rand = (a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 })(5);
  let same = 0, differ = '';
  for (let t = 0; t < 10; t++) { const p = netProgram(rand).split('\nds :')[0] + '\nfc : [n | forecast [n, 40, draws 3]]\nfc net';
    const ran = q => { const was = WA.stats.ran; let b; H.under({ ...H.DEFAULT, numbers: 'wasm' }, () => { b = goC(q) }); return [b, WA.stats.ran - was] };
    const a = go(p), [b, k] = ran(p), [, k0] = ran(p.replace(/fc net$/, 'net ids'));   // the runs: one more in WebAssembly than the network alone
    if (a === b && k === k0 + 2 && !/stopped/.test(a)) same++; else differ ||= `${p}\n    referee: ${a}\n    wasm:    ${b} (${k} in WebAssembly, ${k0} without the runs and their costs)` }
  return differ || `${same} same` }, '10 same']);
// …and against 1.0's engine (2/schedule-parity.js): the calendar, every project of the demo data, random networks, seeded runs
const SP = await import('../schedule-parity.js'), par = SP.parity(f => read('../' + f), { dates: 300, random: 4, runs: 60, size: 25 }), par2 = await par.more();
extra.push(['the schedule\'s core gives 1.0\'s engine\'s working days, dates, floats and seeded P50 and P80', () => par.ok && par2.ok ? 'the same' : [...par.text, ...par2.text].join(' | '), 'the same']);
// Xtrůd 2.0 (2/lab/xtrud2/): reference parts against the maths, and faces named by what made them (decision 109)
const XA = await import('../lab/xtrud2/accuracy.js'), XB = await import('../lab/xtrud2/build.js'), XL = await import('../lab/lab.js');
const xacc = await XA.accuracy(), xS = await XL.sprout(), xwords = read('../lab/xtrud2/words.sp'), xbracket = read('../lab/xtrud2/bracket.sp');
// where a named face lies: its box, rounded to 0.1 mm, or the error the build gave
const xface = async (src, face) => { try { const p = (await XB.build(XB.treeOf(xS, xwords, src))).parts[0], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  p.names.forEach((n, t) => { if (n === face) for (let k = 0; k < 3; k++) { const v = p.mesh.tri[t * 3 + k]; for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p.mesh.pos[v * 3 + j]); hi[j] = Math.max(hi[j], p.mesh.pos[v * 3 + j]) } } });
  return lo[0] > hi[0] ? 'no ' + face : lo.map((v, j) => `${+v.toFixed(1)}..${+hi[j].toFixed(1)}`).join(' ') } catch (e) { return e.message } };
const xslots = n => `plate : named [box [100, 40, 10], "plate"]\nslot : named [at [box [6, 20, 12], [10, 10, -1]], "slot"]\nmodel : fillet [subtract [plate, row [slot, ${n}, [20, 0, 0]]], 1, [["slot-3.left", "plate.top"]]]`;
const xnamed = [await xface(xbracket, 'fillet-2.face'), await xface(xbracket.replace('leg : 80', 'leg : 100').replace('thickness : 8', 'thickness : 10'), 'fillet-2.face'),
  await xface(xbracket.replace('leg : 80', 'leg : 100'), 'fillet-1.face'), await xface(xslots(4), 'fillet.face'), await xface(xslots(6), 'fillet.face'), await xface(xslots(2), 'fillet.face')];
extra.push(['Xtrůd 2.0: the box, cylinder, bracket, spool and rack give the exact volume, area and centre of mass, within each part\'s tolerance', () =>
  xacc.filter(r => !r.ok).map(r => `${r.id}: volume ${r.volume}, area ${r.area}, centre ${r.centre} mm off`).join('; ') || xacc.map(r => r.id).join(', '), 'box, cylinder, bracket, spool, rack']);
extra.push(['Xtrůd 2.0: a fillet named by its faces stays on its edge when the leg and the plate change; a hole count that drops its face says so', () => xnamed.join(' | '),
  '77..80 5..8 0..60 | 97..100 7..10 0..60 | 0..4 0..4 0..60 | 49..50 10..30 9..10 | 49..50 10..30 9..10 | fillet: nothing called slot-3 is left; there are plate, slot-1, slot-2']);
extra.push(['the compiled engine\'s fast versions of library words (FAST) each match a library word\'s text, so a rewrite of the library can\'t quietly lose one (batch 1 of the design lost fold\'s: PATH opened in 200 s)', () => {
  const texts = new Set(), walk = c => { for (const it of c.items) for (const t of it.chain) if (t.c) { if (t.c.text) texts.add(t.c.text); walk(t.c) } };
  for (const f of ['lib.sp', 'ext.sp', 'batteries.sp']) walk(S.load(read(f), f));
  const keys = [...read('compile.js').matchAll(/^  '(\[.*?)'\(s/gm)].map(m => m[1].replace(/\\'/g, "'"));
  return keys.filter(k => !texts.has(k)).map(k => k.slice(0, 25)).join(' | ') || 'all match' }, 'all match']);
extra.push(['a bare uncertain number shown in a view shows its range, never one figure (the owner, 12DEC2026; the worker\'s view for the tab)', () => {
  const v = C.exec(C.load('label (sampled [20.04, 21, 22.38, 19, 25])'), W.scopeUp()).last; return W.viewOf(v, '', new Map(), new Map()).text }, '21 to 25 (P50 to P80)']);
for (const [name, src, want, bare] of tests) { const got = go(src, bare), gotC = goC(src, bare); ran++;
  if (got !== want) { failed++; console.log(`FAIL ${name}\n  want: ${want}\n  got:  ${got}`) }
  else if (gotC !== want) { failed++; console.log(`FAIL (compiled) ${name}\n  want: ${want}\n  got:  ${gotC}`) } }
for (const [name, f, want] of extra) { let got; try { got = f() } catch (e) { got = 'threw: ' + e.message } ran++; if (got !== want) { failed++; console.log(`FAIL ${name}\n  want: ${want}\n  got:  ${got}`) } }
// the strategies: every program, and every test of the compiled code, again under each set (node tests.js all: every combination)
// --shipped-only explicitly runs all normal checks but omits the alternate-strategy replay.
if (!process.argv.includes('--shipped-only')) {
extra.push(['every set of strategies gives the referee\'s answers', () => { let bad = '', k = 0;
  for (const set of H.sets(process.argv[2] !== 'all').slice(1)) { k++; H.under(set, () => {
    for (const [name, src, want, bare] of tests) { const got = goC(src, bare); if (got !== want) bad ||= `${H.label(set)}: ${name}: ${got}` }
    for (const [name, f, want] of extra.filter(x => /compiled|faster underneath/.test(x[0]))) { let got; try { got = f() } catch (e) { got = 'threw: ' + e.message } if (got !== want) bad ||= `${H.label(set)}: ${name}: ${got}` } }) }
  return bad || `${k} sets` }, `${H.sets(process.argv[2] !== 'all').length - 1} sets`]);
{ const [name, f, want] = extra.at(-1); const got = f(); ran++; if (got !== want) { failed++; console.log(`FAIL ${name}\n  want: ${want}\n  got:  ${got}`) } }
} else console.log('Alternate-strategy replay omitted (--shipped-only)');
const n = tests.length + extra.length;
if (ran !== n) { failed++; console.log(`FAIL only ${ran} of ${n} tests ran`) }
console.log(failed ? `${failed} failed of ${n} (${ran} ran)` : `all ${n} passed (${ran} ran), ${examples.size} of them the examples in the library's notes`);
process.exitCode = failed ? 1 : 0;
