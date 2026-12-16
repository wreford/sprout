// Differential fuzzing: thousands of random programs, beyond tests.js's generators (binds and rebinds as expressions,
// paths, ( ) against [ ]!, joins [x, y] against [x] .. [y], genes, held inputs, copies following ~ fields, methods,
// match and if, the library's words, mistakes), run on the referee and on the compiled engine under every strategy set
// changed alone plus a sample of every combination. Each disagreement (and each JavaScript error, not a Sprout one) is
// shrunk to the smallest program that still shows it.
import { both, runOn, said, seeded } from './kit.js';
export const about = 'random programs on the referee and compiled under the strategy sets; disagreements shrunk';
export const plan = [['fuzz', { n: 3000, seed: 20261207, combos: 16 }, { limit: 1800000, mb: 3072 }], ['fuzz, a second seed', { n: 3000, seed: 7, combos: 16 }, { limit: 1800000, mb: 3072 }]];

// ---- the generator: a program is lines; names known so far are what an expression may read
export function program(rand, size = 8) {
  const r = n => Math.floor(rand() * n), p = a => a[r(a.length)], ch = x => rand() < x;
  const w = s => /^[a-z0-9."{}-]+$/i.test(s) || /^\(.*\)$/.test(s) && balanced(s.slice(1, -1)) ? s : `(${s})`;   // an operand: bracketed unless one word
  const lines = ['a : 3', 'b : 2', 'p : [x : 5, s : "Open"]', 'xs : [4, 1, 3]', 'skip : [~v | 0]', 'twice : [~v | v + v]',
    'gene : [~double : n * 2, ~half : n / 2]', 'literal-cell : literal-cell .. gene',
    'fact : [n | if (n < 2) [1, n * (fact (n - 1))]]', 'mk : [g | [y | y + g]]', 'rs : [[n : 1, s : "Open"], [n : 2, s : "Closed"]]'];
  const N = ['a', 'b', 'p x', 'xs 2', 'xs count'], T = ['p s'], L = ['xs'], fns = [];
  let k = 0;
  const num = d => {   // a number, mostly
    if (d > 2 || ch(.25)) return ch(.004) ? 'q' : ch(.55) ? p(N) : p(['0', '1', '2', '3', '7', '10', '0.5', '-2', '100']);
    const x = () => num(d + 1);
    switch (r(34)) {
      case 0: case 1: case 2: return `${w(x())} ${p(['+', '-', '*', 'max', 'min', '+'])} ${w(x())}`;
      case 3: return `${w(x())} ${p(['/', 'mod'])} ${w(x())}`;   // a zero now and then
      case 4: return `if ${w(bool(d + 1))} [${x()}, ${x()}]`;
      case 5: return `${w(x())} match [1, ${x()}, 3, ${x()}, any, ${x()}]`;
      case 6: return `(n${k++} : ${x()}) + ${w(x())}`;   // a bind as an expression
      case 7: return `(${p(['a', 'b'])} := ${x()})`;   // a rebind as an expression
      case 8: { const j = k++; return `(t${j} : ${x()}, t${j} * 2)` }
      case 9: { const j = k++; return `[t${j} : ${x()}, t${j} + 1]!` }
      case 10: { const j = k++; return `([q${j} : ${x()}] .. [u${j} : q${j} + 1]) ${p([`u${j}`, `q${j}`, '#count'])}` }   // a join's right sees the left's names
      case 11: return `([1, ${x()}] .. [${x()}]) ${p(['count', 'last', '2', '3'])}`;
      case 12: return `(${list(d + 1)}) ${p(['count', '1', 'last'])}`;
      case 13: return `${list(d + 1)} fold [0, [s e | s + e]]`;
      case 14: return fns.length ? `${p(fns)} ${w(x())}` : x();
      case 15: return `([c : ${x()}, ~d : c * 2] .. [c := ${x()}]) ${p(['d', 'c'])}`;   // a copy follows a ~ field
      case 16: return `(${p(['skip', 'twice'])} ${ch(.2) ? '(fail "held")' : w(x())})`;
      case 17: return `[n : ${x()}] ${p(['double', 'half', 'n'])}`;   // the gene's words
      case 18: { const j = k++; return `(m${j} : [n : ${x()}, bump : [n := (n + 1)]], m${j} bump, m${j} n)` }   // a method changes the name
      case 19: return `[${x()}, ${x()}]!`;
      case 20: return `(p x := ${x()}, p x)`;   // a path changed inside round brackets, then read
      case 21: return `${w(txt(d + 1))} count`;
      case 22: return `(${list(d + 1)} with [${p(['1', '2'])}, ${x()}]) ${p(['1', '2', 'count'])}`;
      case 24: return `fact ((${x()}) mod 8)`;   // a little recursion, not tail
      case 25: return `mk ${w(x())} ${w(x())}`;   // a cell made by a call keeps what it saw
      case 26: return `(rs keep [r | r s = ${p(['"Open"', '"Closed"', '(p s)'])}]) count`;
      case 27: return `(rs each [r | r .. [n := (r n + ${w(x())})]]) ${p(['1', '2'])} n`;
      case 28: { const j = k++; return `(c${j} : [n : 1, add : [g | n := (n + g), n * 10]], o${j} : (c${j} add ${w(x())}), o${j} + (c${j} n))` }   // a method's change and its value
      case 29: return `([a : ${x()}, ~h : a + 1] .. [a := ${x()}]) h`;
      case 30: return `([1] .. [a : ${x()}])!`;
      case 31: return `(${w(txt(d + 1))} match ["Open", 1, "a", 2, any, ${x()}])`;
      case 32: return `"x{"y{${x()}}"}" count`;
      case 33: return `(rs 1 s := ${w(txt(d + 1))}, rs 1 n)`;
      default: return `[x : ${x()}, y : "t"] x`;
    }
  };
  const bool = d => { const x = () => num(d + 1);
    switch (r(5)) { case 0: return `${w(x())} ${p(['=', '>', '<', '!='])} ${w(x())}`; case 1: return `${w(x())} > 1 ${p(['and', 'or'])} (${x()} = 2)`;
      case 2: return `${w(txt(d + 1))} = "Open"`; case 3: return `${list(d + 1)} has ${p(['1', '2', '4'])}`; default: return p(['true', 'false']) } };
  const txt = d => { if (d > 2 || ch(.4)) return p([...T, '"a"', '"Open"', '""', '"x y"']);
    switch (r(4)) { case 0: return `"v{${num(d + 1)}}"`; case 1: return `${w(txt(d + 1))} .. ${w(num(d + 1))}`; case 2: return `${w(num(d + 1))} match [1, "one", any, ${txt(d + 1)}]`; default: return `if ${w(bool(d + 1))} ["y", ${txt(d + 1)}]` } };
  const list = d => { if (d > 2 || ch(.3)) return p(L);
    switch (r(6)) { case 0: return `${w(list(d + 1))} each [e | e * ${w(num(d + 1))}]`; case 1: return `${w(list(d + 1))} keep [e | e > ${w(num(d + 1))}]`;
      case 2: return `${w(list(d + 1))} sort [m n | m < n]`; case 3: return `[${num(d + 1)}, ${num(d + 1)}] .. ${w(list(d + 1))}`; case 4: return `${p(['2', '3', '0'])} times [i | i * ${w(num(d + 1))}]`;
      default: return `${w(list(d + 1))} take ${p(['1', '2', '5'])}` } };
  for (let i = 0; i < size; i++) {
    const v = `v${i}`;
    switch (r(11)) {
      case 0: case 1: case 2: lines.push(`${v} : ${num(0)}`); N.push(v); break;
      case 3: lines.push(`${v} : ${txt(0)}`); T.push(v); break;
      case 4: lines.push(`${v} : ${list(0)}`); L.push(v); break;
      case 5: lines.push(`${p(['a', 'b'])} := ${num(0)}`); break;
      case 6: lines.push(`p ${ch(.95) ? 'x' : 'y'} := ${num(0)}`); break;
      case 7: lines.push(`f${i} : [e | ${num(1).replace(/\ba\b/g, 'e')}]`); fns.push(`f${i}`); break;
      case 8: { const s = Array.from({ length: 2 + r(3) }, () => ch(.4) ? `u${r(3)} : ${num(1)}` : num(1)), at = 1 + r(s.length - 1);   // [x, y] or [x] .. [y]
        lines.push(`${v} : ${ch(.5) ? `[${s.join(', ')}]` : `[${s.slice(0, at).join(', ')}] .. [${s.slice(at).join(', ')}]`}`, `w${i} : [${v}!, ${v} #count]`); break }
      case 9: lines.push(`${v} : ${num(0)}`, `${v} := ${num(1)}`); N.push(v); break;
      default: lines.push(`print ${ch(.5) ? num(0) : txt(0)}`);
    }
  }
  lines.push(`[${['a', 'b', 'p', ...[...N, ...T, ...L].filter(x => /^v\d/.test(x)).slice(-4)].join(', ')}]`);
  return lines.join('\n');
}
function balanced(s) { let d = 0, q = false; for (const c of s) { if (c === '"') q = !q; if (q) continue; if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') { if (--d < 0) return false } } return d === 0 }

// ---- shrinking: lines, then bracket groups replaced by 1 or by what they hold, then a list's items, then words, while
// the program still shows the same kind of trouble
function groups(s) {   // [from, to] of each bracketed group, outermost first
  const st = [], out = []; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '"') { i = s.indexOf('"', i + 1); if (i < 0) break; continue }
    if (c === '(' || c === '[') st.push(i); else if ((c === ')' || c === ']') && st.length) { const f = st.pop(); out.push([f, i + 1]) } }
  return out.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
}
export function shrink(src, bad, budget = 3000) {
  let best = src, tries = 0; const glued = /\d[a-z]|[a-z0-9]"|"[a-z0-9]|[a-z0-9]: |[^ \n]:=|\d \d/;   // a candidate whose words run together reads, but no one would write it
  const ok = s => { if (s === best || tries++ > budget || glued.test(s.replace(/"[^"]*"/g, '""'))) return false; try { return bad(s) } catch (e) { return false } };
  for (let again = true; again && tries < budget;) { again = false;
    const ls = best.split('\n');   // whole lines out (one, then two together)
    for (let i = 0; i < ls.length && ls.length > 1; i++) { const t = [...ls.slice(0, i), ...ls.slice(i + 1)].join('\n'); if (ok(t)) { best = t; again = true; break } }
    if (again) continue;
    for (const [f, t] of groups(best)) {   // a group as 1, as what it holds, or gone (with what sends to it)
      for (const rep of ['1', best.slice(f + 1, t - 1)]) { const s = best.slice(0, f) + rep + best.slice(t); if (ok(s)) { best = s; again = true; break } }
      if (again) break;
      const inner = best.slice(f + 1, t - 1), parts = splitTop(inner);   // a list's items, one out
      if (parts.length > 1) for (let i = 0; i < parts.length; i++) { const s = best.slice(0, f + 1) + parts.filter((_, j) => j !== i).join(', ') + best.slice(t - 1); if (ok(s)) { best = s; again = true; break } }
      if (again) break;
    }
    if (again) continue;
    const words = [...best.matchAll(/(?<![\w#~-])(-?\d+(\.\d+)?|"[^"{}]*"|[a-z][a-z0-9-]*)(?![\w-])/g)].filter(m => !/^(if|match|any|true|false)$/.test(m[0]));   // a word or number as 1, or as a smaller number
    for (const m of words) for (const rep of ['1', '0', '"a"']) { if (m[0] === rep) continue; const s = best.slice(0, m.index) + rep + best.slice(m.index + m[0].length); if (ok(s)) { best = s; again = true; break } }
  }
  return best;
}
function splitTop(s) { const out = []; let d = 0, from = 0, q = false;
  for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '"') q = !q; if (q) continue; if (c === '[' || c === '(') d++; else if (c === ']' || c === ')') d--; else if ((c === ',' || c === '\n') && d === 0) { out.push(s.slice(from, i).trim()); from = i + 1 } }
  out.push(s.slice(from).trim()); return out.filter(Boolean) }

// ---- the run: every program on the referee once, then compiled under each set (sets outermost: choosing forgets code)
export async function run(name, a) {
  const e = await both(), H = await import('../../sprout/harness.js'); await import('../../sprout/wasm.js');
  const rand = seeded(a.seed), progs = Array.from({ length: a.n }, (_, i) => program(rand, 4 + (i % 9)));
  const t0 = performance.now(), ref = progs.map(s => said(runOn(e, 'S', s)));
  const refMs = performance.now() - t0, alone = H.sets(true), all = H.sets(false), pick = seeded(a.seed + 1);
  const sets = [...alone, ...Array.from({ length: a.combos }, () => all[Math.floor(pick() * all.length)])];
  const found = new Map(); let runs = 0, compiledMs = 0, stopped = ref.filter(x => /stopped:/.test(x)).length, crashes = 0;
  const kind = (c, s) => /CRASH/.test(c) ? 'compiled crashes' : /CRASH/.test(s) ? 'referee crashes' : /stopped:/.test(c) !== /stopped:/.test(s) ? (/stopped:/.test(c) ? 'compiled stops, referee runs' : 'referee stops, compiled runs') : /stopped:/.test(c) ? 'different error' : 'different value';
  for (const set of sets) H.under(set, () => {
    progs.forEach((src, i) => { const t = performance.now(), c = said(runOn(e, 'C', src)); compiledMs += performance.now() - t; runs++;
      if (/CRASH/.test(ref[i])) crashes++;
      if (c !== ref[i] || /CRASH/.test(c)) { const kd = kind(c, ref[i]), key = kd + ' | ' + H.label(set); const f = found.get(key) ?? found.set(key, { kind: kd, set: H.label(set), count: 0, first: i, programs: new Set() }).get(key); f.count++; f.programs.add(i) } }) });
  // shrink the first program of each kind of trouble (under its set), and say what each engine gives for the small one
  const out = [];
  for (const f of found.values()) {
    const set = sets.find(s => H.label(s) === f.set), src = progs[f.first], same = (s) => { const r = said(runOn(e, 'S', s)), c = H.under(set, () => said(runOn(e, 'C', s))); return kind(c, r) === f.kind && (c !== r || /CRASH/.test(c)) };
    const small = shrink(src, same), r = said(runOn(e, 'S', small)), c = H.under(set, () => said(runOn(e, 'C', small)));
    out.push({ kind: f.kind, set: f.set, count: f.count, programs: f.programs.size, repro: small, referee: r.slice(0, 300), compiled: c.slice(0, 300) });
  }
  const programsWith = new Set([...found.values()].flatMap(f => [...f.programs])).size;
  return { programs: a.n, sets: sets.length, runs, stoppedOnReferee: stopped, refereeCrashes: crashes / sets.length, programsDisagreeing: programsWith, refMs, compiledMs, found: out };
}
export const line = r => r.hang || r.crash ? r.error : `${r.programs} programs × ${r.sets} sets (${r.runs} compiled runs, ${r.stoppedOnReferee} stop on the referee): ${r.programsDisagreeing} programs disagree somewhere\n` +
  r.found.map(f => `    ${f.kind} under ${f.set} (${f.count} runs, ${f.programs} programs)\n      ${f.repro.replace(/\n/g, '\n      ')}\n      referee:  ${f.referee}\n      compiled: ${f.compiled}`).join('\n');
