// Pausing and turns, on the real loop (2/host/loop.js) over 1.0's store in memory, compiled code: long runs paused
// everywhere, thousands of events queued, many open waits, effects carried out at most once per turn (reruns, retries,
// wakes), and a crash part way through a turn's writes leaving nothing half-written.
import { readFileSync } from 'node:fs';
import { both, timed, ms, MB, heap } from './kit.js';
import { sqlite } from './code.js';
export const about = 'long runs paused everywhere, 1,000 to 50,000 events queued, 10,000 open waits, effects once per turn, crashes mid-turn';
export const plan = [
  ['a long run paused between every step', {}, { limit: 300000 }],
  ...[1000, 10000, 50000].map(n => [`${n.toLocaleString('en-CA')} events queued`, { n }, { limit: 600000 }]),
  ...[100, 1000, 10000].map(n => [`${n.toLocaleString('en-CA')} open waits`, { n }, { limit: 600000 }]),
  ['effects at most once per turn', {}],
  ['a crash part way through a turn', {}],
];
// a loop over a store in memory, with pages that listen to events (kind → [source, word]); as tests.js's world()
export async function world(pages = {}, extra = {}) {
  const { C, up, L } = await both(), LP = await import('../../host/loop.js'), E = await import('../../host/store-worker.js'), sq = await sqlite(), db = new sq.oo1.DB(':memory:');
  E.ready(db); LP.ready(db, LP.SCHEMA);
  const mine = C.fields({}), sc = C.scope(mine, up.C), w = { db, results: [], fails: [], carried: {} }, codeOf = new Map();
  const effects = { save: { carry: (e, r) => { w.carried.save = (w.carried.save || 0) + 1; w.loop.store(e.kind, e.cell, r) }, adds: e => !w.loop.exists(e.kind, String(C.get(e.cell, 'id', sc))) },
    notify: { carry: e => { w.carried.notify = (w.carried.notify || 0) + 1; db.exec({ sql: `insert into events(kind, data, cause, depth) select 'notify', ?, event, depth + 1 from now`, bind: [JSON.stringify(C.toJS(e.cell))] }) }, adds: () => true }, ...extra };
  w.loop = LP.makeLoop(db, { up: sc, effects, who: 'stress', fields: () => [],
    route(ev) { const p = pages[ev.kind]; if (!p) return null; const h = LP.hash(p[0]);
      if (!codeOf.has(h)) { db.exec({ sql: 'insert or ignore into code values (?, ?)', bind: [h, p[0]] }); codeOf.set(h, C.exec(C.load(p[0]), sc).cell) }
      return { fn: C.get(codeOf.get(h), p[1], sc), msg: C.fromJS(JSON.parse(ev.data)), page: ev.kind, hash: h, word: p[1] } },
    done: (ev, v) => w.results.push(C.show(v, 1)), failed: (ev, e) => w.fails.push(e.message) });
  C.define(mine, 'wait', w.loop.words.wait);
  const fx = n => C.word(n, c => C.effect({ effect: n, cell: c }), { now: true });
  C.define(mine, 'literal-cell', C.join.host(L.C.kind('literal-cell'), C.fields({ notify: fx('notify'), ...Object.fromEntries(Object.keys(extra).map(k => [k, fx(k)])) })));
  C.define(mine, 'literal-text', C.join.host(L.C.kind('literal-text'), C.fields({ records: w.loop.words.records, was: w.loop.words.was, save: C.word('save', (kind, c) => C.effect({ effect: 'save', cell: c, kind })) })));
  w.run = (budget = Infinity, between = () => {}) => { let turns = 0; for (let ev; (ev = w.loop.next());) { const r = w.loop.begin(ev); turns++; if (!r) { db.exec({ sql: `update events set state = 'done' where id = ?`, bind: [ev.id] }); continue } while (!w.loop.step(r, budget)) between(r) } return turns };
  w.q = s => db.selectValues(s).join();
  return w;
}
export async function run(name, a) {
  if (name.startsWith('a long run')) {   // a turn's run paused at every chance (a budget of 0 ms), against the same run unpaused
    const src = 'go : [m | xs : (2000 times [i | i * 3]), ys : (xs each [x | x mod 7]), zs : (ys keep [x | x > 2]), t : (zs fold [0, [a b | a + b]]), k : (300 times [i | i * i] fold [0, [a b | a + b]]), [t, k]]';
    const a1 = await world({ go: [src, 'go'] }), a2 = await world({ go: [src, 'go'] }); let pauses = 0;
    a1.loop.push('go', {}); const [whole] = timed(() => a1.run()); a2.loop.push('go', {}); const [paused] = timed(() => a2.run(0, () => pauses++));
    // the referee paused before every step, a long program: the same answer?
    const { S, up } = await both(), prog = 'f : [n | if (n < 2) [n, (f (n - 1)) + (f (n - 2))]]\n[f 16, 400 times [i | i * i] fold [0, [a b | a + b]]]';
    const [alone, v1] = timed(() => S.show(S.exec(S.load(prog), up.S).last, 1)); let steps = 0; S.hooks.pause = () => true;
    let v2; const [stepped] = timed(() => { const [, g] = S.start(S.load(prog), up.S); let r; while (!(r = g.next()).done) steps++; v2 = S.show(r.value, 1) }); S.hooks.pause = null;
    return { same: a1.results.join() === a2.results.join(), result: a1.results.join() || a1.fails.join(), whole, paused, pauses, refereeSame: v1 === v2, refereeSteps: steps, refereeAlone: alone, refereeStepped: stepped };
  }
  if (name.endsWith('events queued')) {   // n events pushed, then run: the time per turn as the queue drains, and the queue's own query
    const w = await world({ tick: ['go : [m | m n * 2]', 'go'] });
    const [push] = timed(() => w.db.transaction(() => { for (let i = 0; i < a.n; i++) w.loop.push('tick', { n: i }) }));
    const [nextOne] = timed(() => w.loop.next()), plan = w.db.selectArrays("explain query plan select id, kind, data, depth from events indexed by events_next where state = 'waiting' and due <= 1 and tries <= retries order by priority desc, due, id limit 1").map(r => r.at(-1)).join('; ');
    const marks = []; let k = 0; const t0 = performance.now();
    for (let ev; (ev = w.loop.next());) { const r = w.loop.begin(ev); while (!w.loop.step(r)); if (++k % Math.max(1, a.n / 10) === 0) marks.push(performance.now() - t0) }
    const all = performance.now() - t0;
    return { push, nextOne, plan, all, perTurn: all / a.n, firstTenth: marks[0] / (a.n / 10), lastTenth: (marks.at(-1) - marks.at(-2)) / (a.n / 10), done: +w.q("select count(*) from events where state = 'done'"), results: w.results.length };
  }
  if (name.endsWith('open waits')) {   // n runs each waiting for its own kind; then one event wakes one, and one wakes nothing
    const w = await world({ go: ['go : [m | got : wait [for : "approval-{m k}"], "rfis" save [id : "r{m k}", by : got who], got who]', 'go'] });
    const [open] = timed(() => { for (let i = 0; i < a.n; i++) { w.loop.push('go', { k: i }); w.run() } });
    const waiting = +w.q("select count(*) from waits where state = 'waiting'"), plan = w.db.selectArrays("explain query plan select * from waits where state = 'waiting' and kind = 'x' order by id limit 1").map(r => r.at(-1)).join('; ');
    w.loop.push(`approval-${a.n - 1}`, { who: 'ann' }); const [wake] = timed(() => w.run());
    w.loop.push('nobody', {}); const [none] = timed(() => w.run());
    // a run woken: one at the front of the list of waits and one at the end
    w.loop.push('approval-0', { who: 'bo' }); const [wakeFirst] = timed(() => w.run());
    return { open, perWait: open / a.n, waiting, plan, wake, wakeFirst, none, saved: +w.q("select count(*) from records where kind = 'rfis'"), last: w.results.slice(-2).join() };
  }
  if (name.startsWith('effects')) {   // a notify carried out once however the turn goes: plain, run again by the safety rule, failed then retried, woken after a wait
    const out = {};
    { const w = await world({ go: ['go : [m | [kind : "x"] notify, "ok"]', 'go'] }); w.loop.push('go', {}); w.run(); out.plain = w.carried.notify ?? 0 }
    { const w = await world({ go: ['go : [m | n : ("rfis" records count), [kind : "x", n : n] notify, "counts" save [id : "c", n : n], n]', 'go'], seed: ['go : [m | "rfis" save [id : "{m k}"], true]', 'go'], zero: ['go : [m | "counts" save [id : "c", n : 0], true]', 'go'] });
      w.loop.push('zero', {}); w.loop.push('seed', { k: 1 }); w.run(); w.carried = {}; w.loop.push('go', {}); const r = w.loop.begin(w.loop.next()); w.loop.step(r, 0); w.loop.step(r, 0);
      w.loop.push('seed', { k: 2 }); const e2 = w.db.selectObject("select id, kind, data, depth from events where kind = 'seed' and state = 'waiting'"); w.loop.step(w.loop.begin(e2));
      while (!w.loop.step(r)); out.rerun = { reruns: r.reruns, notify: w.carried.notify ?? 0, notifyRows: +w.q("select count(*) from events where kind = 'notify'") } }
    { const w = await world({ go: ['go : [m | [kind : "x"] notify, n : ("tries" records count), "tries" save [id : "t{n}"], if (n < 1) [fail "first time", "ok"]]', 'go'] });
      w.loop.push('go', {}, { retries: 3 }); w.run(); out.failingTurnsCarryNothing = { notify: w.carried.notify ?? 0, tries: w.q("select tries from events where kind = 'go'"), fails: w.fails.length, saved: +w.q("select count(*) from records where kind = 'tries'") } }
    { const w = await world({ go: ['go : [m | [kind : "before"] notify, got : wait [for : "ok"], [kind : "after"] notify, got v]', 'go'] });
      w.loop.push('go', {}); w.run(); const first = w.carried.notify ?? 0; w.loop.push('ok', { v: 1 }); w.run();
      out.woken = { beforeWait: first, all: w.carried.notify ?? 0, rows: w.q("select group_concat(json_extract(data, '$.kind')) from events where kind = 'notify'") } }
    { const w = await world({ go: ['go : [m | [kind : "x"] notify, 30 times [i | i], [kind : "y"] notify, "ok"]', 'go'] });   // paused between steps: still once
      w.loop.push('go', {}); w.run(0); out.paused = w.carried.notify ?? 0 }
    return out;
  }
  if (name.startsWith('a crash')) {   // the second of three writes throws (a JavaScript error, not Sprout's): nothing of the turn is kept
    const out = {}, boom = { carry: () => { throw new TypeError('the disk said no') }, adds: () => false };
    { const w = await world({ go: ['go : [m | "rfis" save [id : "a"], [kind : "x"] boom, "rfis" save [id : "b"], "ok"]', 'go'] }, { boom });
      w.loop.push('go', {}, { retries: 0 }); let threw = ''; try { w.run() } catch (e) { threw = e.message }
      out.carryThrows = { threw, records: +w.q('select count(*) from records'), changes: +w.q('select count(*) from changes'), turns: +w.q('select count(*) from turns'), event: w.q("select state || ' ' || tries from events where kind = 'go'"), fails: w.fails.join(' / ').slice(0, 160) } }
    { const w = await world({ go: ['go : [m | "rfis" save [id : "a"], f : [n | if (n = 0) [0, 1 + (f (n - 1))]], f 100000]', 'go'] });   // a run that runs out of JavaScript's stack
      w.loop.push('go', {}, { retries: 0 }); let threw = ''; try { w.run() } catch (e) { threw = e.message }
      out.stackInRun = { threw, records: +w.q('select count(*) from records'), event: w.q("select state || ' ' || tries from events where kind = 'go'"), fails: w.fails.join(' / ').slice(0, 160) } }
    { const w = await world({ go: ['go : [m | "rfis" save [id : "a"], [kind : "x"] notify, "ok"]', 'go'] });   // the store refuses part way (a trigger, as the append-only log does)
      w.db.exec("create trigger no_b before insert on events when new.kind = 'notify' begin select raise(abort, 'refused by the store'); end");
      w.loop.push('go', {}, { retries: 0 }); let threw = ''; try { w.run() } catch (e) { threw = e.message }
      out.storeRefuses = { threw, records: +w.q('select count(*) from records'), changes: +w.q('select count(*) from changes'), turns: +w.q('select count(*) from turns'), event: w.q("select state || ' ' || tries from events where kind = 'go'"), now: +w.q('select count(*) from now'), fails: w.fails.join(' / ').slice(0, 160) } }
    return out;
  }
}
export const line = r => r.hang || r.crash ? (r.hang ? 'HANG ' : 'CRASH ') + r.error : JSON.stringify(r, (k, v) => typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(2) : k === 'wall' ? undefined : v);
