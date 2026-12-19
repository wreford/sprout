// ROUNDS, today's walkdown on Harbour Island: the island's plan from above (the model's footprints, as 4D and Site draw
// them), the stops for today's walk, the no-go circles under today's crane lifts, and a route from the site offices round
// every stop and back that never enters a circle. A stop is a piece that work in progress today is placed at, or that an
// open item holds (the library's open-items, worked out ahead in 4d-kept.js). The records are the demonstration's own:
// demo.js's seed, the rows the lab's store is written from, never the visitor's.
import kept from './4d-kept.js';
import { seedRows, PROJECT } from '../demo/demo.js';
import { APPS, late } from '../demo/apps.js';

const TODAY = kept.rows.today, PACE = 4, CLEAR = 5, EDGE = 8, MERGE = 40;   // km/h; metres kept outside a zone; a stop's distance from a zone; stops nearer than this are one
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

export function records() {
  const all = {}; for (const [kind, , r] of seedRows(null)) if (r.project === PROJECT || r.id === PROJECT) (all[kind] ??= []).push(r);
  return all;
}

// the walk: the start, the stops in route order, what is not walked and why, the crane zones, the route and its length
export function walk(R = records(), open = kept.open) {
  const acts = new Map(R.activities.map(a => [a.id, a])), wbs = new Map(R.wbs.map(w => [w.id, w])), els = new Map(R['model-elements'].map(e => [e.element, e]));
  const root = PROJECT, land = R['model-elements'].find(e => e.id === LAND).shapes.map(box2), centre = mid(bbox(land));
  const up = id => { const out = []; for (let w = wbs.get(id); w && w.id !== root; w = wbs.get(w.parent)) out.push(w); return out };
  const top = id => up(id).at(-1), going = a => a && a.start <= TODAY && a.finish >= TODAY && +a.pct < 100;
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
  const [m1, m2] = BETWEEN.map(id => mid(bbox(R['model-elements'].find(e => e.id === id).shapes.map(box2))));
  const places = new Map(), off = [], start = { p: [(m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2], what: 'Site offices', items: [] };
  const put = (aid, item) => {
    const a = acts.get(aid); if (!a) return;
    if (up(a.wbs).some(w => w.id === START)) return start.items.push(item);
    const pl = placeOf(a); if (!pl) return off.some(o => o.id === item.id) || off.push({ ...item, why: 'No piece in the model yet' });
    const key = pl.cs.map(c => c.id).sort().join(' ');
    if (!places.has(key)) places.set(key, { ...spot(pl.cs), what: pl.cs.length > 2 && pl.node ? pl.node.name : pl.cs.map(c => c.part).join(', '), where: top(pl.cs[0].wbs)?.name ?? '', cs: pl.cs, items: [] });
    const s = places.get(key);
    if (s.off) return off.some(o => o.id === item.id) || off.push({ ...item, why: s.off, what: s.what });
    if (!s.items.some(i => i.id === item.id)) s.items.push(item);
  };
  for (const o of open) for (const h of o.holds) put(h, { kind: o.kind, id: o.id, text: o.title, held: o });
  for (const f of R.safety.filter(f => f.status === 'Open')) for (const h of links(f.links)) put(h, { kind: 'safety', id: f.id, text: f.title, watch: f });
  for (const a of R.activities.filter(going)) put(a.id, { kind: 'activities', id: a.id, text: a.name, pct: +a.pct });
  const stops = [];
  for (const s of places.values()) { if (s.off || !s.items.length) continue; const near = stops.find(t => dist(t.p, s.p) < MERGE);
    if (!near) { stops.push({ ...s, cs: [...s.cs] }); continue }
    if (!s.cs.every(c => near.cs.includes(c))) { near.what += ', ' + s.what; near.cs.push(...s.cs) } near.items.push(...s.items.filter(i => !near.items.some(j => j.id === i.id))) }

  // today's crane lifts: a crane on site today working an activity in progress; its reach from its record; where it stands is assumed
  const zones = (R.fleet ?? []).filter(f => f.kind === 'Crane' && f.status === 'On site' && f.since <= TODAY && (!f.until || f.until >= TODAY)).flatMap(f => {
    const a = links(f.links).map(id => acts.get(id)).find(going), pl = a && placeOf(a), r = +(String(f.size).match(/(?:jib|at)\s+([\d.]+)\s*m\b/i) || [])[1];
    if (!pl || !r) return [];
    const shapes = shapesOf(pl.cs), on = clip(shapes), name = pl.cs.map(c => c.part).join(', ');
    if (area(on) >= area(shapes) / 2) { const c = mid(bbox(on)); return [{ f, x: c[0], y: c[1], r, said: `stands at the middle of ${name}` }] }
    const q = nearest([shapes.reduce((b, s) => area([s]) > area([b]) ? s : b)], centre), u = unit([q[0] - centre[0], q[1] - centre[1]]);   // on the water
    return [{ f, x: q[0] + u[0] * r, y: q[1] + u[1] * r, r, said: `works on the water, at the island end of ${name}` }];
  });

  // the route: straight legs, and round a zone (tangent, arc, tangent) where a leg would cross it
  const leg = (a, b, depth = 0) => {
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
  return { start, stops: ordered, off, zones, path, metres, minutes: metres / (PACE * 1000 / 60), land, R, acts };
}

// the page: the plan (SVG, the kit's colours by class, so dark mode holds), the stops as rows; a tap on either picks the other
export function show() {
  const $ = s => document.querySelector(s), svg = $('#plan'), box = svg.parentElement;
  try {
    const w = walk(), { R, acts, start, stops, zones } = w, F = [-465, 465, -315, 375];   // the frame, site metres: the island and the water to its north
    const state = c => { const a = acts.get(c.activity); return !a || a.start > TODAY ? 'later' : +a.pct >= 100 ? 'built' : 'going' };
    const pieces = R.components.map(c => ({ c, e: R['model-elements'].find(e => e.element === c.name), st: state(c) })).filter(p => p.e && p.e.id !== LAND);
    const chip = (kind, id) => { const app = APPS.find(a => a.data === kind); return app ? `<a class="chip" href="../apps/${app.id}.html?show=${encodeURIComponent(id)}"><span>${esc(id)}</span></a>` : `<span class="chip"><span>${esc(id)}</span></span>` };
    const tail = i => i.held ? ` <span class="st${late({ due: i.held.date, status: i.held.status }) ? ' late' : ''}">${esc(i.held.status)}${i.held.date ? ', due ' + dmy(i.held.date) : ''}</span>`
      : i.watch ? ` <span class="st">${esc(i.watch.status)} since ${dmy(i.watch.on)}</span>` : ` <span class="pc">${i.pct}%</span>`;
    const line = i => `<li>${chip(i.kind, i.id)}<span class="t">${i.watch ? '<b>Watch:</b> ' : ''}${esc(i.text)}${tail(i)}</span></li>`;
    const row = (s, n) => `<li class="stop" data-i="${n}" tabindex="0"><b class="n">${n ? n : 'S'}</b><div><p class="what"><b>${esc(s.what)}</b>${n ? '' : ' · start and finish'}${s.where && s.where !== s.what ? ` · ${esc(s.where)}` : ''}${s.edge ? ' · from outside the crane zone' : ''}${s.items.some(i => i.held) ? ' <span class="held">work held</span>' : ''}</p><ul class="checks">${s.items.map(line).join('')}</ul></div></li>`;
    $('#stops').innerHTML = [start, ...stops].map(row).join('');
    $('#off').innerHTML = w.off.map(i => `<li>${chip(i.kind, i.id)}<span class="t">${i.what ? `<b>${esc(i.what)}</b> · ` : ''}${esc(i.text)}${tail(i)} <span class="st">${esc(i.why)}</span></span></li>`).join('');
    const short = f => esc(f.title.split(',')[0]);
    $('#assumed').innerHTML = [`<li>Site offices: midway between T5 and the helipad, where their work area's record puts them.</li>`,
      ...zones.map(z => `<li>${chip('fleet', z.f.id)}<span class="t">${short(z.f)} ${z.said}. No-go: its reach, ${z.r} m, the whole circle.</span></li>`),
      `<li>The route keeps ${CLEAR} m outside each zone. Legs are straight: going round buildings is not counted.</li>`,
      `<li>Walking at ${PACE} km/h; time spent at the stops is not counted.</li>`].join('');
    $('#sum').innerHTML = `${dmy(TODAY)} · <b>${stops.length}</b> stops · route <b>${Math.round(w.metres).toLocaleString('en-CA')} m</b> · <b>${Math.round(w.minutes)}</b> min walking · <b>${zones.length}</b> crane zones kept clear`;
    let sel = -1;
    const draw = () => {
      const W = Math.floor(box.clientWidth), s = W / (F[1] - F[0]), H = Math.round((F[3] - F[2]) * s), X = x => ((x - F[0]) * s).toFixed(1), Y = y => ((F[3] - y) * s).toFixed(1);
      const rect = (r, cls) => `<rect class="${cls}" x="${X(r[0])}" y="${Y(r[3])}" width="${((r[1] - r[0]) * s).toFixed(1)}" height="${((r[3] - r[2]) * s).toFixed(1)}"/>`;
      const on = new Set(sel > 0 ? stops[sel - 1].cs.map(c => c.id) : []), all = [start, ...stops];
      const shape = (sh, cls) => Array.isArray(sh) ? rect(sh, cls) : `<line class="${cls} beam" x1="${X(sh.from[0])}" y1="${Y(sh.from[1])}" x2="${X(sh.to[0])}" y2="${Y(sh.to[1])}" stroke-width="${Math.max(1.5, sh.size * s).toFixed(1)}"/>`;
      const bar = 100 * s, k = (z, i) => `<circle class="zone" cx="${X(z.x)}" cy="${Y(z.y)}" r="${(z.r * s).toFixed(1)}"/><text class="zl" x="${(+X(z.x) + z.r * s + 4).toFixed(1)}" y="${(+Y(z.y) + 4).toFixed(1)}">${short(z.f)}</text>`;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
      svg.innerHTML = `<rect class="water" width="${W}" height="${H}"/>` + w.land.map(r => rect(r, 'land')).join('')
        + pieces.map(p => p.e.shapes.map(sh => shape(sh, `piece ${p.st}${on.has(p.c.id) ? ' on' : ''}`)).join('')).join('') + zones.map(k).join('')
        + `<polyline class="halo" points="${w.path.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}"/><polyline class="route" points="${w.path.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>`
        + all.map((t, i) => `<g class="mark${i === sel ? ' on' : ''}${i ? '' : ' start'}" transform="translate(${X(t.p[0])},${Y(t.p[1])})">${i ? '<circle r="10"/>' : '<rect x="-10" y="-10" width="20" height="20"/>'}<text y="4">${i || 'S'}</text></g>`).join('')
        + `<g class="scale" transform="translate(10,16)"><line x2="${bar.toFixed(1)}"/><text x="${(bar + 6).toFixed(1)}" y="4">100 m</text></g><g class="north" transform="translate(${W - 18},20)"><path d="M0 -12 L6 6 L0 2 L-6 6 Z"/><text y="18">N</text></g>`;
      svg.setAttribute('aria-label', `Plan of Harbour Island from above: ${stops.length} stops, the route ${Math.round(w.metres)} m, ${zones.length} crane zones`);
    };
    const pick = (i, from) => { sel = sel === i ? -1 : i; draw(); document.querySelectorAll('#stops > li').forEach((li, j) => li.classList.toggle('on', j === sel));
      const li = document.querySelectorAll('#stops > li')[sel]; if (li && from === 'plan') { li.style.scrollMarginTop = (matchMedia('(min-width: 900px)').matches ? 0 : $('.map').offsetHeight) + 8 + 'px'; li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) } };
    svg.addEventListener('click', e => { const b = svg.getBoundingClientRect(), W = b.width, s = W / (F[1] - F[0]); let best = -1, bd = 24;
      [start, ...stops].forEach((t, i) => { const d = Math.hypot((t.p[0] - F[0]) * s - (e.clientX - b.left), (F[3] - t.p[1]) * s - (e.clientY - b.top)); if (d < bd) { bd = d; best = i } }); if (best >= 0) pick(best, 'plan') });
    $('#stops').addEventListener('click', e => { const li = e.target.closest('li.stop'); if (li && !e.target.closest('a')) pick(+li.dataset.i, 'list') });
    $('#stops').addEventListener('keydown', e => { const li = e.target.closest('li.stop'); if (li && e.target === li && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(+li.dataset.i, 'list') } });
    let w0 = box.clientWidth; addEventListener('resize', () => { if (box.clientWidth !== w0) { w0 = box.clientWidth; draw() } });
    draw();
  } catch (e) { $('#sum').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
