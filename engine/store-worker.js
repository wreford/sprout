// The engine's store, in a worker: SQLite in this browser's private file system (OPFS), the one source of truth for
// CORE's records. Every operation takes a Web Lock, wakes the file pool, works in one transaction and puts the pool
// back to sleep, so any number of tabs (CORE, Xtrůd, the planning room) share one database in turn.
// Tables: records (one row a record: its JSON, and its place in its list) and changes (every write, in order: what changed and when; the log a
// later sync, an audit or an undo reads).
import init from "./vendor/sqlite/index.mjs";
const SCHEMA = `create table if not exists records(kind text not null, id text not null, pos integer not null, data text not null, primary key(kind, id)) without rowid;
create table if not exists changes(n integer primary key, at integer not null, kind text not null, id text not null, data text);`;
const S = await init({ print: () => {}, printErr: () => {} });
const turn = fn => navigator.locks.request("taskiap.store", fn);
const pool = await turn(async () => { const p = await S.installOpfsSAHPoolVfs({ name: "taskiap", initialCapacity: 4 }); p.pauseVfs(); return p; });
const withDb = fn => turn(async () => { await pool.unpauseVfs(); const db = new pool.OpfsSAHPoolDb("/core.db");
  try { db.exec(SCHEMA); return fn(db); } finally { db.close(); pool.pauseVfs(); } });
const OPS = {
  all: db => db.selectArrays("select kind, data from records order by kind, pos"),
  // put: [[kind, id, json, pos]] (pos: its place in its list); del: [[kind, id]]; each written and logged in one transaction
  write: (db, { put = [], del = [] }) => db.transaction(() => { const at = Date.now();
    for (const [k, id, d, pos] of put) { db.exec({ sql: "insert or replace into records values(?,?,?,?)", bind: [k, id, pos || 0, d] }); db.exec({ sql: "insert into changes(at,kind,id,data) values(?,?,?,?)", bind: [at, k, id, d] }); }
    for (const [k, id] of del) { db.exec({ sql: "delete from records where kind=? and id=?", bind: [k, id] }); db.exec({ sql: "insert into changes(at,kind,id,data) values(?,?,?,null)", bind: [at, k, id] }); }
    return put.length + del.length; }),
  clear: db => db.exec("delete from records; delete from changes;"),
  query: (db, { sql, bind }) => db.selectObjects(sql, bind),
};
onmessage = async ({ data: { id, op, arg } }) => { try { postMessage({ id, r: await withDb(db => OPS[op](db, arg)) }); } catch (e) { postMessage({ id, error: String((e && e.message) || e) }); } };
postMessage({ ready: S.version.libVersion });
