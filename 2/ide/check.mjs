// The IDE's examples and libraries, checked (node 2/ide/check.mjs; parametricIDE/test.cjs runs it). Nothing under
// 2/sprout/ is changed: this reads the same engines and rings the suite there does.
// - every example (examples/index.json, in order) runs with no mistake on the referee and compiled, both giving the same
//   cell; its tests cell, when it has one, gives true at every step; an app's draw of its start works; and the host's own
//   check (what the IDE shows as it opens) finds no problem in it
// - every library word (libraries/index.json) has a # note ending "Example: … gives …", and the example gives that on
//   both engines; a library uses only its own words and the rings', so a word copied into a page brings all it needs
// - a library word an example carries (copied in, as the IDE's Copy into the page does) is the library's, letter for letter
// With --show name: an example's cells and their values, on both engines.
import { readFileSync } from 'node:fs';
import * as S from '../sprout/core.js';
import * as C from '../sprout/compile.js';
import { library } from '../sprout/rings.js';
const here = f => new URL(f, import.meta.url), read = f => readFileSync(here(f), 'utf8'), ring = f => read('../sprout/' + f);
const examples = JSON.parse(read('examples/index.json')), libraries = JSON.parse(read('libraries/index.json'));
const engines = [['the referee', S], ['compiled', C]].map(([name, E]) => { const L = library(E, ring); return { name, E, up: E.scope(E.exec(E.load(read('../host/view.sp'), 'view'), L.up).cell, L.up) } });
const bad = [], said = [];
const stopped = f => { try { return f() } catch (e) { if (!(e instanceof S.Fail)) throw e; return 'stopped: ' + e.message } };
const own = it => typeof it.name === 'string' && it.name[0] !== '#';
// a file's top-level cells as text: [name, its lines], a # note with the word it is about
const cellsOf = text => { const lines = text.split('\n'), items = S.load(text).items; return items.map((it, k) => { let end = (items[k + 1]?.line ?? lines.length + 1) - 1; while (end > it.line && !lines[end - 1].trim()) end--; return [String(it.name ?? ''), lines.slice(it.line - 1, end).join('\n')] }) };

// ---- the libraries
const words = new Map();   // word: [library, its note and its lines, as copied into a page]
for (const { file, name } of libraries) { const text = read('libraries/' + file), d = S.load(text), cells = new Map(cellsOf(text)); let count = 0;
  for (const it of d.items.filter(own)) { const note = d.items.find(x => x.name === '#' + it.name)?.chain[0]?.s, m = typeof note === 'string' && / Example: (.*) gives (.*)$/s.exec(note);
    if (!m) { bad.push(`${file}: ${it.name} has no # note ending "Example: … gives …"`); continue }
    words.set(it.name, [name, `${cells.get('#' + it.name)}\n${cells.get(it.name)}`]); count++;
    for (const { name: engine, E, up } of engines) { const got = stopped(() => { const lib = E.scope(E.exec(E.load(text, name), up).cell, up); return E.show(E.exec(E.load(m[1]), lib).last) });
      if (got !== m[2]) bad.push(`${file}: ${it.name}'s example on ${engine} gives ${got}, not ${m[2]}`) } }
  said.push(`${name} ${count}`) }

// ---- the examples
globalThis.onmessage ??= null; globalThis.postMessage ??= () => {};   // the host's worker, for its check, on a database in memory
const warn = console.warn; console.warn = () => {};   // SQLite says it has no browser files here: so it is, in node
const sq = await (await import('../../engine/vendor/sqlite/sqlite3.js')).default({ print() {}, printErr() {}, wasmBinary: readFileSync(here('../../engine/vendor/sqlite/sqlite3.wasm')) }); console.warn = warn;
const W = await import('../host/worker.js'); await W.prepare(async u => readFileSync(new URL(u), 'utf8'), new sq.oo1.DB(':memory:'));
const show = process.argv.indexOf('--show') > 0 ? process.argv[process.argv.indexOf('--show') + 1] : '';
for (const name of examples) { const text = read(`examples/${name}.sp`), d = S.load(text), shown = [];
  if (d.items[0]?.name !== '#notice' || d.items[1]?.name !== '#try') bad.push(`${name}: an example starts with its two notes, #notice (what to see) and #try (what to change)`);
  for (const { name: engine, E, up } of engines) shown.push(stopped(() => { const page = E.exec(E.load(text), up, { effect: () => true }).cell, out = E.show(page, 1, 1), sc = E.scope(page, up);
    if (name === show) for (const it of d.items) { const k = it.name ?? it.change?.[0]; if (k !== undefined && String(k)[0] !== '#') console.log(engine.padEnd(12), String(k).padEnd(18), stopped(() => E.show(E.get(page, k, sc), 1)).slice(0, 400)) }
    const tests = page.f.has('tests') ? E.get(page, 'tests', sc) : null, start = page.f.has('start') ? E.get(page, 'start', sc) : undefined, draw = page.f.has('draw') ? E.get(page, 'draw', sc) : null;
    if (tests) for (let k = 1; k <= E.count(tests.f); k++) if (tests.f.get(k).v !== true) bad.push(`${name}: step ${k} of its tests gives ${E.show(tests.f.get(k).v, 1)} on ${engine}`);
    if (draw) E.toJS(E.call(draw, start, sc, () => true));
    return out }));
  if (shown.some(s => s.startsWith('stopped: '))) bad.push(`${name}: ${shown.find(s => s.startsWith('stopped: '))}`);
  else if (shown[0] !== shown[1]) bad.push(`${name}: the referee and the compiled code give different cells`);
  const checked = stopped(() => C.toJS(W.check(text)));
  if (typeof checked === 'string') bad.push(`${name}: the IDE's check ${checked}`);
  else if (!(checked.loads && checked.ok)) { const e = checked.errors[0] ?? checked.cells.flatMap(c => c.errors)[0]; bad.push(`${name}: the IDE's check finds a problem, line ${e?.line}: ${e?.message}`) }
  for (const [word, lines] of cellsOf(text)) if (words.has(word) && !text.includes(words.get(word)[1])) bad.push(`${name}: its copy of ${word} is not the ${words.get(word)[0]} library's`);
}
console.log(bad.length ? bad.join('\n') + `\n${bad.length} failed` : `all passed: ${examples.length} examples on both engines and in the IDE's check; ${words.size} library words' examples (${said.join(', ')})`);
process.exit(bad.length ? 1 : 0);
