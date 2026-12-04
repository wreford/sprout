// The loop (the owner, 04DEC2026): SQLite is its memory and its scheduler; the host is only a pump. The queue of events,
// what runs next, who listens to what, the runs that wait, and a record of every turn are rows. A turn takes the next
// event, runs it, carries out its effects (held until the run finishes cleanly), adds the events they cause and marks its
// own done, in one transaction; if anything fails, nothing is kept and the event stays. Every change to the store goes
// through an effect in a turn: triggers add the event each change causes, in the same transaction, pointing at its cause.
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
export const VALUE = 'sprout-value 1\n';   // a stored value: canonical Sprout text, its format's version in front
export function hash(s) {   // a code's hash (FNV-1a, two lanes)
  let a = 0x811c9dc5, b = 0x9747b28c; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 0x5bd1e995) }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}
class Waiting { constructor(e) { this.e = e } }

// o: { up: the scope pages run in; route(ev): { fn, msg, page, hash, word } for an event, or null; effects: { name: { result(e, run),
// carry(e, run), adds(e, run) } }; done(ev, result, run); failed(ev, error, run); who }
export function makeLoop(db, o) {
  const version = () => db.selectValue('select coalesce(max(v), 0) from records');
  const counter = kind => db.selectValue('select n from changes where kind = ?', [kind]) ?? 0;
  let current = null;
  const L = {
    push(kind, data, { due = 0, priority = 0, retries = 2 } = {}) {   // an event from outside a turn (a person, a timer, the host)
      db.exec({ sql: 'insert into events(kind, data, due, priority, retries) values (?, ?, ?, ?, ?)', bind: [kind, JSON.stringify(data), due, priority, retries] }) },
    next: () => db.selectObject(`select id, kind, data, depth from events where state = 'waiting' and due <= ? and tries <= retries order by priority desc, due, id limit 1`, [Date.now()]),
    nextDue: () => db.selectValue(`select min(due) from events where state = 'waiting' and tries <= retries`) ?? null,
    causes: id => db.selectObjects('with recursive c(id, kind, cause, depth) as (select id, kind, cause, depth from events where id = ? union all select e.id, e.kind, e.cause, e.depth from events e join c on e.id = c.cause) select * from c', [id]),
    begin(ev) {   // a run for an event: a waiting run it wakes (run again from the top), else the run its route gives
      const w = db.selectObject(`select * from waits where state = 'waiting' and kind = ? order by id limit 1`, [ev.kind]);
      let r = w ? (() => { const page = S.exec(S.load(db.selectValue('select source from code where hash = ?', [w.hash])), o.up, { effect: () => true }).cell, log = JSON.parse(w.log);
        return { fn: S.get(page, w.word, o.up), msg: S.fromJS(JSON.parse(w.message)), page: null, hash: w.hash, word: w.word, replay: log.effects, was: log.was, wait: w.id } })() : o.route(ev);
      if (!r) return null;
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
      try {
        db.exec('begin'); db.exec({ sql: 'delete from now; insert into now values (?, ?)', bind: [r.ev.id, r.ev.depth] });
        for (const e of writes) o.effects[e.effect].carry(e, r);
        if (wait) db.exec({ sql: 'insert into waits(kind, hash, word, message, log) values (?, ?, ?, ?, ?)', bind: [S.get(wait.cell, 'for', o.up), r.hash, r.word, JSON.stringify(S.toJS(r.msg)), JSON.stringify({ effects: r.log, was: r.was })] });
        if (r.wait) db.exec({ sql: `update waits set state = 'done' where id = ?`, bind: [r.wait] });
        db.exec({ sql: `update events set state = 'done' where id = ?`, bind: [r.ev.id] });
        if (db.selectValue('select max(depth) from events where cause = ?', [r.ev.id]) > 3) S.fail('a cascade of events went more than 3 deep (EVENT-LOOP.md rule 6)');
        db.exec({ sql: 'insert into turns(event, who, page, hash, grant_by, at) values (?, ?, ?, ?, ?, ?)', bind: [r.ev.id, o.who ?? 'unknown', r.page ?? null, r.hash ?? null, null, Date.now()] });
        db.exec('delete from now'); db.exec('commit');
      } catch (e) { try { db.exec('rollback') } catch (x) {} return failed(r, e) }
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
  function failed(r, e) { try { db.exec({ sql: 'update events set tries = tries + 1 where id = ?', bind: [r.ev.id] }) } catch (x) {} o.failed?.(r.ev, e, r); return true }
  return L;
}
