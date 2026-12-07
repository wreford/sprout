// Known failures from the stress test (round 28, docs/rounds/28-stress-test.md): each a named, smallest repro of a clear
// bug, with what it should give. The suite (2/sprout/tests.js) does NOT run these yet; the engine agents take them up and
// move each into tests.js once it passes. Run: node 2/lab/stress/known-failures.js [words in a name]  (prints each, and
// how many still fail). Each runs in this process; the slow ones are timed against a budget, not waited on forever.
// Fixed and moved into tests.js: K1 to K8, K18 and K19 (round 29: the depth rule, decision 96; a turn's time limit).
// K15's Infinity and NaN part (1 / 0, 5 mod 0, a product past 10^308, -9 sqrt, 0 ln, silently) is an error now (the owner,
// 07DEC2026; round 30), in tests.js; what is left of K15 is the canonical text of very large and very small numbers.
import { both, runOn, said, timed } from './kit.js';
const e = await both(), C = src => said(runOn(e, 'C', src)), S = src => said(runOn(e, 'S', src));
const within = (budget, f) => { const [t] = timed(f); return t < budget ? 'in time' : `took ${Math.round(t)} ms (budget ${budget})` };
export const KNOWN = [
  // ---- the reader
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
