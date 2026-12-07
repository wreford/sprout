// Known failures from the stress test (round 28, docs/rounds/28-stress-test.md): each a named, smallest repro of a clear
// bug, with what it should give. The suite (2/sprout/tests.js) does NOT run these yet; the engine agents take them up and
// move each into tests.js once it passes. Run: node 2/lab/stress/known-failures.js [words in a name]  (prints each, and
// how many still fail). Each runs in this process; the slow ones are timed against a budget, not waited on forever.
import { both, runOn, said, timed } from './kit.js';
import { spawnSync } from 'node:child_process';
const e = await both(), C = src => said(runOn(e, 'C', src)), S = src => said(runOn(e, 'S', src));
// eight runs in a row in a fresh process (a cold engine, as a page opened first; a warm one can hide the fault)
const KIT = new URL('./kit.js', import.meta.url).href;
const eight = (k, src, pick = 'r.last') => { const js = `import { both, runOn } from '${KIT}'; const e = await both(), src = ${JSON.stringify(src)};
  console.log(JSON.stringify([...new Set(Array.from({ length: 8 }, () => { const r = runOn(e, '${k}', src); return ${pick} }))]))`;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', js], { encoding: 'utf8', timeout: 120000 }); try { return JSON.parse(r.stdout.trim().split('\n').at(-1)).join(' then ') } catch (x) { return 'no answer: ' + r.stderr.slice(0, 200) } };
const within = (budget, f) => { const [t] = timed(f); return t < budget ? 'in time' : `took ${Math.round(t)} ms (budget ${budget})` };
const deepMatch = n => `f : [n | n match [0, 0, any, f (n - 1)]]\nf ${n}`, deepPlus = n => `f : [n | if (n = 0) [0, 1 + (f (n - 1))]]\nf ${n}`;
export const KNOWN = [
  // ---- the depth limit: JavaScript's stack, not the 400-call count, decides, so the same program changes answer as the engine warms
  ['K1 compiled: recursion through match, 190 deep, gives the same answer eight times in a row (it stops the first times, then runs)', () => eight('C', deepMatch(190)), '0'],
  ['K2 referee: recursion through match, 70 deep, gives the same answer eight times in a row', () => eight('S', deepMatch(70)), '0'],
  ['K3 compiled: 1 + (f …) 390 deep (under 400 calls) gives the same answer eight times in a row', () => eight('C', deepPlus(390)), '390'],
  ['K4 referee: 1 + (f …) 350 deep, under the 400-call limit, runs (it stops at about 290: the generators run out of JavaScript\'s stack)', () => S(deepPlus(350)), '350'],
  ['K5 recursion through match, 150 deep, under the 400-call limit, runs on both (the referee stops at about 78)', () => [C(deepMatch(150)), S(deepMatch(150))].join(' / '), '0 / 0'],
  ['K6 a tail call: compiled and referee agree (compiled runs 1,000 deep, the referee stops)', () => { const p = 'f : [n acc | if (n = 0) [acc, f [n - 1, acc + 1]]]\nf [1000, 0]'; return C(p) === S(p) ? 'agree' : `compiled ${C(p)} / referee ${S(p).slice(0, 60)}` }, 'agree'],
  ['K18 an app\'s update that tail-calls itself for ever is stopped (as the editor\'s check stops it after 5 s): today the worker never answers again (its pump has no deadline; a tail call never counts toward the depth)', () => {
    const W = new URL('../../host/worker.js', import.meta.url).href, Q = new URL('./code.js', import.meta.url).href, P = new URL('../../editor/pages/counter.sp', import.meta.url);
    const js = `import { readFileSync } from 'node:fs'; import { sqlite } from '${Q}'; globalThis.onmessage ??= null; globalThis.postMessage = () => {};
      const W = await import('${W}'), sq = await sqlite(); await W.prepare(async u => readFileSync(new URL(u), 'utf8'), new sq.oo1.DB(':memory:'));
      await W.opened('counter', readFileSync(new URL('${P.href}'), 'utf8').replace('"add", (state count := state count + 1, state)', '"add", (f : [n | f n], f 1)'), '2027-04-19');
      await W.sent('add'); console.log('answered')`;
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', js], { encoding: 'utf8', timeout: 20000, killSignal: 'SIGKILL' });
    return r.stdout.includes('answered') ? 'answered' : 'no answer in 20 s' }, 'answered'],
  ['K19 the depth error names the line where the recursion is (line 4), not line 1, on both engines, every time (it names line 1 while the engine is cold: deep() in compile.js and core.js says line 1 when JavaScript\'s stack runs out)', () => { const p = 'x : 1\n\n\nf : [n | n match [0, 0, any, f n]]\nf 1', pick = "(r.last.match(/line (\\d+)/) || [])[1]";
    return [eight('C', p, pick), eight('S', p, pick)].join(' / ') }, '4 / 4'],
  ['K7 a 1,500-deep literal cell (no calls at all) is not reported as deeper than 400 calls', () => C('x : ' + '[a : '.repeat(1500) + '1' + ']'.repeat(1500) + '\nx' + ' a'.repeat(1500)), '1'],
  // ---- the reader
  ['K8 5,000 brackets deep: the reader says so in Sprout\'s words (not JavaScript\'s RangeError)', () => C('('.repeat(5000) + '1' + ')'.repeat(5000)).replace(/^stopped: .*/, 'a Sprout error'), 'a Sprout error'],
  ['K9 the reader is linear in a line\'s length: a cell of 20,000 fields on one line reads within 500 ms (6.7 s today: read.js push() looks back for the line start at every token)', () =>
    within(500, () => e.C.load(`c : [${Array.from({ length: 20000 }, (_, i) => `f${i + 1} : ${i + 1}`).join(', ')}]`)), 'in time'],
  ['K10 a chain of 100,000 sums on one line runs within 2 s (25 s today)', () => within(2000, () => runOn(e, 'C', '0' + ' + 1'.repeat(100000))), 'in time'],
  // ---- the referee's numbered fields
  ['K11 referee: a written list of 20,000 numbers runs within 1 s (3.6 s today: core.js count walks from 1 at every step)', () => within(1000, () => runOn(e, 'S', `[${Array.from({ length: 20000 }, (_, i) => i).join(', ')}] count`)), 'in time'],
  // ---- texts
  ['K12 a long text continued with \\ at a line\'s end (decided 06DEC2026) is one text, without the \\ and the line break', () => [C('x : "abc \\\n  def"\nx'), S('x : "abc \\\n  def"\nx')].join(' / '), '"abc def" / "abc def"'],
  ['K13 count on a text counts characters, not JavaScript\'s UTF-16 units: two emoji are 2', () => [C('"🙂🙂" count'), S('"🙂🙂" count'), C('x : "🙂"\n"{x}{x}" count')].join(' / '), '2 / 2 / 2'],
  ['K14 small lowers accented capitals too (French names): ÉCOLE is école', () => [C('"ÉCOLE" small'), S('"ÉCOLE" small')].join(' / '), '"école" / "école"'],
  // ---- numbers: the canonical text must read back (it names code, compares values and is kept)
  ['K15 a number\'s canonical text reads back as that number: 10^21 and 10^-7 (shown today as 1e+21 and 1e-7, which don\'t read)', () =>
    ['1000000000 * 1000000000000', '1 / 10000000'].map(p => { const a = runOn(e, 'C', p).last, b = runOn(e, 'C', a).last; return a === b ? 'reads back' : `${a} reads back as ${b}` }).join(' / '), 'reads back / reads back'],
  // ---- dates
  ['K16 the year 1 is written with four digits, as every other date: 0001-01-01', () => C('"0001-01-01" day-number date'), '"0001-01-01"'],
  ['K17 a month that isn\'t one is not shown as 01?2027 (ddmmmyyyy: a text that isn\'t a date comes back as it is)', () => C('"2027-13-01" ddmmmyyyy'), '"2027-13-01"'],
];
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const pick = process.argv.slice(2).join(' '); let failing = 0, n = 0;
  for (const [name, f, want] of KNOWN) { if (pick && !name.includes(pick)) continue; n++; let got; try { got = String(f()) } catch (x) { got = 'threw: ' + x.message }
    const ok = got === want; if (!ok) failing++; console.log(`${ok ? 'passes' : 'FAILS '} ${name}${ok ? '' : `\n    want: ${want}\n    got:  ${got.slice(0, 300)}`}`) }
  console.log(`${failing} of ${n} still fail`);
}
