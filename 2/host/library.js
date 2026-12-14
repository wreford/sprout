// The IDE's library browser and the page's map (2/ide/, decision 111, step 3), drawn here in the tab. The words, their # notes,
// examples and source are read from Sprout's own files (the rings in 2/sprout/, the host's view words, the IDE's libraries) as
// they are now. A word's examples run here, on Sprout's engine, when its card opens (decision 121); nothing is copied until
// the person copies it.
import { load } from '../sprout/read.js';
import { colour, made } from './colour.js';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const KINDS = ['cell', 'number', 'text', 'boolean'];   // the literal kinds; a gene's words join onto literal-cell
const phone = () => matchMedia('(max-width: 899px)').matches;

// a file's words: its top-level words, the words a kind adds (literal-k : literal-k .. [ … ]) and a gene's (name : [ … ], joined
// onto the words cells answer). Each: the word, its kind ('' for a top-level word, else the kind or the gene's name), its note
// before its examples, its examples with what each gives, its source (read-only, with its indent taken off) and its note as
// written. refs: every name its lines use (the uses are worked out across the rings, in indexOf).
export function wordsOf(text) {
  const lines = text.split('\n'), out = [];
  const block = (from, to) => { const indent = (lines[from - 1] ?? '').search(/\S/); return lines.slice(from - 1, to).map(l => l.slice(Math.max(indent, 0))).join('\n').trimEnd() };
  const each = (items, end, kind) => items.forEach((item, k) => {
    const word = item.name; if (typeof word !== 'string' || word[0] === '#') return;
    let last = (items[k + 1]?.line ?? end + 1) - 1; while (last > item.line && !lines[last - 1].trim()) last--;
    const inner = item.chain.at(-1)?.c;
    if (word.startsWith('literal-')) return inner && each(inner.items, last - 1, word.slice(8));   // its closing ] left out; a join (literal-cell : literal-cell .. dated) is no word
    const gene = !kind && item.chain.length === 1 && !!inner && !inner.inputs.length;
    const n = items.find(x => x.name === '#' + (word === 'count' ? 'count-word' : word)), note = String(n?.chain[0]?.s ?? '');
    const parts = note.split(/(?:^|\s)Example: /), examples = parts.slice(1).map(p => { const i = p.lastIndexOf(' gives '); return i < 0 ? { example: p.trim(), gives: '' } : { example: p.slice(0, i).trim(), gives: p.slice(i + 7).trim() } });
    out.push({ word, kind, gene, about: parts[0].trim(), examples, line: item.line, source: block(item.line, last),
      noted: n && n.line < item.line ? block(n.line, item.line - 1) : '', refs: [...walk(item.chain)], exRefs: examples.flatMap(x => { try { return [...walk(load(x.example).items.flatMap(i => i.chain))] } catch (e) { return [] } }) });   // the words it uses; and those its examples name (top-level words only: a copy brings them too)
    if (gene) each(inner.items, last - 1, word);
  });
  each(load(text).items, lines.length, '');
  return out;
}

// the rings in the order they stack (a word uses the words of its own ring and the rings below it): Sprout's standard, extended
// and batteries libraries, the host's view words (documented the same way, but not all with examples), then the IDE's libraries.
// get(url) gives a file's text (fetch in the tab, read in check.mjs); base is the URL of 2/host/library.js
export async function sourcesOf(get, base) {
  const at = u => get(new URL(u, base)), ide = JSON.parse(await at('../ide/libraries/index.json'));
  return [
    ...await Promise.all([['Standard', 'lib.sp'], ['Extended', 'ext.sp'], ['Batteries', 'batteries.sp']].map(async ([name, file]) => ({ name, file, text: await at('../sprout/' + file) }))),
    { name: 'Views', file: 'view.sp', host: true, text: await at('view.sp') },
    ...await Promise.all(ide.map(async l => ({ name: l.name, file: l.file, ide: true, text: await at('../ide/libraries/' + l.file) }))) ];
}

// every word of the sources, once (id: its place in all), with its ring, kind and file, and its uses and used by (the words it
// names that a ring at or below its own makes: its own ring first, then the nearest, a top-level word before a kind's)
export function indexOf(sources) {
  const all = [];
  sources.forEach((s, ring) => wordsOf(s.text).forEach(w => all.push({ ...w, id: all.length, ring, from: s.name, file: s.file, ide: !!s.ide, host: !!s.host, usedBy: [], uses: [] })));
  const named = new Map(); for (const w of all) (named.get(w.word) ?? named.set(w.word, []).get(w.word)).push(w);
  const pick = (n, w, top) => (named.get(n) ?? []).filter(c => c !== w && c.ring <= w.ring && (!top || c.kind === '')).sort((a, b) => (b.ring === w.ring) - (a.ring === w.ring) || (a.kind !== '') - (b.kind !== '') || b.ring - a.ring)[0];
  for (const w of all) { const got = new Set(); for (const n of new Set(w.refs)) { const c = pick(n, w); if (c) got.add(c.id) } for (const n of new Set(w.exRefs)) { const c = pick(n, w, true); if (c) got.add(c.id) } w.uses = [...got] }
  for (const w of all) for (const u of w.uses) all[u].usedBy.push(w.id);
  const rings = sources.map((s, ring) => ({ name: s.name, file: s.file, ide: !!s.ide, host: !!s.host, words: all.filter(w => w.ring === ring).map(w => w.id) }));
  return { all, rings };
}
export const named = x => x.kind ? `${x.kind} ${x.word}` : x.word;   // a kind's word with its kind: two rings can give a word of one name

// the text a copy puts into a page (above the cell the caret is in): the word, then, for an IDE library's word, the words of its
// file it uses, each after the ones it uses. A top-level word goes in as its note and lines. A kind's words, and a gene's (its words are copied, not
// the gene), go in as one join per literal kind (literal-cell : literal-cell .. [ … ]) with each word changed in it (name := …,
// its note #name := …): the library already has those names, and a join with a name the left side has is an error (problem 26)
export function copyText(ix, w, page) {
  const need = [], seen = new Set(), take = x => { if (seen.has(x.id)) return; seen.add(x.id);
    if (x.gene) return ix.all.filter(m => m.ring === x.ring && m.kind === x.word).forEach(take);
    x.uses.map(u => ix.all[u]).filter(y => w.ide && y.ide && y.from === w.from).forEach(take); need.push(x) };   // Sprout's own words are in every page already: a Sprout word copies only itself; an IDE library's words come with it
  take(w);
  const has = name => page.split('\n').some(l => l.startsWith(name + ' :'));
  const blocks = [], joined = new Map();
  for (const x of need) {
    if (!x.kind) { if (!has(x.word)) blocks.push(`${x.noted ? x.noted + '\n' : ''}${x.source}`); continue }
    const target = KINDS.includes(x.kind) ? x.kind : 'cell';
    if (has(`literal-${target}`)) continue;
    const escapeRe = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), noteName = x.word === 'count' ? 'count-word' : x.word;   // count's note is #count-word
    const changed = x.source.replace(new RegExp('^' + escapeRe(x.word) + ' :'), m => m + '='), note = x.noted ? x.noted.replace(new RegExp('^(\\s*#' + escapeRe(noteName) + ') :'), '$1 :=') : '';
    (joined.get(target) ?? joined.set(target, []).get(target)).push((note ? note + '\n' : '') + changed) }
  for (const [target, words] of joined) blocks.push(`literal-${target} : literal-${target} .. [\n${words.join('\n\n').split('\n').map(l => '  ' + l).join('\n')}\n]`);
  return blocks.join('\n\n') + '\n\n';
}

// whether a copy of a word loads in a page (a word that reads a record's field in a join doesn't yet: docs/SPROUT-PROBLEMS.md, 26)
export function copyLoads(eng, w, index = ix) { const S = eng.S; try { const text = copyText(index, w, ''); for (const x of w.examples.length ? w.examples : [{ example: '1' }]) { const page = S.exec(S.load(text + `probe : (${x.example})\n`), eng.up).cell; S.show(S.get(page, 'probe', S.scope(page, eng.up))) } return true } catch (e) { return false } }

// the examples: Sprout's engine, the rings as a page runs in (lib, ext, batteries), the views on top, and each IDE library's own
// scope (its words, which the examples of its words see); made once, when a card first asks
let engine = null;
export const engineOf = (S, R, sources) => {
  const texts = new Map(sources.filter(s => !s.ide && !s.host).map(s => [s.file, s.text])), L = R.library(S, f => texts.get(f));
  const view = sources.find(s => s.host);
  return { S, up: S.scope(S.exec(S.load(view.text, 'view'), L.up).cell, L.up), libs: new Map(), sources };
};
const ensure = sources => engine ??= Promise.all([import('../sprout/core.js'), import('../sprout/rings.js')]).then(([S, R]) => engineOf(S, R, sources));
// the value an example gives, as Sprout shows it, or the stop it ends with
export function runExample(eng, w, example) {
  const S = eng.S;
  let scope = eng.up;
  try {
    if (w.ide) { if (!eng.libs.has(w.from)) eng.libs.set(w.from, S.scope(S.exec(S.load(eng.sources.find(s => s.name === w.from).text, w.from), eng.up).cell, eng.up)); scope = eng.libs.get(w.from) }
    return S.show(S.exec(S.load(example), scope).last);
  } catch (e) { return 'stopped: ' + (e.message ?? e) }
}

// ---- the library (Pharo's browser): the rings as tabs, a ring's words grouped by kind (or the words a search finds), a word's card
// (its note, examples run here, uses and used by, its source read-only, the lines of this page that use it); Enter opens the first
// word a search finds; a word dragged onto the code, or Insert, puts it at the caret, Copy into the page copies it and the words it uses
let ix = null, indexing = null;
const indexP = () => indexing ??= sourcesOf(u => fetch(u).then(r => { if (!r.ok) throw new Error(`${u.pathname} ${r.status}`); return r.text() }), import.meta.url).then(srcs => { ix = indexOf(srcs); ix.sources = srcs; return ix });
function codeArea() { return document.querySelector('.v-code-edit .code-ta') }
// a word put at the caret, a space either side where it would run into its neighbours, as typing it would (so Undo takes it back)
function insert(word) {
  const ta = codeArea(); if (!ta) return; const at = ta.selectionStart, end = ta.selectionEnd, v = ta.value;
  const text = (at > 0 && !/[\s[(]/.test(v[at - 1]) ? ' ' : '') + word + (end < v.length && !/[\s\])]/.test(v[end]) ? ' ' : '');
  if (!matchMedia('(pointer: coarse)').matches) ta.focus({ preventScroll: true });
  ta.setRangeText(text, at, end, 'end'); ta.dispatchEvent(new Event('input'));
}
// a word copied into the page above the cell the caret is in (a page's step sees only the words made above it), as typing would
function copyIn(w) {
  const ta = codeArea(); if (!ta) return; const v = ta.value, text = copyText(ix, w, v); if (text.trim() === '') return;
  let k = v.slice(0, ta.selectionStart).split('\n').length - 1, lines = v.split('\n'); while (k > 0 && /^(\s|$)/.test(lines[k])) k--; while (k > 0 && lines[k - 1][0] === '#') k--;
  const at = lines.slice(0, k).join('\n').length + (k ? 1 : 0);
  if (!matchMedia('(pointer: coarse)').matches) ta.focus({ preventScroll: true });
  ta.setRangeText(text, at, at, 'end'); ta.dispatchEvent(new Event('input'));
}

export function library(el, n, send) {
  el._n = n; el._send = send;
  if (!el._ui) { el._ui = { ring: 0, id: null, find: '' };
    el.innerHTML = '<input class="lib-find" type="search" placeholder="Find a word" aria-label="Find a word in the library" autocapitalize="off" autocomplete="off" spellcheck="false"><div class="lib-rings" role="tablist"></div><div class="lib-words" role="listbox" aria-label="Words"></div><div class="lib-card" aria-live="polite"></div>';
    el.querySelector('.lib-find').addEventListener('input', e => { el._ui.find = e.target.value.trim().toLowerCase(); show(el) });
    el.querySelector('.lib-find').addEventListener('keydown', e => {   // Enter opens the first word found; Down goes into the list
      if (e.key === 'Enter') { const first = el.querySelector('.lib-words [data-id]'); if (first) { e.preventDefault(); open(el, +first.dataset.id) } }
      else if (e.key === 'ArrowDown') { const first = el.querySelector('.lib-words [data-id]'); if (first) { e.preventDefault(); first.focus() } } });
    el.querySelector('.lib-words').addEventListener('keydown', e => {   // arrows move through the list; Enter opens (a button's own click)
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; const all = [...el.querySelectorAll('.lib-words [data-id]')], k = all.indexOf(document.activeElement);
      if (k < 0) return; e.preventDefault(); all[Math.max(0, Math.min(all.length - 1, k + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus() });
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const u = el._ui, d = b.dataset;
      if (d.ring !== undefined) { u.ring = +d.ring; u.find = ''; el.querySelector('.lib-find').value = ''; u.id = null; return show(el) }
      if (d.id !== undefined) return open(el, +d.id);
      if (d.open !== undefined) return open(el, +d.open);
      if (d.back !== undefined) { u.id = null; show(el); return el.querySelector('.lib-words [data-id]')?.focus?.() }
      if (d.line) return el._send({ ...el._n.on, line: +d.line });
      if (d.insert !== undefined) { insert(ix.all[u.id].word); return el._n.done && el._send(el._n.done) }
      if (d.copy !== undefined) { copyIn(ix.all[u.id]); return el._n.done && el._send(el._n.done) } });
    el.addEventListener('dragstart', e => { const b = e.target.closest('[data-id]'); if (b) e.dataTransfer.setData('text/plain', ix.all[+b.dataset.id].word) });
    indexP().then(() => show(el), e => { el.querySelector('.lib-card').textContent = `The library could not be read: ${e.message}` }) }
  if (el._find !== n.find) { const first = el._find === undefined; el._find = n.find; if (!first || n.find) requestAnimationFrame(() => el.querySelector('.lib-find')?.focus()) }   // Find a word in the library: the box takes the keys, even on the first opening
  if (ix && el._ui.id !== null) card(el);   // the page changed: where the word is used, again
}
// a word opened: its card (on a phone, a sheet over the list; on a desk, beside it, the library made wide enough to hold both)
function open(el, id) {
  const u = el._ui; u.id = id; u.ring = ix.all[id].ring;   // the search stays: Back comes to its words
  if (!phone()) { const bench = el.closest('.bench'); if (bench && el.clientWidth < 500) bench.style.setProperty('--library-wide', '560px') }
  show(el);
}
function show(el) {
  if (!ix) return; const u = el._ui, q = u.find, { all, rings } = ix, ring = rings[u.ring];
  el.dataset.sheet = u.id !== null ? 'word' : 'list';
  const list = q ? all.filter(w => { w.hay ??= w.about.toLowerCase(); return w.word.includes(q) || w.hay.includes(q) }).map(w => [w.word.startsWith(q) ? 0 : w.word.includes(q) ? 1 : 2, w]).sort((a, b) => a[0] - b[0]).map(([, w]) => w)
    : null;
  el.querySelector('.lib-rings').innerHTML = rings.map((r, k) => `<button class="${!q && k === u.ring ? 'on' : ''}" data-ring="${k}" role="tab" aria-selected="${!q && k === u.ring}"${r.ide ? ' title="An IDE library: its words are copied into the page"' : r.host ? ' title="The host\'s view words"' : ''}>${esc(r.name)} <small>${r.words.length}</small></button>`).join('');
  const row = w => `<button draggable="true" class="${w.id === u.id ? 'on' : ''}" data-id="${w.id}" role="option" title="Drag onto the code, or open it and Insert"><b>${esc(w.word)}</b>${w.kind ? `<small>${esc(w.kind)}</small>` : ''}${q ? `<small>${esc(rings[w.ring].name)}</small>` : ''}</button>`;
  const html = list ? list.slice(0, 200).map(row).join('') : (() => { let out = '', kind = null; for (const id of ring.words) { const w = all[id]; if (w.kind !== kind) { kind = w.kind; if (kind) out += `<p class="lib-group">${esc(kind)} <small>${ring.words.filter(i => all[i].kind === kind).length}</small></p>` } out += row(w) } return out })();
  el.querySelector('.lib-words').innerHTML = list ? (html || '<p>No word fits.</p>') : html;
  el.querySelector('.lib-words').dataset.count = list ? list.length : ring.words.length;
  card(el);
}
function card(el) {
  const u = el._ui, w = u.id === null ? null : ix.all[u.id], box = el.querySelector('.lib-card');
  if (!w) { box.innerHTML = ''; box._h = ''; return }
  const re = new RegExp(`(^|[\\s[\\]():,|~{}])${w.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[\\s[\\]():,|~{}])`), used = [];
  (codeArea()?.value ?? '').split('\n').forEach((l, k) => { if (re.test(l.replace(/"(?:[^"\\]|\\.)*"/g, '""'))) used.push(k + 1) });   // not inside a text
  const link = ids => ids.length ? ids.map(i => `<button data-open="${i}">${esc(named(ix.all[i]))}</button>`).join(' ') : '<small>none</small>';
  const name = ix.rings[w.ring].name, from = w.ide ? `the IDE's ${name} library` : w.host ? `the host's ${name}` : name;
  const where = `${w.kind ? `a word of a ${esc(w.kind)}, ` : ''}${esc(from)} (${esc(w.file)}), line ${w.line}`;
  const h = `<div class="lib-head"><button class="lib-back" data-back>All words</button><b draggable="true" data-id="${w.id}">${esc(w.word)}</b><small>${where}</small><button class="v-button insert" data-copy title="Copies it above the cell the caret is in, with the words it uses that the page lacks">Copy into the page</button><button class="v-button insert" data-insert title="Puts its name at the caret">Insert</button></div>`
    + (w.about ? `<p>${esc(w.about)}</p>` : '')
    + (w.examples.length ? w.examples.map((x, k) => `<p class="lib-example" data-ex="${k}"><code>${esc(x.example)}</code> <small>gives</small> <code class="lib-got">${esc(x.gives)}</code></p>`).join('') : '<p class="lib-example"><small>No example in its note.</small></p>')
    + `<p class="lib-links"><small>Uses</small> ${link(w.uses)} <small>Used by</small> ${link(w.usedBy)}</p>`
    + `<pre class="lib-source" aria-label="Source, read only">${w.source.split('\n').map(colour).join('\n')}</pre>`
    + `<p class="lib-used">${used.length ? `Used here on line${used.length > 1 ? 's' : ''} ${used.slice(0, 12).map(l => `<button data-line="${l}">${l}</button>`).join(' ')}${used.length > 12 ? ` and ${used.length - 12} more` : ''}` : 'Not used on this page yet.'}</p>`;
  if (box._h !== h) { box.innerHTML = box._h = h; box.dataset.id = w.id; runExamples(box, w) }
}
// each example run on the spot: what it gives, or the stop it ends with (a differing result is marked, and its note's value kept)
function runExamples(box, w) {
  ensure(ix.sources).then(eng => { if (box.dataset.id != w.id) return;
    box.querySelectorAll('.lib-example[data-ex]').forEach(p => { const x = w.examples[+p.dataset.ex], got = runExample(eng, w, x.example);
      p.querySelector('.lib-got').textContent = got; p.classList.toggle('differs', got !== x.gives); if (got !== x.gives) p.insertAdjacentHTML('beforeend', ` <small>the note says ${esc(x.gives)}</small>`) });
    if (!copyLoads(eng, w)) { const b = box.querySelector('[data-copy]'); if (b) { b.disabled = true; b.title = 'Sprout cannot yet load this word in a page (docs/SPROUT-PROBLEMS.md, 26)' } box.querySelector('.lib-head').insertAdjacentHTML('afterend', '<p class="lib-cant"><small>Not copyable yet: in a page, Sprout cannot read a record\'s field from this word (docs/SPROUT-PROBLEMS.md, 26).</small></p>') } },
    e => { box.querySelectorAll('.lib-got').forEach(c => c.textContent = `not run: ${e.message}`) });
}
// ---- the page's map: its cells as boxes in columns by depth (a cell that uses no other on the left, each other one
// column right of the deepest it uses), a line for each use; where the columns don't fit (a phone), a band for each
// depth, top to bottom. Under it the records it reads and saves, and the rings its words come from. A box tapped: its code.
const walk = (terms, out = new Set()) => { for (const t of terms) { if (t.w !== undefined) out.add(t.w); if (t.chain) walk(t.chain, out); if (t.bang) walk([t.bang], out);
  if (t.parts) t.parts.forEach((p, k) => k % 2 && walk(p, out)); if (t.c) { t.c.items.forEach(it => walk(it.chain, out)); t.c.inputs.forEach(x => x.dflt && walk(x.dflt, out)) } } return out };
export function pageMap(el, n, send) {
  el._n = n; el._send = send;
  if (!el._made) { el._made = 1; el.addEventListener('click', e => { const b = e.target.closest('[data-line]'); if (b) el._send({ ...el._n.on, line: +b.dataset.line }) });
    el.addEventListener('keydown', e => { const b = (e.key === 'Enter' || e.key === ' ') && e.target.closest('.box'); if (b) { e.preventDefault(); el._send({ ...el._n.on, line: +b.dataset.line }) } });
    const over = e => { const name = e.target.closest?.('.box')?.dataset.name; el.querySelectorAll('path').forEach(p => p.classList.toggle('over', !!name && (p.dataset.from === name || p.dataset.to === name))) };
    el.addEventListener('mouseover', over); el.addEventListener('focusin', over) }   // a box pointed at, or reached by Tab: its lines lit too
  const key = `${n.text}\0${n.line}\0${el.clientWidth}`; if (el._key === key) return; el._key = key;
  clearTimeout(el._wait); el._wait = setTimeout(() => indexP().then(ix => drawMap(el, ix.rings.map(r => ({ name: r.name, words: r.words.map(i => ix.all[i]) })))), el.firstChild ? 200 : 0);   // while typing, drawn when it rests a moment
}
function drawMap(el, rs) {
  const n = el._n, text = String(n.text ?? ''); let page; try { page = load(text) } catch (e) { el.classList.add('stale'); return }   // half typed: the last map stays, dimmed
  el.classList.remove('stale');
  const items = page.items.filter(it => typeof it.name === 'string' && it.name[0] !== '#'), names = new Set(items.map(it => it.name)), mine = made(page);
  const cells = items.map(it => ({ name: it.name, line: it.line, words: walk(it.chain) })), by = new Map(cells.map(c => [c.name, c]));
  for (const c of cells) c.uses = [...c.words].filter(w => w !== c.name && names.has(w)).map(w => by.get(w));
  const depth = (c, seen = new Set()) => c.depth ?? (seen.has(c) ? 0 : (seen.add(c), c.depth = Math.max(-1, ...c.uses.map(u => depth(u, seen))) + 1));
  cells.forEach(c => depth(c));
  const here = [...cells].reverse().find(c => c.line <= n.line), bands = [];
  for (const c of cells) (bands[c.depth] ??= []).push(c);
  const wide = Math.max(280, el.clientWidth || 340), H = matchMedia('(pointer: coarse)').matches ? 36 : 26, GAP = 8, STEP = 34, across = bands.length * (128 + STEP) - STEP <= wide;
  let W = 128, height = 0;
  if (across) bands.forEach((b, k) => b.forEach((c, i) => { c.x = k * (W + STEP); c.y = i * (H + GAP); height = Math.max(height, c.y + H) }));
  else { const per = Math.max(1, Math.floor((wide + GAP) / (104 + GAP))); W = (wide - (per - 1) * GAP) / per;
    bands.forEach(b => { b.forEach((c, i) => { c.x = (i % per) * (W + GAP); c.y = height + Math.floor(i / per) * (H + GAP) }); height += Math.ceil(b.length / per) * (H + GAP) - GAP + STEP }); height -= STEP }
  const width = across ? bands.length * (W + STEP) - STEP : wide, fits = Math.floor((W - 14) / 7.3);
  const line = (a, b) => across ? `M${a.x + W},${a.y + H / 2} C${a.x + W + STEP / 2},${a.y + H / 2} ${b.x - STEP / 2},${b.y + H / 2} ${b.x},${b.y + H / 2}`
    : `M${a.x + W / 2},${a.y + H} C${a.x + W / 2},${a.y + H + STEP / 2} ${b.x + W / 2},${b.y - STEP / 2} ${b.x + W / 2},${b.y}`;
  const lines = cells.flatMap(c => c.uses.map(u => `<path class="${c === here || u === here ? 'lit' : ''}" data-from="${esc(u.name)}" data-to="${esc(c.name)}" d="${line(u, c)}"/>`)).sort();   // the lit ones drawn last, over the rest
  const boxes = cells.map(c => `<g class="box${c === here ? ' here' : ''}" data-line="${c.line}" data-name="${esc(c.name)}" role="button" tabindex="0" aria-label="${esc(c.name)}, line ${c.line}"><title>${esc(c.name)}, line ${c.line}${c.uses.length ? `: uses ${esc(c.uses.map(u => u.name).join(', '))}` : ''}</title><rect x="${c.x}" y="${c.y}" width="${W}" height="${H}" rx="7"/><text x="${c.x + 8}" y="${c.y + H / 2 + 4}">${esc(c.name.length > fits ? c.name.slice(0, fits - 1) + '…' : c.name)}</text></g>`);
  // the records: "rfis" records, records-or or history reads that kind; "rfis" save saves it
  const cellAt = l => [...cells].reverse().find(c => c.line <= l), kinds = new Map();
  for (const m of text.matchAll(/"([a-z][a-z0-9-]*)"\s+(records-or|records|history|save)(?![^\s[\]():,|"~{}])/g)) { const c = cellAt(text.slice(0, m.index).split('\n').length); if (!c) continue;
    const k = kinds.get(m[1]) ?? kinds.set(m[1], { reads: new Set(), saves: new Set() }).get(m[1]); k[m[2] === 'save' ? 'saves' : 'reads'].add(c) }
  const go = cs => [...cs].map(c => `<button data-line="${c.line}">${esc(c.name)}</button>`).join(' ');
  const records = [...kinds].map(([k, { reads, saves }]) => `<p><b>${esc(k)}</b>${reads.size ? ` read in ${go(reads)}` : ''}${reads.size && saves.size ? ';' : ''}${saves.size ? ` saved in ${go(saves)}` : ''}</p>`).join('');
  // the rings its words come from: each word the page doesn't make itself, in the first ring that has it
  const used = new Set(cells.flatMap(c => [...c.words]).filter(w => typeof w === 'string' && !mine.has(w)));
  const rings = rs.map(r => [r.name, [...new Set(r.words.map(x => x.word))].filter(w => used.has(w) && used.delete(w))]).filter(([, ws]) => ws.length);
  el.innerHTML = `<p class="map-said">Each cell sits ${across ? 'right of' : 'under'} the cells it uses; the caret's cell and its lines are lit. Tap one for its code.</p><div class="map-scroll"><svg class="map${lines.length > 40 ? ' dense' : ''}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="The page's cells, each joined to the cells it uses">${lines.join('')}${boxes.join('')}</svg></div>`
    + `<p class="map-head">Records</p>${records || '<p>It reads and saves no records.</p>'}`
    + `<p class="map-head">Rings</p>${rings.map(([r, ws]) => `<p><b>${esc(r)}</b> ${ws.length}: ${esc(ws.slice(0, 10).join(', '))}${ws.length > 10 ? '…' : ''}</p>`).join('') || '<p>It uses no library words.</p>'}`;
}
