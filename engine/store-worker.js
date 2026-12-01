// The engine's store, in a worker: SQLite in this browser's private file system (OPFS), the one source of truth for
// CORE's records. Every operation takes a Web Lock, wakes the file pool, works in one transaction and puts the pool
// back to sleep, so any number of tabs (CORE, Xtrůd, the planning room) share one database in turn.
// Tables: records (one row a record: its JSON, and its place in its list) and changes (every write, in order: what changed and when; the log a
// later sync, an audit or an undo reads).
const SCHEMA = `create table if not exists records(kind text not null, id text not null, pos integer not null, data text not null, primary key(kind, id)) without rowid;
create table if not exists changes(n integer primary key, at integer not null, kind text not null, id text not null, data text);`;
import { SQL_FUNCTIONS, GIS_SQL } from "./geo.js";
// the engine's calculations, for SQL as for Sprout (geo.js: site coordinates from latitude and longitude and back), and
// the spatial tables kept in step with the records (decisions 49 and 52)
const withGis = db => { for (const [name, f] of Object.entries(SQL_FUNCTIONS)) db.createFunction({ name, xFunc: (cx, ...a) => f(...a), arity: -1, deterministic: true, innocuous: true }); db.exec(GIS_SQL); };
let S, pool; const turn = fn => navigator.locks.request("taskiap.store", fn);
// a start that fails says why, so the page can show it (a phone that falls back to localStorage should say what it lacked)
// (SQLite is loaded here, not imported at the top, so a browser that can't load it still says why)
try { if (!navigator.locks) throw new Error("no Web Locks in this worker");
  const init = (await import("./vendor/sqlite/sqlite3.js")).default;
  S = await init({ print: () => {}, printErr: () => {} });
  // (preserveOnInitFailure: a failed start must never delete the database, which SQLite's default would do; the wait
// for the lock has a limit, so a tab frozen while holding it can't hang this one)
  pool = await navigator.locks.request("taskiap.store", { signal: AbortSignal.timeout(10000) }, async () => { const p = await S.installOpfsSAHPoolVfs({ name: "taskiap", initialCapacity: 4, preserveOnInitFailure: true }); p.pauseVfs(); return p; });
} catch (e) { postMessage({ failed: `${(e && e.name) || "Error"}: ${(e && e.message) || e}` }); }
const withDb = fn => turn(async () => { await pool.unpauseVfs(); const db = new pool.OpfsSAHPoolDb("/core.db");
  try { db.exec(SCHEMA); withGis(db); return fn(db); } finally { db.close(); pool.pauseVfs(); } });
// an opened file: kept here, copied into SQLite's memory read-only for each query people run (freed when it closes)
let F = null;
const withFile = db => { if (!F) return; db.exec("attach ':memory:' as file");
  if (S.capi.sqlite3_deserialize(db.pointer, "file", S.wasm.allocFromTypedArray(F), F.length, F.length, 1 | 4)) throw new Error("SQLite couldn't open the file"); };   // free on close | read-only
const read = (db, sql) => { let st = null, out = { columns: [], rows: [] };
  db.exec({ sql, rowMode: "array", callback: (row, s) => { if (s !== st) { st = s; out = { columns: s.getColumnNames(), rows: [] }; } if (out.rows.length < 200000) out.rows.push(row); } }); return out; };
const OPS = {
  all: db => db.selectArrays("select kind, data from records order by kind, pos"),
  // put: [[kind, id, json, pos]] (pos: its place in its list); del: [[kind, id]]; each written and logged in one transaction
  write: (db, { put = [], del = [] }) => db.transaction(() => { const at = Date.now();
    for (const [k, id, d, pos] of put) { db.exec({ sql: "insert or replace into records values(?,?,?,?)", bind: [k, id, pos || 0, d] }); db.exec({ sql: "insert into changes(at,kind,id,data) values(?,?,?,?)", bind: [at, k, id, d] }); }
    for (const [k, id] of del) { db.exec({ sql: "delete from records where kind=? and id=?", bind: [k, id] }); db.exec({ sql: "insert into changes(at,kind,id,data) values(?,?,?,null)", bind: [at, k, id] }); }
    return put.length + del.length; }),
  clear: db => db.exec("delete from records; delete from changes;"),
  query: (db, { sql, bind }) => db.selectObjects(sql, bind),
  // SQL for people: an opened file attached read-only as file, a prelude (temporary views, a links table bound to
  // pbind), then the query with writing switched off; the last statement that returned rows is the result. With dry
  // (a list the prelude made a temporary table), the query may write to temporary tables and nothing else (the
  // authorizer refuses the rest); that table as it ends up comes back, with was (each row's rowid and id before)
  sql: (db, { prelude, pbind, sql, dry }) => { withFile(db); if (prelude) db.exec({ sql: prelude, bind: pbind });
    if (!dry) { db.exec("pragma query_only = 1"); return read(db, sql); }
    const was = db.selectArrays(`select rowid, id from temp.${dry}`);
    S.capi.sqlite3_set_authorizer(db.pointer, (_, op, t, c, at) => op === 24 || [9, 18, 23].includes(op) && at !== "temp" ? 1 : 0, 0);   // attach; delete, insert, update
    try { db.exec(sql); } finally { S.capi.sqlite3_set_authorizer(db.pointer, 0, 0); }
    return { ...read(db, `select rowid, * from temp.${dry}`), was }; },
  // a file (its bytes) to attach read-only as file to people's SQL from now on, or none (null); its tables
  attach: (db, { bytes }) => { F = bytes || null; if (!F) return [];
    try { withFile(db); return db.selectArrays("select name from file.sqlite_schema where type in ('table', 'view') and name not like 'sqlite!_%' escape '!' order by name").map(([name]) =>
      ({ name, cols: db.selectObjects("select name, type from pragma_table_info(?, 'file')", [name]), rows: db.selectValue(`select count(*) from file."${name.replace(/"/g, '""')}"`) })); }
    catch (e) { F = null; throw e; } },
};
// the database file as kept, to save
OPS.file = () => turn(async () => { await pool.unpauseVfs(); try { return pool.exportFile("/core.db"); } finally { pool.pauseVfs(); } });
onmessage = async ({ data: { id, op, arg } }) => { try { postMessage({ id, r: await (op === "file" ? OPS.file() : withDb(db => OPS[op](db, arg))) }); } catch (e) { postMessage({ id, error: String((e && e.message) || e) }); } };
if (pool) postMessage({ ready: S.version.libVersion });
