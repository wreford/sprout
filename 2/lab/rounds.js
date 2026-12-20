// ROUNDS, today's walkdown on Harbour Island: the island's plan from above (the model's footprints, as 4D and Site draw
// them), the stops for today's walk, the no-go circles under today's crane lifts, and a route from the site offices round
// every stop and back that never enters a circle or today's laydown. A stop is a piece with work in progress today, a
// watch point (an open safety record, a field report of the last week), or work an open item holds that starts within
// two weeks (the library's open-items, worked out ahead in 4d-kept.js). The records are the demonstration's own: demo.js's
// seed, the rows the lab's store is written from, never the visitor's.
import kept from './4d-kept.js';
import { seedRows, PROJECT } from '../demo/demo.js';
import { APPS, late } from '../demo/apps.js';
import { localOf } from '../../engine/geo.js';

const TODAY = kept.rows.today, PACE = 4, CLEAR = 5, EDGE = 8, MERGE = 40, LOOK = 14, RECENT = 7;   // km/h; metres kept outside a zone; a stop's distance from a zone; stops nearer than this are one; days ahead for held work; days back for field reports
const START = 'construction-work-area-hi-general-1', BETWEEN = ['hi-tower-t5', 'hi-helipad'], LAND = 'hi-island-fill';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dmy = d => d ? d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4) : '';
const links = v => String(v ?? '').split(',').map(s => s.trim()).filter(Boolean);
const box2 = s => Array.isArray(s) ? s.slice(0, 4) : [0, 1].flatMap(i => [Math.min(s.from[i], s.to[i]) - s.size / 2, Math.max(s.from[i], s.to[i]) + s.size / 2]);
const bbox = rs => [Math.min(...rs.map(r => r[0])), Math.max(...rs.map(r => r[1])), Math.min(...rs.map(r => r[2])), Math.max(...rs.map(r => r[3]))];
const mid = b => [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2], area = rs => rs.reduce((t, r) => t + (r[1] - r[0]) * (r[3] - r[2]), 0);
const clampTo = (p, r, m = 0) => [Math.min(Math.max(p[0], r[0] + m), r[1] - m), Math.min(Math.max(p[1], r[2] + m), r[3] - m)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), unit = v => { const d = Math.hypot(...v) || 1; return [v[0] / d, v[1] / d] };
const nearest = (rs, p, m = 0) => rs.map(r => clampTo(p, r, m)).reduce((b, q) => dist(q, p) < dist(b, p) ? q : b);
const segDist = (c, a, b) => { const v = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((c[0] - a[0]) * v[0] + (c[1] - a[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2 || 1))); return dist(c, [a[0] + t * v[0], a[1] + t * v[1]]) };
const length = path => path.slice(1).reduce((t, p, i) => t + dist(path[i], p), 0);
const shift = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10);
const inside = (p, r) => p[0] > r[0] && p[0] < r[1] && p[1] > r[2] && p[1] < r[3], grow = (r, k) => [r[0] - k, r[1] + k, r[2] - k, r[3] + k];
const crosses = (a, b, r) => { let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];   // does the segment a-b pass through the box (Liang-Barsky)
  for (const [p, q] of [[-dx, a[0] - r[0]], [dx, r[1] - a[0]], [-dy, a[1] - r[2]], [dy, r[3] - a[1]]]) { if (!p) { if (q < 0) return false } else if (p < 0) t0 = Math.max(t0, q / p); else t1 = Math.min(t1, q / p) }
  return t0 < t1 };
// round a box: the shortest way from a to b through its corners, kept k metres out
const round = (a, b, r, k) => { const t = grow(r, k - 0.5), P = [a, b, [r[0] - k, r[2] - k], [r[1] + k, r[2] - k], [r[1] + k, r[3] + k], [r[0] - k, r[3] + k]], d = P.map((_, i) => i ? Infinity : 0), prev = [], done = new Set();
  for (let u = 0; u >= 0 && u !== 1; u = d.reduce((m, x, i) => done.has(i) || x === Infinity || (m >= 0 && d[m] <= x) ? m : i, -1)) {
    done.add(u); P.forEach((q, v) => { const c = crosses(P[u], q, t) ? Infinity : d[u] + dist(P[u], q); if (c < d[v]) { d[v] = c; prev[v] = u } }) }
  if (d[1] === Infinity) return [a, b];
  const out = [1]; while (out[0]) out.unshift(prev[out[0]]); return out.map(i => P[i]) };

export function records() {
  const all = {}; for (const [kind, , r] of seedRows(null,{detail:false})) if (r.project === PROJECT || r.id === PROJECT) (all[kind] ??= []).push(r);
  return all;
}

// the walk: the start, the stops in route order, what is not walked and why, the crane zones, the route and its length
export function walk(R = records(), open = kept.open) {
  const SOON = shift(TODAY, LOOK), acts = new Map(R.activities.map(a => [a.id, a])), wbs = new Map(R.wbs.map(w => [w.id, w])), els = new Map(R['model-elements'].map(e => [e.element, e]));
  const root = PROJECT, land = R['model-elements'].find(e => e.id === LAND).shapes.map(box2), centre = mid(bbox(land));
  const up = id => { const out = []; for (let w = wbs.get(id); w && w.id !== root; w = wbs.get(w.parent)) out.push(w); return out };
  const top = id => up(id).at(-1), going = a => a && a.start <= TODAY && a.finish >= TODAY && +a.pct < 100, soon = a => going(a) || (a && a.start > TODAY && a.start <= SOON);
  const shapesOf = cs => cs.flatMap(c => els.get(c.name)?.shapes ?? []).map(box2);
  const clip = rs => rs.flatMap(r => land.map(i => [Math.max(r[0], i[0]), Math.min(r[1], i[1]), Math.max(r[2], i[2]), Math.min(r[3], i[3])])).filter(q => q[1] - q[0] > 0.5 && q[3] - q[2] > 0.5);
  // where an activity is done: its own component's piece; else where the work it starts with is, in its area; else the pieces under its nearest WBS parent
  const placeOf = (a, seen = new Set([a.id])) => {
    const own = R.components.filter(c => c.activity === a.id); if (own.length) return { cs: own };
    for (const id of links(a.with)) { const b = acts.get(id); if (b && !seen.has(id) && top(b.wbs) === top(a.wbs)) { seen.add(id); const p = placeOf(b, seen); if (p) return p } }
    for (const w of up(a.wbs)) { const cs = R.components.filter(c => up(c.wbs).includes(w)); if (cs.length) return { cs, node: w } }
    return null;
  };
  // where to stand for a place: the middle of its part on the island (on the piece itself, for one piece), or the island's edge nearest it
  const spot = cs => {
    const shapes = shapesOf(cs), on = clip(shapes), b = bbox(on.length ? on : shapes);
    if (b[1] - b[0] > 500 || b[3] - b[2] > 400) return { off: on.length ? 'Across the island: check on the way' : 'Off the island' };
    return { p: !on.length ? nearest(land, mid(b), EDGE) : cs.length === 1 ? nearest(on, mid(b)) : mid(b) };
  };
  // work the records do off the island: a place they keep things at, written 'place, town' (the dry dock, Hamilton), named in the activity
  const away = [...(R.inventory ?? []).map(r => r.location), ...(R.fleet ?? []).map(r => r.at)].filter(t => /^[^,]+, [^,]+$/.test(t ?? '')).map(t => t.split(', '));
  const gone = a => { const w = away.find(([p]) => a.name.toLowerCase().includes(p.toLowerCase())); return w && `Off the island: ${w[1]} ${w[0].toLowerCase()}` };
  const [m1, m2] = BETWEEN.map(id => mid(bbox(R['model-elements'].find(e => e.id === id).shapes.map(box2))));
  const places = new Map(), off = [], start = { p: [(m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2], what: 'Site offices', items: [] };
  const put = (aid, item) => {
    const a = acts.get(aid); if (!a) return;
    if (gone(a)) return off.some(o => o.id === item.id) || off.push({ ...item, why: gone(a) });
    if (up(a.wbs).some(w => w.id === START)) return start.items.push(item);
    let pl = placeOf(a); if (!pl) return off.some(o => o.id === item.id) || off.push({ ...item, why: 'No piece in the model yet' });
    // work under a WBS heading (several pieces): at the one piece the item names, else with the open item that holds it, else at the pieces at work today
    if (pl.node && pl.cs.length > 1) { const tag = c => { const l = c.part.split(' ').at(-1); return /\d/.test(l) ? l : c.part }, named = pl.cs.filter(c => new RegExp(`\\b${tag(c)}\\b`).test(item.text));
      const by = [...places.values()].find(s => s.cs.every(c => pl.cs.includes(c)) && s.items.some(i => i.held?.holds.includes(aid))), busy = pl.cs.filter(c => going(acts.get(c.activity)));
      pl = named.length === 1 ? { cs: named } : by ? { cs: by.cs } : busy.length ? { cs: busy, node: pl.node } : pl }
    const key = pl.cs.map(c => c.id).sort().join(' ');
    if (!places.has(key)) places.set(key, { ...spot(pl.cs), what: pl.cs.length > 2 && pl.node ? pl.node.name : pl.cs.map(c => c.part).join(', '), where: top(pl.cs[0].wbs)?.name ?? '', cs: pl.cs, items: [] });
    const s = places.get(key);
    if (s.off) return off.some(o => o.id === item.id) || off.push({ ...item, why: s.off, what: s.what });
    if (item.held) item = { ...item, soon: pl.cs.some(c => soon(acts.get(c.activity))), now: soon(a), through: item.through.filter(id => !pl.cs.some(c => c.id === id)) };
    const had = s.items.find(i => i.id === item.id); if (!had) return s.items.push(item);
    if (item.held) { had.soon ||= item.soon; had.now ||= item.now }
  };
  for (const o of open) o.holds.forEach((h, k) => put(h, { kind: o.kind, id: o.id, text: o.title, held: o, rec: R[o.kind]?.find(r => r.id === o.id), through: o.by?.[k] ?? [] }));
  for (const f of R.safety.filter(f => f.status === 'Open')) for (const h of links(f.links)) put(h, { kind: 'safety', id: f.id, text: f.title, watch: f });
  for (const a of R.activities.filter(going)) put(a.id, { kind: 'activities', id: a.id, text: a.name, pct: +a.pct });
  // field reports of the last week: at the piece their record is about; one about no piece goes to the stop nearest its fix
  const loose = [], from = shift(TODAY, -RECENT);
  for (const f of (R['field-reports'] ?? []).filter(f => f.at.slice(0, 10) >= from && f.at.slice(0, 10) <= TODAY)) {
    const ab = f.about?.[0], e = ab && R['model-elements'].find(e => e.model === ab.model && (e.id === ab.element || e.id.endsWith('-' + ab.element))), c = e && R.components.find(c => c.name === e.element);
    const item = { kind: 'field-reports', id: f.id, text: f.title, report: f }; c ? put(c.activity, item) : loose.push(item) }
  const stops = [];
  for (const s of places.values()) { if (s.off || !s.items.length) continue;
    if (!s.items.some(i => !i.held || i.soon)) { const at = s.cs.map(c => acts.get(c.activity)?.start).filter(d => d > TODAY).sort()[0];
      for (const i of s.items) off.some(o => o.id === i.id) || off.push({ ...i, what: s.what, at, why: at ? `Nothing on site until ${dmy(at)}` : 'Nothing on site today' }); continue }
    const near = stops.find(t => dist(t.p, s.p) < MERGE);
    if (!near) { stops.push({ ...s, cs: [...s.cs] }); continue }
    const add = s.cs.filter(c => !near.cs.includes(c)); if (add.length) { near.what += ', ' + add.map(c => c.part).join(', '); near.cs.push(...add) } near.items.push(...s.items.filter(i => !near.items.some(j => j.id === i.id))) }

  const site = R['model-sites'][0];
  for (const i of loose) { const [x, z] = i.report.fix ? localOf(site, i.report.fix.latitude, i.report.fix.longitude) : [NaN, NaN], p = [x / 1000, -z / 1000], s = stops.reduce((b, t) => !b || dist(t.p, p) < dist(b.p, p) ? t : b, null);
    if (s && dist(s.p, p) < 150) s.items.push(i); else off.push({ ...i, why: 'No stop near where it was reported' }) }
  // an item on the walk that also holds later work: said at its stop, not listed again as off the walk
  const walked = new Map(stops.flatMap(s => s.items.map(i => [i.id, i])));
  off.splice(0, off.length, ...off.filter(o => { const i = walked.get(o.id); if (i) (i.also ??= []).push(o.what + (o.at ? ' from ' + dmy(o.at) : '')); return !i }));
  const whys = [...new Set(off.map(o => o.why))]; off.sort((a, b) => whys.indexOf(a.why) - whys.indexOf(b.why));   // the same reason together
  // pieces that run out past the island (piers, the tube): looked at from the island
  const beyond = stops.flatMap(s => s.cs.filter(c => { const sh = shapesOf([c]); return area(clip(sh)) < 0.9 * area(sh) }).map(c => c.part));

  // today's crane lifts: a crane on site today working an activity in progress; its reach from its record; where it stands is assumed
  const zones = (R.fleet ?? []).filter(f => f.kind === 'Crane' && f.status === 'On site' && f.since <= TODAY && (!f.until || f.until >= TODAY)).flatMap(f => {
    const a = links(f.links).map(id => acts.get(id)).find(going), pl = a && placeOf(a), jib = String(f.size).match(/jib\s+([\d.]+)\s*m\b/i), at = String(f.size).match(/([\d,.]+\s*t)\s+at\s+([\d.]+)\s*m\b/i);
    const r = jib ? +jib[1] : at ? +at[2] : 0, reach = jib ? `the whole circle of its ${r} m jib, more than it reaches luffed out to its limiter` : at ? `the whole circle of ${r} m, its radius at ${at[1]}` : '';
    if (!pl || !r) return [];
    const shapes = shapesOf(pl.cs), on = clip(shapes), name = pl.cs.map(c => c.part).join(', '), mc = R.components.find(c => c.tag === f.id), mast = mc && els.get(mc.name)?.shapes.find(Array.isArray);
    if (mast) { const c = mid(box2(mast)); return [{ f, x: c[0], y: c[1], r, reach, said: 'at its mast in the model' }] }
    if (area(on) >= area(shapes) / 2) { const c = mid(bbox(on)); return [{ f, x: c[0], y: c[1], r, reach, said: `on the core of ${name}, at its middle, where Site puts its mast` }] }
    const q = nearest([shapes.reduce((b, s) => area([s]) > area([b]) ? s : b)], centre), u = unit([q[0] - centre[0], q[1] - centre[1]]);   // on the water
    return [{ f, x: q[0] + u[0] * r, y: q[1] + u[1] * r, r, reach, said: `works on the water, at the island end of ${name}` }];
  });

  // today's laydown: forklifts and loads, kept out of like a zone
  const lay = (R.laydown ?? []).filter(l => l.from <= TODAY && (!l.until || l.until >= TODAY));
  // the route: straight legs, round a zone (tangent, arc, tangent) or a laydown (its corners) where a leg would cross it
  const leg = (a, b, depth = 0) => {
    for (const l of lay) { const t = grow(l.box, CLEAR - 0.5); if (depth > 4 || inside(a, t) || inside(b, t) || !crosses(a, b, t)) continue; return chain(round(a, b, l.box, CLEAR), depth + 1) }
    for (const z of zones) { const c = [z.x, z.y], k = z.r + CLEAR;
      if (depth > 4 || dist(a, c) <= k || dist(b, c) <= k || segDist(c, a, b) >= k - 0.5) continue;
      const A = Math.atan2(a[1] - c[1], a[0] - c[0]), B = Math.atan2(b[1] - c[1], b[0] - c[0]), ta = Math.acos(k / dist(a, c)), tb = Math.acos(k / dist(b, c));
      const T = 2 * Math.PI, mod = x => (x % T + T) % T, ccw = mod(B - tb - A - ta), cw = mod(A - ta - B - tb);
      const [from, sweep, dir] = ccw <= cw ? [A + ta, ccw, 1] : [A - ta, cw, -1], n = Math.max(1, Math.ceil(sweep / 0.15)), kk = k / Math.cos(sweep / n / 2);
      const arc = Array.from({ length: n + 1 }, (_, i) => { const t = from + dir * sweep * i / n, rr = i === 0 || i === n ? k : kk; return [z.x + rr * Math.cos(t), z.y + rr * Math.sin(t)] });
      return chain([a, ...arc, b], depth + 1);
    }
    return [a, b];
  };
  const chain = (pts, depth = 0) => pts.slice(1).reduce((out, p, i) => out.concat(leg(pts[i], p, depth).slice(1)), [pts[0]]);
  // the order: nearest first from the site offices, then legs uncrossed (2-opt) on the lengths round the zones
  const pts = [start.p, ...stops.map(s => s.p)], n = pts.length, D = pts.map(a => pts.map(b => a === b ? 0 : length(leg(a, b))));
  const tour = [0], left = new Set(stops.map((_, i) => i + 1));
  while (left.size) { const last = tour.at(-1), next = [...left].reduce((b, i) => D[last][i] < D[last][b] ? i : b); tour.push(next); left.delete(next) }
  for (let better = true; better;) { better = false;
    for (let i = 1; i < n - 1; i++) for (let k = i + 1; k < n; k++) { const a = tour[i - 1], b = tour[i], c = tour[k], d = tour[(k + 1) % n];
      if (D[a][c] + D[b][d] < D[a][b] + D[c][d] - 0.01) { tour.splice(i, k - i + 1, ...tour.slice(i, k + 1).reverse()); better = true } } }
  const ordered = tour.slice(1).map(i => stops[i - 1]);
  // a stop under a crane is looked at from outside its zone, where the walk passes nearest
  ordered.forEach((s, i) => { const z = zones.find(z => dist(s.p, [z.x, z.y]) < z.r + EDGE - 0.5); if (!z) return;
    const towards = p => unit([p[0] - z.x, p[1] - z.y]), pa = towards(ordered[i - 1]?.p ?? start.p), pb = towards(ordered[i + 1]?.p ?? start.p);
    const v = [pa[0] + pb[0], pa[1] + pb[1]], u = Math.hypot(...v) < 1e-6 ? pa : unit(v); s.p = [z.x + u[0] * (z.r + EDGE), z.y + u[1] * (z.r + EDGE)]; s.edge = z });
  const path = chain([start.p, ...ordered.map(s => s.p), start.p]), metres = length(path);
  return { start, stops: ordered, off, beyond, zones, lay, path, metres, minutes: metres / (PACE * 1000 / 60), land, R, acts };
}

// the page: the plan (SVG, the kit's colours by class, so dark mode holds), the stops as rows; a tap on either picks the other
export function show() {
  const $ = s => document.querySelector(s), svg = $('#plan'), box = svg.parentElement;
  try {
    const w = walk(), { R, acts, start, stops, zones, lay } = w, F = [-465, 465, -315, 375];   // the frame, site metres: the island and the water to its north
    const state = c => { const a = acts.get(c.activity); return !a || a.start > TODAY ? 'later' : +a.pct >= 100 ? 'built' : 'going' };
    const pieces = R.components.map(c => ({ c, e: R['model-elements'].find(e => e.element === c.name), st: state(c) })).filter(p => p.e && p.e.id !== LAND);
    const kindOf = id => Object.keys(R).find(k => R[k].some(r => r.id === id)), isLate = i => !!(i.rec && late(i.rec));
    const chip = (kind, id, cls = '') => { const app = APPS.find(a => a.data === kind); return app ? `<a class="chip ${cls}" href="../apps/${app.id}.html?show=${encodeURIComponent(id)}"><span>${esc(id)}</span></a>` : `<span class="chip"><span>${esc(id)}</span></span>` };
    const watch = i => i.watch || i.report, rank = i => watch(i) ? 0 : i.held ? 1 : 2, type = t => t ? t[0].toUpperCase() + t.slice(1).replaceAll('-', ' ') : 'Observation';
    // an open item: its status, the day it clears (the library's expected, else due) while that is ahead, how late it is, what it holds through, what later work it also holds
    const ago = d => Math.round((Date.parse(TODAY) - Date.parse(d)) / 864e5);
    const tail = i => i.held ? ` <span class="st">${esc(i.held.status)}${i.held.date >= TODAY ? ', clears ' + dmy(i.held.date) : ''}</span>${isLate(i) ? ` <span class="st late">· due ${dmy(i.rec.due)}, ${ago(i.rec.due)} days late</span>` : ''}${i.through?.length ? ` <span class="st">through</span> ${i.through.map(id => chip(kindOf(id), id)).join('')}` : ''}${i.also ? ` <span class="st">· also holds ${esc(i.also.join(', '))}</span>` : ''}`
      : i.watch ? ` <span class="observation-meta">${[i.watch.kind, i.watch.status, i.watch.on && dmy(i.watch.on), i.watch.by && `Reported by ${i.watch.by}`].filter(Boolean).map(esc).join(' · ')}</span>`
      : i.report ? ` <span class="observation-meta">${[i.report.at && dmy(i.report.at.slice(0, 10)), i.report.location, i.report.level && `Level ${i.report.level}`, i.report.by && `Reported by ${i.report.by}`].filter(Boolean).map(esc).join(' · ')}</span>` : ` <span class="pc">${i.pct}%</span>`;
    const line = i => `<li>${chip(i.kind, i.id, isLate(i) ? 'late' : '')}<span class="t">${watch(i) ? `<b class="observation-kind">${esc(i.report ? type(i.report.type) : 'Safety watch')}:</b> ` : ''}${esc(i.text)}${tail(i)}</span></li>`;
    const observedAt = i => String(i.report?.at ?? i.watch?.on ?? '');
    const checksInOrder = (a, b) => rank(a) - rank(b) || observedAt(b).localeCompare(observedAt(a));
    // a stop's row: its number, what and where, one line of what to look at, the chips of what holds or warns; the full lines when picked
    const gist = s => [['Watch', s.items.filter(watch).map(i => i.text)], ['Held', s.items.filter(i => i.held).map(i => i.text)], ['Work', s.items.filter(i => 'pct' in i).map(i => `${i.text} ${i.pct}%`)]]
      .filter(([, t]) => t.length).map(([k, t]) => `<b>${k}:</b> ${esc(t.join('; '))}`).join(' · ');
    const ids = s => s.items.filter(i => watch(i) || i.held).map(i => chip(i.kind, i.id, isLate(i) ? 'late' : '')).join('');
    const row = (s, n) => `<li class="stop" data-i="${n}" tabindex="0"><b class="n">${n || 'S'}</b><div><p class="what"><b>${esc(s.what)}</b>${n ? '' : ' · start and finish'}${s.where && s.where !== s.what ? ` · ${esc(s.where)}` : ''}${s.edge ? ' · from outside the crane zone' : ''}${s.items.some(i => i.held && i.now) ? ' <span class="held">work held</span>' : ''}</p>`
      + (s.items.length ? `<p class="gist">${gist(s)}</p>${ids(s) ? `<p class="ids">${ids(s)}</p>` : ''}<ul class="checks">${[...s.items].sort(checksInOrder).map(line).join('')}</ul>` : '') + '</div></li>';
    $('#stops').innerHTML = [start, ...stops].map(row).join('');
    $('#off').innerHTML = w.off.map(i => `<li>${chip(i.kind, i.id, isLate(i) ? 'late' : '')}<span class="t">${i.what ? `<b>${esc(i.what)}</b> · ` : ''}${esc(i.text)}${tail(i)}<span class="why">${esc(i.why)}</span></span></li>`).join('');
    const short = f => esc(f.title.split(',')[0]);
    $('#assumed').innerHTML = [`<li>Site offices: midway between T5 and the helipad, where their work area's record puts them.</li>`,
      ...zones.map(z => `<li>${chip('fleet', z.f.id)}<span class="t">${short(z.f)} ${z.said}. No-go: ${esc(z.reach)}; lifting today is assumed.</span></li>`),
      ...lay.map(l => `<li>${chip('laydown', l.id)}<span class="t">Laydown, ${esc(l.title)}, in use since ${dmy(l.from)}: the route keeps out of it.</span></li>`),
      ...(w.beyond.length ? [`<li>${esc(w.beyond.join(', '))}: looked at from the island's edge; walking out on them is not counted.</li>`] : []),
      `<li>The route keeps ${CLEAR} m outside each zone and laydown. Legs are straight: going round buildings is not counted.</li>`,
      `<li>Watch points: open safety records and field reports since ${dmy(shift(TODAY, -RECENT))}. Held work is walked when its piece is at work within ${LOOK} days.</li>`,
      `<li>Walking at ${PACE} km/h; time spent at the stops is not counted.</li>`].join('');
    $('#sum').innerHTML = `${dmy(TODAY)} · <b>${stops.length}</b> stops · route <b>${Math.round(w.metres).toLocaleString('en-CA')} m</b> · <b>${Math.round(w.minutes)}</b> min walking · <b>${zones.length}</b> modeled crane zones · <b>${lay.length}</b> laydown exclusions`;
    let sel = -1, at = [], W = 0;
    const draw = () => {
      W = Math.floor(box.clientWidth); const s = W / (F[1] - F[0]), H = Math.round((F[3] - F[2]) * s), X = x => ((x - F[0]) * s).toFixed(1), Y = y => ((F[3] - y) * s).toFixed(1);
      const rect = (r, cls) => `<rect class="${cls}" x="${X(r[0])}" y="${Y(r[3])}" width="${((r[1] - r[0]) * s).toFixed(1)}" height="${((r[3] - r[2]) * s).toFixed(1)}"/>`;
      const on = new Set(sel > 0 ? stops[sel - 1].cs.map(c => c.id) : []), all = [start, ...stops], RM = 11;
      const shape = (sh, cls) => Array.isArray(sh) ? rect(sh, cls) : `<line class="${cls} beam" x1="${X(sh.from[0])}" y1="${Y(sh.from[1])}" x2="${X(sh.to[0])}" y2="${Y(sh.to[1])}" stroke-width="${Math.max(1.5, sh.size * s).toFixed(1)}"/>`;
      // a label beside its circle or box (x, y its middle, rx, ry half its size, px): right, left, below or above, the first clear of the marks and the labels and boxes already placed
      const px = w.path.map(p => [(p[0] - F[0]) * s, (F[3] - p[1]) * s]), trail = px.slice(1).flatMap((b, i) => { const a = px[i], n = Math.ceil(dist(a, b) / 4); return Array.from({ length: n }, (_, j) => [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]) });
      const near = (b, q, r) => Math.hypot(Math.max(0, b[0] - q[0], q[0] - b[1]), Math.max(0, b[2] - q[1], q[1] - b[3])) - r, texts = [];
      const taken = [], clear = b => Math.min(...trail.map(q => near(b, q, 2))), rings = zones.map(z => [+X(z.x), +Y(z.y), z.r * s]);
      const gap = (b, x, y) => Math.min(...at.map(q => near(b, q, RM)), ...rings.filter(q => q[0] !== x || q[1] !== y).map(q => near(b, q, q[2])), ...taken.map(r => Math.hypot(Math.max(0, r[0] - b[1], b[0] - r[1]), Math.max(0, r[2] - b[3], b[2] - r[3]))));
      const label = (t, x, y, rx, ry) => { const tw = t.length * 6.5, dx = rx * 0.7 + 4, dy = ry * 0.7;
        const c = [[x + rx + 4, y + 4, 'start', x + rx + 4 + tw / 2], [x - rx - 4, y + 4, 'end', x - rx - 4 - tw / 2], [x, y + ry + 16, 'middle', x], [x, y - ry - 7, 'middle', x],
          [x + dx, y - dy - 4, 'start', x + dx + tw / 2], [x - dx, y - dy - 4, 'end', x - dx - tw / 2], [x + dx, y + dy + 12, 'start', x + dx + tw / 2], [x - dx, y + dy + 12, 'end', x - dx - tw / 2]]
        .map(([lx, ly, a, m]) => { const b = [m - tw / 2, m + tw / 2, ly - 11, ly + 2]; return [lx, ly, a, b, b[0] < 2 || b[1] > W - 2 || b[2] < 2 || b[3] > H - 2 ? -99 : gap(b, x, y), clear(b)] });
        // clear of the marks, the boxes and the other labels first; then of the route, else the one furthest from it
        const fit = c.filter(q => q[4] >= 4), best = fit.find(q => q[5] >= 4) ?? (fit.length ? fit : c).reduce((b, q) => (fit.length ? q[5] > b[5] : q[4] > b[4]) ? q : b); taken.push(best[3]);
        texts.push(`<text class="zl" x="${best[0].toFixed(1)}" y="${best[1].toFixed(1)}" style="text-anchor: ${best[2]}">${t}</text>`) };
      const bar = 100 * s, k = z => `<circle class="zone" cx="${X(z.x)}" cy="${Y(z.y)}" r="${(z.r * s).toFixed(1)}"/>`, lr = lay.map(l => [+X(l.box[0]), +X(l.box[1]), +Y(l.box[3]), +Y(l.box[2])]);
      // the marks where the stops are, nudged apart where two would touch
      at = all.map(t => [(t.p[0] - F[0]) * s, (F[3] - t.p[1]) * s]);
      for (let n = 0; n < 30; n++) at.forEach((a, i) => at.forEach((b, j) => { const d = dist(a, b), need = 2 * RM + 2; if (j <= i || d >= need) return;
        const u = d ? [(b[0] - a[0]) / d, (b[1] - a[1]) / d] : [1, 0], m = (need - d) / 2; at[i] = [a[0] - u[0] * m, a[1] - u[1] * m]; at[j] = [b[0] + u[0] * m, b[1] + u[1] * m]; a = at[i] }));
      // the labels: the laydown boxes kept clear, the zones' first, then the laydown's
      taken.push(...lr); zones.forEach((z, i) => label((z.f.title.match(/\b[A-Z]{2,}-\d+\b/) ?? [short(z.f)])[0], ...rings[i].slice(0, 2), rings[i][2], rings[i][2]));
      lr.forEach(r => label('Laydown', (r[0] + r[1]) / 2, (r[2] + r[3]) / 2, (r[1] - r[0]) / 2, (r[3] - r[2]) / 2));
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
      svg.innerHTML = `<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="hb" width="6" height="6"/><line class="hl" y2="6"/></pattern></defs>`
        + `<rect class="water" width="${W}" height="${H}"/>` + w.land.map(r => rect(r, 'land')).join('')
        + pieces.map(p => p.e.shapes.map(sh => shape(sh, `piece ${p.st}`)).join('')).join('') + lay.map(l => rect(l.box, 'lay')).join('') + zones.map(k).join('')
        + pieces.filter(p => on.has(p.c.id)).map(p => p.e.shapes.map(sh => shape(sh, `piece ${p.st} on`)).join('')).join('')   // the picked stop's pieces, over the zones
        + `<polyline class="halo" points="${w.path.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}"/><polyline class="route" points="${w.path.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>` + texts.join('')
        + all.map((t, i) => `<g class="mark${i === sel ? ' on' : ''}${i ? '' : ' start'}" transform="translate(${at[i][0].toFixed(1)},${at[i][1].toFixed(1)})">${i ? `<circle r="${RM}"/>` : `<rect x="-${RM}" y="-${RM}" width="${2 * RM}" height="${2 * RM}"/>`}<text y="4">${i || 'S'}</text></g>`).join('')
        + `<g class="scale" transform="translate(10,16)"><line x2="${bar.toFixed(1)}"/><text x="${(bar + 6).toFixed(1)}" y="4">100 m</text></g><g class="north" transform="translate(${W - 18},20)"><path d="M0 -12 L6 6 L0 2 L-6 6 Z"/><text y="18">N</text></g>`;
      svg.setAttribute('aria-label', `Plan of Harbour Island from above: ${stops.length} stops, the route ${Math.round(w.metres)} m, ${zones.length} crane zones, ${lay.length} laydown`);
    };
    const pick = (i, from) => { sel = sel === i ? -1 : i; draw(); document.querySelectorAll('#stops > li').forEach((li, j) => li.classList.toggle('on', j === sel));
      const li = document.querySelectorAll('#stops > li')[sel]; if (li && from === 'plan') { li.style.scrollMarginTop = '8px'; li.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) } };
    svg.addEventListener('click', e => { const b = svg.getBoundingClientRect(), k = b.width / W, p = [(e.clientX - b.left) / k, (e.clientY - b.top) / k]; let best = -1, bd = 24 / k;
      at.forEach((q, i) => { const d = dist(q, p); if (d < bd) { bd = d; best = i } }); if (best >= 0) pick(best, 'plan') });
    $('#stops').addEventListener('click', e => { const li = e.target.closest('li.stop'); if (li && !e.target.closest('a')) pick(+li.dataset.i, 'list') });
    $('#stops').addEventListener('keydown', e => { const li = e.target.closest('li.stop'); if (li && e.target === li && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(+li.dataset.i, 'list') } });
    let w0 = box.clientWidth; addEventListener('resize', () => { if (box.clientWidth !== w0) { w0 = box.clientWidth; draw() } });
    draw();
  } catch (e) { $('#sum').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
