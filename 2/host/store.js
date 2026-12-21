// 2.0's store for its pages that run outside the host (budget, metrics, the atlas, SQLite…): copied from the engine's
// (engine/store.js) on 13DEC2026, over 2.0's own database (store-worker.js beside it; decision 105).
// What a page reads 2.0's records from and writes them to. SQLite (store-worker.js) in a worker,
// in the browser's private file system, or in memory where it has none or a worker can't start (lasting is then false:
// each tab has its own copy, saved to IndexedDB). Tabs hear each other's writes on a BroadcastChannel.
//   await load()          every record, as { kind: [records] }, or null when nothing is kept yet
//   write(put, del)       put: [[kind, id, record, pos]], del: [[kind, id]]; in order; idle() resolves when all are kept;
//                         the log names the person CORE knows (trust.js); seed(put): the demonstration, written once
//   await list(kind)      one kind's records as kept, or null
//   query(sql, bind)      SQL over records(kind, id, data), changes(n, at, kind, id, data) and search (FTS5)
//   sql(sql, prelude)     the same, for people: read-only, after a prelude of temporary views; file() the database;
//                         attach(bytes) a .sqlite file to read beside it
//   search(q, options)    ranked records matching what a person typed, each { kind, id, title, snip }
//   clear()               forget everything kept (resetting the demo)
import { me } from "../../engine/trust.js";
import {seedPayload} from "./seed-payload.js";
import {activeWorkspace,storeName,workerURL,MINING,TRAIL} from "./project-workspace.js";
const workspace=activeWorkspace(),NAME=storeName(workspace);
const CLEAR = NAME+".store.clear";
const chan = typeof BroadcastChannel === "function" ? new BroadcastChannel(NAME+".store") : null;
let run = null, n = 0, last = Promise.resolve(); const waiting = new Map(), hears = new Set();
export let version = "", why = "", migrationWarning = "", lasting = true;   // why: what kept SQLite from using the file system (on this screen only)
const opened = (async () => {
  let w, answered=false, timedOut=false, knownStore=false;
  const opfs=!!(navigator.storage && navigator.storage.getDirectory);
  if(opfs)try{await (await navigator.storage.getDirectory()).getDirectoryHandle("."+NAME);knownStore=true}catch{}
  try {
    w=new Worker(workerURL("./store-worker.js?boot=3",import.meta.url,workspace),{type:"module"});
    run=(op,arg)=>new Promise((ok,no)=>{const id=++n;waiting.set(id,{ok,no});w.postMessage({id,op,arg})});
    w.onmessage=({data})=>{const p=waiting.get(data.id);if(!p)return;waiting.delete(data.id);data.error?p.no(new Error(data.error)):p.ok(data.r)};
    [version,why,migrationWarning]=await new Promise((ok,no)=>{
      // A legacy project's additive upgrade can take longer than cold startup.
      // Do not silently open a fresh, disconnected copy when its real worker is busy.
      const timer=setTimeout(()=>{timedOut=true;no(new Error("SQLite is still opening the project store. No records were reset; reload after it finishes."))},120000);
      w.onerror=e=>{clearTimeout(timer);no(new Error(e.message||"the worker failed to load"))};
      run("open",opfs).then(r=>{answered=true;clearTimeout(timer);ok(r)},e=>{answered=true;clearTimeout(timer);no(e)});
    });
  }catch(e){
    // A real database error or an existing/possibly still-opening OPFS store is
    // not a reason to seed a separate memory store and hide the failure.
    if(knownStore||answered||timedOut){if(!timedOut)w?.terminate();throw e}
    w?.terminate();
    const E=await import(workerURL("./store-worker.js?boot=3",import.meta.url,workspace).href);await E.open(false);version=E.S.version.libVersion;why=`SQLite runs on this page: a worker couldn't start (${e.message||e})`;migrationWarning=E.migrationWarning;run=E.run;
  }
  lasting = !why;   // as the page is hidden or closed: in memory, kept; on OPFS, the database let go for other tabs
  const release=()=>run("save").catch(()=>{});
  addEventListener("pagehide",release); // iOS may freeze a navigated page before visibilityState changes
  addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")release()});
  if(document.visibilityState==="hidden")release();
})();
opened.catch(() => {});   // (no WebAssembly: CORE says so; the other apps read nothing)
export async function load() {
  await opened;
  if (localStorage.getItem(CLEAR)) { await clear(); localStorage.removeItem(CLEAR); if(workspace===MINING||workspace===TRAIL){await seed([],[]);await idle();} }
  const rows = await run("all"); if (!rows.length) return null;
  const db = {}; for (const [k, d] of rows) (db[k] = db[k] || []).push(JSON.parse(d)); return db;
}
export function write(put = [], del = [], seed = false, past = [], who = me() || null) {   // who: the person named here, unless the caller says (null: nobody, as the demonstration's own additions)
  if (!put.length && !del.length) return last;
  last = last.then(() => opened).then(() => run("write", { put: put.map(([k, id, r, pos]) => [k, id, typeof r === "string" ? r : JSON.stringify(r), pos || 0]), del, who, seed, past })).then(() => chan && chan.postMessage({ changed: [...new Set([...put, ...del].map(x => x[0]))] }), e => console.warn("the store didn't keep a change:", e.message));
  return last;
}
// A reviewed multi-record change is conditional on the exact source revision.
 // SQLite checks the guard inside the same transaction as keep()/TRACE writes.
export function guardedWrite(put, expectedRevision, who) {
  if (!Array.isArray(put) || !put.length || !Number.isSafeInteger(expectedRevision) || !String(who||'').trim()) return Promise.reject(new Error("Reviewed changes, source revision and planner name are required."));
  const pending=last.then(()=>opened).then(()=>run("write",{put:put.map(([k,id,r,pos])=>[k,id,typeof r==="string"?r:JSON.stringify(r),pos||0]),who,expectedRevision})).then(n=>{chan?.postMessage({changed:[...new Set(put.map(x=>x[0]))]});return n});
  last=pending.catch(()=>{});return pending;
}
export const idle = () => last;
// the demonstration (2/demo/demo.js), written in one transaction and heard as one event, when nothing is kept yet, with its past
export const seed = (put, past) => {if(workspace===MINING||workspace===TRAIL){last=last.then(()=>opened).then(async()=>{const d=workspace===TRAIL?await import('../demo/cedar-creek-trail/data.js'):await import('../demo/longlac-camp/data.js');const rows=workspace===TRAIL?d.trailSeedRows():d.campSeedRows();return run('write',seedPayload(rows,workspace===TRAIL?d.trailPast:d.campPast))}).then(()=>chan?.postMessage({changed:['meta','projects']}));return last}return write(put, [], true, past)};
// one kind's records as kept once the writes now pending are done (what a check reads back)
export async function kept(k) { await new Promise(r => setTimeout(r)); await last; return list(k); }
// one kind's records as kept (null when none are), without loading the rest
export async function list(k) { await opened; const r = await run("query", { sql: "select data from records where kind=? order by pos", bind: [k] }); return r.length ? r.map(x => JSON.parse(x.data)) : null; }
// people's SQL, read-only, after a prelude of temporary views, or a dry run of a write to one list (see store-worker.js);
// a .sqlite file's bytes to attach read-only as file (null closes it); the database file, to save
export async function sql(sql, prelude = "", pbind, dry) { await opened; return run("sql", { sql, prelude, pbind, dry }); }
export async function attach(bytes) { await opened; return run("attach", { bytes }); }
export async function file() { await opened; await last; return run("file"); }
export async function query(sql, bind) { await opened; return run("query", { sql, bind }); }
// options: project (an id or a list: records with no project count too), kinds (a list), limit (store-worker.js's search)
export async function search(q, { project, kinds, limit = 40 } = {}) { await opened; await last;
  return run("search", { q, kinds: kinds ? JSON.stringify(kinds) : null, project: project ? JSON.stringify([].concat(project)) : null, limit }).catch(() => []); }
export async function clear() { await opened; await run("clear"); }
// forget everything at the next load, without waiting (a page about to reload, a test between steps)
export const clearSoon = () => { try { localStorage.setItem(CLEAR, "1"); } catch (e) {} };
// another tab wrote: fn(kinds)
export const heard = fn => { hears.add(fn); if (chan && !chan.onmessage) chan.onmessage = ({ data }) => { for (const f of hears) f(data.changed || []); }; return ()=>hears.delete(fn); };
