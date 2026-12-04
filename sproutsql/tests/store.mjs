// Tests 2, 4, 5 and 8: persistence across processes, "why is this value what it is", errors as values, a procedure
// stopped and started again, and a what-if on a savepoint; and 10: what the second round changed (values kept once by
// their hash, a block's fields as rows, early cut-off, a query's answer as what it depends on, versioned tables, blobs,
// retention). Each says ok or FAIL, and its numbers.
//   node tests/store.mjs [copies]   (copies: the site offices model side by side this many times; default 1)
import { createRequire } from "module"; import fs from "fs"; import os from "os"; import path from "path"; import { execFileSync, spawn } from "child_process";
const require = createRequire(import.meta.url);
process.removeAllListeners("warning"); process.on("warning", () => {});
const Q = require("../sproutsql.js"), S = Q.S;
const { environment, model, sideBySide, REQUIREMENTS } = await import("../bench/model.mjs");
const here = path.dirname(new URL(import.meta.url).pathname), child = path.join(here, "child.mjs");
const copies = +process.argv[2] || 1, env = environment();
let pass = 0, fail = 0; const numbers = {};
const ok = (name, cond, detail) => { if (cond) pass++; else fail++; console.log((cond ? "ok   " : "FAIL ") + name + (detail === undefined ? "" : "  " + JSON.stringify(detail))); };
const ms = t => +(performance.now() - t).toFixed(2);
const tmp = name => { const f = path.join(os.tmpdir(), `sproutsql-${name}-${process.pid}.db`); for (const x of [f, f + "-wal", f + "-shm"]) fs.rmSync(x, { force: true }); return f; };
const node = (...a) => JSON.parse(execFileSync(process.execPath, [child, ...a], { maxBuffer: 1 << 28 }).toString().trim().split("\n").pop());
const src = sideBySide(model, copies);

// ---------------------------------------------------------------- 2. persistence: build, stop the process, reopen
{
  const file = tmp("persist");
  let t = performance.now(); const a = node("build", file, String(copies)); const aMs = ms(t);
  t = performance.now(); const b = node("dump", file); const bMs = ms(t);
  for (const k of ["files", "fields", "log", "deps", "versions", "values"]) ok(`2 ${k} are the same after the process stopped and another opened the file`, a.held[k] === b.held[k]);
  ok("2 a build in the new process runs nothing again (fingerprints hold across processes)", b.again.reran === 0, b.again);
  numbers.persistence = { buildProcessMs: aMs, buildMs: +a.built.wall.toFixed(1), reopenProcessMs: bMs, readAllMs: +b.dumpMs.toFixed(1), rebuildNothingMs: +b.again.ms.toFixed(1), dbBytes: fs.statSync(file).size + (fs.existsSync(file + "-wal") ? fs.statSync(file + "-wal").size : 0), logRows: JSON.parse(a.held.log).length };
}

// ---------------------------------------------------------------- 4. why is this value what it is
const db = Q.open(tmp("why"), { env });
db.write("compound.sp", src); db.build("compound.sp");
db.write("compound.sp", src.replace("design-rise : 200", "design-rise : 180"), "the stair redesigned for a 180 mm rise");
const editStep = db.get("select max(id) as n from steps").n; db.build("compound.sp", "build after the stair change");
{
  let t = performance.now(); const why = db.why("compound.sp", "rise"); const whyMs = ms(t);
  t = performance.now(); const whyAll = db.why("compound.sp", "compound"); const whyAllMs = ms(t);
  const at = n => why.find(r => r.name === n) || {};
  ok("4 rise is traced to its own line", at("rise").depth === 0 && /^rise : upper-floor \/ steps/.test(at("rise").src));
  ok("4 back through steps to design-rise, its line and the step that set it", at("steps").depth === 1 && at("design-rise").depth === 2 && at("design-rise").value === 180 && at("design-rise").cause === "build after the stair change");
  ok("4 and the edit that changed the line, from the log", db.get("select cause from log where tbl = 'files' and step = ?", editStep).cause === "the stair redesigned for a 180 mm rise");
  ok("4 a value that didn't change keeps the step that first set it", at("blocking").step < at("design-rise").step);
  numbers.why = { riseMs: whyMs, riseRows: why.length, compoundMs: whyAllMs, compoundRows: whyAll.length,
    chain: why.map(r => `${"  ".repeat(r.depth)}${r.name} (line ${r.line}) = ${r.value === null ? r.kind : r.value}, step ${r.step}: ${r.cause}`) };
}

// ---------------------------------------------------------------- 5. errors are values; a step that fails leaves nothing
{
  const cur = src.replace("design-rise : 200", "design-rise : 180"), broken = cur.replace("ramp-slope : ramp-length / ramp-rise", "ramp-slope : ramp-length / (ramp-rise");
  db.write("compound.sp", broken); let t = performance.now(); const r1 = db.build("compound.sp"); const brokeMs = ms(t);
  const errors = db.all("select name, error from fields where file = 'compound.sp' and kind = 'error'"), fine = db.get("select count(*) as n from fields where file = 'compound.sp' and kind != 'error'").n;
  ok("5 a line that doesn't parse is an error row, on its line, and the rest builds", errors.some(e => e.name === "ramp-slope" && /\( needs a \)/.test(e.error)) && fine >= db.get("select count(*) as n from fields where file = 'compound.sp'").n - errors.length);
  ok("5 what reads it is an error that names it; nothing else is", errors.every(e => e.name === "ramp-slope" || /reads ramp-slope/.test(e.error)), errors.map(e => e.name));
  db.write("compound.sp", cur); t = performance.now(); const r2 = db.build("compound.sp"); const fixMs = ms(t);
  ok("5 fixing the line runs only it and what reads it", JSON.stringify(r2.reran.sort()) === JSON.stringify(errors.map(e => e.name).sort()), r2.reran);
  // a miss is not an error in Sprout 3 (decision 28): it gives false, and what it said is kept with the value
  db.write("m.sp", "a : 1\nb : [width : 1] wdth\nc : a + 1"); db.build("m.sp");
  ok("5 a miss gives false, with its note kept on the row", db.row("m.sp", "b").kind === "bool" && /doesn.t know wdth/.test(db.row("m.sp", "b").notes) && db.row("m.sp", "c").value === 2);
  // a step that fails partway: the file written, then an insert that can't land; nothing of it is kept
  const before = db.get("select (select count(*) from log) as log, (select count(*) from file_versions) as files, (select count(*) from steps) as steps");
  let threw = false;
  try { db.step("a step that fails", () => { db.write("m.sp", "a : 2\nw : insert [\"nowhere\", [x : 1]]"); db.build("m.sp"); }); } catch (e) { threw = /no such table/.test(e.message); }
  const after = db.get("select (select count(*) from log) as log, (select count(*) from file_versions) as files, (select count(*) from steps) as steps");
  ok("5 a step that fails partway rolls back: no file version, no value, no log row, no step", threw && JSON.stringify(before) === JSON.stringify(after) && db.row("m.sp", "a").value === 1, { before, after });
  numbers.errors = { values: r1.values, errorRows: errors.length, errorNames: errors.map(e => e.name), buildWithErrorMs: brokeMs, rerunOnBreak: r1.reran.length, fixMs, rerunOnFix: r2.reran.length };
}

// ---------------------------------------------------------------- 8. what-if on a savepoint, against building a copy
{
  const judged = rows => rows.filter(r => typeof r.need === "number" && typeof r.have === "number").map(r => [r.id, r.at_most ? r.have <= r.need : r.have >= r.need]).sort();
  const reqs = (d = db) => d.all(REQUIREMENTS, "compound.sp");
  db.write("compound.sp", src); db.build("compound.sp");
  const base = judged(reqs()), stepsBefore = db.get("select count(*) as n from field_versions").n;
  let t = performance.now(), changed;
  db.step("what if the stair rose 180", () => {
    db.db.exec("savepoint what_if");
    db.write("compound.sp", src.replace("design-rise : 200", "design-rise : 180")); db.build("compound.sp");
    const next = judged(reqs()); changed = next.filter(([id, met], i) => met !== base[i][1]);
    db.db.exec("rollback to what_if; release what_if");
  });
  const savepointMs = ms(t);
  ok("8 the what-if finds what the change moves (requirement-201 met)", changed.length === 1 && changed[0][0] === "requirement-201" && changed[0][1] === true, changed);
  ok("8 and leaves nothing behind", db.get("select count(*) as n from field_versions").n === stepsBefore && db.text("compound.sp") === src);
  t = performance.now();
  const copy = Q.open(":memory:", { env }); copy.write("compound.sp", src.replace("design-rise : 200", "design-rise : 180")); copy.build("compound.sp");
  const copyChanged = judged(reqs(copy)).filter(([id, met], i) => met !== base[i][1]);
  const copyMs = ms(t);
  ok("8 a copy built from nothing says the same", JSON.stringify(copyChanged) === JSON.stringify(changed));
  t = performance.now(); const vac = tmp("vacuum"); db.db.exec(`vacuum into '${vac}'`); const c2 = Q.open(vac, { env }); c2.write("compound.sp", src.replace("design-rise : 200", "design-rise : 180")); c2.build("compound.sp"); const fileCopyMs = ms(t);
  numbers.whatIf = { savepointMs, rebuildCopyInMemoryMs: copyMs, copyFileThenRebuildMs: fileCopyMs };
}

// ---------------------------------------------------------------- 5. a procedure stopped midway carries on where it was
{
  const file = tmp("procedure");
  const pdb = Q.open(file);
  pdb.step("tables", () => pdb.db.exec("create table notes(text text); create table approvals(by text)"));
  pdb.write("close-out.sp", `-- a procedure: each step is one transaction; a slow one, then one that waits for an approval
spin : [n acc | n = 0 [acc] else [spin [n - 1, acc + 1]]]
steps : [
  [name : "note the start", do : [| insert ["notes", [text : "started"]]]]
  [name : "count, slowly", do : [| insert ["notes", [text : "counted [spin [600000000, 0]]"]]]]
  [name : "wait for the approval", until : [| (query "select count(*) as n from approvals" first n) > 0]]
  [name : "log it", do : [| insert ["notes", [text : "approved by " .. (query "select by from approvals" first by)]]]]
]`);
  const id = pdb.start("close-out.sp");
  const runUntil = (seen, then) => new Promise(done => {
    const p = spawn(process.execPath, [child, "run", file, String(id)]); let out = "", killed = false;
    p.stdout.on("data", d => { out += d; if (!killed && seen(out)) { killed = true; setTimeout(() => p.kill("SIGKILL"), then); } });
    p.on("exit", (code, sig) => done({ out, sig }));
  });
  const notes = () => pdb.all("select text from notes").map(r => r.text), at = () => pdb.get("select at, status from runs where id = ?", id);
  // stopped in the middle of the slow step (a second into its two)
  const a = await runUntil(o => /at 2\n/.test(o), 400);
  ok("5 stopped inside the slow step: the run is still on it, and nothing of it landed", a.sig === "SIGKILL" && at().at === 2 && JSON.stringify(notes()) === '["started"]', { at: at(), notes: notes() });
  // started again: it does the slow step, then waits; stopped while it waits
  const b = await runUntil(o => /waiting\n/.test(o), 200);
  ok("5 started again, it carried on from step 2 and stopped waiting at step 3", b.sig === "SIGKILL" && at().at === 3 && JSON.stringify(notes()) === '["started","counted 600000000"]', { at: at(), notes: notes() });
  pdb.step("approve", () => pdb.insert("approvals", { by: "the project manager" }));
  let t = performance.now(); const c = await runUntil(() => false, 0); const lastMs = ms(t);
  ok("5 approved and started a third time, it finished, each step's effects once", c.sig === null && at().status === "done" && JSON.stringify(notes()) === '["started","counted 600000000","approved by the project manager"]', { at: at(), notes: notes() });
  ok("5 the run's history is versions, one a step", pdb.all("select at from run_versions where id = ? order by step", id).map(r => r.at).join() === "1,2,3,4,5");
  numbers.procedure = { stops: 2, lastProcessMs: lastMs, runVersions: pdb.get("select count(*) as n from run_versions").n };
}

// ---------------------------------------------------------------- 10. the second round's fixes
{
  const d = Q.open(tmp("round2"), { env });
  d.write("compound.sp", src); d.build("compound.sp");
  // a value shared by many is kept once: the stair part, in stairs and in the compound's stair field, is one node
  ok("10 a value is kept once by its hash: stairs and compound·stair are the same row of vals", d.row("compound.sp", "stairs").value === d.row("compound.sp", "compound·stair").value);
  // a block's fields are rows: the stair change runs the stair's requirement, not the fence's
  d.write("compound.sp", src.replace("design-rise : 200", "design-rise : 180")); const e = d.build("compound.sp");
  ok("10 the stair change runs compound·r-rise and compound, not compound·r-fence or the other copies", e.reran.includes("compound·r-rise") && e.reran.includes("compound") && !e.reran.includes("compound·r-fence") && !e.reran.some(n => /-\d+$/.test(n.split("·")[0])), e.reran.length);
  ok("10 and the field's row has the new value", d.value("compound.sp", "rise") < 180 && d.get("select json_extract(v.j, '$.have') as h from fields f join vals v on v.h = f.value where f.name = 'compound·r-rise'").h === d.value("compound.sp", "rise"));
  // early cut-off: a new text whose value comes out the same stops there
  d.write("compound.sp", src.replace("design-rise : 200", "design-rise : 180").replace("toilets-each : 4", "toilets-each : 2 * 2")); const c = d.build("compound.sp");
  ok("10 early cut-off: toilets-each : 2 * 2 runs it alone, as it comes out 4", c.reran.join() === "toilets-each" && c.stored === 1, c.reran);
  // numbers in a list of 32 or more are one blob, and come back the same list
  d.write("n.sp", "xs : range 1000 collect [i | i * 0.5]\nrs : range 40 collect [i | [a : i, b : i * 2]]\ns : xs sum\nt : rs collect [r | r b] sum"); d.build("n.sp");
  const blobs = d.all("select f.name, length(v.b) as bytes from fields f join vals v on v.h = f.value where f.file = 'n.sp' and v.b is not null");
  ok("10 a list of numbers, and a list of records of numbers, are kept as blobs and read back the same", blobs.length === 2 && S.format(d.value("n.sp", "xs")) === S.format(S.load("x : range 1000 collect [i | i * 0.5]").field("x")) && S.format(d.value("n.sp", "rs")) === S.format(S.load("x : range 40 collect [i | [a : i, b : i * 2]]").field("x")), blobs);
  // the text of a file at any step, from its pieces
  ok("10 a file's text at an earlier step comes back from its pieces", d.textAt("compound.sp", 2) === src && d.textAt("compound.sp", 1e9) === d.text("compound.sp"));
  // a query's dependency is the answer it gave: two values over one table, one record changes, one value runs
  d.step("records", () => { d.db.exec("create table records(kind text, id text, status text, primary key(kind, id)) without rowid"); for (const [k, i, st] of [["rfi", "1", "Open"], ["rfi", "2", "Answered"], ["permit", "1", "Pending"]]) d.insert("records", { kind: k, id: i, status: st }); });
  d.write("q.sp", `open : [kind | query ["select id from records where kind = ? and status != 'Answered'", [kind]]]\nrfis : open "rfi"\npermits : open "permit"\nn : (rfis length) + (permits length)`); d.build("q.sp");
  d.step("answer RFI 1", () => d.update("records", { kind: "rfi", id: "1" }, { status: "Answered" }));
  const q = d.build("q.sp");
  ok("10 one record changes: the query value whose answer moved runs, and what reads it; the other doesn't", q.reran.sort().join() === "n,rfis" && d.value("q.sp", "n") === 1, q.reran);
  ok("10 a table a program writes to is versioned: the insert and the update are both rows of records@v", d.all("select op, status from \"records@v\" where kind = 'rfi' and id = '1' order by step").map(r => r.op + " " + r.status).join() === "insert Open,update Answered");
  // a hot column as a blob beside its table, made again once the table moves on
  d.step("points", () => { d.db.exec("create table pts(x real)"); for (let i = 0; i < 100; i++) d.insert("pts", { x: i }); });
  const h1 = d.hotColumn("pts", "x"), h2 = d.hotColumn("pts", "x"); d.step("one more", () => d.insert("pts", { x: 100 })); const h3 = d.hotColumn("pts", "x");
  ok("10 a hot column comes back as a Float64Array, from its blob until the table moves on", h1.length === 100 && h2[99] === 99 && h3.length === 101 && d.get("select length(data) as n from columns").n === 808);
  // retention: keep step 2 (the first build); prune everything older than a day, seen from 60 days on
  const kept = 2, before = d.at("compound.sp", "design-rise", kept).value;
  d.keep(kept, "the design as first built");
  d.write("compound.sp", src.replace("design-rise : 200", "design-rise : 170")); d.build("compound.sp");
  const versions = d.get("select count(*) as n from field_versions").n, vals = d.get("select count(*) as n from vals").n;
  const gone = d.prune(1, Date.now() + 60 * 864e5);
  ok("10 retention: old versions go, but the current ones and the one in force at a kept step stay", gone.field_versions > 0 && d.at("compound.sp", "design-rise", kept).value === before && d.value("compound.sp", "design-rise") === 170 && d.textAt("compound.sp", kept) === src, gone);
  ok("10 and values nothing reaches go too, and a build afterwards runs nothing", gone.vals > 0 && d.get("select count(*) as n from vals").n < vals && d.build("compound.sp").reran.length === 0, { versions: [versions, d.get("select count(*) as n from field_versions").n], values: [vals, d.get("select count(*) as n from vals").n] });
  numbers.round2 = { stairEditReran: e.reran.length, of: e.values, earlyCutoffReran: c.reran, queryReran: q.reran, pruned: gone };
}
console.log(JSON.stringify(numbers, null, 1));
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
