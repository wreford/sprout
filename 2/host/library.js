// The IDE's library browser and the page's map (2/ide/, decision 111, step 3), drawn here in the tab: no Sprout runs, and
// nothing is copied. The words, their # notes and examples, and their source are read from Sprout's own files (the rings
// in 2/sprout/, and the host's view words), as they are now.
import { load } from '../sprout/read.js';
import { colour, made } from './colour.js';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const RINGS = [['Standard', '../sprout/lib.sp'], ['Extended', '../sprout/ext.sp'], ['Batteries', '../sprout/batteries.sp'], ['Views', 'view.sp']];
let rings = null;   // once read: [{ name, words: [{ word, kind, about, example, gives, source, line }] }]
// after them the IDE's own libraries (2/ide/libraries/, listed in its index.json), marked ide: a page can't bring in another
// file's words (docs/SPROUT-PROBLEMS.md, 15), so a word of theirs is copied into the page, with the words of its file it uses
const IDE = new URL('../ide/libraries/', import.meta.url);
const readRings = () => rings ??= fetch(new URL('index.json', IDE)).then(r => r.ok ? r.json() : [], () => []).then(more => Promise.all([...RINGS, ...more.map(l => [l.name, new URL(l.file, IDE), true])]
  .map(async ([name, file, ide]) => ({ name, ide: !!ide, words: wordsOf(await (await fetch(new URL(file, import.meta.url))).text()) }))));

// a file's words: its top-level names and its kinds' words (literal-cell : literal-cell .. [ … ]), each with its note
// (before its example), its example and what that gives, and its own lines
function wordsOf(text) {
  const lines = text.split('\n'), out = [];
  const each = (items, end, kind) => items.forEach((item, k) => {
    const word = item.name; if (typeof word !== 'string' || word[0] === '#') return;
    let last = (items[k + 1]?.line ?? end + 1) - 1; while (last > item.line && !lines[last - 1].trim()) last--;
    const inner = item.chain.at(-1)?.c; if (word.startsWith('literal-') && inner) return each(inner.items, last - 1, word.slice(8));   // its closing ] left out
    const note = String(items.find(x => x.name === '#' + (word === 'count' ? 'count-word' : word))?.chain[0]?.s ?? ''), m = /^(.*?) ?Example: (.*) gives (.*)$/s.exec(note);
    out.push({ word, kind, about: m ? m[1] : note, example: m?.[2] ?? '', gives: m?.[3] ?? '', source: lines.slice(item.line - 1, last).map(l => l.slice(lines[item.line - 1].search(/\S/))).join('\n'), line: item.line,   // a kind's word without its indent
      noted: lines[(items.find(x => x.name === '#' + word)?.line ?? 0) - 1] ?? '', uses: kind ? [] : [...walk(item.chain)].filter(w => w !== word && items.some(x => x.name === w)) });   // its note as written, and the words of its file it uses (to copy an IDE library's word)
  });
  each(load(text).items, lines.length, '');
  return out;
}
const codeArea = () => document.querySelector('.v-code-edit .code-ta');
// a word put at the caret, a space either side where it would run into its neighbours, as typing it would (so Undo takes it back)
function insert(word) {
  const ta = codeArea(); if (!ta) return; const at = ta.selectionStart, end = ta.selectionEnd, v = ta.value;
  const text = (at > 0 && !/[\s[(]/.test(v[at - 1]) ? ' ' : '') + word + (end < v.length && !/[\s\])]/.test(v[end]) ? ' ' : '');
  if (!matchMedia('(pointer: coarse)').matches) ta.focus({ preventScroll: true });
  ta.setRangeText(text, at, end, 'end'); ta.dispatchEvent(new Event('input'));
}

// an IDE library's word copied into the page: its note and its lines, after the words of its library it uses that the page
// lacks, put above the cell the caret is in (a page's step sees only the words made above it), as typing would (so Undo takes it back)
function copyIn(x) {
  const ta = codeArea(); if (!ta) return; const v = ta.value, text = v.split('\n'), need = [];
  const add = w => { if (!w || need.includes(w) || text.some(l => l.startsWith(w.word + ' :'))) return; w.uses.forEach(u => add(all.find(y => y.ring === w.ring && y.word === u))); need.push(w) };
  add(x); if (!need.length) return;
  let k = v.slice(0, ta.selectionStart).split('\n').length - 1; while (k > 0 && /^(\s|$)/.test(text[k])) k--; while (k > 0 && text[k - 1][0] === '#') k--;
  const at = text.slice(0, k).join('\n').length + (k ? 1 : 0);
  if (!matchMedia('(pointer: coarse)').matches) ta.focus({ preventScroll: true });
  ta.setRangeText(need.map(w => `${w.noted}\n${w.source}`).join('\n\n') + '\n\n', at, at, 'end'); ta.dispatchEvent(new Event('input'));
}

// ---- the library (Pharo's browser): the rings, then a ring's words, then a word's card (its note, example, source and the
// lines of this page that use it); a search across every word; a word dragged onto the code, or Insert, puts it at the caret
export function library(el, n, send) {
  el._n = n; el._send = send;
  if (!el._ui) { el._ui = { ring: 0, word: null, find: '' };
    el.innerHTML = '<input class="lib-find" type="search" placeholder="Find a word" aria-label="Find a word in the library" autocapitalize="off" autocomplete="off" spellcheck="false"><div class="lib-rings" role="tablist"></div><div class="lib-words" role="listbox" aria-label="Words"></div><div class="lib-card" aria-live="polite"></div>';
    el.querySelector('.lib-find').addEventListener('input', e => { el._ui.find = e.target.value.trim().toLowerCase(); show(el) });
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const u = el._ui, d = b.dataset;
      if (d.ring) { u.ring = +d.ring; u.find = ''; el.querySelector('.lib-find').value = '' }
      if (d.word) u.word = d.word;
      if (d.line) return el._send({ ...el._n.on, line: +d.line });
      if (d.insert !== undefined) { insert(u.word.split(' ').at(-1)); return el._n.done && el._send(el._n.done) }
      if (d.copy !== undefined) { copyIn(all.find(x => named(x) === u.word)); return el._n.done && el._send(el._n.done) }
      show(el) });
    el.addEventListener('dragstart', e => { const b = e.target.closest('[data-word]'); if (b) e.dataTransfer.setData('text/plain', b.dataset.word.split(' ').at(-1)) });
    readRings().then(() => show(el), e => { el.querySelector('.lib-card').textContent = `The library could not be read: ${e.message}` }) }
  if (el._find !== n.find) { const first = el._find === undefined; el._find = n.find; if (!first) requestAnimationFrame(() => el.querySelector('.lib-find')?.focus()) }   // Find a word in the library: the box takes the keys
  if (rings && el._ui.word) card(el);   // the page changed: where the word is used, again
}
const named = x => x.kind ? `${x.kind} ${x.word}` : x.word;   // a kind's word with its kind: two rings can give a cell word of one name
let all = null;   // every word once read, each with its ring
function show(el) {
  rings.then(rs => { all ??= rs.flatMap((r, k) => r.words.map(x => ({ ...x, ring: k, ide: r.ide, from: r.ide ? `the IDE's ${r.name} library` : r.name })));
    const u = el._ui, q = u.find, rank = x => x.word.startsWith(q) ? 0 : x.word.includes(q) ? 1 : x.about.toLowerCase().includes(q) ? 2 : 3;
    const list = q ? all.map(x => [rank(x), x]).filter(([r]) => r < 3).sort((a, b) => a[0] - b[0]).map(([, x]) => x).slice(0, 60) : rs[u.ring].words.map(x => ({ ...x, ring: u.ring }));
    el.querySelector('.lib-rings').innerHTML = rs.map((r, k) => `<button class="${!q && k === u.ring ? 'on' : ''}" data-ring="${k}" role="tab" aria-selected="${!q && k === u.ring}"${r.ide ? ' title="An IDE library: its words are copied into the page"' : ''}>${esc(r.name)} <small>${r.ide ? 'IDE · ' : ''}${r.words.length}</small></button>`).join('');
    el.querySelector('.lib-words').innerHTML = list.length ? list.map(x => `<button draggable="true" class="${named(x) === u.word ? 'on' : ''}" data-word="${esc(named(x))}" role="option" title="Drag onto the code, or open it and Insert"><b>${esc(x.word)}</b>${x.kind ? `<small>${esc(x.kind)}</small>` : ''}${q ? `<small>${esc(rs[x.ring].name)}</small>` : ''}</button>`).join('') : '<p>No word fits.</p>';
    card(el) });
}
function card(el) {
  const u = el._ui, x = all?.find(x => named(x) === u.word), box = el.querySelector('.lib-card'); if (!x) { box.innerHTML = ''; return }
  const re = new RegExp(`(^|[\\s[\\]():,|~{}])${x.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[\\s[\\]():,|~{}])`), used = [];
  (codeArea()?.value ?? '').split('\n').forEach((l, k) => { if (re.test(l.replace(/"(?:[^"\\]|\\.)*"/g, '""'))) used.push(k + 1) });   // not inside a text
  const h = `<div class="lib-head"><b draggable="true" data-word="${esc(named(x))}">${esc(x.word)}</b><small>${x.kind ? `a word of a ${esc(x.kind)}, ` : ''}${esc(x.from)}, line ${x.line}</small><button class="v-button insert" ${x.ide ? 'data-copy title="Copies it above the cell the caret is in, with the words of its library it uses">Copy into the page' : 'data-insert>Insert'}</button></div>`
    + (x.about ? `<p>${esc(x.about)}</p>` : '') + (x.example ? `<p class="lib-example"><code>${esc(x.example)}</code> <small>gives</small> <code>${esc(x.gives)}</code></p>` : '')
    + `<pre class="lib-source">${x.source.split('\n').map(colour).join('\n')}</pre>`
    + `<p class="lib-used">${used.length ? `Used here on line${used.length > 1 ? 's' : ''} ${used.slice(0, 12).map(l => `<button data-line="${l}">${l}</button>`).join(' ')}${used.length > 12 ? ` and ${used.length - 12} more` : ''}` : 'Not used on this page yet.'}</p>`;
  if (box._h !== h) box.innerHTML = box._h = h;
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
  clearTimeout(el._wait); el._wait = setTimeout(() => readRings().then(rs => drawMap(el, rs)), el.firstChild ? 200 : 0);   // while typing, drawn when it rests a moment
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
