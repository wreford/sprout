// Test 3: a real Xtrůd model (the site offices) built under SproutSQL in Node, against plain Sprout 3.
// The CAD kernel isn't used: a part is the record its cell writes (as Xtrůd's own Print it reads one), so what is
// built is the model's numbers, parts as records, requirements, schedule and estimate inputs, not its geometry.
//   node bench/model.mjs [copies]   (copies: the model side by side this many times, every name suffixed; default 1)
import { createRequire } from "module"; import fs from "fs"; import os from "os"; import path from "path";
const require = createRequire(import.meta.url);
process.removeAllListeners("warning"); process.on("warning", () => {});
const Q = require("../sproutsql.js"), S = Q.S;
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
// the compound as it stands, in a table of its own for the step (json_each over a view of versions reads them all)
const NOW = "drop table if exists temp.compound_now; create temp table compound_now as select value from fields where file = 'compound.sp' and name = 'compound' and kind in ('json', 'partial');";
const ms = t => +(performance.now() - t).toFixed(2);
const env = environment(), envKey = VOCABULARY + RATE_LIBRARY;

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const src = sideBySide(model, copies), edited = src.replace("design-rise : 200", "design-rise : 180");
  const out = { copies, lines: src.split("\n").length };

  // ---- plain Sprout 3 (the same language, no store): load, read every top-level value
  const lendAll = () => { for (const k in env) Object.defineProperty(S.globals, k, { value: env[k], writable: true, configurable: true, enumerable: true }); };
  lendAll();
  const plain = text => { const t = performance.now(), cell = S.load(text); const n = S.fieldsOf(cell).size; return { ms: ms(t), values: n, cell }; };
  const p1 = plain(src), p2 = plain(src), p3 = plain(edited), p4 = plain(edited);
  out.sprout3 = { cold: p1.ms, sameTextAgain: p2.ms, afterEdit: p3.ms, afterEditWarm: p4.ms, values: p1.values };
  const plainRise = S.format(p3.cell.field("rise"));
  for (const k in env) delete S.globals[k];

  // ---- SproutSQL, on a file
  const file = path.join(os.tmpdir(), `sproutsql-model-${process.pid}.db`);
  for (const f of [file, file + "-wal", file + "-shm"]) fs.rmSync(f, { force: true });
  let db = Q.open(file, { env, envKey });
  db.write("compound.sp", src);
  let t = performance.now(); const cold = db.build("compound.sp"); cold.wall = ms(t);
  t = performance.now(); const again = db.build("compound.sp"); again.wall = ms(t);
  // a new process's worth: the database closed and opened again, nothing in memory
  db.db.close(); db = Q.open(file, { env, envKey });
  t = performance.now(); const reopened = db.build("compound.sp"); reopened.wall = ms(t);
  db.write("compound.sp", edited);
  t = performance.now(); const edit = db.build("compound.sp"); edit.wall = ms(t);
  const sizes = db.all("select name, kind, length(value) as bytes from fields where file = 'compound.sp' order by bytes desc limit 5");
  const summary = r => ({ wall: r.wall, ms: Object.fromEntries(Object.entries(r.ms).map(([k, v]) => [k, +v.toFixed(2)])), reran: r.reran.length, inProgram: r.inProgram, lent: r.lent, stored: r.stored, bytes: r.bytes,
    perValueStoreMs: r.stored ? +((r.ms.encode + r.ms.write) / r.stored).toFixed(3) : 0, cteAgreesWithFingerprints: JSON.stringify([...r.reran].sort()) === JSON.stringify([...r.moved].sort()) });
  out.sproutsql = { cold: summary(cold), sameTextAgain: summary(again), afterReopen: summary(reopened), afterEdit: { ...summary(edit), which: edit.reran } };
  out.biggestRows = sizes;
  out.riseAgrees = S.format(db.value("compound.sp", "rise")) === plainRise;
  out.kinds = db.all("select kind, count(*) as n from fields group by kind"); out.errors = db.all("select name, error from fields where kind = 'error'");
  out.dbBytes = fs.statSync(file).size + (fs.existsSync(file + "-wal") ? fs.statSync(file + "-wal").size : 0);

  // ---- results tables, written by SQL from the stored values: the requirements and how each stands
  t = performance.now();
  db.step("results", () => {
    db.db.exec(NOW + `create table if not exists requirements(id text primary key, what text, need, have, unit text, at_most integer, status text);
      delete from requirements;
      insert into requirements select json_extract(f.value, r.fullkey || '.requirement'), json_extract(f.value, r.fullkey || '.what'), json_extract(f.value, r.fullkey || '.need'), json_extract(f.value, r.fullkey || '.have'),
        json_extract(f.value, r.fullkey || '.unit'), json_extract(f.value, r.fullkey || '."at-most"'), null
        from compound_now f, json_each(f.value) r where json_extract(f.value, r.fullkey || '.requirement') is not null;
      update requirements set status = case when typeof(need) not in ('integer', 'real') then 'open' when typeof(have) not in ('integer', 'real') then 'open: needs geometry or schedule'
        when at_most then (case when have <= need then 'met' else 'not met' end) else (case when have >= need then 'met' else 'not met' end) end;`);
  });
  out.resultsMs = ms(t);
  out.requirements = db.all("select status, count(*) as n from requirements group by status");
  out.rRise = db.get("select id, need, have, status from requirements where id = 'requirement-201'");
  db.write("compound.sp", src); db.build("compound.sp");
  db.step("results", () => db.db.exec(NOW + `update requirements set have = (select json_extract(f.value, r.fullkey || '.have') from compound_now f, json_each(f.value) r where json_extract(f.value, r.fullkey || '.requirement') = requirements.id);
    update requirements set status = case when typeof(have) not in ('integer', 'real') or typeof(need) not in ('integer', 'real') then status when at_most then (case when have <= need then 'met' else 'not met' end) else (case when have >= need then 'met' else 'not met' end) end;`));
  out.rRiseAt200 = db.get("select id, need, have, status from requirements where id = 'requirement-201'");
  db.db.close(); for (const f of [file, file + "-wal", file + "-shm"]) fs.rmSync(f, { force: true });
  console.log(JSON.stringify(out, null, 1));
}
