// SproutSQL: Sprout with SQLite as the one source of truth between steps (README.md says why, RESULTS.md what it costs).
// A step (an edit, a build, a procedure step, a query) is one transaction: everything it changes is committed at its
// end, or nothing is. Between steps nothing lives outside the database: a program's text, every field of a file's cell
// (and every field of a cell written as an indented block under one), what each one read, and every change are rows.
// Like Sprout 3's cells, nothing is changed in place: a step adds versions, and keeps a current table beside each.
// A value is kept once, by its hash: a record holds its parts' hashes, so a value shared by many is stored once.
//   const db = open("model.db", { env, who })   env: names every program sees (a vocabulary), not stored
//   db.write("model.sp", text); db.build("model.sp"); db.value("model.sp", "rise"); db.why("model.sp", "rise")
(function (root) {
"use strict";
const S = root.Sprout3 || require("./sprout3.js");
const W = S.words;

// ---- the log sink: what Sprout says while a build reads a value is kept with that value, and said as before
let sink = m => console.log("sprout: " + m), heard = null;
const coreSetLog = S.setLog; coreSetLog(m => { if (heard) heard.push(m); sink(m); }); S.setLog = f => { sink = f; };

const FIELD = "file text, name text, step integer, kind text, value, unit text, line integer, src_hash text, error text, notes text, reads text, asked text";
const SCHEMA = `
create table if not exists steps(id integer primary key, cause text, who text, at text);
create table if not exists kept(step integer primary key, why text);
create table if not exists log(id integer primary key, step integer, tbl text, key text, before, after, cause text, who text);
create index if not exists log_tbl on log(tbl, id);
create table if not exists vals(h text primary key, j text, b blob) without rowid;
create table if not exists file_versions(path text, step integer, revision integer, chunks text, primary key(path, step)) without rowid;
create table if not exists files(path text primary key, step integer, revision integer, text text) without rowid;
create table if not exists field_versions(${FIELD}, primary key(file, name, step)) without rowid;
create table if not exists fields(${FIELD}, src text, primary key(file, name)) without rowid;
create table if not exists run_versions(id integer, step integer, file text, at integer, status text, primary key(id, step)) without rowid;
create table if not exists runs(id integer primary key, step integer, file text, at integer, status text);
create table if not exists columns(tbl text, col text, version integer, data blob, primary key(tbl, col)) without rowid;`;

// ---- a 53-bit hash of text or of a Uint16Array (cyrb53), as base-36 text: the same in Node and a browser, and quick.
// A value's hash is two of them (106 bits), as values are kept by it.
function hash(text, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed; const s = typeof text === "string";
  for (let i = 0; i < text.length; i++) { const c = s ? text.charCodeAt(i) : text[i]; h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
const vhash = x => hash(x).padStart(11, "0") + hash(x, 1).padStart(11, "0");

// ---- a program's top-level units: a line at the left margin starts one; indented lines carry it on, and so does a
// bracket closed at the margin. (A bracket left open ends with its unit, so it can't swallow the rest of the file.) Each
// unit is parsed on its own, so one that doesn't parse leaves the rest standing. A unit that is a cell written as an
// indented block (name : head, then field : ... lines) is split: each field is a unit of its own, named name·field.
const codeOf = line => line.replace(/"(?:[^"\\]|\\.)*"/g, '""').replace(/--.*$/, "");
const withoutComment = line => { let q = false; for (let i = 0; i < line.length; i++) { const c = line[i]; if (c === "\\" && q) i++; else if (c === '"') q = !q; else if (!q && c === "-" && line[i + 1] === "-") return line.slice(0, i).trimEnd(); } return line.trimEnd(); };
function splitUnits(text) {
  const lines = text.split("\n"), units = [];
  let unit = null, depth = 0;
  lines.forEach((line, i) => {
    const code = codeOf(line);
    if (/^[^\s\])]/.test(code) || (depth === 0 && /^\S/.test(code))) { units.push(unit = { line: i + 1, lines: [] }); depth = 0; }
    if (unit) unit.lines.push(line);
    for (const ch of code) depth += ch === "[" || ch === "(" ? 1 : ch === "]" || ch === ")" ? -1 : 0;
    if (depth < 0) depth = 0;
  });
  for (const u of units) {
    trim(u);
    const r = readUnit(u.text);
    Object.assign(u, r, { error: r.error && { message: r.error.message, line: r.error.line - 1 + u.line } });
    if (r.block) split(u, r.block);
  }
  return units;
}
const trim = u => { while (u.lines.length > 1 && !codeOf(u.lines[u.lines.length - 1]).trim()) u.lines.pop(); u.text = u.lines.join("\n"); };   // comments before the next one
// the fields of an indented block, found by their indent and checked against what the parser found
function split(u, names) {
  const indent = Math.min(...u.lines.slice(1).filter(l => codeOf(l).trim()).map(l => /^ */.exec(l)[0].length)), fields = [];
  const starts = new RegExp(`^ {${indent}}([^\\s\\[\\](),|:"]+)\\s*:`);
  u.lines.slice(1).forEach((l, i) => {
    const m = starts.exec(codeOf(l));
    if (m) fields.push({ field: m[1], line: u.line + 1 + i, lines: [] });
    if (fields.length) fields[fields.length - 1].lines.push(l);
  });
  if (fields.map(f => f.field).join(" ") !== names.join(" ") || codeOf(u.lines[0]).split("[").length !== codeOf(u.lines[0]).split("]").length) return;
  const name = u.names[0], head = withoutComment(u.lines[0]).replace(/^[^:]*:/, "").trim(), r = readUnit(head || "0");
  Object.assign(u, { fields, head, words: r.words, key: r.key + " " + names.join(" "), src: u.lines[0] });
  for (const f of fields) {
    trim(f); const fr = readUnit(f.lines.map(l => l.slice(Math.min(indent, /^ */.exec(l)[0].length))).join("\n"));
    Object.assign(f, fr, { name: name + "·" + f.field, names: [name + "·" + f.field], unpacked: [], parent: u, indent });
  }
}
// what a unit's text says, wherever it stands in the file: kept by its text (like the compiler's own cache, a cache of
// what code means, never of a value), so a build reads again only the units whose text changed
const READ = new Map();
function readUnit(text) {
  let r = READ.get(text); if (r) return r;
  r = { names: [], unpacked: [] };   // unpacked: names a pattern gives ([a, b] : ...), read through one each
  try {
    const tokens = S.tokenize(text), items = S.parse(text);
    r.key = hash(JSON.stringify(tokens, (k, v) => k === "line" ? undefined : v));
    r.words = wordsOf(tokens);
    for (const item of items) if (item.type === "bind") { const ns = (item.pattern ? leaves(item.pattern) : [item.name]).filter(n => n[0] !== "["); r.names.push(...ns); if (item.pattern) r.unpacked.push(...ns); }
    const last = items.length === 1 && !items[0].pattern && items[0].value && items[0].value.terms && items[0].value.terms[items[0].value.terms.length - 1];
    if (last && last.type === "cell" && !last.names.length && last.items.length && last.items.every(i => i.type === "bind" && !i.pattern)) r.block = last.items.map(i => i.name);
  } catch (e) {
    r.error = { message: S.errorText(e), line: e.line || 1 };
    r.key = hash(text); r.words = text.split(/[\s[\](),|:"]+/).filter(Boolean);
    const m = /^([^\s[\](),|:"]+)\s*:/.exec(text); r.names = m ? [m[1]] : [];
  }
  if (READ.size > 20000) READ.clear();
  READ.set(text, r); return r;
}
const leaves = pattern => pattern.flatMap(leaf => leaf.pattern ? leaves(leaf.pattern) : [leaf.name]);
function wordsOf(tokens, out = new Set()) {
  for (const t of tokens) {
    if (t.kind === "word") out.add(t.value);
    else if (t.kind === "tmpl") for (const p of t.parts) if (p && p.src) { try { wordsOf(S.tokenize(p.src), out); } catch (e) {} }
  }
  return [...out];
}

// ---- values in and out of SQLite: a number, text or true/false is kept in its row. Anything else is a node in vals,
// kept once by its hash: JSON whose parts are inline when they are numbers, text or true/false, and { $h } otherwise. A
// list of numbers, or a list of records of numbers, is a node of one blob. A value from the environment (a vocabulary's
// word, met inside a record) is kept by its name. Code is kept as its source, and a record holding some is partial.
const CODE = new Error("code"), LEND = new Set(["number", "text", "bool", "json"]), BLOB_MIN = 32;
const isKind = v => v && typeof v === "object" && typeof v.kind === "string" && typeof v.sproutText === "function" && !S.isCell(v);
const bytes = a => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
const f64 = b => b.byteOffset % 8 ? new Float64Array(b.slice().buffer) : new Float64Array(b.buffer, b.byteOffset, b.byteLength / 8);
// does a unit name a word that has effects (print, insert...)? Then a cell it makes is code to run, not a list to keep
function effectful(u, words) {
  return u.words.some(w => { const d = Object.getOwnPropertyDescriptor(S.globals, w), v = words[w] || (d && d.value); return v instanceof S.Native && v.effect; });
}
const unitOf = v => isKind(v) ? (v.kind === "money" ? "$" : null) : S.isCell(v) && typeof S.fieldsOf(v).get("unit") === "string" ? S.fieldsOf(v).get("unit") : null;
const param = v => typeof v === "boolean" ? (v ? 1 : 0) : typeof v === "number" || typeof v === "string" ? v : v === undefined || v === null ? null : ArrayBuffer.isView(v) ? v : isKind(v) ? v.sproutText() : S.format(v);

// ---- names lent to every program for one step, and taken back after (a program's own names never leak into the next)
function lend(names) {
  const G = S.globals, saved = [];
  for (const k of Object.keys(names)) { saved.push([k, Object.getOwnPropertyDescriptor(G, k)]); Object.defineProperty(G, k, { value: names[k], writable: true, configurable: true, enumerable: true }); }
  return () => { for (const [k, d] of saved.reverse()) d ? Object.defineProperty(G, k, d) : delete G[k]; };
}

class Store {
  // db: anything with exec(sql) and prepare(sql) giving all/get/run (node:sqlite's DatabaseSync, or wasm() below)
  constructor(db, options = {}) {
    this.db = db; this.who = options.who || "me"; this.statements = new Map(); this.depth = 0; this.stepId = 0; this.plans = new Map(); this.fresh();
    this.env = options.env || {}; this.envKey = hash(options.envKey || Object.keys(this.env).sort().join(" "));
    this.refs = new Map();   // values of the environment, met inside a record, kept by name
    for (const [k, v] of Object.entries(this.env)) {
      if (!this.refs.has(v) && typeof v === "object" && v !== null && !isKind(v)) this.refs.set(v, k);
      if (S.isCell(v) && !v.takesInput?.()) for (const [f, x] of S.fieldsOf(v)) if (typeof x === "object" && x !== null && !this.refs.has(x) && !isKind(x)) this.refs.set(x, k + "." + f);
    }
    db.exec(SCHEMA);
    const store = this, fx = work => S.effect(work);
    this.words = {
      // query "select ..." or query ["select ... where a = ?", [1]]: the rows as records, read when it is worked out. What a
      // value asked, and the answer it got, are kept with it: it is worked out again only when that answer changes.
      query: new S.Native("query", a => S.valueCellOf(store.ask(...sqlOf(a)).map(r => S.valueCellOf([], new Map(Object.entries(r).map(([k, x]) => [k, x === null ? false : x]))))), false),
      // insert [table, record] and update [table, where, changes]: effects, carried out when the step commits, and versioned
      insert: new S.Native("insert", a => { const [t, rec] = S.partsOf(a); return fx(() => store.insert(String(t), Object.fromEntries(S.fieldsOf(rec)))); }, true),
      update: new S.Native("update", a => { const [t, where, set] = S.partsOf(a); return fx(() => store.update(String(t), Object.fromEntries(S.fieldsOf(where)), Object.fromEntries(S.fieldsOf(set)))); }, true),
    };
  }
  prep(sql) { let s = this.statements.get(sql); if (!s) this.statements.set(sql, s = this.db.prepare(sql)); return s; }
  all(sql, ...p) { return this.prep(sql).all(...p.map(param)); }
  get(sql, ...p) { return this.prep(sql).get(...p.map(param)); }
  run(sql, ...p) { return this.prep(sql).run(...p.map(param)); }
  ask(sql, ...p) {
    const rows = this.all(sql, ...p);
    if (this.asked) this.asked.push({ sql, p: p.map(param), h: vhash(JSON.stringify(rows)), t: Object.fromEntries(tablesOf(sql).map(t => [t, this.version(t)])) });
    return rows;
  }
  // a table's version: its last change in the log (insert and update log every row they write)
  version(tbl) { return this.get("select max(id) as v from log where tbl = ?", tbl).v || 0; }
  // a numeric column as one Float64Array, for the work that stays out of SQLite (typed arrays, wasm SIMD, the GPU)
  column(sql, ...p) {
    const s = this.prep(sql), rows = s.setReturnArrays ? (s.setReturnArrays(true), s.all(...p.map(param))) : s.all(...p.map(param)).map(r => Object.values(r));
    if (s.setReturnArrays) s.setReturnArrays(false);
    const a = new Float64Array(rows.length); for (let i = 0; i < rows.length; i++) a[i] = rows[i][0]; return a;
  }
  // a hot column of a table, kept as one blob beside it and made again once the table has moved on
  hotColumn(tbl, col) {
    const v = this.version(tbl), c = this.get("select version, data from columns where tbl = ? and col = ?", tbl, col);
    if (c && c.version === v) return f64(c.data);
    const a = this.column(`select "${col}" from "${tbl}"`); this.run("insert or replace into columns values (?, ?, ?, ?)", tbl, col, v, bytes(a)); return a;
  }

  // one step: one transaction. Effects queued while it runs are carried out just before it commits; an error anywhere
  // rolls the whole of it back. A step inside a step is part of the outer one.
  step(cause, work) {
    if (this.depth) return work(this.stepId);
    this.db.exec("begin immediate"); this.depth++; S.queueEffects(); this.fresh();
    try {
      this.stepId = Number(this.run("insert into steps(cause, who, at) values (?, ?, ?)", cause, this.who, new Date().toISOString()).lastInsertRowid);
      const result = work(this.stepId);
      S.runEffects(); this.db.exec("commit"); return result;
    } catch (e) { S.dropEffects(); this.db.exec("rollback"); this.versioned = new Set(); throw e; }
    finally { this.depth--; }
  }
  // what a step knows of the values it has met (forgotten at each step and build: a savepoint rolled back takes rows away)
  fresh() { this.known = new WeakMap(); this.memo = new Map(); this.written = new Set(); this.versioned = this.versioned || new Set(); }
  log(tbl, key, before, after, cause) { this.run("insert into log(step, tbl, key, before, after, cause, who) values (?, ?, ?, ?, ?, ?, ?)", this.stepId, tbl, key, before, after, cause || null, this.who); }
  // a table a program writes to has a table of versions beside it, "table@v": every row it was, with the step and how
  insert(tbl, rec) {
    const keys = Object.keys(rec), cols = keys.map(k => `"${k}"`).join(","), q = keys.map(() => "?").join(","), vals = keys.map(k => rec[k]);
    const r = this.run(`insert into "${tbl}"(${cols}) values (${q})`, ...vals);
    this.history(tbl); this.run(`insert into "${tbl}@v"(step, op, ${cols}) values (?, 'insert', ${q})`, this.stepId, ...vals);
    this.log(tbl, String(r.lastInsertRowid), null, null, "insert");
  }
  update(tbl, where, set) {
    const w = o => Object.keys(o).map(k => `"${k}" = ?`).join(" and ") || "1", where2 = { ...where, ...Object.fromEntries(Object.keys(set).filter(k => k in where).map(k => [k, set[k]])) };
    const r = this.run(`update "${tbl}" set ${Object.keys(set).map(k => `"${k}" = ?`).join(", ")} where ${w(where)}`, ...Object.values(set), ...Object.values(where));
    if (!r.changes) return;
    this.history(tbl); this.run(`insert into "${tbl}@v" select ?, 'update', * from "${tbl}" where ${w(where2)}`, this.stepId, ...Object.values(where2));
    this.log(tbl, JSON.stringify(Object.fromEntries(Object.entries(where).map(([k, v]) => [k, param(v)]))), null, null, "update");
  }
  history(tbl) { if (!this.versioned.has(tbl)) { this.db.exec(`create table if not exists "${tbl}@v" as select 0 as step, '' as op, * from "${tbl}" where 0`); this.versioned.add(tbl); } }

  // ---- values as nodes
  put(j, b) {
    const h = b ? vhash(j + vhash(new Uint16Array(b.buffer, b.byteOffset, b.byteLength / 2))) : vhash(j);
    if (!this.written.has(h)) { this.written.add(h); if (this.run("insert or ignore into vals values (?, ?, ?)", h, j, b ? bytes(b) : null).changes) this.bytes += j.length + (b ? b.byteLength : 0); }
    return h;
  }
  // a value as inline JSON, its composite parts put as nodes (each once: a part met again is known by what it is)
  enc(v, depth) {
    if (typeof v === "number") return Number.isFinite(v) ? v : { $n: String(v) };
    if (typeof v === "string" || typeof v === "boolean") return v;
    const ref = this.refs.get(v); if (ref !== undefined) return { $ref: ref };
    if (isKind(v)) return { $k: v.kind, t: v.kind === "money" ? v.sproutText().replace(/,/g, "") : v.sproutText() };
    const k = this.known.get(v); if (k) { this.code += k.p; return { $h: k.h }; }
    // a cell that takes no input is data: its parts and fields are values (cells don't change, decision 24), worked out
    // once (51). One with an input, a word written in JavaScript, an endless list or quoted code is code.
    const data = v instanceof S.ValueCell ? typeof v.sproutText !== "function" : v instanceof S.Cell && !v.takesInput();
    if (!data) { if (depth) { this.code++; return { $code: S.format(v) }; } throw CODE; }
    const code0 = this.code, parts = v instanceof S.NumberList ? v.numbers : S.partsOf(v), fields = v instanceof S.ColumnCell ? [] : [...S.fieldsOf(v)];
    let h;
    if (v instanceof S.ColumnCell) { const b = new Float64Array(v.size * v.columns.length); v.columns.forEach((c, i) => b.set(c, i * v.size)); h = this.put(JSON.stringify({ $cols: v.recordShape.keys }), b); }
    else if (!fields.length && parts.length >= BLOB_MIN && (v instanceof S.NumberList || parts.every(x => typeof x === "number"))) h = this.put('{"$f64":1}', Float64Array.from(parts));
    else {
      const p = Array.from(parts, x => this.enc(x, depth + 1));
      // (a key that looks like a whole number would be put first by JSON's objects, so such a cell keeps its order as pairs)
      const j = !fields.length ? p : !p.length && fields.every(([k]) => typeof k === "string" && k[0] !== "$" && !/^\d+$/.test(k)) ? Object.fromEntries(fields.map(([k, x]) => [k, this.enc(x, depth + 1)]))
        : { $cell: [p, fields.map(([k, x]) => [this.enc(k, depth + 1), this.enc(x, depth + 1)])] };
      h = this.put(JSON.stringify(j));
    }
    this.known.set(v, { h, p: this.code > code0 ? 1 : 0 });
    return { $h: h };
  }
  // a value as a row's kind and value (reading a cell's parts to store them does nothing a step would see: effects are muted)
  encode(v, code) {
    if (typeof v === "number" && Number.isFinite(v)) return { kind: "number", value: v };
    if (typeof v === "string") return { kind: "text", value: v };
    if (typeof v === "boolean") return { kind: "bool", value: v ? 1 : 0 };
    S.internals.muteEffects(true); this.code = 0;
    try { if (code) throw CODE; const j = this.enc(v, 0); return { kind: this.code ? "partial" : "json", value: j.$h || this.put(JSON.stringify(j)) }; }
    catch (e) { if (e !== CODE) throw e; return { kind: "code", value: S.format(v) }; }
    finally { S.internals.muteEffects(false); }
  }
  node(h) {
    let v = this.memo.get(h); if (v !== undefined) return v;
    const r = this.get("select j, b from vals where h = ?", h), j = JSON.parse(r.j);
    if (r.b) { const a = f64(r.b), n = j.$cols && a.length / j.$cols.length; v = j.$cols ? new S.ColumnCell(S.internals.shapeFor(j.$cols), j.$cols.map((k, i) => a.subarray(i * n, (i + 1) * n)), n) : new S.NumberList(a); }
    else v = this.from(j);
    this.memo.set(h, v); if (typeof v === "object") this.known.set(v, { h, p: 0 }); return v;
  }
  from(j) {
    if (j === null) return false;
    if (typeof j !== "object") return j;
    if (Array.isArray(j)) return S.valueCellOf(j.map(x => this.from(x)));
    if ("$h" in j) return this.node(j.$h);
    if ("$n" in j) return Number(j.$n);
    if ("$k" in j) return W.literal(j.$k, j.t);
    if ("$ref" in j) return j.$ref.split(".").reduce((v, k) => v === this.env ? this.env[k] : S.fieldsOf(v).get(k), this.env);
    if ("$cell" in j) return S.valueCellOf(j.$cell[0].map(x => this.from(x)), new Map(j.$cell[1].map(([k, x]) => [this.from(k), this.from(x)])));
    return S.valueCellOf([], new Map(Object.keys(j).map(k => [k, this.from(j[k])])));
  }
  decode(row) { return row.kind === "bool" ? !!row.value : row.kind === "number" || row.kind === "text" ? row.value : row.kind === "json" ? this.node(row.value) : undefined; }   // code and errors are built again

  // ---- files: a program's text is the truth of it, kept as its pieces (a line at the margin starts one), each once
  write(path, text, cause) {
    return this.step(cause || "write " + path, step => {
      const old = this.get("select text, revision from files where path = ?", path);
      if (old && old.text === text) return old.revision;
      const revision = old ? old.revision + 1 : 1, chunks = text.split(/\n(?=\S)/).map(c => this.put(JSON.stringify(c)));
      this.run("insert into file_versions values (?, ?, ?, ?)", path, step, revision, JSON.stringify(chunks));
      this.run("insert or replace into files values (?, ?, ?, ?)", path, step, revision, text);
      this.log("files", path, old ? old.revision : null, revision, cause || "write");
      return revision;
    });
  }
  text(path) { const r = this.get("select text from files where path = ?", path); return r ? r.text : null; }
  textAt(path, step) { const r = this.get("select chunks from file_versions where path = ? and step <= ? order by step desc limit 1", path, step); return r && JSON.parse(r.chunks).map(h => this.node(h)).join("\n"); }
  // a field's row: its value, what it read (reads: names; asked: queries, each with its answer's hash), and its source
  putField(r) {
    const v = [r.file, r.name, r.step, r.kind, r.value, r.unit, r.line, r.src_hash, r.error, r.notes, r.reads, r.asked];
    this.run(`insert or replace into field_versions values (${"?,".repeat(11)}?)`, ...v); this.run(`insert or replace into fields values (${"?,".repeat(12)}?)`, ...v, r.src);
  }

  // ---- building: what changed runs again, then what reads it, and only while what it reads came out different
  build(path, cause) { return this.step(cause || "build " + path, step => this.buildIn(path, step)); }
  // what a file's text says: its units, what each reads, and their order (kept by the text, like readUnit, never a value)
  plan(path, text) {
    const was = this.plans.get(path); if (was && was.text === text) return was;
    const units = splitUnits(text), all = units.flatMap(u => u.fields ? [u, ...u.fields] : [u]), byName = new Map(), readers = new Map();
    for (const u of all) for (const n of u.names) { if (byName.has(n)) u.twice = n; else byName.set(n, u); }
    // what each reads: names of the file (a field of a block also reads its siblings), and a block's head reads its fields
    for (const u of all) {
      const sib = u.parent && (u.parent.sib = u.parent.sib || new Map(u.parent.fields.map(f => [f.field, f.name]))), own = u.parent ? u.parent.names : u.names;
      u.deps = [...new Set(u.words.flatMap(w => [sib && sib.get(w), byName.has(w) && !own.includes(w) && w]).filter(Boolean).concat(u.fields ? u.fields.map(f => f.name) : []))].filter(d => d !== u.name);
      u.srcHash = hash(this.envKey + "\n" + u.key + "\n" + u.deps.join(" "));
      for (const d of u.deps) (readers.get(d) || readers.set(d, []).get(d)).push(u);
    }
    const order = new Map(), visit = u => { if (order.has(u)) return; order.set(u, -1); for (const d of u.deps) visit(byName.get(d)); order.set(u, order.size); };
    all.forEach(visit);
    const p = { text, units, all, byName, readers, order }; this.plans.set(path, p); return p;
  }
  buildIn(path, step) {
    const t0 = now(), text = this.text(path); this.fresh(); this.bytes = 0;
    if (text === null) throw new Error("there is no file " + path);
    const same = this.plans.has(path) && this.plans.get(path).text === text, { units, all, byName, readers, order } = this.plan(path, text);
    const old = new Map(this.all("select name, step, kind, value, unit, line, src_hash, error, notes, reads, asked from fields where file = ?", path).map(r => [r.name, r]));
    // what must run: every value whose source changed, and every one whose query would now answer differently
    const dirty = new Set(all.filter(u => u.names.some(n => byName.get(n) === u && (!old.has(n) || old.get(n).src_hash !== u.srcHash))));
    const answers = new Map(), answer = (sql, p) => { const k = sql + JSON.stringify(p); if (!answers.has(k)) answers.set(k, vhash(JSON.stringify(this.all(sql, ...p)))); return answers.get(k); };
    for (const [name, o] of old) if (o.asked && byName.has(name))
      for (const q of JSON.parse(o.asked)) if (Object.entries(q.t).some(([t, v]) => this.version(t) !== v) && answer(q.sql, q.p) !== q.h) dirty.add(byName.get(name));
    const seeds = [...dirty].flatMap(u => u.names);
    for (const [name, r] of old) if (!byName.has(name)) {
      this.run("delete from fields where file = ? and name = ?", path, name); this.run("insert into field_versions(file, name, step, kind) values (?, ?, ?, 'removed')", path, name, step); }
    // what might run: everything that reads, at any distance, what must
    const pending = new Set(), reach = u => { if (pending.has(u)) return; pending.add(u); for (const n of u.names) for (const r of readers.get(n) || []) reach(r); };
    dirty.forEach(reach);
    const t1 = now(), fresh = new Map(), ran = [], ms = { compile: 0, run: 0, encode: 0, write: 0 };
    let lentCount = 0, inProgramCount = 0, waves = 0; const stored = new Set();
    const broken = (u, seen = new Set()) => {
      if (u.error || u.twice) return u; if (seen.has(u)) return null; seen.add(u);
      for (const d of u.deps) { const b = broken(byName.get(d), seen); if (b) return b; } return null; };
    const back = lend({ ...this.env, ...this.words });
    try {
      while (pending.size) {
        // a value nothing changed under is as it was; the rest, once all they read has settled, run together as one program
        for (let again = true; again;) { again = false; for (const u of pending) if (!dirty.has(u) && !u.deps.some(d => pending.has(byName.get(d)))) { pending.delete(u); again = true; } }
        let wave = [...pending].filter(u => dirty.has(u));
        for (let n = -1; n !== wave.length;) { n = wave.length; const inWave = new Set(wave); wave = wave.filter(u => u.deps.every(d => !pending.has(byName.get(d)) || inWave.has(byName.get(d)))); }
        if (!pending.size) break;
        if (!wave.length) wave = [...pending];   // values that read each other: run them together
        waves++; wave.sort((a, b) => order.get(a) - order.get(b));
        const lent = {}, inProgram = new Set(), rowOf = n => fresh.get(n) || old.get(n);
        const include = u => {
          if (inProgram.has(u)) return; inProgram.add(u);
          for (const d of u.deps) { const du = byName.get(d), row = rowOf(d); if (!pending.has(du) && row && row.src_hash === du.srcHash && LEND.has(row.kind)) lent[d] = this.decode(row); else include(du); }
        };
        const bad = new Map(wave.map(u => [u, broken(u)]));
        for (const u of wave) if (!bad.get(u)) include(u);
        // the program, in the file's order; each of its lines knows the file's line it came from (map)
        const out = [], map = [], add = (t, line) => t.split("\n").forEach((l, i) => { out.push(l); map.push(line + i); });
        for (const u of units) {
          if (u.fields) {
            if (!inProgram.has(u) && !u.fields.some(f => inProgram.has(f))) continue;
            add("fields·" + u.names[0] + " :", u.line);
            for (const f of u.fields) if (inProgram.has(f)) add(f.text, f.line); else if (f.name in lent) add(" ".repeat(f.indent) + f.field + " : " + f.name, f.line);
            if (inProgram.has(u)) add(u.names[0] + " : " + u.head + " fields·" + u.names[0], u.line);
          } else if (inProgram.has(u)) { add(u.text, u.line); for (const n of u.unpacked) add("read·" + n + " : " + n, u.line); }
        }
        const fileLine = l => map[l - 1] || l, fix = m => String(m).replace(/\(line (\d+)\)/g, (_, l) => "(line " + fileLine(+l) + ")");
        const undo = lend(lent); let program = null, loadError = null; const c0 = now();
        try { program = out.length ? S.load(out.join("\n")) : null; } catch (e) { loadError = e; }
        const r0 = now(); ms.compile += r0 - c0; lentCount += Object.keys(lent).length; inProgramCount += inProgram.size;
        try {
          for (const u of wave) for (const name of u.names) {
            if (byName.get(name) !== u) continue;
            let row, notes = [], v; heard = notes; this.asked = [];
            try {
              const b = bad.get(u);
              if (b) throw Object.assign(new Error(b === u ? (u.twice ? `${u.twice} is named twice: line ${byName.get(u.twice).line} and line ${u.line}` : u.error.message) : `it reads ${b.names[0] || "a line"} (line ${b.line}), which has an error`), { line: b === u && u.error ? u.error.line : u.line, own: true });
              if (loadError) throw loadError;
              v = u.parent ? program.field("fields·" + u.parent.names[0]).field(u.field) : program.field(u.unpacked.includes(name) ? "read·" + name : name);
              const e0 = now(); row = this.encode(v, effectful(u, this.words)); ms.encode += now() - e0;
              row.unit = row.kind === "json" ? unitOf(v) : null; row.error = null;
            } catch (e) { row = { kind: "error", value: null, unit: null, error: JSON.stringify({ message: e.own ? e.message : fix(S.errorText(e)), line: e.own ? e.line : e.line ? fileLine(e.line) : u.line }) }; }
            finally { heard = null; }
            const w0 = now(), was = old.get(name), asked = this.asked; this.asked = null;
            Object.assign(row, { file: path, name, step, line: u.line, src: u.src || u.text, src_hash: u.srcHash, notes: notes.length ? JSON.stringify(notes.map(fix)) : null,
              reads: JSON.stringify(u.deps), asked: asked.length ? JSON.stringify(asked) : null });
            fresh.set(name, row); ran.push(name);
            // a value that came out as it was is not a new version, and what reads it needn't run for it (code can't be
            // compared: what it closes over may have changed, so what reads it runs)
            if (!was || ["kind", "value", "error", "unit", "notes", "src_hash", "line", "reads", "asked"].some(k => was[k] !== row[k])) { this.putField(row); stored.add(name); }
            if (!was || row.kind === "code" || row.kind === "partial" || was.kind !== row.kind || was.value !== row.value || was.error !== row.error) for (const r of readers.get(name) || []) dirty.add(r);
            ms.write += now() - w0;
          }
        } finally { undo(); }
        ms.run += now() - r0;
        for (const u of wave) pending.delete(u);
      }
      // values not stored again whose line or text (a comment) moved: a new version there, the value as it was
      const srcs = same ? null : new Map(this.all("select name, src from fields where file = ?", path).map(r => [r.name, r.src]));
      for (const u of all) for (const n of u.names) { const o = old.get(n); if (!stored.has(n) && o && (o.line !== u.line || srcs && srcs.get(n) !== (u.src || u.text))) this.putField({ ...o, ...fresh.get(n), step, line: u.line, src: u.src || u.text }); }
      const t2 = now(), run = ms.run - ms.encode - ms.write;
      return { units: all.length, values: byName.size, reran: ran, seeds, waves, inProgram: inProgramCount, lent: lentCount, stored: stored.size, bytes: this.bytes,
        ms: { plan: t1 - t0, compile: ms.compile, run, encode: ms.encode, write: ms.write, total: t2 - t0 } };
    } finally { back(); }
  }

  // ---- reading (at: as of a step, what the file's cell held then, from the versions)
  at(path, name, step) { return this.get("select * from field_versions where file = ? and name = ? and step <= ? order by step desc limit 1", path, name, step); }
  row(path, name) { return this.get("select * from fields where file = ? and name = ?", path, name); }
  value(path, name) { const r = this.row(path, name); return r ? this.decode(r) : undefined; }
  // why a value is what it is: it, everything it read (recursively), each with its line, its source and the step that last set it
  why(path, name) {
    return this.all(`with recursive why(name, depth) as (select ?2, 0 union select r.value, why.depth + 1 from why join fields d on d.file = ?1 and d.name = why.name, json_each(d.reads) r),
      w as (select name, min(depth) as depth from why group by name)
      select w.name, w.depth, f.line, f.src, f.kind, coalesce(case when length(v.j) > 200 then substr(v.j, 1, 200) || '…' else v.j end, f.value) as value, f.error, f.step, s.cause, s.who, s.at
      from w left join fields f on f.file = ?1 and f.name = w.name left join vals v on f.kind in ('json', 'partial') and v.h = f.value
      left join steps s on s.id = f.step order by w.depth, f.line`, path, name);
  }

  // ---- retention: every version younger than days is kept; an older one only while it is the current one, or it was
  // the one in force at a step marked kept (keep) or at a snapshot (the last step of each month). Values nothing kept
  // reaches any more go too. A step of its own; vacuum after it to give the space back.
  keep(step, why) { this.run("insert or replace into kept values (?, ?)", step, why || null); }
  prune(days = 30, at = Date.now()) {
    return this.step("prune", () => {
      const cut = this.get("select coalesce(max(id), 0) as n from steps where at < ?", new Date(at - days * 864e5).toISOString()).n, before = this.get("select count(*) as n from vals").n;
      this.db.exec("create temp table if not exists marks(step integer primary key); delete from temp.marks; insert or ignore into temp.marks select step from kept union select max(id) from steps group by substr(at, 1, 7)");
      const gone = {};
      for (const [t, key] of [["field_versions", ["file", "name"]], ["file_versions", ["path"]], ["run_versions", ["id"]]]) {
        const same = key.map(k => `w.${k} = v.${k}`).join(" and ");
        gone[t] = Number(this.run(`delete from ${t} as v where step <= ? and exists (select 1 from ${t} w where ${same} and w.step > v.step)
          and not exists (select 1 from temp.marks m where m.step >= v.step and not exists (select 1 from ${t} w where ${same} and w.step > v.step and w.step <= m.step))`, cut).changes);
      }
      this.run(`with recursive live(h) as (select value from field_versions where kind in ('json', 'partial') union select c.value from file_versions, json_each(file_versions.chunks) c
        union select t.value from live join vals v on v.h = live.h, json_tree(v.j) t where t.key = '$h') delete from vals where h not in (select h from live)`);
      gone.vals = before - this.get("select count(*) as n from vals").n;
      return gone;
    });
  }

  // ---- procedures: a file whose steps : [...] are records, each with do : [| ...] (what it does, its effects carried
  // out as it commits) or until : [| ...] (a test it waits on). Each step is a step here: done, and the run moved on,
  // in one transaction, so a run stopped anywhere carries on from the step it was on.
  putRun(id, step, file, at, status) { for (const t of ["run_versions", "runs"]) this.run(`insert or replace into ${t} values (?, ?, ?, ?, ?)`, id, step, file, at, status); }
  start(path) { return this.step("start " + path, step => { const id = (this.get("select max(id) as n from runs").n || 0) + 1; this.putRun(id, step, path, 1, "running"); return id; }); }
  advance(runId) {
    return this.step("run " + runId, step => {
      const run = this.get("select * from runs where id = ?", runId);
      if (!run || run.status === "done") return "done";
      const back = lend({ ...this.env, ...this.words });
      try {
        const steps = S.load(this.text(run.file)).field("steps"), count = steps.count();
        if (run.at > count) { this.putRun(runId, step, run.file, run.at, "done"); return "done"; }
        const s = steps.part(run.at), until = s.field("until"), work = s.field("do");
        if (until !== S.UNSET && until.run(S.BANG) !== true) return "waiting";
        if (work !== S.UNSET) work.run(S.BANG);
        this.putRun(runId, step, run.file, run.at + 1, run.at + 1 > count ? "done" : "running");
        this.log("runs", String(runId), String(run.at), String(run.at + 1), s.field("name") === S.UNSET ? "step" : String(s.field("name")));
        return run.at + 1 > count ? "done" : "next";
      } finally { back(); }
    });
  }
}
const sqlOf = a => typeof a === "string" ? [a] : [String(a.part(1)), ...(S.isCell(a.part(2)) ? S.partsOf(a.part(2)) : [])];
const tablesOf = sql => [...new Set([...sql.matchAll(/\b(?:from|join)\s+"?([A-Za-z_][\w@]*)/gi)].map(m => m[1]))];
const now = () => typeof performance !== "undefined" ? performance.now() : Date.now();

// ---- opening: Node's own SQLite (synchronous), or the official wasm build in a browser (in memory for now)
function open(path, options) {
  const { DatabaseSync } = require("node:sqlite");
  const db = new DatabaseSync(path || ":memory:");
  db.exec("pragma journal_mode = wal; pragma synchronous = normal");
  return new Store(db, options);
}
// the wasm build's oo1 database, with the three calls a store makes
function wasm(oo1db) {
  const bindOf = p => p.map(x => x === undefined ? null : x);
  return { exec: sql => oo1db.exec(sql), prepare: sql => ({
    all: (...p) => oo1db.exec({ sql, bind: bindOf(p), rowMode: "object", returnValue: "resultRows" }),
    get: (...p) => oo1db.exec({ sql, bind: bindOf(p), rowMode: "object", returnValue: "resultRows" })[0],
    run: (...p) => { oo1db.exec({ sql, bind: bindOf(p) }); return { lastInsertRowid: oo1db.selectValue("select last_insert_rowid()"), changes: oo1db.changes() }; } }) };
}

const api = { open, Store, wasm, splitUnits, hash, S };
if (typeof module !== "undefined") module.exports = api; else root.SproutSQL = api;
})(typeof window !== "undefined" ? window : globalThis);
