// Blocks: one cell's text drawn as blocks, from the reader's own tree (read.js), and the few edits blocks make, written
// back as text. The text stays the truth: every character of it sits in one block or in the glue between two, so blocks
// back to text is the same text, always. Sprout's shape is the blocks' shape: a cell is a container; each step a row; a
// send a chip joined to the next; a path (state rfis i status) one joined group; [ ] a held slot (a mouth); ( ) an inline
// reporter; match's pairs key → result rows; a bind or rebind row its target and its value; a # field a note flag.
import { load } from './read.js';
const OPS = new Set(['+', '-', '*', '/', '<', '>', '<=', '>=', '=', '!=', '..']), WORDS = new Set(['if', 'match', 'any', 'and', 'or', 'true', 'false']);

export function blocks(text) {   // the cell's tree: rows of chips, each leaf with its place in the text (at, end) and the glue before it
  const d = load(text), starts = [0], names = new Set(), paired = new Set(), leaves = [];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
  const trim = e => { while (e > 0 && /\s/.test(text[e - 1])) e--; return e };
  const leaf = (t, at, end) => { const l = { t, s: text.slice(at, end), at, end }; leaves.push(l); return l };
  const term = t => t.w !== undefined ? leaf(OPS.has(t.w) ? 'op' : WORDS.has(t.w) ? 'kw' : 'w', t.at, t.end)
    : t.bang ? { t: 'bang', $: [term(t.bang)] } : t.c ? mouth(t.c, t.run ? 'run' : 'held') : leaf(t.n !== undefined ? 'n' : 's', t.at, t.end);
  const chips = ts => { const out = [];   // a run of plain words is a path: one joined group
    ts.forEach((t, k) => { if (t.c && ts[k - 1]?.w === 'match') paired.add(t.c);
      const c = term(t), last = out.at(-1);
      if (c.t === 'w' && last?.t === 'w') out[out.length - 1] = { t: 'path', $: [last, c] }; else if (c.t === 'w' && last?.t === 'path') last.$.push(c); else out.push(c) });
    return out };
  const row = it => {
    const at = starts[it.line - 1] + it.col, end = trim(it.chain.at(-1).end), r = { k: 'step', at, end, line: it.line, src: text.slice(at, end) };
    if (it.name !== undefined) { const n = String(it.name); names.add(n); r.k = n[0] === '#' ? 'note' : 'bind'; r.target = [leaf('w', at, at + n.length + (it.lazy ? 1 : 0))] }
    if (it.change) { let i = at; r.k = 'rebind'; r.target = [{ t: 'path', $: it.change.map(n => { i = text.indexOf(String(n), i); return leaf('w', i, i += String(n).length) }) }] }
    r.chips = chips(it.chain); return r;
  };
  function mouth(c, t) {   // a cell: its inputs, then its steps as rows (the cell match is sent: key → result pairs)
    c.inputs.forEach(x => names.add(x.name));
    const rows = c.items.map(row), pairs = paired.has(c) && rows.length > 1 && rows.length % 2 === 0 && rows.every(r => r.k === 'step');
    return { t, ins: c.inputs.map(x => x.name).join(', '), rows: pairs ? rows.flatMap((r, k) => k % 2 ? [] : [{ k: 'pair', at: r.at, end: rows[k + 1].end, line: r.line, src: text.slice(r.at, rows[k + 1].end), chips: r.chips, val: rows[k + 1].chips }]) : rows };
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
  try { load(out) } catch (x) {
    return { ok: false, error: `${e.act === 'fill' ? `${String(e.put).trim()} can't go in place of ${src.slice(e.from, e.to)}` : `that ${e.act} would leave the cell unreadable`}: ${x.msg ?? x.message}, so nothing was changed. Put a name, a number (5) or a text in quotes ("Open"); a bracket must close in the same slot` } }
  return { ok: true, text: out };
}
