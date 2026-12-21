// Sprout in colour, by meaning: one colouring for the editor, the blocks and every <pre><code class="sprout"> on a page.
// A line at a time, kept (a keystroke colours only its own line), and the same characters, so a text area laid over it
// lines up. What a name is comes from what the compiler knows (know): the library's words and the page's own, and every
// name the page makes; what a line itself shows (a bind, a message's names, the target of :=) is read from the line.
// The classes (colour.css): note, text, punct, op, bind, input, lib, own, change, unknown; a path is one span.path.
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const TEXT = String.raw`"(?:[^"\\{]|\\.|\{(?:[^{}"]|"(?:[^"\\]|\\.)*")*\}?)*"?`, EDGE = String.raw`[^\s[\]():,|"~{}]`;   // a text, with {…} in it holding texts of its own
const TOKEN = new RegExp(String.raw`(#${EDGE}*)|(${TEXT})|(-?\b\d+(?:\.\d+)?\b)|(:=?)|(${EDGE}+)|([[\]()|~,])`, 'g');
const OPS = /^(\+|-|\*|\/|<|>|<=|>=|=|!=|\.\.|±)$/, CORE = ['true', 'false', 'print', 'fail', 'try', 'page-seed'];   // the core's own names
let library = new Set(CORE), own = new Map(), names = null, said = '', kept = new Map();   // own: a page word, and whether it's a record

// what the compiler knows: words ([{w, of, from, kind}], a check's: the library's have a from or an of, the page's neither)
// and names (every name the page makes, anywhere; null: names nothing makes aren't marked). Names that are neither (a page
// that doesn't read yet, half typed) keep the page's last words and names. The kept lines go when what's known changes.
let knew = 0; export const knowing = () => knew;   // a count that moves when what's known does: what was coloured before is stale then
export function know({ words, names: made } = {}) {
  const fresh = made === null || Array.isArray(made), isLib = x => x.from !== undefined || x.of;
  const lib = words?.some(isLib) ? new Set([...CORE, ...words.filter(isLib).map(x => x.w)]) : library;
  const mine = fresh ? new Map((words || []).filter(x => !isLib(x)).map(x => [x.w, x.kind === 'cell'])) : own, seen = fresh ? made && new Set(made) : names;
  const key = `${lib.size} ${[...mine].join(' ')} ${seen ? [...seen].join(' ') : '-'}`;
  if (key !== said) { said = key; kept.clear(); knew++; library = lib; own = mine; names = seen }
}
export const wordClass = w => library.has(w) ? 'lib' : own.has(w) ? 'own' : names && !names.has(w) && !/^-?\d/.test(w) ? 'unknown' : '';   // a word on its own (a block)
export function made(d, out = new Set()) {   // every name a parsed page makes, anywhere: its cells' names and fields, and the names their messages bring
  const terms = ts => { for (const t of ts) { if (t.c) made(t.c, out); if (t.chain) terms(t.chain); if (t.bang) terms([t.bang]); if (t.parts) t.parts.forEach((p, k) => k % 2 && terms(p)) } };
  for (const x of d.inputs) { out.add(x.name); if (x.dflt) terms(x.dflt) }
  for (const it of d.items) { if (it.name !== undefined) out.add(it.name); terms(it.chain) }
  return out;
}
export function colour(line, open = '') { const key = open ? open + '\0' + line : line; let h = kept.get(key); if (h === undefined) { if (kept.size > 20000) kept.clear(); kept.set(key, h = colouring(line, open)) } return h }
// a text runs on until its " (over several lines, when it's written so): what each line starts inside, from the lines
// before it ('', 'text', or 'note' for a note's text). While a " on the page is never closed nothing carries, so a text
// half typed doesn't recolour the lines under it
const NOTE = /^\s*#\S* :/, CLOSED = new RegExp(`^${TEXT.slice(0, -1)}$`), ends = new Map();
function endOf(line, open) { const key = open ? open + '\0' + line : line; let end = ends.get(key);
  if (end === undefined) { const note = open === 'note' || (!open && NOTE.test(line)); let m, last = null; TOKEN.lastIndex = 0; const s = open ? '"' + line : line;
    while ((m = TOKEN.exec(s))) {if(m[0]==='--'&&/\s|^$/.test(s[m.index+2]??''))break;if(m[2])last=m[2]}
    if (ends.size > 20000) ends.clear(); ends.set(key, end = last !== null && !CLOSED.test(last) ? (note ? 'note' : 'text') : '') }
  return end }
export const noted = (line, open = '') => open === 'note' || (!open && NOTE.test(line));   // a line of a note: its #name, or its text carried on
export function opens(lines) { let open = ''; const all = lines.map(l => { const was = open; open = endOf(l, open); return was }); return open ? all.fill('') : all }
// the numbers written on a line as code (not in a text or a note), each [where, as written]: what a thumb can slide (the IDE)
export function numbers(line, open = '') { if (open === 'note' || (!open && NOTE.test(line))) return [];
  const s = open ? '"' + line : line, out = []; let m; TOKEN.lastIndex = 0; while ((m = TOKEN.exec(s))) {if(m[0]==='--'&&/\s|^$/.test(s[m.index+2]??''))break;if(m[3])out.push([m.index-(open?1:0),m[3]])} return out }

function colouring(line, inside) {
  if (inside === 'note' || (!inside && NOTE.test(line))) return `<i class="note">${esc(line)}</i>`;   // a #name field: a note, by convention (and the lines its text runs over)
  if (inside) return colouring('"' + line, '').replace('&quot;', '');   // the rest of a text begun above: coloured as one, without the " lent to it
  const ts = []; let m; TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(line))) {
    if(m[0]==='--'&&/\s|^$/.test(line[m.index+2]??'')){ts.push({t:line.slice(m.index),at:m.index,k:'note',c:'note'});break}
    ts.push({ t: m[0], at: m.index, k: m[1] ? 'note' : m[2] ? 'text' : m[3] ? 'num' : m[4] ? 'colon' : m[5] ? 'word' : 'punct', c: '' });
  }
  // a message's names: the words before a | at its own depth, back to its [ (or the line's start), but a default's
  ts.forEach((x, j) => { if (x.t !== '|') return; let s = j, d = 0;
    while (s > 0 && !(d === 0 && ts[s - 1].t === '[')) { const t = ts[--s].t; d += t === ']' || t === ')' ? 1 : t === '[' || t === '(' ? -1 : 0 }
    for (let i = s, dflt = false, d = 0; i < j; i++) { const t = ts[i]; d += '[('.includes(t.t) && t.k === 'punct' ? 1 : ')]'.includes(t.t) && t.k === 'punct' ? -1 : 0;
      if (d === 0 && t.t === ':') dflt = true; else if (d === 0 && t.t === ',') dflt = false; else if (d === 0 && !dflt && t.k === 'word') t.c = 'input' } });
  // the rest, left to right: after a mark, a [ or an operator a word starts afresh (a name, a word); after a name its steps make a path
  let head = 'fresh', path = null; const paths = [];   // head: fresh (a name or a word starts here), waiting (a word waits for its message) or false (after a name)
  for (let j = 0; j < ts.length; j++) { const x = ts[j], next = ts[j + 1];
    if (x.k === 'colon') { x.c = 'punct'; if (x.t === ':=') { let s = j; while (s > 0 && (ts[s - 1].k === 'word' || ts[s - 1].k === 'num') && /^\s+$/.test(line.slice(ts[s - 1].at + ts[s - 1].t.length, ts[s].at))) s--;   // := : what it changes, the whole path
        for (let i = s; i < j; i++) ts[i].c = 'change'; const p = paths.find(p => p[0] === s); if (p) p.splice(1, 2, j - 1, true); else paths.push([s, j - 1, true]) } path = null; head = 'fresh'; continue }
    if (x.k !== 'word' && x.k !== 'num') { x.c = x.t === ',' ? '' : x.k; path = null; head = x.t === ']' || x.t === ')' || x.k === 'text' ? false : 'fresh'; continue }
    if (next?.t === ':' && !x.c) x.c = 'bind';
    if (x.k === 'num') { x.c ||= 'num'; if (path && !head) path[1] = j; else path = null; head = false; continue }
    if (OPS.test(x.t)) { x.c ||= 'op'; path = null; head = 'waiting'; continue }
    const w = x.t, kind = library.has(w) ? 'lib' : own.has(w) ? 'own' : '';
    if (x.c === 'input') { path = null; head = 'fresh'; continue }
    if (!head && path && (kind !== 'lib' || names?.has(w))) { path[1] = j; continue }   // a step of a path: a field (one the page makes, though a word has its name too), or a name's value sent
    if (kind) x.c ||= kind;
    if (kind && !(kind === 'own' && own.get(w))) { path = null; head = 'waiting'; continue }   // a word, waiting for its message (a record of the page's is read by its fields)
    if (head === 'fresh' && !x.c && names && !names.has(w)) x.c = 'unknown';   // after a word, a name nothing makes may be a field of what it gives
    path = [j, j]; paths.push(path); head = false;
  }
  // drawn: each token with its class, and a path of two steps or more as one span (spaces included), its join quiet
  const open = new Map(), shut = new Map(); for (const [a, b, change] of paths) if (b > a && !open.has(a)) { open.set(a, change ? 'path change' : 'path'); shut.set(b, true) }
  let out = '', at = 0;
  ts.forEach((x, j) => { out += esc(line.slice(at, x.at)); at = x.at + x.t.length;
    if (open.has(j)) out += `<span class="${open.get(j)}">`;
    const body = x.k === 'text' ? esc(x.t).replace(/\{[^}]*\}/g, b => `<b>${b}</b>`) : esc(x.t);
    out += x.c ? `<i class="${x.c}">${body}</i>` : body;
    if (shut.has(j)) out += '</span>' });
  return out + esc(line.slice(at));
}

// the bracket that matches the one at (or just before) the caret: [at, match], or null (texts and notes skipped)
export function matching(text, caret) {
  if (!/[[\]()]/.test(text.slice(Math.max(0, caret - 1), caret + 1))) return null;   // no bracket beside it: nothing to scan
  const marks = []; let m; const re = new RegExp(String.raw`${TEXT}|--(?=\s|$)[^\n]*|#${EDGE}*|[[\]()]`, 'g');
  while ((m = re.exec(text))) if (m[0].length === 1 && '[]()'.includes(m[0])) marks.push(m.index);
  const here = marks.includes(caret) ? caret : marks.includes(caret - 1) ? caret - 1 : -1; if (here < 0) return null;
  const opens = '[(', o = opens.includes(text[here]), k = marks.indexOf(here); let d = 0;
  for (let i = k; o ? i < marks.length : i >= 0; i += o ? 1 : -1) { const c = text[marks[i]]; d += opens.includes(c) === o ? 1 : -1; if (d === 0) return [here, marks[i]] }
  return null;
}

// every <pre><code class="sprout"> (or <pre class="sprout">) on the page, coloured: the library's words read once from its
// files by the reader (read: a path under 2/ to its text), each block's own top-level names as the page's words
export async function libraryWords(read) {   // the rings' and the view's words, their kinds' and genes' words, and the core's kind words
  const [{ load }, { files, words }, { G }] = await Promise.all([import('../sprout/read.js'), import('../sprout/rings.js'), import('../sprout/core.js')]);
  const texts = await Promise.all([...files().map(f => 'sprout/' + f), 'host/view.sp'].map(read)), genes = d => d.items.flatMap(it => it.chain.length === 1 && it.chain[0].c && !it.chain[0].c.inputs.length ? it.chain[0].c.items.map(x => x.name) : []);
  const all = texts.flatMap((t, k) => { const d = load(t, 'ring' + k); return [...words(d), ...genes(d)] }).concat([...G.names].flatMap(([k, f]) => String(k).startsWith('literal-') ? [...f.v.f.keys()] : []));
  return [...new Set(all.filter(w => typeof w === 'string' && w[0] !== '#'))].map(w => ({ w, of: '', from: 0 }));
}
export function colourBlock(text, words) {   // a block of Sprout on its own: the library's words, its own top-level names as the page's
  know({ words: [...words, ...[...text.matchAll(/^([^\s#[\]():,|"~{}]+) :/gm)].map(m => ({ w: m[1], of: '' }))], names: null });
  const ls = text.split('\n'), open = opens(ls); return ls.map((l, k) => colour(l, open[k])).join('\n');
}
let fetched = null;
export async function colourCode(root = document) {
  const blocks = [...root.querySelectorAll('pre > code.sprout, pre.sprout')]; if (!blocks.length) return;
  const words = await (fetched ||= libraryWords(p => fetch(new URL('../' + p, import.meta.url)).then(r => r.text())));   // read once a page
  for (const b of blocks) b.innerHTML = colourBlock(b.textContent, words);
}
