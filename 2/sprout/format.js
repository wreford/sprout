// format: Sprout source to its canonical text (Sprout text is the export format). Reading what it writes gives the same
// cells. One step a line; a cell on one line when it fits in 100 characters, else indented under the line it ends (in
// brackets where it can't end one); match's key and result pairs on one line; two spaces an indent; fields in the order
// written (a #field, a note, stays where it was put, with no blank line between it and the step after it).
import { load } from './read.js';
const W = 100, ESC = { '\\': '\\\\', '"': '\\"', '{': '\\{', '}': '\\}' };
const quote = s => '"' + s.replace(/[\\"{}]/g, c => ESC[c]).replace(/\n/g, s.length > 60 ? '\n' : '\\n') + '"';
export function format(src) {
  const d = load(src);
  const ins = c => c.inputs.map((x, k) => (x.held ? '~' : '') + x.name + (x.dflt ? ' : ' + chain(x.dflt, '') + (k < c.inputs.length - 1 ? ',' : '') : '')).join(' ');
  const open = c => c.run ? ['(', ')'] : ['[', ']'];
  const inline = (c, run) => { const [a, b] = open({ run }), t = `${a}${c.inputs.length ? ins(c) + ' |' + (c.items.length ? ' ' : '') : ''}${c.items.map(it => item(it, '')).join(', ')}${b}`; return t.includes('\n') ? null : t };
  function term(t, pad) {
    if (t.w !== undefined) return (t.held ? '~' : '') + t.w;
    if (t.n !== undefined) return String(t.n);
    if (t.s !== undefined) return quote(t.s);
    if (t.square) return term({ ...t, run: false, square: false }, pad) + '!';   // [ … ]! written in place
    if (t.tilde) return '~' + term({ ...t, run: true, tilde: false }, pad);   // ~( … ) written in place
    if (t.bang) return term(t.bang, pad) + '!';
    if (t.parts) return '"' + t.parts.map((p, k) => k % 2 ? '{' + chain(p, pad) + '}' : quote(p).slice(1, -1)).join('') + '"';
    const one = inline(t.c, t.run), [a, b] = open(t); if (one && one.length <= W) return one;
    return a + (t.c.inputs.length ? ins(t.c) + ' |' : '') + '\n' + block(t.c, pad + '  ') + pad + b;   // in brackets, over lines
  }
  function chain(ts, pad, start = pad.length, named) {   // a [ ] that ends a line goes on the lines indented under it
    const head = ts.slice(0, -1).map(t => term(t, pad)).join(' '), last = ts.at(-1), sp = head ? ' ' : '';
    if (!last.c || last.run) return head + sp + term(last, pad);
    const table = ts.at(-2)?.w === 'match' && last.c.items.length > 2, one = !table && inline(last.c);   // match's pairs: a table
    if (one && start + head.length + 1 + one.length <= W) return head + sp + one;
    if (!head && !named) return term(last, pad);
    return head + '\n' + (last.c.inputs.length ? pad + '  ' + ins(last.c) + ' |\n' : '') + block(last.c, pad + '  ', ts.at(-2)?.w === 'match').slice(0, -1);
  }
  function item(it, pad) {
    if (it.change) { const v = chain(it.written ?? it.chain, pad); return it.change.join(' ') + ' :=' + (v[0] === '\n' ? '' : ' ') + v }   // written: the brackets the one-message rule asks for, which the reader takes off
    if (it.name === undefined) return chain(it.chain, pad);
    const name = (it.lazy ? '~' : '') + it.name, v = chain(it.written ?? it.chain, pad, pad.length + name.length + 3, true);
    return name + ' :' + (v[0] === '\n' ? '' : ' ') + v;
  }
  function block(c, pad, pairs) {   // a cell's steps, one a line (match's pairs two a line)
    let o = ''; const its = c.items, bare = it => it.name === undefined && !it.change;
    for (let k = 0; k < its.length; k++) { const it = its[k], two = pairs && bare(it) && its[k + 1] && bare(its[k + 1]);
      o += pad + item(it, pad) + (two ? ', ' + item(its[++k], pad) : '') + '\n'; }
    return o;
  }
  let o = '', prev = false; const its = d.items;
  for (let k = 0; k < its.length; k++) {   // a blank line around a tall step (a #field and the step after it count as one)
    let t = item(its[k], ''); while (String(its[k].name)[0] === '#' && its[k + 1]) t += '\n' + item(its[++k], '');
    const tall = t.includes('\n'); o += (o && (tall || prev) ? '\n' : '') + t + '\n'; prev = tall }
  return o;
}
