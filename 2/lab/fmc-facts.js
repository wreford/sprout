// What the fixed-example visualization shows (fmc-example.html), worked out off the page: a module worker (in Node, node 2/lab/fmc-facts.js
// prints it). From the lab's copy of the store (never the visitor's own), Harbour Island's records as PATH reads them,
// then PATH's own words (2/apps/path.sp and the library it runs on): open-items, hedged, schedule, forecast,
// activity-odds and odds-of, and forked for a what-if, run as the lab's fork runs them (4-fork.js, 4d-facts.js). No
// second forecast: every run is the library's monte-carlo with PATH's own draws (draws 7, then 8, 9 …), a slice of
// 250 runs at a time, as PATH refines. Changed only in what goes in, on the same draws, for what PATH has no word for:
// - why the plan's date falls short: the plan's critical path alone (its activities' lengths in each run, added up, as
//   5-uncertain.sp's critical-sum adds them), then every path merged (the runs without the risks), then PATH's runs;
// - what drives the P80: each activity at its fastest and at its slowest, each risk never and always firing, one at a
//   time (the rest as drawn), on the first 1,000 runs;
// - each model piece's finish in each run (the last day of its work: early-starts on the run's lengths);
// - weather: the engine's thirty years (engine/fmc.js), as PATH's runs have none yet: each year, each outdoor activity
//   ahead longer by the working days its weather stops work in its planned dates (its fastest, likely and slowest all
//   moved, the engine's rule of a day for each day lost), on the first 1,000 runs.
import { store, sprout, reader, text, TODAY, node } from './lab.js';

export const PROJECT = 'harbour-island', SLICE = 250, MOST = 3000, SAME = 4;   // SAME: the slices (1,000 runs) the drivers and weather years are worked out on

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
  const js = v => C.toJS(v), get = (v, k) => C.get(v, k, up), call = (w, ...a) => C.call(w, a.length === 1 ? a[0] : C.list(a), up), num = C.fromJS, nums = xs => C.list(xs.map(num));
  // PATH's page, read as it is, over the host's views; its effects answered by doing nothing, as no loop is here
  const view = C.scope(C.exec(C.load(await text('2/host/view.sp'), 'view'), up).cell, up);
  const quiet = C.scope(C.exec(C.load('literal-cell : literal-cell .. [later : cell, save : cell]\nliteral-text : literal-text .. [save : [r | r]]'), view).cell, view);
  const path = C.exec(C.load(await text('2/apps/path.sp'), 'path.sp'), quiet).cell;
  // chain and ends are sent their message from here (not from inside another word), so they run in WebAssembly where it can
  const W = C.exec(C.load(`state : [acts risks ks projects today |
  s : [today : today, view : [project : "${PROJECT}", projects : projects, portfolios : []], acts : acts, risks : risks, open : [], projects : projects]
  s .. [open := open-items [ks, acts]]
]
plan : [s |
  h : hedged [s, []], sc : schedule (h net)
  [finish : sc finish, end : sc end, today : sc today, net : h net, free : h free, items : h items, ids : (h net ids), risks : risks-in [in-view [s risks, s view], h acts],
    rows : (sc activities each [r | [id : r id, at : r at, days : r days, start : r start, finish : r finish, float : r float, critical : r critical]]),
    acts : (h net acts each [a | [low : a low, likely : a likely, high : a high, done : a done, left : a left]])]
]
fork : [s changes | h : hedged [forked [s, changes], []], [net : h net, finish : (schedule (h net) finish)]]
slice : [net free k n | d : draws (6 + k), fc : forecast [net, n, d], [finishes : fc finishes, costs : fc costs, free : (forecast [free, n, d] finishes), odds : activity-odds [net acts, net risks, n, d]]]
runs : [net k n | forecast [net, n, draws (6 + k)] finishes]
said : [net fs cs | forecast-said [net calendar, fs, cs]]
odds : [net counts | odds-of [counts, net acts, net calendar] each [o | [critical : o critical]]]
draw : [k | draws (6 + k)]
mc : [acts rs k n | monte-carlo [acts, rs, n, draws (6 + k)]]
bare : [acts | acts each [a | a .. [risks := []]]]
pin : [acts i v | acts count times [j | a : (acts j), if (j = i) [a .. [low := v, likely := v, high := v, shape := []], a]]]
pin-risk : [rs j v | rs count times [i | if (i = (j - 1 * 4 + 1)) [v, rs i]]]
shift : [acts adds | acts count times [j | a : (acts j), x : (adds j), if (x > 0) [a .. [low := (a low + x), likely := (a likely + x), high := (a high + x), shape := (a shape each [v | v + x])], a]]]
chain : [acts runs draw ks start | runs times [r | ks fold [start, [t i | t + (length [acts i, curve [acts i, draw [r, i]], 0])]] - 1]]
ends : [acts rs runs draw ks | runs times [r |
  ds : run-lengths [acts, rs, r, draw], es : early-starts [acts, ds]
  ks fold [0, [m i | m max (es i + (ds i) - 1)]]
]]`), C.scope(path, quiet)).cell;
  const word = n => get(W, n);
  // the island's records as PATH reads them, the open items holding work found by the library's open-items
  const holding = js(get(C.exec(C.load('kinds : holding-kinds .. ["components"]'), up).cell, 'kinds'));
  const s = call(word('state'), cells('activities'), cells('risks'), C.fields(Object.fromEntries(holding.map(k => [k, cells(k)]))), cells('projects'), num(TODAY));
  const p = call(word('plan'), s), net = get(p, 'net'), free = get(p, 'free'), acts = get(net, 'acts'), rs = get(net, 'risks'), bare = call(word('bare'), acts), none = C.list([]);
  const named = Object.fromEntries(holding.flatMap(k => rows(k).map(r => [r.id, { kind: k, title: r.title ?? r.name ?? r.part ?? r.id, status: r.status ?? '' }])));
  const records = rows('activities');
  const plan = { today: TODAY, finish: js(get(p, 'finish')), end: js(get(p, 'end')), at: js(get(p, 'today')), ids: js(get(p, 'ids')), acts: js(get(p, 'acts')), risks: js(get(p, 'risks')),
    rows: js(get(p, 'rows')), items: js(get(p, 'items')).map(i => ({ ...i, ...named[i.id] })), slice: SLICE, same: SAME * SLICE,
    activities: records.map(a => ({ id: a.id, name: a.name, pct: +a.pct || 0, start: a.start, finish: a.finish, crew: a.crew ?? '', weather: a.weather ?? '', wbs: a.wbs, with: a.with ?? '' })),
    riskTitles: Object.fromEntries(rows('risks').map(r => [r.id, r.title])), forks: FORKS.map(({ id, title, short }) => ({ id, title, short })) };
  const place = new Map(plan.ids.map((id, k) => [id, k + 1])), list = v => String(v ?? '').split(',').map(x => x.trim()).filter(Boolean);
  // the plan's critical path, in order, for the first of why's bars
  const crit = plan.rows.map((r, k) => r.critical ? k + 1 : 0).filter(Boolean), cstart = plan.rows[crit[0] - 1].at;
  // the model, for the 3D: the island's elements, its components, and each piece's work: its component's activity and
  // the activities that start with it
  const comps = rows('components'), byName = new Map(comps.map(c => [c.name, c]));
  const elements = db.selectObjects("select data from records where kind = 'model-elements' and json_extract(data, '$.model') = ?", [PROJECT]).map(r => JSON.parse(r.data));
  const work = Object.fromEntries(elements.filter(e => byName.has(e.element)).map(e => { const own = byName.get(e.element).activity; return [e.id, [own, ...records.filter(a => list(a.with).includes(own)).map(a => a.id)].filter(id => place.has(id))] }));
  const undone = Object.entries(work).filter(([, ids]) => ids.some(id => plan.acts[place.get(id) - 1].done < 1));
  const wx = await weather(plan, records);
  yield { plan, weather: { ...wx, lost: undefined, years: [] } };
  yield { model: { elements, components: comps, work } };

  // a what-if's runs for slices from..to, on the same draws as the real schedule's
  const forkNet = id => { const f = FORKS.find(x => x.id === id); if (!f) return null; if (!f.changes) return { net: free, finish: plan.finish };
    const x = call(word('fork'), s, C.fromJS(f.changes)); return { net: get(x, 'net'), finish: js(get(x, 'finish')) } };
  const forkRuns = (fx, from, to) => { const out = []; for (let j = from; j <= to; j++) out.push(...js(call(word('runs'), fx.net, num(j), num(SLICE)))); return out };
  let fork = { id: FORKS[0].id, ...forkNet(FORKS[0].id) };
  const mcSame = (a, r) => { const out = []; for (let j = 1; j <= SAME; j++) out.push(...js(call(word('mc'), a, r, num(j), num(SLICE)))); return out };

  // what is worked out once the first 1,000 runs are in, a piece at a time between slices: the drivers (the ones most
  // often critical first), then the weather years
  const tasks = [], fs = [], cs = [];
  const queue = counts => {
    const base = fs.slice(0, SAME * SLICE), crits = plan.acts.map((_, k) => counts[k * 65]);
    const same = xs => xs.every((x, r) => x === base[r]);
    const cand = plan.acts.map((a, k) => ({ a, k })).filter(({ a }) => a.done < 1 && a.high > a.low).sort((x, y) => crits[y.k] - crits[x.k] || (y.a.high - y.a.likely) - (x.a.high - x.a.likely));
    for (const { a, k } of cand) tasks.push(() => { const slow = mcSame(call(word('pin'), acts, num(k + 1), num(a.high)), rs);
      const fast = same(slow) && !crits[k] ? base : mcSame(call(word('pin'), acts, num(k + 1), num(a.low)), rs);   // never critical and no later at its slowest: no sooner at its fastest
      return { driver: { id: plan.ids[k], kind: 'activity', fast, slow, critical: crits[k] / (SAME * SLICE) } } });
    // the risks as hedge keeps them, in order of their ids: chance, days, cost and the activity each bears on, four numbers each
    const rj = js(rs); [...plan.risks].sort((x, y) => x.id < y.id ? -1 : x.id > y.id ? 1 : 0).forEach((r, j) => { if (!r.days || rj[j * 4 + 1] !== r.days) return;
      tasks.push(() => ({ driver: { id: r.id, kind: 'risk', fast: mcSame(acts, call(word('pin-risk'), rs, num(j + 1), num(0))), slow: mcSame(acts, call(word('pin-risk'), rs, num(j + 1), num(1))), chance: rj[j * 4] } })) });
    for (let y = 0; y < 30; y++) tasks.push(() => { const add = new Array(plan.ids.length).fill(0), lost = wx.lost[y];
      for (const [id, n] of lost) { const k = place.get(id) - 1; if (k >= 0) add[k] = n / Math.max(0.05, plan.acts[k].left || 1) }   // a started one: its days left grow by n
      return { year: { year: y + 1, lost: lost.reduce((t, x) => t + x[1], 0), t4: lost.find(x => x[0] === 'activity-hi-t4-finish')?.[1] ?? 0, finishes: mcSame(call(word('shift'), acts, nums(add)), rs) } } });
  };
  const drain = function* (ms) { const t0 = Date.now(), ds = [], ys = []; while (tasks.length && Date.now() - t0 < ms) { const x = tasks.shift()(); if (x.driver) ds.push(x.driver); if (x.year) ys.push(x.year) }
    if (ds.length || ys.length) yield { ...(ds.length ? { drivers: ds } : {}), ...(ys.length ? { weather: { years: ys } } : {}) } };

  // the runs, a slice at a time, as PATH refines: until the P80 is known to a working day (2,000 runs at least) or MOST
  let counts = null, k = 0, settled = false;
  while (!settled) {
    k++; const d = call(word('draw'), num(k)), sl = call(word('slice'), net, free, num(k), num(SLICE));
    fs.push(...js(get(sl, 'finishes'))); cs.push(...js(get(sl, 'costs')));
    const o = js(get(sl, 'odds')); counts = counts ? counts.map((x, i) => x + o[i]) : o;
    const said = js(call(word('said'), net, C.list(fs.map(num)), C.list(cs.map(num)))), odds = js(call(word('odds'), net, C.list(counts.map(num))));
    settled = fs.length >= MOST || fs.length >= 2000 && said.band <= 1;
    // why: the critical path alone and every path merged (no risks), on this slice's draws
    const why = { chain: js(call(word('chain'), acts, num(SLICE), d, nums(crit), num(cstart))), merged: js(call(word('mc'), bare, none, num(k), num(SLICE))) };
    // each piece with work ahead: its last day of work in each run
    const ends = Object.fromEntries(undone.map(([e, ids]) => [e, js(call(word('ends'), acts, rs, num(SLICE), d, nums(ids.map(id => place.get(id)))))]));
    // a what-if asked for: its runs caught up to this slice; else the one in view a slice further
    const a = await asked(); let caught = null;
    if (a && a !== fork.id && forkNet(a)) { fork = { id: a, ...forkNet(a) }; caught = forkRuns(fork, 1, k) }
    const fr = caught ?? forkRuns(fork, k, k);
    yield { runs: { k, finishes: js(get(sl, 'finishes')), free: js(get(sl, 'free')), said, odds, total: fs.length, settled, why, ends },
      fork: { id: fork.id, finish: fork.finish, finishes: fr, from: caught ? 1 : k } };
    if (k === SAME) queue(counts);
    if (k >= SAME) yield* drain(600);
  }
  // the rest of the drivers and weather years, then what-ifs asked for once the runs are in: all of their runs at once
  const forkNow = a => { const fx = forkNet(a); if (!fx) return null; fork = { id: a, ...fx }; return { fork: { id: a, finish: fx.finish, finishes: forkRuns(fork, 1, k), from: 1 } } };
  while (tasks.length) { yield* drain(250); const a = await asked(), x = a && forkNow(a); if (x) yield x }
  for (let a; (a = await asked(true));) { const x = forkNow(a); if (x) yield x }
}

// the engine's weather (engine/fmc.js): its thirty years; for each year, the working days each outdoor activity ahead
// loses in its planned dates (from today), a day for each day its kind of weather stops work, as the engine counts them;
// and the reach of the engine's own runs' weather: 800 working days from the earliest start or today
async function weather(plan, records) {
  const F = await import('../../engine/fmc.js'), T = await import('../../engine/time.js');
  const list = v => String(v ?? '').split(',').map(x => x.trim()).filter(Boolean), today = T.dayOf(plan.today);
  const doy = d => { const t = new Date(d * 864e5); return Math.round((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5) };
  const ahead = records.filter(a => F.maskOf(a.weather) && (+a.pct || 0) < 100 && a.start && a.finish), Y = F.weatherYears();
  const working = a => { const out = []; for (let d = T.dayOf(a.start); d <= T.dayOf(a.finish); d++) if (T.weekday(d) % 6) out.push(d); return out };
  const lost = Y.map(y => ahead.map(a => { const m = F.maskOf(a.weather), n = working(a).filter(d => d >= today && y[doy(d)] & m).length; return [a.id, n] }).filter(x => x[1] > 0));
  const input = { seed: 20271, today: plan.today, acts: records.filter(a => a.start && a.finish).map(a => ({ id: a.id, start: a.start, finish: a.finish, pct: +a.pct || 0, fastest: a.fastest ?? '', slowest: a.slowest ?? '',
    after: list(a.after), with: list(a.with), weather: a.weather ?? '', milestone: a.start === a.finish && !a.crew })), gates: [], risks: [] };
  const E = F.compile(input), last = E.w0 + E.doy.length - 1;
  return { lost, ahead: ahead.map(a => ({ id: a.id, name: a.name, weather: a.weather })), from: T.isoOf(T.dayOfWd(E.w0)), last: T.isoOf(T.dayOfWd(last)), span: E.doy.length, reaches: last >= E.wT,
    yearly: Y.map(y => y.reduce((n, v) => n + (v ? 1 : 0), 0)) };
}

// as a worker: each part posted as it's ready; a what-if asked for is taken between slices; a failure posted too
if (!node && typeof WorkerGlobalScope === 'function' && self instanceof WorkerGlobalScope) {
  const asks = []; let wake = null;
  self.onmessage = e => { if (e.data?.fork) { asks.push(e.data.fork); wake?.() } };
  const asked = wait => asks.length ? Promise.resolve(asks.splice(0).pop()) : wait ? new Promise(r => { wake = () => { wake = null; r(asks.splice(0).pop()) } }) : Promise.resolve(null);
  (async () => { try { for await (const part of facts(asked)) postMessage(part) } catch (e) { postMessage({ failed: e.message }) } })();
}
if (node && process.argv[1] === new URL(import.meta.url).pathname) {
  const t0 = performance.now(), ms = () => Math.round(performance.now() - t0) + ' ms', q = (xs, f) => Float64Array.from(xs).sort()[Math.floor(f * xs.length)];
  for await (const part of facts()) for (const [k, v] of Object.entries(part))
    console.log(ms(), k, JSON.stringify(k === 'runs' ? { k: v.k, total: v.total, p80: v.said.p80, band: v.said.band, chain: q(v.why.chain, 0.8), merged: q(v.why.merged, 0.8), pieces: Object.keys(v.ends).length } : k === 'plan' ? { finish: v.finish, end: v.end, items: v.items.length }
      : k === 'model' ? { elements: v.elements.length } : k === 'fork' ? { ...v, finishes: v.finishes.length } : k === 'weather' ? { ...v, years: v.years.map(y => [y.year, y.lost, y.t4, q(y.finishes, 0.8)]) }
      : k === 'drivers' ? v.map(d => [d.id, q(d.fast, 0.8), q(d.slow, 0.8)]) : v).slice(0, 400));
}
