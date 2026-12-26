// The loop (the owner, 04DEC2026): SQLite is its memory and its scheduler; the host is only a pump. The queue of events,
// what runs next, who listens to what, the runs that wait, and a record of every turn are rows. A turn takes the next
// event, runs it, carries out its effects (held until the run finishes cleanly), adds the events they cause and marks its
// own done, in one transaction; if anything fails, nothing is kept and the event stays. Every change to the store goes
// through an effect in a turn: triggers add the event each change causes, in the same transaction, pointing at its cause.
// A person's event with nothing ahead of it is written in its own turn's transaction (decision 77): one commit, not two.
// The store is 2.0's own (store-worker.js; decision 105): records (current) and changes (the log, only ever added) are its,
// and so are the queue (events) and now; a record is JSON there. This file adds what only the loop needs.
import * as S from '../sprout/compile.js';
import { keep } from './store-worker.js';

export const SCHEMA = `
create table if not exists code(hash text primary key, source text not null) without rowid;
create table if not exists listeners(kind text not null, page text not null, word text not null, primary key (kind, page, word)) without rowid;
create table if not exists waits(id integer primary key, kind text not null, hash text not null, word text not null, message text not null, log text not null, state text not null default 'waiting');
create table if not exists turns(id integer primary key, event integer not null, who text not null, page text, hash text, grant_by text, at real not null);
create table if not exists requires(page text not null, hash text not null, effect text not null);
create index if not exists changes_by_turn on changes(turn) where turn is not null;
create index if not exists changes_by_who on changes(who, n) where turn is not null;
create index if not exists events_next on events(priority desc, due, id) where state = 'waiting' and tries <= retries;
create index if not exists events_due on events(due) where state = 'waiting' and tries <= retries;
create index if not exists events_by_cause on events(cause, depth) where cause is not null;`;
// the events table only grows (each turn's event stays, done, for causes and the record of turns); the indexes keep done
// events, and failed ones out of tries, out of what a turn reads: next, nextDue and the cascade check cost the same at
// 50,000 past events as at none. An index is not a change of shape (decision 78 compares columns): every open makes it
// The tables' shape, kept in pragma user_version: one more each time a table here or in the worker changes shape. On a
// database of another number, a table whose columns differ (an older version's) is renamed aside, never deleted, and
// made again; the triggers (logic, not data) are made again too. Shape 2: the records are 1.0's (decision 80).
export const SHAPE = 2;
export function ready(db, schema) {
  if (db.selectValue('pragma user_version') === SHAPE) return db.exec(schema);
  const cols = (t, s) => JSON.stringify(db.selectArrays('select name, type, "notnull", pk from pragma_table_info(?, ?)', [t, s]));
  db.exec('begin; pragma legacy_alter_table = on');   // so a trigger on another table keeps naming the new one
  try {
    for (const [, t, body] of schema.matchAll(/create table if not exists (\w+)(\([\s\S]*?\)(?: without rowid)?);/g)) {
      if (!db.selectValue("select 1 from sqlite_master where type = 'table' and name = ?", [t])) continue;
      db.exec(`create temp table shape_wanted${body}`); const same = cols(t, 'main') === cols('shape_wanted', 'temp'); db.exec('drop table temp.shape_wanted');
      if (same) continue;
      let aside = `${t}_before_shape_${SHAPE}`; for (let k = 2; db.selectValue('select 1 from sqlite_master where name = ?', [aside]); k++) aside = `${t}_before_shape_${SHAPE}_${k}`;
      db.exec(`alter table ${t} rename to ${aside}`);
      for (const g of db.selectValues("select name from sqlite_master where type = 'trigger' and tbl_name = ?", [aside])) db.exec(`drop trigger ${g}`) }
    for (const [, g] of schema.matchAll(/create trigger if not exists (\w+)/g)) db.exec(`drop trigger if exists ${g}`);
    db.exec(schema); db.exec(`pragma user_version = ${SHAPE}; commit; pragma legacy_alter_table = off`);
  } catch (e) { try { db.exec('rollback; pragma legacy_alter_table = off') } catch (x) {} throw e }
}
// a record as a page reads it: CORE's JSON, every field its kind lists there (fields) and "" where CORE left one out (it
// keeps no empty field; JSON's null is "" too); and back: an empty field (or none) is left out again, for a kind CORE
// lists (a kind only 2.0 has keeps its fields as they are, since nothing would fill them in again)
export const fromRecord = (text, fields = []) => { const o = JSON.parse(text, (k, v) => v === null ? '' : v); for (const f of fields) if (!(f in o)) o[f] = ''; return Object.assign(S.fromJS(o), { stored: true }) };   // its fields have no order: ! is an error
export const toRecord = (cell, fields) => { const o = S.toJS(cell), none = v => v === '' || (v && typeof v === 'object' && v['#none'] === true);
  return JSON.stringify(fields ? Object.fromEntries(Object.entries(o).filter(([, v]) => !none(v))) : o) };
const two = n => String(n).padStart(2, '0'), logged = at => { const d = new Date(at); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}` };
export function hash(s) {   // a code's hash (FNV-1a, two lanes)
  let a = 0x811c9dc5, b = 0x9747b28c; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 0x5bd1e995) }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}
class Waiting { constructor(e) { this.e = e } }
const real = f => Object.assign(f, { real: true });   // a turn's handler: effects carried out (one sent from a held step of a cell is an error, hold.js)

// o: { up: the scope pages run in; route(ev): { fn, msg, page, hash, word } for an event, or null; effects: { name: { result(e, run),
// carry(e, run), adds(e, run) } }; done(ev, result, run); failed(ev, error, run); who; fields(kind): the fields CORE lists }
// (use: the database again, as the store opens it again after letting another tab have it; its statements are made again)
export function makeLoop(db, o) {
  // the statements a turn uses, each prepared once when first used (a select gives its first column, or null when there's no row)
  const one = st => (...b) => { try { if (b.length) st.bind(b); return st.step() ? st.get(0) : null } finally { st.reset(true) } };
  let made = {}; const sql = new Proxy({}, { get: (t, k) => made[k] ??= one(db.prepare(Q[k])) });
  const Q = { counter: 'select max(n) from changes where kind = ?',
    add: 'insert into events(kind, data, due, priority, retries, state, tries) values (?, ?, ?, ?, ?, ?, ?)', done: `update events set state = 'done' where id = ?`,
    from: 'delete from now', now: 'insert into now values (?, ?)', deep: 'select max(depth) from events where cause = ?',
    turn: 'insert into turns(event, who, page, hash, grant_by, at) values (?, ?, ?, ?, ?, ?)' };
  const counter = kind => sql.counter(kind) ?? 0;
  // as of a moment: the log up to its last change made by then. The log's own number orders it, never the device's
  // clock: the moment's place is just before the first change logged after it, so a change logged later with an earlier
  // clock (a phone's clock set back) still comes after (2/lab/, experiment 3)
  const AS_OF = `select c.id, c.data from (select id, max(n) n from changes where kind = ?1 and n <= ?2 group by id) l join changes c on c.n = l.n
    left join records r on r.kind = ?1 and r.id = c.id where c.data is not null order by coalesce(r.pos, 1e9), c.n`;
  let current = null, hand = null;   // hand: a person's event with nothing ahead of it, not yet a row: it becomes one in its turn's transaction
  const put = (ev, state, tries = 0) => { sql.add(ev.kind, ev.data, 0, ev.priority, ev.retries, state, tries); ev.id = db.selectValue('select last_insert_rowid()') };
  const L = {
    use(d) { if (d !== db) { db = d; made = {} } },
    cut: null,   // looking back: the log's number the records are read as of (null: now); nothing is kept meanwhile
    place: when => db.selectValue('select coalesce((select n from changes where at > ? order by n limit 1), (select coalesce(max(n), 0) + 1 from changes)) - 1', [when]),
    // an event from outside a turn (a person, a timer, the host); with now, when nothing waits, it's held and written with its turn (one commit, not two)
    push(kind, data, { due = 0, priority = 0, retries = 2, now = false } = {}) {
      const ev = { id: null, kind, data: JSON.stringify(data), depth: 0, priority, retries };
      if (now && !due && !hand && !L.next()) hand = ev; else sql.add(kind, ev.data, due, priority, retries, 'waiting', 0) },
    next: () => { if (hand) { const ev = hand; hand = null; return ev } return db.selectObject(`select id, kind, data, depth from events indexed by events_next where state = 'waiting' and due <= ? and tries <= retries order by priority desc, due, id limit 1`, [Date.now()]) },
    nextDue: () => hand ? 0 : db.selectValue(`select min(due) from events where state = 'waiting' and tries <= retries`) ?? null,
    causes: id => db.selectObjects('with recursive c(id, kind, cause, depth) as (select id, kind, cause, depth from events where id = ? union all select e.id, e.kind, e.cause, e.depth from events e join c on e.id = c.cause) select * from c', [id]),
    begin(ev) {   // a run for an event: a waiting run it wakes (run again from the top), else the run its route gives
      const w = db.selectObject(`select * from waits where state = 'waiting' and kind = ? order by id limit 1`, [ev.kind]);
      let r = w ? (() => { const page = S.exec(S.load(db.selectValue('select source from code where hash = ?', [w.hash])), o.up, { effect: () => true }).cell, log = JSON.parse(w.log);
        return { fn: S.get(page, w.word, o.up), msg: S.fromJS(JSON.parse(w.message)), page: null, hash: w.hash, word: w.word, replay: log.effects, was: log.was, wait: w.id } })() : o.route(ev);
      if (!r) { if (ev.id === null) put(ev, 'done'); return null }   // no one listens to it
      return L.restart({ ...r, ev, reruns: 0 });
    },
    restart: r => Object.assign(r, { run: null, held: [], log: [], reads: new Map(), was: r.was ?? {}, pos: 0, spent: 0 }),
    // a step of the loop: the run goes on until it finishes, waits, or its time is up (then it pauses between its own
    // steps, one level deep: a step that sends a message runs to its end). True when done with.
    // A turn has the same time limit as everything else (o.limit, else the engine's RUNAWAY, 5 s), counted across its
    // steps: a run still going then is stopped, its event failed and nothing it did kept, and the store is free again.
    step(r, budget = Infinity) {
      const t0 = performance.now(), end = t0 + budget, was = S.hooks.effect, limit = o.limit ?? S.RUNAWAY; current = r; S.turn(); S.hooks.effect = real(e => answer(r, e));   // turn: a held step with an effect runs at most once a turn
      try { return S.within(limit - r.spent, () => {
          if (!r.fn?.fn) return L.commit(r, S.call(r.fn, r.msg, o.up));   // a host's word: at once
          r.run ??= S.openCall(r.fn, r.msg, o.up);
          return S.deep(() => S.advance(r.run, () => performance.now() < end)) ? L.commit(r, r.run.result) : false }, limit) }
      catch (e) { if (e instanceof Waiting) return L.commit(r, undefined, e.e); return failed(r, e) }
      finally { current = null; S.hooks.effect = was; r.spent += performance.now() - t0 }
    },
    commit(r, result, wait) {
      // the safety rule: no check for a run that read nothing, wrote nothing, or only added; else what it read must be as it was
      const writes = r.held, adds = writes.every(e => o.effects[e.effect]?.adds?.(e, r));
      if (r.reads.size && writes.length && !adds && [...r.reads].some(([k, n]) => counter(k) !== n)) {   // changed since: run the whole run again
        r.reruns++; L.restart(r); return r.reruns > 2 ? L.step(r) : false }   // in turns like the first time; the third time at once, so nothing can change meanwhile
      const held = r.ev.id === null;
      try {
        db.exec('begin'); if (held) put(r.ev, 'done'); sql.from(); sql.now(r.ev.id, r.ev.depth);
        sql.turn(r.ev.id, o.who ?? 'unknown', r.page ?? null, r.hash ?? null, null, Date.now()); r.turn = db.selectValue('select last_insert_rowid()');
        for (const e of writes) o.effects[e.effect].carry(e, r);
        if (wait) db.exec({ sql: 'insert into waits(kind, hash, word, message, log) values (?, ?, ?, ?, ?)', bind: [S.get(wait.cell, 'for', o.up), r.hash, r.word, JSON.stringify(S.toJS(r.msg)), JSON.stringify({ effects: r.log, was: r.was })] });
        if (r.wait) db.exec({ sql: `update waits set state = 'done' where id = ?`, bind: [r.wait] });
        if (!held) sql.done(r.ev.id);
        if (sql.deep(r.ev.id) > 3) S.fail('a cascade of events went more than 3 deep (EVENT-LOOP.md rule 6)');
        sql.from(); db.exec('commit');
      } catch (e) { try { db.exec('rollback') } catch (x) {} if (held) r.ev.id = null; return failed(r, e) }
      if (!wait) o.done?.(r.ev, result, r);
      return true;
    },
    // the loop's words for pages: "rfis" records (a kind's records now, in CORE's order; what was read is noted, for the
    // safety rule and for was), "rfis" was r (a record as this run first read it, before a wait), history, wait
    words: {
      records: S.word('records', kind => { const r = current; if (r && !r.reads.has(kind)) r.reads.set(kind, counter(kind));
        if (L.cut === null && S.use.query === 'sql') return lazy({ kind, r, where: '', args: [], order: [] });
        const rows = L.cut === null ? db.selectObjects('select id, data from records where kind = ? order by pos', [kind]) : db.selectObjects(AS_OF, [kind, L.cut]);
        return S.list(rows.map(x => { if (r) r.was[kind + '/' + x.id] ??= x.data; return fromRecord(x.data, o.fields?.(kind)) })) }, { now: true }),
      // The register detail view only needs explicitly named rows and possible backlinks.
      // Read the same per-kind revision and preserve historical views; filter candidate JSON in
      // SQLite, then the existing Sprout link-ids function verifies exact links before display.
      // Unlike unary records, related receives a filter after the kind.
      // Do not mark it now: that would execute without arg and discard the query.
      related: S.word('related', (kind, arg) => {
        const r=current;if(r&&!r.reads.has(kind))r.reads.set(kind,counter(kind));
        const q=S.toJS(arg),id=typeof q?.id==='string'?q.id:'',ids=Array.isArray(q?.ids)?q.ids.map(String):[];
        // Project-home geometry only needs macros and actual tower slabs,
        // and context only uses macro components. Filter before creating
        // thousands of Sprout cells; this remains a read-only scope query.
        // Historical views apply the exact same predicate to as-of rows.
        const dashboardModel=kind==='model-elements'&&q?.dashboardModel===true;
        const dashboardComponents=kind==='components'&&q?.dashboardComponents===true;
        const dashboardPackages=kind==='wbs'&&q?.dashboardPackages===true;
        const dashboardNeeds=q?.dashboardNeeds===true&&['rfis','submittals','punch','changes','actions'].includes(kind);
        if(dashboardModel||dashboardComponents||dashboardPackages||dashboardNeeds){
          const day=typeof q?.today==='string'?q.today:'';
          const statuses={
            rfis:"coalesce(json_extract(data,'$.status'),'')!='Closed'",
            submittals:"json_extract(data,'$.status') in ('Submitted','Under review')",
            punch:"json_extract(data,'$.status')='Done'",
            changes:"json_extract(data,'$.status')='Pending'",
            actions:"json_extract(data,'$.status')='Open' and coalesce(json_extract(data,'$.due'),'')!='' and json_extract(data,'$.due')<=?"
          };
          const predicate=dashboardModel
            ? "(json_extract(data,'$.model')='harbour-island' and coalesce(json_extract(data,'$.detailOf'),'')='') or (json_extract(data,'$.ifc')='IfcSlab' and substr(json_extract(data,'$.detailOf'),1,9)='hi-tower-')"
            : dashboardComponents?"coalesce(json_extract(data,'$.detailOf'),'')=''"
            : dashboardPackages?"json_extract(data,'$.type')='IWP'":statuses[kind];
          const match=x=>{let a;try{a=JSON.parse(x.data)}catch{return false}
            if(dashboardModel)return (a.model==='harbour-island'&&(a.detailOf==null||a.detailOf===''))||(a.ifc==='IfcSlab'&&typeof a.detailOf==='string'&&a.detailOf.startsWith('hi-tower-'));
            if(dashboardComponents)return a.detailOf==null||a.detailOf==='';
            if(dashboardPackages)return a.type==='IWP';
            return kind==='rfis'?a.status!=='Closed':kind==='submittals'?['Submitted','Under review'].includes(a.status):kind==='punch'?a.status==='Done':kind==='changes'?a.status==='Pending':a.status==='Open'&&typeof a.due==='string'&&a.due!==''&&a.due<=day};
          const args=dashboardNeeds&&kind==='actions'?[kind,day]:[kind];
          const scope=dashboardNeeds?"coalesce(json_extract(data,'$.project'),'') in ('','harbour-island')":"json_extract(data,'$.project')='harbour-island'";
          const rows=L.cut===null
            ? db.selectObjects("select id,data from records where kind=? and "+scope+" and ("+predicate+") order by pos",args)
            : db.selectObjects(AS_OF,[kind,L.cut]).filter(x=>{try{const a=JSON.parse(x.data);return (a.project==='harbour-island'||dashboardNeeds&&!a.project)&&match(x)}catch{return false}});
          return S.list(rows.map(x=>{if(r)r.was[kind+'/'+x.id]??=x.data;return fromRecord(x.data,o.fields?.(kind))}));
        }
        // An exact-set relation query is used by the schedule detail: index the
        // input IDs once, scan each JSON record once, and return only candidates
        // that cite a source in explicit link/package/activity fields. It avoids
        // one substring SQL query per component and preserves historical cuts.
        const refs=new Set(Array.isArray(q?.references)?q.references.filter(v=>typeof v==='string'&&v):[]);
        const constrainedWbs=kind==='wbs'&&q?.holding===true;
        const direct=new Set(ids),normal=v=>String(v??'').trim().replace(/\s+/g,' ');
        const references=x=>{if(!refs.size)return false;if(refs.has(x.id))return true;
          let a;try{a=JSON.parse(x.data)}catch{return false}
          for(const k of ['wbs','cwp','pwp','activity'])if(refs.has(normal(a?.[k])))return true;
          for(const k of ['from','links'])for(const item of Array.isArray(a?.[k])?a[k]:String(a?.[k]??'').split(','))if(refs.has(normal(item)))return true;
          return false};
        // Native holds-work admits only constrained IWPs as WBS holds. Apply
        // this exact, opt-in candidate predicate before materializing cells;
        // normal related lookups (including historical cuts) stay unchanged.
        const isHoldingWbs=x=>{if(!constrainedWbs)return true;try{const a=JSON.parse(x.data);return a.type==='IWP'&&a.status==='Constrained'}catch{return false}};
        const match=x=>isHoldingWbs(x)&&(direct.has(x.id)||(id&&x.data.includes(id))||references(x));
        const rows=L.cut===null?(refs.size?db.selectObjects("select id,data from records where kind=?"+(constrainedWbs?" and json_extract(data,'$.type')='IWP' and json_extract(data,'$.status')='Constrained'":"")+" order by pos",[kind]).filter(match):db.selectObjects("select id,data from records where kind=? and (id in (select value from json_each(?)) or (?<>'' and instr(data,?)>0)) order by pos",[kind,JSON.stringify(ids),id,id]).filter(isHoldingWbs)):db.selectObjects(AS_OF,[kind,L.cut]).filter(match);
        return S.list(rows.map(x=>{if(r)r.was[kind+'/'+x.id]??=x.data;return fromRecord(x.data,o.fields?.(kind))}));
      }),
      was: S.word('was', (kind, rec) => { const t = current?.was[kind + '/' + S.get(rec, 'id', o.up)]; return t ? fromRecord(t, o.fields?.(kind)) : rec }),
      // "submittals" history: every version of a kind's records in the log, oldest first (a record's earlier revisions), each
      // with when it was logged (logged: 2027-04-19 14:05, this device's time) and who (logged-by: "" for CORE's seed), for ring 3's history-of
      history: S.word('history', kind => { const r = current; if (r && !r.reads.has(kind)) r.reads.set(kind, counter(kind));
        return S.list(db.selectObjects('select data, at, who from changes where kind = ? and data is not null and n <= ? order by n', [kind, L.cut ?? 9e15]).map(c => fromRecord(JSON.stringify({ ...JSON.parse(c.data), logged: logged(c.at), 'logged-by': c.who ?? '' }), o.fields?.(kind)))) }, { now: true }),
      wait: S.word('wait', (l, m) => S.effect({ effect: 'wait', cell: m })),
    },
    // a record kept, logged with who and this turn (only inside a turn's carry): a new one at the end of its list, a changed one in its place
    store(kind, cell, r) { const id = String(S.get(cell, 'id', o.up)), pos = db.selectValue('select pos from records where kind = ? and id = ?', [kind, id]) ?? db.selectValue('select coalesce(max(pos), -1) + 1 from records where kind = ?', [kind]);
      keep(db, [[kind, id, toRecord(cell, o.fields?.(kind)), pos]], [], o.who ?? null, r?.turn ?? null) },
    // a version from the log kept again, as it was (its JSON; null: the record taken out): an undo's door
    restore(kind, id, data, r) { const pos = db.selectValue('select pos from records where kind = ? and id = ?', [kind, id]) ?? db.selectValue('select coalesce(max(pos), -1) + 1 from records where kind = ?', [kind]);
      keep(db, data === null ? [] : [[kind, id, data, pos]], data === null ? [[kind, id]] : [], o.who ?? null, r?.turn ?? null) },
    exists: (kind, id) => !!db.selectValue('select 1 from records where kind = ? and id = ?', [kind, id]),
  };
  // ---- stored records read only when looked at, and keep, sort and sum-by over them as SQL (decision 100). q: the kind,
  // the run that read it, a where clause with its arguments, and the order (newest sort first, then pos). Every step
  // translated is checked first against the very records it would see: a field missing (one the kind doesn't list), a
  // type its comparison would fail on, a number that isn't whole where = rounds to 15 digits, text past ASCII where it is
  // ordered (JavaScript orders by UTF-16, SQLite by code point); any of these and undefined comes back, and Sprout does it.
  // A cell kept past its turn still answers as of when it was read: once the kind has changed since, its rows come from
  // the log as of then (the AS_OF way), the same SQL over them.
  const ord = q => [...q.order, 'pos'].join(', '), FRESH = 'with recs as (select kind, id, pos, data from records) ',
    THEN = `with recs(kind, id, pos, data) as (select c.kind, c.id, coalesce(r.pos, 1e9 + c.n), c.data from (select id, max(n) n from changes where kind = ? and n <= ? group by id) l join changes c on c.n = l.n
      left join records r on r.kind = c.kind and r.id = c.id where c.data is not null) `;
  const ask = (q, how, sql, args = [], tail = []) => { const fresh = counter(q.kind) === q.c0;
    return db[how]((fresh ? FRESH : THEN) + sql.replace('@', `from recs where kind = ?${q.where}`), [...(fresh ? [] : [q.kind, q.n0]), ...args, q.kind, ...q.args, ...tail]) };
  function lazy(q) { q.c0 ??= counter(q.kind); q.n0 ??= db.selectValue('select coalesce(max(n), 0) from changes'); const lim = q.limit !== undefined ? ` limit ${q.limit}` : '', n = () => Math.min(ask(q, 'selectValue', 'select count(*) @'), q.limit ?? Infinity);
    return S.stored(n, () => ask(q, 'selectObjects', `select id, data @ order by ${ord(q)}${lim}`).map(x => { if (q.r) q.r.was[q.kind + '/' + x.id] ??= x.data; return { v: fromRecord(x.data, o.fields?.(q.kind)) } }), q) }
  const P = f => '$."' + f + '"', V = 'coalesce(json_extract(data, ?), \'\')', K = "case coalesce(json_type(data, ?), 'null') when 'null' then 't' when 'text' then 't' when 'integer' then 'n' when 'real' then 'n' when 'true' then 'b' when 'false' then 'b' else 'o' end";
  const kindOf = v => typeof v === 'number' ? 'n' : typeof v === 'string' ? 't' : 'b', bind = v => typeof v === 'boolean' ? +v : v, ascii = v => /^[\x00-\x7f]*$/.test(v), WIDE = [`length(cast(${V} as blob)) != length(${V})`];
  function leaf(c, sql, bad, fields) { const p = P(c.f), k = kindOf(c.v);
    if (!fields.includes(c.f)) bad.push(['json_type(data, ?) is null', [p]]);
    if (c.op === '=' || c.op === '!=') { if (k === 'n') { if (!Number.isInteger(c.v)) return false; bad.push(["json_type(data, ?) = 'real'", [p]]) }
      sql.push([`${c.op === '!=' ? 'not ' : ''}(${K} = ? and ${V} = ?)`, [p, k, p, bind(c.v)]]); if (c.f === 'id' && c.op === '=' && k === 't') sql.push(['id = ?', [c.v]]); return true }
    if (k === 'b' || (k === 't' && !ascii(c.v))) return false;
    bad.push([`${K} != ?`, [p, k]]); if (k === 't') bad.push([WIDE[0], [p, p]]);
    sql.push([`${V} ${c.op} ?`, [p, c.v]]); return true }
  function tree(c, bad, fields) { if (c.and || c.or) { const [a, b] = c.and ?? c.or, x = tree(a, bad, fields), y = x && tree(b, bad, fields); return y && [`(${x[0]} ${c.and ? 'and' : 'or'} ${y[0]})`, [...x[1], ...y[1]]] }
    const sql = []; return leaf(c, sql, bad, fields) && [sql.map(x => x[0]).join(' and '), sql.flatMap(x => x[1])] }
  const none = (q, bad) => !bad.length || !ask(q, 'selectValue', `select 1 @ and (${bad.map(x => x[0]).join(' or ')}) limit 1`, [], bad.flatMap(x => x[1]));
  S.ext.query = (q, op, x) => { const fields = o.fields?.(q.kind) ?? [], bad = []; if (q.limit !== undefined) return;   // after take: as before
    if (op === 'take') return lazy({ ...q, limit: x.n });
    if (op === 'keep') { const w = tree(x, bad, fields); if (!w || !none(q, bad)) return; return lazy({ ...q, where: `${q.where} and ${w[0]}`, args: [...q.args, ...w[1]] }) }
    const f = x.f ?? x[0], p = P(f); if (!fields.includes(f)) bad.push(['json_type(data, ?) is null', [p]]);
    if (op === 'sort') { if (!none(q, bad)) return; const [kinds, k, wide] = ask(q, 'selectArrays', `select count(distinct ${K}), max(${K}), max(${WIDE[0]}) @`, [p, p, p, p])[0];   // one kind, number or text, text in ASCII
      if (kinds > 1 || (k && k !== 'n' && k !== 't') || (k === 't' && wide)) return;
      const lit = `'${p.replace(/'/g, "''")}'`; return lazy({ ...q, order: [`coalesce(json_extract(data, ${lit}), '')${x.desc ? ' desc' : ''}`, ...q.order] }) }
    if (op === 'sum-by') { const a = P(x[1]); if (!fields.includes(x[1])) bad.push(['json_type(data, ?) is null', [a]]); bad.push([`${K} != 't'`, [p]], ["json_type(data, ?) != 'integer'", [a]]);
      if (!none(q, bad) || ask(q, 'selectValue', 'select coalesce(sum(abs(json_extract(data, ?))), 0) @', [a]) >= 2 ** 53) return;
      const rows = ask(q, 'selectArrays', `select k, sum(a) from (select ${V} k, json_extract(data, ?) a, row_number() over (order by ${ord(q)}) n @) group by k order by min(n)`, [p, a]);
      return S.list(rows.map(([k, t]) => S.list([k, t]))) } };
  function answer(r, e) {   // an effect's result: from the log when a woken run gets back to it; else given now and the effect held
    const text = S.show(e.cell, 1, 1);
    if (r.replay && r.pos < r.replay.length) { const l = r.replay[r.pos++];
      if (l.effect !== e.effect || l.text !== text) S.fail(`after the wait this run sent ${e.effect} ${text.slice(0, 40)} where it had sent ${l.effect}: what it read now took it another way`);
      const res = l.effect === 'wait' && r.pos === r.replay.length ? JSON.parse(r.ev.data) : l.result; r.log.push({ ...l, result: res }); return S.fromJS(res) }
    if (e.effect === 'wait') { r.log.push({ effect: 'wait', text, result: null }); throw new Waiting(e) }   // a wait ends the turn
    const fx = o.effects[e.effect] ?? S.fail(`there is no effect called ${e.effect}`), result = fx.result?.(e, r) ?? true;
    r.held.push(e); r.log.push({ effect: e.effect, text, result: S.toJS(result) }); r.pos++; return result;
  }
  function failed(r, e) {   // the event stays, a try spent (a held one is written now, so its failure is a row too)
    try { if (r.ev.id === null) put(r.ev, 'waiting', 1); else db.exec({ sql: 'update events set tries = tries + 1 where id = ?', bind: [r.ev.id] }) } catch (x) {}
    o.failed?.(r.ev, e, r); return true }
  return L;
}
