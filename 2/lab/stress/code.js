// Scale of code: big pages, cells nested deep, a cell with many fields, long chains, deep recursion (tail and not), big
// lists through the library's words, and the editor's check of a 1,000-line page a keystroke at a time. Each on the
// compiled engine and the referee, with whether they agree.
import { both, runOn, timed, ms, BUDGET, read } from './kit.js';
import { readFileSync } from 'node:fs';
export const about = 'pages of 1,000 to 20,000 lines, cells nested 50 to 5,000 deep, 10,000 to 100,000 fields, chains, recursion, big lists, the editor per keystroke';

// a page like the apps': names made from names above, cells, functions, sends, texts with {…}, match and if
export function page(n) {
  const out = ['v0 : 1'];
  for (let k = 1; out.length < n; k++) {
    out.push(`v${k} : (v${k - 1} + 1)`);
    out.push(`c${k} : [a : v${k}, b : "t{v${k}}", ~d : a * 2]`);
    out.push(`g${k} : [x | if (x > ${k}) [x * 2, x match [1, "one", any, x + ${k}]]]`);
    out.push(`w${k} : g${k} (c${k} a)`);
  }
  return out.slice(0, n).join('\n') + '\n' + out.slice(0, n).filter(l => l.startsWith('v')).at(-1).split(' ')[0];
}
const nestCell = d => 'x : ' + '[a : '.repeat(d) + '1' + ']'.repeat(d) + '\nx' + ' a'.repeat(d);
const nestRound = d => '('.repeat(d) + '1' + ')'.repeat(d);
const nestIf = d => 'n : 5\n' + 'if (n > 0) ['.repeat(d) + '1' + ', 0]'.repeat(d);
const wide = n => `c : [${Array.from({ length: n }, (_, i) => `f${i + 1} : ${i + 1}`).join(', ')}]\nd : c .. [f1 := 0]\n[c f${n}, d f1, d f${n}, c = d]`;
const wideList = n => `xs : [${Array.from({ length: n }, (_, i) => i).join(', ')}]\nxs fold [0, [a b | a + b]]`;
const sumChain = n => '0' + ' + 1'.repeat(n);
const textChain = n => '"a"' + ' .. "b"'.repeat(n) + ' count';
const sendChain = n => 'c : [x : 1, me : [x := (x + 1)]]\n' + 'c me\n'.repeat(n) + 'c x';
const forms = {   // recursion: the largest n that runs, on each engine
  'not tail, 1 + (f …)': n => `f : [n | if (n = 0) [0, 1 + (f (n - 1))]]\nf ${n}`,
  'not tail, (f …) + 1': n => `f : [n | if (n = 0) [0, (f (n - 1)) + 1]]\nf ${n}`,
  'tail, through if': n => `f : [n acc | if (n = 0) [acc, f [n - 1, acc + 1]]]\nf [${n}, 0]`,
  'tail, through match': n => `f : [n | n match [0, 0, any, f (n - 1)]]\nf ${n}`,
  'tail, two cells calling each other': n => `even : [n | if (n = 0) [true, odd (n - 1)]]\nodd : [n | if (n = 0) [false, even (n - 1)]]\neven ${n}`,
  'a held input passed down': n => `f : [n ~x | if (n = 0) [x, f [n - 1, ~x]]]\nf [${n}, 7]`,
};
export const plan = [
  ...[1000, 5000, 20000].map(n => [`a page of ${n.toLocaleString('en-CA')} lines`, { n }, { limit: 180000 }]),
  ...[50, 500, 5000].map(d => [`cells nested ${d} deep`, { d }]),
  ...[10000, 100000].map(n => [`a cell with ${n.toLocaleString('en-CA')} fields`, { n }]),
  ...[1000, 10000, 100000].map(n => [`chains of ${n.toLocaleString('en-CA')}`, { n }]),
  ...Object.keys(forms).map(f => [`recursion: ${f}`, { f }, { limit: 180000 }]),
  ...[10000, 100000, 1000000].map(n => [`lists of ${n.toLocaleString('en-CA')} through the library`, { n }, { limit: 180000 }]),
  ['the editor: a 1,000-line page checked a keystroke at a time', { n: 1000, keys: 40 }, { limit: 300000 }],
  ['the editor: the 363-line PATH app checked a keystroke at a time', { app: 'path', keys: 40 }, { limit: 300000 }],
];
const pair = (e, src, ref = true) => { const c = runOn(e, 'C', src), s = ref ? runOn(e, 'S', src) : { last: '(not run)', ms: NaN, out: [] };
  return { C: c.last.slice(0, 160), Cms: c.ms, S: s.last.slice(0, 160), Sms: s.ms, agree: !ref || c.last === s.last } };
export async function run(name, a) {
  const e = await both();
  if (name.startsWith('a page')) { const src = page(a.n), [load] = timed(() => e.C.load(src)); return { load, ...pair(e, src, a.n <= 5000) } }
  if (name.startsWith('cells nested')) return { cell: pair(e, nestCell(a.d)), round: pair(e, nestRound(a.d)), if: pair(e, nestIf(a.d)) };
  if (name.startsWith('a cell with')) return pair(e, wide(a.n));
  if (name.startsWith('chains')) return { sum: pair(e, sumChain(a.n)), text: pair(e, textChain(a.n)), sends: pair(e, sendChain(Math.min(a.n, 20000))) };
  if (name.startsWith('recursion')) {   // the largest n each engine runs (doubling, then halving), up to 1,000,000
    const f = forms[a.f], ok = (k, n) => { const r = runOn(e, k, f(n)); return [!r.last.startsWith('stopped') && !r.last.startsWith('CRASH'), r] };
    const most = k => { let lo = 0, hi = 1, r; while (hi <= 1e6 && ok(k, hi)[0]) { lo = hi; hi *= 2 } if (hi > 1e6) return { most: '1,000,000 or more', ms: ok(k, 1e6)[1].ms };
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ok(k, m)[0]) lo = m; else hi = m } r = ok(k, hi)[1]; return { most: lo, past: r.last.slice(0, 140), ms: ok(k, lo)[1].ms } };
    return { C: most('C'), S: most('S') };
  }
  if (name.startsWith('lists')) { const n = a.n, ref = n <= 10000, out = {};
    for (const [w, src] of Object.entries({ times: `(${n} times [i | i]) count`, each: `(${n} times [i | i]) each [x | x * 2] count`, keep: `(${n} times [i | i]) keep [x | x mod 3 = 0] count`,
      fold: `${n} times [i | i] fold [0, [a b | a + b]]`, sort: `(${n} times [i | (i * 7919) mod ${n}]) sort [a b | a < b] last`, written: wideList(Math.min(n, 100000)), 'sum-by': `(${n} times [i | [k : "k{i mod 10}", v : i]]) sum-by [[r | r k], [r | r v]] count` }))
      if (n <= 100000 || !['written', 'sum-by'].includes(w)) out[w] = pair(e, src, ref);
    return out }
  if (name.startsWith('the editor')) {   // the worker's own check, as the editor runs it while typing (typing: the tests cell waits)
    globalThis.onmessage ??= null; globalThis.postMessage ??= () => {};
    const W = await import('../../host/worker.js'), sq = await sqlite();
    await W.prepare(async u => readFileSync(new URL(u), 'utf8'), new sq.oo1.DB(':memory:'));
    const src0 = a.app ? read(`2/apps/${a.app}.sp`) : page(a.n), lines = src0.split('\n');
    const [first] = timed(() => W.check(src0)), at = Math.floor(lines.length / 2), times = [];
    // typing a name into a line in the middle: each key a new source, checked as the editor checks it
    const target = lines.findIndex((l, i) => i >= at && / : /.test(l) && !/^\s/.test(l) && !/^#/.test(l));
    for (let k = 1; k <= a.keys; k++) { const ls = [...lines]; ls[target] = ls[target] + ' + 0'.repeat(k % 4) ; const src = ls.join('\n'); times.push(timed(() => W.check(src, true))[0]) }
    const [rest] = timed(() => W.check(lines.join('\n'))); times.sort((x, y) => x - y);
    return { lines: lines.length, first, median: times[times.length >> 1], worst: times.at(-1), rest, over: times.filter(t => t > BUDGET.response).length, keys: a.keys };
  }
}
export async function sqlite() {
  const { readFileSync } = await import('node:fs'), q = console.error, w = console.warn; console.error = console.warn = () => {};
  try { return await (await import('../../../engine/vendor/sqlite/sqlite3.js')).default({ print() {}, printErr() {}, wasmBinary: readFileSync(new URL('../../../engine/vendor/sqlite/sqlite3.wasm', import.meta.url)) }) } finally { console.error = q; console.warn = w }
}
const pr = p => p ? `${p.agree ? '' : 'DIFFER '}C ${ms(p.Cms)} ${p.C.slice(0, 50)} / S ${ms(p.Sms)} ${p.S.slice(0, 50)}` : '';
export const line = r => r.hang || r.crash ? (r.hang ? 'HANG ' : 'CRASH ') + r.error : r.C?.most !== undefined ? `C most ${r.C.most} (${ms(r.C.ms)}) ${r.C.past ?? ''} / S most ${r.S.most} (${ms(r.S.ms)}) ${r.S.past ?? ''}`
  : r.median !== undefined ? `${r.lines} lines: first check ${ms(r.first)}, a key ${ms(r.median)} (worst ${ms(r.worst)}, ${r.over} of ${r.keys} over 100 ms), at rest ${ms(r.rest)}`
  : r.load !== undefined ? `load ${ms(r.load)}; ${pr(r)}` : r.C ? pr(r) : Object.entries(r).filter(([k]) => k !== 'wall').map(([k, p]) => `${k}: ${pr(p)}`).join('\n      ');
