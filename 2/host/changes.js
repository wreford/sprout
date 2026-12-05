// Changes read as sentences: what changed from one version of a page to the next, in plain words, for the editor's
// History ("start count changed from 0 to 5", "a cell close was added"). It reads the text only (a version that
// doesn't load still compares): a page's cells start at the left margin; a cell whose value is written as fields
// (name : value, on lines or after commas) is compared field by field.

// pieces of a text split at commas and new lines that sit outside brackets and quotes
function pieces(t) {
  const out = []; let depth = 0, q = false, from = 0;
  for (let i = 0; i <= t.length; i++) { const c = t[i];
    if (q) { if (c === '\\') i++; else if (c === '"') q = false; continue }
    if (c === '"') q = true; else if ('[(' .includes(c ?? 'x')) depth++; else if ('])'.includes(c ?? 'x')) depth--;
    else if (i === t.length || (depth === 0 && (c === ',' || c === '\n'))) { const p = t.slice(from, i).trim(); if (p) out.push(p); from = i + 1 } }
  return out;
}
const pair = p => { const m = /^(#?[^\s:"[\](),|]+)\s*:(?!=)\s*([\s\S]*)$/.exec(p); return m ? [m[1], m[2].trim()] : null };
// a page's cells, by name, each its text after the colon
function cells(src) {
  const out = new Map(); let depth = 0, q = false, name = null, from = 0;
  const end = i => { if (name !== null) out.set(name, src.slice(from, i).trim()); };
  for (let i = 0; i < src.length; i++) { const c = src[i];
    if ((i === 0 || src[i - 1] === '\n') && !q && depth === 0 && /\S/.test(c)) { const m = /^(#?[^\s:"[\](),|]+)\s*:(?!=)/.exec(src.slice(i));
      if (m) { end(i); name = m[1]; from = i + m[0].length } }
    if (q) { if (c === '\\') i++; else if (c === '"') q = false; continue }
    if (c === '"') q = true; else if (c === '[' || c === '(') depth++; else if (c === ']' || c === ')') depth--;
  }
  end(src.length); return out;
}
// a cell written as fields: name : value, each its own piece (the cell's whole text, or its lines inside [ ])
function fields(t) {
  const ps = pieces(/^\[[\s\S]*\]$/.test(t) && !t.includes('|') ? t.slice(1, -1) : t).map(pair);
  return ps.length && ps.every(Boolean) ? new Map(ps) : null;
}
const short = v => v.length <= 40 && !v.includes('\n') && !v.includes('|');   // a value, not code: said in full
const what = n => n[0] === '#' ? `the note ${n}` : `the cell ${n}`;
export function changes(before, after) {
  const a = cells(before), b = cells(after), out = [];
  for (const [n, t] of b) {
    if (!a.has(n)) { out.push(n[0] === '#' ? `a note ${n} was added` : `a cell ${n} was added`); continue }
    const was = a.get(n); if (was === t) continue;
    const fa = fields(was), fb = fields(t);
    if (fa && fb) { for (const [k, v] of fb) { if (!fa.has(k)) out.push(`${n} gained ${k}`); else if (fa.get(k) !== v) out.push(short(v) && short(fa.get(k)) ? `${n} ${k} changed from ${fa.get(k)} to ${v}` : `${n} ${k} changed`) }
      for (const k of fa.keys()) if (!fb.has(k)) out.push(`${n} lost ${k}`) }
    else out.push(short(t) && short(was) ? `${n} changed from ${was} to ${t}` : `${what(n)} changed`);
  }
  for (const n of a.keys()) if (!b.has(n)) out.push(`${what(n)} was taken out`);
  return out;
}
