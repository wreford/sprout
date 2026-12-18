// What the finish page shows (fmc.html), worked out off the page: a module worker (in Node, node 2/lab/fmc-facts.js
// prints it). From the lab's copy of the store (never the visitor's own), Harbour Island's records as PATH reads them,
// then PATH's own words (2/apps/path.sp and the library it runs on): open-items, hedged, schedule, forecast,
// activity-odds and odds-of, and forked for a what-if, run as the lab's fork runs them (4-fork.js, 4d-facts.js). No
// second forecast: the runs are PATH's, in slices with PATH's own draws (draws 7, then 8, 9 …), as PATH refines.
// What PATH has no word for: why the plan's date falls short is 5-uncertain.sp's proof (the critical path alone, then
// every path merged, in the library's uncertain numbers); weather is the engine's thirty years (engine/fmc.js), as
// PATH's runs have none yet: each year a what-if PATH runs (each outdoor activity ahead a working day longer for each
// day its weather stops work in its dates, the engine's rule), beside what the engine's own runs find.
import { store, sprout, reader, text, TODAY, node } from './lab.js';

export const PROJECT = 'harbour-island', SLICE = 250, MOST = 3000, YEARS_A_SLICE = 5;

// the what-ifs offered, each a change PATH's WHAT-IF makes (forked); clear: PATH's own network with no open item holding
export const FORKS = [
  { id: 'sooner', title: 'Start T4\'s fit-out 13 weeks sooner', short: 'T4 fit-out sooner', changes: [{ what: 'start', act: 'activity-hi-t4-finish', date: '2028-06-05' }] },
  { id: 'crew', title: 'A second crew of glaziers and finishing trades', short: 'Second fit-out crew', changes: [{ what: 'crews', crew: 'glaziers and finishing trades', n: 2 }] },
  { id: 'clear', title: 'Every open item cleared today', short: 'Open items cleared', changes: null },
];

export async function* facts(asked = async () => null) {
  const { db } = await store(), { C, up } = await sprout(), { fromRecord, FIELDS } = await reader();
  try { await import('../sprout/wasm.js'); C.choose({ numbers: 'wasm' }) } catch { }   // as 2.0's worker runs the runs, where it can
  const rows = kind => db.selectObjects("select data from records where kind = ? and json_extract(data, '$.project') = ? order by pos", [kind, PROJECT]).map(r => JSON.parse(r.data));
  const cells = kind => C.list(db.selectObjects(`select data from records where kind = ? and ${kind === 'projects' ? 'id' : "json_extract(data, '$.project')"} = ? order by pos`, [kind, PROJECT]).map(x => fromRecord(x.data, FIELDS[kind])));
  const js = v => C.toJS(v), get = (v, k) => C.get(v, k, up), call = (w, ...a) => C.call(w, a.length === 1 ? a[0] : C.list(a), up), num = C.fromJS;
  // PATH's page, read as it is, over the host's views; its effects answered by doing nothing, as no loop is here
  const view = C.scope(C.exec(C.load(await text('2/host/view.sp'), 'view'), up).cell, up);
  const quiet = C.scope(C.exec(C.load('literal-cell : literal-cell .. [later : cell, save : cell]\nliteral-text : literal-text .. [save : [r | r]]'), view).cell, view);
  const path = C.exec(C.load(await text('2/apps/path.sp'), 'path.sp'), quiet).cell;
  const W = C.exec(C.load(`state : [acts risks ks projects today |
  s : [today : today, view : [project : "${PROJECT}", projects : projects, portfolios : []], acts : acts, risks : risks, open : [], projects : projects]
  s .. [open := open-items [ks, acts]]
]
plan : [s |
  h : hedged [s, []], sc : schedule (h net)
  [finish : sc finish, end : sc end, today : sc today, net : h net, free : h free, items : h items, ids : (h net ids), risks : risks-in [in-view [s risks, s view], h acts],
    rows : (sc activities each [r | [id : r id, at : r at, days : r days, start : r start, finish : r finish, float : r float, critical : r critical]]),
    acts : (h net acts each [a | [low : a low, likely : a likely, high : a high, done : a done]]), bare : network-of [h acts, s today, h items]]
]
schedule-of : [net | schedule net]
fork : [s changes | h : hedged [forked [s, changes], []], [net : h net, finish : (schedule (h net) finish)]]
with-acts : [s moved | h : hedged [s .. [acts := moved], []], [net : h net, finish : (schedule (h net) finish)]]
dice-of : [net runs draw | n : (net acts count), runs times [r | (n times [k | draw [r, k]]) .. (fired [net risks, n, r, draw])]]
slice : [net free k n | d : draws (6 + k), fc : forecast [net, n, d], [finishes : fc finishes, costs : fc costs, free : (forecast [free, n, d] finishes), odds : activity-odds [net acts, net risks, n, d], dice : dice-of [net, n, d]]]
runs : [net k n | forecast [net, n, draws (6 + k)] finishes]
said : [net fs cs | forecast-said [net calendar, fs, cs]]
odds : [net counts | odds-of [counts, net acts, net calendar] each [o | [critical : o critical, p50 : o p50, p80 : o p80]]]`), C.scope(path, quiet)).cell;
  const word = n => get(W, n);
  // the island's records as PATH reads them, the open items holding work found by the library's open-items
  const holding = js(get(C.exec(C.load('kinds : holding-kinds .. ["components"]'), up).cell, 'kinds'));
  const s = call(word('state'), cells('activities'), cells('risks'), C.fields(Object.fromEntries(holding.map(k => [k, cells(k)]))), cells('projects'), num(TODAY));
  const p = call(word('plan'), s), net = get(p, 'net'), free = get(p, 'free');
  const named = Object.fromEntries(holding.flatMap(k => rows(k).map(r => [r.id, { kind: k, title: r.title ?? r.name ?? r.part ?? r.id, status: r.status ?? '' }])));
  const records = rows('activities');
  const plan = { today: TODAY, finish: js(get(p, 'finish')), end: js(get(p, 'end')), at: js(get(p, 'today')), ids: js(get(p, 'ids')), acts: js(get(p, 'acts')), risks: js(get(p, 'risks')),
    rows: js(get(p, 'rows')), items: js(get(p, 'items')).map(i => ({ ...i, ...named[i.id] })), slice: SLICE,
    activities: records.map(a => ({ id: a.id, name: a.name, pct: +a.pct || 0, start: a.start, finish: a.finish, crew: a.crew ?? '', weather: a.weather ?? '', wbs: a.wbs, with: a.with ?? '' })),
    riskTitles: Object.fromEntries(rows('risks').map(r => [r.id, r.title])), forks: FORKS.map(({ id, title, short }) => ({ id, title, short })) };
  yield { plan };
  // the model, for the 3D: the island's elements and its components (each with its activity)
  yield { model: { elements: db.selectObjects("select data from records where kind = 'model-elements' and json_extract(data, '$.model') = ?", [PROJECT]).map(r => JSON.parse(r.data)), components: rows('components') } };
  // why the plan's date falls short: the critical path alone, then every path merged (5-uncertain.sp's proof, on PATH's
  // network without the risks, the open items still holding their activities)
  const proof = C.exec(C.load(await text('2/lab/5-uncertain.sp'), '5-uncertain.sp'), up).cell, bare = get(p, 'bare');
  const u = js(call(get(proof, 'proof'), bare, call(word('schedule-of'), bare), num(2026)));
  yield { why: { alone: u.sum, merged: u.all } };

  // the weather years: each a what-if PATH works out: the island's activities with each outdoor one ahead finishing later
  // by the working days its weather stops in that year (its start kept), the open items and risks as they are
  const wx = await weather(plan, records), years = [];
  const yearOf = y => { const moved = new Map(wx.lost[y].map(x => [x[0], x[1]]));
    const acts = C.list(records.map(a => fromRecord(JSON.stringify(moved.has(a.id) ? { ...a, finish: moved.get(a.id) } : a), FIELDS.activities)));
    const f = call(word('with-acts'), s, acts), fn = get(f, 'net');
    return { year: y + 1, lost: wx.lost[y].reduce((t, x) => t + x[2], 0), finish: js(get(f, 'finish')), finishes: [1, 2].flatMap(k => js(call(word('runs'), fn, num(k), num(SLICE)))) } };
  const more = () => { const ys = []; while (ys.length < YEARS_A_SLICE && years.length < 30) { const y = yearOf(years.length); years.push(y); ys.push(y) } return ys };
  // a what-if's runs for slices from..to, on the same draws as the real schedule's
  const forkNet = id => { const f = FORKS.find(x => x.id === id); if (!f) return null; if (!f.changes) return { net: free, finish: plan.finish };
    const x = call(word('fork'), s, C.fromJS(f.changes)); return { net: get(x, 'net'), finish: js(get(x, 'finish')) } };
  const forkRuns = (fx, from, to) => { const out = []; for (let j = from; j <= to; j++) out.push(...js(call(word('runs'), fx.net, num(j), num(SLICE)))); return out };
  let fork = { id: FORKS[0].id, ...forkNet(FORKS[0].id) };

  // the runs, a slice at a time, as PATH refines: until the P80 is known to a working day (2,000 runs at least) or MOST
  const fs = [], cs = []; let counts = null, k = 0, settled = false;
  while (!settled) {
    k++; const sl = call(word('slice'), net, free, num(k), num(SLICE));
    fs.push(...js(get(sl, 'finishes'))); cs.push(...js(get(sl, 'costs')));
    const o = js(get(sl, 'odds')); counts = counts ? counts.map((x, i) => x + o[i]) : o;
    const said = js(call(word('said'), net, C.list(fs.map(num)), C.list(cs.map(num)))), odds = js(call(word('odds'), net, C.list(counts.map(num))));
    settled = fs.length >= MOST || fs.length >= 2000 && said.band <= 1;
    // a what-if asked for: its runs caught up to this slice; else the one in view a slice further
    const a = await asked(); let caught = null;
    if (a && a !== fork.id && forkNet(a)) { fork = { id: a, ...forkNet(a) }; caught = forkRuns(fork, 1, k) }
    const fr = caught ?? forkRuns(fork, k, k);
    // a few weather years, once the first two slices (the draws they're run on) are in
    const ys = k < 2 ? [] : more();
    yield { runs: { k, finishes: js(get(sl, 'finishes')), free: js(get(sl, 'free')), dice: js(get(sl, 'dice')), said, odds, total: fs.length, settled },
      fork: { id: fork.id, finish: fork.finish, finishes: fr, from: caught ? 1 : k }, ...(ys.length || k === 1 ? { weather: { ...wx, lost: undefined, years: ys } } : {}) };
  }
  while (years.length < 30) yield { weather: { years: more() } };
  // what-ifs asked for once the runs are in: all of their runs at once
  for (let a; (a = await asked(true));) { const fx = forkNet(a); if (fx) { fork = { id: a, ...fx }; yield { fork: { id: a, finish: fx.finish, finishes: forkRuns(fork, 1, k), from: 1 } } } }
}

// the engine's weather (engine/fmc.js): its thirty years; for each year, the working days each outdoor activity ahead
// loses in its planned dates (from today), a day for each day its kind of weather stops work, as the engine counts them;
// and the engine's own runs of the island, with and without its weather, which reach only 800 working days
async function weather(plan, records) {
  const F = await import('../../engine/fmc.js'), T = await import('../../engine/time.js');
  const list = v => String(v ?? '').split(',').map(x => x.trim()).filter(Boolean), today = T.dayOf(plan.today);
  const doy = d => { const t = new Date(d * 864e5); return Math.round((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5) };
  const ahead = records.filter(a => F.maskOf(a.weather) && (+a.pct || 0) < 100 && a.start && a.finish), Y = F.weatherYears();
  const working = a => { const out = []; for (let d = T.dayOf(a.start); d <= T.dayOf(a.finish); d++) if (T.weekday(d) % 6) out.push(d); return out };
  const lost = Y.map(y => ahead.map(a => { const m = F.maskOf(a.weather), n = working(a).filter(d => d >= today && y[doy(d)] & m).length; return [a.id, T.isoOf(T.addWork(T.dayOf(a.finish), n)), n] }).filter(x => x[2] > 0));
  const input = w => ({ seed: 20271, today: plan.today, acts: records.filter(a => a.start && a.finish).map(a => ({ id: a.id, start: a.start, finish: a.finish, pct: +a.pct || 0, fastest: a.fastest ?? '', slowest: a.slowest ?? '',
    after: list(a.after), with: list(a.with), weather: w ? a.weather ?? '' : '', milestone: a.start === a.finish && !a.crew })),
    gates: plan.items.filter(i => i.date).map(i => ({ id: i.id, date: i.date, holds: i.holds })), risks: plan.risks.map(r => ({ id: r.id, chance: r.chance, days: r.days, cost: r.cost, on: r.on || null })) });
  const N = 2000, wet = F.compile(input(true)), dry = F.compile(input(false)), a = F.summarize(wet, F.merge(wet, [F.runRange(wet, 0, N)])), b = F.summarize(dry, F.merge(dry, [F.runRange(dry, 0, N)]));
  return { lost, ahead: ahead.map(a => ({ id: a.id, name: a.name, weather: a.weather })), from: T.isoOf(T.dayOfWd(wet.w0)), last: T.isoOf(T.dayOfWd(wet.w0 + wet.doy.length - 1)), span: wet.doy.length,
    engine: { runs: N, wet: a.finish.p80wd, dry: b.finish.p80wd }, yearly: Y.map(y => y.reduce((n, v) => n + (v ? 1 : 0), 0)) };
}

// as a worker: each part posted as it's ready; a what-if asked for is taken between slices; a failure posted too
if (!node && typeof WorkerGlobalScope === 'function' && self instanceof WorkerGlobalScope) {
  const asks = []; let wake = null;
  self.onmessage = e => { if (e.data?.fork) { asks.push(e.data.fork); wake?.() } };
  const asked = wait => asks.length ? Promise.resolve(asks.splice(0).pop()) : wait ? new Promise(r => { wake = () => { wake = null; r(asks.splice(0).pop()) } }) : Promise.resolve(null);
  (async () => { try { for await (const part of facts(asked)) postMessage(part) } catch (e) { postMessage({ failed: e.message }) } })();
}
if (node && process.argv[1] === new URL(import.meta.url).pathname) {
  const t0 = performance.now(), ms = () => Math.round(performance.now() - t0) + ' ms';
  for await (const part of facts()) for (const [k, v] of Object.entries(part))
    console.log(ms(), k, JSON.stringify(k === 'runs' ? { k: v.k, total: v.total, said: v.said, crit: v.odds.map(o => o.critical).filter(c => c > 0.02) } : k === 'plan' ? { finish: v.finish, end: v.end, items: v.items.length, risks: v.risks }
      : k === 'model' ? { elements: v.elements.length } : k === 'fork' ? { ...v, finishes: v.finishes.length } : k === 'weather' ? { ...v, years: v.years.map(y => [y.year, y.lost, y.finish]) } : v).slice(0, 700));
}
