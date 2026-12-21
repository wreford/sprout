// Sprout beside Python and JavaScript (2/sprout-beside.html): runs every example here, Sprout on both its engines, Python
// and JavaScript as they are, and checks the page shows each program as written, what it really prints and the counts
// measured here. node 2/lab/beside/check.js (prints "all match"); --write puts them into the page.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import * as S from '../../sprout/core.js';
import * as C from '../../sprout/compile.js';
import { library } from '../../sprout/rings.js';
import { colourBlock, libraryWords } from '../../host/colour.js';   // the one colouring of Sprout
const here = new URL('./', import.meta.url), dir = here.pathname, PAGE = new URL('../../sprout-beside.html', here);
const read = f => readFileSync(new URL(f, here), 'utf8'), lib = f => read('../../sprout/' + f);
const words = await libraryWords(p => readFileSync(new URL('../../' + p, here), 'utf8'));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Python's traceback caret/tilde decoration changes across minor versions.
// Keep the actual exception, source lines and stack frames exact, but omit
// the version-specific pointer art so the published fixture is portable.
const stableTrace = t => t.split('\n').filter(line => !/^\s*[~^]+\s*$/.test(line)).join('\n');
const run = (cmd, args) => { const r = spawnSync(cmd, args, { cwd: dir, encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8', NO_COLOR: '1' } });
  const err = r.stderr.replaceAll(dir, '').trimEnd(); return { out: r.stdout.trimEnd(), err: cmd === 'python3' ? stableTrace(err) : err } };   // what it prints, and where and why it stopped
// Sprout, as the suite runs it: what it prints, then its value, or where and why it stopped; the same on both engines
const engines = [S, C].map(E => { let out = []; E.hooks.log = s => out.push(s); const up = library(E, lib).up;
  return src => { out = []; try { return { out: [...out, E.show(E.exec(E.load(src), up).last)].join('\n'), err: '' } }
    catch (e) { if (!(e instanceof S.Fail)) throw e; return { out: out.join('\n'), err: e.message } } } });
const shown = r => esc(r.out) + (r.err ? `${r.out ? '\n' : ''}<span class="stopped">${esc(r.err)}</span>` : '');   // an error in each language's own words
// the counts: lines that aren't blank, and tokens (each word, number or mark of punctuation), the same rule for all three
const lines = t => t.split('\n').filter(l => l.trim()).length, tokens = t => (t.match(/\w+|[^\w\s]/g) || []).length;
const [py, node] = [run('python3', ['--version']).out.match(/\d+\.\d+/)[0], process.versions.node.split('.')[0]];

const bad = [], blocks = new Map();
for (const stem of readdirSync(dir).filter(f => f.endsWith('.sp')).map(f => f.slice(0, -3)).sort()) {
  const src = { sp: read(stem + '.sp'), py: read(stem + '.py'), js: read(stem + '.js') };
  const [a, b] = engines.map(e => e(src.sp));
  if (shown(a) !== shown(b)) bad.push(`${stem}.sp: the engines differ:\n  ${shown(a)}\n  ${shown(b)}`);
  const ran = { sp: a, py: run('python3', ['-I', '-B', stem + '.py']), js: run('node', [stem + '.js']) };
  const fig = (k, name, code) => `<figure><figcaption>${name}</figcaption><pre class="code">${code}</pre><pre class="out" data-of="${stem}.${k}">${shown(ran[k])}</pre></figure>`;
  blocks.set(stem, `<div class="three">\n${fig('sp', 'Sprout', colourBlock(src.sp.trimEnd(), words))}\n${fig('py', 'Python', esc(src.py.trimEnd()))}\n${fig('js', 'JavaScript', esc(src.js.trimEnd()))}\n</div>\n` +
    `<p class="counted">Counted: Sprout ${lines(src.sp)} lines, ${tokens(src.sp)} tokens; Python ${lines(src.py)} lines, ${tokens(src.py)} tokens; JavaScript ${lines(src.js)} lines, ${tokens(src.js)} tokens.</p>`);
}
// the library example is ring 3's own word, as written there, and Python's doctest of the same passes
if (!read('08-example.sp').split('\n').slice(0, 2).every(l => lib('batteries.sp').split('\n').includes(l))) bad.push('08-example.sp: not as ring 3 writes risk-chance');
const doc = run('python3', ['-I', '-B', '-m', 'doctest', '08-example.py']); if (doc.out || doc.err) bad.push('08-example.py: its doctest fails: ' + doc.out + doc.err);
blocks.set('versions', `Python ${py} and Node ${node}`);

let page = readFileSync(PAGE, 'utf8');
for (const [k, html] of blocks) { const re = new RegExp(`(<!-- beside ${k} -->)[^]*?(<!-- /beside -->)`);
  if (!re.test(page)) { bad.push(`the page has no place for ${k}`); continue }
  const now = page.match(re)[0], want = `<!-- beside ${k} -->${k === 'versions' ? html : '\n' + html + '\n'}<!-- /beside -->`;
  if (k === 'versions' && process.argv[2] !== '--write') { if (!/^<!-- beside versions -->Python \d+\.\d+ and Node \d+<!-- \/beside -->$/.test(now)) bad.push('Invalid recorded runtime versions'); continue }
  if (now !== want) { if (process.argv[2] === '--write') page = page.replace(re, () => want); else bad.push(`the page's ${k} isn't what runs here (node 2/lab/beside/check.js --write)`) } }
if (process.argv[2] === '--write') writeFileSync(PAGE, page);
console.log(bad.length ? bad.join('\n') : 'all match');
process.exitCode = bad.length ? 1 : 0;
