// 2.0's store (decision 105): SQLite, the one source of truth for 2.0's records, run in the host's worker (or a page's,
// store.js). Copied from the engine's (engine/store-worker.js) on 13DEC2026 under 2.0's own names, so 1.0 keeps its frozen
// database untouched: OPFS pool taskiap2 (file store.db), Web Lock and channels taskiap2.store, IndexedDB taskiap2.store.
// In the browser's private file system (OPFS) when it has one: 2.0's tabs share one database in turn under a Web Lock
// (see take, below). Where it hasn't (a private window, an old browser): the same database in memory, its bytes saved to
// IndexedDB a second after each write and restored at the next start; each tab then has its own copy.
// Tables: records (one row a record: its JSON, and its place in its list) and changes (every write, in order: what changed, when and who;
// the log a later sync, an audit or an undo reads; records is its current state); events and now, the one loop's queue
// (2/host/loop.js; decision 80); search, a full-text index of the records (FTS5: a title and every string in
// the record, stemmed and without accents, so cranes finds crane and xtrud finds Xtrůd), kept in step by every write.
import {HARBOUR,MINING,TRAIL,storeName,workspaceOfURL,workspaceWriteGuard} from './project-workspace.js';
import {seedPayload} from './seed-payload.js';
import {isStorageCapacityError,capacityMessage,importPreparedProject} from './storage-capacity.js';
import {withOriginPoolLease,askForPoolRelease,retryPoolAcquisition,transientSAH,ORIGIN_POOL_CHANNEL} from './pool-lease.js';
const workspace=workspaceOfURL(globalThis.location?.href)||workspaceOfURL(import.meta.url)||HARBOUR;
const NAME=storeName(workspace), FILE="store.db";
export const storeWorkspace=workspace;
const SCHEMA = `create table if not exists records(kind text not null, id text not null, pos integer not null, data text not null, primary key(kind, id)) without rowid;
-- Fast per-kind ordering, cross-register drill-through and project slices.
create index if not exists records_by_position on records(kind,pos);
create index if not exists records_by_id on records(id);
create index if not exists records_by_project on records(kind,json_extract(data,'$.project'),pos);
create table if not exists changes(n integer primary key, at integer not null, kind text not null, id text not null, data text, who text, turn integer);
create index if not exists changes_by_record on changes(kind, id, n);
create trigger if not exists changes_kept before update on changes begin select raise(abort, 'the change log is only ever added to'); end;
create virtual table if not exists search using fts5(kind unindexed, id, project unindexed, title, body, tokenize = 'porter unicode61 remove_diacritics 2');
create table if not exists events(id integer primary key, kind text not null, data text not null, due real not null default 0, priority integer not null default 0,
  cause integer, depth integer not null default 0, state text not null default 'waiting', tries integer not null default 0, retries integer not null default 2);
create table if not exists now(event integer, depth integer);
create trigger if not exists change_heard after insert on changes when not exists (select 1 from now where depth < 0) begin
  insert into events(kind, data, cause, depth) values ('changed', json_object('kind', new.kind, 'id', new.id, 'n', new.n), (select event from now), coalesce((select depth from now) + 1, 0));
end;`;
// The log names who made each change (who; TRACE) and, for a change made by a 2.0 page, the loop's turn that made it
// (its row says how: the page, its version, a grant). Every change queues an event for the one loop (EVENT-LOOP.md rule
// 14), in the same transaction, pointing at the turn's event when there is one (now); while the demonstration is first
// written, now holds a row with depth -1, and the whole of it is one event, seeded. A change in the log is never
// changed; the demonstration's reset (clear) deletes it, the one exception to only ever added (demonstration data only).
const LOGGED = db => { if (!db.selectValue("select 1 from pragma_table_info('changes') where name = 'who'")) db.exec("alter table changes add column who text; alter table changes add column turn integer"); };
// Search text excludes inline image bytes, not their captions, filenames or stored photo records.
// Existing records remain untouched; rows are refreshed through the normal write/index path.
// A record's row in the index, for the records that pass a condition (not a model's derived rows, model-*); built once for records kept before there was an index
const INDEX = when => `insert into search select kind, id, data->>'project', coalesce(data->>'title', data->>'name', data->>'summary', id),
  (select group_concat(value, ' ') from json_tree(data) where type = 'text' and lower(substr(value,1,11)) <> 'data:image/') from records where kind <> 'meta' and kind not like 'model-%' and ${when}`;
const KEYS = "(kind, id) in (select value->>0, value->>1 from json_each(?))";
import { SQL_FUNCTIONS, GIS_SQL } from "../../engine/geo.js";
import {readPoolEntries,guardPoolMetadata,storageUnavailable} from "../recovery/storage-core.js";
// the engine's calculations, for SQL as for Sprout (geo.js: site coordinates from latitude and longitude and back), and
// the spatial tables kept in step with the records (decisions 49 and 52)
const withGis = db => { for (const [name, f] of Object.entries(SQL_FUNCTIONS)) db.createFunction({ name, xFunc: (cx, ...a) => f(...a), arity: -1, deterministic: true, innocuous: true }); db.exec(GIS_SQL); };
export let S, why = "", migrationWarning = ""; // local diagnostics only; never sent to another service
// Tag SQLite failures at the failing operation, before close/rollback resets
// the extended code. Only stage/result code are exposed, never SQL/records.
export function storageError(error,phase,db){
 let e=error&&typeof error==="object"?error:new Error(String(error));
 if(!e.storagePhase)e.storagePhase=e.cause?.storagePhase||phase;
 if(e.storageCode===undefined){
  let code=Number.isInteger(e.resultCode)?e.resultCode:Number.isInteger(e.cause?.storageCode)?e.cause.storageCode:Number.isInteger(e.cause?.resultCode)?e.cause.resultCode:null;
  try{if(code!==null&&db?.pointer&&S?.capi?.sqlite3_extended_errcode){const extended=S.capi.sqlite3_extended_errcode(db.pointer);if(extended&&(extended&255)===(code&255))code=extended}}catch{}
  if(code!==null)e.storageCode=code;
 }
 if(isStorageCapacityError(e)&&!e.capacityExplained){const known=e;e=new Error(capacityMessage(known),{cause:known});e.storagePhase=known.storagePhase;e.storageCode=known.storageCode;e.storageCapacity=true;e.capacityExplained=true;}
 return e;
}
let pool, mem = null, saving = 0, turns = null, originTurns = null;
const P = new WeakMap();   // each open database's prepared statements
// the in-memory database's bytes in IndexedDB: saved only by a tab that wrote since (a tab that only read never overwrites them)
const snap = (fn, mode = "readonly") => new Promise((ok, no) => { const o = indexedDB.open(NAME + ".store", 1); o.onupgradeneeded = () => o.result.createObjectStore("snap"); o.onerror = () => no(o.error);
  o.onsuccess = () => { const t = o.result.transaction("snap", mode), q = fn(t.objectStore("snap")); t.oncomplete = () => { o.result.close(); ok(q.result); }; t.onerror = t.onabort = () => { o.result.close(); no(t.error); }; }; });
const save = () => { if (!saving) return; clearTimeout(saving); saving = 0; return snap(s => s.put(S.capi.sqlite3_js_db_export(mem), FILE), "readwrite").catch(() => {}); };
// opfs: false where the page has no private file system, and on the page (the file system needs a worker). (preserveOnInitFailure: a failed start must never delete the
// database, which SQLite's default would do; the wait for the lock has a limit, so a tab frozen while holding it can't hang this one)
const BLOCKED = "this browser has WebAssembly turned off, which TaskIAP's database runs on. In Edge that is Enhanced Security Mode: click the lock in the address bar, turn off enhanced security for this site, and reload.";
export async function open(opfs, bootstrap) {
  // Edge's Enhanced Security Mode (and some locked-down browsers) turn WebAssembly off, which SQLite runs on: one plain sentence, not the loader's
  try { if (typeof WebAssembly === "undefined") throw new Error("no WebAssembly"); S = await (await import("../../engine/vendor/sqlite/sqlite3.js")).default({ print: () => {}, printErr: () => {} }); }
  catch (e) { throw new Error(/WebAssembly|Wasm/i.test(e.message || e) ? BLOCKED : `SQLite could not load: ${e.message || e}`); }
  let persistent = false, existingPool = false;
  if(opfs)try{await (await navigator.storage.getDirectory()).getDirectoryHandle("."+NAME);existingPool=true}catch{}
  try { if (!opfs) throw new Error("this browser has no private file system (OPFS)"); if (!navigator.locks) throw new Error("this browser has no Web Locks");
    // a tab opening asks whoever holds the store to let go, as a turn does, and keeps asking while it waits: a busy tab
    // (CORE refining its forecast) otherwise keeps it past the wait, and this tab would start on an empty copy in memory
    const ask = new BroadcastChannel(NAME + ".store.turn"), nag = setInterval(() => ask.postMessage(0), 500); ask.postMessage(0);
    pool = await navigator.locks.request(NAME + ".store", { signal: AbortSignal.timeout(30000) }, () => withOriginPoolLease(navigator.locks, async () => {
      // Vendor SAH initialization may truncate malformed metadata. Check only
      // existing header sectors before installing the VFS; the write lock
      // is already held. No database payload is read and nothing is created.
      let entries;
      const p = await retryPoolAcquisition(async attempt=>{
        try{entries=await readPoolEntries(navigator.storage,{allowMissing:true,poolName:NAME});if(entries!==null)existingPool=true;guardPoolMetadata(entries)}
        catch(e){if(!storageUnavailable(e))existingPool=true;throw storageError(e,"validating existing private-file metadata")}
        // A rejected vendor init is cached. Its preserve option releases partial
        // handles without deleting files; only a bounded transient retry may
        // reinitialise that rejected VFS. Bootstrap runs once, below.
        try{return await S.installOpfsSAHPoolVfs({name:NAME,initialCapacity:4,preserveOnInitFailure:true,forceReinitIfPreviouslyFailed:attempt>0})}
        catch(e){throw storageError(e,"acquiring private-file handles")}
      });
      existingPool=true; // successfully acquired the actual project VFS; do not fall back to another database after this point
      // Dedicated portfolios may contain a large seed. Build in memory and
      // import under this lock rather than performing thousands of OPFS VFS
      // writes during one transaction. Repair an interrupted first launch only
      // if the readable file is positively proven empty of records/history.
      if(workspace===MINING||workspace===TRAIL){
        existingPool=true;  // installation created/attached the actual store
        try { await bootstrapDedicatedPool(p,S,workspace,entries); }
        catch(e){try{p.pauseVfs()}catch{}throw storageError(e,"initializing the isolated project database")}
      } else if(bootstrap && !p.getFileNames().length) {
        let initial, importing=false;
        try { initial=new S.oo1.DB(':memory:'); ready(initial); bootstrap(initial);
          const bytes=S.capi.sqlite3_js_db_export(initial);
          if(!p.getFileNames().length){
            importing=true;
            await importPreparedProject(p,'/'+FILE,bytes);
          }
        } catch(e) {
          // A persistent import may have partially written a file. Never
          // attempt ordinary initialization or memory fallback after it fails.
          if(importing||isStorageCapacityError(e)){existingPool=true;try{p.pauseVfs()}catch{}throw storageError(e,"initializing the project database")}
          console.warn('Initial project preparation unavailable; using ordinary initialization.',e.message)
        }
        finally { initial?.close() }
      }
      p.pauseVfs(); return p; })).finally(() => { clearInterval(nag); ask.close(); });
    turns = new BroadcastChannel(NAME + ".store.turn"); turns.onmessage = () => { asked = true; letGo(); }; originTurns=new BroadcastChannel(ORIGIN_POOL_CHANNEL);originTurns.onmessage=()=>{asked=true;letGo()}; persistent = true; } catch (e) {
    // A timed-out opener cannot determine whether the other tab created the
    // persistent pool after the initial probe. Never fall back on lock failure.
    if(e.name==="TimeoutError"||e.name==="AbortError")throw new Error("The local project store is busy in another tab. No records were reset. Close other project tabs and reload.",{cause:e});
    if(isStorageCapacityError(e))throw storageError(e,"opening project storage");
    if(existingPool||transientSAH(e))throw new Error("Existing project store could not be opened: "+(e.message||e)+". No records were reset. Close other tabs and reload.",{cause:e});
    why = `${e.name && e.name !== "Error" ? e.name + ": " : ""}${e.message || e}`;
  }
  if (persistent) { try{if(workspace===TRAIL)await seedTrailIfEmpty(true);else if(workspace===MINING)await seedMiningIfEmpty(true);else await upgradeDepthWhenNeeded()}catch(e){throw storageError(e,"checking or upgrading existing project data")} return; }
  mem = new S.oo1.DB(":memory:"); const b = await snap(s => s.get(FILE)).catch(() => null);
  if (b) try { mem.checkRc(S.capi.sqlite3_deserialize(mem.pointer, "main", S.wasm.allocFromTypedArray(b), b.length, b.length, S.capi.SQLITE_DESERIALIZE_FREEONCLOSE | S.capi.SQLITE_DESERIALIZE_RESIZEABLE)); }
  catch(e){mem.close();mem=null;throw new Error("Existing local database copy could not be read: "+(e.message||e)+". No records were reset.",{cause:e});}
  try{ready(mem);if(workspace===TRAIL)await seedTrailIfEmpty();else if(workspace===MINING)await seedMiningIfEmpty();else await upgradeDepthWhenNeeded()}catch(e){throw storageError(e,"checking the saved memory database",mem)}
}
// Only admit a readable, intact schema-only file with absolutely no
// record/history/event rows, unknown objects, or residual search data. This
// deliberately refuses user/native app tables, even if they appear empty.
export function isEmptyProjectFile(db,reference){
 if(db.selectValue("pragma quick_check(1)")!=="ok")return false;
 const expected=new Map(reference.selectArrays("select name,sql from sqlite_schema where name not like 'sqlite_%' order by name"));
 const actual=db.selectArrays("select name,sql from sqlite_schema where name not like 'sqlite_%' order by name");
 if(actual.some(([name,sql])=>!expected.has(name)||expected.get(name)!==sql))return false;
 const names=new Set(actual.map(([name])=>name));
 for(const table of ['records','changes','events','now','search'])if(names.has(table)&&db.selectValue(`select 1 from "${table}" limit 1`))return false;
 return true;
}
export async function bootstrapDedicatedPool(p,sqlite=S,kind=workspace,entries=null,storage=globalThis.navigator?.storage){
 const files=p.getFileNames();
 if(files.length&&!(files.length===1&&files[0]==='/'+FILE))return false;
 // An untouched initialized schema is far smaller than 1 MiB. Do not copy
 // a substantial existing project database merely to rule out reseeding.
 if(entries?.some(e=>e.path==='/'+FILE&&e.payload>1024*1024))return false;
 let initial,prior,existingBytes=0;
 try{
  initial=new sqlite.oo1.DB(':memory:');ready(initial);
  if(files.length){
   // No writes to existing file until a read-only RAM copy has passed the
   // check. Any unknown metadata, unreadability or history is left intact.
   const bytes=p.exportFile('/'+FILE);existingBytes=bytes.byteLength;
   prior=new sqlite.oo1.DB(':memory:');
   prior.checkRc(sqlite.capi.sqlite3_deserialize(prior.pointer,'main',sqlite.wasm.allocFromTypedArray(bytes),bytes.length,bytes.length,sqlite.capi.SQLITE_DESERIALIZE_FREEONCLOSE|sqlite.capi.SQLITE_DESERIALIZE_READONLY));
   for(const [name,f] of Object.entries(SQL_FUNCTIONS))prior.createFunction({name,xFunc:(_cx,...args)=>f(...args),arity:-1,deterministic:true,innocuous:true});
   if(!isEmptyProjectFile(prior,initial))return false;
  }
  const trail=kind===TRAIL, demo=trail?await import('../demo/cedar-creek-trail/data.js'):await import('../demo/longlac-camp/data.js');
  const rows=trail?demo.trailSeedRows():demo.campSeedRows();
  OPS.write(initial,seedPayload(rows,trail?demo.trailPast:demo.campPast));
  if(initial.selectValue('select count(*) from records')!==rows.length||initial.selectValue("select id from records where kind='projects'")!==kind||initial.selectValue('pragma quick_check(1)')!=='ok')throw Error("Prepared project seed failed validation.");
  const bytes=sqlite.capi.sqlite3_js_db_export(initial);
  await importPreparedProject(p,'/'+FILE,bytes,existingBytes,storage);
  return true;
 }finally{prior?.close();initial?.close()}
}
// once a database is open: its schema, functions and index, and the writes' statements prepared (finalized as it closes)
async function seedTrailIfEmpty(expectSeeded=false){
 const demo=await import('../demo/cedar-creek-trail/data.js');
 const result=await withDb(db=>{
  if(db.selectValue("select 1 from records limit 1")){
   const projects=db.selectValues("select id from records where kind='projects'");
   if(projects.length!==1||projects[0]!==TRAIL)throw Error("Trail storage identity mismatch; no data was reset.");
   return 0;
  }
  if(expectSeeded||db.selectValue("select 1 from changes limit 1"))throw Error("Trail store is empty but first initialization could not be verified; automatic seed refused.");
  const rows=demo.trailSeedRows();return OPS.write(db,seedPayload(rows,demo.trailPast));
 });
 if(result)wrote();
}
async function seedMiningIfEmpty(expectSeeded=false){
 const demo=await import('../demo/longlac-camp/data.js');
 let result;
 try{result=await withDb(db=>{const exists=db.selectValue("select 1 from records limit 1");if(exists){
  const project=db.selectValue("select id from records where kind='projects' limit 1");
  if(project!==MINING)throw Error("Project storage identity mismatch; no data was reset.");
  const version=db.selectValue("select data->>'version' from records where kind='meta' and id='kinds'");
  if(version===10)return applyCampDetailUpgrade(db,demo);
  return 0;
 }
 if(expectSeeded||db.selectValue("select 1 from changes limit 1"))throw Error("Project store is empty but first initialization could not be verified; automatic seed refused.");
 const rows=demo.campSeedRows();
 return OPS.write(db,seedPayload(rows,demo.campPast));
 })}catch(error){
  if(error?.rollbackFailed||String(error?.message||'').includes('identity mismatch'))throw error;
  // Do not turn an optional data enrichment into a failed project startup.
  // A fresh store still fails if no canonical records were seeded.
  await withDb(db=>deferStartupUpgrade(db,error,'Boreal Ridge model detail'));
  return;
 }
 if(result){wrote();if(typeof BroadcastChannel==='function'){const c=new BroadcastChannel(NAME+'.store');c.postMessage({changed:['meta','model-elements','components','activities','field-reports','messages']});c.close()}}
}
export function applyCampDetailUpgrade(db,demo){
 return atomic(db,()=>{
  const raw=db.selectValue("select data from records where kind='meta' and id='kinds'");
  if(!raw)return null;const meta=JSON.parse(raw);
  if(meta.version!==10||meta.workspace!==MINING||!db.selectValue("select 1 from records where kind='projects' and id=?",[MINING]))return null;
  const current=db.selectArrays("select kind,id,data,pos from records"),history=db.selectArrays("select distinct kind,id from changes");
  const {added,updated,blocked,version}=demo.campUpgradePlan(current,history);
  const list=[...new Set([...(meta.list||[]),...added.map(([k])=>k)])],rows=xs=>xs.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]);
  db.exec("insert into now values(null,-1)");
  keep(db,rows(added),[],null,null,null,"add");
  keep(db,[...rows(updated),["meta","kinds",JSON.stringify({...meta,list,version,borealDetail:{added:added.length,updated:updated.length,withheldWorkfaces:blocked.length}}),0]],[],null,null,null,"normal");
  db.exec("delete from now where event is null and depth=-1");
  db.exec({sql:"insert into events(kind,data) values ('seeded',json_object('records',?,'upgrade',1))",bind:[added.length+updated.length]});
  return {added:added.length,updated:updated.length,withheldWorkfaces:blocked.length};
 });
}
const HOT = { put: "insert or replace into records values(?,?,?,?)", log: "insert into changes(at,kind,id,data,who,turn) values(?,?,?,?,?,?)", del: "delete from records where kind=? and id=?",
  unfind: `delete from search where search match ? and ${KEYS}`, unkey: `delete from search where ${KEYS}`, find: INDEX(KEYS) };
export const ready = db => { if (db.selectValue("select 1 from sqlite_master where name = 'changes'")) LOGGED(db); db.exec(SCHEMA); withGis(db); if(!db.selectValue("select 1 from search limit 1"))db.exec(INDEX("1")); const p = {}; for (const k in HOT) p[k] = db.prepare(HOT[k]); P.set(db, p); };
const step = (db, k, ...a) => {
 const st = P.get(db)[k];
 try { st.bind(a).step(); } catch(e) { const failure=storageError(e,"SQLite record or index write",db);try{st.reset()}catch{} throw failure; }
 st.reset();
};
// SQLite may automatically roll back an entire transaction (e.g. RAISE(ROLLBACK),
// I/O errors, or storage limits). The OO1 convenience helper blindly rolls back
// again and replaces the real error with "no transaction is active". Keep the
// first error and never restore/seed over an existing file because a write failed.
export function atomic(db,fn){
 db.exec("begin immediate");
 try{const result=fn(db);db.exec("commit");return result}
 catch(error){
  error=storageError(error,"SQLite transaction",db);
  try{
   if(!S?.capi?.sqlite3_get_autocommit||!S.capi.sqlite3_get_autocommit(db.pointer))db.exec("rollback");
  }catch(cleanup){
   if(!/no transaction is active/i.test(cleanup?.message||"")){
    // The original error is still the one reported. A failed rollback must
    // not be treated as a safe migration failure.
    if(error&&typeof error==="object")error.rollbackFailed=cleanup;
    console.warn("SQLite cleanup also failed:",cleanup?.message||cleanup);
   }
  }
  throw error;
 }
}
// Seed only a truly empty project store in bounded SQLite batches. History
// order, R-tree triggers, complete FTS and the single seeded event are unchanged.
function seedEmpty(db, put, past, who) {
 // The four secondary B-trees are built in sorted bulk passes on this empty
 // database, not maintained row by row. Transaction rollback restores them on failure.
 db.exec("drop index if exists records_by_position; drop index if exists records_by_id; drop index if exists records_by_project; drop index if exists changes_by_record");
 const batch=(rows,sql,project=x=>x)=>{let group=[];for(const row of rows){const value=project(row);if(value===null)continue;group.push(value);if(group.length===512){db.exec({sql,bind:[JSON.stringify(group)]});group=[]}}if(group.length)db.exec({sql,bind:[JSON.stringify(group)]})};
 const log="insert into changes(at,kind,id,data,who,turn) select value->>0,value->>1,value->>2,value->>3,value->>4,null from json_each(?) order by cast(key as integer)";
 batch(past,log);
 const logged=new Set(past.map(([,k,id])=>k+" "+id)),at=Date.now();
 batch(put,"insert or replace into records select value->>0,value->>1,value->>2,value->>3 from json_each(?) order by cast(key as integer)",([k,id,data,pos])=>[k,id,pos||0,data]);
 batch(put,log,([k,id,data])=>logged.has(k+" "+id)?null:[at,k,id,data,who]);
 db.exec("create index records_by_position on records(kind,pos); create index records_by_id on records(id); create index records_by_project on records(kind,json_extract(data,'$.project'),pos); create index changes_by_record on changes(kind,id,n)");
 db.exec(INDEX("1"));
}

// OPFS: the first operation takes the lock (asking the tab that has it, on a channel), wakes the file pool and opens the
// database; it stays open for the next ones. This tab lets go (closes, puts the pool to sleep, frees the lock) a quarter
// second after its last operation, or as soon as none is in hand (busy) once another tab has asked.
let held = null, now = null, idle = 0, asked = false, busy = 0;
const letGo = () => {
 const s=now;if(busy||!s)return;now=held=null;asked=false;clearTimeout(idle);
 // Never strand the inter-tab lock if close/pause reports an I/O problem.
 try{s.db.close()}catch(e){console.warn("Closing project SQLite:",e.message)}
 try{pool.pauseVfs()}catch(e){console.warn("Pausing project SQLite:",e.message)}
 finally{s.done()}
};
const take = () => held || (turns.postMessage(0), askForPoolRelease(), held = new Promise((ok,no)=>{
 navigator.locks.request(NAME+".store",{signal:AbortSignal.timeout(30000)},()=>withOriginPoolLease(navigator.locks,()=>new Promise(async done=>{
  let db=null,phase="validating existing private-file metadata";
  try{
   // unpauseVfs reacquires the same SAH pool and has the same malformed-
   // header cleanup behaviour as initial installation. Recheck only on an
   // actual lock reacquisition, never while a database handle is held.
   await retryPoolAcquisition(async()=>{phase="validating existing private-file metadata";guardPoolMetadata(await readPoolEntries(navigator.storage,{poolName:NAME}));phase="acquiring existing private-file handles";await pool.unpauseVfs()});
   phase="opening SQLite project file";db=new pool.OpfsSAHPoolDb("/"+FILE);
   phase="checking project schema and search index";ready(db);ok(now={db,done})
  }
  catch(e){const failure=storageError(e,phase,db);held=null;try{db?.close()}catch{}try{pool.pauseVfs()}catch{}done();no(failure)}
 }))).catch(e=>{held=null;no(new Error("Could not acquire the existing project store: "+(e.message||e)+". Close other tabs and reload.",{cause:e}))});
}));
export const withDb = fn => mem ? Promise.resolve().then(() => fn(mem)) : (busy++, take()).then(({ db }) => fn(db))
  .finally(() => { busy--; clearTimeout(idle); if (asked) letGo(); else idle = setTimeout(letGo, 250); });
// records written and logged, and the index kept in step: inside a transaction already open (a write here, or a 2.0 turn's)
export function keep(db, put = [], del = [], who = null, turn = null, logged = null, indexMode = "normal") { workspaceWriteGuard(workspace,put,del); const at = Date.now();   // logged: the kinds and ids whose versions are in the log already (the demonstration's past)
  for (const [k, id, d, pos] of put) { step(db, "put", k, id, pos || 0, d); if (!logged?.has(k + " " + id)) step(db, "log", at, k, id, d, who, turn); }
  for (const [k, id] of del) { step(db, "del", k, id); step(db, "log", at, k, id, null, who, turn); }
  // the index in step: these records' rows found through the index by their ids' words (unless an id has none), then made again
  // (a model's derived rows, model-*, are never in the index, so they skip this: a big model writes thousands at once)
  if(indexMode==="fresh"){db.exec(INDEX("1"));return put.length+del.length;}
  const kept = [...put, ...del].filter(([k]) => !String(k).startsWith("model-"));
  const batchSize=indexMode==="add"?512:128;
  for(let i=0;i<kept.length;i+=batchSize){
    const batch=kept.slice(i,i+batchSize),ids=batch.map(([,id])=>String(id)),keys=JSON.stringify(batch.map(([k,id])=>[k,id])),byWords=ids.every(id=>/[\p{L}\p{N}]/u.test(id));
    if(indexMode==="add"){step(db,"find",keys);continue;}
    if(byWords)step(db,"unfind",`id: (${ids.map(id=>`"${id.replace(/"/g,'""')}"`).join(" OR ")})`,keys);else step(db,"unkey",keys);
    step(db,"find",keys);
  }
  return put.length + del.length;
}
// Upgrade existing stock v7/v8 demonstrations once, even if the person has
// edited it. Only new deterministic detail IDs are added; every existing
// record and historical deletion remains untouched. One transaction, one
// seeded event, not thousands of changed turns. Used by both native/Sprout and
// standalone app stores before any reads. A different project's store is left alone.
export function applyDepthUpgrade(db, demo) {
 return atomic(db,()=>{
  const row=db.selectValue("select data from records where kind='meta' and id='kinds'");
  if(!row)return null;const meta=JSON.parse(row);
  if(![demo.COMPACT_DEMO_VERSION,demo.DEPTH_DEMO_VERSION,demo.DELIVERABLE_DEMO_VERSION].includes(meta.version)||!db.selectValue("select 1 from records where kind='projects' and id=?", [demo.PROJECT]))return null;
  const have=db.selectArrays("select kind,id,case when kind in ('model-sites','model-elements','components','activities','wbs') then data else null end from records"),history=db.selectArrays("select distinct kind,id from changes");
  const from=meta.version;
  const prior=from===demo.DELIVERABLE_DEMO_VERSION?[]:demo.depthUpgradeRows(have,history,from===demo.DEPTH_DEMO_VERSION?{onlyKinds:["deliverables"]}:{});
  const design=demo.designUpgradeRows([...have,...prior],history);
  const extra=[...prior,...design];
  const list=[...new Set([...(meta.list||[]),...extra.map(([k])=>k)])];
  const upgraded={...meta,list,version:demo.DEMO_VERSION,...(from===demo.COMPACT_DEMO_VERSION?{detailSeed:{added:prior.length,from}}:from===demo.DEPTH_DEMO_VERSION?{deliverableSeed:{added:prior.length,from}}:{}),designSeed:{added:design.length,from}};
  db.exec("insert into now values(null,-1)");
  keep(db,[...extra.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]),["meta","kinds",JSON.stringify(upgraded),0]],[],null,null,null,"add");
  db.exec("delete from now where event is null and depth=-1");
  db.exec({sql:"insert into events(kind,data) values ('seeded',json_object('records',?,'upgrade',1))",bind:[extra.length]});
  return {added:extra.length,kinds:[...new Set(extra.map(([k])=>k))]};
 });
}
// Optional additive upgrades (including old app/page versions and org
// examples) must not suspend an intact established store. We only continue
// after checking the actual database, not after merely swallowing an error.
export function deferStartupUpgrade(db,error,label){
 if(error?.rollbackFailed)throw error;
 try{
  if(S?.capi?.sqlite3_get_autocommit&&!S.capi.sqlite3_get_autocommit(db.pointer))throw error;
  if(db.selectValue("pragma quick_check(1)")!=="ok"||!db.selectValue("select 1 from records limit 1"))throw error;
 }catch{throw error}
 const warning=label+" could not be added: "+(error?.message||String(error))+". Your existing project records have been kept. Reload to retry.";
 migrationWarning=migrationWarning?migrationWarning+" "+warning:warning;
 console.warn(warning);
}
async function upgradeDepthWhenNeeded(){
 const needs=await withDb(db=>db.selectValue("select 1 from records where kind='meta' and id='kinds' and cast(data->>'version' as integer) in (7,8,9)"));
 if(!needs)return;
 const demo=await import("../demo/demo.js");
 let result;
 try{result=await withDb(db=>applyDepthUpgrade(db,demo))}
 catch(error){
  // An additive demonstration update is not required to open an older store.
  // Recheck the existing database after rollback; an unreadable store or an
  // uncertain rollback remains a hard error, with its original diagnostic.
  if(error?.rollbackFailed)throw error;
  try{await withDb(db=>deferStartupUpgrade(db,error,"New demonstration details"))}
  catch{throw error}
  return;
 }
 if(result){wrote();if(typeof BroadcastChannel==="function"){const c=new BroadcastChannel(NAME+".store");c.postMessage({changed:[...result.kinds,"meta"]});c.close()}}
}
export const write = (db, arg) => OPS.write(db, arg), search = (db, arg) => OPS.search(db, arg), clear = db => OPS.clear(db);   // for 2.0's host, holding the database already
// what a person typed, as an FTS5 query: each word a prefix (cran finds cranes; rfi-004 finds it), "quoted phrases" kept, OR
// and NOT as typed; plain, every word is a term
const fts = (q, plain) => (String(q).match(/"[^"]*"?|[^\s"]+/g) || []).map(w => [w, w.replace(/"/g, "").trim()]).filter(([w, t]) => t)
  .map(([w, t]) => !plain && /^(OR|NOT)$/.test(w) ? w : `"${t}"` + (!plain && w[0] === '"' ? "" : "*")).join(" ");
// an opened file: kept here, copied into SQLite's memory read-only for each query people run (freed when it closes)
let F = null;
const withFile = db => { if (!F) return; db.exec("attach ':memory:' as file");
  if (S.capi.sqlite3_deserialize(db.pointer, "file", S.wasm.allocFromTypedArray(F), F.length, F.length, 1 | 4)) { unfile(db); throw new Error("SQLite couldn't open the file"); } };   // free on close | read-only
const unfile = db => { if (db.selectValue("select count(*) from pragma_database_list where name = 'file'")) db.exec("detach file"); };
const read = (db, sql) => { let st = null, out = { columns: [], rows: [] };
  db.exec({ sql, rowMode: "array", callback: (row, s) => { if (s !== st) { st = s; out = { columns: s.getColumnNames(), rows: [] }; } if (out.rows.length < 200000) out.rows.push(row); } }); return out; };
// SQLite's authorizer, rather than a text filter or a writable PRAGMA, is
// the boundary for user SQL. A query cannot turn query_only off or escape
// the savepoint. Preview edits may touch the existing temporary tables only.
const READ_PRAGMAS = new Set(['table_info','table_xinfo','index_info','index_xinfo','index_list','foreign_key_list',
  'database_list','data_version','compile_options','encoding','page_count','page_size','freelist_count','integrity_check','quick_check','schema_version','user_version','application_id','query_only']);
const PRAGMA_ARG = new Set(['table_info','table_xinfo','index_info','index_xinfo','index_list','foreign_key_list','integrity_check','quick_check']);
const sqlAuthorizer = (mode, _ctx, op, name, arg, at) => {
  if ([20,21,31,33].includes(op)) return 0; // read, select, function, recursive CTE
  if (op===19) return READ_PRAGMAS.has(name?.toLowerCase()) && (!arg || PRAGMA_ARG.has(name?.toLowerCase())) ? 0 : 1;
  if (mode && at==='temp' && [9,18,23].includes(op)) return 0; // delete, insert, update
  if (mode==='prelude' && at==='temp' && [3,4,5,6,12,13,14,15].includes(op)) return 0; // create/drop temporary schema
  return 1; // no transaction, savepoint, attach, DDL or unknown operation
};
export function userSql(db, { prelude, pbind, sql, dry }, sqlite = S, budgetMs = 5000) {
    withFile(db); db.exec("savepoint q");
    const auth = mode => sqlite.capi.sqlite3_set_authorizer(db.pointer, (...args) => sqlAuthorizer(mode, ...args), 0);
    const reset = () => sqlite.capi.sqlite3_set_authorizer(db.pointer, 0, 0);
    const deadline = performance.now() + budgetMs;
    let timedOut = false;
    sqlite.capi.sqlite3_progress_handler(db.pointer, 10000, () => performance.now() > deadline ? (timedOut = true, 1) : 0, 0);
    try {
      if (prelude) { auth('prelude'); try { db.exec({ sql: prelude, bind: pbind }); } finally { reset(); } }
      if (!dry) { db.exec("pragma query_only = 1"); auth(false); try { return read(db, sql); } finally { reset(); } }
      if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(dry)) throw new Error('Invalid preview table name');
      const was = db.selectArrays(`select rowid, id from temp.${dry}`);
      auth('dry'); try { db.exec(sql); } finally { reset(); }
      return { ...read(db, `select rowid, * from temp.${dry}`), was };
    } catch (e) { if (timedOut) throw new Error("SQL preview timed out. Narrow your filters or use a smaller result."); throw e; }
    finally { sqlite.capi.sqlite3_progress_handler(db.pointer, 0, 0, 0); reset(); db.exec("pragma query_only = 0; rollback to q; release q"); unfile(db); }
  }
const OPS = {
  all: db => db.selectArrays("select kind, data from records order by kind, pos"),
  // put: [[kind, id, json, pos]] (pos: its place in its list); del: [[kind, id]]; who: the person; each written and logged in one transaction
  // (seed: the demonstration, written once when there's nothing yet, meta included: one event, seeded, for all of it; past:
  // its versions, [at, kind, id, json, who], logged first in their order, the last of each the record: demo.js)
  // (the events a write queues are done at once when no 2.0 page listens for changes, so CORE's own writes don't pile up;
  // an open 2.0 page hears the write on the store's channel instead)
  write: (db, { put = [], del = [], who = null, seed = false, past = [], expectedRevision = null }) => atomic(db,() => { workspaceWriteGuard(workspace,put,del); if (expectedRevision !== null && (!Number.isSafeInteger(expectedRevision) || expectedRevision !== Number(db.selectValue("select coalesce(max(n), 0) from changes")))) throw new Error("Project records changed since preview."); if (!seed) { const from = db.selectValue("select coalesce(max(id), 0) from events"), n = keep(db, put, del, who);
      if (!db.selectValue("select 1 from sqlite_master where name = 'listeners'") || !db.selectValue("select 1 from listeners where kind = 'changed'")) db.exec({ sql: "update events set state = 'done' where id > ? and kind = 'changed' and state = 'waiting'", bind: [from] });
      return n; }
    if (db.selectValue("select 1 from records limit 1")) return 0; // any existing records belong to the browser, not the seed
    if((workspace===MINING||workspace===TRAIL)&&db.selectValue("select 1 from changes limit 1"))throw Error("Existing change history; automatic seed refused.");
    const empty=!db.selectValue("select 1 from search limit 1");
    db.exec("insert into now values (null, -1)");
    if(empty&&!del.length)seedEmpty(db,put,past,who);
    else { for (const [at,k,id,d,by] of past) step(db,"log",at,k,id,d,by,null);
      keep(db,put,del,who,null,new Set(past.map(([,k,id])=>k+" "+id)),empty?"fresh":"normal"); }
    db.exec("delete from now where event is null and depth=-1");
    db.exec({ sql: "insert into events(kind, data) values ('seeded', json_object('records', ?))", bind: [put.length] }); return put.length; }),
  clear: db => db.exec("delete from records; delete from changes; delete from search;"),
  // what a person typed (q), ranked (the id and title count ten times the rest), each with a snippet whose matched words sit between
  // \u0002 and \u0003; limited to some kinds, and to records with no project or one of the projects given, when asked; as an
  // FTS5 query (fts), else, where FTS5 refuses it (NOT on its own), every word plainly
  search: (db, { q, kinds, project, limit = 40 }) => { if (!fts(q, true)) return []; const hits = q => db.selectObjects(`select kind, id, title, snippet(search, 4, char(2), char(3), '…', 12) snip from search
    where search match $q and ($k is null or kind in (select value from json_each($k))) and ($p is null or coalesce(project, '') = '' or project in (select value from json_each($p)))
    order by bm25(search, 0, 10, 0, 10, 1) limit $n`, { $q: q, $k: kinds, $p: project, $n: limit });
    try { return hits(fts(q)); } catch (e) { try { return hits(fts(q, true)); } catch (x) { return []; } } },
  query: (db, { sql, bind }) => db.selectObjects(sql, bind),
  // SQL for people: an opened file attached read-only as file, a prelude (temporary views, a links table bound to
  // pbind), then the query with writing switched off; the last statement that returned rows is the result. With dry
  // (a list the prelude made a temporary table), the query may write to temporary tables and nothing else (the
  // authorizer refuses the rest); that table as it ends up comes back, with was (each row's rowid and id before).
  // (Inside a savepoint rolled back after, the file detached, so a database kept open in memory is as it was.)
  sql: userSql,
  // the database file as kept, to save
  file: db => mem ? S.capi.sqlite3_js_db_export(mem) : pool.exportFile("/" + FILE),
  // a file (its bytes) to attach read-only as file to people's SQL from now on, or none (null); its tables
  attach: (db, { bytes }) => { F = bytes || null; if (!F) return [];
    try { withFile(db); return db.selectArrays("select name from file.sqlite_schema where type in ('table', 'view') and name not like 'sqlite!_%' escape '!' order by name").map(([name]) =>
      ({ name, cols: db.selectObjects("select name, type from pragma_table_info(?, 'file')", [name]), rows: db.selectValue(`select count(*) from file."${name.replace(/"/g, '""')}"`) })); }
    catch (e) { F = null; throw e; } finally { unfile(db); } },
};
// an operation; in memory, a write is saved a second later (save: the page is hidden: saved now in memory, and on OPFS
// the database let go as soon as no operation is in hand, so a tab frozen in the background never sits on the lock)
export const run = async (op, arg) => { if (op === "save") { asked = true; letGo(); return save(); } const r = await withDb(db => OPS[op](db, arg));
  if (op === "write" || op === "clear") wrote(); return r; };
// something was written (here, or by a 2.0 turn through withDb and keep): in memory, the copy is saved a second later
export const wrote = () => { if (mem) { clearTimeout(saving); saving = setTimeout(save, 1000); } };
// (only as a worker of its own: 2.0's worker imports this module and answers its own messages)
if (typeof WorkerGlobalScope === "function" && self instanceof WorkerGlobalScope && self.location.href === import.meta.url)
  onmessage = async ({ data: { id, op, arg } }) => { try { postMessage({ id, r: op === "open" ? (await open(arg), [S.version.libVersion, why, migrationWarning]) : await run(op, arg) }); } catch (e) { postMessage({ id, error: `${e && e.name && e.name !== "Error" ? e.name + ": " : ""}${(e && e.message) || e}` }); } };
