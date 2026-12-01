// SproutSQL: Sprout with SQLite as the one source of truth between steps (README.md says why, RESULTS.md what it costs).
// A step (an edit, a build, a procedure step, a query) is one transaction: everything it changes is committed at its
// end, or nothing is. Between steps nothing lives outside the database: a program's text is rows in files, every
// field of a file's cell a row in fields (with what it read, in deps), every change a row in log. Like Sprout 3's
// cells, the store never changes anything in place: a step adds new versions, and files, fields, deps and runs are
// views of the latest version of each (decision 13's parked idea: an older version is still there to read).
//   const db = open("model.db", { env, who })   env: names every program sees (a vocabulary), not stored
//   db.write("model.sp", text); db.build("model.sp"); db.value("model.sp", "rise"); db.why("model.sp", "rise")
(function (root) {
"use strict";
const S = root.Sprout3 || require("./sprout3.js");
const W = S.words;

// ---- the log sink: what Sprout says while a build reads a value is kept with that value, and said as before
let sink = m => console.log("sprout: " + m), heard = null;
const coreSetLog = S.setLog; coreSetLog(m => { if (heard) heard.push(m); sink(m); }); S.setLog = f => { sink = f; };

const SCHEMA = `
create table if not exists steps(id integer primary key, cause text, who text, at text);
create table if not exists log(id integer primary key, step integer, tbl text, key text, before, after, cause text, who text);
create index if not exists log_tbl on log(tbl);
create table if not exists file_versions(path text, step integer, text text not null, revision integer not null, primary key(path, step)) without rowid;
create view if not exists files as select * from file_versions v where step = (select max(step) from file_versions w where w.path = v.path);
create table if not exists field_versions(file text, name text, step integer, kind text, value, unit text, line integer, col integer, src text,
  src_hash text, fp text, error text, notes text, primary key(file, name, step)) without rowid;
create view if not exists fields as select * from field_versions v where step = (select max(step) from field_versions w where w.file = v.file and w.name = v.name) and kind != 'removed';
create table if not exists dep_versions(file text, reader text, step integer, reads text, primary key(file, reader, step, reads)) without rowid;
create index if not exists dep_versions_reads on dep_versions(file, reads);
create view if not exists deps as select file, reader, reads from dep_versions d where reads != '' and step = (select max(step) from dep_versions w where w.file = d.file and w.reader = d.reader);
create table if not exists run_versions(id integer, step integer, file text, at integer, status text, primary key(id, step)) without rowid;
create view if not exists runs as select * from run_versions v where step = (select max(step) from run_versions w where w.id = v.id);`;

// ---- a 53-bit hash of text (cyrb53), as base-36 text: fingerprints need to be the same in Node and a browser, and quick
function hash(text) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

// ---- a program's top-level units: a line at the left margin starts one; indented lines carry it on, and so does a
// bracket closed at the margin. (A bracket left open ends with its unit, so it can't swallow the rest of the file.) Each unit is parsed on its own, so one that doesn't parse leaves the rest standing.
const codeOf = line => line.replace(/"(?:[^"\\]|\\.)*"/g, '""').replace(/--.*$/, "");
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
    while (u.lines.length > 1 && !codeOf(u.lines[u.lines.length - 1]).trim()) u.lines.pop();   // comments before the next one
    u.text = u.lines.join("\n");
    const r = readUnit(u.text);
    Object.assign(u, r, { error: r.error && { message: r.error.message, line: r.error.line - 1 + u.line } });
  }
  return units;
}
// what a unit's text says, wherever it stands in the file: kept by its text (like the compiler's own cache, a cache of
// what code means, never of a value), so a build reads again only the units whose text changed
const READ = new Map();
function readUnit(text) {
  let r = READ.get(text); if (r) return r;
  r = { names: [], unpacked: [], strings: [] };   // unpacked: names a pattern gives ([a, b] : ...), read through one each
  try {
    const tokens = S.tokenize(text);
    r.key = JSON.stringify(tokens, (k, v) => k === "line" ? undefined : v);
    r.words = wordsOf(tokens);
    for (const t of tokens) if (t.kind === "str") r.strings.push(t.value); else if (t.kind === "tmpl") r.strings.push(t.parts.filter(p => typeof p === "string").join(" "));
    for (const item of S.parse(text)) if (item.type === "bind") { const ns = (item.pattern ? leaves(item.pattern) : [item.name]).filter(n => n[0] !== "["); r.names.push(...ns); if (item.pattern) r.unpacked.push(...ns); }
  } catch (e) {
    r.error = { message: S.errorText(e), line: e.line || 1 };
    r.key = text; r.words = text.split(/[\s[\](),|:"]+/).filter(Boolean);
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

// ---- values in and out of SQLite: numbers REAL, text TEXT, true and false tagged, records and lists as JSON. A value
// from the environment (a vocabulary's word, met inside a record) is kept by its name. Code is kept as its source.
const CODE = new Error("code");
const isKind = v => v && typeof v === "object" && typeof v.kind === "string" && typeof v.sproutText === "function" && !S.isCell(v);
function toJSON(v, refs, depth = 0) {
  if (typeof v === "number") return Number.isFinite(v) ? v : { $n: String(v) };
  if (typeof v === "string" || typeof v === "boolean") return v;
  const ref = refs.get(v); if (ref !== undefined) return { $ref: ref };
  if (isKind(v)) return { $k: v.kind, t: v.kind === "money" ? v.sproutText().replace(/,/g, "") : v.sproutText() };
  // a cell that takes no input is data: its parts and fields are values (cells don't change, decision 24), worked out
  // once (51). One with an input, a word written in JavaScript, an endless list or quoted code is code.
  const data = v instanceof S.ValueCell ? typeof v.sproutText !== "function" : v instanceof S.Cell && !v.takesInput();
  // code inside a record (a handler, a rule) is kept as its text, and the record marked partial: it can be queried, but a
  // value that reads it builds it again from its source
  if (!data) { if (depth && refs.partial) { refs.partial.hit = true; return { $code: S.format(v) }; } throw CODE; }
  const parts = S.partsOf(v).map(x => toJSON(x, refs, depth + 1)), fields = [...S.fieldsOf(v)];
  if (!fields.length) return parts;
  // (a key that looks like a whole number would be put first by JSON's objects, so such a cell keeps its order as pairs)
  if (!parts.length && fields.every(([k]) => typeof k === "string" && k[0] !== "$" && !/^\d+$/.test(k))) { const o = {}; for (const [k, x] of fields) o[k] = toJSON(x, refs, depth + 1); return o; }
  return { $cell: [parts, fields.map(([k, x]) => [toJSON(k, refs, depth + 1), toJSON(x, refs, depth + 1)])] };
}
function fromJSON(j, env) {
  if (j === null) return false;
  if (typeof j !== "object") return j;
  if (Array.isArray(j)) return S.valueCellOf(j.map(x => fromJSON(x, env)));
  if ("$n" in j) return Number(j.$n);
  if ("$k" in j) return W.literal(j.$k, j.t);
  if ("$ref" in j) return j.$ref.split(".").reduce((v, k) => v === env ? env[k] : S.fieldsOf(v).get(k), env);
  if ("$cell" in j) return S.valueCellOf(j.$cell[0].map(x => fromJSON(x, env)), new Map(j.$cell[1].map(([k, x]) => [fromJSON(k, env), fromJSON(x, env)])));
  return S.valueCellOf([], new Map(Object.keys(j).map(k => [k, fromJSON(j[k], env)])));
}
// a value as a row's kind and value
// (reading a cell's parts to store them does nothing a step would see: effects are muted while it does)
function encode(v, refs, code) {
  if (typeof v === "number" && Number.isFinite(v)) return { kind: "number", value: v };
  if (typeof v === "string") return { kind: "text", value: v };
  if (typeof v === "boolean") return { kind: "bool", value: v ? 1 : 0 };
  S.internals.muteEffects(true);
  refs.partial = { hit: false };
  try { if (code) throw CODE; const value = JSON.stringify(toJSON(v, refs)); return { kind: refs.partial.hit ? "partial" : "json", value }; }
  catch (e) { if (e !== CODE) throw e; return { kind: "code", value: S.format(v) }; }
  finally { S.internals.muteEffects(false); refs.partial = null; }
}
// does a unit name a word that has effects (print, insert...)? Then a cell it makes is code to run, not a list to keep
function effectful(u, words) {
  return u.words.some(w => { const d = Object.getOwnPropertyDescriptor(S.globals, w), v = words[w] || (d && d.value); return v instanceof S.Native && v.effect; });
}
function decode(row, env) {
  switch (row.kind) {
    case "number": case "text": return row.value;
    case "bool": return !!row.value;
    case "json": return fromJSON(JSON.parse(row.value), env);
  }
  return undefined;   // code and errors are not values: they are built again from their source
}
const unitOf = v => isKind(v) ? (v.kind === "money" ? "$" : null) : S.isCell(v) && typeof S.fieldsOf(v).get("unit") === "string" ? S.fieldsOf(v).get("unit") : null;
// a Sprout value as an SQL parameter
const param = v => typeof v === "boolean" ? (v ? 1 : 0) : typeof v === "number" || typeof v === "string" ? v : v === undefined || v === null ? null : ArrayBuffer.isView(v) ? v : isKind(v) ? v.sproutText() : JSON.stringify(toJSON(v, new Map()));

// ---- names lent to every program for one step, and taken back after (a program's own names never leak into the next)
function lend(names) {
  const G = S.globals, saved = [];
  for (const k of Object.keys(names)) { saved.push([k, Object.getOwnPropertyDescriptor(G, k)]); Object.defineProperty(G, k, { value: names[k], writable: true, configurable: true, enumerable: true }); }
  return () => { for (const [k, d] of saved.reverse()) d ? Object.defineProperty(G, k, d) : delete G[k]; };
}

class Store {
  // db: anything with exec(sql) and prepare(sql) giving all/get/run (node:sqlite's DatabaseSync, or wasm() below)
  constructor(db, options = {}) {
    this.db = db; this.who = options.who || "me"; this.statements = new Map(); this.depth = 0; this.stepId = 0;
    this.env = options.env || {}; this.envKey = hash(options.envKey || Object.keys(this.env).sort().join(" "));
    this.refs = new Map();   // values of the environment, met inside a record, kept by name
    for (const [k, v] of Object.entries(this.env)) {
      if (!this.refs.has(v) && typeof v === "object" && v !== null && !isKind(v)) this.refs.set(v, k);
      if (S.isCell(v) && !v.takesInput?.()) for (const [f, x] of S.fieldsOf(v)) if (typeof x === "object" && x !== null && !this.refs.has(x) && !isKind(x)) this.refs.set(x, k + "." + f);
    }
    db.exec(SCHEMA);
    const store = this, fx = work => S.effect(work);
    this.words = {
      // query "select ..." or query ["select ... where a = ?", [1]]: the rows as records, read when it is worked out
      query: new S.Native("query", a => S.valueCellOf(store.all(...sqlOf(a)).map(r => S.valueCellOf([], new Map(Object.entries(r).map(([k, x]) => [k, x === null ? false : x]))))), false),
      // insert [table, record] and update [table, where, changes]: effects, carried out when the step commits, and logged
      insert: new S.Native("insert", a => { const [t, rec] = S.partsOf(a); return fx(() => store.insert(String(t), Object.fromEntries(S.fieldsOf(rec)))); }, true),
      update: new S.Native("update", a => { const [t, where, set] = S.partsOf(a); return fx(() => store.update(String(t), Object.fromEntries(S.fieldsOf(where)), Object.fromEntries(S.fieldsOf(set)))); }, true),
    };
  }
  prep(sql) { let s = this.statements.get(sql); if (!s) this.statements.set(sql, s = this.db.prepare(sql)); return s; }
  all(sql, ...p) { return this.prep(sql).all(...p.map(param)); }
  get(sql, ...p) { return this.prep(sql).get(...p.map(param)); }
  run(sql, ...p) { return this.prep(sql).run(...p.map(param)); }
  // a numeric column as one Float64Array, for the work that stays out of SQLite (typed arrays, wasm SIMD, the GPU)
  column(sql, ...p) {
    const s = this.prep(sql), rows = s.setReturnArrays ? (s.setReturnArrays(true), s.all(...p.map(param))) : s.all(...p.map(param)).map(r => Object.values(r));
    if (s.setReturnArrays) s.setReturnArrays(false);
    const a = new Float64Array(rows.length); for (let i = 0; i < rows.length; i++) a[i] = rows[i][0]; return a;
  }

  // one step: one transaction. Effects queued while it runs are carried out just before it commits; an error anywhere
  // rolls the whole of it back. A step inside a step is part of the outer one.
  step(cause, work) {
    if (this.depth) return work(this.stepId);
    this.db.exec("begin immediate"); this.depth++; S.queueEffects();
    try {
      this.stepId = Number(this.run("insert into steps(cause, who, at) values (?, ?, ?)", cause, this.who, new Date().toISOString()).lastInsertRowid);
      const result = work(this.stepId);
      S.runEffects(); this.db.exec("commit"); return result;
    } catch (e) { S.dropEffects(); this.db.exec("rollback"); throw e; }
    finally { this.depth--; }
  }
  log(tbl, key, before, after, cause) { this.run("insert into log(step, tbl, key, before, after, cause, who) values (?, ?, ?, ?, ?, ?, ?)", this.stepId, tbl, key, before, after, cause || null, this.who); }
  insert(tbl, rec) {
    const keys = Object.keys(rec), r = this.run(`insert into "${tbl}"(${keys.map(k => `"${k}"`).join(",")}) values (${keys.map(() => "?").join(",")})`, ...keys.map(k => rec[k]));
    this.log(tbl, String(r.lastInsertRowid), null, JSON.stringify(Object.fromEntries(keys.map(k => [k, param(rec[k])]))), "insert");
  }
  update(tbl, where, set) {
    // the rows it changes, before and after, are logged under the where they were found by (a table may have no rowid)
    const where2 = { ...where, ...Object.fromEntries(Object.keys(set).filter(k => k in where).map(k => [k, set[k]])) };
    const sel = w => `select * from "${tbl}" where ${Object.keys(w).map(k => `"${k}" = ?`).join(" and ") || "1"}`;
    const before = this.all(sel(where), ...Object.values(where));
    this.run(`update "${tbl}" set ${Object.keys(set).map(k => `"${k}" = ?`).join(", ")} where ${Object.keys(where).map(k => `"${k}" = ?`).join(" and ") || "1"}`, ...Object.values(set), ...Object.values(where));
    if (before.length) this.log(tbl, JSON.stringify(Object.fromEntries(Object.entries(where).map(([k, v]) => [k, param(v)]))), JSON.stringify(before), JSON.stringify(this.all(sel(where2), ...Object.values(where2))), "update");
  }

  // ---- files: a program's text is the truth of it
  write(path, text, cause) {
    return this.step(cause || "write " + path, () => {
      const old = this.get("select text, revision from files where path = ?", path);
      if (old && old.text === text) return old.revision;
      const revision = old ? old.revision + 1 : 1;
      this.run("insert into file_versions values (?, ?, ?, ?)", path, this.stepId, text, revision);
      this.log("files", path, old ? old.text : null, text, cause || "write");
      return revision;
    });
  }
  text(path) { const r = this.get("select text from files where path = ?", path); return r ? r.text : null; }

  // ---- building: only what changed, and what reads it, is worked out again
  build(path, cause) { return this.step(cause || "build " + path, step => this.buildIn(path, step)); }
  buildIn(path, step) {
    const t0 = now(), text = this.text(path);
    if (text === null) throw new Error("there is no file " + path);
    const units = splitUnits(text), byName = new Map();
    for (const u of units) for (const n of u.names) { if (byName.has(n)) u.twice = n; else byName.set(n, u); }
    // a table's version is its last change in the log (insert and update log every row they write)
    const versions = new Map(this.all("select tbl, max(id) as version from log group by tbl").map(r => [r.tbl, r.version]));
    for (const u of units) {
      u.deps = u.words.filter(w => byName.has(w) && !u.names.includes(w)).sort();
      // a value that queries reads the tables its SQL names: their versions are part of its source
      u.tables = u.words.includes("query") ? [...new Set(u.strings.flatMap(s => [...s.matchAll(/\b(?:from|join)\s+"?([A-Za-z_]\w*)/gi)].map(m => m[1])))].sort() : [];
      u.srcHash = hash(this.envKey + "\n" + u.key + "\n" + u.deps.join(" ") + "\n" + u.tables.map(t => t + "@" + (versions.get(t) || 0)).join(" "));
    }
    const fps = new Map(), fpOf = u => { if (fps.has(u)) return fps.get(u) || ""; fps.set(u, null); const f = hash(u.srcHash + u.deps.map(d => fpOf(byName.get(d))).join(" ")); fps.set(u, f); return f; };
    const old = new Map(this.all("select name, kind, value, error, src_hash, fp, line from fields where file = ?", path).map(r => [r.name, r]));
    // what must run again: every value whose own source changed, and (recursively) everything that reads one
    const seeds = [...byName].filter(([n, u]) => !old.has(n) || old.get(n).src_hash !== u.srcHash).map(([n]) => n);
    // what it reads, as rows (the recursive query below and why() walk them): a new version for each value whose source
    // changed (its source names what it reads); a name gone from the file gets a version that reads nothing, and is removed
    for (const n of seeds) { const u = byName.get(n), reads = u.deps.concat(u.tables.map(t => "table:" + t)); for (const d of reads.length ? reads : [""]) this.run("insert or ignore into dep_versions values (?, ?, ?, ?)", path, n, step, d); }
    for (const [name, r] of old) if (!byName.has(name)) {
      this.run("insert into dep_versions values (?, ?, ?, '')", path, name, step);
      this.run("insert into field_versions(file, name, step, kind) values (?, ?, ?, 'removed')", path, name, step); this.log("fields", path + ":" + name, rowText(r), null, "removed"); }
    // (the latest version of each value's reads, taken once into a table of the step's own: walked through the view of
    // versions, each step of the recursion worked out every latest version again)
    this.db.exec("create temp table if not exists now_deps(reader text, reads text); delete from now_deps; create index if not exists temp.now_deps_reads on now_deps(reads)");
    this.run("insert into now_deps select reader, reads from deps where file = ?", path);
    const dirty = new Set(this.all(`with recursive d(name) as (select value from json_each(?) union select now_deps.reader from now_deps join d on now_deps.reads = d.name)
      select name from d`, JSON.stringify(seeds)).map(r => r.name).filter(n => byName.has(n)));
    // (the fingerprints say the same: a value whose fingerprint moved is exactly one the query found)
    const moved = [...byName].filter(([n, u]) => !old.has(n) || old.get(n).fp !== fpOf(u)).map(([n]) => n);
    const t1 = now();

    // the program to run: the values to work out, and the code they read (blocks are source, never stored); every other
    // value they read is lent from its row. Lines keep their numbers, so errors name the file's own lines.
    const lent = {}, inProgram = new Set(), broken = new Map();
    const brokenBy = (u, seen = new Set()) => {
      if (u.error) return u; if (u.twice) return u; if (seen.has(u)) return null; seen.add(u);
      for (const d of u.deps) { const b = brokenBy(byName.get(d), seen); if (b) return b; } return null; };
    const include = u => {
      if (inProgram.has(u)) return; inProgram.add(u);
      for (const d of u.deps) {
        const du = byName.get(d), row = old.get(d);
        if (!dirty.has(d) && row && row.src_hash === du.srcHash && (row.kind === "number" || row.kind === "text" || row.kind === "bool" || row.kind === "json")) lent[d] = decode(row, this.env);
        else include(du);
      }
    };
    const todo = units.filter(u => u.names.some(n => dirty.has(n)));
    for (const u of todo) { const b = brokenBy(u); if (b) broken.set(u, b); else include(u); }
    const lines = text.split("\n").map(() => "");
    for (const u of inProgram) u.lines.forEach((l, i) => { lines[u.line - 1 + i] = l; });
    for (const u of todo) if (inProgram.has(u)) for (const n of u.unpacked) lines.push("read·" + n + " : " + n);
    const t2 = now();
    const back = lend({ ...this.env, ...this.words, ...lent });
    let program = null, loadError = null, stored = 0, encodeMs = 0, writeMs = 0, bytes = 0;
    try {
      try { program = S.load(lines.join("\n")); } catch (e) { loadError = e; }
      const t3 = now();
      for (const u of todo) for (const name of u.names) {
        if (byName.get(name) !== u) continue;
        let row, notes = []; heard = notes;
        try {
          const b = broken.get(u);
          if (b) throw Object.assign(new Error(b === u ? (u.twice ? `${u.twice} is named twice: line ${byName.get(u.twice).line} and line ${u.line}` : u.error.message) : `it reads ${b.names[0] || "a line"} (line ${b.line}), which has an error`), { line: b === u && u.error ? u.error.line : u.line });
          if (loadError) throw loadError;
          const v = program.field((u.unpacked || []).includes(name) ? "read·" + name : name), e0 = now();
          row = encode(v, this.refs, effectful(u, this.words)); row.unit = row.kind === "json" ? unitOf(v) : null; row.error = null; encodeMs += now() - e0;
        } catch (e) { row = { kind: "error", value: null, unit: null, error: JSON.stringify({ message: S.errorText(e), line: e.line || u.line, inputs: u.deps }) }; }
        finally { heard = null; }
        const w0 = now(), was = old.get(name), changed = !was || was.kind !== row.kind || was.value !== row.value || was.error !== row.error;
        this.run("insert into field_versions values (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?)", path, name, step, row.kind, row.value, row.unit, u.line, u.text, u.srcHash, fpOf(u), row.error, notes.length ? JSON.stringify(notes) : null);
        if (changed) this.log("fields", path + ":" + name, was ? rowText(was) : null, rowText(row), was ? "rebuilt" : "built");
        writeMs += now() - w0; stored++; bytes += typeof row.value === "string" ? row.value.length : 8;
      }
      // values that didn't run again but moved down or up the file: a new version at the new line, the value as it was
      for (const u of units) for (const n of u.names) if (!dirty.has(n) && old.has(n) && old.get(n).line !== u.line)
        this.run(`insert into field_versions select file, name, ?, kind, value, unit, ?, col, ?, src_hash, fp, error, notes from fields where file = ? and name = ?`, step, u.line, u.text, path, n);
      const t4 = now();
      return { units: units.length, values: byName.size, reran: [...dirty], seeds, moved, inProgram: inProgram.size, lent: Object.keys(lent).length, stored, bytes,
        ms: { plan: t1 - t0, prepare: t2 - t1, compile: t3 - t2, run: t4 - t3 - encodeMs - writeMs, encode: encodeMs, write: writeMs, total: t4 - t0 } };
    } finally { back(); }
  }

  // ---- reading (at: as of a step, what the file's cell held then, from the versions)
  at(path, name, step) { return this.get("select * from field_versions where file = ? and name = ? and step <= ? order by step desc limit 1", path, name, step); }
  row(path, name) { return this.get("select * from fields where file = ? and name = ?", path, name); }
  value(path, name) { const r = this.row(path, name); return r ? decode(r, this.env) : undefined; }
  // why a value is what it is: it, everything it read (recursively), each with its line, its source and the step that last set it
  why(path, name) {
    // (each value's latest version is looked up by its key, not through the views, and a long value is cut to its start)
    return this.all(`with recursive why(name, depth) as (select ?2, 0 union select d.reads, why.depth + 1 from why join dep_versions d on d.file = ?1 and d.reader = why.name and d.reads != ''
        and d.step = (select max(step) from dep_versions w where w.file = ?1 and w.reader = why.name)),
      w as (select name, min(depth) as depth from why group by name)
      select w.name, w.depth, f.line, f.src, f.kind, case when length(f.value) > 200 then substr(f.value, 1, 200) || '…' else f.value end as value, f.error, f.step, s.cause, s.who, s.at
      from w left join field_versions f on f.file = ?1 and f.name = w.name and f.step = (select max(step) from field_versions x where x.file = ?1 and x.name = w.name)
      left join steps s on s.id = f.step order by w.depth, f.line`, path, name);
  }

  // ---- procedures: a file whose steps : [...] are records, each with do : [| ...] (what it does, its effects carried
  // out as it commits) or until : [| ...] (a test it waits on). Each step is a step here: done, and the run moved on,
  // in one transaction, so a run stopped anywhere carries on from the step it was on.
  start(path) { return this.step("start " + path, step => { const id = (this.get("select max(id) as n from run_versions").n || 0) + 1; this.run("insert into run_versions values (?, ?, ?, 1, 'running')", id, step, path); return id; }); }
  advance(runId) {
    return this.step("run " + runId, step => {
      const run = this.get("select * from runs where id = ?", runId);
      if (!run || run.status === "done") return "done";
      const back = lend({ ...this.env, ...this.words });
      try {
        const steps = S.load(this.text(run.file)).field("steps"), count = steps.count();
        if (run.at > count) { this.run("insert into run_versions values (?, ?, ?, ?, 'done')", runId, step, run.file, run.at); return "done"; }
        const s = steps.part(run.at), until = s.field("until"), work = s.field("do");
        if (until !== S.UNSET && until.run(S.BANG) !== true) return "waiting";
        if (work !== S.UNSET) work.run(S.BANG);
        this.run("insert into run_versions values (?, ?, ?, ?, ?)", runId, step, run.file, run.at + 1, run.at + 1 > count ? "done" : "running");
        this.log("runs", String(runId), String(run.at), String(run.at + 1), s.field("name") === S.UNSET ? "step" : String(s.field("name")));
        return run.at + 1 > count ? "done" : "next";
      } finally { back(); }
    });
  }
}
const sqlOf = a => typeof a === "string" ? [a] : [String(a.part(1)), ...(S.isCell(a.part(2)) ? S.partsOf(a.part(2)) : [])];
const rowText = r => JSON.stringify(r.error ? { error: JSON.parse(r.error).message } : { kind: r.kind, value: r.value });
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

const api = { open, Store, wasm, splitUnits, encode, decode, toJSON, fromJSON, hash, S };
if (typeof module !== "undefined") module.exports = api; else root.SproutSQL = api;
})(typeof window !== "undefined" ? window : globalThis);
