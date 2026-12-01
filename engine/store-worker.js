// The engine's store, in a worker: SQLite in this browser's private file system (OPFS), the one source of truth for
// CORE's records. Every operation takes a Web Lock, wakes the file pool, works in one transaction and puts the pool
// back to sleep, so any number of tabs (CORE, Xtrůd, the planning room) share one database in turn.
// Tables: records (one row a record: its JSON, and its place in its list) and changes (every write, in order: what changed and when; the log a
// later sync, an audit or an undo reads); search, a full-text index of the records (FTS5: a title and every string in
// the record, stemmed and without accents, so cranes finds crane and xtrud finds Xtrůd), kept in step by every write.
const SCHEMA = `create table if not exists records(kind text not null, id text not null, pos integer not null, data text not null, primary key(kind, id)) without rowid;
create table if not exists changes(n integer primary key, at integer not null, kind text not null, id text not null, data text);
create virtual table if not exists search using fts5(kind unindexed, id, project unindexed, title, body, tokenize = 'porter unicode61 remove_diacritics 2');`;
// a record's row in the index, for the records that pass a condition (not a model's derived rows, model-*); built once for records kept before there was an index
const INDEX = when => `insert into search select kind, id, data->>'project', coalesce(data->>'title', data->>'name', data->>'summary', id),
  (select group_concat(value, ' ') from json_tree(data) where type = 'text') from records where kind <> 'meta' and kind not like 'model-%' and ${when}`;
const KEYS = "(kind, id) in (select value->>0, value->>1 from json_each(?))";
let S, pool, indexed = false; const turn = fn => navigator.locks.request("taskiap.store", fn);
import { SQL_FUNCTIONS, GIS_SQL } from "./geo.js";
// the engine's calculations, for SQL as for Sprout (geo.js: site coordinates from latitude and longitude and back), and
// the spatial tables kept in step with the records (decisions 49 and 52)
const withGis = db => { for (const [name, f] of Object.entries(SQL_FUNCTIONS)) db.createFunction({ name, xFunc: (cx, ...a) => f(...a), arity: -1, deterministic: true, innocuous: true }); db.exec(GIS_SQL); };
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
  try { db.exec(SCHEMA); withGis(db); if (!indexed) { db.exec(INDEX("not exists (select 1 from search)")); indexed = true; } return fn(db); } finally { db.close(); pool.pauseVfs(); } });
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
    // the index in step: these records' rows found through the index by their ids' words (unless an id has none), then made again
    const ids = [...put, ...del].map(([, id]) => String(id)), keys = JSON.stringify([...put, ...del].map(([k, id]) => [k, id])), byWords = ids.every(id => /[\p{L}\p{N}]/u.test(id));
    db.exec({ sql: `delete from search where ${byWords ? "search match ? and" : ""} ${KEYS}`, bind: byWords ? [`id: (${ids.map(id => `"${id.replace(/"/g, '""')}"`).join(" OR ")})`, keys] : [keys] });
    db.exec({ sql: INDEX(KEYS), bind: [keys] });
    return put.length + del.length; }),
  clear: db => db.exec("delete from records; delete from changes; delete from search;"),
  // ranked hits (the id and title count ten times the rest), each with a snippet whose matched words sit between \u0002 and \u0003;
  // limited to some kinds, and to records with no project or one of the projects given, when asked
  search: (db, { q, kinds, project, limit }) => db.selectObjects(`select kind, id, title, snippet(search, 4, char(2), char(3), '…', 12) snip from search
    where search match $q and ($k is null or kind in (select value from json_each($k))) and ($p is null or coalesce(project, '') = '' or project in (select value from json_each($p)))
    order by bm25(search, 0, 10, 0, 10, 1) limit $n`, { $q: q, $k: kinds, $p: project, $n: limit }),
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
