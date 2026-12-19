// STKY³: where a day's work on Harbour Island can hurt someone, from the demonstration's own records (demo.js's fresh
// copy, never the visitor's store). Each exposure is scored probability × severity × reversibility, 1 to 3 each; the plan
// shades each piece by its highest score, red only where a high one has no control recorded. Nothing is written.
import { fresh, PROJECT } from '../demo/demo.js';
import { TODAY } from '../demo/data.js';
import { APPS } from '../demo/apps.js';
import { localOf } from '../../engine/geo.js';

// hazard kinds: what, severity, reversibility, and the control the page proposes (assumed, plain)
const HAZ = {
  height: ['Fall from height', 3, 3, 'A JSA signed each shift: guardrails or nets at every open edge, harnesses tied off above 3 m, a rescue plan.'],
  water: ['Fall into the water', 3, 3, 'Life jackets on deck, a rescue boat on watch while the crew is out, a JSA signed each shift.'],
  load: ['Struck by a suspended load', 3, 3, 'A lift plan under procedure-03 and an exclusion zone under the hook while it swings.'],
  confined: ['Trapped or flooded in a confined space', 3, 3, 'An entry permit for each passage: gas tests, an attendant at the hatch, a rescue plan.'],
  electrical: ['Electric shock', 3, 3, 'A written isolation and lockout before anyone works on a live circuit.'],
  struck: ['Struck by equipment or material', 2, 2, 'Marked lanes for forklifts and rigs, loads strapped, a spotter on every lift off the forks.'],
  stairs: ['Fall on a stair', 2, 2, 'Tag the stair out and fix the handrail before the next shift.'],
  noise: ['Hearing loss from pile driving', 1, 3, 'A hearing protection zone around the pile driver, signed at its edge.'],
  minor: ['Cuts, slips and strains', 1, 1, 'Cut-resistant gloves for rail and sheet work, and a toolbox talk.'],
};
const EDGE_FIX = 'Life rings every 50 m along the seawall and a barrier where work comes within 2 m of the edge.';
const UNDONE = ['', 'heals fully', 'heals, with time off', 'cannot be undone'];
// the hazard kind from the crew and the work (a template); a report's from its title
const WORK = [[/^marine/, 'water'], [/^tunnel/, 'confined'], [/^glaziers/, 'height'], [/^riggers/, 'load'], [/^electricians/, 'electrical'],
  [/driven piles/, 'noise'], [/^(piling|mechanical)/, 'struck'], [/^(concrete|building trades)/, 'height']];
const SAID = [[/handrail|stair|nosing/i, 'stairs'], [/gangway|pontoon|water/i, 'water'], [/screen|edge|guard|level \d/i, 'height'], [/\bcut\b/i, 'minor']];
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
const seg = (x, y, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - ax - t * dx, y - ay - t * dy) };
const ringDist = (ring, x, y) => Math.min(...ring.map((p, i) => seg(x, y, p, ring[(i + 1) % ring.length])));
const area = c => c.box ? (c.box[1] - c.box[0]) * (c.box[3] - c.box[2]) : c.circle ? Math.PI * c.circle[2] ** 2 : 1e9;
const centre = b => [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2];

// the island: its pieces and zones as cells, the seawall as a ring, and each activity's place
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
  const right = [...q, ...q.slice().reverse().map(([x, y]) => [x, -y])], edge = [...right, ...right.slice().reverse().map(([x, y]) => [-x, y])];
  cells.set('edge', { id: 'edge', name: "The water's edge", ring: edge });
  const place = a => { const c = R.components.find(c => c.activity === a.id), e = c && els.find(e => e.element === c.name);
    if (e && cells.has(e.id)) return [e.id];
    const names = [a.name]; for (let w = wbs.get(a.wbs); w; w = wbs.get(w.parent)) names.push(w.name);
    for (const t of names) for (const [re, f] of AT) { const m = t.match(re); if (m) return f(m) } return [] };
  return { cells, fill, place, ring: edge };
}

// the exposures on a day: the work under way, the cranes while the work they serve runs, the laydown, the water's edge,
// and the open hazards no work there already carries; each scored, with the controls linked to it
export function exposures(R, I, day) {
  const site = R['model-sites'].find(s => s.project === PROJECT), pm = R.projects.find(p => p.id === PROJECT)?.pm, mine = r => r.project === PROJECT;
  const acts = R.activities.filter(a => mine(a) && a.crew && a.start <= day && day <= a.finish), list = [];
  const reports = [...R.safety.filter(s => mine(s) && s.on <= day && (s.status === 'Open' || days(s.on, day) <= 30)).map(s => ({ kind: 'safety', rec: s, open: s.status === 'Open',
      cells: links(s).flatMap(id => { const a = R.activities.find(a => a.id === id); return a ? I.place(a) : [] }) })),
    ...R['field-reports'].filter(f => mine(f) && /^(hazard|near-miss)$/.test(f.type) && f.at.slice(0, 10) <= day && (f.type === 'hazard' || days(f.at.slice(0, 10), day) <= 30)).map(f => {
      const [x, z] = f.fix ? localOf(site, f.fix.latitude, f.fix.longitude).map(v => v / 1000) : [], at = f.fix && [...I.cells.values()].filter(c => c.box && inBox(c.box, x, -z)).sort((a, b) => area(a) - area(b));
      return { kind: 'field-reports', rec: f, open: f.type === 'hazard', cells: f.about?.length ? f.about.map(a => 'hi-' + a.element).filter(id => I.cells.has(id)) : at?.length ? [at[0].id] : [] } })];
  const add = e => list.push({ recs: [], near: e.cells, ...e });
  for (const a of acts) add({ key: a.id, act: a, kind: kindOf(WORK, `${a.crew}: ${a.name.toLowerCase()}`, 'minor'), work: a.name, cells: I.place(a), size: a.size, who: a.owner, src: [a], recs: [['activities', a.id]] });
  for (const f of R.fleet.filter(f => mine(f) && f.kind === 'Crane' && f.status === 'On site' && f.since <= day && day <= (f.until ?? day))) {
    const a = acts.find(a => links(f).includes(a.id)), piece = a && I.cells.get(I.place(a)[0]); if (!piece) continue;   // a crane counts only while the work it serves runs
    const jib = f.size.match(/Jib (\d+) m/), r = +(jib ?? f.size.match(/at (\d+) m/) ?? [0, 0])[1], b = piece.box;
    I.cells.set(f.id, jib ? { id: f.id, name: f.title.split(',')[0] + "'s reach", circle: [...centre(b), r] } : { id: f.id, name: f.title.split(',')[0] + "'s reach", box: [b[0] - r, b[1] + r, b[2], b[3]] });
    add({ key: f.id, kind: 'load', work: f.title, cells: [f.id], near: [f.id, piece.id], size: a.size, who: a.owner, src: [f, a], recs: [['fleet', f.id], ['activities', a.id]] });
  }
  for (const l of R.laydown.filter(l => mine(l) && l.from <= day && day <= l.until)) add({ key: l.id, kind: 'struck', work: l.title, cells: [l.id], size: 0, who: pm, src: [l], recs: [['laydown', l.id]] });
  const near = list.filter(e => e.act && e.kind !== 'water' && e.cells.some(id => { const b = I.cells.get(id).box;   // on the island, a corner within reach of the seawall
    return b && inBox(I.fill.box, ...centre(b)) && [0, 1].some(i => [2, 3].some(j => ringDist(I.ring, b[i], b[j]) <= NEAR)) }));
  add({ key: 'edge', kind: 'water', work: `${near.length} activities within ${NEAR} m of the seawall`, cells: ['edge'], size: near.reduce((n, e) => n + e.size, 0), who: pm, src: [], fix: EDGE_FIX });
  for (const r of reports.filter(r => r.open)) {   // an open report joins the work at its place with the same hazard, else stands alone
    const kind = kindOf(SAID, r.rec.title, 'struck'), host = list.find(e => e.kind === kind && e.cells.some(c => r.cells.includes(c)));
    if (host) continue;
    const there = list.filter(e => e.act && e.cells.some(c => r.cells.includes(c)));
    add({ key: r.rec.id, kind, work: r.rec.title, cells: r.cells, size: there.reduce((n, e) => n + e.size, 0), who: there[0]?.who ?? pm, src: [r.rec], recs: [] });
  }
  const controls = [...R.permits.filter(p => mine(p) && p.status === 'Issued' && (p.issued ?? '') <= day && (!p.expires || day <= p.expires)).map(r => ['permits', r]),
    ...R.submittals.filter(s => mine(s) && /^Approved/.test(s.status) && /^procedure-/.test(s.spec ?? '')).map(r => ['submittals', r]), ...R.sops.map(r => ['sops', r])];
  for (const e of list) {
    const ids = e.src.map(r => r.id), tied = r => links(r).some(id => ids.includes(id)) || e.src.some(s => links(s).includes(r.id));
    const viaLesson = new Set(R.lessons.filter(l => mine(l) && l.category === 'Safety' && links(l).some(id => ids.includes(id))).flatMap(links));
    e.controls = controls.filter(([k, r]) => tied(r) || k === 'sops' && viaLesson.has(r.id));
    e.reports = reports.filter(r => r.cells.some(c => e.near.includes(c)));
    for (const r of e.reports) if (!e.recs.some(([, id]) => id === r.rec.id)) e.recs.push([r.kind, r.rec.id]);
    const [what, s, rv, fix] = HAZ[e.kind];
    Object.assign(e, { what, s, r: rv, fix: e.fix ?? fix, p: Math.min(3, 1 + (e.size >= 30) + (e.size >= 100) + (e.reports.length > 0)) });
    e.score = e.p * e.s * e.r;
  }
  return list.sort((a, b) => b.score - a.score || !!a.controls.length - !!b.controls.length || a.work.localeCompare(b.work));
}

const title = (R, kind, id) => (R[kind]?.find(r => r.id === id) ?? {}).title ?? (R[kind]?.find(r => r.id === id) ?? {}).name ?? '';
const chip = (R, kind, id) => { const app = APPS.find(a => a.data === kind), t = esc(title(R, kind, id));
  return app ? `<a class="id" href="../apps/${app.id}.html?show=${encodeURIComponent(id)}" title="${t}"><span>${esc(id)}</span></a>` : `<span class="id" title="${t}"><span>${esc(id)}</span></span>` };

export async function show() {
  const $ = s => document.querySelector(s), canvas = $('#plan'), g = canvas.getContext('2d');
  const tok = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  try {
    const R = fresh(), I = island(R), applied = new Set(), asked = new Set();
    let day = TODAY, list = [], sel = null, geo = null;   // sel: { key } for a row, { cell } for a piece
    const red = e => e.score >= 18 && !e.controls.length && !applied.has(e.key);
    const at = id => list.filter(e => e.cells.includes(id)), t = s => Math.log(s) / Math.log(27);
    const lit = e => sel && (sel.key ? sel.key === e.key : e.cells.includes(sel.cell));
    const where = e => { const n = e.cells.map(id => I.cells.get(id)), short = c => c.label ?? c.name.replace(/^Tower /, '');
      return !n.length ? 'Off the plan' : n.length > 2 ? `Towers ${short(n[0])} to ${short(n.at(-1))}` : n.map(c => c.name).join(', ') };
    const draw = () => {
      const w = canvas.clientWidth, h = Math.round(w * (TOP - Y0) / (X1 - X0)), dpr = devicePixelRatio || 1, k = w / (X1 - X0);
      canvas.style.height = h + 'px'; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const P = (x, y) => [(x - X0) * k, (TOP - y) * k], path = c => { g.beginPath();
        if (c.box) { const [a, b] = P(c.box[0], c.box[3]); g.rect(a, b, (c.box[1] - c.box[0]) * k, (c.box[3] - c.box[2]) * k) }
        else if (c.circle) { const [a, b] = P(c.circle[0], c.circle[1]); g.arc(a, b, c.circle[2] * k, 0, 2 * Math.PI) }
        else { c.ring.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...P(...p))); g.closePath() } };
      geo = { k, w, h };
      g.fillStyle = tok('--bg'); g.fillRect(0, 0, w, h);
      g.fillStyle = tok('--soft'); for (const s of I.fill.shapes) { path({ box: s }); g.fill() }
      const shown = new Set(list.flatMap(e => e.cells));
      g.lineWidth = 1; g.strokeStyle = tok('--line'); for (const c of I.cells.values()) if (c.act && !shown.has(c.id) && R.activities.find(a => a.id === c.act)?.start <= day) { path(c); g.stroke() }   // built or under way
      const font = n => `${n} ${tok('--fs-1')} ${getComputedStyle(document.body).fontFamily}`;
      const cells = [...shown].map(id => I.cells.get(id)).sort((a, b) => area(b) - area(a));
      for (const c of cells) {
        const es = at(c.id), top = es[0], hot = es.some(red), zone = c.circle || c.id.startsWith('fleet'), tried = es.some(e => applied.has(e.key) && e.score >= 18);
        if (c.ring) { path(c); g.lineWidth = 5; g.strokeStyle = hot ? tok('--late') : tok('--risk'); g.globalAlpha = hot ? 1 : 0.3 + 0.7 * t(top.score); g.setLineDash(tried ? [8, 5] : []); g.stroke(); g.globalAlpha = 1; g.setLineDash([]); continue }
        path(c); g.globalAlpha = zone ? 0.35 : 1;
        if (hot) { g.fillStyle = tok('--late'); g.fill() } else { g.fillStyle = tok('--risk-tint'); g.fill(); g.globalAlpha *= t(top.score); g.fillStyle = tok('--risk'); g.fill() }
        g.globalAlpha = 1; g.lineWidth = zone || tried ? 2 : 1; g.setLineDash(zone ? [6, 4] : tried ? [4, 3] : []);
        g.strokeStyle = zone ? (hot ? tok('--late') : tok('--risk')) : tried ? tok('--ink') : tok('--panel'); g.stroke(); g.setLineDash([]);
      }
      g.font = font(700); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      for (const c of cells) if (c.box && c.label) {   // names where they fit
        const [cx, cy] = P(...centre(c.box)); if (g.measureText(c.label).width > (c.box[1] - c.box[0]) * k + 10) continue;
        g.lineWidth = 3; g.strokeStyle = tok('--bg'); g.strokeText(c.label, cx, cy); g.fillStyle = tok('--ink'); g.fillText(c.label, cx, cy) }
      for (const c of cells) if (!c.ring) {   // a chip where a control is recorded and nothing there is red
        const ctl = at(c.id).find(e => e.controls.length);
        if (ctl && !at(c.id).some(red)) { const word = KIND_WORD[ctl.controls[0][0]], tw = g.measureText(word).width + 10, [x, y] = c.box ? P(c.box[1], c.box[3]) : P(c.circle[0] + c.circle[2] * 0.7, c.circle[1] + c.circle[2] * 0.7), bx = Math.min(x + 2, w - tw - 2), by = Math.max(y - 18, 2);
          g.fillStyle = tok('--act-tint'); g.beginPath(); g.roundRect(bx, by, tw, 16, 8); g.fill(); g.fillStyle = tok('--act'); g.fillText(word, bx + tw / 2, by + 8) }
      }
      const tube = I.cells.get('hi-tunnel-tube'); if (tube?.shore) { const [x, y] = P(tube.box[0] - 40, TOP - 12); g.font = font(400); g.textAlign = 'right'; g.fillStyle = tok('--mut'); g.fillText(`to the shore, ${tube.shore.toFixed(1)} km`, x, y) }
      g.lineWidth = 3; g.strokeStyle = tok('--act');
      for (const id of new Set(list.filter(lit).flatMap(e => sel.cell ? [sel.cell] : e.cells))) { path(I.cells.get(id)); g.stroke() }
    };
    const row = e => {
      const no = !e.controls.length, idea = asked.has(e.key) || applied.has(e.key), why = `<abbr title="probability">P</abbr>${e.p}: ${e.size ? e.size.toLocaleString('en-CA') + ' people' : 'no crew recorded'}${e.reports.length ? `, ${e.reports.length} report${e.reports.length > 1 ? 's' : ''} there` : ''} · <abbr title="severity">S</abbr>${e.s} · <abbr title="reversibility">R</abbr>${e.r}: ${UNDONE[e.r]}`;
      const fix = esc(e.fix).replace('JSA', '<abbr title="job safety analysis">JSA</abbr>').replace(/procedure-\d+/, id => chip(R, 'sops', id));
      return `<li class="${lit(e) ? (sel.key ? 'on' : 'lit') : ''}" data-key="${esc(e.key)}"><button class="sel" aria-pressed="${!!lit(e)}"><span class="sc${red(e) ? ' red' : ''}" style="--t: ${Math.round(100 * t(e.score))}%">${e.score}</span>`
        + `<span class="what">${esc(e.what)} · ${esc(where(e))}</span><span class="work">${esc(e.work)}</span></button><p class="why"><span>${why}</span>${e.recs.map(([k, id]) => ' ' + chip(R, k, id)).join('')}</p>`
        + `<p class="ctl">${no ? `<span class="no">No control recorded.</span> ${esc(e.who)} could add one. <button class="k-btn quiet ask" aria-expanded="${idea}">Suggest a control</button>` : 'Control: ' + e.controls.map(([k, r]) => chip(R, k, r.id)).join(' ')}`
        + '</p>'
        + (no && idea ? `<div class="idea"><p>${applied.has(e.key) ? '<b>Applied by you on this page.</b> Nothing is saved: record it to make it count.' : '<b>Proposed:</b> ' + fix}</p><button class="k-btn apply">${applied.has(e.key) ? 'Undo' : 'Apply on this page'}</button></div>` : '') + '</li>';
    };
    const render = () => {
      const reds = list.filter(red).length, ctl = list.filter(e => e.controls.length).length, n = list.filter(e => applied.has(e.key)).length;
      $('#when').textContent = `${dmy(day)}${day === TODAY ? ', today' : `, ${days(TODAY, day)} day${days(TODAY, day) > 1 ? 's' : ''} ahead`}`;
      $('#sum').innerHTML = `<b>${list.length}</b> exposures · <b class="${reds ? 'no' : ''}">${reds}</b> high with no control recorded · <b>${ctl}</b> with a control recorded${n ? ` · <b>${n}</b> suggestion${n > 1 ? 's' : ''} applied here, not saved` : ''}`;
      $('#head').textContent = `Exposures on ${dmy(day)}`;
      $('#rows').innerHTML = list.map(row).join('');
      canvas.setAttribute('aria-label', `Harbour Island from above on ${dmy(day)}: ${list.length} exposures, ${reds} high with no control recorded`);
      const es = sel?.cell ? at(sel.cell) : sel ? list.filter(lit) : [], c = sel && I.cells.get(sel.cell ?? es[0]?.cells[0]);
      $('#pick').innerHTML = !es.length ? 'Tap a piece or a row.' : sel.cell ? `<b>${esc(c.name)}</b>: ${es.length} exposure${es.length > 1 ? 's' : ''}, scores ${es.map(e => e.score).join(', ')}. Highlighted in the list.`
        : `<b>${esc(es[0].what)}</b> at ${esc(where(es[0]))}, score ${es[0].score}${es[0].cells.length ? ', outlined on the plan' : ''}.`;
      draw();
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
      const which = e.target.closest('button').className; render(); document.querySelector(`#rows li[data-key="${CSS.escape(key)}"] button.${which.split(' ').at(-1)}`)?.focus();
    });
    canvas.addEventListener('click', e => {
      const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) / geo.k + X0, y = TOP - (e.clientY - b.top) / geo.k, reach = 22 / geo.k;
      const cs = [...new Set(list.flatMap(e => e.cells))].map(id => I.cells.get(id));
      const inside = cs.filter(c => c.box ? inBox(c.box, x, y) : c.circle ? Math.hypot(x - c.circle[0], y - c.circle[1]) <= c.circle[2] : ringDist(c.ring, x, y) <= reach).sort((a, b) => area(a) - area(b));
      const close = cs.filter(c => c.box).map(c => [c, Math.hypot(Math.max(c.box[0] - x, 0, x - c.box[1]), Math.max(c.box[2] - y, 0, y - c.box[3]))]).filter(([, d]) => d <= reach).sort((a, b) => a[1] - b[1]);
      const c = inside[0] ?? close[0]?.[0]; sel = c && sel?.cell !== c.id ? { cell: c.id } : null; render();
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
    let w0 = canvas.clientWidth; addEventListener('resize', () => { if (canvas.clientWidth !== w0) { w0 = canvas.clientWidth; draw() } });
    go(0);
  } catch (e) { $('#sum').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
