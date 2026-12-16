// The numbers strategy wasm (2/sprout/wasm.js) against the shipped strategies and plain JavaScript, on four pieces of
// number work, each a cell a page's step sends its message to. Node: node 2/lab/wasm-bench.js. A browser: import it and
// call bench(read), read(path) giving a file of 2/ as text. Each time is the median of 7, after one to warm up; the
// module's compile time is measured on its own (written, compiled, instantiated), and in "first run".
import * as C from '../sprout/compile.js';
import * as H from '../sprout/harness.js';
import * as W5 from '../perf-real.js';
import { library } from '../sprout/rings.js';

const median = f => { f(); const ms = []; let v; for (let i = 0; i < 7; i++) { const t = performance.now(); v = f(); ms.push(performance.now() - t) } return [ms.sort((a, b) => a - b)[3], v] };
export async function bench(read) {
  const WA = await import('../sprout/wasm.js'), up = library(C, f => read('sprout/' + f)).up;
  const acts = W5.activities(1000), xs = Array.from({ length: 100000 }, (_, i) => (i * 7919 % 1000) / 8);
  const cp = read('experiments/02-critical-path.sp').split('\n#forward')[0], mc = read('experiments/11-monte-carlo.sp').split('\nruns :')[0];
  const fwdJS = () => { const fin = []; for (const a of acts) { let es = 0; for (const p of a.preds) es = Math.max(es, fin[p - 1]); fin.push(es + a.d) } return Math.max(0, ...fin) };
  const cp02 = Array.from({ length: 2000 }, (_, k) => { const i = k + 1; return { dur: i * 7 % 10 + 1, preds: [i - 5, i - 11 - (i % 7), i - 2 - (i * 7 % 13)].filter(p => p > 0) } });
  const cpJS = () => { const ef = []; for (const a of cp02) { let m = 0; for (const p of a.preds) m = Math.max(m, ef[p - 1]); ef.push(m + a.dur) } return ef.reduce((m, x) => Math.max(m, x), 0) };
  const next = s => s * 16807 % 2147483647, draw = (run, k) => next(next(next(run * 7919 + k * 104729 + 1))) / 2147483647;
  const sqrt = x => { if (x <= 0) return 0; let g = x / 2 + 0.5; for (let i = 0; i < 30; i++) g = (g + x / g) / 2; return g };   // 11 writes g + (x / g) / 2: left to right
  const net = [[8, 10, 16, []], [15, 20, 32, [1]], [10, 12, 20, [1]], [20, 25, 40, [2]], [18, 22, 30, [2, 3]], [5, 6, 10, [3]], [30, 35, 50, [4, 5]], [12, 15, 25, [5, 6]], [4, 5, 8, [7, 8]]];
  const tri = (lo, mode, hi, u) => { const c = (mode - lo) / (hi - lo); return u < c ? lo + sqrt(u * (hi - lo) * (mode - lo)) : hi - sqrt((1 - u) * (hi - lo) * (hi - mode)) };
  const mcJS = () => { let s = 0; for (let run = 1; run <= 1000; run++) { const ef = []; net.forEach(([lo, mode, hi, preds], i) => ef.push(preds.reduce((m, p) => Math.max(m, ef[p - 1]), 0) + tri(lo, mode, hi, draw(run, i + 1)))); s += ef.at(-1) } return s };
  const work = [   // [what, page, message, plain JavaScript]
    ['the forward pass: 1,000 activities, 4,985 constraints (2/perf-real.js)', W5.cpm2, C.fromJS(acts), fwdJS],
    ['02\'s forward pass, 2,000 activities, max-of inlined', cp + '\ngo : [ps | ef : (activities fold [[], [acc a | acc .. [(max-of [a preds each [p | acc p], 0]) + (a dur)]]]), ef fold [0, [m x | m max x]]]', 1, cpJS],
    ['11\'s Monte Carlo: 1,000 runs, the finishes summed', mc + '\ngo : [runs | runs times [r | one-run r] fold [0, [s x | s + x]]]', 1000, mcJS],
    ['a sum over 100,000 numbers', 'go : [xs | xs fold [0, [a b | a + b]]]', C.list(xs), () => xs.reduce((a, b) => a + b, 0)],
  ];
  const sets = [['as shipped', H.DEFAULT], ['fields and sends looked for', { ...H.DEFAULT, field: 'look', send: 'look' }], ['library words in Sprout', { ...H.DEFAULT, words: 'sprout' }], ['numbers: wasm', { ...H.DEFAULT, numbers: 'wasm' }]];
  const rows = [];
  for (const [what, src, m, js] of work) {
    const page = C.exec(C.load(src), up).cell, go = C.get(page, 'go', up), row = { what, ms: {}, answers: [] };
    for (const [name, set] of sets) H.under(set, () => {
      if (set.numbers === 'wasm') { const t = performance.now(), r = C.call(go, m, up); row.first = performance.now() - t; row.answers.push(C.show(r)) }
      const [ms, v] = median(() => C.call(go, m, up)); row.ms[name] = ms; row.answers.push(C.show(v)) });
    const e = WA.inspect(go, m); row.compile = e.ms; row.bytes = e.bytes;
    const [ms, v] = median(js); row.ms['plain JavaScript'] = ms; row.answers.push(C.show(v));
    row.same = row.answers.every(a => a === row.answers[0]); row.answer = row.answers[0]; rows.push(row);
  }
  return { rows, stats: { ...WA.stats } };
}
if (typeof process !== 'undefined' && process.argv[1]?.endsWith('wasm-bench.js')) {
  const { readFileSync } = await import('node:fs'), r = await bench(f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
  for (const x of r.rows) console.log(`${x.what}: ${x.same ? 'same answers' : 'ANSWERS DIFFER ' + x.answers}, ${x.answer}\n  ${Object.entries(x.ms).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(' · ')} ms\n  wasm first run ${x.first.toFixed(2)} ms; module ${x.bytes} bytes, written and compiled in ${x.compile.toFixed(2)} ms`);
}
