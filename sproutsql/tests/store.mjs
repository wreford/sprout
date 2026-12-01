// Tests 2, 4, 5 and 8: persistence across processes, "why is this value what it is", errors as values, a procedure
// stopped and started again, and a what-if on a savepoint. Each says ok or FAIL, and its numbers.
//   node tests/store.mjs [copies]   (copies: the site offices model side by side this many times; default 1)
import { createRequire } from "module"; import fs from "fs"; import os from "os"; import path from "path"; import { execFileSync, spawn } from "child_process";
const require = createRequire(import.meta.url);
process.removeAllListeners("warning"); process.on("warning", () => {});
const Q = require("../sproutsql.js"), S = Q.S;
const { environment, model, sideBySide } = await import("../bench/model.mjs");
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
  for (const k of ["files", "fields", "log", "deps", "versions"]) ok(`2 ${k} are the same after the process stopped and another opened the file`, a.held[k] === b.held[k]);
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
  const reqs = () => JSON.parse(db.get("select value from fields where file = 'compound.sp' and name = 'compound'").value);
  const judged = c => Object.values(c).filter(r => r && r.requirement && typeof r.need === "number" && typeof r.have === "number").map(r => [r.requirement, r["at-most"] ? r.have <= r.need : r.have >= r.need]);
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
  const copyChanged = judged(JSON.parse(copy.get("select value from fields where name = 'compound'").value)).filter(([id, met], i) => met !== base[i][1]);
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
  [name : "count, slowly", do : [| insert ["notes", [text : "counted [spin [40000000, 0]]"]]]]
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
  ok("5 started again, it carried on from step 2 and stopped waiting at step 3", b.sig === "SIGKILL" && at().at === 3 && JSON.stringify(notes()) === '["started","counted 40000000"]', { at: at(), notes: notes() });
  pdb.step("approve", () => pdb.insert("approvals", { by: "the project manager" }));
  let t = performance.now(); const c = await runUntil(() => false, 0); const lastMs = ms(t);
  ok("5 approved and started a third time, it finished, each step's effects once", c.sig === null && at().status === "done" && JSON.stringify(notes()) === '["started","counted 40000000","approved by the project manager"]', { at: at(), notes: notes() });
  ok("5 the run's history is versions, one a step", pdb.all("select at from run_versions where id = ? order by step", id).map(r => r.at).join() === "1,2,3,4,5");
  numbers.procedure = { stops: 2, lastProcessMs: lastMs, runVersions: pdb.get("select count(*) as n from run_versions").n };
}
console.log(JSON.stringify(numbers, null, 1));
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
