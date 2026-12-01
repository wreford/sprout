// One process's worth of work for tests/store.mjs, which starts it, stops it and starts it again.
//   node tests/child.mjs build <db> <copies>   write and build the site offices model, then print what the database holds
//   node tests/child.mjs dump <db>             print what the database holds, and build again (nothing should run)
//   node tests/child.mjs run <db> <run id>     carry a procedure's run on until it is done, saying where it is
import { createRequire } from "module"; const require = createRequire(import.meta.url);
process.removeAllListeners("warning"); process.on("warning", () => {});
const Q = require("../sproutsql.js"), S = Q.S;
S.setLog(() => {});
const [cmd, file, arg] = process.argv.slice(2);

// everything a store holds, as text: the latest version of each file and value, every version, every change
export function dump(db) {
  const q = sql => JSON.stringify(db.all(sql));
  return { files: q("select path, text, revision from files order by path"), fields: q("select file, name, kind, value, line, src_hash, error, step from fields order by file, name"),
    versions: q("select count(*) as n from field_versions"), log: q("select id, step, tbl, key, before, after, cause, who from log order by id"), deps: q("select file, name, reads, asked from fields order by file, name"),
    values: q("select count(*) as n, sum(length(j)) as bytes from vals") };
}

if (cmd === "build" || cmd === "dump") {
  const { environment, model, sideBySide } = await import("../bench/model.mjs");
  const db = Q.open(file, { env: environment(), who: "process " + process.pid });
  let built = null;
  if (cmd === "build") { db.write("compound.sp", sideBySide(model, +arg || 1)); const t = performance.now(); built = db.build("compound.sp"); built.wall = performance.now() - t; }
  const t0 = performance.now(), held = dump(db), dumpMs = performance.now() - t0;
  const again = cmd === "dump" ? db.build("compound.sp") : null;
  console.log(JSON.stringify({ held, dumpMs, built: built && { wall: built.wall, reran: built.reran.length }, again: again && { reran: again.reran.length, ms: again.ms.total } }));
}
if (cmd === "run") {
  const db = Q.open(file, { who: "process " + process.pid });
  for (;;) {
    const at = db.get("select at from runs where id = ?", +arg).at;
    console.log("at " + at);
    const said = db.advance(+arg);
    console.log(said);
    if (said === "done") break;
    if (said === "waiting") await new Promise(ok => setTimeout(ok, 50));
  }
}
