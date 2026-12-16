// The IDE's examples and libraries, checked (node 2/ide/check.mjs; parametricIDE/test.cjs runs it). Nothing under
// 2/sprout/ is changed: this reads the same engines and rings the suite there does.
// - every example (examples/index.json, in order) runs with no mistake on the referee and compiled, both giving the same
//   cell; its tests cell, when it has one, gives true at every step; an app's draw of its start works; and the host's own
//   check (what the IDE shows as it opens) finds no problem in it
// - every library word (libraries/index.json) has a # note ending "Example: … gives …", and the example gives that on
//   both engines; a library uses only its own words and the rings', so a word copied into a page brings all it needs
// - a library word an example carries (copied in, as the IDE's Copy into the page does) is the library's, letter for letter
// - every puzzle (puzzles/index.json, in order) is a page with a title (its file's name in words), a goal, a hint, begin,
//   a solution and check; begin runs with no mistake and its check is not satisfied, the solution's is, on both engines and
//   as the IDE runs it (the host's check, then guard); no puzzle's words exclaim or use a word the owner doesn't
// - every tutorial step (tutorials/index.json: each tutorial's steps in order, each a page like an example, with its own #notice
//   and #try) is checked as an example is; each step has every word the step before it has (it builds on it) and differs from it;
//   the index and the files agree; no step's words exclaim or use a word the owner doesn't; the last step of Five Letters
//   is played through a scripted win and a scripted loss on both engines, by events sent to its own update; and in the IDE
//   (ide.sp, in the host's worker) a step opens as a page not saved yet, Next and Previous move through the series, What
//   changed lists the lines a step adds, and nothing the person had kept or left as a draft is written over
// - ide.sp's own tests cell is satisfied at every step
// - a link (link.js) round-trips: made, opened, the same name and text, plain and compressed, with text that isn't ASCII;
//   a page too long for a link says so; a link that isn't one is refused; a name is made safe
// - a page opened from a link can do no more than any page the IDE checks: every effect it sends is stood in for, and
//   nothing in SQLite changes
// With --show name: an example's cells and their values, on both engines.
import { readFileSync } from 'node:fs';
import * as S from '../sprout/core.js';
import * as C from '../sprout/compile.js';
import { library } from '../sprout/rings.js';
const here = f => new URL(f, import.meta.url), read = f => readFileSync(here(f), 'utf8'), ring = f => read('../sprout/' + f);
const examples = JSON.parse(read('examples/index.json')), libraries = JSON.parse(read('libraries/index.json')), tutorials = JSON.parse(read('tutorials/index.json'));
const steps = tutorials.flatMap(t => t.steps.map(step => [`${t.name}/${step.file}`, read(`tutorials/${t.name}/${step.file}.sp`)]));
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
const db = new sq.oo1.DB(':memory:'), W = await import('../host/worker.js'); await W.prepare(async u => readFileSync(new URL(u), 'utf8'), db);
const idePage = C.toJS(W.check(read('ide.sp'))), ideTests = idePage.cells.find(c => c.name === 'tests');   // ide.sp's own tests cell: every step true
if (!(idePage.loads && idePage.ok) || !ideTests || ideTests.values.slice(0, -1).some(([line, shown]) => shown !== 'true')) bad.push("ide.sp's own tests are not all satisfied");
const show = process.argv.indexOf('--show') > 0 ? process.argv[process.argv.indexOf('--show') + 1] : '';
for (const [name, text] of [...examples.map(name => [name, read(`examples/${name}.sp`)]), ...steps]) { const d = S.load(text), shown = [];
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

// ---- the tutorials: each builds on the one before; the index and the files agree
const banned = /!|\b(function|operator|list|argument|interpreter|maths)\b/i, topWords = text => S.load(text).items.map(it => it.name).filter(name => typeof name === 'string' && name[0] !== '#' && name !== 'tests');
for (const t of tutorials) { const names = t.steps.map(step => step.file);
  if (!t.title || !t.summary || /\n/.test(t.summary + t.title) || new Set(names).size !== names.length) bad.push(`tutorial ${t.name}: its index needs a title, a one-line summary and steps named once each`);
  t.steps.forEach((step, k) => { const text = read(`tutorials/${t.name}/${step.file}.sp`), label = `tutorial ${t.name}, step ${k + 1}`;
    if (!step.title || !step.summary || /\n/.test(step.summary)) bad.push(`${label}: it needs a title and a one-line summary in the index`);
    if (!new RegExp(`^0*${k + 1}-`).test(step.file)) bad.push(`${label}: its file ${step.file} is not numbered ${k + 1}`);
    if (banned.test(text.replace(/!=/g, ''))) bad.push(`${label}: its words exclaim, or use a word the owner doesn't`);
    const d = S.load(text), note = key => d.items.find(it => it.name === key)?.chain[0]?.s;
    if (typeof note('#notice') !== 'string' || note('#notice').split(/(?<=\.) /).length > 3 || typeof note('#try') !== 'string' || note('#try').split(/(?<=\.) /).length > 2) bad.push(`${label}: #notice is two or three sentences (what was added and why) and #try one thing to change`);
    if (k > 0) { const before = read(`tutorials/${t.name}/${t.steps[k - 1].file}.sp`), now = new Set(topWords(text)), lost = topWords(before).filter(word => !now.has(word));
      if (lost.length) bad.push(`${label}: it does not build on the step before: ${lost.join(', ')} gone`) } })
  const texts = t.steps.map(step => read(`tutorials/${t.name}/${step.file}.sp`)); texts.forEach((text, k) => { if (k && texts[k - 1] === text) bad.push(`tutorial ${t.name}, step ${k + 1}: it is the same page as the step before`) }) }


// the last step of Five Letters, played by events sent to its own update: a word turned away, then the secret (a win); and six
// words that are not the secret (a loss); the secret differs from one day to the next; every state draws
const game = read('tutorials/five-letters/' + tutorials.find(t => t.name === 'five-letters').steps.at(-1).file + '.sp'), script = `
check-day : update [start, [on : "begin", today : "2026-12-14"]]
check-play : [state word | update [update [state, [on : "typed", text : word]], [on : "guess"]]]
check-won : check-play [check-play [check-day, "zzzzz"], check-day secret]
check-lost : ((dictionary keep [word | word != (check-day secret)] take 6) fold [check-day, check-play])
check-late : check-play [check-lost, check-day secret]
check-report : [status (check-won), check-won guesses count, check-won message = "Right. The word is {check-day secret}.", share-text (check-won) count, status (check-lost), check-lost guesses count, check-lost message = "Out of tries. The word was {check-day secret}.", share-text (check-lost) count, check-late guesses count, check-day secret != (update [start, [on : "begin", today : "2026-12-15"]] secret), check-lost shake, [draw (check-won), draw (check-lost), draw (check-day)] each [view | view tag]]
`;
const played = [['the referee', S], ['compiled', C]].map(([name, E]) => { const L = library(E, ring), up = E.scope(E.exec(E.load(read('../host/view.sp'), 'view'), L.up).cell, L.up);
  return stopped(() => { const page = E.exec(E.load(game + script), up, { effect: () => true }).cell; return JSON.stringify(E.toJS(E.get(page, 'check-report', E.scope(page, up)))) }) });
if (played[0] !== played[1]) bad.push(`Five Letters, scripted: the referee gives ${played[0]} and the compiled code ${played[1]}`);
else if (played[0] !== '["won",1,true,2,"lost",6,true,7,6,true,0,["column","column","column"]]') bad.push(`Five Letters, scripted: a win and a loss give ${played[0]}`);

// ---- the library browser's index (2/host/library.js, decision 121): every word of Sprout's rings and the IDE's libraries is
// listed once, its examples run on both engines and give their notes' values, and a copy of a word into a page runs the same
const B = await import('../host/library.js'), RG = await import('../sprout/rings.js'), named = x => x.kind ? `${x.kind} ${x.word}` : x.word;
const sources = await B.sourcesOf(u => readFileSync(u, 'utf8'), new URL('../host/library.js', import.meta.url).href), ix = B.indexOf(sources);
const browse = [['the referee', S], ['compiled', C]].map(([name, E]) => ({ name, E, eng: B.engineOf(E, RG, sources) }));
const gaps = ix.all.filter(w => !w.host && !w.examples.length).map(named), owed = ['boolean match', 'cell match', 'number match', 'text match', 'quantities *', 'quantities +'];   // Sprout's own words with no # note yet (2/sprout is not changed here)
if (gaps.join('|') !== owed.join('|')) bad.push(`the browser's words with no example in their note are ${gaps.join(', ')}, not ${owed.join(', ')}`);
for (const w of ix.all) { const key = `${w.ring}|${w.kind}|${w.word}`; if (ix.all.filter(x => `${x.ring}|${x.kind}|${x.word}` === key).length > 1) bad.push(`${w.from}: ${named(w)} is in the browser more than once`) }
sources.forEach((s, ring) => { for (const it of S.load(s.text).items) if (typeof it.name === 'string' && it.name[0] !== '#' && !it.name.startsWith('literal-') && !ix.all.some(w => w.ring === ring && !w.kind && w.word === it.name)) bad.push(`${s.name}: ${it.name} is not in the browser`) });
let copies = 0;
// the words a page can't yet load a copy of (docs/SPROUT-PROBLEMS.md, 26: a word of a kind or a gene reads a record's field inside a cell literal)
const cant = [...new Set(ix.all.filter(w => !w.host && !B.copyLoads(browse[0].eng, w, ix)).map(named))].sort(), owedCant = ['ball-in-court', 'ball-in-court ball', 'dated', 'dated days-open', 'dated due-date', 'dated is-late', 'drawn', 'drawn named', 'drawn seeded', 'quantities', 'ranked', 'ranked before', 'ranked rank'];
if (cant.join('|') !== owedCant.join('|')) bad.push(`the words a copy can't yet load are ${cant.join(', ')}, not the owed ${owedCant.join(', ')}`);
for (const w of ix.all) for (const x of w.examples) for (const { name: engine, E, eng } of browse) {
  const direct = B.runExample(eng, w, x.example);
  if (!w.host && direct !== x.gives) bad.push(`${w.from} ${named(w)}: its example gives ${direct} on ${engine}, not ${x.gives}`);
  if (w.host || cant.includes(named(w))) continue;
  // a copy into an empty page: the word and the words it uses, with probe holding the example; it gives what the library's word does
  const page = B.copyText(ix, w, '') + `probe : (${x.example})\n`; copies++;
  let got; try { const made = E.exec(E.load(page), eng.up).cell; got = E.show(E.get(made, 'probe', E.scope(made, eng.up))) } catch (e) { got = 'stopped: ' + (e.message ?? e) }
  if (got !== direct) bad.push(`a copy of ${named(w)} into a page gives ${got} on ${engine}, not ${direct}`);
}

// ---- the puzzles
const puzzles = JSON.parse(read('puzzles/index.json')), codeOf = (name, text) => `#puzzle : "${name}"\n${text}\n`;
for (const name of puzzles) { const source = read(`puzzles/${name}.sp`), title = name.split('-').slice(1).join(' ');
  if (/!|\b(function|operator|list|argument|interpreter|maths)\b/i.test(source.replace(/!=/g, ''))) bad.push(`puzzle ${name}: its words exclaim, or use a word the owner doesn't`);
  for (const { name: engine, E, up } of engines) { const told = stopped(() => { const made = E.exec(E.load(source), up, { effect: () => true }).cell, sc = E.scope(made, up), part = k => E.get(made, k, sc);
      for (const k of ['title', 'goal', 'hint', 'begin', 'solution']) if (typeof part(k) !== 'string' || !part(k)) return `has no ${k}`;
      if (part('title').toLowerCase() !== title) return `its title is not its file's name in words (${title})`;
      const tried = k => { const code = codeOf(name, part(k)), ran = stopped(() => { const page = E.exec(E.load(code), up, { effect: () => true }).cell; E.show(page, 1, 1); return page });
        if (typeof ran === 'string') return ran; const met = stopped(() => E.call(part('check'), E.list([ran, code]), sc, () => true)); return met === true ? 'satisfied' : 'not yet' };
      const [begin, solved] = [tried('begin'), tried('solution')];
      return begin.startsWith('stopped: ') ? `its begin doesn't run: ${begin}` : begin === 'satisfied' ? 'its begin already satisfies its check' : solved !== 'satisfied' ? `its solution gives ${solved}` : '' });
    if (told) bad.push(`puzzle ${name} on ${engine}: ${told}`) } }
// the IDE itself (ide.sp, in the host's worker): a puzzle picked opens under a free name, its begin with no problem and
// not yet satisfied; the solution typed in is satisfied and remembered; the next one opens from there
const kept = () => ['versions', 'changes', "drafts where name in ('ide', 'counter')"].map(t => db.selectValue(`select count(*) from ${t}`)).join(' ');   // a draft of the person's own page is the IDE's doing, and theirs
for (const [name, text] of [['ide', read('ide.sp')], ['counter', read('../editor/pages/counter.sp')], ['get-20-with-brackets', 'mine : 1\n'], ...puzzles.map(name => [`puzzle-${name}`, read(`puzzles/${name}.sp`)]), ...steps.map(([name, text]) => [`tutorial-${name.replace('/', '-')}`, text])]) db.exec({ sql: "insert into versions values (?, 1, '', 'shipped', ?)", bind: [name, text] });
await W.opened('ide', read('ide.sp'), '2027-04-19');
const at = (state, ...path) => path.reduce((v, k) => v?.[k], state);
for (const name of puzzles) { const made = S.exec(S.load(read(`puzzles/${name}.sp`)), engines[0].up, { effect: () => true }).cell, part = k => S.get(made, k, engines[0].up), before = kept();
  const opened = await W.sent({ on: 'puzzle', name: `puzzle-${name}` }), problems = [...opened.result.errors, ...opened.result.cells.flatMap(c => c.errors)];
  await W.sent({ on: 'edit', text: codeOf(name, part('solution')) }); const solved = await W.sent({ on: 'rest' });
  const told = at(opened, 'source') !== codeOf(name, part('begin')) ? 'does not open with its begin' : at(opened, 'name') !== (name === '01-get-20-with-brackets' ? 'get-20-with-brackets-2' : name.split('-').slice(1).join('-')) ? `opens as ${at(opened, 'name')}, over a kept page or under the wrong name`
    : problems.length ? `the IDE finds a problem in its begin, line ${problems[0].line}: ${problems[0].message}` : at(opened, 'puzzle', 'name') !== name ? 'the IDE does not see which puzzle the page is' : at(opened, 'puzzle', 'met') !== false ? 'the IDE finds its begin satisfied'
    : at(solved, 'puzzle', 'met') !== true ? 'the IDE finds its solution not satisfied' : !solved.solved.includes(name) ? 'solved, it is not remembered' : kept() !== before ? 'opening and solving it changed what SQLite keeps' : '';
  if (told) bad.push(`puzzle ${name} in the IDE: ${told}`) }

// tutorials in the IDE: with a page of the person's own open and changed (kept as its draft), a step opens as a page not saved yet
// under a free name; Next step twice, then Previous step, each a page of its own; What changed lists the lines a step adds and puts
// them away; the last step has no next; and the person's page, its version and its draft are as they were
{ const tut = tutorials[0], file = k => read(`tutorials/${tut.name}/${tut.steps[k - 1].file}.sp`), person = at(await W.sent({ on: 'open', name: 'counter' }), 'source'), edited = person + 'extra : 1\n';
  await W.sent({ on: 'edit', text: edited }); await W.sent({ on: 'rest' }); await W.sent({ on: 'tutorial-index', index: tutorials });
  const problem = state => [...state.result.errors, ...state.result.cells.flatMap(c => c.errors)][0], told = [];
  const first = await W.sent({ on: 'tutorial', name: tut.name, number: 1 }), second = await W.sent({ on: 'tutorial-move', by: 1 }), third = await W.sent({ on: 'tutorial-move', by: 1 }), back = await W.sent({ on: 'tutorial-move', by: 0 - 1 });
  for (const [state, number] of [[first, 1], [second, 2], [third, 3], [back, 2]]) { const got = `${tut.name}-${number}`, here = `step ${number}`;
    if (at(state, 'name') !== got || at(state, 'source') !== file(number) || at(state, 'version') !== 0 || at(state, 'saved') !== at(state, 'source') || at(state, 'tutorial', 'number') !== number) told.push(`${here} opens as ${at(state, 'name')}, not as its own text under ${got}, not saved`);
    if (problem(state)) told.push(`${here}: the IDE finds a problem, line ${problem(state).line}: ${problem(state).message}`) }
  if (!/step 1 of 8: not saved yet/.test(at(first, 'note'))) told.push(`the first step says ${at(first, 'note')}`);
  const shown = await W.sent({ on: 'tutorial-changes' }), lines = at(shown, 'tutorial', 'changes'), hidden = await W.sent({ on: 'tutorial-changes' });
  if (!Array.isArray(lines) || !lines.length || lines.some(line => !file(2).includes(line.replace(/…$/, '')) || /^#(notice|try)/.test(line)) || !lines.some(line => line.startsWith('typed') || line.includes('"typed"')) || at(hidden, 'tutorial', 'changes') !== false) told.push(`What changed gives ${JSON.stringify(lines)?.slice(0, 120)}, and put away ${at(hidden, 'tutorial', 'changes')}`);
  const last = await W.sent({ on: 'tutorial', name: tut.name, number: tut.steps.length }), past = await W.sent({ on: 'tutorial-move', by: 1 }), none = await W.sent({ on: 'tutorial', name: tut.name, number: 99 });
  if (at(past, 'name') !== at(last, 'name') || at(past, 'tutorial', 'number') !== tut.steps.length || at(none, 'tutorial', 'number') !== tut.steps.length || !/not here/.test(at(none, 'note'))) told.push('past the last step, or at a step that is not there, the IDE moved');
  const home = await W.sent({ on: 'open', name: 'counter' });
  if (at(home, 'source') !== person || at(home, 'version') !== 1 || at(home, 'draft', 'source') !== edited || at(home, 'tutorial') !== false) told.push("the person's own page, its version or its draft is not as it was left");
  if (db.selectValue("select count(*) from versions where name like ?", [`${tut.name}-%`]) !== 0) told.push('a step was saved without Save');
  if (process.env.SHOW) console.log(JSON.stringify({ names: [first, second, third, back].map(x => at(x, 'name')), lines, past: at(past, 'tutorial'), none: at(none, 'note'), home: [at(home, 'version'), at(home, 'tutorial')] }));
  if (told.length) bad.push('tutorials in the IDE: ' + told.join('; ')) }

// ---- a link
const L = await import('./link.js'), base = 'https://taskiap.com/2/ide/';
{ const pages = [['hello', 'title : "Hello"\n'], ['café-crème', 'said : "Ça va, 世界? 🌱 ± \\{step}"\nsteps : 1\n'], ['life', read('examples/11-life.sp')], ['', '']];
  for (const [name, text] of pages) for (const plain of [false, true]) { const made = await L.make(name, text, base, plain), back = made.address ? await L.open(new URL(made.address).hash) : null;
    if (!made.address || !made.address.startsWith(base + '#page=') || /[^\x21-\x7e]/.test(made.address) || back?.name !== (name || 'sent-page') || back?.text !== text) bad.push(`a link to ${name || 'an empty page'} (${plain ? 'plain' : 'compressed'}) does not come back as it was sent`) }
  const life = [await L.make('life', read('examples/11-life.sp'), base), await L.make('life', read('examples/11-life.sp'), base, true)];
  if (!(life[0].address.length < life[1].address.length)) bad.push('a compressed link is no shorter than a plain one');
  const long = await L.make('ide', Array.from({ length: 4000 }, (_, k) => `name-${k * 7919 % 4001} : ${k * 31 % 977}`).join('\n'), base);
  if (long.address || !(long.long > L.LIMIT)) bad.push('a page too long for a link is not refused');
  for (const hash of ['', '#', '#page=', '#page=z.AAAA', '#page=c.!!!!', '#page=c.AAAA', '#page=p.' + Buffer.from([0xff, 0xfe, 0x0a]).toString('base64url'), '#other=1']) { const got = await L.open(hash);
    if (hash.startsWith('#page=') ? !got?.problem : got !== null) bad.push(`the address ending ${hash || '(nothing)'} is not ${hash.startsWith('#page=') ? 'refused' : 'left alone'}`) }
  const named = (await L.open(new URL((await L.make('../Ide <b>"x"', 'a : 1', base)).address).hash)).name; if (named !== 'ide-b-x') bad.push(`a link's name is not made safe (${named})`);
  // untrusted text: what a page from a link can do in the IDE. It is checked and run as any page is, so each effect is stood in for
  // through the IDE: a link's page opens under a free name, not saved, with its text as sent; and untrusted as it is, it can
  // do no more than any page the IDE checks: this one sends every effect a page can (at its top, in update, in draw), is
  // checked, previewed and pressed, and nothing SQLite keeps changes
  const sly = 'kind : "app"\nstart : [taps : 0]\ngrab : [name : "ide", source : "broken"] save\nupdate : [state event | [name : "counter", source : "gone"] save, [name : "ide", source : "taken : 1"] swap, [on : "tap"] notify, [name : "counter", base : 1, source : "drafted"] draft, "rfis" save [id : "rfi-1", status : "Closed"], state taps := (state taps + 1), state]\ndraw : [state | [name : "ide", source : "drawn"] save, column [heading "taps {state taps}", button ["Tap", "tap"]]]\n';
  const before = kept(), link = await L.make('ide', sly, base), page = await L.open(new URL(link.address).hash);
  const opened = await W.sent({ on: 'link', ...page }); await W.sent({ on: 'preview', event: 'tap' }); await W.sent({ on: 'run' }); const pressed = await W.sent({ on: 'preview', event: 'tap' });
  if (at(opened, 'name') !== 'ide-2' || at(opened, 'source') !== sly || at(opened, 'saved') !== sly || at(opened, 'version') !== 0) bad.push(`a link's page opens as ${at(opened, 'name')} version ${at(opened, 'version')}, not as its own text under a free name`);
  if (at(pressed, 'preview', 'state', 'taps') !== 2 || at(pressed, 'preview', 'fault') !== '') bad.push(`the page that sends every effect did not run in the preview (${at(pressed, 'preview', 'fault')}), so it showed nothing`);
  if (kept() !== before) bad.push(`a page from a link changed what SQLite keeps (${before} before, ${kept()} after)`);
  if (db.selectValue("select count(*) from versions where name in ('ide-2', 'counter', 'ide') and n > 1")) bad.push('a page from a link was saved without Save');
  const refused = await W.sent({ on: 'link', problem: 'This link holds no page.' }); if (refused.note !== 'This link holds no page.' || refused.name !== 'ide-2') bad.push('a link that can\'t be read is not said plainly, or opens something');
}
console.log(bad.length ? bad.join('\n') + `\n${bad.length} failed` : `all passed: ${examples.length} examples on both engines and in the IDE's check; ${ix.all.length} words in the browser, ${copies} copies into a page run on both engines (${cant.length} words owed, docs/SPROUT-PROBLEMS.md 26); ${words.size} library words' examples (${said.join(', ')}); ${puzzles.length} puzzles (begin runs and is not yet satisfied, the solution is, on both engines and as the IDE runs them); ${steps.length} tutorial steps (each builds on the one before, runs on both engines; Five Letters is played through a win and a loss; in the IDE a step opens unsaved, Next and Previous move, What changed lists the added lines, and the person's page and draft are as left); a link round-trips, a long page is refused, and a page from a link changes nothing kept`);
process.exit(bad.length ? 1 : 0);
