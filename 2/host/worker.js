// The host's worker, one per tab (a dedicated worker: on iPhone a shared one isn't reliable). It holds SQLite, Sprout
// and the loop; the tab only draws the views it's sent and sends back what people press and type. Pages' source is
// kept in SQLite as versions, only ever added. One app page runs here (the editor); its update and draw are Sprout.
import * as S from '../sprout/core.js';
const BUDGET = 250;   // EVENT-LOOP.md rule 16: a step past this is stopped, and is an error event
let db, where = 'file', why = '', env, view, app = null, state, busy = false, made = [], notes = [];
const events = [], say = m => postMessage(m);

// ---- SQLite: the official build, its file pool in this worker (kept open); in memory where there's none (a private window)
const SCHEMA = `create table if not exists versions(name text not null, n integer not null, at text not null, origin text not null, source text not null, primary key (name, n)) without rowid;
create trigger if not exists kept1 before update on versions begin select raise(abort, 'versions are only ever added'); end;
create trigger if not exists kept2 before delete on versions begin select raise(abort, 'versions are only ever added'); end;`;
async function open() {
  const sq = await (await import('../../engine/vendor/sqlite/sqlite3.js')).default({ print() {}, printErr() {} });
  try { const pool = await Promise.race([sq.installOpfsSAHPoolVfs({ name: 'taskiap-2', preserveOnInitFailure: true }),
      new Promise((_, no) => setTimeout(() => no(new Error('the private file system did not answer (is another tab using it?)')), 4000))]);
    db = new pool.OpfsSAHPoolDb('/pages.db') }
  catch (e) { db = new sq.oo1.DB(':memory:'); where = 'memory'; why = e.message || String(e) }
  db.exec(SCHEMA);
}
const M = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' '), two = n => String(n).padStart(2, '0');
const stamp = (d = new Date()) => `${two(d.getDate())}${M[d.getMonth()]}${d.getFullYear()} ${two(d.getHours())}:${two(d.getMinutes())}`;
const latest = name => db.selectObject('select n, at, origin, source from versions where name = ? order by n desc limit 1', [name]);
const names = () => db.selectValues('select distinct name from versions order by name');
function add(name, source, origin = 'edited') { const n = (latest(name)?.n || 0) + 1, at = stamp();
  db.exec({ sql: 'insert into versions values (?, ?, ?, ?, ?)', bind: [name, n, at, origin, source] }); return { n, at } }

// ---- Sprout: the library, the view words and the host's words, in one scope that every page runs inside
const top = () => S.top(view), js = x => S.fromJS(x, top());
const effect = name => S.word(true, (l, a, e, t) => { const v = S.force(a), o = js({ effect: name, line: t.line }); S.define(o, 'cell', v); made.push(o); return o }, false);
const EFFECTS = { save: effect('save'), read: effect('read'), swap: effect('swap') };
function quietly(fn, apart) {   // run fn with its error events collected, not passed on (apart: its work orders too)
  const errors = [], was = S.on.error, m = made; S.on.error = e => { errors.push(e) };
  try { return [S.within(BUDGET, fn, top()), errors] } finally { S.on.error = was; if (apart) made = m }
}
const SHAPE = { title: ['title', 'text'], about: ['prose', 'text'], kind: ['words', 'read by the host'], requires: ['words', 'checked by the loop'],
  start: ['code', 'worker, once'], update: ['code', 'worker, each event'], draw: ['code', 'worker; the tab shows what it gives'], tests: ['code', 'worker, at each edit'] };
// check: a page's source, loaded and run, its draw given its start, its tests run: each line's value, every error, its sections
function check(src) {
  let d; try { d = S.load(src) } catch (e) { const r = js({ loads: false, ok: false, errors: [{ line: e.line, message: e.message }], values: [], sections: [] }); S.define(r, 'page', js(false)); return r }
  const u = d.items[0]?.u, values = new Map(), was = { ...S.hooks }; let last = 1, page = null;
  S.hooks.watch = (f, v) => { const o = values.get(f.item.line);   // the leftmost item on a line gives its value
    const one = f.item.chain.length === 1 && (f.item.chain[0].n !== undefined || f.item.chain[0].s !== undefined);   // not a literal: it says itself
    if (f.item.u === u && f.idx !== undefined && !one && (v.b !== undefined || !(v.fn || v.host)) && (!o || f.item.col <= o.col)) values.set(f.item.line, { v, col: f.item.col }) };
  S.hooks.step = t => { if (t.u === u) last = t.line };
  const [, errors] = quietly(() => {
    page = S.exec(d, view); const start = S.get(page, 'start'), draw = S.get(page, 'draw'), tests = S.get(page, 'tests');
    if (start !== undefined && draw) S.toJS(S.apply(draw, start, top()));   // the whole view, worked out
    for (const f of tests?.parts || []) { const v = S.force(f); if (v.b !== true) S.fail(top(), `this test gives ${S.show(v, 1, { room: 60 })}`, f.item) }
  }, true);
  const shown = [...values].map(([l, o]) => [l, quietly(() => S.show(o.v, 1, { room: 80 }))[0]]).sort((a, b) => a[0] - b[0]);
  Object.assign(S.hooks, was);
  const lines = src.split('\n'), items = d.items.filter(it => it.name);
  const sections = items.map((it, k) => { const end = (items[k + 1]?.line || lines.length + 1) - 1, [shape, runs] = it.name[0] === '#' ? ['note', 'never: a note'] : SHAPE[it.name] || ['code', 'worker, when used'];
    const text = lines.slice(it.line - 1, end).join('\n').trimEnd(), values = shown.filter(([l]) => l >= it.line && l <= end);
    const note = it.chain.length === 1 && it.chain[0].s !== undefined ? it.chain[0].s : text.replace(/^[^:]*:\s*/, '');   // a #field: its text, else its source (never run)
    return { name: it.name, line: it.line, note, shape, runs, text, values, words: text.replace(/^[^:]*:/, '').match(/[a-z][\w-]*/g) || [] } });
  const r = js({ loads: true, ok: !errors.length, errors: errors.map(e => ({ line: e.unit === u ? e.line : last, message: e.message })), values: shown, sections });
  S.define(r, 'page', page || js(false)); return r;
}
const run = (src, fn) => quietly(() => { const p = S.exec(S.load(src), view); return fn ? fn(p) : p });
const host = { check: S.word(true, (l, a) => check(S.force(a).s), false), ...EFFECTS,
  // guard [f, x]: f sent x with its errors kept apart (the editor runs other pages this way): [value, ok, errors]
  guard: S.word(true, (l, a) => { const c = S.force(a), [v, errs] = quietly(() => S.apply(S.force(c.parts[0]), S.force(c.parts[1]), top()), true);
    const r = js({ ok: !errs.length, errors: errs.map(e => e.message) }); S.define(r, 'value', v); return r }, false) };

// ---- The app: its code (the latest saved version that runs), its state, and its last good code to fall back to
function code(name, source) {   // a page's source made runnable, or the reason it can't be
  let p, errs; try { [p, errs] = run(source) } catch (e) { return { why: e.message } }
  const c = { name, source, page: p, update: S.get(p, 'update'), draw: S.get(p, 'draw'), start: S.get(p, 'start'), requires: S.get(p, 'requires') };
  return errs.length ? { why: errs[0].message } : !c.update || !c.draw ? { why: 'an app needs an update and a draw' } : c;
}
function step(ev) {   // one event: update gives the new state and its work orders; the loop carries them out
  made = []; const [out, errs] = quietly(() => S.apply(app.code.update, S.list(top(), [state, js(ev)]), top()));
  if (errs.length) return fall(errs, () => step(ev));
  const wrapped = out.names?.has('state'), orders = wrapped ? S.get(out, 'do')?.parts.map(S.force) || [] : [];
  state = wrapped ? S.get(out, 'state') : out;
  for (const o of made) if (!orders.includes(o)) note(`line ${S.get(o, 'line').n}: this ${S.get(o, 'effect').s} is never carried out: put it in do`);
  for (const o of orders) carry(o);
}
function carry(o) {   // a work order, carried out: what only the world can answer comes back as the next event
  const kind = S.get(o, 'effect')?.s, c = S.get(o, 'cell'), line = S.get(o, 'line')?.n;
  if (!kind) return note('do holds something that is not a work order');
  if (!app.code.requires?.parts.some(f => S.force(f) === EFFECTS[kind])) return note(`line ${line}: this page doesn't require ${kind}`);
  if (kind === 'read') { const v = latest(c.s); return events.push(v ? { on: 'opened', name: c.s, source: v.source, version: v.n, at: v.at } : { on: 'missing', name: c.s }) }
  const name = S.get(c, 'name').s, source = S.get(c, 'source').s;
  if (kind === 'save') { const v = add(name, source); events.push({ on: 'saved', name, version: v.n, at: v.at, pages: names() }) }
  if (kind === 'swap' && name === app.name) { const n = code(name, source); n.why ? events.push({ on: 'swap-failed', message: n.why }) : app.code = n }
}
function fall(errs, again) {   // a step or a draw failed: if new code did it, go back to the last good code and try again
  if (app.code === app.good) return errs.forEach(e => note(e.message));
  events.push({ on: 'swap-failed', message: errs[0].message }); app.code = app.good; again();
}
const note = m => { notes = [...notes, m].slice(-5) };
function drain() { if (busy) return; busy = true; try { loop() } catch (e) { say({ notes: [`the host failed: ${e.message}`], broken: e.stack }) } finally { busy = false } }
function loop() { const t = performance.now(); while (events.length) step(events.shift()); draw(t) }
function draw(t0) {
  const [v, errs] = quietly(() => S.toJS(S.apply(app.code.draw, state, top())));
  if (errs.length) { if (app.code === app.good) { errs.forEach(e => note(e.message)); return say({ notes, where, why }), notes = [] } return fall(errs, loop) }
  app.good = app.code; say({ view: v, notes, where, why, running: { name: app.name, version: app.version }, ms: performance.now() - t0 }); notes = [];
}

export async function prepare(text) {   // the scope pages run in: the library, the view words, the host's words
  const lib = S.exec(S.load(await text(new URL('../sprout/lib.sp', import.meta.url)), 'lib'));
  view = S.exec(S.load(await text(new URL('./view.sp', import.meta.url)), 'view'), lib);
  for (const n in host) S.define(view, n, host[n]);
}
export { check };
onmessage = async ({ data }) => {
  if (data.event) { events.push(data.event); return drain() }
  if (!data.boot) return;
  const b = data.boot, text = async u => (await fetch(u, { cache: 'no-cache' })).text();
  try {
    await open();
    await prepare(text);
    for (const [name, url] of Object.entries(b.pages)) { const src = await text(url), l = latest(name);   // shipped pages: a newer one is added unless edited
      if (!l || (l.origin === 'shipped' && l.source !== src)) add(name, src, 'shipped') }
    // the app: the newest version of its page that runs (with ?shipped, the one shipped), else older ones, else the shipped file
    const tries = b.shipped ? [] : db.selectObjects('select n, source from versions where name = ? order by n desc', [b.app]);
    for (const t of [...tries, { n: 0, source: await text(b.pages[b.app]) }]) { const c = code(b.app, t.source);
      if (!c.why && !quietly(() => S.toJS(S.apply(c.draw, c.start, top())))[1].length) { app = { name: b.app, version: t.n, code: c, good: c }; break }
      note(`version ${t.n || 'shipped'} of ${b.app} doesn't run (${c.why || 'its draw fails'}), so an older one runs`) }
    state = app.code.start; events.push({ on: 'begin', self: b.app, pages: names(), where }); drain();
  } catch (e) { say({ failed: e.message || String(e) }) }
};
