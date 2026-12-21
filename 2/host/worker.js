// The host's worker, one per tab (a dedicated worker: on iPhone a shared one isn't reliable). It holds Sprout and the
// loop, over 2.0's own store (decision 105; 1.0 keeps its frozen one): SQLite, opened by store-worker.js beside this,
// taken in turn with 2.0's other tabs under its Web Lock (in memory, saved to IndexedDB, where there's no
// private file system). The tab only draws the views it's sent and sends back what people press and type. Pages' source
// is kept in SQLite as versions, only ever added; records are CORE's, in CORE's kinds. One app page runs here; its
// update and draw are Sprout. A turn (one event) is all or nothing: the effects its run sends (`"rfis" save r`, `page
// save`) get their results at once and are held, then carried out in one transaction when the run finishes cleanly.
import {words as searchWords,searchable,matches} from './search-index.js';
import {appSourceURL} from './app-sources.js';
import {destinationFor} from './record-destination.js';
import * as S from '../sprout/compile.js';
import * as E from './store-worker.js';
import {seedPayload} from './seed-payload.js';
import { SCHEMA as LOOP, makeLoop, hash, ready } from './loop.js';
import { library, files } from '../sprout/rings.js';
import { changes } from './changes.js';
import { made } from './colour.js';   // every name a page makes: the editor marks a name nothing makes
import { blocks, edit as blockEdit } from '../sprout/blocks.js';
import { seedRows as hiRows, past as hiPast, orgMissing as hiOrgMissing, PROJECT as HI_PROJECT, DEMO_VERSION as HI_VERSION } from '../demo/demo.js';
import {campSeedRows,campPast,CAMP_DATE,CAMP_PORTFOLIO} from '../demo/longlac-camp/data.js';
import {trailSeedRows,trailPast,TRAIL_DATE,TRAIL_VERSION,TRAIL_PORTFOLIO} from '../demo/cedar-creek-trail/data.js';
import {MINING,TRAIL,storeName,miningNative} from './project-workspace.js';
import { APPS } from '../demo/apps.js';
import { TODAY as HI_TODAY } from '../demo/data.js';
import {CAMP_RICH_VERSION} from '../demo/longlac-camp/rich.js';
const CAMP_WORKER=E.storeWorkspace===MINING,TRAIL_WORKER=E.storeWorkspace===TRAIL, PROJECT=TRAIL_WORKER?TRAIL:CAMP_WORKER?MINING:HI_PROJECT, TODAY=TRAIL_WORKER?TRAIL_DATE:CAMP_WORKER?CAMP_DATE:HI_TODAY, DEMO_VERSION=TRAIL_WORKER?TRAIL_VERSION:CAMP_WORKER?CAMP_RICH_VERSION:HI_VERSION;
const seedRows=TRAIL_WORKER?trailSeedRows:CAMP_WORKER?campSeedRows:hiRows,past=TRAIL_WORKER?trailPast:CAMP_WORKER?campPast:hiPast,orgMissing=CAMP_WORKER||TRAIL_WORKER?()=>[]:hiOrgMissing;
const { RUNAWAY } = S;   // 5 s: a check, a draw or a turn past this never ends, so it is stopped and is an error event. EVENT-LOOP.md rule 16's budgets (100 ms for a response) are recorded, never enforced by stopping: a slow phone must still start a page
let views, db, given = null, where = 'file', why = '', up, NAMES = [], app = null, state, notes = [], loop, live = null, timer = 0, inbox = [], boot = {};
const say = m => postMessage(m);
let t0 = 0, stages = {}, marks = {}; const lap = k => { stages[k] = performance.now() - t0 - Object.values(stages).reduce((a, b) => a + b, 0) };   // how long each stage of start-up took, for 2/lab/perf.html
const mark = k => { if (stages && !(k in marks)) marks[k] = Math.round(performance.now() - t0) };   // and when each finer step ended, ms after the boot (marks.origin: the boot, on the clock all pages share)

// ---- SQLite: the store (store-worker.js); what 2.0 keeps beside the records' tables: pages' versions,
// and the editor's drafts (edits not saved yet, only ever added: a page's draft is its newest row, if that row was made
// from the version now latest and holds a source; Discard adds one with none, and Save makes the version it was made from old)
const SCHEMA = `create table if not exists versions(name text not null, n integer not null, at text not null, origin text not null, source text not null, primary key (name, n)) without rowid;
create trigger if not exists kept1 before update on versions begin select raise(abort, 'versions are only ever added'); end;
create trigger if not exists kept2 before delete on versions begin select raise(abort, 'versions are only ever added'); end;
create table if not exists drafts(name text not null, n integer not null, at text not null, base integer not null, source text, primary key (name, n)) without rowid;
create trigger if not exists drafts_kept1 before update on drafts begin select raise(abort, 'drafts are only ever added'); end;
create trigger if not exists drafts_kept2 before delete on drafts begin select raise(abort, 'drafts are only ever added'); end;
create trigger if not exists version_added after insert on versions begin
  insert into events(kind, data, cause, depth) select 'changed', json_object('kind', 'page', 'id', new.name, 'v', new.n), event, depth + 1 from now;
end;`;
async function open() { await E.open(!!self.navigator?.storage?.getDirectory, initial => {
  // The store checks that the entire OPFS pool is new before invoking this.
  const rows=seedRows(null); mark('seed-rows'); const payload=seedPayload(rows,past); mark('seed-history');
  E.write(initial,payload);mark('seed-sqlite');
}); if (E.why) { where = 'memory'; why = E.why } }
// fn(db) with the store held: the store opens it again after another tab has had it (a new handle each time: its 2.0 tables
// made if they aren't there, an older version's set aside, not lost, loop.js); given: a database of the tests' own
const use = fn => given ? Promise.resolve().then(() => fn(given)) : E.withDb(d => { if (d !== db) { db = d; ready(d, LOOP + '\n' + SCHEMA); loop?.use(d) } return fn(d) });
// the record kinds' fields, as CORE lists them for each app (a page reads every one; "" where a record has none)
const FIELDS = Object.fromEntries(APPS.filter(a => a.data && a.fields).map(a => [a.data, ['id', ...a.fields.map(f => f.k)]]));
Object.assign(FIELDS, { positions: ['id', 'project', 'title', 'reports-to', 'held-by', 'held-from', 'held-to'], grants: ['id', 'from', 'to', 'what', 'project', 'starts', 'ends', 'by', 'note'] });   // the org chart's kinds, 2.0's own (decision 103)
// the demonstration, written once when nothing is kept yet (2/demo/demo.js), as one event
// (a store written before the org chart gets its positions, grants and the company's own people once, as plain additions
// by nobody: nothing it holds is touched; demo.js orgMissing)
const seedOrg = () => {
  const rows=orgMissing(db.selectArrays("select kind,id from records where kind in ('positions','grants','contacts') union select kind,id from changes where kind in ('positions','grants','contacts')"));
  if(rows.length)try{E.write(db,{put:rows.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos])});E.wrote()}
  catch(error){E.deferStartupUpgrade(db,error,"Organization details")}
};
// An existing store is kept over a newer demonstration. Additive migration
// is handled in store-worker, and only explicit Start again clears records.
let stale = false;
const seedDemo = again => {
  const v = db.selectValue("select coalesce(data->>'version', 1) from records where kind = 'meta' and id='kinds'");
  const hasRecords = !!db.selectValue("select 1 from records limit 1");
  stale = !again && hasRecords && v !== undefined && v !== DEMO_VERSION && !!db.selectValue("select 1 from records where kind='projects' and id=?",[PROJECT]);
  // No implicit reset, even if the browser's records have no person edits,
  // no meta row, or a failed/unsupported migration. "Start again" remains an
  // explicit user action; a failed migration never authorizes it.
  if (hasRecords && !again) {
    if(!E.migrationWarning&&db.selectValue("select 1 from records where kind='projects' and id=?",[PROJECT]))return seedOrg();
    return;
  }
  if (again && hasRecords) E.clear(db);
  const rows = seedRows(null); mark('seed-rows'); const payload=seedPayload(rows,past); mark('seed-history'); E.write(db,payload); mark('seed-sqlite'); E.wrote()
};
// The pages 2.0 kept in its own database before 05DEC2026 (pool taskiap-2, /pages.db): their versions copied in, once,
// when this store has none; the old file is left where it is, never deleted, and its made-up records stay in it
async function movePages() {
  if (CAMP_WORKER || TRAIL_WORKER || given || where !== 'file' || await use(d => d.selectValue('select 1 from versions limit 1'))) return;
  let rows = [], codes = [];
  try { await (await navigator.storage.getDirectory()).getDirectoryHandle('.taskiap-2') } catch (e) { return }   // never kept here (its pool's folder isn't there): nothing to move, and no pool made to find that out
  try { const pool = await Promise.race([E.S.installOpfsSAHPoolVfs({ name: 'taskiap-2', preserveOnInitFailure: true }), new Promise((_, no) => setTimeout(() => no(new Error('no answer')), 2000))]);
    try { const b = pool.exportFile('/pages.db'), m = new E.S.oo1.DB(':memory:');
      m.checkRc(E.S.capi.sqlite3_deserialize(m.pointer, 'main', E.S.wasm.allocFromTypedArray(b), b.length, b.length, E.S.capi.SQLITE_DESERIALIZE_FREEONCLOSE | E.S.capi.SQLITE_DESERIALIZE_RESIZEABLE));
      try { rows = m.selectArrays('select name, n, at, origin, source from versions order by name, n'); codes = m.selectArrays('select hash, source from code') } finally { m.close() } }
    finally { pool.pauseVfs() } }
  catch (e) { return }   // no old file (or it couldn't be read): nothing to move
  if(rows.length)try{await use(d=>E.atomic(d,()=>{for(const v of rows)d.exec({sql:'insert or ignore into versions values (?, ?, ?, ?, ?)',bind:v});
    for(const c of codes)d.exec({sql:'insert or ignore into code values (?, ?)',bind:c})}))}
  catch(error){await use(d=>E.deferStartupUpgrade(d,error,"Older saved page versions"));}

}
const M = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' '), two = n => String(n).padStart(2, '0');
const stamp = (d = new Date()) => `${two(d.getDate())}${M[d.getMonth()]}${d.getFullYear()} ${two(d.getHours())}:${two(d.getMinutes())}`;
const latest = name => db.selectObject('select n, at, origin, source from versions where name = ? order by n desc limit 1', [name]);
const draftOf = (name, v) => { const d = db.selectObject('select at, base, source from drafts where name = ? order by n desc limit 1', [name]);
  return d && d.source !== null && d.base === (v?.n ?? 0) && d.source !== v?.source ? { source: d.source, at: d.at } : false };
const names = () => db.selectValues('select distinct name from versions order by name');
function add(name, source, origin = 'edited') {   // only inside a turn's carry: one door
  const n = (latest(name)?.n || 0) + 1, at = stamp(), h = hash(source);
  db.exec({ sql: 'insert into versions values (?, ?, ?, ?, ?)', bind: [name, n, at, origin, source] });
  db.exec({ sql: 'insert or ignore into code values (?, ?)', bind: [h, source] });
  for (const e of requiresOf(source)) db.exec({ sql: 'insert into requires values (?, ?, ?)', bind: [name, h, e] }); return { n, at } }
const requiresOf = src => { try { return S.load(src).items.find(i => i.name === 'requires')?.chain[0]?.c?.items.map(i => i.chain[0]?.s).filter(x => typeof x === 'string') ?? [] } catch (e) { return [] } };   // stored, not enforced

// ---- Running Sprout: within the budget, errors caught (an error stops the run), each effect given its result
const standIn = () => true;   // in a check or a preview, effects are not carried out: each gives true
function quietly(fn, ms = RUNAWAY) {
  try { return [S.within(ms, () => S.deep(fn)), []] } catch (e) { if (!(e instanceof S.Fail)) throw e; return [undefined, [e]] }
}
const field = (c, n) => S.isCell(c) && c.f.has(n) ? S.get(c, n, up) : undefined;
const cellJS = o => S.fromJS(o);

// check: a page's source as cells (each top-level step, notes included): its text, the names it uses, its value as an
// output to show, its live values and its mistakes, and whether it's stale (it waits for a cell with a mistake). Reactive:
// a cell whose text and whose inputs (the cells it uses, all the way up) are as last time keeps its value and isn't run.
let memo = new Map(), memoNames = '', seq = 0, owed = false, stuck = false;   // owed: a check while typing left the tests cell to run at rest; stuck: the last check ran out of time
const KEY = 100;   // a keystroke's budget: while typing in a page whose last check ran out of time, a check gets this, not 5 s (it gets 5 s again when typing rests)
const plain = m => String(m).replace(/^(\S+ )?line \d+: /, '');
const words = (ts, out) => { for (const t of ts) { if (t.w !== undefined) out.add(t.w); if (t.chain) words(t.chain, out); if (t.bang) words([t.bang], out);
  if (t.parts) t.parts.forEach((p, k) => k % 2 && words(p, out)); if (t.c) { t.c.items.forEach(it => words(it.chain, out)); t.c.inputs.forEach(x => x.dflt && words(x.dflt, out)) } } return out };
function describe(v, depth = 0) {   // a value as an output: a number, text, a table (cells with the same fields), a tree
  const show = x => { const s = S.show(x, 1); return s.length > 80 ? s.slice(0, 79) + '…' : s };
  if (typeof v !== 'object' || v === null) return typeof v === 'string' ? { t: 'text', s: v } : { t: 'num', s: show(v) };
  if (v.fn || v.m || v.host) return { t: 'fn', s: v.fn?.inputs.length ? `a cell that takes ${v.fn.inputs.map(x => x.name).join(', ')}` : v.m ? 'a method' : 'a word of the host' };
  const f = v.f, n = S.count(f), val = k => f.get(k), out = s => 'v' in s ? describe(s.v, depth + 1) : { t: 'fn', s: 'worked out when asked' };
  if (S.unsure(v)) { const s = shownOf(v); if (s) return { t: 'num', s } }
  if (val('#kind')?.v === 'quantity') { const p = val('power').v; return { t: 'num', s: show(val('amount').v) + (p ? ' m' + ({ 1: '', 2: '²', 3: '³' }[p] ?? '^' + p) : '') } }
  const named = [...f.keys()].filter(k => !(typeof k === 'number' && k <= n) && String(k)[0] !== '#'), parts = Array.from({ length: Math.min(n, 50) }, (_, i) => val(i + 1).v);
  // records (cells of named fields) as a grid: a column for every field any of them has, blank where one hasn't it
  if (!named.length && n > 1 && parts.every(p => S.isCell(p) && !S.count(p.f) && p.f.size)) { const cols = [...new Set(parts.flatMap(p => [...p.f.keys()]))].filter(c => String(c)[0] !== '#').slice(0, 30);
    return { t: 'table', cols: cols.map(String), rows: parts.map(p => cols.map(c => { const s = p.f.get(c); return !s ? '' : !('v' in s) ? '…' : typeof s.v === 'string' ? s.v : show(s.v) })), more: n - parts.length } }
  if (depth > 2) return { t: 'num', s: show(v) };
  return { t: 'tree', fields: named.slice(0, 50).map(k => [String(k), out(val(k))]), parts: parts.map(p => describe(p, depth + 1)), more: n - parts.length };
}
// a line's values: its steps' that sit least deep (a line with two steps shows both; a step inside a [ ] on the line, none)
const shownOf = v => { try { const s = S.get(v, 'shown', up); return typeof s === 'string' ? s : null } catch (e) { if (!(e instanceof S.Fail)) throw e; return null } };   // an uncertain number's range, P50 to P80, as a text shows it: never its samples (the owner, 12DEC2026)
const shown = v => { try { return describe(v) } catch (e) { if (!(e instanceof S.Fail)) throw e; return { t: 'num', s: '…' } } };   // a held step that fails shows as … (its mistake is on its own line)
const viewSaid = v => { const t = v.f.get('tag')?.v, x = v.f.get('text')?.v; return typeof t === 'string' ? `a ${t}${typeof x === 'string' ? ` "${x.length > 40 ? x.slice(0, 39) + '…' : x}"` : ''}` : null };   // a view: what it draws (the preview shows it whole)
const brief = v => { const s = (S.unsure(v) && shownOf(v)) || (S.isCell(v) && viewSaid(v)) || (shown(v).s ?? S.show(v, 1, 0, 1)); return s.length > 60 ? s.slice(0, 59) + '…' : s };
function onLines(values, deep, from, to) {
  const at = new Map(); for (const [it, v] of values) if (it.line >= from && it.line <= to) (at.get(it.line) ?? at.set(it.line, []).get(it.line)).push([it, v]);
  return [...at].map(([l, xs]) => { const d = Math.min(...xs.map(([it]) => deep.get(it))); return [l, xs.filter(([it]) => deep.get(it) === d).sort((a, b) => a[0].col - b[0].col).map(([, v]) => brief(v)).join('   ')] });
}
function depths(d, n = 0, out = new Map()) {   // how deep in [ ] each step is written
  const terms = (ts, n) => { for (const t of ts) { if (t.c) depths(t.c, n + 1, out); if (t.chain) terms(t.chain, n); if (t.bang) terms([t.bang], n); if (t.parts) t.parts.forEach((p, k) => k % 2 && terms(p, n)) } };
  for (const it of d.items) { out.set(it, n); terms(it.chain, n) } for (const x of d.inputs) if (x.dflt) terms(x.dflt, n); return out;
}
// a check: effects are stand-ins throughout, also for a held step first worked out after the run (a value shown, a word's
// hint), as when a run that ran out of time left steps held
function check(src, typing = false) { const was = S.hooks.effect; try { return checking(src, typing) } finally { S.hooks.effect = was } }
function checking(src, typing) {
  let d; try { d = S.load(src) } catch (e) { const r = cellJS({ loads: false, ok: false, errors: [{ line: e.line, message: plain(e.message) }], cells: [], pure: [], words: NAMES, kind: '' }); S.define(r, 'page', false); return r }
  const u = d.items[0]?.u, lines = src.split('\n'), its = d.items, nameOf = it => it.name ?? it.change?.[0] ?? '';
  const names = new Set(its.map(nameOf).filter(n => n !== '')), key = [...names].map(String).sort().join(' ');
  const prev = key === memoNames ? memo : new Map(); memoNames = key;   // a cell added, removed or renamed: everything runs again
  const cells = its.map((it, k) => { const next = its[k + 1]?.line ?? lines.length + 1; let end = next - 1; while (end > it.line && !lines[end - 1].trim()) end--;
    const text = lines.slice(it.line - 1, end).join('\n'), uses = [...words(it.chain, new Set())].filter(w => names.has(w));   // its own name too: in x := x + 1 that's the x above
    return { it, name: String(nameOf(it)), line: it.line, end, text, gap: k + 1 < its.length ? '\n'.repeat(next - end) : '\n', uses, note: String(it.name ?? '')[0] === '#', key: String(nameOf(it)) + '\0' + text } });
  const dirty = new Set(cells.filter(c => !prev.has(c.key)));   // changed, and every cell downstream of a change
  for (let grew = true; grew;) { grew = false; for (const c of cells) if (!dirty.has(c) && c.uses.some(n => [...dirty].some(x => x.name === String(n)))) { dirty.add(c); grew = true } }
  // while typing, the tests cell (downstream of nearly everything, and the slowest) waits: it runs when typing rests
  const tc = cells.find(c => c.name === 'tests'); if (tc && prev.has(tc.key)) { if (typing && dirty.has(tc)) { dirty.delete(tc); owed = true } else if (!typing && owed) dirty.add(tc) } if (!typing) owed = false;
  const values = new Map(), deep = depths(d), mine = new Map(), was = { ...S.hooks }; let last = 1, s = null;
  S.hooks.watch = (it, v, sc) => { if (sc === s) mine.set(it, v); if (it.u !== u || v?.fn || v?.host || v?.m) return;   // every step's value, the last time it ran
    if (!(it.chain.length === 1 && (it.chain[0].n !== undefined || it.chain[0].s !== undefined))) values.set(it, v) };   // not a literal: it says itself
  // the profiler: the time from one of the page's steps to the next goes to the cell that step is written in (the library
  // words it sends to included), so each cell that ran says how long its own code took
  const at = new Int32Array(lines.length + 2).fill(-1), spent = new Float64Array(cells.length); let t0 = performance.now(), on = -1;
  cells.forEach((c, k) => { for (let l = c.line; l <= c.end; l++) at[l] = k });
  S.hooks.step = it => { if (it.u !== u) return; last = it.line; const t = performance.now(); if (on >= 0) spent[on] += t - t0; t0 = t; on = at[it.line] };
  const ran = name => cells.some(c => c.name === name && dirty.has(c)), byItem = new Map(cells.map(c => [c.it, c]));
  const short = typing && stuck, [, errors] = quietly(() => {
    const r = S.openFile(d, up, { keepGoing: true, seed: it => { const c = byItem.get(it); return c && !dirty.has(c) ? prev.get(c.key).value : undefined } }); s = r.s;
    S.hooks.effect = standIn; S.advance(r);
    for (const c of cells) { const v = dirty.has(c) && mine.get(c.it); if (S.isCell(v)) { const [, e] = quietly(() => S.show(v, 1, 1)); for (const x of e) s.errors.push([c.it, x]) } }   // every step's value shown: a cell's held steps worked out, so their mistakes show where they are written
    const page = { f: s.names }, start = field(page, 'start'), draw = field(page, 'draw'), tests = field(page, 'tests');
    if (start !== undefined && draw && (ran('start') || ran('draw'))) { const [, e] = quietly(() => S.toJS(S.call(draw, start, up, standIn)));   // the whole view, worked out
      for (const x of e) s.errors.push([its.find(it => it.name === 'draw'), x]) }
    if (ran('tests') && S.isCell(tests)) { const t = its.find(it => it.name === 'tests'), steps = t?.chain.at(-1).c?.items.filter(i => i.name === undefined) || [];
      for (let k = 1; k <= S.count(tests.f); k++) if (tests.f.get(k).v !== true) s.errors.push([steps[k - 1] || t, Object.assign(new S.Fail(`this test gives ${S.show(tests.f.get(k).v, 1)}`), { line: (steps[k - 1] || t).line, unit: u }, sides(lines[(steps[k - 1] || t).line - 1] ?? "", s))]) }
  }, short ? KEY : RUNAWAY);
  const late = [...errors, ...(s?.errors || []).map(x => x[1])].filter(e => e.late); stuck = late.length > 0;
  if (short) for (const e of late) e.message = `line ${e.line}: still running after ${KEY} ms. The last check ran ${RUNAWAY / 1000} s without finishing, so while you type it is given ${KEY} ms, and ${RUNAWAY / 1000} s again when you stop: does a cell go through far more items than meant, or call itself with the same message?`;
  Object.assign(S.hooks, was, { effect: standIn });
  const errs = [...(s?.errors || []).map(([it, e]) => mistake(e, e.unit === u && e.line ? e.line : it?.line ?? last)), ...errors.map(e => mistake(e, e.unit === u ? e.line : last))];
  const fresh = new Map(), same = cells.every(c => prev.has(c.key));
  if (on >= 0) spent[on] += performance.now() - t0;
  cells.forEach((c, k) => { c.ms = Math.round(spent[k]) });
  for (const c of cells) {
    const old = prev.get(c.key), new_ = dirty.has(c) || !old;
    if (!new_) c.ms = old.ms;
    c.errors = new_ ? errs.filter(e => e.line >= c.line && e.line <= c.end) : old.errors.map(e => ({ ...e, line: e.line - old.line + c.line }));
    c.values = new_ ? onLines(values, deep, c.line, c.end)
      : old.values.map(([l, v]) => [l - old.line + c.line, v]);
    c.value = c.note || c.it.lazy || c.it.change ? undefined : new_ ? mine.get(c.it) : old.value;
    const said = c.it.chain.length === 1 && (c.it.chain[0].s !== undefined || c.it.chain[0].n !== undefined);   // a literal says itself
    c.out = new_ ? (c.note || said || c.value === undefined ? false : shown(c.value)) : old.out;
    c.said = new_ ? (c.value === undefined || c.value?.fn || c.value?.host || c.value?.m ? undefined : (() => { try { return brief(c.value) } catch (e) { return '…' } })()) : old.said;   // its value in a line, for why
    c.ran = dirty.has(c) || (same && !!old?.ran);   // a check of the same text (typing rested) keeps what ran last
    fresh.set(c.key, { value: c.value, errors: c.errors, values: c.values, out: c.out, line: c.line, ms: c.ms, said: c.said, ran: c.ran });
  }
  // why: the cells a cell's value was worked out from, each with its value now (its own name, as in x := x + 1, left out)
  const said = new Map(cells.map(c => [c.name, c.said])), from = c => [...new Set(c.uses.map(String))].filter(n => n !== c.name && said.get(n) !== undefined).map(n => [n, said.get(n)]);
  memo = fresh; seq++;
  // stale: it uses a cell with a mistake (its own mistake, if any, comes from that one)
  const bad = new Set(cells.filter(c => c.errors.length)), waits = c => [...new Set([...bad].filter(b => b !== c && c.uses.map(String).includes(b.name)).map(b => b.name))];
  for (let grew = true; grew;) { grew = false; for (const c of cells) if (!bad.has(c) && waits(c).length) { bad.add(c); grew = true } }
  for (const c of cells) if (c.errors.length && waits(c).length) c.errors = [];
  const page = s ? { f: s.names } : S.fields({}), kind = page.f.get('kind')?.v;
  const fine = n => page.f.has(n) && cells.some(c => c.name === n) && !cells.some(c => c.name === n && (c.errors.length || bad.has(c)));
  const r = cellJS({ loads: true, ok: !errs.length, errors: errs, words: [...[...names].filter(n => typeof n === 'string').map(n => inReach(n, page.f.get(n))), ...NAMES], seq, kind: typeof kind === 'string' ? kind : '',
    runs: kind === 'app' && ['start', 'update', 'draw'].every(fine),   // an app whose start, update and draw are fine can run
    cells: cells.map(c => ({ name: c.name, line: c.line, text: c.text, gap: c.gap, uses: c.uses.map(String), note: c.note, ran: c.ran, ms: c.ms, errors: c.errors, values: c.values, out: c.out,
      gist: c.note ? (c.it.chain.length === 1 && c.it.chain[0].s !== undefined ? c.it.chain[0].s : c.text.replace(/^[^:]*:\s*/, '')) : '',
      status: c.note ? 'note' : c.errors.length ? 'error' : bad.has(c) ? 'stale' : 'fresh', why: waits(c).join(', '), from: from(c) })),
    pure: cells.filter(c => d.pure?.includes(c.name)).map(c => [c.line, c.name]), names: [...made(d)].filter(n => typeof n === 'string') });   // words found pure (decision 99): a quiet mark in the editor's gutter
  S.define(r, 'page', page); return r;
}

// a mistake as the IDE shows it: its line and words, the value it was asked of (seen) and why that couldn't answer (why),
// or for a failed test the two sides of its last = (expected, got)
const mistake = (e, line) => ({ line, message: plain(e.message), ...(e.expected !== undefined ? { expected: e.expected, got: e.got } : told(e)) });
const nameOf = c => { for (const k of ['id', 'name', 'title']) { const x = c.f.get(k); if (x && typeof x.v === 'string') return x.v } return brief(c) };
function told(e) {
  const v = e.of, w = /has no field ([^\s:]+)/.exec(e.msg ?? '')?.[1]; if (v === undefined || v?.fn || v?.host || v?.m || !w) return {};
  try { if (!S.isCell(v)) return { seen: brief(v), why: `${w} is asked of ${typeof v === 'string' ? 'a text' : typeof v === 'number' ? 'a number' : 'a yes or no'}, which has no fields: only a cell has` };
    const n = S.count(v.f), named = [...v.f.keys()].filter(k => typeof k === 'string' && k[0] !== '#');
    if (/^\d+$/.test(w)) return { seen: n ? `there ${n > 1 ? 'are' : 'is'} ${n}; the last is ${S.isCell(v.f.get(n).v) ? nameOf(v.f.get(n).v) : brief(v.f.get(n).v)}` : 'an empty cell', why: n ? `there's no part ${w}: ask for 1 to ${n}` : `there's no part ${w} yet` };
    if (!named.length && n) return { seen: `${n} part${n > 1 ? 's' : ''}`, why: `${w} is asked of the list, not of a part: a part's fields are asked of the part, as in list 1 ${w}` };
    return { seen: named.length ? `its fields: ${named.slice(0, 8).join(', ')}${named.length > 8 ? '…' : ''}` : 'an empty cell', why: `${w} isn't one of them` } } catch (x) { return {} }
}
// a failed test's two sides: the text before its last = at the top (outside brackets and texts) and after it, each worked out
// on its own with the page's cells in reach; none when the test has no = there
function sides(text, s) {
  let d = 0, at = -1, q = false; for (let i = 0; i < text.length; i++) { const c = text[i]; if (c === '"' && text[i - 1] !== '\\') q = !q; if (q) continue; d += '[('.includes(c) ? 1 : ')]'.includes(c) ? -1 : 0; if (d === 0 && c === '=' && text[i - 1] === ' ' && text[i + 1] === ' ') at = i }
  if (at < 0) return {}; const one = t => { try { return S.show(S.exec(S.load(t), S.scope({ f: s.names }, up), { effect: standIn }).last, 1).slice(0, 200) } catch (e) { return e instanceof S.Fail ? plain(e.message) : '…' } };
  return { expected: one(text.slice(at + 1).trim()), got: one(text.slice(0, at).trim()) };
}
// a value's shape for completion: its fields (each with its shape), how many parts, its first part's shape, and for a
// plain value what it is; three deep at most (shape-of: the IDE's preview's state)
function shapeOf(v, d = 0) {
  const k = KIND(v); if (k !== 'cell') return { kind: k, s: k ? S.show(v, 1).slice(0, 60) : '' };
  const n = S.count(v.f), named = [...v.f.keys()].filter(x => typeof x === 'string' && x[0] !== '#').slice(0, 40), of = x => { try { const f = v.f.get(x); return 'v' in f ? f.v : undefined } catch (e) { if (!(e instanceof S.Fail)) throw e } };   // a held field with a mistake: its own line says so
  return { kind: k, s: n ? `${n} parts` : `${named.length} fields`, n, fields: d > 2 ? named.map(x => [x, { kind: '', s: '' }]) : named.map(x => [x, shapeOf(of(x), d + 1)]), part: n && d < 3 ? shapeOf(of(1), d + 1) : false };
}
// completion: a name in reach, what it is (a word's note's example, or a cell's value now), and for a cell its kind and fields;
// of: the kind a kind word belongs to ('' for a plain name)
const hintOf = note => { const m = / Example: (.*)$/.exec(note); return m ? m[1] : note.length > 90 ? note.slice(0, 89) + '…' : note };
const aboutOf = note => { const m = / Example: /.exec(note), t = m ? note.slice(0, m.index) : ''; return t.length > 90 ? t.slice(0, 89) + '…' : t };   // a word's note before its example: its card's line
const KIND = v => typeof v === 'number' ? 'number' : typeof v === 'string' ? 'text' : typeof v === 'boolean' ? 'boolean' : S.isCell(v) ? 'cell' : '';
function inReach(w, f) {
  const v = f && 'v' in f ? f.v : undefined, k = KIND(v), fields = k === 'cell' ? [...v.f.keys()].filter(x => typeof x === 'string' && x[0] !== '#').slice(0, 40) : [];
  return { w, of: '', hint: v === undefined ? '' : k ? brief(v) : shown(v).s, kind: k, fields, ...(k === 'cell' ? { shape: shapeOf(v) } : {}) };
}
function wordsOf(cells) {   // the rings', the view's and the host's names and kind words, each with its note's example and the place it's from (its family)
  const all = new Map(), add = (w, of, [hint, about]) => { const k = of + ' ' + w, o = all.get(k); if (!o) all.set(k, { w, of, hint, about, kind: '', fields: [], from }); else if (!o.hint) Object.assign(o, { hint, about }) };
  let from = 0;
  const note = (c, w) => { const f = c.f.get('#' + (w === 'count' ? 'count-word' : w)); return typeof f?.v === 'string' ? [hintOf(f.v), aboutOf(f.v)] : ['', ''] };
  for (const c of cells) for (const k of (from++, c.f.keys())) { if (typeof k !== 'string' || k[0] === '#') continue;
    if (!k.startsWith('literal-')) { add(k, '', note(c, k)); continue }
    const kc = c.f.get(k).v; for (const w of kc.f.keys()) if (typeof w === 'string' && w[0] !== '#') add(w, k.slice(8), note(kc, w)) }
  return [...all.values()];
}
// changes-since n: the change log after its number n, newest first, at most 8, people's changes only (not the
// demonstration's seed and its past, up to meta, its last row; nor read marks): each [n, at (DDMMMYYYY HH:MM), kind, id,
// app (the one that opens it), title, project, who, added (its first version), gone (taken out)]; and last, the log's newest number, and more, how many others there are;
// and kinds, the records changed counted by kind and project, the newest kind first (each [kind, project, how-many]: the home's one quiet line)
const appOf = kind => kind === 'activities' ? 'path' : APPS.find(a => a.data === kind)?.id ?? '';   // the app that opens a record of this kind (?show=): PATH for an activity
const LOGGED = `from changes c where c.n > max(?, coalesce((select min(n) from changes where kind = 'meta'), 0)) and c.who is not null and c.kind not in ('seen', 'meta')`;
const since = S.word('changes-since', (l, n) => { const after = typeof n === 'number' ? n : 0, rows = db.selectObjects(`select c.n, c.at, c.kind, c.id, c.data, c.who, not exists (select 1 from changes b where b.kind = c.kind and b.id = c.id and b.n < c.n) added ${LOGGED} order by c.n desc limit 8`, [after]);
  return cellJS({ last: db.selectValue('select coalesce(max(n), 0) from changes') ?? 0, more: Math.max(0, db.selectValue(`select count(*) ${LOGGED}`, [after]) - rows.length),
    kinds: db.selectObjects(`select c.kind, coalesce(json_extract(c.data, '$.project'), '') project, count(distinct c.id) "how-many" ${LOGGED} group by 1, 2 order by max(c.n) desc`, [after]),
    changes: rows.map(c => { const d = c.data ? JSON.parse(c.data) : {}; return { n: c.n, at: stamp(new Date(c.at)), kind: c.kind, id: c.id, app: appOf(c.kind), title: String(d.title ?? d.name ?? d.summary ?? ''), project: String(d.project ?? ''), who: c.who, added: !!c.added, gone: !c.data } }) }) });
// ---- The host's words: check and guard (for the editor), read (a page from the store), and two effects: save and swap
const effect = name => S.word(name, c => S.effect({ effect: name, cell: c }), { now: true });
const host = { 'changes-since': since,
  check: S.word('check', (l, m, t) => typeof m === 'string' ? check(m) : S.fail('check takes a page\'s source', t)),
  'check-typed': S.word('check-typed', (l, m, t) => typeof m === 'string' ? check(m, true) : S.fail('check-typed takes a page\'s source', t)),   // as check, the tests cell left for when typing rests
  // guard [f, x]: f sent x with its errors kept apart, and its effects not carried out (the editor runs other pages this way)
  // (line: where the first mistake is, when it's in the page itself, else 0)
  // The preview debugger uses the same guarded evaluator as the IDE. Count
  // emitted effect requests without executing them or evaluating payloads.
  'debug-guard': S.word('debug-guard', (l, m) => { const effects = []; let count = 0;
    const [v, errs] = quietly(() => S.call(m.f.get(1).v, m.f.get(2).v, up, e => { count++; if (effects.length < 50) effects.push([String(e?.effect || 'effect'), String(e?.kind || '')]); return true }));
    const r = cellJS({ ok: !errs.length, errors: errs.map(e => plain(e.message)), line: +(/^line (\d+): /.exec(errs[0]?.message ?? '')?.[1] ?? 0), effects, effectCount: count }); if (v !== undefined) S.define(r, 'value', v); return r }),
  'debug-value': S.word('debug-value', (l, m) => cellJS(shown(m))),
  'debug-name': S.word('debug-name', (l, m) => { const on = S.isCell(m) && m.f.get('on'); return on && 'v' in on && typeof on.v === 'string' ? on.v.slice(0, 80) : brief(m) }),
  // Changes to held/lazy values are not guessed: inspect only materialized
  // fields, bounded to the first 50, with the same structural equality as Sprout.
  'debug-diff': S.word('debug-diff', (l, m) => { const a=m.f.get(1).v, b=m.f.get(2).v, keys = [...new Set([...(S.isCell(a) ? a.f.keys() : []), ...(S.isCell(b) ? b.f.keys() : [])])].filter(k=>String(k)[0]!=='#');
    const rows = []; if(!S.isCell(a)||!S.isCell(b)) { if (!S.same(a,b)) rows.push(['value',shown(a),shown(b)]) }
    else for (const k of keys.slice(0,50)) { const x=a.f.get(k), y=b.f.get(k); if(x && !('v' in x) || y && !('v' in y)) continue; if(!!x!==!!y || x&&y&&!S.same(x.v,y.v)) rows.push([String(k),x?shown(x.v):{t:'text',s:'Not present'},y?shown(y.v):{t:'text',s:'Not present'}]) }
    return cellJS({rows,more:Math.max(0,keys.length-50)}) }),
  'shape-of': S.word('shape-of', (l, m) => cellJS(shapeOf(m))),   // a value's shape, for completion from live values (the IDE's preview's state)
  guard: S.word('guard', (l, m) => { const [v, errs] = quietly(() => S.call(m.f.get(1).v, m.f.get(2).v, up, standIn));
    const r = cellJS({ ok: !errs.length, errors: errs.map(e => plain(e.message)), line: +(/^line (\d+): /.exec(errs[0]?.message ?? '')?.[1] ?? 0) }); if (v !== undefined) S.define(r, 'value', v); return r }),
};
// "daily" records-or made: a kind's records, or, when there are none yet (an app's first open), made saved and given
// back (only for what CORE's demonstration lacks)
const recordsOr = S.word('records-or', (kind, made) => {
  const kept=loop.words.records.host(kind);if(CAMP_WORKER||TRAIL_WORKER||S.count(kept.f))return kept;
  // These examples belong to an actual, seeded Harbour Island demonstration.
  // Absence in an unrelated database or a historical view is real absence, and
  // a kind intentionally deleted by the person must not reappear on app open.
  if(loop.cut!==null||E.migrationWarning||!db.selectValue("select 1 from records where kind='meta' and id='kinds'")||
     !db.selectValue("select 1 from records where kind='projects' and id=?",[PROJECT])||
     db.selectValue("select 1 from changes where kind=? limit 1",[kind]))return kept;
  for(let k=1;k<=S.count(made.f);k++)S.effect({effect:'save',cell:made.f.get(k).v,kind});return made;
});
// "harbour-island" view-of: what a page needs to show the records CORE shows with that project in view (ring 3's in-view):
// the project, and the projects and portfolios; Harbour Island is the one project, always in view (decision 148), so there
// is nothing else to pick (everything: false, until project-pick goes)
const viewWord = S.word('view-of', p => S.fields({ project: p, projects: loop.words.records.host('projects'), portfolios: loop.words.records.host('portfolios'), everything: false }), { now: true });
// "rfis" save r: a record of that kind kept, as CORE keeps it (CORE's records carry no kind field; some have one of their own)
const saveAs = S.word('save', (kind, r) => S.effect({ effect: 'save', cell: r, kind }));
// "rfi" app: another app's page as it runs (its latest version that runs, kept by its hash), so a page driving it (PULSE)
// sends its update the very events its own buttons send; none for a page that isn't an app
const apps = new Map(), appWord = S.word('app', name => { const v = latest(name), h = v && hash(v.source);
  if (!apps.has(h)) { const c = v && code(name, v.source); apps.set(h, c && !c.why && field(c.page, 'kind') === 'app' ? c.page : S.fields({ '#none': true })) } return apps.get(h) }, { now: true });
// "2027-04-19" at-now: that day with this device's time (a message's when: the demonstration's day, the clock's hour)
const atNow = S.word('at-now', day => { const d = new Date(); return `${day} ${two(d.getHours())}:${two(d.getMinutes())}` }, { now: true });
// "rfis" field-labels: CORE's label for each field of that kind, in CORE's order (workspace/apps.js), for the record view
const labelsWord = S.word('field-labels', k => cellJS(Object.fromEntries((APPS.find(a => a.data === k)?.fields || []).map(f => [f.k, f.label]))), { now: true });
// "rfi" begun-with e: another app's state once its start is sent the begin event e (as itself, not again), the one way a
// page opens another app (PULSE's and TODAY's commands, the project home's tiles), so it works from what that app's own
// page works out (by: the page that opened it, so its start can leave the reader's marks alone); none for a page that isn't an app
const begunWith = S.word('begun-with', (name, e) => { const a = appWord.host(name); return field(a, 'kind') !== 'app' ? a : S.call(field(a, 'update'), S.list([field(a, 'start'), cellJS({ ...S.toJS(e), self: name, by: S.toJS(e).self ?? '', again: false })]), up) });
const textWords = () => ({ records: loop.words.records, related: loop.words.related, history: loop.words.history, 'records-or': recordsOr, save: saveAs, was: loop.words.was, 'view-of': viewWord, app: appWord, 'at-now': atNow, 'field-labels': labelsWord, 'begun-with': begunWith, 'undo-of': S.word('undo-of', id => S.effect({ effect: 'undo', cell: cellJS({ of: String(id) }) }), { now: true }),
  // saved changes-to source: what an edit changed, as sentences (changes.js)
  'changes-to': S.word('changes-to', (before, after) => cellJS(changes(before, typeof after === 'string' ? after : ''))), read: S.word('read', name => { const v = latest(name); return v ? cellJS({ name, source: v.source, version: v.n, at: v.at, draft: draftOf(name, v), shipped: db.selectValue('select origin from versions where name = ? and n = 1', [name]) === 'shipped' }) : S.fail(`there is no page called ${name}`) }, { now: true }),
  // a cell's text as blocks (blocks.js), or, while it doesn't read, none and the reason; text block-edit e: an edit made with blocks, as the new text
  blocks: S.word('blocks', t => { try { return cellJS({ ok: true, ...blocks(t) }) } catch (e) { return cellJS({ ok: false, rows: [], names: [], error: plain(e.message) }) } }, { now: true }),
  'block-edit': S.word('block-edit', (t, e) => cellJS(blockEdit(t, S.toJS(e)))),
  // "rfi" live: the app's state now, while its page is open in the editor over it (Edit); else false
  live: S.word('live', name => parked?.app.name === name ? parked.state : false, { now: true }),
  // "state rfis count" run-step [page, state, real]: one step, with state and the page's cells in reach (the console); its value as
  // a cell's output, its mistake, and the effects it sends: given true and listed, or with real, carried out by this turn
  'run-step': S.word('run-step', (text, m) => { const g = k => S.get(m, k, up), outer = S.hooks.effect, page = g('page'), sc = S.scope(S.isCell(page) ? page : S.fields({}), up), fx = [];
    const said = e => `${e.kind ? `${e.kind} ` : ''}${e.effect} ${brief(e.cell)}`;
    const [v, errs] = quietly(() => S.call(S.get(S.exec(S.load(`step : [state | ${text}]`), sc, { effect: standIn }).cell, 'step', sc), g('state'), sc, e => { fx.push(said(e)); return g('real') === true ? outer(e) : true }));
    return cellJS({ ok: !errs.length, out: v === undefined ? false : shown(v), error: errs.length ? plain(errs[0].message) : '', effects: fx }) }),
  // "rfi" versions: every version of a page kept in SQLite, newest first, each as read gives it (name, source, version, at),
  // who made it (origin) and what changed from the version before it, as sentences (changes.js)
  versions: S.word('versions', name => cellJS(db.selectObjects('select n as version, at, origin, source from versions where name = ? order by n desc', [name]).map((v, i, vs) => ({ name, ...v, changes: vs[i + 1] ? changes(vs[i + 1].source, v.source) : [] }))), { now: true }) });
const cellWords = () => ({ save: effect('save'), swap: effect('swap'), notify: effect('notify'), draft: effect('draft'), later: effect('later') });

// ---- The app: its code (the latest saved version that runs), its state, and its last good code to fall back to
function code(name, source) {   // a page's source made runnable, or the reason it can't be
  let d; try { d = S.load(source) } catch (e) { return { why: e.message } }
  // its tests cell left out: an app running (or read by another, app) never reads it, and it was most of an open's time;
  // the editor's check runs it (a page that names tests elsewhere keeps it)
  if (!d.items.some(it => it.name !== 'tests' && words(it.chain, new Set()).has('tests'))) d.items = d.items.filter(it => it.name !== 'tests');
  const [p, errs] = quietly(() => S.exec(d, up, { effect: standIn, keepGoing: true }).cell); if (errs.length) return { why: errs[0].message };   // keepGoing: a cell that fails (one using a cell not written yet) fails only where it's used
  const c = { name, source, page: p, update: field(p, 'update'), draw: field(p, 'draw'), start: field(p, 'start'), requires: S.toJS(field(p, 'requires') ?? []), receipt: field(p, 'receipt') ? S.toJS(field(p, 'receipt')) : null };   // receipt (a page's own, optional): [quiet : the kinds that are its bookkeeping, left out of the time bar; said : a kind's added record in plain words]
  return !c.update || !c.draw ? { why: 'an app needs an update and a draw' } : c;
}
// the loop's effects: save (a record, "rfis" save r, or a page's new version), swap (this editor runs a new version), notify (an event)
const isPage = c => S.isCell(c) && c.f.has('source');
let savedNow = false, startingUp = false;   // savedNow: a person's save wrote something since the last view, so the page shows the no-files warning if nothing is kept; startingUp: this turn is the page opening or the shipped pages being kept, not a save
const effects = {
  save: { result(e, r) { if (!startingUp) savedNow = true; if (e.kind && loop.cut !== null) lookingBack(S.isCell(e.cell) ? S.get(e.cell, 'id', up) : e.kind, 'saved');
      if (e.kind) return S.isCell(e.cell) && S.get(e.cell, 'id', up) !== undefined || S.fail(`a record is saved with its id: "${e.kind}" save [id : …]`);
      if (!isPage(e.cell)) S.fail('a record is saved with its kind: "rfis" save r (a page: [name : …, source : …] save)');
      const name = S.get(e.cell, 'name', up); if (typeof name !== 'string') return cellJS({ version: 0, at: '', pages: names() });   // the store will refuse it
      r.versions ??= {}; const n = r.versions[name] = (r.versions[name] ?? latest(name)?.n ?? 0) + 1; return cellJS({ version: n, at: stamp(), pages: [...new Set([...names(), name])].sort() }) },
    carry(e, r) { if (!e.kind) return add(S.get(e.cell, 'name', up), S.get(e.cell, 'source', up), e.cell.f.has('origin') ? S.get(e.cell, 'origin', up) : 'edited');
      if (e.cell.f.has('removed') && S.get(e.cell, 'removed', up) === true) loop.restore(String(e.kind), String(S.get(e.cell, 'id', up)), null, r);   // r .. [removed : true] saved: deleted, the log keeping its versions and who took it out (decision 112)
      else loop.store(String(e.kind), e.cell, r); (r.kinds ??= new Set()).add(String(e.kind)) },
    adds: e => !!e.kind && !loop.exists(String(e.kind), String(S.get(e.cell, 'id', up))) },
  swap: { carry(e, r) { const name = S.get(e.cell, 'name', up), n = name === app?.name && code(name, S.get(e.cell, 'source', up));
      if (n) n.why ? (r.later ??= []).push({ on: 'swap-failed', message: n.why }) : app.code = n }, adds: () => true },
  // [name : …, base : the version it was made from, source : …] draft: an edit not saved yet kept (source "": none)
  draft: { carry(e) { const g = k => S.get(e.cell, k, up), name = g('name'), src = g('source');
      db.exec({ sql: 'insert into drafts values (?, (select coalesce(max(n), 0) + 1 from drafts where name = ?), ?, ?, ?)', bind: [name, name, stamp(), g('base'), src === '' ? null : src] }) }, adds: () => true },
  // [on : …] later: the app's own event, after this turn's view is drawn and before any later turn of its own (work in the background, a slice a turn: EVENT-LOOP.md rules 16 and 17)
  later: { carry: (e, r) => (r.after ??= []).push(S.toJS(e.cell)), adds: () => true },
  notify: { carry: e => db.exec({ sql: `insert into events(kind, data, cause, depth) select 'notify', ?, event, depth + 1 from now`, bind: [JSON.stringify(S.toJS(e.cell))] }), adds: () => true },
  // [turn : n] undo: that turn's changes reversed, each record's version before it kept again (refused when one changed since)
  // [of : a message's id] undo (PULSE's Undo on a command's answer): the turn that kept that message, its messages and read marks left
  undo: { result: e => (undoing(...undoTurn(e.cell)), true), carry(e, r) { for (const [k, id, d] of undoing(...undoTurn(e.cell))) { loop.restore(k, id, d, r); (r.kinds ??= new Set()).add(k) } } },
};
const seed = S.word('seed', (l, m) => { const ps = S.get(m, 'pages', up); for (let k = 1; k <= S.count(ps.f); k++) S.effect({ effect: 'save', cell: ps.f.get(k).v }); return true });   // the shipped pages, saved through the same door
// the store's channel: CORE's tabs hear which kinds a turn wrote, as from its own store.js; and this app hears what CORE
// (or another tab) wrote: when it's a kind the app has read, the app gets its begin event again (with the project it has
// in view), so it reads them anew; a burst is one event, a tenth of a second after its last message
const heard = typeof BroadcastChannel === 'function' ? new BroadcastChannel(storeName(PROJECT)+'.store') : null; heard?.unref?.();
let news = new Set(), newsAt = 0;
if (heard) heard.onmessage = ({ data }) => { for (const k of data?.changed || []) news.add(k); clearTimeout(newsAt); newsAt = setTimeout(again, 100) };
function again() {
  const ks = [...news]; news = new Set(); if (!app?.begin || !ks.some(k => app.kinds.has(k))) return;
  const v = state?.f?.get('view')?.v, p = S.isCell(v) && v.f.get('project')?.v;
  inbox.push({ ...app.begin, project: typeof p === 'string' ? p : app.begin.project, again: true }); pump();
}
function route(ev) {   // the run an event starts: a person's event goes to the app's update; the rest to who listens
  const data = JSON.parse(ev.data);
  if (ev.kind === 'ui') return app && { fn: app.code.update, msg: S.list([state, cellJS(data)]), page: app.name, hash: hash(app.code.source), word: 'update' };
  if (ev.kind === 'undo') return { fn: undoWord, msg: cellJS(data), page: 'undo', hash: null, word: 'undo' };
  if (ev.kind === 'seed') return { fn: seed, msg: cellJS(data), page: data.pages.map(p => p.name).join(' '), hash: hash(data.pages.map(p => p.source).join('\n')), word: 'seed' };
  const l = db.selectObject('select page, word from listeners where kind = ?', [ev.kind]), v = l && latest(l.page), c = v && code(l.page, v.source);
  return c && !c.why ? { fn: S.get(c.page, l.word, up), msg: cellJS(data), page: l.page, hash: hash(v.source), word: l.word } : null;
}
// the pump: it wakes on a message or a timer, asks SQLite what's next, runs that turn (pausing a long run between steps so
// the page is answered), commits, and goes again; then it draws
// Keep the startup stage through deferred event slices, not merely the first
// pump call. Runtime errors retain the existing app diagnostics.
let startupStage=null,startupFailed=false;
function failStartup(e){
  if(!startupStage||startupFailed)return false;
  startupFailed=true;clearTimeout(timer);
  const f=E.storageError(e,startupStage,db);
  say({failed:f.message||String(f),failedPhase:f.storagePhase,failedCode:f.storageCode});
  return true;
}
function pump() { clearTimeout(timer); if(startupFailed)return Promise.resolve(); return use(pumpNow).catch(e => {if(!failStartup(e))say({ notes: [`the host failed: ${e.message}`], broken: e.stack })}) }
let later = false;
function pumpNow() {
  const t0 = performance.now(); for (const e of inbox.splice(0)) loop.push('ui', e, { retries: 0, now: !live });   // what the tab sent while another tab had the store
  try {
    for (;;) {
      if (!live) { const ev = loop.next(); if (!ev) break; try { startingUp = ev.kind === 'seed' || JSON.parse(ev.data ?? '{}').on === 'begin' } catch { startingUp = false } live = loop.begin(ev);
        if (!live) { db.exec({ sql: `update events set state = 'done' where id = ?`, bind: [ev.id] }); continue } }   // no one listens to it
      if (!loop.step(live, 16)) { if(!startupFailed)timer = setTimeout(pump); break }
      if(startupFailed){live=null;return;}
      live = null; if (later) { later = false; break }   // an app's own work for later: its view is drawn first
    }
  } catch (e) { live = null; if(failStartup(e))return; say({ notes: [`the host failed: ${e.message}`], broken: e.stack }) }
  if(startupFailed)return;
  if (app && !hush) { mark('turns'); draw(t0) }
  if(startupFailed)return;
  const due = loop.nextDue(); if (!live && due !== null) timer = setTimeout(pump, Math.max(0, due - Date.now()));
}
const loopOptions = () => ({ up, effects, route, get who() { return boot.who || 'unknown' }, fields: k => FIELDS[k],   // who: the person using it (TRACE), kept with each turn and change
  done(ev, result, r) { if (parked && r.kinds) parked.wrote = true; if (ev.kind === 'ui') { state = result; for (const k of r.reads.keys()) app?.kinds.add(k) } for (const e of r.later || []) loop.push('ui', e, { retries: 0 }); for (const e of r.after || []) { loop.push('ui', e, { retries: 0, priority: -1 }); later = true }
    if (r.held.length) E.wrote(); if (r.kinds) heard?.postMessage({ changed: [...r.kinds] });
    if (r.kinds && (ev.kind === 'undo' || ev.kind === 'ui' && app?.code.requires?.includes('apps'))) { for (const k of r.kinds) news.add(k); clearTimeout(newsAt); newsAt = setTimeout(again) } },   // an undo, or a page driving other apps: the app reads what was just written
  failed(ev, e) { if(startupStage&&startingUp&&failStartup(e))return; if (ev.kind === 'ui' && app.code !== app.good) {   // new code failed: back to the last good code, and the event again
      app.code = app.good; db.exec({ sql: 'update events set retries = retries + 1 where id = ?', bind: [ev.id] }); return loop.push('ui', { on: 'swap-failed', message: plain(e.message) }, { retries: 0, priority: 1 }) }
    note(`nothing from that event was kept: ${plain(e.message)}`) } });
const note = m => { notes = [...notes, m].slice(-5) };
// a view for the tab: a view cell that is the very one drawn last time at the same place (an app keeps views it didn't
// draw again in its state) goes as { same: 1 }, and the tab keeps its elements
let drawnAt = new Map();
function viewOf(v, at, was, now) {
  // Keep the positional identity tree, not a flat path map. An unchanged
  // subtree carries its existing node forward without walking its children.
  const visit = (cell, prev) => {
    if (!S.isCell(cell) || !cell.f.has('tag')) return [S.toJS(cell), null];
    if (prev?.v === cell) return [{ same: 1 }, prev];
    const o = {}, n = S.count(cell.f), children = n ? new Array(n) : null;
    for (const [k, f] of cell.f.m || []) if (!(typeof k === 'number' && k <= n) && 'v' in f) o[k] = S.unsure(f.v) ? S.get(f.v, 'shown', up) ?? S.toJS(f.v) : S.toJS(f.v);
    if (n) o.$ = Array.from({ length: n }, (_, i) => {
      const [part, node] = visit(cell.f.get(i + 1).v, prev?.children?.[i]); children[i] = node; return part;
    });
    return [o, { v: cell, children }];
  };
  const [view, node] = visit(v, was.get(at)); if(node) now.set(at, node); return view;
}
// an effect met while drawing: a step held in [ ] that sends one ran when draw first read it, outside its turn
const drawing = e => S.fail(`${e.effect} was sent while the page was drawn, so it was not carried out: a step written in [ ] runs when it is first read, and draw read this one. Make it a step of the update's own run, where it runs in its turn, as in found : "daily" records-or samples, then reports := found`);
let drewPast = false;   // the last view was looking back: the time bar went first, so nothing drawn before is in its place
function draw(t0) {
  const was = S.hooks.effect; S.hooks.effect = drawing; const now = new Map(), [v, errs] = quietly(() => {   // an app's view and the time machine's with it (not the editor's: it edits pages, not records)
    const t = parked || app.name === 'editor' || app.name === 'ide' ? null : timeNow(), past = !!t?.back; if (past !== drewPast) { drewPast = past; drawnAt = new Map() }
    const v = viewOf(S.call(app.code.draw, state, up, drawing), '', drawnAt, now); if (!t) return v;
    const bar = past || t.mine.when ? { tag: 'frame', class: 'timebar', on: { host: 'time' }, $: [viewOf(S.call(timeBar, cellJS(t), up, drawing), 'time', drawnAt, now)] } : null;   // nothing of it at today but the receipt of your own last change
    return { tag: 'column', class: past ? 'past' : '', $: past ? [bar, v] : bar ? [v, bar] : [v] } }); S.hooks.effect = was;   // looking back, the slim line first (first for the keyboard and a screen reader too); the view read whole under draw's refusal
  if (errs.length) { if(failStartup(errs[0]))return; if (app.code === app.good) { errs.forEach(e => note(e.message)); return say({ notes, where, why }), notes = [] }
    app.code = app.good; loop.push('ui', { on: 'swap-failed', message: plain(errs[0].message) }, { retries: 0, priority: 1 }); return void setTimeout(pump) }
  if(!live)startupStage=null;
  const first = stages && (lap('draw'), { ...stages, marks }); stages = null;
  app.good = app.code; drawnAt = now; say({ view: v, asOf: { first: time.first, back: time.back, today: TODAY }, stages: first, notes, where, why, migrationWarning:E.migrationWarning, running: { name: app.name, version: app.version }, ms: performance.now() - t0, busy: !!live, saved: savedNow });   // busy: a turn is paused part way, more is coming notes = []; savedNow = false;
}

// ---- The time machine (decision 94), for every app at once, from the change log: the app as it was on a date (the loop
// reads the records as of then, the app's today is that day, and nothing is kept meanwhile), Undo for the last change you
// made (a turn of its own that keeps each record's version before it again: the log only grows, and the undo's event
// names the turn it undid), and, looking back, what changed since that day, as sentences. The way in is the date at the
// top of the app (decision 144: the browser's own calendar, tab.js); the view word time-bar draws one slim line at the top
// while looking back, and only the receipt of your own last change at today. Its events come back framed as the host's,
// never the app's. No app has code for it.
let time = { open: false, back: '', seen: null, first: '', mine: null, since: null }, timeBar = null;   // since: the changes since the day looked back to, kept while the log and the day are the same
const DAY = 864e5, isoOf = ms => { const d = new Date(ms); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}` };
const dayMs = d => { const [y, m, n] = d.split('-').map(Number); return new Date(y, m - 1, n).getTime() }, isDate = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d);
const lookingBack = (what, done) => S.fail(`you're looking back at ${dmy(time.back)}, so ${what} wasn't ${done}: what was is only read. Tap Back to today, then make the change`);
const dmy = d => d.slice(8) + M[+d.slice(5, 7) - 1] + d.slice(0, 4);
const versionAt = (k, id, n) => db.selectValue('select data from changes where kind = ? and id = ? and n <= ? order by n desc limit 1', [k, id, n]);
const record = t => t ? JSON.parse(t, (k, v) => v === null ? '' : v) : {};   // as change-said takes it ([] for none)
// a turn's changes, each record once: [kind, id, its version before the turn, its version after, who]
const turnChanges = t => { const rows = db.selectObjects('select n, kind, id, data, who from changes where turn = ? order by n', [t]), by = new Map();
  for (const c of rows) by.set(c.kind + ' ' + c.id, [c.kind, c.id, by.get(c.kind + ' ' + c.id)?.[2] ?? versionAt(c.kind, c.id, rows[0].n - 1), c.data, c.who, c.n]); return [...by.values()] };
// what undoing a turn keeps: each record's version before it; refused when one has changed since, or while looking back
const undoTurn = c => { const of = S.isCell(c) ? c.f.get('of')?.v : undefined;
  return typeof of === 'string' ? [db.selectValue("select turn from changes where kind = 'messages' and id = ? order by n limit 1", [of]) ?? null, ['messages', 'seen']] : [S.get(c, "turn", up), app?.code.receipt?.quiet ?? []] };   // a page's bookkeeping kinds (its receipt's quiet) are left as they are
function undoing(t, skip = []) {
  if (loop.cut !== null) lookingBack('the undo', 'done');
  const cs = (typeof t === 'number' ? turnChanges(t) : []).filter(([k]) => !skip.includes(k)); if (!cs.length) S.fail("there's no change of yours to undo: Undo takes back the last change you made, and you've made none in this browser yet");
  for (const [k, id, , , , n] of cs) { const later = db.selectObject('select n, who from changes where kind = ? and id = ? and n > ? order by n desc limit 1', [k, id, n]);
    if (later) S.fail(`${id} was changed again after your change (by ${later.who || 'CORE'}), so undoing it would lose that change: open ${id} and change it back by hand`) }
  return cs.map(([k, id, before]) => [k, id, before ?? null]);   // null: there was no version before (added in that turn), so it's taken out
}
const undoWord = S.word('undo', (l, m) => S.effect({ effect: 'undo', cell: m }));
const said = cs => cs.filter(([, , a, b]) => a !== b).slice(0, 12).map(([, id, a, b, who]) => [id, record(a), record(b), who === 'unknown' ? '' : who || '']);   // as change-said takes them: a record back as it was isn't a change
// the time bar's data (time-bar's fields): read at each draw, from the log's indexes
const firstDay = () => time.first ||= isoOf(db.selectValue('select min(at) from changes') ?? dayMs(TODAY));   // the log's first day: no looking back before it
function timeNow() {
  firstDay(); if (time.seen === null) time.seen = db.selectValue('select coalesce(max(n), 0) from changes');   // the log's end as the app opened: the receipt is only ever this visit's
  // the last change you made: from an event of yours (a tap or typing in an app, or Undo), never what a page writes by itself
  // (as it opens, or on its own later event, priority -1: the project home's turns keep other apps' sample records), not a read mark,
  // nor a kind the page calls its bookkeeping (its receipt's quiet: PULSE's read marks, clock and outbox); with only kinds the page has plain words for, those words (say)
  const rc = app.code.receipt, quiet = Array.isArray(rc?.quiet) ? rc.quiet.map(String) : [], plain = rc?.said && typeof rc.said === 'object' ? rc.said : {};
  const t = db.selectValue(`select c.turn from changes c join turns t on t.id = c.turn join events e on e.id = t.event where c.who = ?1 and c.kind not in ('seen', 'meta') and c.kind not in (select value from json_each(?2))
    and e.kind in ('ui', 'undo') and e.priority >= 0 and coalesce(json_extract(e.data, '$.on'), '') != 'begin' and c.n > ?3 order by c.n desc limit 1`, [boot.who || 'unknown', JSON.stringify(quiet), time.seen]);   // only this visit's: a page opening never greets you with an old change of yours
  const ev = t != null && db.selectObject('select e.kind, t.at from turns t join events e on e.id = t.event where t.id = ?', [t]);
  const cs = ev ? turnChanges(t).filter(([k]) => !quiet.includes(k)) : [], rest = cs.filter(([k]) => typeof plain[k] !== 'string');
  const say = !rc || !ev ? '' : ev.kind === 'undo' ? 'You took that back' : rest.length ? '' : String(plain[cs.at(-1)?.[0]] ?? '');
  const mine = ev ? { turn: t, undo: ev.kind === 'undo', when: `at ${stamp(new Date(ev.at)).slice(-5)}`, say } : {};
  time.mine = mine.turn ?? null;
  // looking back, what changed since that day: the records of the app's kinds that belong to a project (the one in view, if it's one), newest first
  const v = state?.f?.get('view')?.v, p = S.isCell(v) ? v.f.get('project')?.v : '', key = time.back && JSON.stringify([time.back, db.selectValue('select max(n) from changes'), p, [...(app.kinds ?? [])]]);
  if (key && time.since?.key !== key) { const from = loop.cut ?? 0, one = typeof p === 'string' && !!db.selectValue("select 1 from records where kind = 'projects' and id = ?", [p]);
    const rows = db.selectObjects(`select c.kind, c.id, c.data, c.who, (select who from changes f where f.kind = c.kind and f.id = c.id and f.n > ?1 order by f.n limit 1) adder, coalesce(c.data, (select data from changes b where b.kind = c.kind and b.id = c.id and b.n < c.n order by b.n desc limit 1)) last
      from (select kind, id, max(n) n from changes where n > ?1 and n <= ?2 and kind in (select value from json_each(?3)) and kind not in ('projects', 'portfolios') group by kind, id) l join changes c on c.n = l.n order by c.n desc`,   // who: who added it, for one added since
      [from, 9e15, JSON.stringify([...(app.kinds ?? [])])]).filter(r => { const q = r.last && JSON.parse(r.last).project; return q && (!one || q === p) });
    const all = rows.map(r => { const a = versionAt(r.kind, r.id, from); return [r.kind, r.id, a, r.data, a ? r.who : r.adder] }).filter(([, , a, b]) => a !== b), changes = said(all);
    time.since = { key, changes, more: all.length - changes.length } }
  const at = Math.round((dayMs(time.back || TODAY) - dayMs(time.first)) / DAY), days = Math.max(0, Math.round((dayMs(TODAY) - dayMs(time.first)) / DAY) - 1);   // the slider's end: yesterday (Back to today is today)
  return { back: time.back, open: time.open, at, days, mine, changes: key ? time.since.changes : [], more: key ? time.since.more : 0 };
}
// the time machine's events: a day (back: the calendar's, the slider's place, or a date typed), Back to today (now), the
// changes since listed or not (list), and Undo
async function timeEvent(e) {
  const v = e.text ?? e.is; if (!app) return;
  if (e.on === 'list') time.open = !time.open;
  if (e.on === 'back' || e.on === 'now') { const first = await use(firstDay), d = e.on === 'now' ? '' : typeof v === 'number' ? isoOf(dayMs(first) + v * DAY + DAY / 2) : isDate(v) ? v : time.back;
    time.back = d >= TODAY ? '' : d && d < first ? first : d; time.open = time.open && !!time.back;   // today, or after it, is now; before the log's first day is its first day
    await use(() => { loop.cut = time.back ? loop.place(dayMs(time.back) + DAY - 1) : null });
    const view = state?.f?.get('view')?.v, p = S.isCell(view) && view.f.get('project')?.v;   // the project in view kept, as again does
    app.begin = { ...app.begin, today: time.back || TODAY, project: typeof p === 'string' ? p : app.begin.project }; inbox.push({ ...app.begin, again: true }) }
  if (e.on === 'undo' && time.mine !== null) await use(() => loop.push('undo', { turn: time.mine }, { retries: 0 }));
  return pump();
}

// ---- Edit, in place (round 15): the editor is fetched and run only when Edit is tapped (an app's start-up never pays for it);
// the app is parked (its code, state and views) and its live state is the editor's preview; Done keeps the edits not saved
// as a draft and runs the app again, as saved: a new version, if Save made one (its state kept unless its start changed)
let parked = null, hush = false;
const settled = async () => { while (live || inbox.length) await new Promise(r => setTimeout(r, 5)) };
async function toMode(m) {
  await settled();
  if (m === 'edit' && time.back) { await timeEvent({ on: 'now' }); await settled() }   // the editor works on today's
  if (m === 'edit' && app && !parked) {
    const shipped = await fetch(new URL('../editor/editor.sp', import.meta.url), { cache: 'no-cache' }).then(r => r.text());
    const [c, n] = await use(() => { for (const v of [latest('editor'), { n: 0, source: shipped }]) { const c = v && code('editor', v.source); if (c && !c.why) return [c, v.n] } return [] });
    if (!c) return note('the editor could not start');
    parked = { app, state, drawnAt }; app = { name: 'editor', version: n, code: c, good: c, kinds: new Set() }; state = c.start; drawnAt = new Map();
    inbox.push(app.begin = { ...parked.app.begin, self: 'editor', pages: await use(names), again: false, edit: parked.app.name }); return pump() }
  if (m === 'browse' && parked) {
    inbox.push({ on: 'leaving' }); hush = true; await pump(); await settled(); hush = false;   // not drawn: the app is next
    const p = parked; parked = null; app = p.app; state = p.state; drawnAt = new Map();
    const v = await use(() => latest(app.name)), c = v && v.n !== app.version && code(app.name, v.source);
    if (c && !c.why) { const fresh = S.show(c.start, 1, 1) !== S.show(app.code.start, 1, 1); app.code = app.good = c; app.version = v.n; if (fresh) state = c.start; inbox.push({ ...app.begin, again: !fresh }) }
    else if (p.wrote) inbox.push({ ...app.begin, again: true });
    return pump() }
}

export async function prepare(text, mine_) {   // the scope pages run in: the library, the view words, the host's words (mine_: a database of tests.js's own)
  if (mine_) { given = db = mine_; E.ready(db); ready(db, LOOP + '\n' + SCHEMA) }
  const src = {}; for (const f of files()) src[f] = await text(new URL('../sprout/' + f, import.meta.url));
  await import('../sprout/wasm.js'); S.choose({ numbers: 'wasm' });   // runs over numbers (the schedule's passes, Monte Carlo) in WebAssembly
  mark('fetched'); const L = library(S, f => src[f]); mark('rings'); const view = views = S.exec(S.load(await text(new URL('./view.sp', import.meta.url)), 'view'), L.up).cell;
  const made = S.exec(S.load(await text(new URL('../apps/made-up.sp', import.meta.url)), 'made-up'), L.up).cell;   // the made-up project every app shares
  const mine = S.fields({ ...host, 'made-up': made }), kinds = (k, w) => S.join.host(L.kind(k), S.fields(w));
  up = S.scope(mine, S.scope(view, L.up));
  loop = makeLoop(db, loopOptions()); S.define(mine, 'wait', loop.words.wait);
  S.define(mine, 'literal-text', kinds('literal-text', textWords())); S.define(mine, 'literal-cell', kinds('literal-cell', cellWords()));
  NAMES = wordsOf([...L.cells, view, mine]); timeBar = field(view, 'time-bar'); mark('view');   // for completion
}
// an app opened: its code (the first of tries that runs, else its shipped source), its start state, and the begin event
function openApp(name, tries, today) {
  app = null;   // none of an earlier open's: a page none of whose versions runs is an error, not the last app again
  for (const t of tries) { const c = code(name, t.source); mark('compiled');
    if (!c.why && !quietly(() => S.toJS(S.call(c.draw, c.start, up, standIn)))[1].length) { app = { name, version: t.n, code: c, good: c }; break }
    note(`version ${t.n || 'shipped'} of ${name} doesn't run (${c.why || 'its draw fails'}), so an older one runs`) }
  // the begin event: today (the demonstration's, so late means what it means in CORE), the project CORE has in view, who
  if (!app) throw new Error(notes.join('; '));
  mark('checked'); state = app.code.start; app.kinds = new Set(); inbox.push(app.begin = { on: 'begin', self: name, pages: given ? names() : boot.pages ?? [], where, today, project: PROJECT, who: boot.who || '', columns: boot.columns ?? [], as: boot.as ?? '', last: boot.last ?? '', again: false, edit: '', apps: catalogue.filter(a => a.name !== name) });
  if (boot.show) inbox.push({ on: 'show', id: boot.show });   // a record found (the quick switcher): its app shows it, if it can
  if (boot.say && name === 'pulse') inbox.push({ on: 'draft', text: String(boot.say) });   // a / or ? line typed in Find: in PULSE's box, unsent (PULSE's own draft)
  return pump();
}
// ---- the list of apps (2/apps/index.html, the one list), each { name, title } in its order: every app's begin event has
// it (less the app itself), the pages that drive the apps fetch each, and the quick switcher finds them
const LIST = new URL('../apps/index.html', import.meta.url);
let catalogue = [], pages = [];   // pages: the list's plain pages (no Sprout), for Find only
const listed = html => [...html.matchAll(/<a href="([a-z][a-z0-9-]*)\.html" data-sprout>([^<]*)<\/a>/g)].map(m => ({ name: m[1], title: m[2] }));
const plainPages = html => [...html.matchAll(/<a href="((?:[a-z][a-z0-9-]*\.html)|(?:\.\.\/[a-z][a-z0-9-]*\/))">([^<]*)<\/a>/g)].filter(m => m[1] !== '../').map(m => ({ name: m[1].replace(/\.html$|^\.\.\/|\/$/g, ''), title: m[2], go: new URL(m[1], LIST).href }));   // Changes waiting, Metrics, the SQLite browser …
// the quick switcher (tab.js, on every page): what's typed found among the apps by name, and among the store's records
// (people too: CORE's contacts) through its full-text index, by id or words; each found [what, id, title, go], go the
// address that opens it: an app; a record (those an app shows first) in the first app whose page reads its kind ("rfis" records), sent show with
// its id, else in PULSE, its thread. Drawn by the view word switcher.
// each kind an app's page reads as it opens (its cell opened; not what it reads aside, as an RFI's links), and the first
// such app: where a record of that kind is shown (kept once worked out: the quick switcher's and the menu's)
let shows = null;
const showsOf = () => shows ??= (() => { const m = new Map();
  for (const a of catalogue) { const src = latest(a.name)?.source ?? '', opened = src.match(/^opened :.*(\n[ \t].*)*/m)?.[0] ?? ''; if (!requiresOf(src).includes('apps')) for (const [, k] of opened.matchAll(/"([a-z][a-z0-9-]*)" records/g)) if (!m.has(k)) m.set(k, a.name) }
  return m })();
const at = (name,id) => {const u=new URL('../apps/'+name+'.html',import.meta.url);u.searchParams.set('project',PROJECT);if(id)u.searchParams.set('show',id);return u.href;};
function find(q) {
  // a / command or a ? question goes to PULSE's box, unsent (1.0's command line; decision 67: one box for talking, commands and the assistant)
  const line = q.trim(), toPulse = /^[/?]\S/.test(line) ? [{ what: 'Command', id: line, title: 'Open the local command panel without running anything', go: '#project-commands' }] : [];
  const w = line.toLowerCase(), tokens=searchWords(line), apps = toPulse.length ? toPulse : Array.isArray(boot.workingTools)
    ? boot.workingTools.filter(a=>matches(searchable(a.name,a.title,a.aliases),tokens)).map(a=>({what:'app',id:a.name,title:a.title,go:a.go}))
    : catalogue.filter(a => (!boot.visibleScreens||boot.visibleScreens.includes(a.name))&&(!CAMP_WORKER||miningNative.has(a.name))&&matches(searchable(a.name,a.title),tokens)).map(a => ({ what: 'app', id: a.name, title: a.title, go: at(a.name) })).concat(pages.filter(a => !CAMP_WORKER && (!boot.visibleScreens||boot.visibleScreens.includes(a.name)) && w && matches(searchable(a.name,a.title),tokens)).map(a => ({ what: 'app', id: a.name, title: a.title, go: a.go })));
  const records = !w || toPulse.length ? [] : use(d => { const shows = showsOf();
    // the project in view first (a portfolio's projects with it), then the rest of what the apps show, then anything else
    const v = state?.f?.get('view')?.v, p = S.isCell(v) ? v.f.get('project')?.v : '', kinds = JSON.stringify([...shows.keys()]);
    const here = typeof p === 'string' && p ? d.selectValues("select id from records where kind = 'projects' and (id = ?1 or data->>'portfolio' = ?1)", [p]) : [];
    const only = JSON.stringify([PROJECT]);   // Harbour Island's records and those of no project
    const seen = new Set(), fresh = rs => rs.filter(r => !seen.has(r.kind + '/' + r.id) && seen.add(r.kind + '/' + r.id));
    return [...fresh(here.length ? E.search(d, { q, kinds, project: JSON.stringify(here), limit: 12 }) : []), ...fresh(E.search(d, { q, kinds, project: only, limit: 12 })), ...fresh(E.search(d, { q, project: only, limit: 24 }))].filter(r => !['projects', 'portfolios'].includes(r.kind) || r.id === PROJECT || (CAMP_WORKER&&r.id===CAMP_PORTFOLIO)||(TRAIL_WORKER&&r.id===TRAIL_PORTFOLIO)).sort((a, b) => (b.id === w) - (a.id === w)).slice(0, 12)   // an id typed in full first
      .map(r => ({ what: r.kind === 'contacts' ? 'person' : r.kind, id: r.id, title: r.title === r.id ? '' : r.title, go: destinationFor(r.kind,r.id,PROJECT)||at('atlas',r.id) })) });   // those an app shows first, each as ranked
  return Promise.resolve(records).then(rs => { const [v, errs] = quietly(() => viewOf(S.call(field(views, 'switcher'), S.list([q, cellJS([...apps.slice(0, w ? 5 : 8), ...rs])]), up), '', new Map(), new Map()));
    say({found:errs.length?null:v,findQuery:q,foundStatus:toPulse.length?'Command preview only':(Math.min(apps.length,w?5:8)+' of '+apps.length+' tools'+(w?' · '+rs.length+' records shown'+(rs.length===12?' (top 12)':''):''))}) });
}
// ---- the right-click menu (decision 144; menu.js draws it, tab.js asks): for one record, what it is, where it opens,
// its next steps, its pieces in the model and its history; not a turn, and the page isn't marked busy. Its next steps are
// found with decision 85's own words under draw's refusal of effects, so finding them never writes: what is drawn for it
// now (TODAY's card, a punch item's Done), and, where its app is the one open, what its record opened shows before its
// fields (an RFI's Send to names, Close). Never while looking back, never Delete or a field. A step chosen is done only
// if it is still offered then: the very event its button sends, pushed as a tap's is, so it's a turn of the loop and
// TRACE names the person
const SKIP = new Set(['delete', 'set', 'take-off', 'link', 'show', 'back', 'open']);
let offered = null, stepsKept = null;   // the steps last offered: { id, steps }; the steps last found, kept while the view drawn and the log stay as they were
function stepsFor(id) {
  if (time.back || parked || !app || ['editor', 'ide'].includes(app.name)) return [];
  const V = w => field(views, w), drawn = drawnAt.get('')?.v, logAt = db.selectValue('select max(n) from changes'), was = S.hooks.effect;
  if (stepsKept?.id === id && stepsKept.drawn === drawn && stepsKept.logAt === logAt && stepsKept.app === app) return stepsKept.steps;   // (opening the record as a person would is most of a second: once per change)
  S.hooks.effect = drawing;
  try {
    const [got] = quietly(() => {
      const cs = drawn ? S.call(V('controls'), drawn, up, drawing) : S.list([]);
      const now = S.toJS(S.call(V('acts-in'), S.list([app.name, cs, S.list([])]), up, drawing));
      const status = S.toJS(cs).filter(c => c.kind === 'button' && c.on?.on === 'set' && c.on.part === 'status' && c.on.id === id).map(c => ({ app: app.name, text: c.text, id, on: c.on, opens: [], needs: [] }));   // a status's next step drawn beside the record (a punch item's Done)
      const own = showsOf().get(kindOf(id)) === app.name && !app.code.requires?.includes('apps');   // its record opened, where its own app is open (not on a page that drives the apps: heavy, and no record's own)
      const opened = own ? S.toJS(S.call(V('record-acts'), S.list([app.name, app.code.page, state, id]), up, drawing)) : [];
      return [...now, ...status, ...opened] }, 3000);
    const seen = new Set();
    const steps = (got ?? []).filter(c => c.id === id && !SKIP.has(c.on?.on) && !seen.has(c.text + JSON.stringify(c.on)) && seen.add(c.text + JSON.stringify(c.on)))
      .map(c => { const last = c.opens?.at(-1), box = (c.needs || []).find(x => x.kind === 'text-box');
        return { text: c.text, on: c.on, opens: (c.opens || []).filter(o => o && Object.keys(o).length), group: last?.on === 'open' ? String(last.is ?? '') : '', answer: !!box, hint: box?.text ?? '' } });
    if (!got) return null;   // cut short (a turn's time): said, never kept
    stepsKept = { id, drawn, logAt, app, steps }; return steps;
  } finally { S.hooks.effect = was }
}
const kindOf = id => { const own = [...(app?.kinds ?? [])];   // the kinds an app shows by the table's key first (a whole scan of the records is most of a second on the island)
  return db.selectValue('select kind from records where kind in (select value from json_each(?1)) and id = ?2 order by kind in (select value from json_each(?3)) desc limit 1', [JSON.stringify([...new Set([...own, ...showsOf().keys()])]), id, JSON.stringify(own)])
    ?? db.selectValue('select kind from records where id = ? limit 1', [id]) };
const whenFree = async () => { while (live) await new Promise(r => setTimeout(r, 20)) };   // never between the slices of a turn
async function menuFor({ n, id }) {
  await whenFree();
  const r = await use(d => { const kind = kindOf(id); if (!kind) return { n, missing: true };
    const data = JSON.parse(d.selectValue('select data from records where kind = ? and id = ?', [kind, id])), goName = showsOf().get(kind);
    const listed = goName && catalogue.some(a => a.name === goName), src = listed ? latest(goName)?.source ?? '' : '', here = goName === app?.name;
    // the model's pieces it is, or names through its activity, component or links: component and activity ids, as 4D pairs them (a component's name is its element's)
    const named = [id, ...['activity', 'component'].map(f => data[f]), ...String(data.links ?? '').split(',')].map(x => String(x ?? '').trim()).filter(Boolean);
    const fourD = d.selectValues(`with c as (select r.id, r.data->>'activity' activity from records r where r.kind = 'components' and exists (select 1 from records e where e.kind = 'model-elements' and e.data->>'element' = r.data->>'name'))
      select id from c where id in (select value from json_each(?1)) union select activity from c where activity in (select value from json_each(?1))`, [JSON.stringify(named)]);
    // Prefer actual model elements over sending a selected record into an old
    // fixed Lab renderer. Multiple matches remain separately selectable.
    const modelLinks=fourD.length?d.selectObjects(`select distinct e.id,e.data->>'element' title from records c join records e on e.kind='model-elements' and e.data->>'element'=c.data->>'name' where c.kind='components' and (c.id in (select value from json_each(?1)) or c.data->>'activity' in (select value from json_each(?1))) and (e.data->>'model'=?2 or e.data->>'project'=?2) order by e.id limit 8`,[JSON.stringify(fourD),PROJECT]).map(e=>({text:e.title||e.id,href:destinationFor('model-elements',e.id,PROJECT)})).filter(e=>e.href):[];
    // its history: the newest five versions from the change log, when, who (TRACE) and what changed, in its labels' words
    const labels = Object.fromEntries((APPS.find(a => a.data === kind)?.fields || []).map(f => [f.k, f.label]));
    const history = d.selectObjects('select n, at, data, who from changes where kind = ? and id = ? order by n desc limit 5', [kind, id]).map(c => {
      const was = versionAt(kind, id, c.n - 1), a = was ? JSON.parse(was) : null, b = c.data ? JSON.parse(c.data) : null;
      const what = !b ? 'taken out' : !a ? 'added' : [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => JSON.stringify(a[k] ?? '') !== JSON.stringify(b[k] ?? '')).map(k => (labels[k] ?? k).toLowerCase()).join(', ') || 'saved as it was';
      return `${stamp(new Date(c.at))}${c.who && c.who !== 'unknown' ? `, ${c.who}` : ''}: ${what}` });
    return { n, id, kind, type:data.type||'', project: data.project || '', title: String(data.title ?? data.name ?? data.subject ?? data.summary ?? ''), go: destinationFor(kind,id,PROJECT)||(listed?at(goName,id):''), app: listed ? catalogue.find(a => a.name === goName).title : '', here, show: here && /^\s+"show",/m.test(app.code.source),
      steps: null, modelLinks, fourD, fourDGo: fourD.length ? new URL(`../lab/4d.html?show=${fourD.map(encodeURIComponent).join(',')}&for=${encodeURIComponent(id)}`, import.meta.url).href : '',
      history, historyGo: listed && /history-view/.test(src) };
  });
  say({ menu: r }); if (r.missing) return;
  // then its next steps, found as a person would (record-acts): the menu is in use while they are
  await whenFree(); const found = await use(() => stepsFor(id)), steps = found ?? []; offered = { id, steps };
  say({ menu: { n, id, cut: !found, steps: steps.map(({ text, group, answer, hint, opens }, k) => ({ text, group, answer, hint, k, opens: opens.length > 0 })) } });
}
// a step from the menu: done only if that very step is still offered for the record now; else said, and nothing changes
async function menuStep({ id, k, text }) {
  await whenFree(); const was = offered?.id === id ? offered.steps[k] : null;
  const now = await use(() => stepsFor(id)) ?? [], same = was && now.find(s => s.text === was.text && JSON.stringify(s.on) === JSON.stringify(was.on));
  if (!same || same.text !== text) { note(`${text} isn't offered for ${id} now, so nothing changed.`); return pump() }
  for (const e of same.answer ? same.opens : []) inbox.push(e);   // a step that needs words: its record opened at its box, never done blind
  if (!same.answer) inbox.push(same.on); return pump();
}
// for tests.js: open an app on the given database through the real loop (as who), and give back its state; send it an
// event as the tab sends it (a time bar's framed as the host's); each once its work in the background is done
const drained = async () => { while (live || inbox.length || loop.nextDue() !== null) await new Promise(r => setTimeout(r, 1)) };
export async function opened(name, source, today, who) { if (who) boot = { ...boot, who }; time = { ...time, open: false, back: '', since: null, seen: null }; loop.cut = null; await openApp(name, [{ n: 0, source }], today); await drained(); return S.show(state, 1, 1) }   // as it's stored: canonical text
export async function sent(event) { await onmessage({ data: { event } }); await drained(); return S.toJS(state) }
export { check, drawing, viewOf }; export const scopeUp = () => up, store = () => db, looper = () => loop;
// a file's text, fetched once (an app with no page of its own is one of 1.0's registers, register.sp); kept by the browser
// for the host's 5 minutes, as the scripts are (so a page just published can take that long to show on a reload)
const got = new Map(), text = u => { u = appSourceURL(String(u)); if (!got.has(u)) got.set(u, fetch(u).then(r => r.ok || !/\/apps\/[a-z0-9-]+\.sp$/.test(u) || u.endsWith('/register.sp') ? (r.ok ? r.text() : Promise.reject(new Error("Could not load "+u))) : text(new URL('register.sp', u)))); return got.get(u) };
// in a tab's worker, begun as soon as it loads, before the tab's boot comes (the app's shell starts the worker first):
// SQLite opened; the library's files and the view words fetched and compiled (and the numbers' WebAssembly loaded)
const early = typeof WorkerGlobalScope === 'function' && self instanceof WorkerGlobalScope ? (() => {
  for (const u of [...files().map(f => new URL('../sprout/' + f, import.meta.url)), new URL('./view.sp', import.meta.url), new URL('../apps/made-up.sp', import.meta.url), LIST]) text(u).catch(() => {});
  const o = open(), p = prepare(text); o.catch(() => {}); p.catch(() => {}); return { open: o, prepare: p } })() : null;   // the library compiled while SQLite starts
onmessage = async ({ data }) => {
  if(startupFailed)return;
  if (data.who !== undefined) { boot = { ...boot, who: String(data.who) }; if (app) app.begin = { ...app.begin, who: boot.who }; return }   // the person named themselves in a page (PULSE's first send): the turns after are theirs
  if (data.event?.host === 'time') return timeEvent(data.event.event);
  if (data.event?.host === 'menu') return menuStep(data.event).catch(e => { note(`the menu failed: ${e.message}`); return pump() });
  if (data.menu) return menuFor(data.menu).catch(e => say({ menu: { n: data.menu.n, missing: true }, broken: e.stack }));
  if (data.event) { inbox.push(data.event); return pump() }
  if (data.halThread) {
    const { id, token } = data.halThread, scope = app?.begin?.project || PROJECT;
    if (typeof id !== "string" || !/^[a-z0-9][a-z0-9_-]{0,99}$/.test(id)) return;
    try {
      const answer = await use(() => {
        const r = db.selectValue("select data from records where kind='field-reports' and lower(id)=? and json_extract(data,'$.project')=?", [id,scope]);
        const ms = db.selectValues("select data from records where kind='messages' and json_extract(data,'$.project')=? and (lower(json_extract(data,'$.thread'))=? or lower(json_extract(data,'$.capture.id'))=?) order by pos desc limit 6", [scope,id,id]).reverse().map(x=>JSON.parse(x));
        return {r:r?JSON.parse(r):null,ms};
      });
      say({halThread:{token,...answer}});
    } catch {say({halThread:{token,error:true}})}
    return;
  }
  if (data.find !== undefined) {if(Array.isArray(data.workingTools))boot.workingTools=data.workingTools;return find(String(data.find)).catch(e => say({ found: null, broken: e.stack }));}
  if (data.mode) return toMode(data.mode);
  if (data.hidden) { if (data.unsaved) { inbox.push({ on: 'leaving' }); await pump() } return E.run('save') }   // (edits not saved: the page keeps a draft first)   // the tab was hidden: the store let go at once (and in memory, its copy saved)
  if (!data.boot) return;
  const b = boot = data.boot;
  t0 = performance.now(); for (const k in marks) marks[k] -= Math.round(t0); marks.origin = performance.timeOrigin + t0;   // marks made before the boot (the early start) come out below 0
  for (const u of Object.values(b.pages)) text(u).catch(() => {});   // fetched while SQLite opens
  startupStage="opening project storage";
  try {
    await (early?.open ?? open()); lap('sqlite'); mark('sqlite'); startupStage="loading the Sprout runtime";
    await (early?.prepare ?? prepare(text)); lap('sprout');
    startupStage="checking saved app versions"; await movePages();
    startupStage="loading shipped app sources"; const [shipped, list] = await Promise.all([Promise.all(Object.entries(b.pages).map(async ([name, url]) => [name, await text(url)])).then(Object.fromEntries), text(LIST)]);
    catalogue = listed(list); pages = plainPages(list);
    if (requiresOf(shipped[b.app] ?? '').includes('apps')) {   // a page that drives the apps (PULSE, the project home): every app in the list, kept too
      const more = catalogue.map(a => a.name).filter(n => !(n in shipped));
      Object.assign(shipped, Object.fromEntries(await Promise.all(more.map(async n => [n, await text(new URL(`${n}.sp`, LIST))])))) }
    else {   // a page that reads another's ("path" begun-with e: what waiting on an RFI costs, PATH's own words): that page too, kept
      const named = [...new Set([...(shipped[b.app] ?? '').matchAll(/"([a-z][a-z0-9-]*)" begun-with\b/g)].map(m => m[1]))].filter(n => !(n in shipped) && catalogue.some(a => a.name === n));
      Object.assign(shipped, Object.fromEntries(await Promise.all(named.map(async n => [n, await text(new URL(`${n}.sp`, LIST))])))) }
    // the demonstration if nothing is kept yet; shipped pages: a newer one is added unless edited, all in one turn;
    // the app: the newest version of its page that runs (with ?shipped, the one shipped), else older ones, else the shipped file
    startupStage="checking local project and app records"; const tries = await use(() => { seedDemo(b.again); const seeds = [];
      for (const [name, src] of Object.entries(shipped)) { const l = latest(name); if (!l || (l.origin === 'shipped' && l.source !== src)) seeds.push({ name, source: src, origin: 'shipped' }) }
      if (seeds.length) loop.push('seed', { pages: seeds }, { retries: 0 });
      boot.pages = [...new Set([...names(), ...seeds.map(p => p.name)])].sort();
      return b.shipped ? [] : db.selectObjects('select n, source from versions where name = ? order by n desc', [b.app]) });
    startupStage="reading available projects"; say({ projects: await use(() => db.selectObjects("select kind, id, coalesce(json_extract(data, '$.title'), id) title from records where kind in ('portfolios', 'projects') order by kind, pos").filter(r => r.id === PROJECT || (CAMP_WORKER&&r.id===CAMP_PORTFOLIO)||(TRAIL_WORKER&&r.id===TRAIL_PORTFOLIO))), project: PROJECT, stale: stale && DEMO_VERSION });   // the frame's project picker (and the tab's line when the demonstration is newer than the records kept)
    startupStage="opening the working app"; mark('pages'); await openApp(b.app, [...tries, { n: 0, source: shipped[b.app] }], TODAY);   // today: the demonstration's, as 2027-04-19 (it sorts as text)
  } catch (e) { failStartup(e) }
};
