// Sprout's own benchmarks (perf/): small kernels in Sprout (sproutsql/sprout3.js, compiled once, then run warm) against
// the same algorithm in plain JS, every answer checked against JS's; then the time to load (compile) a generated program
// of about 1,000 lines and to first run all its fields. Sprout is loaded here, in the perf worker, as the site's pages
// load it: its files run as plain scripts, in order, and leave Sprout3 on the global object.
const K = n => n.toLocaleString("en-CA"), MIN = 50, FILES = ["sprout3.js", "words.js", "parse.js", "stdlib.js", "kernels.js"];
const checked = (what, ok, note) => [what, 0, 1, `${ok ? "passed" : "FAILED"}: ${note}`, "check", !!ok];
// one span of at least 50 ms (Safari's clock steps in whole ms): fn(k) runs k times, k doubling; the last answer comes back too
const span = fn => { for (let k = 1; ; k *= 2) { const s = performance.now(), v = fn(k), ms = performance.now() - s; if (ms >= MIN) return [ms, k, v]; } };
const times = f => k => { let v; for (let i = 0; i < k; i++) v = f(); return v; };
const ratio = r => `Sprout ${+r.toPrecision(2)}× JS${r < 1 ? ": faster" : ""}`;

// [what, Sprout (its field r is the answer), the same in plain JS, a note on the JS]; n is 100,000 (10,000 for ?sprout=small)
const kernels = (n, fib) => { const sq = 10 * n, keys = Array.from({ length: 1000 }, (_, i) => "k" + (i + 1));
  return [
    [`Sum of squares to ${K(sq)}, range fold`, `r : range ${sq} fold [0, [t n | t + (n * n)]]`, () => { let t = 0; for (let i = 1; i <= sq; i++) t += i * i; return t; }],
    [`Sum of squares to ${K(sq)}, tail recursion of two inputs`, `sq : [n t | n = 0 [t] else [sq [n - 1, t + (n * n)]]]\nr : sq [${sq}, 0]`,
      () => { let t = 0; for (let i = sq; i; i--) t += i * i; return t; }, "a loop (JS's stack would run out)"],
    [`Fibonacci ${fib}, two calls each`, `fib : [n | n < 2 [n] else [fib (n - 1) + (fib (n - 2))]]\nr : fib ${fib}`, () => { const f = n => n < 2 ? n : f(n - 1) + f(n - 2); return f(fib); }],
    [`List of ${K(n)}: collect, then fold`, `r : range ${n} collect [n | n * 2] fold [0, [t n | t + n]]`, () => { const xs = []; for (let i = 1; i <= n; i++) xs.push(i * 2); return xs.reduce((t, x) => t + x, 0); }],
    [`${K(n)} records: collect, then fold a field`, `rs : range ${n} collect [n | [x : n, y : n * 2, name : "a"]]\nr : rs fold [0, [t p | t + (p y)]]`,
      () => { const xs = []; for (let i = 1; i <= n; i++) xs.push({ x: i, y: i * 2, name: "a" }); return xs.reduce((t, p) => t + p.y, 0); }],
    [`${K(n)} record copies with with`, `r : range ${n} fold [[x : 0, y : 0, name : "a"], [p n | p with [x : p x + n]]] x`,
      () => { let p = { x: 0, y: 0, name: "a" }; for (let i = 1; i <= n; i++) p = { ...p, x: p.x + i }; return p.x; }, "spread copies"],
    [`${K(n)} text-key lookups in a 1,000-field record`, `d : [${keys.map((k, i) => k + " : " + (i + 1)).join(", ")}]\nks : range 1000 collect [i | "k" .. i]\nr : range ${n} fold [0, [t n | t + (d (ks @ (n % 1000 + 1)))]]`,
      () => { const d = new Map(keys.map((k, i) => [k, i + 1])); let t = 0; for (let i = 1; i <= n; i++) t += d.get(keys[i % 1000]); return t; }, "a Map"],
    [`Text built by .. ${K(n)} times`, `r : range ${n} fold ["", [s n | s .. "x"]] length`, () => { let s = ""; for (let i = 1; i <= n; i++) s += "x"; return s.length; }],
    [`Text from a template ${K(n)} times`, `r : range ${n} fold ["", [s n | "[s][n],"]] length`, () => { let s = ""; for (let i = 1; i <= n; i++) s = s + i + ","; return s.length; }, "+"],
  ]; };

// a program of about `lines` lines: blocks of numbers, a record, a cell, a list, a fold, with, a template and cond
const block = k => `a-${k} : ${k % 50 + 1}\nb-${k} : a-${k} * 2 + 3\np-${k} :\n  w : a-${k}\n  h : b-${k} / 2\n  area : [left w * (left h)]
f-${k} : [x y : 0 | x > y ["big"] else ["small"]]\nxs-${k} : range 10 collect [n | n * a-${k}]\ns-${k} : xs-${k} fold [0, [t n | t + n]]
r-${k} : p-${k} with [w : 5]\nmsg-${k} : "area [r-${k} area] and [f-${k} [s-${k}, 10]]"\nc-${k} : cond [s-${k} < 0, "neg", s-${k} = 0, "zero", any, "pos"]`;
const program = lines => Array.from({ length: Math.round(lines / 12) }, (_, k) => block(k + 1)).join("\n");

export async function sprout(small, send) {
  let t = performance.now(); for (const f of FILES) await import(`../sproutsql/${f}`); t = performance.now() - t;
  const S = globalThis.Sprout3; if (!S) throw new Error("Sprout didn't load"); S.setLog(() => {});
  send([["Sprout loaded in this worker", t, 1, `${FILES.join(", ")}: fetched and run as scripts`, "time"]]);
  const wrong = [], ks = kernels(small ? 10000 : 100000, small ? 20 : 25);
  for (const [what, src, js, note] of ks) {
    const run = () => S.load(src).field("r"), first = S.format(run());   // the first run compiles; the timed ones find it compiled
    const [sm, sk, sv] = span(times(run)), [jm, jk, jv] = span(times(js));
    if (first !== String(jv) || S.format(sv) !== String(jv)) wrong.push(`${what}: Sprout ${first}, JS ${jv}`);
    send([[`Sprout: ${what}`, sm, sk, `${ratio(sm / sk / (jm / jk))}; ${K(sk)} in one span`, "time"], ["  the same in plain JS", jm, jk, `${note ? note + "; " : ""}${K(jk)} in one span`, "time"]]);
  }
  // loading a program: each time a new source (a comment changed), so nothing is found compiled; then load and first run
  const src = program(small ? 100 : 1000), lines = src.split("\n").length; let i = 0;
  const fresh = () => S.load(src + `\n-- ${Date.now()} ${i++}`), [lm, lk] = span(times(fresh));
  const [rm, rk, fields] = span(times(() => { const c = fresh(), names = c.fieldNames(); for (const f of names) c.field(f); return names.length; }));
  send([[`Sprout: load (compile) a ${K(lines)}-line program`, lm, lk, `tokenize, parse, generate JS, new Function; ${K(lk)} in one span`, "time"],
    [`Sprout: load it and first run all ${K(fields)} fields`, rm, rk, `the first run alone about ${Math.max(0, rm / rk - lm / lk).toFixed(1)} ms; ${K(rk)} in one span`, "time"]]);
  return [checked("Every Sprout answer equals JS's", !wrong.length, wrong.length ? wrong.join("; ") : `${ks.length} kernels, the same answers`)];
}
