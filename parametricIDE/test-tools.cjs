// Tools for test.cjs (17DEC2026): run only some parts of it, and say which part of a failed check was false.
//   node test.cjs --only "org chart"   only the parts whose name has those words; if no name does, the parts whose
//                                      code, comments or sentences do (a page's file name works: --only org-chart.html).
//                                      --only can be given more than once; a part runs if any of them picks it
//   node test.cjs --at 3950            the part that holds line 3950 of test.cjs (a line a change touched); can repeat
//   node test.cjs --list               the parts, with the line each starts on; nothing runs
//   node test.cjs --which --only X     the parts --only X would run; nothing runs
//   node test.cjs --plain              runs test.cjs as written: no reasons on a failed check (if they ever get in the way)
//   node test.cjs <folder>             screenshots, as before (any argument that isn't an option)
// A part is a block of test.cjs guarded by part("its name"): one that opens its own page or context, so it runs alone.
// A failed check is followed by a line naming its part and the first term of its && chain that was false. To get that,
// test.cjs is run again from here with each `ok(a && b && c, …)` at the start of a line turned into one that tries
// a, b and c in turn, as && does, and keeps the one that failed. Calls with await, ||, ?? or ?: at their top level are
// left as written. If the changed file doesn't compile, it runs as written and says so.
const fs = require("fs"), path = require("path"), vm = require("vm"), Module = require("module");

const args = { only: [], at: [], list: false, which: false, plain: false, shots: null };
for (let k = 2, a = process.argv; k < a.length; k++) {
  if (a[k] === "--only") args.only.push(a[++k] || "");
  else if (a[k].startsWith("--only=")) args.only.push(a[k].slice(7));
  else if (a[k] === "--at") args.at.push(+a[++k]);
  else if (a[k] === "--list") args.list = true;
  else if (a[k] === "--which") args.which = true;
  else if (a[k] === "--plain") args.plain = true;
  else if (a[k].startsWith("--")) { console.error(`test.cjs: no option ${a[k]} (--only, --list, --which, --plain)`); process.exit(2); }
  else args.shots = a[k];
}
args.only = args.only.map(s => s.trim().toLowerCase()).filter(Boolean);

// ------------------------------------------------------------------ the parts and what picks them
// part i's text runs from the comments just above its guard to the comments just above the next guard (or part.any line)
const GUARD = /\bpart\("([^"]+)"\)/, GROUP = /\bpart\.any\(/;
function partsOf(src) {
  const lines = src.split("\n"), marks = [];
  lines.forEach((l, k) => { const m = GUARD.exec(l); if (m) marks.push({ name: m[1], at: k }); else if (GROUP.test(l)) marks.push({ name: null, at: k }); });
  const top = k => { while (k > 0 && /^\s*(\/\/.*|console\.log\("[^"]*"\);\s*)?$/.test(lines[k - 1])) k--; return k; };
  return marks.map((m, i) => ({ ...m, from: top(m.at), to: i + 1 < marks.length ? top(marks[i + 1].at) : lines.length }))
    .filter(m => m.name).map(m => ({ name: m.name, line: m.at + 1, from: m.from + 1, to: m.to, text: lines.slice(m.from, m.to).join("\n").toLowerCase() }));
}
let parts = [], chosen = null, current = null, lastWhy = null;
function pick() {
  if (!args.only.length && !args.at.length) return null;
  const set = new Set(), none = [];
  for (const n of args.at) { const p = parts.find(p => p.from <= n && n <= p.to); if (p) set.add(p.name); else none.push(`line ${n} (outside every part)`); }
  for (const f of args.only) {
    const byName = parts.filter(p => p.name.toLowerCase().includes(f)), got = byName.length ? byName : parts.filter(p => p.text.includes(f));
    got.forEach(p => set.add(p.name)); if (!got.length) none.push(f);
  }
  return { set, none };
}

// part("name"): true if this part is to run (it then names the failures that follow); part.any(a, b, …): a block that
// holds parts a, b, … runs if any of them does
function part(name) { const run = !chosen || chosen.set.has(name); if (run) current = name; return run; }
part.any = (...names) => !chosen || names.some(n => chosen.set.has(n));
part.done = () => { current = null; };
// what a failed check prints under its sentence (and forgets it)
function why() { const w = lastWhy; lastWhy = null; const bits = [current && `in ${current}`, w && `false: ${w}`].filter(Boolean); return bits.length ? `\n        ↳ ${bits.join("; ")}` : ""; }
// the end: says what was left out, so a filtered run is never mistaken for the whole suite
function note() { return chosen ? ` (only ${chosen.set.size} of ${parts.length} parts: ${[...chosen.set].join(", ")})` : ""; }
// a check's terms, tried in turn as && tries them
global.__all = (terms, texts) => { lastWhy = null;
  for (let k = 0; k < terms.length; k++) if (!terms[k]()) { lastWhy = texts[k]; return false; }
  return true; };

// ------------------------------------------------------------------ reading test.cjs: strings, templates, regexes and comments
const PUNCT = ["===", "!==", "...", "**=", "&&=", "||=", "??=", ">>>", "&&", "||", "??", "?.", "=>", "==", "!=", "<=", ">=", "++", "--", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "**", "<<", ">>"];
const REGEX_AFTER = new Set(["return", "typeof", "case", "in", "of", "new", "delete", "void", "throw", "instanceof", "else", "do", "yield", "await"]);
function tokens(src) {
  const out = [], n = src.length; let i = 0;
  const prevAllowsRegex = () => { const p = out[out.length - 1]; if (!p) return true; if (p.type === "id") return REGEX_AFTER.has(p.v); if (p.type === "p") return !(p.v === ")" || p.v === "]"); return false; };
  const skipQuote = (i, q) => { for (i++; i < n; i++) { if (src[i] === "\\") i++; else if (src[i] === q) return i + 1; else if (src[i] === "\n") throw new Error("string runs past its line at " + i); } throw new Error("unclosed string"); };
  const skipRegex = i => { let cls = false; for (i++; i < n; i++) { const c = src[i]; if (c === "\\") i++; else if (c === "[") cls = true; else if (c === "]") cls = false; else if (c === "/" && !cls) { i++; while (/[a-z]/i.test(src[i])) i++; return i; } else if (c === "\n") throw new Error("regex runs past its line at " + i); } throw new Error("unclosed regex"); };
  // a template: its ${…} parts are code, read to their closing brace
  const skipTemplate = i => { for (i++; i < n; i++) { const c = src[i]; if (c === "\\") i++; else if (c === "`") return i + 1; else if (c === "$" && src[i + 1] === "{") { const inner = tokensUntilBrace(i + 2); i = inner - 1; } } throw new Error("unclosed template"); };
  const tokensUntilBrace = j => { const save = out.length; let depth = 0; i = j; while (i < n) { step(); const t = out[out.length - 1]; if (t && t.type === "p" && t.end === i) { if ("([{".includes(t.v)) depth++; else if (")]}".includes(t.v)) { if (!depth) { out.length = save; return i; } depth--; } } } throw new Error("unclosed ${"); };
  function step() {
    const c = src[i];
    if (/\s/.test(c)) { i++; return; }
    if (c === "/" && src[i + 1] === "/") { while (i < n && src[i] !== "\n") i++; return; }
    if (c === "/" && src[i + 1] === "*") { const e = src.indexOf("*/", i + 2); if (e < 0) throw new Error("unclosed comment"); i = e + 2; return; }
    if (c === "'" || c === '"') { const e = skipQuote(i, c); out.push({ type: "s", start: i, end: e }); i = e; return; }
    if (c === "`") { const s = i, e = skipTemplate(i); out.push({ type: "s", start: s, end: e }); i = e; return; }
    if (c === "/" && prevAllowsRegex()) { const e = skipRegex(i); out.push({ type: "s", start: i, end: e }); i = e; return; }
    if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(src[i + 1]))) { const s = i; i++; while (i < n && /[0-9A-Za-z_.]/.test(src[i])) i++; out.push({ type: "n", start: s, end: i }); return; }
    if (/[A-Za-z_$\u0080-\uffff]/.test(c)) { const s = i; i++; while (i < n && /[\w$\u0080-\uffff]/.test(src[i])) i++; out.push({ type: "id", v: src.slice(s, i), start: s, end: i }); return; }
    const p = PUNCT.find(x => src.startsWith(x, i)) || c;
    out.push({ type: "p", v: p, start: i, end: i + p.length }); i += p.length;
  }
  while (i < n) step();
  return out;
}

// each ok(…) at the start of a line, or after an if (…) on its line: its first argument, split at its top-level &&
function checks(src) {
  const t = tokens(src), found = [];
  for (let k = 0; k + 1 < t.length; k++) {
    if (t[k].type !== "id" || t[k].v !== "ok" || t[k + 1].v !== "(" || (k && t[k - 1].v === ".")) continue;
    const lineStart = src.lastIndexOf("\n", t[k].start) + 1, before = src.slice(lineStart, t[k].start);
    if (!/^\s*((\}\s*)?(else\s+)?if\s*\(.*\)\s*)?$/.test(before)) continue;
    let depth = 0, j = k + 2, ands = [], safe = true;
    for (; j < t.length; j++) {
      const x = t[j];
      if (x.type === "id" && (x.v === "await" || x.v === "yield")) safe = false;
      if (x.type !== "p") continue;
      if ("([{".includes(x.v)) depth++;
      else if (")]}".includes(x.v)) { if (!depth) break; depth--; }
      else if (!depth && x.v === ",") break;
      else if (!depth && x.v === "&&") ands.push(x);
      else if (!depth && ["||", "??", "?", "=>", "=", "&&=", "||=", "??="].includes(x.v)) safe = false;
    }
    if (!t[j] || t[j].v !== ",") continue;   // ok(cond) with no sentence: left alone
    found.push({ from: t[k + 1].end, to: t[j].start, ands, safe: safe && ands.length > 0 });
  }
  return found;
}
function transform(src) {
  const found = checks(src); let out = src, changed = 0;
  for (const c of [...found].reverse()) {
    if (!c.safe) continue;
    const cuts = [c.from, ...c.ands.flatMap(a => [a.start, a.end]), c.to], terms = [];
    for (let k = 0; k < cuts.length; k += 2) terms.push(src.slice(cuts[k], cuts[k + 1]));
    const shown = terms.map(x => { const s = x.replace(/\s+/g, " ").trim(); return s.length > 160 ? s.slice(0, 157) + "…" : s; });
    out = out.slice(0, c.from) + `__all([${terms.map(x => `() => (${x})`).join(", ")}], ${JSON.stringify(shown)})` + out.slice(c.to);
    changed++;
  }
  return { code: out, changed, total: found.length };
}

// ------------------------------------------------------------------ the start of test.cjs: true when this run has taken over
let started = false;
function start(file) {
  if (started) return false;   // the second run, from here
  started = true;
  const src = fs.readFileSync(file, "utf8");
  parts = partsOf(src);
  if (args.list) { for (const p of parts) console.log(`${String(p.line).padStart(5)}  ${p.name}`); console.log(`${parts.length} parts`); process.exit(0); }
  chosen = pick();
  if (chosen) {
    for (const f of chosen.none) console.log(`nothing in test.cjs matches ${/^line /.test(f) ? f : `"${f}"`}`);
    if (!chosen.set.size) { console.log("no part matches: node test.cjs --list shows them"); process.exit(1); }
    console.log(`only: ${[...chosen.set].join(", ")}`);
  } else if (args.which) console.log(`all ${parts.length} parts`);
  if (args.which) process.exit(0);
  if (args.plain) return false;
  let code;
  try { const t = transform(src); code = t.code; vm.compileFunction(code.replace(/^#!.*/, ""), ["exports", "require", "module", "__filename", "__dirname"], { filename: file }); }
  catch (e) { console.log(`(reasons for failed checks are off: ${e.message})`); return false; }
  const m = new Module(file, module); m.filename = file; m.paths = Module._nodeModulePaths(path.dirname(file));
  m._compile(code, file);
  return true;
}

module.exports = { args, start, part, why, note, partsOf, checks, transform, tokens };
