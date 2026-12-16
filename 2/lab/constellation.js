// The lab's constellation: every record in view a star, every link a line, laid out by a force layout on a canvas and
// drawn once, still. Reads every kind in the lab's copy of the store (never the visitor's own) with one SQL; a record's
// links are its from field then its links field, as 2/sprout/batteries.sp's link-ids reads them.
import { store, K, seeded } from './lab.js';
import { APPS } from '../demo/apps.js';

export const title = 'The records as a constellation';
const FIRST = 'riverside-tower-site-offices', ROUNDS = 300, SEED = 2026;
// each app group's colour, a CSS variable so dark mode holds; kinds no app shows are muted
const COLOURS = { Overview: '--hv', 'Scope and plan': '--num', 'Design and engineering': '--violet', Delivery: '--pk', Commercial: '--warn',
  'Safety and quality': '--bad', Knowledge: '--good', Relationships: '--orange', 'Shared by the portfolio': '--brown', Model: '--fg', Experimental: '--ghost', 'No app shows it': '--muted' };
const colourOf = group => COLOURS[group] ?? '--muted';   // a group the table gains later is muted, not unpainted
const linkIds = d => [...new Set([d.from, d.links].map(v => v == null ? '' : String(v)).join(',').split(',').map(t => t.trim().split(/\s+/).join(' ')).filter(t => t))];

// every record but the store's own meta row: kind, id, title, status, project, links, and the app that shows its kind
export async function records() {
  const { db } = await store();
  try {
    return db.selectObjects("select kind, id, data from records where kind <> 'meta' order by kind, pos").map(r => {
      const d = JSON.parse(r.data), app = APPS.find(a => a.data === r.kind);
      return { kind: r.kind, id: r.id, title: d.title ?? d.name ?? app?.title?.(d) ?? d.summary ?? r.id, status: d.status ?? (app?.status ? app.status(d) : ''),
        project: d.project ?? '', links: linkIds(d), app: app?.id ?? '', group: app?.group ?? 'No app shows it' };
    });
  } finally { db.close() }
}

// the records in view for a project (its own, then those they link to, by id), the links between them as index pairs,
// and the links that point at nothing in the store
export function inView(all, project) {
  const byId = new Map(); all.forEach((r, i) => (byId.get(r.id) ?? byId.set(r.id, []).get(r.id)).push(i));
  const picked = new Set(all.flatMap((r, i) => r.project === project ? [i] : []));
  for (const i of [...picked]) for (const t of all[i].links) for (const j of byId.get(t) ?? []) picked.add(j);
  const index = new Map([...picked].map((i, n) => [i, n])), stars = [...picked].map(i => all[i]), lines = []; let dangling = 0;
  for (const i of picked) for (const t of all[i].links) { const js = byId.get(t); if (!js) dangling++; else for (const j of js) if (j !== i && index.has(j)) lines.push([index.get(i), index.get(j)]) }   // a linked-to record's own links may leave the view
  return { stars, lines, dangling };
}

// the whole store's headline: records, kinds, links, and the links that point at nothing
export function whole(all) {
  const ids = new Set(all.map(r => r.id)); let links = 0, dangling = 0;
  for (const r of all) for (const t of r.links) { links++; if (!ids.has(t)) dangling++ }
  return { records: all.length, kinds: new Set(all.map(r => r.kind)).size, links, dangling };
}

// the layout, a few hundred rounds then still: the records with no link at all sit on an outer ring, by kind; the linked
// ones take the inside by a force layout (stars repel their neighbours, lines pull, a weak pull to the centre keeps
// separate pieces near), then fitted inside the ring
export function layout(stars, lines, w, h) {
  const n = stars.length, r = seeded(SEED), x = new Float64Array(n), y = new Float64Array(n), dx = new Float64Array(n), dy = new Float64Array(n);
  const degree = new Uint16Array(n); for (const [i, j] of lines) { degree[i]++; degree[j]++ }
  const lonely = [...Array(n).keys()].filter(i => !degree[i]).sort((i, j) => stars[i].kind.localeCompare(stars[j].kind) || i - j), linked = [...Array(n).keys()].filter(i => degree[i]);
  const cx = w / 2, cy = h / 2, rx = w / 2 - 10, ry = h / 2 - 10, step = 2 * Math.PI / Math.max(lonely.length, 1), twice = Math.min(rx, ry) * step < 10;   // two rings when one would be crowded
  lonely.forEach((i, k) => { const a = -Math.PI / 2 + k * step, in_ = twice && k % 2 ? 9 : 0; x[i] = cx + (rx - in_) * Math.cos(a); y[i] = cy + (ry - in_) * Math.sin(a) });
  const fill = lonely.length ? 0.84 : 0.96, ex_ = rx * fill, ey_ = ry * fill, k = 0.9 * Math.sqrt(Math.PI * ex_ * ey_ / Math.max(linked.length, 1)), k2 = k * k, reach = 9 * k2;
  for (const i of linked) { const a = r() * 2 * Math.PI, d = Math.sqrt(r()) * 0.6; x[i] = cx + d * ex_ * Math.cos(a); y[i] = cy + d * ey_ * Math.sin(a) }
  for (let round = 0; round < ROUNDS; round++) {
    const t = Math.max(1, (1 - round / ROUNDS) * Math.min(ex_, ey_) / 5);
    dx.fill(0); dy.fill(0);
    for (let a = 0; a < linked.length; a++) for (let b = a + 1; b < linked.length; b++) {
      const i = linked[a], j = linked[b]; let ex = x[i] - x[j], ey = y[i] - y[j], d2 = ex * ex + ey * ey;
      if (d2 > reach) continue;   // only neighbours repel, so separate pieces aren't driven to the edge
      if (d2 < 0.01) { ex = r() - 0.5; ey = r() - 0.5; d2 = ex * ex + ey * ey }
      const f = k2 / d2; dx[i] += ex * f; dy[i] += ey * f; dx[j] -= ex * f; dy[j] -= ey * f;
    }
    for (const [i, j] of lines) { const ex = x[i] - x[j], ey = y[i] - y[j], d = Math.hypot(ex, ey) || 0.01, f = d / k; dx[i] -= ex * f; dy[i] -= ey * f; dx[j] += ex * f; dy[j] += ey * f }
    for (const i of linked) {
      dx[i] -= (x[i] - cx) * 0.03; dy[i] -= (y[i] - cy) * 0.03;   // the pull to the centre
      const d = Math.hypot(dx[i], dy[i]) || 1, s = Math.min(d, t); x[i] += dx[i] / d * s; y[i] += dy[i] / d * s;
    }
  }
  if (linked.length) {   // centred, then scaled about the centre so the farthest star sits just inside the ring
    const mx = (Math.min(...linked.map(i => x[i])) + Math.max(...linked.map(i => x[i]))) / 2, my = (Math.min(...linked.map(i => y[i])) + Math.max(...linked.map(i => y[i]))) / 2;
    let far = 0; for (const i of linked) far = Math.max(far, ((x[i] - mx) / ex_) ** 2 + ((y[i] - my) / ey_) ** 2);
    const s = Math.min(1 / Math.sqrt(far || 1), 1.8);
    for (const i of linked) { x[i] = cx + s * (x[i] - mx); y[i] = cy + s * (y[i] - my) }
  }
  return { x, y, degree };
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const address = r => r.app ? `../apps/${r.app}.html?show=${encodeURIComponent(r.id)}` : '';

// the page: a select of the projects, the headline, the canvas drawn once, the legend; hover names, a tap opens
export async function show() {
  const $ = s => document.querySelector(s), canvas = $('#sky'), ctx = canvas.getContext('2d');
  const colour = name => getComputedStyle(canvas).getPropertyValue(name).trim() || '#888';
  try {
    const all = await records(), W = whole(all);
    const projects = all.filter(r => r.kind === 'projects').sort((a, b) => (a.id === FIRST ? -1 : b.id === FIRST ? 1 : a.title.localeCompare(b.title)));
    $('#project').innerHTML = projects.map(p => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join('');
    let view, pos, degree, hover = -1;
    const size = () => { const w = Math.max(280, Math.floor(canvas.parentElement.clientWidth)), h = Math.round(Math.min(620, Math.max(360, w * 0.72))), dpr = devicePixelRatio || 1;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = h + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return [w, h] };
    const draw = () => {
      const w = canvas.width / (devicePixelRatio || 1), h = canvas.height / (devicePixelRatio || 1), { stars, lines } = view, near = new Set();
      if (hover >= 0) for (const [i, j] of lines) { if (i === hover) near.add(j); if (j === hover) near.add(i) }
      ctx.clearRect(0, 0, w, h); ctx.lineWidth = 1;
      ctx.strokeStyle = colour('--muted'); ctx.globalAlpha = hover >= 0 ? 0.2 : 0.45; ctx.beginPath();
      for (const [i, j] of lines) if (hover < 0 || (i !== hover && j !== hover)) { ctx.moveTo(pos.x[i], pos.y[i]); ctx.lineTo(pos.x[j], pos.y[j]) } ctx.stroke();
      if (hover >= 0) { ctx.strokeStyle = colour('--accent'); ctx.globalAlpha = 1; ctx.lineWidth = 1.5; ctx.beginPath();
        for (const [i, j] of lines) if (i === hover || j === hover) { ctx.moveTo(pos.x[i], pos.y[i]); ctx.lineTo(pos.x[j], pos.y[j]) } ctx.stroke() }
      stars.forEach((s, i) => { ctx.globalAlpha = hover < 0 || i === hover || near.has(i) ? 1 : 0.35; ctx.fillStyle = colour(colourOf(s.group)); ctx.beginPath();
        ctx.arc(pos.x[i], pos.y[i], 2.4 + 1.1 * Math.sqrt(degree[i]), 0, 2 * Math.PI); ctx.fill() });
      if (hover >= 0) { ctx.globalAlpha = 1; ctx.strokeStyle = colour('--accent'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(pos.x[hover], pos.y[hover], 6 + 1.1 * Math.sqrt(degree[hover]), 0, 2 * Math.PI); ctx.stroke() }
      ctx.globalAlpha = 1;
    };
    const build = () => {
      view = inView(all, $('#project').value); const [w, h] = size(); const { stars, lines } = view;
      pos = layout(stars, lines, w, h); degree = pos.degree; hover = -1; draw();
      const kinds = {}; for (const s of stars) kinds[s.kind] = (kinds[s.kind] ?? 0) + 1;
      const by = {}; for (const s of stars) by[s.group] = (by[s.group] ?? 0) + 1;
      const kindOf = Object.fromEntries(stars.map(s => [s.kind, s.group]));
      $('#head').innerHTML = `In view: <b>${K(stars.length)}</b> records in <b>${Object.keys(kinds).length}</b> kinds, <b>${K(lines.length)}</b> links, <b>${K(view.dangling)}</b> pointing at nothing. `
        + `The whole store: <b>${K(W.records)}</b> records in <b>${W.kinds}</b> kinds, <b>${K(W.links)}</b> links, <b>${K(W.dangling)}</b> pointing at nothing.`;
      $('#kinds').innerHTML = Object.entries(kinds).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k, n]) => `<li><i style="background:var(${colourOf(kindOf[k])})"></i>${esc(k)} <b>${n}</b></li>`).join('');
      $('#groups').innerHTML = [...Object.keys(COLOURS), ...Object.keys(by).filter(g => !COLOURS[g])].filter(g => by[g]).map(g => `<li><i style="background:var(${colourOf(g)})"></i>${esc(g)} <b>${by[g]}</b></li>`).join('');
      canvas.setAttribute('aria-label', `${K(stars.length)} records in view as stars, ${K(lines.length)} links as lines`);
      $('#name').innerHTML = 'Point at a star to name it; tap one to open it in its app.';
    };
    const at = e => { const b = canvas.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top; let best = -1, bd = 12 * 12;
      for (let i = 0; i < view.stars.length; i++) { const d = (pos.x[i] - px) ** 2 + (pos.y[i] - py) ** 2; if (d < bd) { bd = d; best = i } } return best };
    const name = i => { if (i < 0) { $('#name').innerHTML = 'Point at a star to name it; tap one to open it in its app.'; return }
      const s = view.stars[i], where = s.app ? `Tap to open it in ${esc(APPS.find(a => a.id === s.app).name)}.` : 'No app shows this kind.';
      $('#name').innerHTML = `${esc(s.kind)} <span class="id">${esc(s.id)}</span>: <b>${esc(s.title)}</b>${s.status ? ` (${esc(s.status)})` : ''}, ${degree[i]} link${degree[i] === 1 ? '' : 's'}. ${where}` };
    canvas.addEventListener('pointermove', e => { const i = at(e); if (i !== hover) { hover = i; name(i); draw() } });
    canvas.addEventListener('pointerleave', () => { if (hover >= 0) { hover = -1; name(-1); draw() } });
    canvas.addEventListener('click', e => { const i = at(e); if (i < 0) return; hover = i; name(i); draw(); const s = view.stars[i]; if (s.app) window.open(address(s), '_blank', 'noopener') });
    $('#project').addEventListener('change', build);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
    let w0 = canvas.parentElement.clientWidth; addEventListener('resize', () => { if (Math.abs(canvas.parentElement.clientWidth - w0) > 40) { w0 = canvas.parentElement.clientWidth; build() } });
    build();
  } catch (e) { $('#head').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
