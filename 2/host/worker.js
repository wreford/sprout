// The host's worker, one per tab (a dedicated worker: on iPhone a shared one isn't reliable). It holds SQLite, Sprout
// and the loop; the tab only draws the views it's sent and sends back what people press and type. Pages' source is
// kept in SQLite as versions, only ever added. One app page runs here (the editor); its update and draw are Sprout.
import * as S from '../sprout/core.js';
import * as L from './loop.js';
const BUDGET = 250;   // EVENT-LOOP.md rule 16: a step past this is stopped, and is an error event
let db, where = 'file', why = '', env, view, NAMES = [], app = null, state, busy = false, made = [], notes = [];
const events = [], say = m => postMessage(m);

// ---- SQLite: the official build, its file pool in this worker (kept open); in memory where there's none (a private window)
const SCHEMA = `create table if not exists versions(name text not null, n integer not null, at text not null, origin text not null, source text not null, primary key (name, n)) without rowid;
create trigger if not exists kept1 before update on versions begin select raise(abort, 'versions are only ever added'); end;
create trigger if not exists kept2 before delete on versions begin select raise(abort, 'versions are only ever added'); end;
create table if not exists records(v integer primary key, k text not null, value text not null);
create trigger if not exists kept3 before update on records begin select raise(abort, 'records are only ever added'); end;`;
// the loop's store: records as versions (v, the store's version, only ever grows); a run reads as of the version it began on
const store = { version: () => db.selectValue('select coalesce(max(v), 0) from records'),
  read: (k, at = 1e18) => { const x = db.selectValue('select value from records where k = ? and v <= ? order by v desc limit 1', [k, at]); return x === undefined ? undefined : JSON.parse(x) },
  changed: (k, since) => !!db.selectValue('select 1 from records where k = ? and v > ?', [k, since]),
  write: (k, x) => { db.exec({ sql: 'insert into records(k, value) values (?, ?)', bind: [k, JSON.stringify(x)] }); return store.version() } };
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
// check: a page's source as cells (each top-level item, notes included): its text, the names it uses, its value as an
// output to show, its live values and its mistakes, and whether it's stale (it waits for a cell with a mistake). Reactive:
// a cell whose text and whose inputs (the cells it uses, all the way up) are as last time keeps its value and isn't run.
let memo = new Map(), memoNames = '', seq = 0;
const plain = m => String(m).replace(/^(\S+ )?line \d+: /, '');
const words = (ts, out) => { for (const t of ts) { if (t.w) out.add(t.w); if (t.g) words(t.g, out); if (t.parts) t.parts.forEach((p, k) => k % 2 && words(p, out));
  if (t.c) { t.c.items.forEach(it => words(it.chain, out)); t.c.inputs.forEach(x => x.dflt && words(x.dflt, out)) } } return out };
function describe(v, depth = 0) {   // a value as an output: a number, text, a table (a list of cells with the same fields), a tree
  const show = x => S.show(x, 1, { room: 60 }), get = n => S.force(v.names.get(n).at(-1));
  if (v.n !== undefined || v.b !== undefined) return { t: 'num', s: show(v) };
  if (v.s !== undefined) return { t: 'text', s: v.s };
  if (v.fn || v.host) return { t: 'fn', s: v.fn?.inputs.length ? `a function of ${v.fn.inputs.map(x => x.name).join(', ')}` : 'a function' };
  if (v.names.has('amount') && v.names.has('power')) { const p = get('power').n; return { t: 'num', s: show(get('amount')) + (p ? ' m' + ({ 1: '', 2: '²', 3: '³' }[p] ?? '^' + p) : '') } }
  const fields = [...v.names.keys()].filter(n => n[0] !== '#'), parts = v.parts.slice(0, 50).map(S.force), cols = parts[0]?.names ? [...parts[0].names.keys()] : [];
  if (!fields.length && parts.length > 1 && cols.length && parts.every(p => p.names && !p.fn && !p.host && p.b === undefined && !p.parts.length && p.names.size === cols.length && cols.every(c => p.names.has(c))))
    return { t: 'table', cols, rows: parts.map(p => cols.map(c => { const x = S.force(p.names.get(c).at(-1)); return x.s ?? show(x) })), more: v.parts.length - parts.length };
  if (depth > 2) return { t: 'num', s: show(v) };
  return { t: 'tree', fields: fields.slice(0, 50).map(n => [n, describe(get(n), depth + 1)]), parts: parts.map(p => describe(p, depth + 1)), more: v.parts.length - parts.length };
}
function check(src) {
  let d; try { d = S.load(src) } catch (e) { const r = js({ loads: false, ok: false, errors: [{ line: e.line, message: plain(e.message) }], cells: [], words: NAMES }); S.define(r, 'page', js(false)); return r }
  const u = d.items[0]?.u, lines = src.split('\n'), its = d.items, names = new Set(its.map(it => it.name).filter(Boolean)), key = [...names].sort().join(' ');
  const prev = key === memoNames ? memo : new Map(); memoNames = key;   // a cell added, removed or renamed: everything runs again
  const cells = its.map((it, k) => { const next = its[k + 1]?.line ?? lines.length + 1; let end = next - 1; while (end > it.line && !lines[end - 1].trim()) end--;
    const text = lines.slice(it.line - 1, end).join('\n'), uses = [...words(it.chain, new Set())].filter(w => names.has(w));   // its own name too: in x : x + 1 that's the x above
    return { it, name: it.name ?? '', line: it.line, end, text, gap: k + 1 < its.length ? '\n'.repeat(next - end) : '\n', uses, note: (it.name ?? '')[0] === '#', key: (it.name ?? '') + '\0' + text } });
  const dirty = new Set(cells.filter(c => !prev.has(c.key)));   // changed, and every cell downstream of a change
  for (let grew = true; grew;) { grew = false; for (const c of cells) if (!dirty.has(c) && c.uses.some(n => [...dirty].some(x => x.name === n))) { dirty.add(c); grew = true } }
  const values = new Map(), was = { ...S.hooks }; let last = 1, page = null;
  S.hooks.watch = (f, v) => { const o = values.get(f.item.line);   // the leftmost item on a line gives its value; not a literal (it says itself)
    const one = f.item.chain.length === 1 && (f.item.chain[0].n !== undefined || f.item.chain[0].s !== undefined);
    if (f.item.u === u && f.idx !== undefined && !one && (v.b !== undefined || !(v.fn || v.host)) && (!o || f.item.col <= o.col)) values.set(f.item.line, { v, col: f.item.col }) };
  S.hooks.step = t => { if (t.u === u) last = t.line };
  const ran = name => cells.some(c => c.name === name && dirty.has(c));
  const [, errors] = quietly(() => {
    page = S.exec(d, view, it => { const c = cells.find(c => c.it === it); return c && !dirty.has(c) ? prev.get(c.key).value : undefined });
    const start = S.get(page, 'start'), draw = S.get(page, 'draw'), tests = S.get(page, 'tests');
    if (start !== undefined && draw && (ran('start') || ran('draw'))) S.toJS(S.apply(draw, start, top()));   // the whole view, worked out
    if (ran('tests')) for (const f of tests?.parts || []) { const v = S.force(f); if (v.b !== true) S.fail(top(), `this test gives ${S.show(v, 1, { room: 60 })}`, f.item) }
  }, true);
  Object.assign(S.hooks, was);
  const errs = errors.map(e => ({ line: e.unit === u ? e.line : last, message: plain(e.message) })), fresh = new Map();
  for (const [k, c] of cells.entries()) {
    const old = prev.get(c.key), mine = dirty.has(c) || !old;
    c.errors = mine ? errs.filter(e => e.line >= c.line && e.line <= c.end) : old.errors.map(e => ({ ...e, line: e.line - old.line + c.line }));
    c.values = mine ? [...values].filter(([l]) => l >= c.line && l <= c.end).map(([l, o]) => [l, quietly(() => S.show(o.v, 1, { room: 80 }))[0]])
      : old.values.map(([l, v]) => [l - old.line + c.line, v]);
    c.value = c.note ? null : mine ? page?.slots?.[k]?.val : old.value;
    const said = c.it.chain.length === 1 && (c.it.chain[0].s !== undefined || c.it.chain[0].n !== undefined);   // a literal says itself
    c.out = mine ? (c.note || said || c.value == null ? false : quietly(() => { try { return describe(c.value) } catch (e) { return { t: 'num', s: '…' } } })[0]) : old.out;
    fresh.set(c.key, { value: c.value, errors: c.errors, values: c.values, out: c.out, line: c.line }); c.ran = dirty.has(c);
  }
  memo = fresh; seq++;
  const bad = new Set(cells.filter(c => c.errors.length)), waits = c => [...new Set([...bad].filter(b => b !== c && c.uses.includes(b.name)).map(b => b.name))];   // stale: it uses a cell with a mistake
  for (let grew = true; grew;) { grew = false; for (const c of cells) if (!bad.has(c) && waits(c).length) { bad.add(c); grew = true } }
  const r = js({ loads: true, ok: !errors.length, errors: errs, words: [...new Set([...names, ...NAMES])], seq, cells: cells.map(c => ({ name: c.name, line: c.line, text: c.text, gap: c.gap, uses: c.uses,
    note: c.note, gist: c.note ? (c.it.chain.length === 1 && c.it.chain[0].s !== undefined ? c.it.chain[0].s : c.text.replace(/^[^:]*:\s*/, '')) : '', ran: c.ran, errors: c.errors, values: c.values, out: c.out, status: c.note ? 'note' : c.errors.length ? 'error' : bad.has(c) ? 'stale' : 'fresh', why: waits(c).join(', ') })) });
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
function step(ev) {   // one event, all or nothing: the state moves only if every effect update asked for was carried out
  made = []; const [out, errs] = quietly(() => S.apply(app.code.update, S.list(top(), [state, js(ev)]), top()));
  if (errs.length) return fall(errs, () => step(ev));
  const wrapped = out.names?.has('state'), effects = wrapped ? S.get(out, 'do')?.parts.map(S.force) || [] : [], later = [], was = app.code;
  for (const o of made) if (!effects.includes(o)) note(`line ${S.get(o, 'line').n}: this ${S.get(o, 'effect').s} is never carried out: put it in do`);
  try { db.exec('begin'); for (const o of effects) carry(o, later); db.exec('commit') }
  catch (e) { try { db.exec('rollback') } catch (x) {} app.code = was; return note(`nothing from that event was kept: ${e.message}`) }
  state = wrapped ? S.get(out, 'state') : out; events.push(...later);
}
function carry(o, later) {   // an effect, carried out (or a reason thrown): what only the world can answer comes back as the next event
  const kind = S.get(o, 'effect')?.s, c = S.get(o, 'cell'), line = S.get(o, 'line')?.n;
  if (!kind) throw new Error('do holds something that is not an effect');
  if (!app.code.requires?.parts.some(f => S.force(f) === EFFECTS[kind])) throw new Error(`line ${line}: this page doesn't require ${kind}`);
  if (kind === 'read') { const v = latest(c.s); return later.push(v ? { on: 'opened', name: c.s, source: v.source, version: v.n, at: v.at } : { on: 'missing', name: c.s }) }
  const name = S.get(c, 'name').s, source = S.get(c, 'source').s;
  if (kind === 'save') { const v = add(name, source); later.push({ on: 'saved', name, version: v.n, at: v.at, pages: names() }) }
  if (kind === 'swap' && name === app.name) { const n = code(name, source); n.why ? later.push({ on: 'swap-failed', message: n.why }) : app.code = n }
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
  const w = L.loopWords(store, view); for (const n in w) S.define(view, n, w[n]);   // get, put, at-once
  NAMES = [...view.names.keys(), ...lib.names.keys()].filter(n => n[0] !== '#' && n !== 'left');   // for completion
}
export { check };
onmessage = async ({ data }) => {
  if (data.event) { events.push(data.event); return drain() }
  if (data.run) {   // a program run as the loop runs it: a step at a time, events handled between steps
    const r = L.begin(S.load(data.run), view, store), t = performance.now(); let longest = 0;
    await L.finish(r, 16, () => new Promise(ok => setTimeout(ok)), ms => { longest = Math.max(longest, ms) });
    return say({ ran: { result: S.show(r.s.result, 1, { room: 200 }), steps: r.steps, reworks: r.reworks, ms: performance.now() - t } }) }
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
