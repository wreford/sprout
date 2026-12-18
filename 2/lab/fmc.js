// When Harbour Island finishes: PATH's runs of the island's schedule drawn as they come in. The numbers are worked out
// off the page (fmc-facts.js, a module worker: PATH's own words over the lab's copy of the store); this file only draws,
// and works out from the runs what PATH has no word for yet: the share of runs by the plan's date, and what drives the
// P80 (each activity's slow half of the runs against its fast half, each risk firing against not, the open items
// against none holding work). The 3D is 2/host/scene.js's, used through its exports.
import { scene } from '../host/scene.js';
import { dayOfWd, isoOf, dayOf, wdOf } from '../../engine/time.js';

const dmy = d => d ? d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4) : '';
const dateOf = n => isoOf(dayOfWd(Math.round(n)));   // a working-day number as a date (PATH's calendar here: weekdays)
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const K = n => Math.round(n).toLocaleString('en-CA');
const money = n => n >= 1e9 ? `$${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : `$${K(n)}`;
const clamp = x => Math.max(0, Math.min(1, x));
const quant = (xs, q) => { if (!xs.length) return NaN; const s = Float64Array.from(xs).sort(); return s[Math.min(s.length - 1, Math.floor(q * s.length))] };
// working days said plainly, in weeks when there are a week or more of them
const weeks = wd => { const n = Math.abs(Math.round(wd)); return n >= 5 ? `${Math.round(n / 5)} week${Math.round(n / 5) === 1 ? '' : 's'}` : `${n} working day${n === 1 ? '' : 's'}` };
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const $ = s => document.querySelector(s);

// how each piece looks and grows, as the 4D page has them
const LOOK = { 'Reclaimed Island<1>': 'fill', 'Airfield Fill<1>': 'fill', 'Seawall<1>': 'stone', 'Breakwater<1>': 'stone', 'Runway<1>': 'runway', 'Helipad<1>': 'helipad',
  'Solar Field<1>': 'solar', 'Wind Turbines<1>': 'white', 'Outfall<1>': 'pipe', 'Gas Main<1>': 'pipe', 'Marine Terminal Building<1>': 'building', 'Air Terminal<1>': 'building' };
const GROWS = { 'Shore Tunnel<1>': '-y', 'Gas Main<1>': '-y', 'Outfall<1>': '-x', 'Runway<1>': '+x', 'Airfield Fill<1>': '+x', 'Solar Field<1>': '+y', 'Ferry Piers<1>': '+x', 'Breakwater<1>': '+y' };
const lookOf = name => LOOK[name] ?? (/^Tower /.test(name) ? 'glass' : 'concrete');
const VIEW = [[-460, 700, -440, 430, 0, 330], { bearing: 122, tilt: 16, closer: 0.62, lift: 40 }];

const S = { plan: null, model: null, why: null, fs: [], free: [], dice: [], said: null, odds: null, settled: false, fork: { id: '', finishes: [] }, years: [], wx: null, date: null };
let worker = null;

export async function show() {
  const parts = on => { try { worker = new Worker(new URL('./fmc-facts.js', import.meta.url), { type: 'module' }); worker.onmessage = e => on(e.data); worker.onerror = e => { e.preventDefault(); worker.terminate(); worker = null; here(on) } }
    catch { here(on) } };
  const here = async on => { try { const { facts } = await import('./fmc-facts.js'); for await (const p of facts()) on(p) } catch (e) { on({ failed: e.message }) } };
  parts(p => { try { take(p) } catch (e) { console.error(e); $('#hist-h').innerHTML = `<span class="fail">It stopped: ${esc(e.message)}</span>` } });
  addEventListener('resize', () => S.plan && drawAll());
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.plan) { paintCrit(); drawGhost() } });
}
window.fmc = S;

function take(p) {
  if (p.failed) { $('#hist-h').innerHTML = `<span class="fail">It stopped: ${esc(p.failed)}</span>`; document.body.dataset.done = '1'; return }
  if (p.plan) { S.plan = p.plan; S.fork.id = p.plan.forks[0].id; kpis(); forkButtons() }
  if (p.model) { S.model = p.model; models() }
  if (p.why) { S.why = p.why; why() }
  if (p.runs) { const r = p.runs; S.fs.push(...r.finishes); S.free.push(...r.free); S.dice.push(...r.dice); S.said = r.said; S.odds = r.odds; S.settled = r.settled;
    document.body.dataset.runs = S.fs.length; hist(); kpis(); why(); tornado(); paintCrit(); drawGhost() }
  if (p.fork && p.fork.id === S.fork.id) { const f = p.fork; if (f.from === 1) S.fork.finishes = []; S.fork.finishes.push(...f.finishes); fork() }
  if (p.weather) { if (p.weather.engine) S.wx = p.weather; S.years.push(...p.weather.years); weather() }
  if (S.fs.length && S.why && S.wx && S.years.length && S.fork.finishes.length && S.model) document.body.dataset.done = '1';
}
const drawAll = () => { kpis(); hist(); why(); tornado(); fork(); weather() };

// ---- the four numbers
function kpis() {
  const P = S.plan, f = S.said; $('#k-plan').textContent = dmy(P.finish);
  if (!f) return;
  const p80 = quant(S.fs, 0.8), late = p80 - P.end, by = S.fs.filter(x => x <= P.end).length / S.fs.length;
  $('#k-p80').textContent = dmy(f.p80); $('#k-p80-c').textContent = `P80, ${weeks(late)} after the plan`;
  $('#k-odds').textContent = `${Math.round(by * 100)} in 100`; $('#k-odds-c').textContent = `of ${K(S.fs.length)} runs finish by ${dmy(P.finish)}`;
  if (f.cost?.p80) { $('#k-cost').textContent = money(f.cost.p80); $('#k-cost-c').textContent = `P50 ${money(f.cost.p50)}; the forecast, risks that fire and each working day late` }
}

// ---- the finish, run by run: a bar a fortnight (10 working days), from the earliest run to the latest
const BIN = 10;
function bins(xs, lo, n) { const c = new Array(n).fill(0); for (const x of xs) c[Math.max(0, Math.min(n - 1, Math.floor((x - lo) / BIN)))]++; return c }
function span() { const all = [...S.fs, ...S.fork.finishes, S.plan.end]; let lo = Infinity, hi = -Infinity; for (const x of all) { if (x < lo) lo = x; if (x > hi) hi = x }
  lo = Math.floor((lo - BIN) / BIN) * BIN; return [lo, Math.max(lo + BIN * 8, Math.ceil((hi + BIN) / BIN) * BIN)] }
const at = (x, lo, hi) => `${(clamp((x - lo) / (hi - lo)) * 100).toFixed(2)}%`;
function marks(lo, hi, list) { return list.map(([x, label, cls = '']) => `<i class="mark ${cls}${(x - lo) / (hi - lo) > 0.62 ? ' flip' : ''}" style="left:${at(x, lo, hi)}"><span>${label}</span></i>`).join('') }
function hist() {
  if (!S.fs.length) return; const P = S.plan, [lo, hi] = span(), n = (hi - lo) / BIN, c = bins(S.fs, lo, n), top = Math.max(...c), p50 = quant(S.fs, 0.5), p80 = quant(S.fs, 0.8);
  const box = $('#hist-bars'); if (box.children.length !== n) box.innerHTML = '<i></i>'.repeat(n);
  [...box.children].forEach((b, k) => { const mid = lo + (k + 0.5) * BIN; b.style.height = `${c[k] / top * 100}%`; b.className = mid >= p50 - BIN / 2 && mid <= p80 + BIN / 2 ? 'lit' : '';
    b.title = `${dmy(dateOf(lo + k * BIN))} to ${dmy(dateOf(lo + (k + 1) * BIN - 1))}: ${K(c[k])} runs`; });
  box.parentElement.querySelectorAll('.mark').forEach(m => m.remove());
  box.parentElement.insertAdjacentHTML('beforeend', marks(lo, hi, [[P.end, `Plan ${dmy(P.finish)}`, 'plan'], [p80, `P80 ${dmy(S.said.p80)}`, 'low']]));
  $('#hist-ends').innerHTML = `<span>${dmy(dateOf(lo))}</span><span>${dmy(dateOf(hi))}</span>`;
  $('#hist-q').innerHTML = [['P10', S.said.p10, 'one run in ten finishes by'], ['P50', S.said.p50, 'an even chance'], ['P80', S.said.p80, 'four in five'], ['P90', S.said.p90, 'nine in ten']].map(([k, d, w]) => `<div class="k-tile"><span class="k-label">${k}</span><b>${dmy(d)}</b><span class="context">${w}</span></div>`).join('');
  $('#runs').textContent = K(S.fs.length); $('#band').textContent = S.settled ? `P80 known to ±${S.said.band} working days` : `more coming; P80 ±${S.said.band} working days so far`;
  const by = S.fs.filter(x => x <= P.end).length / S.fs.length;
  $('#hist-h').textContent = `Four in five runs finish by ${dmy(S.said.p80)}. Only ${Math.round(by * 100)} in 100 make the plan's ${dmy(P.finish)}.`;
  document.body.dataset.bars = c.filter(x => x > 0).length;
}

// ---- why the plan's date falls short: the critical path's ranges, every path merged, then PATH's runs with risks and open items
function why() {
  if (!S.why || !S.said) return; const P = S.plan, w = S.why, p50 = quant(S.fs, 0.5), p80 = quant(S.fs, 0.8);
  const rows = [['alone', 'The critical path\'s ranges', w.alone.p50, w.alone.p80, w.alone['p50-date'], w.alone['p80-date']],
    ['merged', 'Every path merged', w.merged.p50, w.merged.p80, w.merged['p50-date'], w.merged['p80-date']],
    ['path', 'Add the risks and open items', p50, p80, S.said.p50, S.said.p80]];
  const lo = Math.min(P.end, ...rows.map(r => r[2])) - 20, hi = Math.max(...rows.map(r => r[3])) + 20;
  $('#why-bars').innerHTML = rows.map(([k, name, a, b, da, db]) => `<li class="${k}"><span class="name">${name}</span><div class="k-range" style="--p50:${at(a, lo, hi)};--p80:${at(b + 1, lo, hi)};--need:${at(P.end, lo, hi)}"><i class="band"></i><i class="need"></i></div><span class="dates">${dmy(da)} to ${dmy(db)}</span></li>`).join('');
  const near = (P.end - lo) / (hi - lo) < 0.3;   // the plan's label stands in for the first date when they'd meet
  $('#why-scale').innerHTML = `<span${near ? ' hidden' : ''}>${dmy(dateOf(lo))}</span><i class="plan-at" style="left:${at(P.end, lo, hi)}">Plan ${dmy(P.finish)}</i><span style="margin-left:auto">${dmy(dateOf(hi))}</span>`;
  const ranges = w.alone.p80 - P.end, merge = w.merged.p80 - w.alone.p80, rest = p80 - w.merged.p80;
  const big = [['ranges alone', ranges], ['paths merging', merge], ['risks and open items', rest]].sort((x, y) => y[1] - x[1])[0];
  $('#why-h').textContent = `The plan assumes every activity takes its likely days. The ${big[0]} add ${weeks(big[1])} to the P80${Math.abs(merge) < 3 ? '; one path sets the finish, so merging adds nothing' : ''}.`;
  document.body.dataset.why = rows.length;
}

// ---- what drives the P80, from the runs: for each activity with a range, the P80 of the runs where its draw came out in
// its slow half against its fast half; for each risk with days, the runs where it fired against not; the open items, the
// same runs with none holding work (PATH's own network without them). Within twice the P80's band: noise
function drivers() {
  const P = S.plan, n = P.ids.length, fs = S.fs, out = [], A = new Map(P.activities.map(a => [a.id, a]));
  P.acts.forEach((a, k) => { if (a.done || a.high <= a.low) return; const hi = [], lo = []; S.dice.forEach((d, r) => (d[k] >= 0.5 ? hi : lo).push(fs[r]));
    out.push({ name: A.get(P.ids[k])?.name ?? P.ids[k], kind: 'Activity', good: quant(lo, 0.8), bad: quant(hi, 0.8) }) });
  P.risks.forEach((r, j) => { if (!r.days) return; const hi = [], lo = []; S.dice.forEach((d, i) => (d[n + j] > 0 ? hi : lo).push(fs[i])); if (!hi.length || !lo.length) return;
    out.push({ name: P.riskTitles[r.id] ?? r.id, kind: `Risk, ${Math.round(r.chance * 100)}% chance`, good: quant(lo, 0.8), bad: quant(hi, 0.8) }) });
  if (P.items.length) out.push({ name: `The ${P.items.length} open items holding work`, kind: 'Open items', good: quant(S.free, 0.8), bad: quant(fs, 0.8) });
  return out.map(d => ({ ...d, swing: d.bad - d.good })).sort((x, y) => Math.abs(y.swing) - Math.abs(x.swing));
}
function tornado() {
  if (S.fs.length < 500) return; const base = quant(S.fs, 0.8), ds = drivers(), shown = ds.slice(0, 7), noise = 2 * S.said.band;
  const reach = Math.max(10, ...shown.flatMap(d => [Math.abs(d.bad - base), Math.abs(d.good - base)])) * 1.15, x = v => `${(50 + (v - base) / reach * 50).toFixed(2)}%`;
  $('#tornado').innerHTML = shown.map(d => { const faint = Math.abs(d.swing) <= noise, l = Math.min(d.good, d.bad, base), r = Math.max(d.good, d.bad, base);
    return `<li class="${faint ? 'faint' : ''}" data-days="${Math.round(d.swing)}" title="${esc(d.name)}: P80 ${dmy(dateOf(d.good))} when it goes well, ${dmy(dateOf(d.bad))} when it goes badly"><span class="who">${esc(d.name.replace(/:.*$/, ''))}<small>${esc(d.kind)} · <b>${K(d.swing)} days</b></small></span>
      <span class="track"><i class="noise" style="left:${x(base - noise)};width:calc(${x(base + noise)} - ${x(base - noise)})"></i><i class="bar good" style="left:${x(l)};width:calc(${x(base)} - ${x(l)})"></i><i class="bar bad" style="left:${x(base)};width:calc(${x(r)} - ${x(base)})"></i></span></li>` }).join('');
  const top = ds[0], next = ds.find(d => d !== top && Math.abs(d.swing) > noise), items = ds.find(d => d.kind === 'Open items');
  $('#drivers-h').textContent = `${top.name.replace(/:.*$/, '')} drives the P80: ${weeks(top.swing)} between a fast one and a slow one.${next ? ` Next, ${next.name.replace(/:.*$/, '').toLowerCase()}: ${weeks(next.swing)}.` : ''}${items && Math.abs(items.swing) <= noise ? ' The open items hold nothing that moves it.' : ''}`;
  $('#drivers-n').textContent = `Each bar: the P80 of the runs where it goes badly against the runs where it goes well, in working days, from ${K(S.fs.length)} runs. Grey: within the runs' noise (±${noise} working days).`;
  document.body.dataset.drivers = shown.length;
}

// ---- a what-if against the real schedule: the real runs above, the what-if's below, the same draws
function forkButtons() {
  $('#fork-pick').innerHTML = S.plan.forks.map((f, i) => `<button type="button" data-fork="${f.id}" aria-pressed="${i === 0}" title="${esc(f.title)}">${esc(f.short)}</button>`).join('');
  $('#fork-pick').onclick = e => { const b = e.target.closest('button'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
    $('#fork-pick').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    S.fork = { id: b.dataset.fork, finishes: [] }; $('#fork-h').textContent = 'Working out the what-if…'; fork();
    if (worker) worker.postMessage({ fork: b.dataset.fork }) };
}
function fork() {
  const F = S.fork, f = S.plan.forks.find(x => x.id === F.id); if (!f) return;
  const n = Math.min(S.fs.length, F.finishes.length); if (!n) { $('#fork-base').innerHTML = $('#fork-what').innerHTML = ''; return }
  const base = S.fs.slice(0, n), what = F.finishes.slice(0, n), [lo, hi] = span(), m = (hi - lo) / BIN, cb = bins(base, lo, m), cw = bins(what, lo, m), top = Math.max(...cb, ...cw);
  const draw = (el, c) => { if (el.children.length !== m) el.innerHTML = '<i></i>'.repeat(m); [...el.children].forEach((b, k) => { b.style.height = `${c[k] / top * 100}%`; b.title = `${dmy(dateOf(lo + k * BIN))}: ${K(c[k])} runs` }) };
  draw($('#fork-base'), cb); draw($('#fork-what'), cw);
  const pb = quant(base, 0.8), pw = quant(what, 0.8), moved = pw - pb, earlier = base.filter((x, i) => what[i] < x).length, later = base.filter((x, i) => what[i] > x).length;
  const box = $('#fork-chart'); box.querySelectorAll('.mark').forEach(x => x.remove());
  box.insertAdjacentHTML('beforeend', marks(lo, hi, [[pb, `P80 ${dmy(dateOf(pb))}`, 'base'], [pw, `P80 ${dmy(dateOf(pw))}`, 'p80']]));
  $('#fork-ends').innerHTML = `<span>${dmy(dateOf(lo))}</span><span>${dmy(dateOf(hi))}</span>`; $('#fork-n').textContent = `${K(n)} runs each, on the same draws`;
  $('#fork-h').textContent = Math.abs(moved) < 1 ? `${f.title}: the P80 stays at ${dmy(dateOf(pb))}.${earlier + later ? '' : ' Not one run moves.'}`
    : `${f.title}: the P80 moves ${weeks(moved)} ${moved < 0 ? 'earlier' : 'later'}, to ${dmy(dateOf(pw))}. ${moved < 0 ? `${Math.round(earlier / n * 100)} runs in 100 finish sooner.` : `${Math.round(later / n * 100)} runs in 100 finish later.`}`;
  document.body.dataset.forkMoved = Math.round(moved);
}

// ---- the weather years: how far each of the engine's thirty years pushes the P80 when PATH runs it (the same 500 runs)
function weather() {
  if (!S.wx || S.fs.length < 2 * S.plan.slice) return; const base = quant(S.fs.slice(0, 2 * S.plan.slice), 0.8), ys = S.years.map(y => ({ ...y, push: quant(y.finishes, 0.8) - base }));
  const top = Math.max(10, ...ys.map(y => y.push)), worst = ys.slice().sort((a, b) => b.push - a.push).slice(0, 3).map(y => y.year), el = $('#years');
  if (el.querySelectorAll('i').length !== 30) el.innerHTML = Array.from({ length: 30 }, (_, i) => `<i data-year="${i + 1}"></i>`).join('') + '<b class="typical" hidden></b>';
  el.querySelectorAll('i').forEach((b, i) => { const y = ys.find(x => x.year === i + 1); b.style.height = y ? `${Math.max(1, y.push) / top * 100}%` : '0';
    b.className = y && worst.includes(y.year) && ys.length === 30 ? (worst[0] === y.year ? 'worst first' : 'worst') : ''; b.innerHTML = y && worst.includes(y.year) && ys.length === 30 ? `<span>${weeks(y.push)}</span>` : '';
    b.title = y ? `Year ${y.year}: ${K(y.lost)} working days of weather on the outdoor work ahead; the P80 ${weeks(y.push)} later` : `Year ${i + 1}: still running`; });
  const W = S.wx, mid = quant(ys.map(y => y.push), 0.5), t = el.querySelector('.typical');
  if (ys.length === 30) { t.hidden = false; t.style.bottom = `${mid / top * 100}%`; $('#typical-n').textContent = `Dashed line: a typical year, ${weeks(mid)}` }
  const lo = Math.min(...ys.map(y => y.push)), hi = Math.max(...ys.map(y => y.push)), w0 = ys.find(y => y.push === hi);
  $('#weather-h').textContent = ys.length < 30 ? `Running the weather years: ${ys.length} of 30 so far. They push the P80 ${weeks(lo)} to ${weeks(hi)}.`
    : `Weather would push the P80 ${weeks(lo).replace(/ weeks?$/, '')} to ${weeks(hi)}. The worst of thirty years is year ${w0.year}.`;
  $('#weather-limit').textContent = `The engine's own runs check weather only from ${dmy(W.from)} to ${dmy(W.last)} (${K(W.span)} working days), so today they add ${W.engine.wet === W.engine.dry ? 'nothing' : weeks(W.engine.wet - W.engine.dry)} to the work ahead.`;
  $('#weather-n').textContent = `Each year is a what-if: each of the ${W.ahead.length} outdoor activities ahead takes a working day longer for each day its kind of weather (wind, rain, cold) stops work in its dates, and PATH runs the schedule again on the same draws. The thirty years are the engine's, made up for a southern Ontario site.`;
  document.body.dataset.years = ys.length;
}

// ---- the 3D: the island twice, critical runs painted on one, the plan against the P80 on the other
let crit = null, ghost = null, pieces = [];
function models() {
  const comps = new Map(S.model.components.map(c => [c.name, c])), acts = S.plan.activities;
  // a piece's work: its component's activity and the activities that start with it
  pieces = S.model.elements.filter(e => comps.has(e.element)).map(e => { const c = comps.get(e.element), own = c.activity;
    return { id: e.id, name: c.part ?? e.element.replace(/<\d+>$/, ''), element: e.element, shapes: e.shapes, colour: e.colour, act: own, work: [own, ...acts.filter(a => String(a.with).split(',').map(x => x.trim()).includes(own)).map(a => a.id)] } });
  const context = S.model.elements.filter(e => !comps.has(e.element));
  const make = (host, held, onPick) => { const v = scene(host, { sun: [234, 19], held, picked: css('--act'), onPick }); if (!v) { host.textContent = 'This browser can\'t draw 3D.'; return null }
    for (const c of context) if (/Shoreline/.test(c.element)) v.shore(c.box);
    for (const p of pieces) v.add(p.id, p.shapes, { kind: lookOf(p.element), colour: p.colour, axis: GROWS[p.element] ?? 'up' });
    v.fit(...VIEW); return v };
  crit = make($('#crit-gl'), css('--critical'), id => { const p = pieces.find(x => x.id === id), o = p && critOf(p); $('#crit-named').textContent = p ? `${p.name}: critical in ${Math.round((o ?? 0) * 100)} runs in 100` : '' });
  ghost = make($('#ghost-gl'), css('--risk'), id => { const p = pieces.find(x => x.id === id); $('#ghost-note').textContent = p ? p.name : '' });
  window.fmcScenes = { crit, ghost };
  const last = S.plan.end + 200, r = $('#ghost-date'); r.min = 0; r.max = Math.ceil((last - S.plan.at) / 5);
  r.oninput = () => { S.date = S.plan.at + r.value * 5; drawGhost() };
  paintCrit(); drawGhost();
}
const oddsOf = id => { const k = S.plan.ids.indexOf(id); return k < 0 || !S.odds ? null : S.odds[k] };
const critOf = p => S.odds ? Math.max(0, ...p.work.map(id => oddsOf(id)?.critical ?? 0)) : null;
// how often critical, in five steps of the critical colour from the slate of never
const STEPS = [[0, 'never'], [0.25, 'under 25%'], [0.5, '25 to 50%'], [0.75, '50 to 75%'], [1.01, '75% or more']];
const stepOf = c => c <= 0.005 ? 0 : STEPS.findIndex(([t], i) => i > 0 && c < t);
const shade = i => i === 0 ? css('--slate-2') : `color-mix(in srgb, ${css('--critical')} ${[0, 30, 55, 80, 100][i]}%, ${css('--slate-2')})`;
function paintCrit() {
  if (!crit || !S.odds) return; const probe = document.createElement('i'); document.body.append(probe);
  // three takes a plain colour: the mix worked out by the browser, read back as a number (its channels, 0 to 255 or 0 to 1)
  const rgb = i => { probe.style.color = shade(i); const c = getComputedStyle(probe).color, n = c.match(/[\d.]+/g).map(Number), v = c.startsWith('color(') ? n.map(x => Math.round(x * 255)) : n; return v[0] << 16 | v[1] << 8 | v[2] };
  const cols = STEPS.map((_, i) => rgb(i)); probe.remove(); let painted = 0;
  for (const p of pieces) { const c = critOf(p), i = stepOf(c); crit.set(p.id, { show: 'built', fraction: 1, paint: cols[i] }); if (i > 0) painted++ }
  $('#crit-legend').innerHTML = STEPS.map(([, w], i) => `<li><i class="sw" style="background:${shade(i)}"></i>${w}</li>`).join('');
  const A = new Map(S.plan.activities.map(a => [a.id, a])), notDone = id => (A.get(id)?.pct ?? 0) < 100;
  const floatOf = p => Math.min(...p.work.filter(notDone).map(id => S.plan.rows.find(r => r.id === id)?.float ?? Infinity));
  const ranked = pieces.filter(p => p.work.some(notDone)).map(p => ({ p, c: critOf(p), f: floatOf(p) })).sort((a, b) => b.c - a.c || a.f - b.f), first = ranked[0], second = ranked[1];
  $('#crit-list').innerHTML = ranked.slice(0, 4).map(({ p, c, f }) => `<li><span>${esc(p.name)}<span class="k-mut"> · ${esc((A.get(p.work.find(id => (oddsOf(id)?.critical ?? 0) === c && notDone(id)) ?? p.act)?.name ?? '').replace(/:.*$/, ''))}</span></span><b>${c > 0.005 ? `critical in ${Math.round(c * 100)}%` : `float ${weeks(f)}`}</b></li>`).join('');
  $('#crit-h').textContent = second && second.c < 0.05 ? `Only ${first.p.name} is ever critical: in ${Math.round(first.c * 100)} runs in 100. The next closest, ${second.p.name}, has ${weeks(second.f)} of float.`
    : `${first.p.name} is critical in ${Math.round(first.c * 100)} runs in 100, ${second.p.name} in ${Math.round(second.c * 100)}.`;
  document.body.dataset.painted = painted;
}
// the model at a date: built as four runs in five have it (each piece by the P80 finish of its work), the plan's pieces
// done by then but not at P80 outlined at risk; ahead of both, the plan's outline
function drawGhost() {
  if (!ghost || !S.odds) return; const P = S.plan, A = new Map(P.activities.map(a => [a.id, a])), rows = new Map(P.rows.map(r => [r.id, r]));
  if (S.date == null) { S.date = P.end; $('#ghost-date').value = Math.round((P.end - P.at) / 5) }
  const d = S.date, gaps = [];
  for (const p of pieces) { const a = A.get(p.act); if (!a) continue;
    const s = Math.min(...p.work.map(id => rows.get(id)?.at ?? Infinity)), plan = Math.max(...p.work.map(id => rows.get(id) ? rows.get(id).at + rows.get(id).days - 1 : -Infinity));
    const p80 = Math.max(...p.work.map(id => { const o = oddsOf(id); return o?.p80 ? wdOf(dayOf(o.p80)) : -Infinity }), plan);
    const done = a.pct >= 100 && p.work.every(id => (A.get(id)?.pct ?? 0) >= 100), f80 = done ? 1 : clamp((d - s + 1) / Math.max(1, p80 - s + 1)), fPlan = done ? 1 : clamp((d - s + 1) / Math.max(1, plan - s + 1));
    const gap = fPlan >= 1 && f80 < 1; if (gap) gaps.push(p.name);
    ghost.set(p.id, { show: f80 <= 0 ? 'ghost' : f80 >= 1 ? 'built' : 'rising', fraction: f80, held: gap, crane: !gap && f80 > 0 && f80 < 1 && /^Tower /.test(p.element) }) }
  $('#ghost-when').textContent = dmy(dateOf(d)); $('#ghost-note').textContent = d === P.end ? 'The plan\'s finish' : d < P.end ? 'Before the plan\'s finish' : 'After the plan\'s finish';
  $('#ghost-legend').innerHTML = `<li><i class="sw built"></i>Built in four runs of five</li><li><i class="sw gap"></i>The plan has it done; P80 doesn't</li><li><i class="sw ghost"></i>Not started</li>`;
  $('#ghost-ends').innerHTML = `<span>${dmy(P.today)}</span><span>${dmy(dateOf(P.at + $('#ghost-date').max * 5))}</span>`;
  $('#ghost-h').textContent = gaps.length ? `On ${dmy(dateOf(d))} the plan has ${gaps.length === 1 ? gaps[0] : gaps.length + ' pieces'} done. Four runs in five don't${gaps.length === 1 ? '' : ': ' + gaps.slice(0, 3).join(', ')}.`
    : `On ${dmy(dateOf(d))} the plan and four runs in five agree on what is built.`;
  document.body.dataset.gaps = gaps.length;
}
