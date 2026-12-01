// SproutSQL: Sprout with SQLite as the one source of truth between steps (README.md says why, RESULTS.md what it costs).
// A step (an edit, a build, a procedure step, a query) is one transaction: everything it changes is committed at its
// end, or nothing is. Between steps nothing lives outside the database: a program's text is rows in files, every
// top-level value a row in fields (with what it read, in deps), every change a row in log.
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
create table if not exists files(path text primary key, text text not null, revision integer not null);
create table if not exists steps(id integer primary key, cause text, who text, at text);
create table if not exists fields(file text, name text, kind text, value, unit text, line integer, col integer, src text, src_hash text, fp text,
  error text, notes text, step integer, primary key(file, name)) without rowid;
create table if not exists deps(file text, reader text, reads text, primary key(file, reader, reads)) without rowid;
create index if not exists deps_reads on deps(file, reads);
create table if not exists log(id integer primary key, step integer, tbl text, key text, before, after, cause text, who text);
create table if not exists versions(tbl text primary key, version integer not null);
create table if not exists runs(id integer primary key, file text, at integer, status text);`;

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
    const padded = "\n".repeat(u.line - 1) + u.text;
    try {
      const tokens = S.tokenize(padded);
      u.key = JSON.stringify(tokens, (k, v) => k === "line" ? undefined : v);
      u.words = wordsOf(tokens);
      u.names = [];
      u.unpacked = [];   // names a pattern gives ([a, b] : ...) aren't fields of the program: they are read through one each
      for (const item of S.parse(padded)) if (item.type === "bind") { const ns = (item.pattern ? leaves(item.pattern) : [item.name]).filter(n => n[0] !== "["); u.names.push(...ns); if (item.pattern) u.unpacked.push(...ns); }
    } catch (e) {
      u.error = { message: S.errorText(e), line: e.line || u.line };
      u.key = u.text; u.words = u.text.split(/[\s[\](),|:"]+/).filter(Boolean);
      const m = /^([^\s[\](),|:"]+)\s*:/.exec(u.text); u.names = m ? [m[1]] : [];
    }
    u.strings = [];
    try { for (const t of S.tokenize(u.text)) if (t.kind === "str") u.strings.push(t.value); else if (t.kind === "tmpl") u.strings.push(t.parts.filter(p => typeof p === "string").join(" ")); } catch (e) {}
  }
  return units;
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
function toJSON(v, refs) {
  if (typeof v === "number") return Number.isFinite(v) ? v : { $n: String(v) };
  if (typeof v === "string" || typeof v === "boolean") return v;
  const ref = refs.get(v); if (ref !== undefined) return { $ref: ref };
  if (isKind(v)) return { $k: v.kind, t: v.kind === "money" ? v.sproutText().replace(/,/g, "") : v.sproutText() };
  const data = v instanceof S.ValueCell ? typeof v.sproutText !== "function" : v instanceof S.Cell && !v.takesInput() && v.count() === 0;
  if (!data) throw CODE;
  const parts = S.partsOf(v).map(x => toJSON(x, refs)), fields = [...S.fieldsOf(v)];
  if (!fields.length) return parts;
  // (a key that looks like a whole number would be put first by JSON's objects, so such a cell keeps its order as pairs)
  if (!parts.length && fields.every(([k]) => typeof k === "string" && k[0] !== "$" && !/^\d+$/.test(k))) { const o = {}; for (const [k, x] of fields) o[k] = toJSON(x, refs); return o; }
  return { $cell: [parts, fields.map(([k, x]) => [toJSON(k, refs), toJSON(x, refs)])] };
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
function encode(v, refs) {
  if (typeof v === "number" && Number.isFinite(v)) return { kind: "number", value: v };
  if (typeof v === "string") return { kind: "text", value: v };
  if (typeof v === "boolean") return { kind: "bool", value: v ? 1 : 0 };
  try { return { kind: "json", value: JSON.stringify(toJSON(v, refs)) }; }
  catch (e) { if (e !== CODE) throw e; return { kind: "code", value: S.format(v) }; }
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
const param = v => typeof v === "boolean" ? (v ? 1 : 0) : typeof v === "number" || typeof v === "string" ? v : v === undefined || v === null ? null : isKind(v) ? v.sproutText() : JSON.stringify(toJSON(v, new Map()));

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
  bump(tbl) { this.run("insert into versions values (?, 1) on conflict(tbl) do update set version = version + 1", tbl); }
  insert(tbl, rec) {
    const keys = Object.keys(rec), r = this.run(`insert into "${tbl}"(${keys.map(k => `"${k}"`).join(",")}) values (${keys.map(() => "?").join(",")})`, ...keys.map(k => rec[k]));
    this.log(tbl, String(r.lastInsertRowid), null, JSON.stringify(Object.fromEntries(keys.map(k => [k, param(rec[k])]))), "insert"); this.bump(tbl);
  }
  update(tbl, where, set) {
    const w = Object.keys(where).map(k => `"${k}" = ?`).join(" and ") || "1", wv = Object.values(where);
    for (const before of this.all(`select rowid as _row, * from "${tbl}" where ${w}`, ...wv)) {
      const row = before._row; delete before._row;
      this.run(`update "${tbl}" set ${Object.keys(set).map(k => `"${k}" = ?`).join(", ")} where rowid = ?`, ...Object.values(set), row);
      this.log(tbl, String(row), JSON.stringify(before), JSON.stringify(this.get(`select * from "${tbl}" where rowid = ?`, row)), "update");
    }
    this.bump(tbl);
  }

  // ---- files: a program's text is the truth of it
  write(path, text, cause) {
    return this.step(cause || "write " + path, () => {
      const old = this.get("select text, revision from files where path = ?", path);
      if (old && old.text === text) return old.revision;
      const revision = old ? old.revision + 1 : 1;
      this.run("insert into files values (?, ?, ?) on conflict(path) do update set text = excluded.text, revision = excluded.revision", path, text, revision);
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
    const versions = new Map(this.all("select tbl, version from versions").map(r => [r.tbl, r.version]));
    for (const u of units) {
      u.deps = u.words.filter(w => byName.has(w) && !u.names.includes(w)).sort();
      // a value that queries reads the tables its SQL names: their versions are part of its source
      u.tables = u.words.includes("query") ? [...new Set(u.strings.flatMap(s => [...s.matchAll(/\b(?:from|join)\s+"?([A-Za-z_]\w*)/gi)].map(m => m[1])))].sort() : [];
      u.srcHash = hash(this.envKey + "\n" + u.key + "\n" + u.deps.join(" ") + "\n" + u.tables.map(t => t + "@" + (versions.get(t) || 0)).join(" "));
    }
    const fps = new Map(), fpOf = u => { if (fps.has(u)) return fps.get(u) || ""; fps.set(u, null); const f = hash(u.srcHash + u.deps.map(d => fpOf(byName.get(d))).join(" ")); fps.set(u, f); return f; };
    const old = new Map(this.all("select name, kind, value, error, src_hash, fp, line from fields where file = ?", path).map(r => [r.name, r]));
    // what it reads, as rows (the recursive query below and why() walk them)
    this.run("delete from deps where file = ?", path);
    for (const u of units) for (const n of u.names) for (const d of u.deps.concat(u.tables.map(t => "table:" + t))) this.run("insert or ignore into deps values (?, ?, ?)", path, n, d);
    // names gone from the file: their rows go, logged
    for (const [name, r] of old) if (!byName.has(name)) { this.run("delete from fields where file = ? and name = ?", path, name); this.log("fields", path + ":" + name, rowText(r), null, "removed"); }
    // what must run again: every value whose own source changed, and (recursively) everything that reads one
    const seeds = [...byName].filter(([n, u]) => !old.has(n) || old.get(n).src_hash !== u.srcHash).map(([n]) => n);
    const dirty = new Set(this.all(`with recursive d(name) as (select value from json_each(?) union select deps.reader from deps join d on deps.reads = d.name where deps.file = ?)
      select name from d`, JSON.stringify(seeds), path).map(r => r.name).filter(n => byName.has(n)));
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
          row = encode(v, this.refs); row.unit = row.kind === "json" ? unitOf(v) : null; row.error = null; encodeMs += now() - e0;
        } catch (e) { row = { kind: "error", value: null, unit: null, error: JSON.stringify({ message: S.errorText(e), line: e.line || u.line, inputs: u.deps }) }; }
        finally { heard = null; }
        const w0 = now(), was = old.get(name), changed = !was || was.kind !== row.kind || was.value !== row.value || was.error !== row.error;
        this.run(`insert into fields values (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?) on conflict(file, name) do update set kind = excluded.kind, value = excluded.value, unit = excluded.unit,
          line = excluded.line, src = excluded.src, src_hash = excluded.src_hash, fp = excluded.fp, error = excluded.error, notes = excluded.notes, step = ${changed ? "excluded.step" : "fields.step"}`,
          path, name, row.kind, row.value, row.unit, u.line, u.text, u.srcHash, fpOf(u), row.error, notes.length ? JSON.stringify(notes) : null, step);
        if (changed) this.log("fields", path + ":" + name, was ? rowText(was) : null, rowText(row), was ? "rebuilt" : "built");
        writeMs += now() - w0; stored++; bytes += typeof row.value === "string" ? row.value.length : 8;
      }
      // values that didn't run again but moved down or up the file keep their rows, at their new lines
      for (const u of units) for (const n of u.names) if (!dirty.has(n) && old.has(n) && old.get(n).line !== u.line) this.run("update fields set line = ?, src = ? where file = ? and name = ?", u.line, u.text, path, n);
      const t4 = now();
      return { units: units.length, values: byName.size, reran: [...dirty], seeds, moved, inProgram: inProgram.size, lent: Object.keys(lent).length, stored, bytes,
        ms: { plan: t1 - t0, prepare: t2 - t1, run: t4 - t3 - encodeMs - writeMs, encode: encodeMs, write: writeMs, total: t4 - t0 } };
    } finally { back(); }
  }

  // ---- reading
  row(path, name) { return this.get("select * from fields where file = ? and name = ?", path, name); }
  value(path, name) { const r = this.row(path, name); return r ? decode(r, this.env) : undefined; }
  // why a value is what it is: it, everything it read (recursively), each with its line, its source and the step that last set it
  why(path, name) {
    return this.all(`with recursive why(name, depth) as (select ?, 0 union select deps.reads, why.depth + 1 from deps join why on deps.reader = why.name where deps.file = ?)
      select why.name, min(why.depth) as depth, f.line, f.src, f.kind, f.value, f.error, f.step, s.cause, s.who, s.at from why
      left join fields f on f.file = ? and f.name = why.name left join steps s on s.id = f.step group by why.name order by depth, f.line`, name, path, path);
  }

  // ---- procedures: a file whose steps : [...] are records, each with do : [| ...] (what it does, its effects carried
  // out as it commits) or until : [| ...] (a test it waits on). Each step is a step here: done, and the run moved on,
  // in one transaction, so a run stopped anywhere carries on from the step it was on.
  start(path) { return this.step("start " + path, () => Number(this.run("insert into runs(file, at, status) values (?, 1, 'running')", path).lastInsertRowid)); }
  advance(runId) {
    return this.step("run " + runId, () => {
      const run = this.get("select * from runs where id = ?", runId);
      if (!run || run.status === "done") return "done";
      const back = lend({ ...this.env, ...this.words });
      try {
        const steps = S.load(this.text(run.file)).field("steps"), count = steps.count();
        if (run.at > count) { this.run("update runs set status = 'done' where id = ?", runId); return "done"; }
        const s = steps.part(run.at), until = s.field("until"), work = s.field("do");
        if (until !== S.UNSET && until.run(S.BANG) !== true) return "waiting";
        if (work !== S.UNSET) work.run(S.BANG);
        this.run("update runs set at = at + 1, status = ? where id = ?", run.at + 1 > count ? "done" : "running", runId);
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
