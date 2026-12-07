// Hostile and odd input, on both engines: very long texts and names, unicode and emoji in names and texts, empty pages,
// brackets left open everywhere, the \ continuation, numbers at the edges (huge, tiny, -0, arithmetic that makes NaN or
// Infinity), dates at year ends and leap years; and the editor's check on the worst of them. Each: what each engine
// gives, whether they agree, the time, and (where the answer is known) whether it is right.
import { readFileSync } from 'node:fs';
import { both, runOn, said, timed } from './kit.js';
import { sqlite } from './code.js';
export const about = 'long texts, unicode and emoji, empty pages, open brackets, \\ continuation, numbers and dates at the edges';
export const plan = [['hostile', {}, { limit: 600000, mb: 4096 }]];
const A = n => 'a'.repeat(n);
// [what, program, the right answer (null: no single right answer; any clean result or clear error is fine)]
export const CASES = [
  // long texts and names
  ['a text of 1,000,000 characters, counted', `"${A(1e6)}" count`, '1000000'],
  ['a text of 10,000,000 characters, counted', `"${A(1e7)}" count`, '10000000'],
  ['a text joined to itself 20 times (1,048,576 characters)', 't : "a"\n' + 't := t .. t\n'.repeat(20) + 't count', '1048576'],
  ['a name of 10,000 letters', `${A(1e4)} : 1\n${A(1e4)} + 1`, '2'],
  ['a text with 10,000 {…} pieces', 'x : 1\n"' + '{x}'.repeat(1e4) + '" count', '10000'],
  ['a line of 100,000 numbers in a cell', `[${Array.from({ length: 1e5 }, (_, i) => i).join(', ')}] count`, '100000'],
  // unicode and emoji
  ['an accented name', 'café : 1\ncafé + 1', '2'],
  ['a name in another script', '日本 : 2\n日本 * 2', null],
  ['an emoji as a name', '🙂 : 1\n🙂', null],
  ['an emoji text counted (two emoji)', '"🙂🙂" count', '2'],
  ['an emoji text\'s first character', '"🙂🙂" characters 1', '"🙂"'],
  ['a flag (two code points) counted', '"🇨🇦" count', '1'],
  ['an accent written as two code points, counted', '"é" count', '1'],
  ['the same letter two ways, equal?', '"é" = "é"', null],
  ['small on accented capitals', '"ÉCOLE" small', '"école"'],
  ['words split on a non-breaking space', '"a b" words count', null],
  ['an emoji inside {…}', 'x : "🙂"\n"{x}{x}" count', '2'],
  ['a right-to-left mark in a name', 'a‏b : 1\na‏b', null],
  ['a zero-width space between two names', 'a : 1\nb : 2\na​b', null],
  ['a record id with an emoji, through show and back', '[id : "rfi-🙂", t : "line\\nbreak"]', null],
  // empty and blank
  ['an empty page', '', null],
  ['a page of blank lines', '\n\n\n', null],
  ['a page of only a note', '#n : "x"', null],
  ['a page of only spaces and tabs', '   \t  \n \t', null],
  ['an empty cell sent a message', '[] 1', null],
  ['an empty round bracket', '()', null],
  // brackets left open, or closed twice
  ['[ never closed', 'x : [1, 2', null], ['( never closed', 'x : (1 + 2', null], ['" never closed', 'x : "abc', null], ['{ never closed in a text', 'x : 1\n"a{x"', null],
  ['] with nothing open', 'x : 1]', null], [') with nothing open', 'x : 1)', null], ['[ closed by )', 'x : [1, 2)', null], ['( closed by ]', 'x : (1 + 2]', null],
  ['[ never closed, then 1,000 more lines', 'x : [1, 2\n' + 'y : 1\n'.repeat(1000), null], ['a } alone in a text', '"a } b"', null], ['| outside a cell', 'x | x', null],
  ['an open [ at the end of a 1,000-line page', 'v : 1\n'.repeat(1).replace('', '') + Array.from({ length: 1000 }, (_, i) => `v${i} : ${i}`).join('\n') + '\nz : [', null],
  // the \ continuation of a long text (decided 06DEC2026)
  ['a text continued with \\ at a line\'s end', 'x : "abc \\\n  def"\nx', '"abc def"'],
  ['a text continued twice', 'x : "a \\\n  b \\\n  c"\nx', '"a b c"'],
  ['\\ at the very end of the page', 'x : "a \\', null],
  ['\\ before a quote at a line\'s end', 'x : "a\\"\ny : 1', null],
  // numbers at the edges
  ['the largest number times 10', '1.7976931348623157e308 * 10', null],
  ['1 / 0', '1 / 0', null], ['0 / 0', '0 / 0', null], ['(0 / 0) = (0 / 0)', '(0 / 0) = (0 / 0)', null], ['(0 / 0) > 1', '(0 / 0) > 1', null],
  ['5 mod 0', '5 mod 0', null], ['-7 mod 3', '-7 mod 3', '2'], ['7 mod -3', '7 mod -3', '-2'], ['-0', '0 - 0 * -1', null], ['-0 shown', '-0', null],
  ['0.1 + 0.2 = 0.3 (15 digits)', '0.1 + 0.2 = 0.3', 'true'], ['two numbers 1 apart past 2^53', '9007199254740993 = 9007199254740992', null],
  ['two numbers that differ in the 16th digit', '1234567890123456 = 1234567890123457', null], ['a tiny number', '5e-324 / 2', null], ['1e21 shown', '1e21', null], ['1e-7 shown', '1e-7', null],
  ['a number with a thousands comma', '1,000 + 1', null], ['a number written 1_000', '1_000', null], ['.5', '.5 + 1', null], ['5.', '5. + 1', null], ['a hex number', '0x10', null],
  ['the sum of 0.1 ten times, = 1', '10 times [i | 0.1] fold [0, [a b | a + b]] = 1', 'true'], ['sort with a NaN among the numbers', '[3, 0 / 0, 1, 2] sort [a b | a < b]', null],
  ['1e308 times as a count', '(1e308 times [i | i]) count', null], ['-1 times', '(-1 times [i | i]) count', '0'], ['2.5 times', '(2.5 times [i | i]) count', null],
  ['a field numbered 1.5', '[1, 2] 1.5', null], ['a field numbered 0', '[1, 2] 0', null], ['a field numbered -1', '[1, 2] -1', null], ['take -1', '[1, 2, 3] take -1', null],
  ['number of a huge text', '"1e400" number', null], ['number of "NaN"', '"NaN" number', null], ['number of "Infinity"', '"Infinity" number', null], ['number of " 7 "', '" 7 " number', null],
  ['floor of a huge number', '1e300 floor', null], ['a percentage of NaN', '(0 / 0) %', null],
  // dates at year ends and leap years
  ['31DEC2027 plus a day', '("2027-12-31" day-number + 1) date', '"2028-01-01"'], ['28FEB2028 plus a day (a leap year)', '("2028-02-28" day-number + 1) date', '"2028-02-29"'],
  ['28FEB2100 plus a day (not a leap year)', '("2100-02-28" day-number + 1) date', '"2100-03-01"'], ['28FEB2000 plus a day (a leap year)', '("2000-02-28" day-number + 1) date', '"2000-02-29"'],
  ['29FEB2027 (no such day)', '"2027-02-29" day-number date', null], ['31APR2027 (no such day)', '"2027-04-31" ddmmmyyyy', null], ['month 13', '"2027-13-01" ddmmmyyyy', null],
  ['days from 31DEC2027 to 01JAN2028', '"2027-12-31" days-to "2028-01-01"', '1'], ['days across a leap year', '"2028-01-01" days-to "2029-01-01"', '366'],
  ['the weekday of 29FEB2028', '"2028-02-29" weekday', '"Tuesday"'], ['a date before 1970', '"1969-12-31" day-number', '-1'], ['the year 0001', '"0001-01-01" day-number date', '"0001-01-01"'],
  ['a date in the year 10000', '"10000-01-01" ddmmmyyyy', null], ['a date as a number', '20260101 ddmmmyyyy', null], ['an empty date', '"" day-number', null],
  ['a working day added across New Year (weekdays)', 'weekdays add ["2027-12-31", 1]', '"2028-01-03"'], ['Ontario: across Christmas and New Year', 'ontario [2027, 2028] add ["2027-12-24", 1]', null],
  ['Ontario: a calendar of years in the wrong order', 'ontario [2028, 2027] add ["2027-12-24", 1]', null],
  ['is-late on 29FEB2028', '[due : "2028-02-28", status : "Open"] is-late "2028-02-29"', 'true'], ['is-late with a due of ""', '[due : "", status : "Open"] is-late "2028-02-29"', null],
];
export async function run() {
  const e = await both(), rows = [];
  for (const [what, src, want] of CASES) {
    const c = runOn(e, 'C', src), s = runOn(e, 'S', src), C = said(c), R = said(s);
    rows.push({ what, C: C.slice(0, 220), S: R.slice(0, 220), Cms: c.ms, Sms: s.ms, agree: C === R, right: want === null ? null : C === want && R === want, want, crash: /CRASH/.test(C + R) });
  }
  // the editor's check (the worker's) on the worst: it must say where, not crash or hang
  globalThis.onmessage ??= null; globalThis.postMessage ??= () => {};
  const W = await import('../../host/worker.js'), sq = await sqlite(); await W.prepare(async u => readFileSync(new URL(u), 'utf8'), new sq.oo1.DB(':memory:'));
  const editor = [];
  for (const [what, src] of CASES.filter(([w]) => /never closed|alone|nothing open|closed by|empty page|emoji as a name|zero-width|continued|very end|10,000,000/.test(w))) {
    let r; const [t] = timed(() => { try { const x = e.C.toJS(W.check(src)); r = x.ok ? 'ok' : `line ${x.errors[0]?.line}: ${x.errors[0]?.message}` } catch (x) { r = 'CRASH: ' + x.message } });
    editor.push({ what, said: String(r).slice(0, 200), ms: t });
  }
  return { rows, editor };
}
export const line = r => r.hang || r.crash ? r.error : r.rows.filter(x => !x.agree || x.right === false || x.crash || x.Cms > 1000 || x.Sms > 1000)
  .map(x => `${x.crash ? 'CRASH ' : ''}${x.agree ? '' : 'DIFFER '}${x.right === false ? 'WRONG ' : ''}${x.what}: C ${x.C.slice(0, 90)} (${x.Cms.toFixed(0)} ms) / S ${x.S.slice(0, 90)} (${x.Sms.toFixed(0)} ms)${x.right === false ? ` / want ${x.want}` : ''}`).join('\n    ')
  + '\n    the editor: ' + r.editor.map(x => `${x.what}: ${x.said.slice(0, 80)} (${x.ms.toFixed(0)} ms)`).join('\n      ');
