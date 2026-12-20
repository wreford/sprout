// STKY³: where a day's work on Harbour Island can hurt someone, from the demonstration's own records (demo.js's fresh
// copy, never the visitor's store). Each exposure is scored probability × severity × irreversibility, 1 to 3 each; the plan
// shades each piece by its highest score, red only where a high one has no control recorded. Nothing is written.
import { freshCompact as fresh, PROJECT } from '../demo/demo.js';
import { TODAY } from '../demo/data.js';
import { APPS } from '../demo/apps.js';
import { localOf } from '../../engine/geo.js';

// hazard kinds: what, severity, irreversibility, the control the page proposes (assumed, plain), what a record's title
// must say to count as a control for it, and the procedure the proposal names
const HAZ = {
  height: ['Fall from height', 3, 3, 'A JSA signed each shift: guardrails or nets at every open edge, harnesses tied off above 3 m, a rescue plan.', /fall|height|guardrail|scaffold/i],
  water: ['Fall into the water', 3, 3, 'Life jackets on deck, a rescue boat on watch while the crew is out, a JSA signed each shift.', /life jacket|rescue boat|over water/i],
  load: ['Struck by a suspended load', 3, 3, 'A lift plan under the critical lift procedure and an exclusion zone under the hook while it swings.', /lift|crane|hoist|rigging|power line/i, 'procedure-03'],
  confined: ['Trapped or flooded in a confined space', 3, 3, 'An entry permit for each passage: gas tests, an attendant at the hatch, a rescue plan.', /entry|confined|gas test/i],
  electrical: ['Electric shock', 3, 3, 'A written isolation and lockout before anyone works on a live circuit.', /electri|isolation|lockout|power line/i],
  struck: ['Struck by equipment or material', 2, 2, 'Marked lanes for forklifts and rigs, loads strapped, a spotter on every lift off the forks.', /traffic|forklift|spotter/i],
  stairs: ['Fall on a stair', 2, 2, 'Tag the stair out and fix the handrail before the next shift.', /stair|handrail/i],
  noise: ['Hearing loss from pile driving', 1, 3, 'A hearing protection zone around the pile driver, signed at its edge.', /hearing|noise/i],
  minor: ['Cuts, slips and strains', 1, 1, 'Cut-resistant gloves for rail and sheet work, and a toolbox talk.', /toolbox|glove/i],
};
const EDGE_FIX = 'Life rings every 50 m along these stretches of the seawall and a barrier where work comes within 2 m of the edge.';
const UNDONE = ['', 'heals fully', 'heals, with time off', 'cannot be undone'];
// the hazard kind from the crew and the work (a template); a report's from its title
const WORK = [[/^marine/, 'water'], [/^tunnel/, 'confined'], [/^glaziers/, 'height'], [/^riggers/, 'load'], [/^electricians/, 'electrical'],
  [/driven piles/, 'noise'], [/^(piling|mechanical)/, 'struck'], [/^(concrete|building trades)/, 'height']];
const SAID = [[/handrail|stair|nosing/i, 'stairs'], [/gangway|pontoon|water/i, 'water'], [/screen|edge|guard|level \d/i, 'height'], [/\bcut\b/i, 'minor']];
const INDOOR = /^(electricians|mechanical|finishing)/;   // crews taken to work indoors, away from the seawall (assumed)
const kindOf = (table, text, none) => (table.find(([re]) => re.test(text)) ?? [, none])[1];
// where work without a model piece of its own happens: by its name, then its WBS's names
const AT = [[/cross-passage/i, () => ['hi-tunnel-tube']], [/dry dock/i, () => []], [/T(\d) to T(\d)/, m => Array.from({ length: m[2] - m[1] + 1 }, (_, i) => 'hi-tower-t' + (+m[1] + i))],
  [/\bT(\d)\b/, m => ['hi-tower-t' + m[1]]], [/membrane|wastewater/i, () => ['hi-wastewater-plant']], [/solar/i, () => ['hi-solar-field']],
  [/pier|fender|pontoon|gangway/i, () => ['hi-ferry-piers']], [/site offices/i, () => ['offices']], [/terminal/i, () => ['hi-marine-terminal']]];
const LABEL = { 'hi-tunnel-portal': 'Portal', 'hi-marine-terminal': 'Terminal', 'hi-ferry-piers': 'Piers', 'hi-wastewater-plant': 'Plant', 'hi-solar-field': 'Solar' };
const TOP = 470, X0 = -470, X1 = 715, Y0 = -320, NEAR = 50, KIND_WORD = { permits: 'permit', sops: 'procedure', submittals: 'lift plan' };
const links = r => String(r?.links ?? '').split(',').map(s => s.trim()).filter(Boolean);
const days = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5, plus = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const dmy = d => d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inBox = (b, x, y) => x >= b[0] && x <= b[1] && y >= b[2] && y <= b[3];
const boxDist = (b, x, y) => Math.hypot(Math.max(b[0] - x, 0, x - b[1]), Math.max(b[2] - y, 0, y - b[3]));
const area = c => c.box ? (c.box[1] - c.box[0]) * (c.box[3] - c.box[2]) : c.circle ? Math.PI * c.circle[2] ** 2 : 1e9;
const centre = b => [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2];

// the island: its pieces and zones as cells, the seawall as points every 5 m, and each activity's place
export function island(R) {
  const els = R['model-elements'].filter(e => e.project === PROJECT), wbs = new Map(R.wbs.map(w => [w.id, w])), cells = new Map();
  const skip = /^(Harbour|Shoreline|Reclaimed Island|Seawall)</, fill = els.find(e => /^Reclaimed Island</.test(e.element));
  for (const e of els) if (!skip.test(e.element)) { const name = e.element.replace(/<\d+>$/, ''); cells.set(e.id, { id: e.id, name, label: LABEL[e.id] ?? name.replace(/^Tower /, ''), box: e.box.slice(0, 4), act: R.components.find(c => c.name === e.element)?.activity }) }
  const tube = cells.get('hi-tunnel-tube'); if (tube) Object.assign(tube, { name: 'Tunnel trench', label: 'Trench', box: [tube.box[0], tube.box[1], 300, TOP], shore: (els.find(e => e.id === 'hi-tunnel-tube').box[3] - 300) / 1000 });
  const t5 = centre(cells.get('hi-tower-t5').box), pad = centre(cells.get('hi-helipad').box), o = [(t5[0] + pad[0]) / 2, (t5[1] + pad[1]) / 2];
  cells.set('offices', { id: 'offices', name: 'Site offices', label: 'Offices', box: [o[0] - 25, o[0] + 25, o[1] - 20, o[1] + 20] });
  for (const l of R.laydown.filter(l => l.project === PROJECT)) cells.set(l.id, { id: l.id, name: 'Laydown: ' + l.title.split(':')[0], label: 'Laydown', box: l.box });
  // the seawall: the fill's nested rectangles (centred), walked round from the top
  const rs = fill.shapes.map(s => [s[1], s[3]]).sort((a, b) => a[0] - b[0]), q = rs.flatMap(([w, h], i) => i + 1 < rs.length ? [[w, h], [w, rs[i + 1][1]]] : [[w, h]]);
  const right = [...q, ...q.slice().reverse().map(([x, y]) => [x, -y])], ring = [...right, ...right.slice().reverse().map(([x, y]) => [-x, y])];
  const wall = ring.flatMap((p, i) => { const r = ring[(i + 1) % ring.length], n = Math.max(1, Math.ceil(Math.hypot(r[0] - p[0], r[1] - p[1]) / 5));
    return Array.from({ length: n }, (_, j) => [p[0] + (r[0] - p[0]) * j / n, p[1] + (r[1] - p[1]) * j / n]) });
  const place = a => { const c = R.components.find(c => c.activity === a.id), e = c && els.find(e => e.element === c.name);
    if (e && cells.has(e.id)) return [e.id];
    const names = [a.name]; for (let w = wbs.get(a.wbs); w; w = wbs.get(w.parent)) names.push(w.name);
    for (const t of names) for (const [re, f] of AT) { const m = t.match(re); if (m) return f(m) } return [] };
  return { cells, fill, place, wall };
}

// the exposures on a day: the work under way, the cranes while the work they serve runs, the laydown, the water's edge,
// and the open hazards no work there already carries; each scored, with the controls linked to it that fit its hazard
export function exposures(R, I, day) {
  const site = R['model-sites'].find(s => s.project === PROJECT), pm = R.projects.find(p => p.id === PROJECT)?.pm, mine = r => r.project === PROJECT;
  const acts = R.activities.filter(a => mine(a) && a.crew && a.start <= day && day <= a.finish), list = [];
  const reports = [...R.safety.filter(s => mine(s) && s.on <= day && (s.status === 'Open' || days(s.on, day) <= 30)).map(s => ({ kind: 'safety', rec: s, open: s.status === 'Open', hazard: kindOf(SAID, s.title, 'struck'),
      cells: links(s).flatMap(id => { const a = R.activities.find(a => a.id === id); return a ? I.place(a) : [] }) })),
    ...R['field-reports'].filter(f => mine(f) && /^(hazard|near-miss)$/.test(f.type) && f.at.slice(0, 10) <= day && (f.type === 'hazard' || days(f.at.slice(0, 10), day) <= 30)).map(f => {
      const [x, z] = f.fix ? localOf(site, f.fix.latitude, f.fix.longitude).map(v => v / 1000) : [], at = f.fix && [...I.cells.values()].filter(c => c.box && inBox(c.box, x, -z)).sort((a, b) => area(a) - area(b));
      return { kind: 'field-reports', rec: f, open: f.type === 'hazard', hazard: kindOf(SAID, f.title, 'struck'), cells: f.about?.length ? f.about.map(a => 'hi-' + a.element).filter(id => I.cells.has(id)) : at?.length ? [at[0].id] : [] } })];
  const add = e => list.push({ recs: [], near: e.cells, ...e });
  for (const a of acts) add({ key: a.id, act: a, kind: kindOf(WORK, `${a.crew}: ${a.name.toLowerCase()}`, 'minor'), work: a.name, cells: I.place(a), size: a.size, who: a.owner, src: [a], recs: [['activities', a.id]] });
  for (const f of R.fleet.filter(f => mine(f) && f.kind === 'Crane' && f.status === 'On site' && f.since <= day && day <= (f.until ?? day))) {
    const a = acts.find(a => links(f).includes(a.id)), piece = a && I.cells.get(I.place(a)[0]); if (!piece) continue;   // a crane counts only while the work it serves runs
    const jib = f.size.match(/Jib (\d+) m/), r = +(jib ?? f.size.match(/at (\d+) m/) ?? [0, 0])[1], b = piece.box;
    I.cells.set(f.id, jib ? { id: f.id, name: f.title.split(',')[0] + "'s reach", circle: [...centre(b), r] } : { id: f.id, name: f.title.split(',')[0] + "'s reach", box: [b[0] - r, b[1] + r, b[2], b[3]] });
    add({ key: f.id, kind: 'load', work: f.title, cells: [f.id], near: [f.id, piece.id], size: a.size, who: a.owner, src: [f, a], recs: [['fleet', f.id], ['activities', a.id]] });
  }
  for (const l of R.laydown.filter(l => mine(l) && l.from <= day && day <= l.until)) add({ key: l.id, kind: 'struck', work: l.title, cells: [l.id], size: 0, who: pm, src: [l], recs: [['laydown', l.id]] });
  // the water's edge: outdoor crews on the island whose footprint comes within NEAR of the seawall, and only those stretches
  const boxes = e => e.cells.map(id => I.cells.get(id).box).filter(b => b && inBox(I.fill.box, ...centre(b)));
  const near = list.filter(e => e.act && e.kind !== 'water' && !INDOOR.test(e.act.crew) && boxes(e).some(b => I.wall.some(p => boxDist(b, ...p) <= NEAR)));
  const on = I.wall.map(p => near.some(e => boxes(e).some(b => boxDist(b, ...p) <= NEAR))), runs = [];
  on.forEach((v, i) => { if (v) (on[i - 1] ? runs.at(-1) : runs[runs.push([]) - 1]).push(I.wall[i]) });
  if (runs.length > 1 && on[0] && on.at(-1)) runs[0].unshift(...runs.pop());
  I.cells.set('edge', { id: 'edge', name: "The water's edge", runs });
  if (near.length) add({ key: 'edge', kind: 'water', work: `${near.length} outdoor crews within ${NEAR} m of the seawall`, cells: ['edge'], size: near.reduce((n, e) => n + e.size, 0), who: pm, src: near.map(e => e.act),
    recs: near.map(e => ['activities', e.act.id]), parts: near.map(e => `${e.act.name.split(':')[0]} ${e.size}`), fix: EDGE_FIX });
  for (const r of reports.filter(r => r.open)) {   // an open report joins the work at its place with the same hazard, else stands alone
    const kind = r.hazard, host = list.find(e => e.kind === kind && e.cells.some(c => r.cells.includes(c)));
    if (host) continue;
    const there = list.filter(e => e.act && e.cells.some(c => r.cells.includes(c)));
    add({ key: r.rec.id, kind, work: r.rec.title, cells: r.cells, size: there.reduce((n, e) => n + e.size, 0), who: there[0]?.who ?? pm, src: [r.rec], recs: [] });
  }
  const controls = [...R.permits.filter(p => mine(p) && p.status === 'Issued' && (p.issued ?? '') <= day && (!p.expires || day <= p.expires)).map(r => ['permits', r]),
    ...R.submittals.filter(s => mine(s) && /^Approved/.test(s.status) && /^procedure-/.test(s.spec ?? '')).map(r => ['submittals', r]), ...R.sops.map(r => ['sops', r])];
  for (const e of list) {
    const ids = e.src.map(r => r.id), tied = r => links(r).some(id => ids.includes(id)) || e.src.some(s => links(s).includes(r.id));
    const viaLesson = new Set(R.lessons.filter(l => mine(l) && l.category === 'Safety' && links(l).some(id => ids.includes(id))).flatMap(links));
    const [what, s, rv, fix, fits] = HAZ[e.kind], linked = controls.filter(([k, r]) => tied(r) || k === 'sops' && viaLesson.has(r.id));
    e.controls = linked.filter(([, r]) => fits.test(r.title)); e.related = linked.filter(c => !e.controls.includes(c));
    e.reports = reports.filter(r => e.act && links(r.rec).includes(e.act.id) || r.hazard === e.kind && r.cells.some(c => e.near.includes(c)));
    for (const r of e.reports) if (!e.recs.some(([, id]) => id === r.rec.id)) e.recs.push([r.kind, r.rec.id]);
    Object.assign(e, { what, s, r: rv, fix: e.fix ?? fix, ref: e.fix ? null : HAZ[e.kind][5], p: Math.min(3, 1 + (e.size >= 30) + (e.size >= 100) + (e.reports.length > 0)) });
    e.score = e.p * e.s * e.r;
  }
  return list.sort((a, b) => b.score - a.score || !!a.controls.length - !!b.controls.length || a.work.localeCompare(b.work));
}

const title = (R, kind, id) => (R[kind]?.find(r => r.id === id) ?? {}).title ?? (R[kind]?.find(r => r.id === id) ?? {}).name ?? '';
const chip = (R, kind, id) => { const app = kind === 'laydown' ? 'site.html' : APPS.find(a => a.data === kind) && `${APPS.find(a => a.data === kind).id}.html?show=${encodeURIComponent(id)}`, t = esc(title(R, kind, id));
  return app ? `<a class="id" href="../apps/${app}" title="${t}"><span>${esc(id)}</span></a>` : `<span class="id" title="${t}"><span>${esc(id)}</span></span>` };   // Site shows the laydown on its map

export async function show() {
  const $ = s => document.querySelector(s), canvas = $('#plan'), g = canvas.getContext('2d'), narrow = matchMedia('(max-width: 899px)');
  const tok = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  try {
    const R = fresh(), I = island(R), applied = new Set(), asked = new Set();
    const all = Array.from({ length: 15 }, (_, k) => exposures(R, I, plus(TODAY, k))), base = all[0], sig = l => l.map(e => e.key + e.score).join();
    let day = TODAY, list = [], sel = null, geo = null;   // sel: { key } for a row, { cell } for a piece
    const red = e => e.score >= 18 && !e.controls.length;
    const at = id => list.filter(e => e.cells.includes(id)), t = s => Math.log(s) / Math.log(27);
    const lit = e => sel && (sel.key ? sel.key === e.key : e.cells.includes(sel.cell));
    const where = e => { const n = e.cells.map(id => I.cells.get(id)), short = c => c.label ?? c.name.replace(/^Tower /, '');
      return !n.length ? (/dry dock/i.test(e.work) ? 'Dry dock, off the island' : 'Across the island') : n.length > 2 ? `Towers ${short(n[0])} to ${short(n.at(-1))}` : n.map(c => c.name).join(', ') };
    const place = e => e.cells.length ? 'at ' + where(e).replace(/^(The |Tunnel trench|Site offices|Floating|Laydown)/, m => m === 'The ' ? 'the ' : 'the ' + m.toLowerCase()) : /^D/.test(where(e)) ? 'in the dry dock, off the island' : 'across the island';
    const draw = () => {
      const w = canvas.clientWidth, h = Math.round(w * (TOP - Y0) / (X1 - X0)), dpr = devicePixelRatio || 1, k = w / (X1 - X0);
      canvas.style.height = h + 'px'; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const P = (x, y) => [(x - X0) * k, (TOP - y) * k], path = c => { g.beginPath();
        if (c.box) { const [a, b] = P(c.box[0], c.box[3]); g.rect(a, b, (c.box[1] - c.box[0]) * k, (c.box[3] - c.box[2]) * k) }
        else if (c.circle) { const [a, b] = P(c.circle[0], c.circle[1]); g.arc(a, b, c.circle[2] * k, 0, 2 * Math.PI) }
        else for (const run of c.runs) run.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...P(...p))) };
      geo = { k, w, h };
      g.fillStyle = tok('--bg'); g.fillRect(0, 0, w, h);
      g.fillStyle = tok('--soft'); for (const s of I.fill.shapes) { path({ box: s }); g.fill() }
      const shown = new Set(list.flatMap(e => e.cells));
      g.lineWidth = 1; g.strokeStyle = tok('--line'); for (const c of I.cells.values()) if (c.act && !shown.has(c.id) && (c.shore || inBox(I.fill.box, ...centre(c.box))) && R.activities.find(a => a.id === c.act)?.start <= day) { path(c); g.stroke() }   // built or under way, on the island
      const font = n => `${n} ${tok('--fs-1')} ${getComputedStyle(document.body).fontFamily}`;
      const cells = [...shown].map(id => I.cells.get(id)).sort((a, b) => area(b) - area(a));
      for (const c of cells) {
        const es = at(c.id), top = es[0], hot = es.some(red), zone = c.circle || c.id.startsWith('fleet'), tried = es.some(e => applied.has(e.key));
        if (c.runs) { path(c); g.lineWidth = 6; g.lineCap = 'round'; g.strokeStyle = hot ? tok('--late') : tok('--risk'); g.globalAlpha = hot ? 1 : 0.3 + 0.7 * t(top.score); g.setLineDash(tried ? [8, 6] : []); g.stroke(); g.globalAlpha = 1; g.setLineDash([]); continue }
        path(c); g.globalAlpha = zone ? 0.35 : 1;
        if (hot) { g.fillStyle = tok('--late'); g.fill() } else { g.fillStyle = tok('--risk-tint'); g.fill(); g.globalAlpha *= t(top.score); g.fillStyle = tok('--risk'); g.fill() }
        g.globalAlpha = 1; g.lineWidth = zone || tried ? 2 : 1; g.setLineDash(tried ? [4, 3] : zone ? [6, 4] : []);
        g.strokeStyle = tried ? tok('--ink') : zone ? (hot ? tok('--late') : tok('--risk')) : tok('--panel'); g.stroke(); g.setLineDash([]);
      }
      g.font = font(700); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      const taken = [], free = (x, y, tw) => { const r = [x - tw / 2 - 2, y - 8, tw + 4, 16];   // a label's box, if it is on the canvas and clear of the others
        if (r[0] < 0 || r[0] + r[2] > w || r[1] < 0 || r[1] + r[3] > h || taken.some(q => r[0] < q[0] + q[2] && q[0] < r[0] + r[2] && r[1] < q[1] + q[3] && q[1] < r[1] + r[3])) return false;
        taken.push(r); return true };
      for (const c of cells) if (!c.runs) {   // a chip where a control is recorded and nothing there is red
        const ctl = at(c.id).find(e => e.controls.length);
        if (ctl && !at(c.id).some(red)) { const word = KIND_WORD[ctl.controls[0][0]], tw = g.measureText(word).width + 10, [x, y] = c.box ? P(c.box[1], c.box[3]) : P(c.circle[0] + c.circle[2] * 0.7, c.circle[1] + c.circle[2] * 0.7), bx = Math.min(x + 2, w - tw - 2), by = Math.max(y - 18, 2);
          taken.push([bx, by, tw, 16]); g.fillStyle = tok('--act-tint'); g.beginPath(); g.roundRect(bx, by, tw, 16, 8); g.fill(); g.fillStyle = tok('--act'); g.fillText(word, bx + tw / 2, by + 8) }
      }
      const tube = I.cells.get('hi-tunnel-tube'); if (tube?.shore) { const s = `to the shore, ${tube.shore.toFixed(1)} km`, x = P(tube.box[0] - 45, 0)[0], tw = g.measureText(s).width;
        taken.push([x - tw, 4, tw, 18]); g.font = font(400); g.textAlign = 'right'; g.fillStyle = tok('--mut'); g.fillText(s, x, 13); g.font = font(700); g.textAlign = 'center' }
      const label = (c, x, y) => { g.lineWidth = 3; g.strokeStyle = tok('--bg'); g.strokeText(c.label, x, y); g.fillStyle = tok('--ink'); g.fillText(c.label, x, y) };
      const named = cells.filter(c => c.box && c.label), fits = c => g.measureText(c.label).width <= (c.box[1] - c.box[0]) * k + 10;
      for (const c of named.filter(fits)) { const [x, y] = P(...centre(c.box)); if (free(x, y, g.measureText(c.label).width)) label(c, x, y) }
      for (const c of named.filter(c => !fits(c))) {   // too small for its name: beside it (a tall one), or above or below
        const [x, y] = P(...centre(c.box)), tw = g.measureText(c.label).width, [l, t] = P(c.box[0], c.box[3]), [r, b] = P(c.box[1], c.box[2]);
        const sides = [[r + tw / 2 + 4, y], [l - tw / 2 - 4, y]], ends = [[x, t - 10], [x, b + 10]];
        const spot = (b - t > r - l ? [...sides, ...ends] : [...ends, ...sides]).find(([sx, sy]) => free(sx, sy, tw)); if (spot) label(c, ...spot) }
      g.lineWidth = 3; g.strokeStyle = tok('--act');
      for (const id of new Set(list.filter(lit).flatMap(e => sel.cell ? [sel.cell] : e.cells))) { path(I.cells.get(id)); g.stroke() }
    };
    const row = e => {
      const open = sel?.key === e.key, no = !e.controls.length, idea = asked.has(e.key) || applied.has(e.key), words = cs => cs.map(([k, r]) => chip(R, k, r.id)).join(' ');
      const why = `<abbr title="probability">P</abbr>${e.p}: ${e.size ? e.size.toLocaleString('en-CA') + ' people' + (e.parts ? ` (${e.parts.join(', ')})` : '') : 'no crew recorded'}${e.reports.length ? `, ${e.reports.length} report${e.reports.length > 1 ? 's' : ''} there` : ''} · <abbr title="severity">S</abbr>${e.s} · <abbr title="irreversibility">I</abbr>${e.r}: ${UNDONE[e.r]}`;
      const fix = esc(e.fix).replace('JSA', '<abbr title="job safety analysis">JSA</abbr>');
      const state = no ? `<span class="${red(e) ? 'no' : ''}">no control recorded</span>${applied.has(e.key) ? ', a suggestion applied here' : ''}` : 'control: ' + [...new Set(e.controls.map(([k]) => KIND_WORD[k]))].join(', ');
      return `<li class="${open ? 'on' : lit(e) ? 'lit' : ''}" data-key="${esc(e.key)}"><button class="sel" aria-expanded="${open}"><span class="sc${red(e) ? ' red' : ''}" style="--t: ${Math.round(100 * t(e.score))}%">${e.score}</span>`
        + `<span class="what">${esc(e.what)} · ${esc(where(e))}</span><span class="work">${esc(e.work)} · ${state}</span></button>`
        + (!open ? '' : `<div class="more"><p>${why}</p>${e.recs.length ? `<p class="ids">Records: ${e.recs.map(([k, id]) => chip(R, k, id)).join(' ')}</p>` : ''}`
          + `<p class="${no ? '' : 'ids'}">${no ? `No control recorded. ${esc(e.who)} could add one. <button class="k-btn quiet ask" aria-expanded="${idea}">Suggest a control</button>` : 'Control: ' + words(e.controls)}</p>`
          + (e.related.length ? `<p class="ids">Related, not a control for this hazard: ${words(e.related)}</p>` : '')
          + (no && idea ? `<div class="idea"><p>${applied.has(e.key) ? '<b>Applied by you on this page.</b> Nothing is saved: record it to make it count.' : '<b>Proposed:</b> ' + fix}</p>${e.ref && !applied.has(e.key) ? chip(R, 'sops', e.ref) : ''}<button class="k-btn apply">${applied.has(e.key) ? 'Undo' : 'Apply on this page'}</button></div>` : '') + '</div>')
        + '</li>';
    };
    const change = () => {   // what the day changes against today, so a step that changes little still reads
      const k = days(TODAY, day), j = all.findIndex((l, i) => i > k && sig(l) !== sig(all[k])), next = j > 0 ? ` Next change: ${dmy(plus(TODAY, j))}.` : '';
      if (!k) return `The plan redraws from the schedule for each day.${next}`;
      const was = new Map(base.map(e => [e.key, e])), keys = new Set(list.map(e => e.key)), names = es => es.map(e => esc(e.work.split(':')[0])).join('; ');
      const out = base.filter(e => !keys.has(e.key)), inn = list.filter(e => !was.has(e.key)), moved = list.filter(e => was.has(e.key) && was.get(e.key).score !== e.score);
      const aged = moved.some(e => was.get(e.key).reports.length > e.reports.length);
      const bits = [out.length && `ended: ${names(out)}`, inn.length && `started: ${names(inn)}`, moved.length && `score moved${aged ? ' as a report passes its 30 days' : ''}: ${moved.map(e => `${esc(e.what)} ${esc(place(e))}, ${was.get(e.key).score} to ${e.score}`).join('; ')}`].filter(Boolean);
      return (bits.length ? `Against today, ${bits.join(' · ')}.` : 'Same as today: no work starts or ends, and no report passes its 30 days.') + next;
    };
    const render = () => {
      const reds = list.filter(red).length, ctl = list.filter(e => e.controls.length).length, n = list.filter(e => applied.has(e.key)).length;
      $('#when').textContent = `${dmy(day)}${day === TODAY ? ', today' : `, ${days(TODAY, day)} day${days(TODAY, day) > 1 ? 's' : ''} ahead`}`;
      $('#change').innerHTML = change();
      $('#sum').innerHTML = `<b>${list.length}</b> exposures · <b class="${reds ? 'no' : ''}">${reds}</b> high with no control recorded · <b>${ctl}</b> with a control recorded${n ? ` · ${n} suggestion${n > 1 ? 's' : ''} applied here, not saved` : ''}`;
      $('#head').textContent = `Exposures on ${dmy(day)}`;
      $('#rows').innerHTML = list.map(row).join('');
      if (sel) $('.plan').classList.add('stick');   // and stays, so clearing a pick keeps the plan in view
      canvas.setAttribute('aria-label', `Harbour Island from above on ${dmy(day)}: ${list.length} exposures, ${reds} high with no control recorded`);
      const es = sel?.cell ? at(sel.cell) : sel ? list.filter(lit) : [], c = sel && I.cells.get(sel.cell ?? es[0]?.cells[0]);
      $('#pick').innerHTML = !es.length ? 'Tap a piece or a row.' : sel.cell ? `<b>${esc(c.name)}</b>: ${es.length} exposure${es.length > 1 ? 's' : ''}, score${es.length > 1 ? 's' : ''} ${es.map(e => e.score).join(', ')}. Highlighted in the list.`
        : `<b>${esc(es[0].what)}</b> ${esc(place(es[0]))}, score ${es[0].score}${es[0].cells.length ? ', outlined on the plan' : ''}.`;
      draw();
    };
    const reveal = () => {   // bring the row picked, or the first one a piece lights, into view under the plan
      const li = $('#rows li.on') ?? $('#rows li.lit'); if (!li) return;
      const plan = $('.plan'), low = narrow.matches ? plan.getBoundingClientRect().bottom : 0, r = li.getBoundingClientRect();
      if (r.top < low || r.top > innerHeight - Math.min(r.height, innerHeight / 3)) scrollBy({ top: r.top - (narrow.matches ? plan.offsetHeight : 0) - 8, behavior: 'smooth' });
    };
    const go = k => { day = plus(TODAY, Math.max(0, Math.min(14, k))); $('#day').value = days(TODAY, day); list = exposures(R, I, day);
      if (sel?.key && !list.some(e => e.key === sel.key) || sel?.cell && !at(sel.cell).length) sel = null; render() };
    $('#day').addEventListener('input', e => go(+e.target.value));
    $('#prev').addEventListener('click', () => go(days(TODAY, day) - 1)); $('#next').addEventListener('click', () => go(days(TODAY, day) + 1));
    $('#rows').addEventListener('click', e => {
      const li = e.target.closest('li'), key = li?.dataset.key; if (!key) return;
      if (e.target.closest('.sel')) sel = sel?.key === key ? null : { key };
      else if (e.target.closest('.ask')) asked.has(key) ? asked.delete(key) : asked.add(key);
      else if (e.target.closest('.apply')) applied.has(key) ? applied.delete(key) : applied.add(key);
      else return;
      const which = e.target.closest('button').className; render(); document.querySelector(`#rows li[data-key="${CSS.escape(key)}"] button.${which.split(' ').at(-1)}`)?.focus({ preventScroll: true });
      if (which === 'sel') reveal();
    });
    canvas.addEventListener('click', e => {
      const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) / geo.k + X0, y = TOP - (e.clientY - b.top) / geo.k, reach = 22 / geo.k;
      const cs = [...new Set(list.flatMap(e => e.cells))].map(id => I.cells.get(id));
      const inside = cs.filter(c => c.box ? inBox(c.box, x, y) : c.circle ? Math.hypot(x - c.circle[0], y - c.circle[1]) <= c.circle[2] : c.runs.flat().some(p => Math.hypot(x - p[0], y - p[1]) <= reach)).sort((a, b) => area(a) - area(b));
      const close = cs.filter(c => c.box).map(c => [c, boxDist(c.box, x, y)]).filter(([, d]) => d <= reach).sort((a, b) => a[1] - b[1]);
      const c = inside[0] ?? close[0]?.[0]; sel = c && sel?.cell !== c.id ? { cell: c.id } : null; render(); reveal();
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
    let w0 = canvas.clientWidth; addEventListener('resize', () => { if (canvas.clientWidth !== w0) { w0 = canvas.clientWidth; draw() } });
    go(0);
  } catch (e) { $('#sum').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
