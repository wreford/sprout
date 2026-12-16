// The migration for a batch of Sprout's rules (the design of 15DEC2026, path A: the rules land on the engine in batches,
// and each page is rewritten where a new rule would stop it). Two passes, the same brackets a person would add:
//   node tools/sprout/batch.mjs read [files…]      the reader's rules (: and := take one message): every .sp under 2/ by default
//   node tools/sprout/batch.mjs apply spots.json    the rules that fire when a page runs (a name after a waiting word is written
//                                                   (name)): the spots a run noted (SPROUT_FIX=spots.json node 2/sprout/tests.js)
// Each spot is { u: { name }, at, end, rule }: the text between at and end is wrapped in round brackets. A spot inside another
// is wrapped first, then the page is read again, until nothing is left.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';
import * as S from '../../2/sprout/core.js';
import { FIX } from '../../2/sprout/read.js';
const root = new URL('../../', import.meta.url).pathname;
const all = (d, out = []) => { for (const f of readdirSync(d)) { const p = join(d, f); if (f === 'node_modules') continue; if (statSync(p).isDirectory()) all(p, out); else if (f.endsWith('.sp')) out.push(p) } return out };
const files = () => all(join(root, '2'));
// the spots of one file (outermost first), applied from the end of the text so earlier offsets stay true; one inside
// another is left for the next round
function wrap(src, spots) {
  const inner = s => spots.some(o => o !== s && o.at <= s.at && s.end <= o.end), todo = spots.filter(s => !inner(s)).sort((a, b) => b.at - a.at);
  for (const s of todo) { let { at, end } = s; while (/\s/.test(src[at])) at++; while (/\s/.test(src[end - 1])) end--;   // a cell opened by an indent ends where the next line starts: the brackets go round the text itself
    src = src.slice(0, at) + '(' + src.slice(at, end) + ')' + src.slice(end) }
  return [src, todo.length];
}
// a page held as text, fixed as read does: [the text, how many places]
function fixText(src) { let n = 0; for (let round = 0; round < 50; round++) { FIX.spots = []; try { S.load(src, '') } catch (e) { FIX.spots = null; return [src, 0] } const [o, k] = wrap(src, FIX.spots); if (!k) break; src = o; n += k } FIX.spots = null; return [src, n] }
const [mode, ...args] = process.argv.slice(2);
if (mode === 'read') {
  let total = 0; for (const f of args.length ? args : files()) { let src = readFileSync(f, 'utf8'), n = 0;
    for (let round = 0; round < 50; round++) { FIX.spots = []; try { S.load(src, basename(f, '.sp')) } catch (e) { console.log(`${f}: can't read it: ${e.message}`); break }
      const [out, k] = wrap(src, FIX.spots); if (!k) break; src = out; n += k }
    // a puzzle's begin and solution are pages inside texts: each fixed as a page, then written back escaped
    FIX.spots = null; let d = null; try { d = S.load(src, basename(f, '.sp')) } catch (e) {}
    for (const it of (d?.items ?? []).filter(it => (it.name === 'begin' || it.name === 'solution') && it.chain.length === 1 && typeof it.chain[0].s === 'string').reverse()) {
      const t = it.chain[0], [fixed, k] = fixText(t.s); if (!k) continue;
      src = src.slice(0, t.at + 1) + fixed.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\{/g, '\\{') + src.slice(t.end - 1); n += k }
    FIX.spots = null; if (n) { writeFileSync(f, src); console.log(`${f}: ${n} bracketed`); total += n } }
  console.log(`${total} places bracketed`);
} else if (mode === 'apply') {
  const spots = JSON.parse(readFileSync(args[0], 'utf8')), byFile = new Map(), fs = files(), find = n => fs.find(f => basename(f, '.sp') === n);
  for (const s of spots) { const f = find(s.u?.name); if (!f) { console.log(`no file for ${s.u?.name} (${s.rule} at ${s.at})`); continue } (byFile.get(f) ?? byFile.set(f, []).get(f)).push(s) }
  for (const [f, ss] of byFile) { const seen = new Set(), uniq = ss.filter(s => !seen.has(s.at + ':' + s.end) && seen.add(s.at + ':' + s.end)), [out, k] = wrap(readFileSync(f, 'utf8'), uniq); writeFileSync(f, out); console.log(`${f}: ${k} of ${uniq.length} bracketed${k < uniq.length ? ' (run again for the rest)' : ''}`) }
} else if (mode === 'strings') {   // the Sprout inside a JavaScript file's strings and templates (the suites' programs, the lab's): each that reads
  // as Sprout, fixed as read does. The text is read with every escape and every ${ } hole stood in for by letters of the same
  // length, so the spots' offsets hold in the file as written; --skip regex leaves out the strings it matches (another Sprout's)
  const skipAt = args.indexOf('--skip'), skip = skipAt >= 0 ? new RegExp(args[skipAt + 1]) : null, files = args.filter((a, i) => a !== '--skip' && (skipAt < 0 || i !== skipAt + 1));
  const standIn = b => b.replace(/\$\{[^{}]*\}/g, h => 'q'.repeat(h.length)).replace(/\\(n|.)/g, (e, c) => c === 'n' ? ' \n' : ' ' + c);
  for (const f of files) { let n = 0; const out = readFileSync(f, 'utf8').replace(/`((?:[^`\\]|\\.)*)`|'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g, (lit, t, s1, s2) => {
      let body = t ?? s1 ?? s2; if (!/ :=? /.test(body) || (skip && skip.test(body))) return lit;
      let a = standIn(body); for (let round = 0; round < 50; round++) { FIX.spots = []; try { S.load(a, '') } catch (e) { FIX.spots = null; return lit }
        const spots = FIX.spots, inner = s => spots.some(o => o !== s && o.at <= s.at && s.end <= o.end), todo = spots.filter(s => !inner(s)).sort((x, y) => y.at - x.at); if (!todo.length) break;
        for (const s of todo) { let { at, end } = s; while (/\s/.test(a[at])) at++; while (/\s/.test(a[end - 1])) end--;
          a = a.slice(0, at) + '(' + a.slice(at, end) + ')' + a.slice(end); body = body.slice(0, at) + '(' + body.slice(at, end) + ')' + body.slice(end) } n += todo.length }
      FIX.spots = null; return lit[0] + body + lit[0] });
    writeFileSync(f, out); console.log(`${f}: ${n} bracketed`) }
} else console.log('read [files…] | apply spots.json | strings file.js…');
