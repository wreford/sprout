// Sprout's library as one plain text for language models (and people): 2/sprout/llms.txt, the core rules on one page at
// the top (from 2/sprout/NOTES.md), then every word of the four rings with its note and its example, made from the rings
// themselves. Run: node tools/sprout/llms.mjs (writes the file); node tools/sprout/llms.mjs --check (exit 1 when stale).
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
const dir = new URL('../../2/sprout/', import.meta.url), read = f => readFileSync(new URL(f, dir), 'utf8');
const unquote = s => JSON.parse(s.replace(/\t/g, '\\t'));

// the core rules: each numbered rule of NOTES's "Questions: the core", its first sentence or its bold headline
function rules() {
  const part = read('NOTES.md').split('## Questions: the core')[1].split('\n## ')[0], out = [];
  for (const m of part.matchAll(/^(\d+[a-z]?)\. ([\s\S]*?)(?=\n\d+[a-z]?\. |(?![\s\S]))/gm)) {
    const t = m[2].replace(/\s+/g, ' ').replace(/\*\*(Decided|Partly decided|Answered|On trial)[^*]*\*\*\s*/g, '');
    const head = /^\*\*(.+?)\*\*/.exec(t), rest = t.replace(/^\*\*(.+?)\*\*\s*/, '');
    const first = rest.split(/(?<=[a-z0-9)"`])\. /)[0].replace(/\*\*/g, '');
    out.push(`- ${head ? head[1].replace(/\.$/, '') + ': ' : ''}${first.replace(/\.$/, '')}.`);
  }
  return out;
}

// a ring's words: every #name : "note" with its word beside it, and where it lives (a kind, a gene, or the ring itself)
function words(file) {
  const lines = read(file).split('\n'), out = []; let block = null;
  for (const l of lines) {
    const top = /^([a-z][a-z0-9-]*) : (\1 \.\. .*\[|\[)\s*$/.exec(l) || /^(literal-[a-z]+) : \1 \.\. /.exec(l);
    if (top) { block = top[1].startsWith('literal-') ? 'on a ' + top[1].slice(8) : 'in the gene ' + top[1]; if (!l.trimEnd().endsWith('[')) block = null; continue }
    if (/^\]/.test(l)) { block = null; continue }
    const m = /^( *)#([^ ]+) : (".*")\s*$/.exec(l); if (!m) continue;
    let note; try { note = unquote(m[3]) } catch { continue }
    const name = m[2] === 'count-word' ? 'count' : m[2], [text, example] = note.split(/ Example: /);
    if (!example && (m[1] || ['note', 'genes', 'human-first', 'units', 'dates-are-texts', 'fields-by-name', 'keyed'].includes(name))) { if (!m[1]) out.push({ about: text }); continue }
    out.push({ name, where: m[1] ? block : null, text, example });
  }
  return out;
}

export function build() {
  const rings = [['1. Standard (always there)', 'lib.sp'], ['2. Extended', 'ext.sp'], ['3. Batteries included (construction and project work)', 'batteries.sp']];
  const spec = existsSync(new URL('specialty/', dir)) ? readdirSync(new URL('specialty/', dir)).filter(f => f.endsWith('.sp')).sort() : [];
  if (spec.length) rings.push(['4. Specialty (when a page names it)', ...spec.map(f => 'specialty/' + f)]);
  const out = ['# Sprout 2.0: the language and its library, in plain text',
    '', 'Generated from 2/sprout/NOTES.md and the library rings (lib.sp, ext.sp, batteries.sp) by tools/sprout/llms.mjs; do not edit by hand.',
    'Every example below is a test: node 2/sprout/tests.js runs it on both engines.', '',
    '## The core on one page', '',
    '- Strictly left to right: 2 + 3 * 4 is 20. Round brackets group: 2 + (3 * 4).',
    '- x y sends y to x: x\'s own field y first, then its kind\'s word y, then the value of the name y. Write x (y) to send a name\'s value.',
    '- : makes a name, := changes one. [x, y] is [x] .. [y]. A cell with | is a step: [a b | a + b] [1, 2] is 3.',
    '- A text never names a field (use get, with, has). none is what get gives for a missing field; else gives a fallback.',
    '- Library words follow nine rules (docs/SPROUT-LIBRARY.md): a verb gives a changed copy, a noun gives a part, a question starts with is- or has-; several inputs go in one cell; nothing changes in place.',
    '', 'The rules as the code settles them (NOTES.md, Questions: the core):', '', ...rules(), ''];
  for (const [title, ...files] of rings) {
    out.push(`## Ring ${title}`, '');
    for (const f of files) for (const w of words(f)) {
      if (w.about) { out.push(w.about, ''); continue }
      out.push(`### ${w.name}${w.where ? ` (${w.where})` : ''}`, w.text, ...(w.example ? ['Example: ' + w.example] : []), '');
    }
  }
  return out.join('\n');
}
const target = new URL('llms.txt', dir);
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const text = build();
  if (process.argv.includes('--check')) { const now = existsSync(target) ? readFileSync(target, 'utf8') : ''; if (now !== text) { console.log('2/sprout/llms.txt is out of date: run node tools/sprout/llms.mjs'); process.exit(1) } console.log('2/sprout/llms.txt is up to date') }
  else { writeFileSync(target, text); console.log(`wrote 2/sprout/llms.txt (${text.split('\n').length} lines)`) }
}
