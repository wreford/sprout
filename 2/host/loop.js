// The loop (the owner, 04DEC2026): SQLite is its memory and its scheduler; the host is only a pump. The queue of events,
// what runs next, who listens to what, the runs that wait, and a record of every turn are rows. A turn takes the next
// event, runs it, carries out its effects (held until the run finishes cleanly), adds the events they cause and marks its
// own done, in one transaction; if anything fails, nothing is kept and the event stays. Every change to the store goes
// through an effect in a turn: triggers add the event each change causes, in the same transaction, pointing at its cause.
// A person's event with nothing ahead of it is written in its own turn's transaction (decision 77): one commit, not two.
import * as S from '../sprout/compile.js';

export const SCHEMA = `
create table if not exists code(hash text primary key, source text not null) without rowid;
create table if not exists records(v integer primary key, kind text not null, id text not null, value text not null);
create table if not exists changes(kind text primary key, n integer not null) without rowid;
create table if not exists events(id integer primary key, kind text not null, data text not null, due real not null default 0, priority integer not null default 0,
  cause integer, depth integer not null default 0, state text not null default 'waiting', tries integer not null default 0, retries integer not null default 2);
create table if not exists listeners(kind text not null, page text not null, word text not null, primary key (kind, page, word)) without rowid;
create table if not exists waits(id integer primary key, kind text not null, hash text not null, word text not null, message text not null, log text not null, state text not null default 'waiting');
create table if not exists turns(id integer primary key, event integer not null, who text not null, page text, hash text, grant_by text, at real not null);
create table if not exists requires(page text not null, hash text not null, effect text not null);
create table if not exists now(event integer, depth integer);
create trigger if not exists record_added after insert on records begin
  insert into changes values (new.kind, 1) on conflict(kind) do update set n = n + 1;
  insert into events(kind, data, cause, depth) select 'changed', json_object('kind', new.kind, 'id', new.id, 'v', new.v), event, depth + 1 from now;
end;
create trigger if not exists records_kept before update on records begin select raise(abort, 'records are only ever added'); end;
create trigger if not exists records_kept2 before delete on records begin select raise(abort, 'records are only ever added'); end;`;
// The tables' shape, kept in pragma user_version: one more each time a table here or in the worker changes shape. On a
// database of another number, a table whose columns differ (an older version's) is renamed aside, never deleted, and
// made again; the triggers (logic, not data) are made again too.
export const SHAPE = 1;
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
export const VALUE = 'sprout-value 1\n';   // a stored value: canonical Sprout text, its format's version in front
export function hash(s) {   // a code's hash (FNV-1a, two lanes)
  let a = 0x811c9dc5, b = 0x9747b28c; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 0x5bd1e995) }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}
class Waiting { constructor(e) { this.e = e } }

// o: { up: the scope pages run in; route(ev): { fn, msg, page, hash, word } for an event, or null; effects: { name: { result(e, run),
// carry(e, run), adds(e, run) } }; done(ev, result, run); failed(ev, error, run); who }
export function makeLoop(db, o) {
  // the statements a turn uses, each prepared once when first used (a select gives its first column, or null when there's no row)
  const one = st => (...b) => { try { if (b.length) st.bind(b); return st.step() ? st.get(0) : null } finally { st.reset(true) } };
  const sql = new Proxy({}, { get: (t, k) => t[k] ??= one(db.prepare(Q[k])) });
  const Q = { version: 'select coalesce(max(v), 0) from records', counter: 'select n from changes where kind = ?',
    add: 'insert into events(kind, data, due, priority, retries, state, tries) values (?, ?, ?, ?, ?, ?, ?)', done: `update events set state = 'done' where id = ?`,
    from: 'delete from now', now: 'insert into now values (?, ?)', deep: 'select max(depth) from events where cause = ?',
    turn: 'insert into turns(event, who, page, hash, grant_by, at) values (?, ?, ?, ?, ?, ?)' };
  const version = () => sql.version(), counter = kind => sql.counter(kind) ?? 0;
  let current = null, hand = null;   // hand: a person's event with nothing ahead of it, not yet a row: it becomes one in its turn's transaction
  const keep = (ev, state, tries = 0) => { sql.add(ev.kind, ev.data, 0, ev.priority, ev.retries, state, tries); ev.id = db.selectValue('select last_insert_rowid()') };
  const L = {
    // an event from outside a turn (a person, a timer, the host); with now, when nothing waits, it's held and written with its turn (one commit, not two)
    push(kind, data, { due = 0, priority = 0, retries = 2, now = false } = {}) {
      const ev = { id: null, kind, data: JSON.stringify(data), depth: 0, priority, retries };
      if (now && !due && !hand && !L.next()) hand = ev; else sql.add(kind, ev.data, due, priority, retries, 'waiting', 0) },
    next: () => { if (hand) { const ev = hand; hand = null; return ev } return db.selectObject(`select id, kind, data, depth from events where state = 'waiting' and due <= ? and tries <= retries order by priority desc, due, id limit 1`, [Date.now()]) },
    nextDue: () => hand ? 0 : db.selectValue(`select min(due) from events where state = 'waiting' and tries <= retries`) ?? null,
    causes: id => db.selectObjects('with recursive c(id, kind, cause, depth) as (select id, kind, cause, depth from events where id = ? union all select e.id, e.kind, e.cause, e.depth from events e join c on e.id = c.cause) select * from c', [id]),
    begin(ev) {   // a run for an event: a waiting run it wakes (run again from the top), else the run its route gives
      const w = db.selectObject(`select * from waits where state = 'waiting' and kind = ? order by id limit 1`, [ev.kind]);
      let r = w ? (() => { const page = S.exec(S.load(db.selectValue('select source from code where hash = ?', [w.hash])), o.up, { effect: () => true }).cell, log = JSON.parse(w.log);
        return { fn: S.get(page, w.word, o.up), msg: S.fromJS(JSON.parse(w.message)), page: null, hash: w.hash, word: w.word, replay: log.effects, was: log.was, wait: w.id } })() : o.route(ev);
      if (!r) { if (ev.id === null) keep(ev, 'done'); return null }   // no one listens to it
      return L.restart({ ...r, ev, reruns: 0 });
    },
    restart: r => Object.assign(r, { run: null, held: [], log: [], reads: new Map(), was: r.was ?? {}, pin: version(), pos: 0 }),
    // a step of the loop: the run goes on until it finishes, waits, or its time is up (then it pauses between its own
    // steps, one level deep: a step that sends a message runs to its end). True when done with.
    step(r, budget = Infinity) {
      const end = performance.now() + budget, was = S.hooks.effect; current = r; S.hooks.effect = e => answer(r, e);
      try { if (!r.fn?.fn) return L.commit(r, S.call(r.fn, r.msg, o.up));   // a host's word: at once
        r.run ??= S.openCall(r.fn, r.msg, o.up);
        return S.deep(() => S.advance(r.run, () => performance.now() < end)) ? L.commit(r, r.run.result) : false }
      catch (e) { if (e instanceof Waiting) return L.commit(r, undefined, e.e); return failed(r, e) }
      finally { current = null; S.hooks.effect = was }
    },
    commit(r, result, wait) {
      // the safety rule: no check for a run that read nothing, wrote nothing, or only added; else what it read must be as it was
      const writes = r.held, adds = writes.every(e => o.effects[e.effect]?.adds?.(e, r));
      if (r.reads.size && writes.length && !adds && [...r.reads].some(([k, n]) => counter(k) !== n)) {   // changed since: run the whole run again
        r.reruns++; L.restart(r); return r.reruns > 2 ? L.step(r) : false }   // in turns like the first time; the third time at once, so nothing can change meanwhile
      const held = r.ev.id === null;
      try {
        db.exec('begin'); if (held) keep(r.ev, 'done'); sql.from(); sql.now(r.ev.id, r.ev.depth);
        for (const e of writes) o.effects[e.effect].carry(e, r);
        if (wait) db.exec({ sql: 'insert into waits(kind, hash, word, message, log) values (?, ?, ?, ?, ?)', bind: [S.get(wait.cell, 'for', o.up), r.hash, r.word, JSON.stringify(S.toJS(r.msg)), JSON.stringify({ effects: r.log, was: r.was })] });
        if (r.wait) db.exec({ sql: `update waits set state = 'done' where id = ?`, bind: [r.wait] });
        if (!held) sql.done(r.ev.id);
        if (sql.deep(r.ev.id) > 3) S.fail('a cascade of events went more than 3 deep (EVENT-LOOP.md rule 6)');
        sql.turn(r.ev.id, o.who ?? 'unknown', r.page ?? null, r.hash ?? null, null, Date.now());
        sql.from(); db.exec('commit');
      } catch (e) { try { db.exec('rollback') } catch (x) {} if (held) r.ev.id = null; return failed(r, e) }
      if (!wait) o.done?.(r.ev, result, r);
      return true;
    },
    // the loop's words for pages: records (a pinned read of a kind's records), was (a record as it was before a wait), wait
    words: {
      records: S.word('records', kind => { const r = current, pin = r?.pin ?? version(); if (r && !r.reads.has(kind)) r.reads.set(kind, counter(kind));
        const rows = db.selectObjects('select v, id, value from records where kind = ? and v <= ? and v = (select max(v) from records r2 where r2.kind = records.kind and r2.id = records.id and r2.v <= ?) order by id', [kind, pin, pin]);
        return S.list(rows.map(x => { if (r) r.was[kind + '/' + x.id] ??= x.v; return value(x.value) })) }, { now: true }),
      was: S.word('was', rec => { const kind = S.get(rec, 'kind', o.up), id = S.get(rec, 'id', o.up), v = current?.was[kind + '/' + id];
        return v ? value(db.selectValue('select value from records where v = ?', [v])) : rec }, { now: true }),
      wait: S.word('wait', (l, m) => S.effect({ effect: 'wait', cell: m })),
    },
    store: (kind, id, v) => db.exec({ sql: 'insert into records(kind, id, value) values (?, ?, ?)', bind: [kind, id, VALUE + S.show(v, 1, 1)] }),   // only inside a turn's carry
    exists: (kind, id, pin) => !!db.selectValue('select 1 from records where kind = ? and id = ? and v <= ?', [kind, id, pin]),
  };
  const value = text => S.exec(S.load('v : ' + text.slice(VALUE.length)), o.up).cell.f.get('v').v;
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
    try { if (r.ev.id === null) keep(r.ev, 'waiting', 1); else db.exec({ sql: 'update events set tries = tries + 1 where id = ?', bind: [r.ev.id] }) } catch (x) {}
    o.failed?.(r.ev, e, r); return true }
  return L;
}
