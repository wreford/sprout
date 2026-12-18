// When Harbour Island finishes: PATH's runs of the island's schedule drawn as they come in. The numbers are worked out
// off the page (fmc-facts.js, a module worker: PATH's own words over the lab's copy of the store); this file draws them,
// and works out from the runs what PATH has no word for yet: the share of runs by a date, each driver's swing (the P80
// with it at its fastest against at its slowest), each model piece's P80 finish and the weather years mixed a year a
// run. The 3D is 2/host/scene.js's, used through its exports.
import { scene } from '../host/scene.js';
import { dayOfWd, isoOf, dayOf, wdOf, MON } from '../../engine/time.js';

const dmy = d => d ? d.slice(8) + MON[d.slice(5, 7) - 1] + d.slice(0, 4) : '';
const dateOf = n => isoOf(dayOfWd(Math.round(n)));   // a working-day number as a date (PATH's calendar here: weekdays)
const wdAt = iso => wdOf(dayOf(iso));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const K = n => Math.round(n).toLocaleString('en-CA');
const money = n => n >= 1e9 ? `$${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : `$${K(n)}`;
const clamp = x => Math.max(0, Math.min(1, x));
const quant = (xs, q) => { if (!xs.length) return NaN; const s = Float64Array.from(xs).sort(); return s[Math.min(s.length - 1, Math.floor(q * s.length))] };   // the library's quantile
const share = (xs, d) => { let n = 0; for (const x of xs) if (x <= d) n++; return xs.length ? n / xs.length : 0 };
const in100 = x => Math.round(x * 100);
// working days said plainly, in weeks when there are a week or more of them
const weeks = wd => { const n = Math.abs(Math.round(wd)); return n >= 5 ? `${Math.round(n / 5)} week${Math.round(n / 5) === 1 ? '' : 's'}` : `${n} working day${n === 1 ? '' : 's'}` };
const short = wd => { const n = Math.abs(Math.round(wd)); return n >= 5 ? `${Math.round(n / 5)} wk` : `${n} d` };
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const $ = s => document.querySelector(s);
const P80 = '<abbr title="four runs in five finish by then">P80</abbr>', P50 = '<abbr title="an even chance: half the runs finish by then">P50</abbr>';
const name = s => String(s ?? '').replace(/:.*$/, '');

// how each piece looks and grows, as the 4D page has them
const LOOK = { 'Reclaimed Island<1>': 'fill', 'Airfield Fill<1>': 'fill', 'Seawall<1>': 'stone', 'Breakwater<1>': 'stone', 'Runway<1>': 'runway', 'Helipad<1>': 'helipad',
  'Solar Field<1>': 'solar', 'Wind Turbines<1>': 'white', 'Outfall<1>': 'pipe', 'Gas Main<1>': 'pipe', 'Marine Terminal Building<1>': 'building', 'Air Terminal<1>': 'building' };
const GROWS = { 'Shore Tunnel<1>': '-y', 'Gas Main<1>': '-y', 'Outfall<1>': '-x', 'Runway<1>': '+x', 'Airfield Fill<1>': '+x', 'Solar Field<1>': '+y', 'Ferry Piers<1>': '+x', 'Breakwater<1>': '+y' };
const lookOf = name => LOOK[name] ?? (/^Tower /.test(name) ? 'glass' : 'concrete');
const VIEW = [[-460, 700, -440, 430, 0, 330], { bearing: 122, tilt: 16, closer: 0.62, lift: 40 }];

const S = { plan: null, model: null, fs: [], free: [], chain: [], merged: [], ends: {}, said: null, odds: null, settled: false, fork: { id: '', finishes: [] }, drivers: [], years: [], wx: null, date: null };
let worker = null;

export async function show() {
  const parts = on => { try { worker = new Worker(new URL('./fmc-facts.js', import.meta.url), { type: 'module' }); worker.onmessage = e => on(e.data); worker.onerror = e => { e.preventDefault(); worker.terminate(); worker = null; here(on) } }
    catch { here(on) } };
  const here = async on => { try { const { facts } = await import('./fmc-facts.js'); for await (const p of facts()) on(p) } catch (e) { on({ failed: e.message }) } };
  $('#hist-bars').innerHTML = [2, 5, 9, 14, 18, 20, 19, 16, 13, 10, 8, 6, 4, 3, 2, 1].map(h => `<i style="height:${h * 5}%"></i>`).join('');
  $('#years-chart').innerHTML = `<div class="bars skel-bars">${Array.from({ length: 30 }, (_, i) => `<i style="height:${40 + 30 * Math.abs(Math.sin(i * 2.1))}%"></i>`).join('')}</div>`;   // still, until the years come in
  parts(p => { try { take(p) } catch (e) { console.error(e); $('#hist-h').innerHTML = `<span class="fail">It stopped: ${esc(e.message)}</span>` } });
  let wide = innerWidth; addEventListener('resize', () => { if (S.plan && innerWidth !== wide) { wide = innerWidth; drawAll() } });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.plan) { paintCrit(); drawGhost() } });
}
window.fmc = S;

function take(p) {
  if (p.failed) { $('#hist-h').innerHTML = `<span class="fail">It stopped: ${esc(p.failed)}</span>`; document.body.dataset.done = '1'; return }
  if (p.plan) { S.plan = p.plan; S.wx = p.weather; S.fork.id = p.plan.forks[0].id; kpis(); forkButtons(); $('#hist-h').innerHTML = '<span class="wait">Running the schedule…</span>' }
  if (p.model) S.model = p.model;   // the 3D is made once the first runs are drawn (a scene takes a while to make where there's no GPU)
  if (p.runs) { const r = p.runs; S.fs.push(...r.finishes); S.free.push(...r.free); S.chain.push(...r.why.chain); S.merged.push(...r.why.merged);
    for (const [e, xs] of Object.entries(r.ends)) (S.ends[e] ??= []).push(...xs);
    S.said = r.said; S.odds = r.odds; S.settled = r.settled; document.body.dataset.runs = S.fs.length; document.body.dataset.firstRuns ??= S.fs.length;
    if (S.model && !made) { made = true; models() }
    hist(); kpis(); why(); paintCrit(); drawGhost(); fork(); tornado() }
  if (p.fork && p.fork.id === S.fork.id) { const f = p.fork; if (f.from === 1) S.fork.finishes = []; S.fork.finishes.push(...f.finishes); fork() }
  if (p.drivers) { S.drivers.push(...p.drivers); tornado() }
  if (p.weather?.years?.length) { S.years.push(...p.weather.years); weather() }
  if (S.fs.length && S.model && S.fork.finishes.length && S.drivers.length && S.years.length) document.body.dataset.done = '1';
}
const drawAll = () => { kpis(); hist(); why(); tornado(); fork(); weather() };

// ---- an SVG chart on the kit's chart classes, as wide as its box
const svg = (el, h, label, body) => { el.classList.remove('skel-why'); el.innerHTML = `<svg class="k-chart" width="${el.clientWidth}" height="${h}" viewBox="0 0 ${el.clientWidth} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>` };
// the first of each month between two working days, labelled by month (and year in January and at the start), thinned to fit
function months(lo, hi, px) {
  const out = []; let d = new Date(dayOfWd(lo) * 864e5); d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
  for (; ; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))) { const w = wdAt(d.toISOString().slice(0, 10)); if (w > hi) break; out.push({ w, m: d.getUTCMonth(), y: d.getUTCFullYear() }) }
  const every = [1, 2, 3, 6, 12].find(k => px / (out.length / k) >= 54) ?? 12;
  return out.filter(t => t.m % every === 0).map((t, i) => ({ ...t, label: MON[t.m] + (t.m === 0 || i === 0 ? ' ' + t.y : '') }));
}

// ---- the four numbers
function kpis() {
  const P = S.plan, f = S.said; $('#k-plan').textContent = dmy(P.finish);
  if (!f) return;
  const p80 = quant(S.fs, 0.8), by = share(S.fs, P.end);
  $('#k-p80').textContent = dmy(f.p80); $('#k-p80-c').innerHTML = `${P80}, ${weeks(p80 - P.end)} after the plan`;
  $('#k-odds').textContent = `${in100(by)} in 100`; $('#k-odds-c').textContent = `of ${K(S.fs.length)} runs finish by ${dmy(P.finish)}`;
  if (f.cost?.p80) { $('#k-cost').textContent = money(f.cost.p80); $('#k-cost-c').innerHTML = `${P50} ${money(f.cost.p50)}; the forecast, risks that fire and each working day late` }
}

// ---- the finish, run by run: a bar a fortnight (10 working days), from the earliest run to the latest
const BIN = 10;
function bins(xs, lo, n) { const c = new Array(n).fill(0); for (const x of xs) c[Math.max(0, Math.min(n - 1, Math.floor((x - lo) / BIN)))]++; return c }
function span(xs) { let lo = Infinity, hi = -Infinity; for (const x of [...xs, S.plan.end]) { if (x < lo) lo = x; if (x > hi) hi = x }
  lo = Math.floor((lo - BIN) / BIN) * BIN; return [lo, Math.max(lo + BIN * 8, Math.ceil((hi + BIN) / BIN) * BIN)] }
const at = (x, lo, hi) => `${(clamp((x - lo) / (hi - lo)) * 100).toFixed(2)}%`;
function marks(lo, hi, list) { return list.map(([x, label, cls = '']) => `<i class="hmark ${cls}${(x - lo) / (hi - lo) > 0.62 ? ' flip' : ''}" style="left:${at(x, lo, hi)}"><span>${label}</span></i>`).join('') }
function hist() {
  if (!S.fs.length) return; const P = S.plan, [lo, hi] = span(S.fs), n = (hi - lo) / BIN, c = bins(S.fs, lo, n), top = Math.max(...c), p50 = quant(S.fs, 0.5), p80 = quant(S.fs, 0.8);
  const box = $('#hist-bars'); box.classList.remove('skel-bars'); if (box.children.length !== n) box.innerHTML = '<i></i>'.repeat(n);
  [...box.children].forEach((b, k) => { const mid = lo + (k + 0.5) * BIN; b.style.height = `${c[k] / top * 100}%`; b.className = mid >= p50 - BIN / 2 && mid <= p80 + BIN / 2 ? 'lit' : '';
    b.title = `${dmy(dateOf(lo + k * BIN))} to ${dmy(dateOf(lo + (k + 1) * BIN - 1))}: ${K(c[k])} runs`; });
  box.parentElement.querySelectorAll('.hmark').forEach(m => m.remove());
  box.parentElement.insertAdjacentHTML('beforeend', marks(lo, hi, [[P.end, `Plan ${dmy(P.finish)}`, 'plan'], [p80, `P80 ${dmy(S.said.p80)}`, 'low']]));
  $('#hist-ends').innerHTML = `<span>${dmy(dateOf(lo))}</span><span>${dmy(dateOf(hi))}</span>`;
  $('#hist-q').innerHTML = [['P10', S.said.p10, 'one run in ten finishes by'], ['P50', S.said.p50, 'an even chance'], ['P80', S.said.p80, 'four in five'], ['P90', S.said.p90, 'nine in ten']].map(([k, d, w]) => `<div class="k-tile"><span class="k-label">${k}</span><b>${dmy(d)}</b><span class="context">${w}</span></div>`).join('');
  $('#runs').textContent = K(S.fs.length); $('#band').textContent = S.settled ? `P80 known to ±${S.said.band} working days` : `more coming; P80 ±${S.said.band} working days so far`;
  $('#hist-h').textContent = `Four in five runs finish by ${dmy(S.said.p80)}. Only ${in100(share(S.fs, P.end))} in 100 make the plan's ${dmy(P.finish)}.`;
  document.body.dataset.bars = c.filter(x => x > 0).length;
}

// ---- why the plan's date falls short: on the same runs, the plan's critical path alone, every path merged (no risks),
// then PATH's runs with the risks; P50 to P80 bars on one scale of dates, the plan's finish dashed through them all
function why() {
  if (!S.chain.length) return; const P = S.plan, el = $('#why-chart'), W = el.clientWidth;
  const rows = [['The critical path alone', S.chain], ['Every path merged', S.merged], ['Add the risks', S.fs, true]].map(([n, xs, act]) => ({ n, act, p50: quant(xs, 0.5), p80: quant(xs, 0.8) }));
  const lo0 = Math.min(P.end, ...rows.map(r => r.p50)), hi0 = Math.max(...rows.map(r => r.p80)), pad = Math.max(8, (hi0 - lo0) * 0.05), lo = lo0 - pad, hi = hi0 + pad;
  const L = 2, R = W - 2, x = v => L + (v - lo) / (hi - lo) * (R - L), narrow = W < 460, top = 22, row = narrow ? 64 : 54, bar = narrow ? 38 : 22, axis = top + rows.length * row + 4, H = axis + 22;
  const ticks = months(lo, hi, R - L);
  // lines through the bars only, broken where the rows' words are
  const segs = rows.map((_, i) => [top + i * row + bar - 6, i === rows.length - 1 ? axis : top + (i + 1) * row + 2]);
  let b = ticks.map(t => segs.map(([y1, y2]) => `<line class="grid" x1="${x(t.w)}" x2="${x(t.w)}" y1="${y1}" y2="${y2}"/>`).join('') + `<text class="axis" x="${x(t.w)}" y="${axis + 15}" text-anchor="middle">${t.label}</text>`).join('');
  const px = x(P.end), left = px < W * 0.6;   // the plan's finish through the bars, broken where the rows' words are
  b += [[top - 6, top + 2], ...segs].map(([y1, y2]) => `<line class="plan" x1="${px}" x2="${px}" y1="${y1}" y2="${y2}"/>`).join('') + `<text class="value halo" x="${px + (left ? 5 : -5)}" y="${top - 9}" text-anchor="${left ? 'start' : 'end'}">Plan ${dmy(P.finish)}</text>`;
  b += rows.map((r, i) => { const y = top + i * row, move = i ? r.p80 - rows[i - 1].p80 : r.p80 - P.end;
    const step = i === 0 ? `${short(move)} after the plan` : Math.abs(move) < 1 ? 'the same' : `${move > 0 ? '+' : '−'}${short(move)}`;
    return `<text class="name halo" x="${L}" y="${y + 14}">${r.n}</text><text class="axis halo" x="${narrow ? L : R}" y="${y + (narrow ? 31 : 14)}" text-anchor="${narrow ? 'start' : 'end'}">P80 ${dmy(dateOf(r.p80))} · ${step}</text>
      <rect class="mark${r.act ? ' act' : ''}" x="${x(r.p50)}" y="${y + bar}" width="${Math.max(3, x(r.p80 + 1) - x(r.p50))}" height="16" rx="4"><title>${r.n}: P50 ${dmy(dateOf(r.p50))}, P80 ${dmy(dateOf(r.p80))}</title></rect>
      <line class="tick" x1="${x(r.p50)}" x2="${x(r.p50)}" y1="${y + bar - 3}" y2="${y + bar + 19}"/>` }).join('');
  b += `<line class="grid" x1="${L}" x2="${R}" y1="${axis}" y2="${axis}"/>`;
  svg(el, H, 'P50 to P80 of the critical path alone, every path merged, and with the risks, against the plan\'s finish', b);
  const ranges = rows[0].p80 - P.end, merge = rows[1].p80 - rows[0].p80, risks = rows[2].p80 - rows[1].p80, items = quant(S.fs, 0.8) - quant(S.free, 0.8);
  $('#why-h').textContent = `The plan's date takes every activity at its likely days. The critical path's ranges alone put the P80 ${weeks(ranges)} later${Math.abs(merge) < 1 ? '' : `, merging paths ${weeks(merge)} more`}; the risks add ${weeks(risks)}.`;
  $('#why-n').innerHTML = `Each bar runs from ${P50} (an even chance) to ${P80} (four in five), on the same runs. The dashed line is the plan's finish.${Math.abs(merge) < 1 ? ' One path sets the finish, so merging the others adds nothing.' : ''} ${Math.abs(items) < 1 ? 'The open items add nothing: none holds work that sets the finish.' : `The open items add ${weeks(items)}.`}`;
  document.body.dataset.why = rows.length;
}

// ---- what drives the P80: each one at a time on the first 1,000 runs (the worker's), against those runs' own P80
function tornado() {
  const P = S.plan, n = P.same; if (!S.drivers.length || S.fs.length < n) return;
  const base = quant(S.fs.slice(0, n), 0.8), A = new Map(P.activities.map(a => [a.id, a])), rows = new Map(P.rows.map(r => [r.id, r]));
  const all = S.drivers.map(d => { const fast = quant(d.fast, 0.8) - base, slow = quant(d.slow, 0.8) - base, a = A.get(d.id), r = rows.get(d.id), risk = P.risks.find(x => x.id === d.id);
    return { ...d, fast, slow, swing: slow - fast, name: d.kind === 'risk' ? P.riskTitles[d.id] ?? d.id : name(a?.name ?? d.id),
      what: d.kind === 'risk' ? `risk, ${in100(d.chance)}% chance of ${risk?.days} days` : `critical in ${in100(oddsOf(d.id)?.critical ?? d.critical)} runs in 100`,
      size: d.kind === 'risk' ? risk?.days ?? 0 : (P.acts[P.ids.indexOf(d.id)]?.high ?? 0) - (P.acts[P.ids.indexOf(d.id)]?.likely ?? 0),
      float: d.kind === 'risk' ? rows.get(risk?.on)?.float : r?.float, on: risk?.on } });
  const items = quant(S.free.slice(0, n), 0.8) - base;   // the open items: none holding work against as they are
  if (P.items.length) all.push({ id: 'items', kind: 'items', fast: items, slow: 0, swing: -items, name: `The ${P.items.length} open items holding work`, what: 'cleared today against as they are', size: 0 });
  const movers = all.filter(d => d.swing >= 1).sort((a, b) => b.swing - a.swing), still = all.filter(d => d.swing < 1), shown = movers.slice(0, 6);
  const reach = Math.max(10, ...shown.flatMap(d => [-d.fast, d.slow])) * 1.04, pos = v => 50 + v / reach * 50;
  const label = (v, side, w) => { const inside = w > 16, txt = `${v < 0 ? '−' : '+'}${short(v)}`;
    return side === 'fast' ? `<span class="v fast${inside ? ' in' : ''}" style="${inside ? `left:${pos(v).toFixed(2)}%` : `right:${(100 - pos(v)).toFixed(2)}%`}">${txt}</span>`
      : `<span class="v slow${inside ? ' in' : ''}" style="${inside ? `right:${(100 - pos(v)).toFixed(2)}%` : `left:${pos(v).toFixed(2)}%`}">${txt}</span>` };
  const el = $('#tornado'); el.classList.remove('skel-rows');
  el.innerHTML = shown.map(d => { const wf = 50 - pos(d.fast), ws = pos(d.slow) - 50;
    return `<li data-days="${Math.round(d.swing)}" title="${esc(d.name)}: P80 ${dmy(dateOf(base + d.fast))} at its fastest, ${dmy(dateOf(base + d.slow))} at its slowest"><div class="who"><b>${esc(d.name)}</b><span>${esc(d.what)}</span></div>
      <div class="track">${d.fast < 0 ? `<i class="bar fast" style="left:${pos(d.fast).toFixed(2)}%;width:${wf.toFixed(2)}%"></i>${label(d.fast, 'fast', wf)}` : ''}${d.slow > 0 ? `<i class="bar slow" style="left:50%;width:${ws.toFixed(2)}%"></i>${label(d.slow, 'slow', ws)}` : ''}</div></li>` }).join('');
  $('#drivers-axis').innerHTML = `<span>At its fastest</span><b title="The P80 of these ${K(n)} runs: ${dmy(dateOf(base))}">P80</b><span>At its slowest</span>`;
  // what doesn't move it: the biggest ranges and risks the float absorbs
  const big = still.filter(d => d.kind !== 'items' && d.size > 0 && d.float != null).sort((a, b) => b.size - a.size).slice(0, innerWidth < 600 ? 3 : 5);
  $('#still-h').hidden = !big.length;
  const critical = id => { const c = oddsOf(id)?.critical ?? 0; return c < 0.005 ? 'never critical' : `critical in ${in100(c)} runs in 100` };
  $('#still').innerHTML = big.map(d => `<li><span>${esc(d.name)}<span class="k-mut"> · ${d.kind === 'risk' ? `${in100(d.chance)}% chance of ${d.size} days` : `up to ${weeks(d.size)} slower`}</span></span><span>${d.kind === 'risk' ? 'on work ' + critical(d.on) : critical(d.id)}</span></li>`).join('');
  const total = all.length, top = movers[0], next = movers[1], done = S.drivers.length >= candidates();
  $('#drivers-h').textContent = !top ? 'Nothing moves the P80 by a working day.' : `${top.name} drives the P80: ${weeks(top.swing)} between its fastest and its slowest.${next ? ` Next, ${next.name.charAt(0).toLowerCase() + next.name.slice(1)}: ${weeks(next.swing)}.` : ''}${done ? ` ${K(still.length)} of the ${K(total)} activities, risks and open items don't move it at all.` : ''}`;
  $('#drivers-n').textContent = `One at a time, on the same ${K(n)} runs: each activity at its fastest (left) and its slowest (right), each risk never and always firing, the open items cleared, the rest as drawn.${done ? '' : ` ${K(S.drivers.length)} of ${K(candidates())} so far.`}`;
  Object.assign(document.body.dataset, { drivers: movers.length, still: still.length, checked: total, complete: done ? '1' : '' });
}
// what the worker tries one at a time: each activity not done with a range, each risk with days
const candidates = () => S.plan.acts.filter(a => a.done < 1 && a.high > a.low).length + S.plan.risks.filter(r => r.days).length;

// ---- a what-if against the real schedule: the share of runs finished by each date, the real one and the what-if's, on the same draws
function forkButtons() {
  $('#fork-pick').innerHTML = S.plan.forks.map((f, i) => `<button type="button" data-fork="${f.id}" aria-pressed="${i === 0}" title="${esc(f.title)}">${esc(f.short)}</button>`).join('');
  $('#fork-pick').onclick = e => { const b = e.target.closest('button'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
    $('#fork-pick').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    S.fork = { id: b.dataset.fork, finishes: [] }; $('#fork-h').innerHTML = '<span class="wait">Working out the what-if…</span>'; fork();
    if (worker) worker.postMessage({ fork: b.dataset.fork }) };
}
function fork() {
  const F = S.fork, f = S.plan.forks.find(x => x.id === F.id), el = $('#fork-chart'); if (!f) return;
  const n = Math.min(S.fs.length, F.finishes.length); if (!n) { el.innerHTML = ''; return }
  const P = S.plan, base = S.fs.slice(0, n), what = F.finishes.slice(0, n), sb = Float64Array.from(base).sort(), sw = Float64Array.from(what).sort();
  const lo0 = Math.min(sb[Math.floor(n * 0.002)], sw[Math.floor(n * 0.002)], P.end), hi0 = Math.max(sb[Math.floor(n * 0.995)], sw[Math.floor(n * 0.995)]), pad = (hi0 - lo0) * 0.04, lo = lo0 - pad, hi = hi0 + pad;
  const W = el.clientWidth, H = Math.max(210, Math.min(520, el.clientHeight || 230)), L = 34, R = W - 6, T = 10, B = H - 24, x = v => L + (clamp((v - lo) / (hi - lo))) * (R - L), y = q => B - q * (B - T);
  const line = s => { const step = Math.max(1, Math.floor(s.length / 300)); let d = `M${x(lo).toFixed(1)},${y(0).toFixed(1)}`;
    for (let i = 0; i < s.length; i += step) d += `L${x(s[i]).toFixed(1)},${y(i / s.length).toFixed(1)}`; return d + `L${x(s[s.length - 1]).toFixed(1)},${y(1).toFixed(1)}L${x(hi).toFixed(1)},${y(1).toFixed(1)}` };
  const pb = quant(base, 0.8), pw = quant(what, 0.8), moved = pw - pb, earlier = base.filter((v, i) => what[i] < v).length, later = base.filter((v, i) => what[i] > v).length;
  let b = months(lo, hi, R - L).map(t => `<line class="grid" x1="${x(t.w)}" x2="${x(t.w)}" y1="${T}" y2="${B}"/><text class="axis" x="${x(t.w)}" y="${B + 16}" text-anchor="middle">${t.label}</text>`).join('');
  b += [[0, '0'], [0.5, '50%'], [1, '100%']].map(([q, t]) => `<line class="grid" x1="${L}" x2="${R}" y1="${y(q)}" y2="${y(q)}"/><text class="axis" x="${L - 4}" y="${y(q) + 4}" text-anchor="end">${t}</text>`).join('');
  b += `<line class="guide" x1="${L}" x2="${R}" y1="${y(0.8)}" y2="${y(0.8)}"/><text class="axis" x="${L - 4}" y="${y(0.8) + 4}" text-anchor="end">80%</text>`;
  const px = x(P.end); b += `<line class="plan" x1="${px}" x2="${px}" y1="${T}" y2="${B}"/><text class="value halo" x="${px + 5}" y="${T + 12}">Plan</text>`;
  b += `<path class="curve" d="${line(sb)}"/><path class="curve act" d="${line(sw)}"/>`;
  const xb = x(pb), xw = x(pw), yy = y(0.8);
  if (Math.abs(xb - xw) > 14) { const dir = xw < xb ? 1 : -1; b += `<path class="arrow" d="M${xb - 6 * dir},${yy - 12}H${xw + 8 * dir}"/><path class="head" d="M${xw + 2 * dir},${yy - 12}l${7 * dir},-4v8z"/>
    <text class="value halo" x="${(xb + xw) / 2}" y="${yy - 18}" text-anchor="middle">${weeks(moved)} ${moved < 0 ? 'sooner' : 'later'}</text>` }
  // each P80 named beside its dot, on the side away from the other; moved inside the chart if it would leave it, and a line lower if they'd meet
  const tw = t => t.length * 7, place = (xx, out, t) => { let a = out ? 'start' : 'end', x0 = out ? xx + 8 : xx - 8;
    if (a === 'end' && x0 - tw(t) < L) { a = 'start'; x0 = Math.max(L + 2, xx - 8) } if (a === 'start' && x0 + tw(t) > R) { a = 'end'; x0 = Math.min(R, xx + 8) }
    return { a, x0, l: a === 'start' ? x0 : x0 - tw(t), r: a === 'start' ? x0 + tw(t) : x0, t } };
  const same1 = Math.abs(xb - xw) < 2, lb = place(xb, xw < xb || same1, `Now ${dmy(dateOf(pb))}`), lw = same1 ? null : place(xw, xw > xb, `What-if ${dmy(dateOf(pw))}`);
  const clash = lw && lb.l < lw.r + 6 && lw.l < lb.r + 6;
  b += `<circle class="dot" cx="${xb}" cy="${yy}" r="5"/><circle class="dot act" cx="${xw}" cy="${yy}" r="5"/>`;
  b += [lb, lw].filter(Boolean).map((l, i) => `<text class="value halo" x="${l.x0}" y="${yy + 18 + (clash && i ? 16 : 0)}" text-anchor="${l.a}">${l.t}</text>`).join('');
  svg(el, H, `The share of runs finished by each date: the real schedule and the what-if (${f.short})`, b);
  $('#fork-n').innerHTML = `Each line: the share of runs finished by each date. Grey: the real schedule. Teal: the what-if. ${K(n)} runs each, on the same draws.`;
  $('#fork-h').textContent = Math.abs(moved) < 1 ? `${f.title}: the P80 stays at ${dmy(dateOf(pb))}.${earlier + later ? '' : ' Not one run moves.'}`
    : `${f.title}: the P80 moves ${weeks(moved)} ${moved < 0 ? 'earlier' : 'later'}, to ${dmy(dateOf(pw))}. ${moved < 0 ? `${in100(earlier / n)} runs in 100 finish sooner.` : `${in100(later / n)} runs in 100 finish later.`}`;
  document.body.dataset.forkMoved = Math.round(moved);
}

// ---- the weather years: how far each of the engine's thirty years pushes the P80, on the same 1,000 runs
function weather() {
  const P = S.plan, W0 = S.wx, n = P.same; if (!W0 || !S.years.length || S.fs.length < n) return;
  const base = quant(S.fs.slice(0, n), 0.8), ys = S.years.map(y => ({ ...y, push: quant(y.finishes, 0.8) - base })).sort((a, b) => a.year - b.year);
  const el = $('#years-chart'), Wd = el.clientWidth, H = Wd < 600 ? 196 : 226, L = 40, R = Wd - 4, T = 24, B = H - 22, top = Math.max(25, ...ys.map(y => y.push)) * 1.08;
  const gap = Wd < 600 ? 2 : 4, bw = (R - L) / 30, y = v => B - v / top * (B - T);
  const worst = ys.length === 30 ? ys.slice().sort((a, b) => b.push - a.push).slice(0, 3).map(y => y.year) : [], mid = quant(ys.map(y => y.push), 0.5);
  let b = ''; for (let w = 25; w <= top; w += top > 120 ? 50 : 25) b += `<line class="grid" x1="${L}" x2="${R}" y1="${y(w)}" y2="${y(w)}"/><text class="axis" x="${L - 5}" y="${y(w) + 4}" text-anchor="end">${w / 5} wk</text>`;
  b += Array.from({ length: 30 }, (_, i) => { const yr = ys.find(v => v.year === i + 1), x0 = L + i * bw + gap / 2;
    if (!yr) return `<rect class="mark faint" x="${x0}" y="${B - 2}" width="${bw - gap}" height="2"/>`;
    const h = Math.max(1, B - y(Math.max(0, yr.push))), w = worst.indexOf(yr.year);
    return `<rect class="mark${w >= 0 ? ' act' : ''}" x="${x0}" y="${B - h}" width="${bw - gap}" height="${h}" rx="3"><title>Year ${yr.year}: the outdoor work ahead loses ${K(yr.lost)} working days to weather (T4's fit-out ${K(yr.t4)}); the P80 ${weeks(yr.push)} later</title></rect>`
      + (w >= 0 && (w === 0 || Wd >= 600) ? `<text class="value" x="${x0 + (bw - gap) / 2}" y="${B - h - 5}" text-anchor="middle">${short(yr.push)}</text>` : '') }).join('');
  b += `<line class="grid" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/><text class="axis" x="${L}" y="${B + 16}">${Wd < 600 ? 1 : 'Year 1'}</text><text class="axis" x="${R}" y="${B + 16}" text-anchor="end">${Wd < 600 ? 30 : 'Year 30'}</text>`;
  if (ys.length === 30) b += `<line class="guide" x1="${L}" x2="${R}" y1="${y(mid)}" y2="${y(mid)}"/><text class="axis" x="${(L + R) / 2}" y="${B + 16}" text-anchor="middle">Dotted line: a typical year, ${weeks(mid)}</text>`;
  svg(el, H, 'How far each of thirty weather years pushes the P80, in weeks', b);
  const lo = Math.min(...ys.map(y => y.push)), hi = Math.max(...ys.map(y => y.push)), w0 = ys.find(y => y.push === hi);
  // all thirty mixed, a year a run (run r has year r mod 30, as the engine gives each run one whole year)
  const mixed = ys.length === 30 ? S.fs.slice(0, n).map((_, r) => ys[r % 30].finishes[r]) : null, pm = mixed && quant(mixed, 0.8);
  $('#weather-h').textContent = ys.length < 30 ? `Running the weather years: ${ys.length} of 30 so far. They push the P80 ${weeks(lo)} to ${weeks(hi)}.`
    : `Weather would push the P80 ${weeks(lo).replace(/ weeks?$/, '')} to ${weeks(hi)}: ${weeks(mid)} in a typical year, ${weeks(hi)} in the worst (year ${w0.year}). With a year in each run, four in five finish by ${dmy(dateOf(pm))}.`;
  $('#weather-limit').textContent = W0.reaches ? `The engine's own runs check weather only from ${dmy(W0.from)} to ${dmy(W0.last)} (${K(W0.span)} working days).`
    : `The engine's own runs check weather only from ${dmy(W0.from)} to ${dmy(W0.last)} (${K(W0.span)} working days). The work ahead starts after that, so today they add none.`;
  $('#weather-n').textContent = `Each year is a what-if: each of the ${W0.ahead.length} outdoor activities ahead takes a working day longer for each day its kind of weather (wind, rain, cold) stops work in its planned dates, its fastest, likely and slowest days all moved. PATH runs the schedule again on the same ${K(n)} runs. The thirty years are the engine's, made up for a southern Ontario site. T4's curtain wall, stopped by wind, loses ${K(Math.min(...ys.map(y => y.t4)))} to ${K(Math.max(...ys.map(y => y.t4)))} working days a year.`;
  document.body.dataset.years = ys.length;
}

// ---- the 3D: the island twice, critical runs painted on one, the plan against the P80 on the other
let crit = null, ghost = null, pieces = [], made = false;
function models() {
  const comps = new Map(S.model.components.map(c => [c.name, c])), A = new Map(S.plan.activities.map(a => [a.id, a]));
  pieces = S.model.elements.filter(e => S.model.work[e.id]).map(e => { const c = comps.get(e.element);
    return { id: e.id, name: c.part ?? e.element.replace(/<\d+>$/, ''), element: e.element, shapes: e.shapes, colour: e.colour, act: c.activity, work: S.model.work[e.id], done: S.model.work[e.id].every(id => (A.get(id)?.pct ?? 0) >= 100) } });
  const context = S.model.elements.filter(e => !comps.has(e.element));
  const make = (host, held, onPick) => { const v = scene(host, { sun: [234, 19], held, picked: css('--act'), onPick }); host.parentElement.querySelector('.wait3d')?.remove(); if (!v) return null;
    for (const c of context) if (/Shoreline/.test(c.element)) v.shore(c.box);
    for (const p of pieces) v.add(p.id, p.shapes, { kind: lookOf(p.element), colour: p.colour, axis: GROWS[p.element] ?? 'up' });
    v.fit(...VIEW); return v };
  // each view made when it comes near the screen, in a task of its own, so the runs keep drawing above it
  const near = (sel, f) => { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); setTimeout(f, 30) } }, { rootMargin: '200px' }); io.observe($(sel)) };
  window.fmcScenes = { crit, ghost };
  near('#crit .stage', () => { crit = window.fmcScenes.crit = make($('#crit-gl'), css('--critical'), id => { const p = pieces.find(x => x.id === id), o = p && critOf(p); $('#crit-named').textContent = p ? `${p.name}: critical in ${in100(o ?? 0)} runs in 100` : '' }); paintCrit() });
  near('#ghost .stage', () => { ghost = window.fmcScenes.ghost = make($('#ghost-gl'), css('--risk'), id => { const p = pieces.find(x => x.id === id); $('#ghost-note').textContent = p ? pieceSaid(p) : '' }); drawGhost() });
  ghostControls();
}
function ghostControls() {
  const last = S.plan.end + 200, r = $('#ghost-date'); r.min = 0; r.max = Math.ceil((last - S.plan.at) / 5);
  r.oninput = () => { S.date = S.plan.at + r.value * 5; jumpPressed(); drawGhost() };
  $('#ghost-jump').onclick = e => { const b = e.target.closest('button'); if (!b || !S.fs.length) return; const to = b.dataset.at === 'plan' ? S.plan.end : quant(S.fs, 0.8);
    r.value = Math.round((to - S.plan.at) / 5); S.date = to; jumpPressed(); drawGhost() };
  paintCrit(); drawGhost();
}
const jumpPressed = () => { const p80 = S.fs.length ? quant(S.fs, 0.8) : NaN; $('#ghost-jump').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(S.date === (b.dataset.at === 'plan' ? S.plan.end : p80)))) };
const oddsOf = id => { const k = S.plan.ids.indexOf(id); return k < 0 || !S.odds ? null : S.odds[k] };
const critOf = p => S.odds ? Math.max(0, ...p.work.map(id => oddsOf(id)?.critical ?? 0)) : null;
// how often critical, in five steps of the critical colour from a plain light model for never
const STEPS = [[0, 'never'], [0.25, 'under 25%'], [0.5, '25 to 50%'], [0.75, '50 to 75%'], [1.01, '75% or more']];
const stepOf = c => c <= 0.005 ? 0 : STEPS.findIndex(([t], i) => i > 0 && c < t);
// the model is in daylight in light and dark alike: never is the lightest slate, the most often critical a deep critical
// colour (dark mode's critical is light, for a dark page, so it's taken halfway to its tint there)
const lum = c => { const n = rgbOf(c); return (n >> 16) + (n >> 8 & 255) + (n & 255) };
const clay = () => { const a = css('--slate-1'), b = css('--slate-5'); return lum(b) > lum(a) ? b : a };
const deep = () => { const c = css('--critical'), t = css('--critical-tint'); return lum(c) < lum(t) ? c : `color-mix(in srgb, ${c} 55%, ${t})` };
const shade = i => i === 0 ? clay() : `color-mix(in srgb, ${deep()} ${[0, 30, 55, 80, 100][i]}%, ${clay()})`;
// three takes a plain colour: the mix worked out by the browser, read back as a number (its channels, 0 to 255 or 0 to 1)
function rgbOf(colour) { const probe = document.createElement('i'); document.body.append(probe); probe.style.color = colour; const c = getComputedStyle(probe).color; probe.remove();
  const n = c.match(/[\d.]+/g).map(Number), v = c.startsWith('color(') ? n.map(x => Math.round(x * 255)) : n; return v[0] << 16 | v[1] << 8 | v[2] }
function paintCrit() {
  if (!pieces.length || !S.odds) return; const cols = STEPS.map((_, i) => rgbOf(shade(i))); let painted = 0;
  for (const p of pieces) { const i = stepOf(critOf(p)); if (i > 0) painted++; crit?.set(p.id, { show: 'built', fraction: 1, paint: cols[i], held: false, picked: false }) }
  $('#crit-legend').innerHTML = STEPS.map(([, w], i) => `<li><i class="sw" style="background:${shade(i)};${i ? '' : 'border:1px solid var(--line)'}"></i>${i ? 'critical ' + w : 'never critical'}</li>`).join('');
  const A = new Map(S.plan.activities.map(a => [a.id, a])), R = new Map(S.plan.rows.map(r => [r.id, r])), notDone = id => (A.get(id)?.pct ?? 0) < 100;
  // each piece's work ahead: the activity most often critical, or with the least float, and what it is
  const ranked = pieces.filter(p => p.work.some(notDone)).map(p => { const ahead = p.work.filter(notDone).map(id => ({ id, c: oddsOf(id)?.critical ?? 0, f: R.get(id)?.float ?? Infinity })).sort((a, b) => b.c - a.c || a.f - b.f)[0];
    return { p, c: ahead.c, f: ahead.f, act: A.get(ahead.id) } }).sort((a, b) => b.c - a.c || a.f - b.f), first = ranked[0], second = ranked[1];
  $('#crit-list').innerHTML = ranked.slice(0, 4).map(({ p, c, f, act }) => `<li><span>${esc(p.name)}<span class="k-mut"> · ${esc(name(act?.name))}</span></span><b>${c > 0.005 ? `critical in ${in100(c)}%` : `float ${weeks(f)}`}</b></li>`).join('');
  $('#crit-h').textContent = second && second.c < 0.005 ? `Only ${first.p.name} is ever critical: in ${in100(first.c)} runs in 100. The next closest, ${second.p.name}, has ${weeks(second.f)} of float.`
    : `${first.p.name} is critical in ${in100(first.c)} runs in 100, ${second.p.name} in ${in100(second.c)}.`;
  document.body.dataset.painted = crit ? painted : 0;
}
// a piece at a date: its plan's start and finish, and the share of runs with its work done by then (its finish in each run)
function pieceAt(p, d) {
  const R = new Map(S.plan.rows.map(r => [r.id, r])), s = Math.min(...p.work.map(id => R.get(id)?.at ?? Infinity)), plan = Math.max(...p.work.map(id => R.get(id) ? R.get(id).at + R.get(id).days - 1 : -Infinity));
  const ends = S.ends[p.id] ?? [], p80 = p.done || !ends.length ? plan : quant(ends, 0.8), by = p.done ? 1 : share(ends, d);
  return { s, plan, p80, by, planDone: p.done || d >= plan, f80: p.done ? 1 : clamp((d - s + 1) / Math.max(1, p80 - s + 1)) };
}
const pieceSaid = p => { const x = pieceAt(p, S.date); return `${p.name}: the plan has it done ${dmy(dateOf(x.plan))}; four runs in five by ${dmy(dateOf(x.p80))}` };
// the model at a date: built as four runs in five have it (each piece by its P80 finish), rising until then; the pieces
// the plan has done by then but four runs in five don't, in amber; ahead of both, the plan's outline
function drawGhost() {
  if (!pieces.length || !S.fs.length) return; const P = S.plan;
  if (S.date == null) { S.date = P.end; $('#ghost-date').value = Math.round((P.end - P.at) / 5); jumpPressed() }
  const d = S.date, gaps = [], ahead = [], risk = rgbOf(css('--risk'));
  for (const p of pieces) { const x = pieceAt(p, d), gap = x.planDone && x.by < 0.8; if (gap) gaps.push({ p, by: x.by }); if (!x.planDone && x.by >= 0.8) ahead.push(p);
    ghost?.set(p.id, { show: x.f80 <= 0 ? 'ghost' : x.f80 >= 1 ? 'built' : 'rising', fraction: x.f80, held: gap, picked: false, paint: gap ? risk : null, crane: !gap && x.f80 > 0 && x.f80 < 1 && /^Tower /.test(p.element) }) }
  $('#ghost-when').textContent = dmy(dateOf(d)); $('#ghost-note').textContent = d === P.end ? 'The plan\'s finish' : d === quant(S.fs, 0.8) ? 'The P80' : d < P.end ? 'Before the plan\'s finish' : 'After the plan\'s finish';
  $('#ghost-legend').innerHTML = `<li><i class="sw built"></i>Built in four runs of five</li><li><i class="sw gap"></i>The plan has it done; four runs in five don't</li><li><i class="sw ghost"></i>Not started</li>`;
  $('#ghost-ends').innerHTML = `<span>${dmy(P.today)}</span><span>${dmy(dateOf(P.at + $('#ghost-date').max * 5))}</span>`;
  gaps.sort((a, b) => a.by - b.by);
  $('#ghost-h').textContent = gaps.length === 1 ? `On ${dmy(dateOf(d))} the plan has ${gaps[0].p.name} done. Only ${in100(gaps[0].by)} in 100 runs do.`
    : gaps.length ? `On ${dmy(dateOf(d))} the plan has ${gaps.length} pieces done that four runs in five don't: ${gaps.slice(0, 3).map(g => `${g.p.name} (${in100(g.by)} in 100)`).join(', ')}.`
    : ahead.length ? `On ${dmy(dateOf(d))} four runs in five have ${ahead.length === 1 ? ahead[0].name : ahead.length + ' pieces'} done ahead of the plan.`
    : `On ${dmy(dateOf(d))} the plan and four runs in five agree on what is built.`;
  Object.assign(document.body.dataset, { gaps: gaps.length, share: gaps.length ? in100(gaps[0].by) : '' });
}
