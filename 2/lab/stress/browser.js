// The stress kit in a browser (index.html): the engine-only suites, the same cases as Node's (code.js, hostile.js,
// fuzz.js), measured on this device. The Node pieces they import are stubbed by the page's import map.
import { runOn, said, seeded } from './kit.js';
import { page, plan as codePlan } from './code.js';
import { CASES } from './hostile.js';
import { program } from './fuzz.js';
export async function engines() {
  const S = await import('../../sprout/core.js'), C = await import('../../sprout/compile.js'), { library, files } = await import('../../sprout/rings.js'), t = {};
  for (const f of files()) t[f] = await (await fetch(new URL('../../sprout/' + f, import.meta.url), { cache: 'no-cache' })).text();
  const out = []; S.hooks.log = s => out.push(s); C.hooks.log = s => out.push(s);
  return { S, C, out, up: { S: library(S, f => t[f]).up, C: library(C, f => t[f]).up } };
}
const pause = () => new Promise(r => setTimeout(r, 0));
const pair = (e, src, ref = true) => { const c = runOn(e, 'C', src), s = ref ? runOn(e, 'S', src) : null; return { C: c.last.slice(0, 80), Cms: c.ms, S: s?.last.slice(0, 80) ?? '(not run)', Sms: s?.ms ?? NaN, agree: !s || c.last === s.last } };
// every case: [suite, what, compiled ms, referee ms, agree, note]
export async function* all(e) {
  for (const n of [1000, 5000]) { const src = page(n), t = performance.now(); e.C.load(src); const load = performance.now() - t; const p = pair(e, src); yield ['code', `a page of ${n} lines (read in ${load.toFixed(0)} ms)`, p.Cms, p.Sms, p.agree, p.C]; await pause() }
  for (const n of [5000, 10000]) { const src = `c : [${Array.from({ length: n }, (_, i) => `f${i + 1} : ${i + 1}`).join(', ')}]\nc f${n}`, p = pair(e, src); yield ['code', `a cell with ${n} fields on one line`, p.Cms, p.Sms, p.agree, p.C]; await pause() }
  for (const n of [1000, 10000]) { const p = pair(e, '0' + ' + 1'.repeat(n)); yield ['code', `a chain of ${n} sums`, p.Cms, p.Sms, p.agree, p.C]; await pause() }
  for (const d of [50, 500, 5000]) { const p = pair(e, 'x : ' + '[a : '.repeat(d) + '1' + ']'.repeat(d) + '\nx' + ' a'.repeat(d)); yield ['code', `cells nested ${d} deep`, p.Cms, p.Sms, p.agree, p.C]; await pause() }
  // the same program eight times in a row: the depth limit should not depend on how warm the engine is
  for (const [k, n] of [['C', 190], ['S', 70], ['C', 390], ['S', 280]]) { const src = n < 200 ? `f : [n | n match [0, 0, any, f (n - 1)]]\nf ${n}` : `f : [n | if (n = 0) [0, 1 + (f (n - 1))]]\nf ${n}`;
    const got = Array.from({ length: 8 }, () => runOn(e, k, src).last.startsWith('stopped') ? 'stop' : 'ok'); yield ['code', `${k === 'C' ? 'compiled' : 'referee'}: recursion ${n} deep, eight times`, NaN, NaN, new Set(got).size === 1, got.join(' ')]; await pause() }
  for (const n of [10000, 100000]) { const p = pair(e, `(${n} times [i | (i * 7919) mod ${n}]) sort [a b | a < b] last`, n <= 10000); yield ['code', `sorting ${n} numbers`, p.Cms, p.Sms, p.agree, p.C]; await pause() }
  for (const [what, src, want] of CASES) { const c = runOn(e, 'C', src), s = runOn(e, 'S', src), C = said(c), R = said(s);
    yield ['hostile', what, c.ms, s.ms, C === R, (want !== null && (C !== want || R !== want) ? 'WRONG (want ' + want + '): ' : '') + C.slice(0, 80) + (C === R ? '' : ' / referee: ' + R.slice(0, 80))]; await pause() }
  const rand = seeded(20261207); let differ = 0, first = ''; const t = performance.now();
  for (let i = 0; i < 500; i++) { const p = program(rand, 4 + (i % 9)), a = said(runOn(e, 'S', p)), b = said(runOn(e, 'C', p)); if (a !== b) { differ++; first ||= p } if (i % 50 === 0) await pause() }
  yield ['fuzz', '500 random programs, as shipped, against the referee', performance.now() - t, NaN, differ === 0, differ ? `${differ} differ; first: ${first.slice(0, 120)}` : 'all agree'];
}
export { codePlan };
