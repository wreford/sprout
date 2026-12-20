// The gate: a working day on Harbour Island played on a plan from above. The road on will be the shore tunnel, open
// 30NOV2027; TC-4 moves to T4 from JAN2028, so the day is a T4 floor pour in 2028. No record holds a gate, so it sits
// where the portal's ramp meets the island. Trucks queue on the ramp, one lane, first come first served; the gate holds a
// truck until its spot is free (the pump at T4, TC-4's pick, a laydown bay), so a truck waiting for a bay holds every
// truck behind it. The pour, the crane and the laydown are the demonstration's own records (demo.js's seed); the day's
// other loads, their times and the minutes are assumed, and said so.
import { seedRows, PROJECT } from '../demo/demo.js';
import { APPS } from '../demo/apps.js';
import { seeded } from './lab.js';
import { TODAY } from '../demo/data.js';

const SLAB = 0.2, TRUCK = 8, PUMP = 8, SET = 90, CHECK = 2, GAP = 15, PACE = 10, FORK = 30, PICK = 32, SEED = 419;   // m, m³, min a load, min to set, min a truck at the gate, m of ramp a truck, km/h, min a load
const START = 300, END = 1440, LATE = 25, DAY = '2028-04-19';   // the day from 05:00; one concrete load in twelve comes this late; the day assumed
const BOOKED = [['rebar', 435], ['rebar', 465], ['rebar', 600], ['rebar', 780], ['formwork', 450], ['formwork', 540], ['formwork', 870],
  ['curtain wall', 480], ['curtain wall', 570], ['curtain wall', 690], ['curtain wall', 900]];
const TO = { concrete: 'pump', rebar: 'bay', formwork: 'crane', 'curtain wall': 'bay' };
const X0 = -135, X1 = 275, Y0 = -150, Y1 = 335;   // the plan's frame, metres east and north of the model's origin
const hm = m => { m = Math.round(m); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0') };
const mins = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
const dmy = d => d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const len = p => p.slice(1).reduce((t, q, i) => t + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const along = (p, f) => { let d = Math.max(0, Math.min(1, f)) * len(p); for (let i = 1; i < p.length; i++) { const s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  if (d <= s || i === p.length - 1) { const k = s ? Math.min(1, d / s) : 0; return [p[i - 1][0] + k * (p[i][0] - p[i - 1][0]), p[i - 1][1] + k * (p[i][1] - p[i - 1][1])] } d -= s } return p[0] };
const nth = k => BOOKED.slice(0, k + 1).filter(b => b[0] === BOOKED[k][0]).length;   // rebar 2, curtain wall 3

// the records the day rests on, and the places worked out from the model's boxes
export function facts() {
  const R = {}; for (const [kind, id, r] of seedRows(null,{detail:false})) if (r.project === PROJECT || id === 'factor-location-island') (R[kind] ??= {})[id] = r;
  const el = R['model-elements'], box = id => el[id].box, t2 = box('hi-tower-t2'), t3 = box('hi-tower-t3'), t4 = box('hi-tower-t4'), portal = box('hi-tunnel-portal');
  const plate = el['hi-tower-t4'].shapes[1], tc4 = R.fleet['fleet-hi-02'], jib = +String(tc4.size).match(/jib\s+([\d.]+)\s*m/i)[1], lay = R.laydown['laydown-hi-01'];
  const road = (t2[1] + t3[0]) / 2, gx = (portal[0] + portal[1]) / 2, gate = [gx, portal[2]], top = [gx, portal[2] - 10], turn = [road, portal[2] - 10], low = [road, lay.box[3] + 5];
  const mast = [(t4[0] + t4[1]) / 2, (t4[2] + t4[3]) / 2], bays = [lay.box[0] + 15, lay.box[0] + 40].map(x => [x, lay.box[3] - 12]);
  // the pump stands on the road beside T4; TC-4 picks from a truck parked on T4's west side, inside its reach
  const path = { pump: [gate, top, turn, [road, mast[1]]], crane: [gate, top, [t4[0] - 10, top[1]], [t4[0] - 10, mast[1]]] };
  bays.forEach((b, k) => path['bay' + k] = [gate, top, turn, low, [b[0], low[1]], b]);
  const drive = Object.fromEntries(Object.entries(path).map(([k, p]) => [k, Math.ceil(len(p) / (PACE * 1000 / 60))]));
  const later = id => (R.activities[R.components['component-' + id]?.activity]?.start ?? DAY) > DAY;   // not started by the day: drawn dashed
  const pieces = Object.values(el).filter(e => /tower|portal|solar/.test(e.id)).map(e => ({ id: e.id, box: e.box, later: later(e.id),
    name: e.element.replace(/<\d+>$/, '').replace(/^Tower /, '').replace('Tunnel Portal', 'Ramp').replace(' Field', '') }));
  return { R, plate, loads: Math.ceil((plate[1] - plate[0]) * (plate[3] - plate[2]) * SLAB / TRUCK), ramp: Math.floor((portal[3] - portal[2]) / GAP), portal, gate, path, drive, bays, mast, jib, tc4, lay,
    island: el['hi-island-fill'].shapes, seawall: el['hi-seawall'].shapes, pieces, wait: [road, mast[1] + 16], pump: [road + 10, mast[1]], opens: R.activities['activity-hi-tunnel-open'].start };
}

// one day, minute by minute: set is { tph, open, close, bays, slots }, slots the booked minute of each other load by its place in BOOKED;
// lite skips where each truck stands on the ramp, which only the drawing needs
export function day(F, set, lite) {
  const loads = [], seen = {};
  for (let i = 0; i < F.loads; i++) { const r = seeded(SEED + i); r(); const j = Math.round(r() * 10 - 4) + (r() < 1 / 12 ? LATE : 0);
    loads.push({ kind: 'concrete', n: i + 1, to: 'pump', book: Math.round(set.open + i * 60 / set.tph), jit: j }) }
  BOOKED.forEach(([kind, at], k) => { const r = seeded(SEED + 100 + k); r(); seen[kind] = (seen[kind] ?? 0) + 1;
    loads.push({ kind, n: seen[kind], k, to: TO[kind], book: set.slots[k] ?? at, jit: Math.round(r() * 20 - 6) }) });
  loads.forEach(l => l.at = l.book + l.jit); loads.sort((a, b) => a.at - b.at || a.n - b.n); loads.forEach((l, i) => l.i = i);
  const st = { pump: [2, 1, PUMP], crane: [1, 1, PICK], bay: [set.bays, set.bays, FORK] }, S = {};
  for (const [k, [spots, servers, min]] of Object.entries(st)) S[k] = { spots, min, free: Array(servers).fill(0), in: [] };
  const q = [], n = END - START, line = new Uint8Array(n), snap = lite ? null : new Int16Array(n * F.ramp).fill(-1);
  for (let t = START, a = 0, next = 0; t < END; t++) {
    for (; a < loads.length && loads[a].at <= t; a++) { const l = loads[a];
      if (t >= set.close) l.away = 'the gate had shut'; else if (q.length >= F.ramp) l.away = 'the ramp was full'; else q.push(l) }
    if (q.length && t >= next && t >= set.open) { const l = q[0], s = S[l.to];
      if (s.in.filter(x => x.end > t).length < s.spots) { const k = s.free.indexOf(Math.min(...s.free));
        q.shift(); next = t + CHECK; l.gate = t; l.place = l.to === 'bay' ? 'bay' + k : l.to; l.there = t + F.drive[l.place];
        l.start = Math.max(l.there, s.free[k]); l.end = l.start + s.min; s.free[k] = l.end; s.in.push(l) } }
    line[t - START] = q.length; if (snap) q.forEach((l, k) => snap[(t - START) * F.ramp + k] = l.i);
  }
  for (const l of loads) if (l.gate == null && !l.away) l.away = 'the gate had shut';   // booked past the close: never let in
  const done = loads.filter(l => l.gate != null), away = loads.filter(l => l.away), pour = done.filter(l => l.kind === 'concrete').sort((a, b) => a.start - b.start);
  const longest = done.reduce((b, l) => !b || l.gate - l.at > b.gate - b.at ? l : b, null);
  let joint = null, gap = 0;
  pour.forEach((l, k) => { const g = k + 1 < pour.length ? pour[k + 1].start - l.end : pour.length < F.loads ? Infinity : 0;
    if (g > SET && joint == null) joint = l.end + SET; if (g < Infinity) gap = Math.max(gap, g) });
  return { loads, line, snap, away, pour, longest, wait: longest ? longest.gate - longest.at : 0, total: done.reduce((t, l) => t + l.gate - l.at, 0), joint, gap, peak: Math.max(...line),
    last: Math.max(set.close, ...done.map(l => l.end + F.drive[l.place] + 4)) };
}
const score = d => (d.joint != null ? 1e6 : 0) + d.away.length * 1e4 + d.wait * 10 + d.total;

// AI proposes: each other load moved, one at a time, to the hour that makes the day best (a move must save at least
// a quarter hour of waiting); it yields after each load so a page can work it out between frames
export function* suggest(F, set) {
  let best = { ...set, slots: BOOKED.map((b, k) => set.slots[k] ?? b[1]) }, bs = score(day(F, best, true));
  for (let k = 0; k < BOOKED.length; k++) { for (let m = set.open; m <= set.close - 60; m += 60) {
    const c = { ...best, slots: best.slots.map((v, i) => i === k ? m : v) }, s = score(day(F, c, true)); if (s < bs - 15) { best = c; bs = s } } yield }
  return best;
}

// the page
export function show() {
  const $ = s => document.querySelector(s), plan = $('#plan'), chart = $('#queue'), F = facts(), R = F.R;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const set = { tph: 7, open: 360, close: 1080, bays: 1, slots: {} };
  let D, best, t = START, playing = false, fresh = true, last = 0, hits = [];
  // activities and laydowns have no app that opens one: their ids show as plain chips, as on the 4D page
  const chip = (kind, id) => { const app = kind !== 'activities' && APPS.find(a => a.data === kind)?.id;
    return app ? `<a class="chip" href="../apps/${app}.html?show=${encodeURIComponent(id)}"><span>${esc(id)}</span></a>` : `<span class="chip"><span>${esc(id)}</span></span>` };
  const A = R.activities, t4 = A['activity-hi-t4-structure'], ramp = A['activity-hi-tunnel-ramp'], f2 = A['activity-hi-t2-finish'], f3 = A['activity-hi-t3-finish'];
  const w = F.plate[1] - F.plate[0], d = F.plate[3] - F.plate[2];
  const what = l => `${l.kind === 'concrete' ? 'Concrete' : l.kind[0].toUpperCase() + l.kind.slice(1)} load ${l.n}${l.kind === 'concrete' ? ` of ${F.loads}` : ''}`;
  const where = { pump: 'pumped at T4', crane: 'picked by TC-4', bay0: 'unloaded at bay 1', bay1: 'unloaded at bay 2' };
  // the places, in the records and assumed
  $('#read').innerHTML = [
    [chip('activities', 'activity-hi-tunnel-open'), `The road on will be the shore tunnel. It opens to traffic ${dmy(F.opens)}.`],
    [chip('factors', 'factor-location-island'), 'Until then every load comes by barge or ferry.'],
    [chip('activities', ramp.id), `The ramp is to be built ${dmy(ramp.start)} to ${dmy(ramp.finish)}: ${F.portal[3] - F.portal[2]} m in the model, room for ${F.ramp} trucks. No record holds a gate: it sits where the ramp meets the island.`],
    [chip('activities', t4.id), `T4's floors, on the critical path, ${dmy(t4.start)} to ${dmy(t4.finish)}. Floor plate ${w} × ${d} m in the model.`],
    [chip('fleet', F.tc4.id), `TC-4, ${F.jib} m jib, on T2 until ${dmy(F.tc4.until)}; ${esc(F.tc4.next)}.`],
    [chip('activities', f2.id) + chip('activities', f3.id), `Curtain wall and fit-out: T2's to ${dmy(f2.finish)}, T3's ${dmy(f3.start)} to ${dmy(f3.finish)}.`],
    [chip('laydown', F.lay.id), `The towers' laydown, to ${dmy(F.lay.until)}: ${esc(F.lay.title.split(': ')[1])}. The bays are here.`],
    [chip('field-reports', 'near-miss-hi-6'), 'Rebar unloads by forklift there: a bundle slid off the forks 18APR2027.']
  ].map(([c, s]) => `<li><span class="cs">${c}</span><span>${s}</span></li>`).join('');
  const times = k => BOOKED.filter(b => b[0] === k).map(b => hm(b[1])).join(', ');
  $('#assumed').innerHTML = [`The day: a T4 floor pour on ${dmy(DAY)}, a year from ${dmy(TODAY)}. TC-4's mast is drawn at T4's middle.`,
    `The other loads and their booked times are made up: rebar ${times('rebar')} to the laydown; formwork ${times('formwork')}, picked by TC-4 off the truck; T2's and T3's curtain wall units ${times('curtain wall')} to the laydown.`,
    `A ${SLAB * 1000} mm slab: ${Math.round(w * d * SLAB)} m³, ${TRUCK} m³ a truck, pumped in ${PUMP} min, one more truck waiting at the pump.`,
    `Concrete sets in ${SET} min: a longer gap at the pump risks a cold joint.`,
    `The gate takes ${CHECK} min a truck, one lane, first come first served. A truck early for the gate waits on the ramp until it opens. No waiting in the tunnel: a truck that finds the ramp full, or comes after the gate shuts, is turned away. Trucks on the ramp at closing are let in.`,
    `Forklift ${FORK} min a load, TC-4 ${PICK} min a load (4 picks), ${PACE} km/h on site, straight roads.`,
    `Concrete up to 4 min early or 6 min late, one load in twelve ${LATE} min late; other loads up to 6 min early or 14 min late. All from a fixed seed: the same settings give the same day.`].map(s => `<li>${s}</li>`).join('');

  const size = (c, h) => { const wd = c.parentElement.clientWidth, dpr = devicePixelRatio || 1, ht = h(wd); c.width = Math.round(wd * dpr); c.height = Math.round(ht * dpr); c.style.height = ht + 'px'; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); return [wd, ht] };
  const P = (p, s) => [(p[0] - X0) * s, (Y1 - p[1]) * s];
  // where a load is at minute m: on the ramp, driving, at its spot, leaving, or turned back; null when off the plan
  const at = (l, m) => {
    const slot = k => [F.gate[0] - 4, F.gate[1] + GAP / 2 + k * GAP], out = [[F.gate[0] + 4, F.gate[1]], [F.gate[0] + 4, Y1 + 10]], p = F.path[l.place];
    if (m < l.at) return null;
    if (l.away) return m < l.at + 3 ? along([slot(F.ramp - 1), [F.gate[0] - 4, Y1 + 10]], (m - l.at) / 3) : null;
    if (l.gate == null || m < l.gate) { const i = Math.floor(m) - START, k = i >= 0 && i < D.line.length ? D.snap.subarray(i * F.ramp, (i + 1) * F.ramp).indexOf(l.i) : -1; return k < 0 ? null : slot(k) }
    if (m < l.there) return along(p, (m - l.gate) / (l.there - l.gate));
    if (m < l.end) return m < l.start && l.to === 'pump' ? F.wait : p.at(-1);
    const back = F.drive[l.place] + 2; return m < l.end + back ? along([...p.slice().reverse(), ...out], (m - l.end) / back) : null;
  };
  const drawPlan = () => {
    const [wd, ht] = size(plan, x => Math.round(x * (Y1 - Y0) / (X1 - X0))), s = wd / (X1 - X0), g = plan.getContext('2d'), c = css, font = `${c('--fs-1')} ${c('--sans')}`;
    const rect = (b, fill, stroke, dash) => { const [x, y] = P([b[0], b[3]], s); g.setLineDash(dash ?? []); if (fill) { g.fillStyle = c(fill); g.fillRect(x, y, (b[1] - b[0]) * s, (b[3] - b[2]) * s) }
      if (stroke) { g.strokeStyle = c(stroke); g.lineWidth = 1; g.strokeRect(x, y, (b[1] - b[0]) * s, (b[3] - b[2]) * s) } g.setLineDash([]) };
    const line = (pts, stroke, width, dash) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...P(p, s))); g.strokeStyle = c(stroke); g.lineWidth = width; g.setLineDash(dash ?? []); g.stroke(); g.setLineDash([]) };
    // halo: the colour behind the label, so it stays clear of lines without a heavy rim on a building or the water
    const label = (txt, p, { colour = '--ink', bold = true, align = 'center', dx = 0, dy = 0, halo = '--bg' } = {}) => { g.font = (bold ? '700 ' : '') + font; g.textAlign = align; g.textBaseline = 'middle';
      const [x, y] = P(p, s); g.lineWidth = 3; g.strokeStyle = c(halo); g.strokeText(txt, x + dx, y + dy); g.fillStyle = c(colour); g.fillText(txt, x + dx, y + dy) };
    g.fillStyle = c('--slate-1'); g.fillRect(0, 0, wd, ht);
    F.island.forEach(b => rect(b, '--bg')); F.seawall.forEach(b => rect(b, '--slate-3'));
    rect(F.lay.box, '--soft', '--mut', [4, 3]);
    line([[F.gate[0], Y1 + 10], F.gate], '--slate-2', 9 * s);
    for (const [k, p] of Object.entries(F.path)) if (k !== 'bay1' || set.bays === 2) line(p, '--slate-2', 6 * s);
    const filled = p => !p.later && p.name !== 'Ramp';   // the portal is below ground: its outline
    for (const p of F.pieces) rect(p.box, filled(p) ? '--slate-2' : null, '--slate-4', p.later ? [3, 2] : null);
    g.beginPath(); g.arc(...P(F.mast, s), F.jib * s, 0, 2 * Math.PI); g.strokeStyle = c('--mut'); g.lineWidth = 1; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]);
    for (const p of F.pieces) { const b = [Math.max(p.box[0], X0), Math.min(p.box[1], X1), Math.max(p.box[2], Y0), Math.min(p.box[3], Y1)], mid = [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2];
      label(p.name, p.name === 'Ramp' ? [b[1] + 16, mid[1]] : p.name === 'T4' ? [mid[0], b[3] - 9] : mid, { halo: filled(p) ? '--slate-2' : '--bg' }) }
    label('Laydown', [(F.lay.box[0] + F.lay.box[1]) / 2, F.lay.box[2] + 10], { halo: '--soft' });
    g.fillStyle = c('--ink'); g.fillRect(...P(F.mast, s).map(v => v - 2.5), 5, 5); label('TC-4', F.mast, { dy: 12, halo: '--slate-2' });
    const [px, py] = P(F.pump, s); g.beginPath(); g.moveTo(px, py - 5); g.lineTo(px + 5, py); g.lineTo(px, py + 5); g.lineTo(px - 5, py); g.closePath();
    g.strokeStyle = c('--ink'); g.lineWidth = 1.5; g.stroke(); label('Pump', F.pump, { align: 'left', dx: 8 });   // the pump: a diamond, unlike a truck
    label('To the shore', [F.portal[1], Y1 - 13], { colour: '--mut', bold: false, align: 'left', dx: 4, halo: '--slate-1' });   // offsets in pixels, so they hold at a phone's scale
    const shut = t < set.open || t >= set.close; line([[F.gate[0] - 12, F.gate[1]], [F.gate[0] + 12, F.gate[1]]], shut ? '--closed' : '--ink', 3);
    label(shut ? 'Gate shut' : 'Gate', [F.gate[0] - 12, F.gate[1]], { colour: shut ? '--closed' : '--ink', align: 'right', dx: -4, dy: -3 });
    hits = [];
    for (const l of D.loads) { const p = at(l, t); if (!p) continue; const [x, y] = P(p, s); hits.push([x, y, l]);
      g.fillStyle = c(l.away ? '--late' : l.kind === 'concrete' ? '--critical' : '--slate-5'); g.strokeStyle = c('--bg'); g.lineWidth = 1.5; g.beginPath();
      if (l.kind === 'concrete') g.arc(x, y, 4.5, 0, 2 * Math.PI); else g.rect(x - 4.5, y - 4.5, 9, 9); g.fill(); g.stroke() }
    plan.setAttribute('aria-label', `Plan from above at ${hm(t)}: ${D.line[Math.min(D.line.length - 1, Math.max(0, Math.floor(t) - START))]} trucks waiting at the gate`);
  };
  const from = () => Math.max(START, set.open - 30), to = () => Math.min(END, D.last + 30);
  const drawChart = () => {
    const [wd, ht] = size(chart, () => 132), g = chart.getContext('2d'), c = css, a = from(), b = to(), L = 22, T = 10, B = ht - 20, x = m => L + (m - a) / (b - a) * (wd - L - 6), y = n => B - n / F.ramp * (B - T);
    g.font = `${c('--fs-1')} ${c('--sans')}`; g.textBaseline = 'middle'; g.fillStyle = c('--mut'); g.strokeStyle = c('--line'); g.lineWidth = 1;
    for (const n of [0, F.ramp / 2, F.ramp]) { g.beginPath(); g.setLineDash(n === F.ramp ? [4, 3] : []); g.moveTo(L, y(n)); g.lineTo(wd - 6, y(n)); g.stroke(); g.textAlign = 'right'; g.fillText(n, L - 4, y(n)) }
    g.setLineDash([]); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    for (let m = Math.ceil(a / 120) * 120; m <= b; m += 120) g.fillText(hm(m), x(m), ht - 4);
    g.fillStyle = c('--closed-tint'); if (set.open > a) g.fillRect(L, T, x(set.open) - L, B - T); if (set.close < b) g.fillRect(x(set.close), T, x(b) - x(set.close), B - T);
    g.beginPath(); for (let m = a; m <= b; m++) { const n = D.line[m - START] ?? 0; m === a ? g.moveTo(x(m), y(n)) : g.lineTo(x(m), y(n)) } g.strokeStyle = c('--ink'); g.lineWidth = 1.5; g.stroke();
    g.fillStyle = c('--late'); for (const l of D.away) if (l.at <= b) g.fillRect(x(l.at) - 2, T - 2, 4, 4);
    if (D.joint != null) { g.beginPath(); g.moveTo(x(D.joint), T); g.lineTo(x(D.joint), B); g.strokeStyle = c('--late'); g.lineWidth = 2; g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]) }
    g.fillStyle = c('--now'); g.fillRect(x(Math.min(b, Math.max(a, t))) - 1, T, 2, B - T);
  };
  const stats = () => {
    const l = D.longest, pour = D.pour, j = D.joint, short = F.loads - pour.length;
    const away = [['ramp', 'ramp full'], ['shut', 'gate shut']].map(([k, w]) => [D.away.filter(x => x.away.includes(k)).length, w]).filter(([n]) => n).map(([n, w]) => `${n} ${w}`).join(', ');
    $('#stats').innerHTML = `<div><dt>Longest wait at the gate</dt><dd><b>${mins(D.wait)}</b>${l && D.wait ? ` ${esc(what(l).toLowerCase())}, at the gate ${hm(l.at)}` : ''}</dd></div>`
      + `<div><dt>Turned away</dt><dd><b class="${D.away.length ? 'late' : ''}">${D.away.length}</b>${away}</dd></div>`
      + `<div><dt>Cold joint</dt><dd>${j != null ? `<b class="late">Risk at ${hm(j)}</b>` : `<b class="met">None</b>`} ${short ? `the pour stops at ${hm(pour.at(-1)?.end ?? set.open)}, ${short} load${short === 1 ? '' : 's'} short` : `longest gap at the pump ${mins(D.gap)}`}</dd></div>`
      + `<div><dt>Pour</dt><dd><b>${pour.length}</b> of ${F.loads} loads${pour.length ? `, ${hm(pour[0].start)} to ${hm(pour.at(-1).end)}` : ''}</dd></div>`;
    $('#peak').textContent = `peak ${D.peak} of ${F.ramp}`;
    chart.setAttribute('aria-label', `Trucks waiting at the gate over the day, peak ${D.peak} of ${F.ramp}`);
  };
  const advise = () => {
    const B = day(F, best, true), cur = k => set.slots[k] ?? BOOKED[k][1], using = Object.keys(set.slots).length > 0, rate = +(60 / PUMP).toFixed(1);
    const moved = BOOKED.map((b, k) => k).filter(k => best.slots[k] !== cur(k)).map(k => `${BOOKED[k][0]} ${nth(k)}: ${hm(cur(k))} to <b>${hm(best.slots[k])}</b>`);
    const need = Math.ceil((F.loads - 1) * 60 / Math.max(1, set.close - set.open - 30)), stuck = B.joint == null && !B.away.some(l => l.kind === 'concrete') ? '' : ' No slot saves the pour: '
      + (set.tph > rate ? `the pump places ${rate} loads an hour.` : need > rate ? 'open the gate longer.' : need > set.tph ? `it needs ${need} trucks an hour, or a later close.` : 'not at these settings.');
    const end = x => hm(x.pour.at(-1)?.end ?? set.open), diff = [D.wait !== B.wait && `longest wait ${mins(D.wait)} to <b>${mins(B.wait)}</b>`,
      D.away.length !== B.away.length && `turned away ${D.away.length} to <b>${B.away.length}</b>`,
      D.joint !== B.joint && (B.joint == null ? `<b>no cold joint</b>, from a risk at ${hm(D.joint)}` : D.joint == null ? `a cold joint risk at <b>${hm(B.joint)}</b>` : `cold joint risk ${hm(D.joint)} to <b>${hm(B.joint)}</b>`),
      D.pour.length !== B.pour.length ? `pour ${D.pour.length} to <b>${B.pour.length}</b> of ${F.loads} loads` : end(D) !== end(B) && `pour ends ${end(D)} to <b>${end(B)}</b>`].filter(Boolean);
    if (!diff.length) diff.push(`waiting in all ${mins(D.total)} to <b>${mins(B.total)}</b>`);
    const back = using ? '<button class="k-btn" id="undo">Back to the booked times</button>' : '';
    $('#ai').innerHTML = !moved.length ? `<p><b>Suggested booking slots:</b> ${using ? 'in use.' : 'the booked times already work best.'}${stuck}</p>${back}`
      : `<p><b>Suggested booking slots:</b> ${moved.join(', ')}. With them: ${diff.join(', ')}.${stuck}</p><div class="bar"><button class="k-btn primary" id="use">Use these slots</button>${back}</div>`;
    $('#use')?.addEventListener('click', () => { set.slots = Object.fromEntries(best.slots.map((m, k) => [k, m])); run(true) });
    $('#undo')?.addEventListener('click', () => { set.slots = {}; run(true) });
  };
  const frame = () => { drawPlan(); drawChart(); $('#clock').textContent = hm(Math.min(t, END - 1)) };
  let wait;   // the suggestion is worked out once the settings rest
  const run = now => { D = day(F, set); if (!playing) t = Math.max(t, from()); stats(); frame(); clearTimeout(wait);
    const it = suggest(F, set), step = () => { const r = it.next(); if (!r.done) return now || (wait = setTimeout(step)); best = r.value; $('#ai').classList.remove('busy'); advise() };
    if (now) while (step() === true); else { $('#ai').classList.add('busy'); wait = setTimeout(step, 250) } };
  const tick = now => { if (!playing) return; t += (now - last) * 60 / (+$('#speed').value * 1000); last = now;
    if (t >= to()) { t = to(); playing = false; $('#play').textContent = 'Play again' } frame(); if (playing) requestAnimationFrame(tick) };
  $('#play').addEventListener('click', () => { playing = !playing; $('#play').textContent = playing ? 'Pause' : 'Play';
    if (playing) { if (fresh || t >= to()) t = from(); fresh = false; last = performance.now(); requestAnimationFrame(tick) } });
  for (const id of ['tph', 'open', 'close']) $('#' + id).addEventListener('input', e => { set[id] = +e.target.value; if (id === 'tph') $('#tphv').textContent = set.tph; run() });
  for (const b of document.querySelectorAll('#bays button')) b.addEventListener('click', () => { set.bays = +b.dataset.n; document.querySelectorAll('#bays button').forEach(x => x.setAttribute('aria-pressed', x === b)); run() });
  plan.addEventListener('click', e => { const r = plan.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const h = hits.reduce((b, p) => { const dd = Math.hypot(p[0] - x, p[1] - y); return dd < 22 && (!b || dd < b[0]) ? [dd, p[2]] : b }, null);
    if (!h) { $('#info').textContent = 'Tap a truck to see where it is in its day.'; return }
    const l = h[1]; $('#info').innerHTML = `<b>${esc(what(l))}</b>: booked ${hm(l.book)}, at the gate ${hm(l.at)}, ${l.away ? `turned away: ${l.away}.` : `waited ${mins(l.gate - l.at)}, ${where[l.place]} ${hm(l.start)} to ${hm(l.end)}.`}` });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', frame);
  let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w0) { w0 = innerWidth; frame() } });
  run(true); t = START + D.line.indexOf(D.peak); frame();   // opens on the longest queue; Play starts the day
  document.body.dataset.done = '1';
}
