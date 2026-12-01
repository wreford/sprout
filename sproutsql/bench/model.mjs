// Test 3: a real Xtrůd model (the site offices) built under SproutSQL in Node, against plain Sprout 3.
// The CAD kernel isn't used: a part is the record its cell writes (as Xtrůd's own Print it reads one), so what is
// built is the model's numbers, parts as records, requirements, schedule and estimate inputs, not its geometry.
// Each time is the median of 5, after one run to warm up, and every edit is a text not seen before.
//   node bench/model.mjs [copies]   (copies: the model side by side this many times, every name suffixed; default 1)
//   SPROUTSQL=path/to/sproutsql.js node bench/model.mjs   the same against another copy of the store (an older one)
import { createRequire } from "module"; import fs from "fs"; import os from "os"; import path from "path";
const require = createRequire(import.meta.url);
process.removeAllListeners("warning"); process.on("warning", () => {});
const Q = require(process.env.SPROUTSQL || "../sproutsql.js"), S = Q.S, older = !!process.env.SPROUTSQL;
const here = path.dirname(new URL(import.meta.url).pathname), repo = path.join(here, "../..");
const { EXAMPLES } = await import(repo + "/parametricIDE/models.js"), { VOCABULARY } = await import(repo + "/parametricIDE/sprout-model.js"), { RATE_LIBRARY } = await import(repo + "/parametricIDE/rates.js");
const copies = +process.argv[2] || 1;
S.setLog(() => {});

// the model's environment: the vocabulary and default rates, and part, assembly, add and reference as records
export function environment() {
  const vocab = S.load(VOCABULARY + RATE_LIBRARY, { host: { part: new S.Native("part", n => n) } });
  const asRecord = kind => new S.Native(kind, title => new S.Native(kind, cell => { const f = new Map(S.fieldsOf(cell)); f.set(kind, String(title)); return S.valueCellOf([], f); }));
  return { ...Object.fromEntries(S.fieldsOf(vocab)), part: asRecord("part"), assembly: asRecord("assembly"), add: new S.Native("add", p => p), reference: new S.Native("reference", n => n) };
}
export const model = EXAMPLES.find(e => e.id === "compound").code;
// n copies of a program side by side: every top-level name of copy k gets -k (copy 1 keeps its names)
export function sideBySide(src, n) {
  const names = Q.splitUnits(src).flatMap(u => u.names), stop = "[^\\s\\[\\](),|:\"]";
  const re = new RegExp(`(?<!${stop})(${names.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).sort((a, b) => b.length - a.length).join("|")})(?!${stop})`, "g");
  return Array.from({ length: n }, (_, k) => k === 0 ? src : src.replace(re, m => m + "-" + (k + 1))).join("\n");
}
// the requirements of the compound, read by SQL straight from the rows of its fields: a requirement is a node whose
// numbers are inline, so need and have are json_extract on one small row each
export const REQUIREMENTS = `select json_extract(v.j, '$.requirement') as id, json_extract(v.j, '$.what') as what, json_extract(v.j, '$.need') as need,
  json_extract(v.j, '$.have') as have, json_extract(v.j, '$.unit') as unit, json_extract(v.j, '$."at-most"') as at_most
  from fields f join vals v on v.h = f.value where f.file = ? and f.name like 'compound·%' and f.kind in ('json', 'partial') and json_extract(v.j, '$.requirement') is not null`;
const ms = t => +(performance.now() - t).toFixed(2), median = a => +[...a].sort((x, y) => x - y)[a.length >> 1].toFixed(2), REPS = 5;
const env = environment(), envKey = VOCABULARY + RATE_LIBRARY;
const tmp = k => { const f = path.join(os.tmpdir(), `sproutsql-model-${process.pid}-${k}.db`); for (const x of [f, f + "-wal", f + "-shm"]) fs.rmSync(x, { force: true }); return f; };
const size = (db, file) => { db.db.exec("pragma wal_checkpoint(truncate)"); return fs.statSync(file).size; };

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const src = sideBySide(model, copies), rise = n => src.replace("design-rise : 200", "design-rise : " + n);
  const out = { store: older ? "older" : "this", copies, lines: src.split("\n").length };

  // ---- plain Sprout 3 (the same language, no store): load, read every top-level value. A text it hasn't seen is
  // compiled and run whole, so its cold build and its build after an edit are the same thing.
  const lendAll = () => { for (const k in env) Object.defineProperty(S.globals, k, { value: env[k], writable: true, configurable: true, enumerable: true }); };
  lendAll();
  const plain = text => { const t = performance.now(), cell = S.load(text); for (const k of cell.fieldNames()) cell.field(k); return ms(t); };
  const first = plain(rise(150));
  out.sprout3 = { firstInProcess: first, newText: median([1, 2, 3, 4, 5].map(i => plain(rise(160 + i)))), sameTextAgain: median([1, 2, 3, 4, 5].map(() => plain(rise(165)))) };
  const plainRise = S.format(S.load(rise(180)).field("rise"));
  for (const k in env) delete S.globals[k];

  // ---- SproutSQL, on a file
  const summary = r => ({ wall: r.wall, ms: Object.fromEntries(Object.entries(r.ms).filter(([k]) => k !== "prepare").map(([k, v]) => [k, +v.toFixed(2)])), reran: r.reran.length, of: r.values, waves: r.waves, inProgram: r.inProgram, lent: r.lent, stored: r.stored, bytes: r.bytes });
  const timed = (db, f) => { const t = performance.now(), r = f(); r.wall = ms(t); return r; };
  { const w = Q.open(":memory:", { env, envKey }); w.write("w.sp", rise(150)); w.build("w.sp"); }   // warm up
  const colds = [1, 2, 3, 4, 5].map(i => { const file = tmp("cold" + i), db = Q.open(file, { env, envKey }); db.write("compound.sp", rise(170 + i)); const r = timed(db, () => db.build("compound.sp")); db.db.close(); return r; });
  const file = tmp("main"); let db = Q.open(file, { env, envKey });
  db.write("compound.sp", src); const cold = timed(db, () => db.build("compound.sp"));
  const agains = [1, 2, 3, 4, 5].map(() => timed(db, () => db.build("compound.sp")));
  const reopens = [1, 2, 3, 4, 5].map(() => { db.db.close(); db = Q.open(file, { env, envKey }); return timed(db, () => db.build("compound.sp")); });
  // the edit: design-rise from 200 to 180 (then from 200 to 181, 182, 183 and 184: each changes the number of steps)
  const edits = [180, 181, 182, 183, 184].map(n => { db.write("compound.sp", src); db.build("compound.sp"); db.write("compound.sp", rise(n)); return timed(db, () => db.build("compound.sp")); });
  // an edit that changes no value: toilets-each : 4 -> 2 * 2
  db.write("compound.sp", rise(184).replace("toilets-each : 4", "toilets-each : 2 * 2")); const same = timed(db, () => db.build("compound.sp"));
  out.sproutsql = {
    cold: { ...summary(colds[2]), wall: median(colds.map(r => r.wall)) }, sameTextAgain: { ...summary(agains[2]), wall: median(agains.map(r => r.wall)) },
    afterReopen: { ...summary(reopens[2]), wall: median(reopens.map(r => r.wall)) }, afterEdit: { ...summary(edits[0]), wall: median(edits.map(r => r.wall)), which: edits[0].reran },
    editThatChangesNoValue: { ...summary(same), which: same.reran } };
  db.write("compound.sp", rise(180)); db.build("compound.sp");
  out.riseAgrees = S.format(db.value("compound.sp", "rise")) === plainRise;
  out.kinds = db.all("select kind, count(*) as n from fields group by kind"); out.errors = db.all("select name, error from fields where kind = 'error'");
  db.db.close();

  // ---- growth: the database after a cold build and after ten more builds, each after an edit
  {
    const file = tmp("growth"), g = Q.open(file, { env, envKey }), sizes = {};
    g.write("compound.sp", src); g.build("compound.sp"); sizes.after1 = size(g, file);
    for (let i = 1; i <= 10; i++) { g.write("compound.sp", rise(180 + i)); g.build("compound.sp"); }
    sizes.after11 = size(g, file);
    if (g.prune) {
      sizes.versions = g.get("select count(*) as n from field_versions").n; sizes.values = g.get("select count(*) as n from vals").n;
      // everything older than a day, seen from a month on: only the current versions, and what they reach, are left
      const gone = g.prune(1, Date.now() + 30 * 864e5); g.db.exec("vacuum"); sizes.afterPrune = size(g, file); sizes.pruned = gone;
      sizes.rebuildAfterPrune = g.build("compound.sp").reran.length;
    }
    out.growth = sizes; g.db.close();
  }

  // ---- results, written by SQL from the stored rows: the requirements and how each stands
  if (!older) {
    db = Q.open(file, { env, envKey });
    db.write("compound.sp", src); db.build("compound.sp");
    const judge = `update requirements set status = case when typeof(need) not in ('integer', 'real') then 'open' when typeof(have) not in ('integer', 'real') then 'open: needs geometry or schedule'
        when at_most then (case when have <= need then 'met' else 'not met' end) else (case when have >= need then 'met' else 'not met' end) end`;
    const t = performance.now();
    db.step("results", () => {
      db.db.exec("create table if not exists requirements(id text primary key, what text, need, have, unit text, at_most integer, status text); delete from requirements");
      db.run("insert into requirements(id, what, need, have, unit, at_most) select * from (" + REQUIREMENTS + ")", "compound.sp");
      db.db.exec(judge);
    });
    out.resultsMs = ms(t);
    out.requirements = db.all("select status, count(*) as n from requirements group by status");
    out.rRiseAt200 = db.get("select id, need, have, status from requirements where id = 'requirement-201'");
    db.write("compound.sp", rise(180)); db.build("compound.sp");
    db.step("results", () => { db.run("update requirements set have = (select have from (" + REQUIREMENTS + ") r where r.id = requirements.id)", "compound.sp"); db.db.exec(judge); });
    out.rRiseAt180 = db.get("select id, need, have, status from requirements where id = 'requirement-201'");
    db.db.close();
  }
  for (const f of fs.readdirSync(os.tmpdir())) if (f.startsWith(`sproutsql-model-${process.pid}-`)) fs.rmSync(path.join(os.tmpdir(), f), { force: true });
  console.log(JSON.stringify(out, null, 1));
}
