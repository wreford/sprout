// The compiler's shortcuts give the same answers as the plain way: node tests/optimize.js
// Every program here runs three times, each time in a Node of its own (so lints and misses are counted the same way):
// with fast paths off (Sprout's fastPaths(false)), on (the default), and on with the shortcuts kept on the shelf
// (directCalls(true)); the answers, the printed lines and the log must match. The hand-written programs cover the edge cases; 200 more are made at random from a small grammar.
const path = require("path"), { execFileSync } = require("child_process");
const S = require(path.join(__dirname, "../sprout3.js"));

const CASES = {
  // a cell that calls itself last, with one value per input, runs as a loop
  "loop: sum of squares": `sq : [n t | n = 0 [t] else [sq [n - 1, t + (n * n)]]]\nr : sq [1000, 0]`,
  "loop: a million steps in flat stack": `spin : [n acc | n = 0 [acc] else [spin [n - 1, acc + 1]]]\nr : spin [1000000, 0]`,
  "loop: a cell made in a step keeps that step's inputs": `f : [n acc | n = 0 [acc] else [f [n - 1, acc .. [[k | k + n]]]]]\nr : f [3, []] collect [c | c 10]`,
  "loop: three inputs": `f : [a b c | a = 0 [[a, b, c]] else [f [a - 1, b + a, c * 2]]]\nr : f [5, 0, 1]`,
  "loop: fewer values than inputs (not a loop)": `f : [a b c | a = 0 [b + c] else [f [a - 1, b + 1]]]\nr : f [3, 0, 7]`,
  "loop: a default input": `f : [n t : 5 | n = 0 [t] else [f [n - 1, t + 1]]]\nr : f [3]`,
  "loop: prints in order": `f : [n t | n = 0 [t] else [print "step [n]", f [n - 1, t + n]]]\nr : f [3, 0]`,
  "loop: fields and a body": `f : [n t | k : 2\n  n = 0 [t] else [f [n - 1, t + k]]]\nr : f [4, 1]\nk2 : f k`,
  "loop: through a name of the same cell": `f : [n t | n = 0 [t] else [f [n - 1, t + 1]]]\ng : f\nr : g [10, 0]`,
  "loop: inside a module": `m :\n  f : [n acc | n = 0 [acc] else [f [n - 1, acc + 1]]]\nr : m f [5, 2]`,
  "loop: a recursion that isn't last": `fib : [n | n < 2 [n] else [fib (n - 1) + (fib (n - 2))]]\nr : fib 15`,
  "loop: two cells that call each other": `ev : [n z | n = 0 [true] else [od [n - 1, z]]]\nod : [n z | n = 0 [false] else [ev [n - 1, z]]]\nr : ev [1001, 0]`,
  "loop: a step that misses reports its line": `f : [n t | n = 0 [print (t nope), t] else [f [n - 1, t + 1]]]\nr : f [2, 0]`,
  // a cell given to a method that takes a value is written once
  "method: fold": `xs : [1, 2, 3]\nr : xs fold [0, [t a | t + a]]`,
  "method: nested folds": `xs : [1, 2, 3]\nr : xs fold [0, [t a | t + (xs fold [0, [u b | u + (a * b)]])]]`,
  "method: times prints in order": `r : 3 times [print "x"]`,
  "method: a field named like a method, holding true": `rec : [fold : true]\nr : rec fold [5]`,
  "method: a field named like a method, holding false": `rec : [fold : false]\nr : rec fold [5] else 9`,
  "method: else after it": `xs : [1, 2]\nr : xs keep [x | x > 5] else [0]`,
  // a cell of parts whose last part is one plain term runs from its slots
  "parts: run, effects once each time": `p : [print "a", 2]\nr : p !\nr2 : p !`,
  "parts: a part read without running the rest": `q : [print "b", 3]\nr : q @ 2`,
  "parts: a cell last": `p : [print "c", [x | x + 1]]\nr : (p !) 4`,
  "parts: a name last": `k : 7\np : [print "d", k]\nr : p !`,
  "parts: a miss in a part keeps its line": `p : [nope, 1]\nr : p !`,
  // on the shelf, off by default: f x, where f is a cell of one input and no fields, gives f x straight away
  "call: a word": `h : [x | x * 2 + 1]\nn : 4\nr : h n`,
  "call: text": `h : [x | x .. "!"]\nw : "hi"\nr : h w`,
  "call: a cell with a field of the same name (not shortened)": `h : [x | n : 100\n  x + 1]\nn : 4\nr : h n`,
  "call: a method's name": `h : [x | x]\nfirst : 5\nr : h first`,
  "call: shadowed by a local name": `h : [x | x * 2]\nr : [h | h n] [n : 3]`,
  "call: a miss inside reports its line": `h : [x | x + nope]\nn : 1\nr : h n`,
  "call: last in a loop": `step : [n | n - 1]\ncount : [n | n < 1 ["done"] else [count (step n)]]\nr : count 5000`,
  "call: lazy input not forced": `h : [x | 1]\nslow : [print "forced", 2]\nr : h slow`,
};

// the random programs: numbers, names worked out earlier, arithmetic, small cells and calls, loops, folds, records,
// tests, text and prints; every name is bound before it is used, and every loop counts down from a small number
function program(seed) {
  let s = seed >>> 0; const rand = n => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s % n; };
  const pick = xs => xs[rand(xs.length)], nums = [], lines = [], cells = [], loops = [];
  const atom = () => nums.length && rand(2) ? pick(nums) : String(rand(10));
  const expr = depth => {
    const k = depth > 2 ? 0 : rand(9);
    if (k < 3) return atom();
    if (k < 5) return "(" + expr(depth + 1) + " " + pick(["+", "-", "*"]) + " " + expr(depth + 1) + ")";
    if (k === 5 && cells.length) return "(" + pick(cells) + " " + (nums.length ? pick(nums) : "(" + atom() + ")") + ")";
    if (k === 6 && loops.length) return "(" + pick(loops) + " [" + rand(30) + ", " + atom() + "])";
    if (k === 7) return "(range " + (1 + rand(20)) + " fold [" + atom() + ", [t a | t + (a * " + atom() + ")]])";
    return "(" + atom() + " < " + atom() + " [" + expr(depth + 1) + "] else [" + expr(depth + 1) + "])";
  };
  for (let i = 0; i < 4 + rand(6); i++) {
    const name = "v" + i, k = rand(8);
    if (k === 0) { lines.push(`h${i} : [x | x * ${atom()} + ${rand(5)}]`); cells.push("h" + i); continue; }
    if (k === 1) { lines.push(`l${i} : [n t | n < 1 [t] else [l${i} [n - 1, t + (n * ${rand(4)})]]]`); loops.push("l" + i); continue; }
    if (k === 2) { lines.push(`${name} : [w : ${expr(1)}, d : ${expr(1)}] d`); nums.push(name); continue; }
    if (k === 3) { lines.push(`${name} : range ${1 + rand(5)} collect [a | a + ${atom()}] fold [0, [t a | t + (range a fold [0, [u b | u + b]])]]`); nums.push(name); continue; }
    if (k === 4) { lines.push(`${name} : [print "at ${name}", ${expr(1)}] !`); nums.push(name); continue; }
    if (k === 5) { lines.push(`${name} : "${name} is [${expr(1)}]"`); continue; }
    lines.push(`${name} : ${expr(0)}`); nums.push(name);
  }
  return lines.join("\n");
}
const RANDOM = 200, programs = { ...CASES };
for (let i = 1; i <= RANDOM; i++) programs["random " + i] = program(i * 7919);

if (process.argv[2] === "run") {
  // one side: every program's fields, prints and log, as JSON
  S.fastPaths(process.argv[3] !== "off"); S.directCalls(process.argv[3] === "shelf");
  const out = {};
  for (const [name, src] of Object.entries(programs)) {
    const said = []; S.setLog(m => said.push("log " + m)); S.setOut(m => said.push("out " + m));
    try { const cell = S.load(src); for (const f of cell.fieldNames()) said.push(f + " = " + S.format(cell.field(f))); }
    catch (e) { said.push("error " + S.errorText(e)); }
    out[name] = said;
  }
  console.log(JSON.stringify(out));
  process.exit(0);
}

let pass = 0, fail = 0;
const ok = (name, cond, detail) => { if (cond) pass++; else fail++; if (!cond || !/random/.test(name)) console.log((cond ? "ok   " : "FAIL ") + name + (cond || detail === undefined ? "" : "  " + JSON.stringify(detail))); };
const side = on => JSON.parse(execFileSync(process.execPath, [__filename, "run", on], { maxBuffer: 1 << 26 }).toString());
const off = side("off"), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const mode of ["on", "shelf"]) {
  const on = side(mode);
  for (const name of Object.keys(programs)) ok(mode + ": " + name, same(on[name], off[name]), { [mode]: on[name], off: off[name] });
  console.log(`ok   ${mode}: ${RANDOM} random programs, the same as off (${Object.keys(programs).filter(n => n.startsWith("random") && same(on[n], off[n])).length} of ${RANDOM})`);
}

// and the shortcuts are taken: what each one should leave in the code it writes
const code = (src, fast, shelf) => { S.fastPaths(fast); S.directCalls(!!shelf); try { return S.compile(src, new Set(Object.keys(S.globals))).code; } finally { S.fastPaths(true); S.directCalls(false); } };
ok("shortcut taken: a loop goes round in place", /LOOP/.test(code(CASES["loop: sum of squares"], true)) && !/LOOP/.test(code(CASES["loop: sum of squares"], false)));
ok("shortcut not taken: fewer values than inputs", !/LOOP/.test(code(CASES["loop: fewer values than inputs (not a loop)"], true)));
const nest = d => { let body = "1"; for (let k = d; k >= 1; k--) body = `xs fold [0, [t${k} a${k} | t${k} + (${body})]]`; return `xs : [1, 2, 3]\nr : ${body}`; };
ok("shortcut taken: nested code grows by a constant, not 3x a level", code(nest(6), true).length - code(nest(5), true).length < 1000 && code(nest(6), false).length > 2 * code(nest(5), false).length, [5, 6].map(d => code(nest(d), true).length));
ok("shelf, taken when asked: f x calls f straight away", !/sendWordCached/.test(code(CASES["call: a word"], true, true)) && /sendWordCached/.test(code(CASES["call: a word"], true)));
ok("shelf, not taken: f has a field", /sendWordCached/.test(code(CASES["call: a cell with a field of the same name (not shortened)"], true, true)));
// a record of more than 8 fields finds its fields through a Map: every one, one added by with, and one it hasn't
{ const keys = Array.from({ length: 20 }, (_, i) => "k" + i), src = `d : [${keys.map((k, i) => k + " : " + i).join(", ")}]\ne : d with [extra : 99]\nr : [d k7, d "k19", e extra, e k3, d nope else "none"]`;
  S.setLog(() => {}); ok("a record of 20 fields finds each field by its name", S.format(S.load(src).field("r")) === "[7, 19, 99, 3, none]", S.format(S.load(src).field("r"))); }
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
