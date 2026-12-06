// Blocks: one cell's text drawn as blocks, from the reader's own tree (read.js), and the few edits blocks make, written
// back as text. The text stays the truth: every character of it sits in one block or in the glue between two, so blocks
// back to text is the same text, always. Sprout's shape is the blocks' shape: a cell is a container; each step a row; a
// send a chip joined to the next; a path (state rfis i status) one joined group; [ ] a held slot (a mouth); ( ) an inline
// reporter; match's pairs key → result rows; a bind or rebind row its target and its value; a # field a note flag. A slot
// only takes what fits: a held slot a cell, if [when true, when false], match pairs; an empty one says what it needs.
import { load } from './read.js';
const OPS = new Set(['+', '-', '*', '/', '<', '>', '<=', '>=', '=', '!=', '..']), WORDS = new Set(['if', 'match', 'any', 'and', 'or', 'true', 'false']);

export function blocks(text) {   // the cell's tree: rows of chips, each leaf with its place in the text (at, end) and the glue before it
  const d = load(text), starts = [0], names = new Set(), paired = new Set(), leaves = [];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
  const trim = e => { while (e > 0 && /\s/.test(text[e - 1])) e--; return e };
  const leaf = (t, at, end) => { const l = { t, s: text.slice(at, end), at, end }; leaves.push(l); return l };
  const term = t => t.w !== undefined ? leaf(OPS.has(t.w) ? 'op' : WORDS.has(t.w) ? 'kw' : 'w', t.at, t.end)
    : t.bang ? { t: 'bang', $: [term(t.bang)] } : t.c ? mouth(t.c, t.run ? 'run' : 'held', t, wd) : leaf(t.n !== undefined ? 'n' : 's', t.at, t.end);
  let wd;   // the word a cell is sent with (keep, if, match…): what an empty one needs
  const chips = ts => { const out = [];   // a run of plain words is a path: one joined group
    ts.forEach((t, k) => { if (t.c && ts[k - 1]?.w === 'match') paired.add(t.c);
      wd = ts[k - 2]?.w === 'if' ? 'if' : ts[k - 1]?.w; const c = term(t), last = out.at(-1);
      if (c.t === 'w' && last?.t === 'w') out[out.length - 1] = { t: 'path', $: [last, c] }; else if (c.t === 'w' && last?.t === 'path') last.$.push(c); else out.push(c) });
    return out };
  const row = it => {
    const at = starts[it.line - 1] + it.col, end = trim(it.chain.at(-1).end), r = { k: 'step', at, end, line: it.line, src: text.slice(at, end) };
    if (it.name !== undefined) { const n = String(it.name); names.add(n); r.k = n[0] === '#' ? 'note' : 'bind'; r.target = [leaf('w', at, at + n.length + (it.lazy ? 1 : 0))] }
    if (it.change) { let i = at; r.k = 'rebind'; r.target = [{ t: 'path', $: it.change.map(n => { i = text.indexOf(String(n), i); return leaf('w', i, i += String(n).length) }) }] }
    r.chips = chips(it.chain); return r;
  };
  function mouth(c, t, x = {}, w) {   // a cell: its inputs, then its steps as rows (the cell match is sent: key → result pairs)
    c.inputs.forEach(x => names.add(x.name));
    const rows = c.items.map(row), pairs = paired.has(c) && rows.length > 1 && rows.length % 2 === 0 && rows.every(r => r.k === 'step');
    const needs = rows.length ? undefined : w === 'if' ? 'needs [when true, when false]' : w === 'match' ? 'needs pairs: a key, then what it gives' : w && !OPS.has(w) ? `needs a cell to ${w}` : 'empty';
    return { t, at: x.at, end: x.end, ins: c.inputs.map(x => x.name).join(', '), needs, rows: pairs ? rows.flatMap((r, k) => k % 2 ? [] : [{ k: 'pair', at: r.at, end: rows[k + 1].end, line: r.line, src: text.slice(r.at, rows[k + 1].end), chips: r.chips, val: rows[k + 1].chips }]) : rows };
  }
  const tree = mouth(d, 'cell'); let was = 0;
  for (const l of leaves.sort((a, b) => a.at - b.at)) { l.glue = text.slice(was, l.at); was = l.end }
  return { ...tree, names: [...names].filter(n => n[0] !== '#'), tail: text.slice(was) };
}

// blocks back to text: each leaf's glue and its own text, in the order the blocks are drawn, then what's after the last
export function text(tree) {
  let o = ''; const walk = x => { if (Array.isArray(x)) return x.forEach(walk); if (x.glue !== undefined) o += x.glue + x.s;
    for (const k of ['target', 'chips', 'val', 'rows', '$']) if (x[k]) walk(x[k]) };
  walk(tree.rows); return o + tree.tail;
}

// An edit made with blocks, as the cell's new text, checked by the reader (so never a mistake of writing), or the reason
// it can't be. Only the slot or rows touched change: every other line keeps its layout, so nothing moves that wasn't touched.
// fill: [from, to] in place of put; delete, copy (a row copied under itself) and move (row from to place to): rows are the
// spans [at, end] of the rows of one block, and the glue between them stays where it is.
export function edit(src, e) {
  const rows = e.rows || [], at = k => rows[k][0], end = k => rows[k][1], piece = k => src.slice(at(k), end(k));
  const sep = k => k + 1 < rows.length ? src.slice(end(k), at(k + 1)) : k > 0 ? src.slice(end(k - 1), at(k)) : ', ';
  let out, k = e.row;
  if (e.act === 'fill') { if (!String(e.put).trim()) return { ok: false, error: 'nothing to put there: pick a word from the list, or type a value (5, "Open", or a name)' };
    out = src.slice(0, e.from) + e.put + src.slice(e.to) }
  else if (!rows[k]) return { ok: false, error: `there is no row ${k + 1} in that block: it has ${rows.length}` };
  else if (e.act === 'delete') { if (rows.length < 2) return { ok: false, error: 'a block keeps at least one row: put something in its place instead, or delete the whole cell from its card' };
    out = k + 1 < rows.length ? src.slice(0, at(k)) + src.slice(at(k + 1)) : src.slice(0, end(k - 1)) + src.slice(end(k)) }
  else if (e.act === 'copy') out = src.slice(0, end(k)) + sep(k) + piece(k) + src.slice(end(k));
  else if (e.act === 'move') { const order = rows.map((_, i) => i), to = Math.max(0, Math.min(rows.length - 1, e.to)); order.splice(to, 0, ...order.splice(k, 1));
    out = src.slice(0, at(0)) + order.map((j, i) => piece(j) + (i + 1 < rows.length ? src.slice(end(i), at(i + 1)) : '')).join('') + src.slice(end(rows.length - 1)) }
  else return { ok: false, error: `blocks can fill a slot, delete, copy or move a row, not ${e.act}` };
  const put = String(e.put ?? '').trim();
  if (e.act === 'fill' && src[e.from] === '[' && src[e.to - 1] === ']' && !(put[0] === '[' && put.at(-1) === ']'))
    return { ok: false, error: `${put} can't go in place of ${src.slice(e.from, e.to)}: a held slot takes a cell, so nothing was changed. Write it in [ ], as [r | r status = "Open"]` };
  try { load(out) } catch (x) {
    return { ok: false, error: `${e.act === 'fill' ? `${put} can't go in place of ${src.slice(e.from, e.to)}` : `that ${e.act} would leave the cell unreadable`}: ${x.msg ?? x.message}, so nothing was changed. Put a name, a number (5) or a text in quotes ("Open"); a bracket must close in the same slot` } }
  const was = new Set(rules(src)), broke = rules(out).find(r => !was.has(r));
  return broke ? { ok: false, error: `that ${e.act} would break a rule, so nothing was changed: ${broke}` } : { ok: true, text: out };
}

// The slot rules, as plain sentences: each if with a written cell has [when true, when false]; each cell sent to match pairs
// a key with what it gives. A block edit that would break one is refused, so blocks never make a program that can't run.
export function rules(src) {
  const out = [], line = it => it.line, walk = d => d.items.forEach(it => it.chain.forEach((t, k, ch) => {
    const c = t.c && !t.run ? t.c : null, n = c?.items.length;
    if (c && ch[k - 2]?.w === 'if' && n !== 2) out.push(`if takes [when true, when false], two steps, and the one on line ${line(it)} has ${n}: put back the step it lost, or use match for more than two`);
    if (c && ch[k - 1]?.w === 'match' && n % 2) out.push(`match takes pairs, a key and then what it gives, and the one on line ${line(it)} has ${n} steps, so ${c.items.at(-1).text} gives nothing: add what it gives after it, or delete the pair`);
    for (const x of [t, t.bang]) if (x?.c) walk(x.c) }));
  walk(load(src)); return out;
}
