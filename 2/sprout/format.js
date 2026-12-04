// format: Sprout source to its canonical text (Sprout text is the export format). Reading what it writes gives the same
// cells. One item a line; a cell on one line when it fits in 100 characters, else indented under the line it ends
// (in brackets where an indent can't be used); match's key and result pairs on one line; two spaces an indent; fields in the
// order written (a #field, a note, stays where it was put, with no blank line between it and the item after it).
import { load } from './core.js';
const W = 100, ESC = { '\\': '\\\\', '"': '\\"', '{': '\\{', '}': '\\}' };
const quote = s => '"' + s.replace(/[\\"{}]/g, c => ESC[c]).replace(/\n/g, s.length > 60 ? '\n' : '\\n') + '"';
export function format(src) {
  const d = load(src);
  const ins = c => c.inputs.map((x, k) => (x.lazy ? '~' : '') + x.name + (x.dflt ? ' : ' + chain(x.dflt, '') + (k < c.inputs.length - 1 ? ',' : '') : '')).join(' ');
  const inline = c => { const t = `[${c.inputs.length ? ins(c) + ' |' + (c.items.length ? ' ' : '') : ''}${c.items.map(it => item(it, '')).join(', ')}]`; return t.includes('\n') ? null : t };
  function term(t, pad) {
    if (t.w !== undefined) return (t.lazy ? '~' : '') + t.w;
    if (t.op !== undefined) return t.op;
    if (t.n !== undefined) return String(t.n);
    if (t.s !== undefined) return quote(t.s);
    if (t.parts) return '"' + t.parts.map((p, k) => k % 2 ? '{' + chain(p, pad) + '}' : quote(p).slice(1, -1)).join('') + '"';
    if (t.g) return '(' + chain(t.g, pad) + ')';
    const one = inline(t.c); if (one && one.length <= W) return one;
    return '[' + (t.c.inputs.length ? ins(t.c) + ' |' : '') + '\n' + block(t.c, pad + '  ') + pad + ']';   // in brackets, over lines
  }
  function chain(ts, pad, start = pad.length, named) {   // a cell that ends a line (not after an operator) goes on the lines indented under it
    const head = ts.slice(0, -1).map(t => term(t, pad)).join(' '), last = ts.at(-1), sp = head ? ' ' : '';
    if (!last.c || (ts.at(-2)?.op)) return head + sp + term(last, pad);
    const table = ts.at(-2)?.w === 'match' && last.c.items.length > 2, one = !table && inline(last.c);   // match's pairs: a table
    if (one && start + head.length + 1 + one.length <= W) return head + sp + one;
    if (!head && !named) return term(last, pad);
    return head + '\n' + (last.c.inputs.length ? pad + '  ' + ins(last.c) + ' |\n' : '') + block(last.c, pad + '  ', ts.at(-2)?.w === 'match').slice(0, -1);
  }
  function item(it, pad) {
    const name = (it.path || [it.name]).join(' ');
    if (it.name === undefined) return chain(it.chain, pad);
    const v = chain(it.path ? it.value : it.chain, pad, pad.length + name.length + 3, true);
    return name + ' :' + (v[0] === '\n' ? '' : ' ') + v;
  }
  function block(c, pad, pairs) {   // a cell's items, one a line (match's pairs two a line)
    let o = ''; const its = c.items;
    for (let k = 0; k < its.length; k++) { const it = its[k], two = pairs && !it.name && its[k + 1] && !its[k + 1].name;
      o += pad + item(it, pad) + (two ? ', ' + item(its[++k], pad) : '') + '\n'; }
    return o;
  }
  let o = '', prev = false; const its = d.items;
  for (let k = 0; k < its.length; k++) {   // a blank line around a tall item (a #field and the item after it count as one)
    let t = item(its[k], ''); while (its[k].name?.[0] === '#' && its[k + 1]) t += '\n' + item(its[++k], '');
    const tall = t.includes('\n'); o += (o && (tall || prev) ? '\n' : '') + t + '\n'; prev = tall }
  return o;
}
