// The engine's store: SQLite, the one source of truth for CORE's records, run in a worker (or on the page, where a worker
// can't start). In the browser's private file system (OPFS) when it has one: tabs (CORE, Xtrůd, the planning room) share
// one database in turn under a Web Lock (see take, below). Where it hasn't (a private window, an old browser): the same
// database in memory, its bytes saved to IndexedDB a second after each write and restored at the next start; each tab then has its own copy.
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
import { SQL_FUNCTIONS, GIS_SQL } from "./geo.js";
// the engine's calculations, for SQL as for Sprout (geo.js: site coordinates from latitude and longitude and back), and
// the spatial tables kept in step with the records (decisions 49 and 52)
const withGis = db => { for (const [name, f] of Object.entries(SQL_FUNCTIONS)) db.createFunction({ name, xFunc: (cx, ...a) => f(...a), arity: -1, deterministic: true, innocuous: true }); db.exec(GIS_SQL); };
export let S, why = "";   // why: what kept SQLite from using the file system (shown on the user's own screen, never sent anywhere)
let pool, mem = null, saving = 0, turns = null, P = {};
// the in-memory database's bytes in IndexedDB: saved only by a tab that wrote since (a tab that only read never overwrites them)
const snap = (fn, mode = "readonly") => new Promise((ok, no) => { const o = indexedDB.open("taskiap.store", 1); o.onupgradeneeded = () => o.result.createObjectStore("snap"); o.onerror = () => no(o.error);
  o.onsuccess = () => { const t = o.result.transaction("snap", mode), q = fn(t.objectStore("snap")); t.oncomplete = () => { o.result.close(); ok(q.result); }; t.onerror = t.onabort = () => { o.result.close(); no(t.error); }; }; });
const save = () => { if (!saving) return; clearTimeout(saving); saving = 0; return snap(s => s.put(S.capi.sqlite3_js_db_export(mem), "core.db"), "readwrite").catch(() => {}); };
// opfs: false where the page has no private file system, and on the page (the file system needs a worker). (preserveOnInitFailure: a failed start must never delete the
// database, which SQLite's default would do; the wait for the lock has a limit, so a tab frozen while holding it can't hang this one)
export async function open(opfs) {
  S = await (await import("./vendor/sqlite/sqlite3.js")).default({ print: () => {}, printErr: () => {} });
  try { if (!opfs) throw new Error("this browser has no private file system (OPFS)"); if (!navigator.locks) throw new Error("this browser has no Web Locks");
    pool = await navigator.locks.request("taskiap.store", { signal: AbortSignal.timeout(10000) }, async () => { const p = await S.installOpfsSAHPoolVfs({ name: "taskiap", initialCapacity: 4, preserveOnInitFailure: true }); p.pauseVfs(); return p; });
    turns = new BroadcastChannel("taskiap.store.turn"); turns.onmessage = () => { asked = true; letGo(); }; return; } catch (e) { why = `${e.name && e.name !== "Error" ? e.name + ": " : ""}${e.message || e}`; }
  mem = new S.oo1.DB(":memory:"); const b = await snap(s => s.get("core.db")).catch(() => null);
  if (b) try { mem.checkRc(S.capi.sqlite3_deserialize(mem.pointer, "main", S.wasm.allocFromTypedArray(b), b.length, b.length, S.capi.SQLITE_DESERIALIZE_FREEONCLOSE | S.capi.SQLITE_DESERIALIZE_RESIZEABLE)); } catch (e) {}
  ready(mem);
}
// once a database is open: its schema, functions and index, and the writes' statements prepared (finalized as it closes)
const HOT = { put: "insert or replace into records values(?,?,?,?)", log: "insert into changes(at,kind,id,data) values(?,?,?,?)", del: "delete from records where kind=? and id=?",
  unfind: `delete from search where search match ? and ${KEYS}`, unkey: `delete from search where ${KEYS}`, find: INDEX(KEYS) };
const ready = db => { db.exec(SCHEMA); withGis(db); db.exec(INDEX("not exists (select 1 from search)")); for (const k in HOT) P[k] = db.prepare(HOT[k]); };
const step = (k, ...a) => { try { P[k].bind(a).step(); } finally { P[k].reset(); } };
// OPFS: the first operation takes the lock (asking the tab that has it, on a channel), wakes the file pool and opens the
// database; it stays open for the next ones. This tab lets go (closes, puts the pool to sleep, frees the lock) a quarter
// second after its last operation, or as soon as none is in hand (busy) once another tab has asked.
let held = null, now = null, idle = 0, asked = false, busy = 0;
const letGo = () => { const s = now; if (busy || !s) return; now = held = null; asked = false; clearTimeout(idle); s.db.close(); pool.pauseVfs(); s.done(); };
const take = () => held || (turns.postMessage(0), held = new Promise((ok, no) => navigator.locks.request("taskiap.store", () => new Promise(async done => { let db = null;
  try { await pool.unpauseVfs(); db = new pool.OpfsSAHPoolDb("/core.db"); ready(db); ok(now = { db, done }); }
  catch (e) { held = null; try { if (db) db.close(); pool.pauseVfs(); } catch (x) {} done(); no(e); } }))));
const withDb = fn => mem ? Promise.resolve().then(() => fn(mem)) : (busy++, take()).then(({ db }) => fn(db))
  .finally(() => { busy--; clearTimeout(idle); if (asked) letGo(); else idle = setTimeout(letGo, 250); });
// an opened file: kept here, copied into SQLite's memory read-only for each query people run (freed when it closes)
let F = null;
const withFile = db => { if (!F) return; db.exec("attach ':memory:' as file");
  if (S.capi.sqlite3_deserialize(db.pointer, "file", S.wasm.allocFromTypedArray(F), F.length, F.length, 1 | 4)) { unfile(db); throw new Error("SQLite couldn't open the file"); } };   // free on close | read-only
const unfile = db => { if (db.selectValue("select count(*) from pragma_database_list where name = 'file'")) db.exec("detach file"); };
const read = (db, sql) => { let st = null, out = { columns: [], rows: [] };
  db.exec({ sql, rowMode: "array", callback: (row, s) => { if (s !== st) { st = s; out = { columns: s.getColumnNames(), rows: [] }; } if (out.rows.length < 200000) out.rows.push(row); } }); return out; };
const OPS = {
  all: db => db.selectArrays("select kind, data from records order by kind, pos"),
  // put: [[kind, id, json, pos]] (pos: its place in its list); del: [[kind, id]]; each written and logged in one transaction
  write: (db, { put = [], del = [] }) => db.transaction(() => { const at = Date.now();
    for (const [k, id, d, pos] of put) { step("put", k, id, pos || 0, d); step("log", at, k, id, d); }
    for (const [k, id] of del) { step("del", k, id); step("log", at, k, id, null); }
    // the index in step: these records' rows found through the index by their ids' words (unless an id has none), then made again
    // (a model's derived rows, model-*, are never in the index, so they skip this: a big model writes thousands at once)
    const kept = [...put, ...del].filter(([k]) => !String(k).startsWith("model-")), ids = kept.map(([, id]) => String(id)), keys = JSON.stringify(kept.map(([k, id]) => [k, id])), byWords = ids.every(id => /[\p{L}\p{N}]/u.test(id));
    if (kept.length) { if (byWords) step("unfind", `id: (${ids.map(id => `"${id.replace(/"/g, '""')}"`).join(" OR ")})`, keys); else step("unkey", keys); step("find", keys); }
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
  // authorizer refuses the rest); that table as it ends up comes back, with was (each row's rowid and id before).
  // (Inside a savepoint rolled back after, the file detached, so a database kept open in memory is as it was.)
  sql: (db, { prelude, pbind, sql, dry }) => { withFile(db); db.exec("savepoint q"); try { if (prelude) db.exec({ sql: prelude, bind: pbind });
    if (!dry) { db.exec("pragma query_only = 1"); return read(db, sql); }
    const was = db.selectArrays(`select rowid, id from temp.${dry}`);
    S.capi.sqlite3_set_authorizer(db.pointer, (_, op, t, c, at) => op === 24 || [9, 18, 23].includes(op) && at !== "temp" ? 1 : 0, 0);   // attach; delete, insert, update
    try { db.exec(sql); } finally { S.capi.sqlite3_set_authorizer(db.pointer, 0, 0); }
    return { ...read(db, `select rowid, * from temp.${dry}`), was }; }
    finally { db.exec("pragma query_only = 0; rollback to q; release q"); unfile(db); } },
  // the database file as kept, to save
  file: db => mem ? S.capi.sqlite3_js_db_export(mem) : pool.exportFile("/core.db"),
  // a file (its bytes) to attach read-only as file to people's SQL from now on, or none (null); its tables
  attach: (db, { bytes }) => { F = bytes || null; if (!F) return [];
    try { withFile(db); return db.selectArrays("select name from file.sqlite_schema where type in ('table', 'view') and name not like 'sqlite!_%' escape '!' order by name").map(([name]) =>
      ({ name, cols: db.selectObjects("select name, type from pragma_table_info(?, 'file')", [name]), rows: db.selectValue(`select count(*) from file."${name.replace(/"/g, '""')}"`) })); }
    catch (e) { F = null; throw e; } finally { unfile(db); } },
};
// an operation; in memory, a write is saved a second later (save: the page is hidden: saved now in memory, and on OPFS
// the database let go as soon as no operation is in hand, so a tab frozen in the background never sits on the lock)
export const run = async (op, arg) => { if (op === "save") { asked = true; letGo(); return save(); } const r = await withDb(db => OPS[op](db, arg));
  if (mem && (op === "write" || op === "clear")) { clearTimeout(saving); saving = setTimeout(save, 1000); } return r; };
if (typeof WorkerGlobalScope === "function" && self instanceof WorkerGlobalScope)
  onmessage = async ({ data: { id, op, arg } }) => { try { postMessage({ id, r: op === "open" ? (await open(arg), [S.version.libVersion, why]) : await run(op, arg) }); } catch (e) { postMessage({ id, error: `${e && e.name && e.name !== "Error" ? e.name + ": " : ""}${(e && e.message) || e}` }); } };
