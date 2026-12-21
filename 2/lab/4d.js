// Harbour Island in 4D: the island's model built week by week from its schedule (4D), what holds each piece of work
// today (the +), and its work packages' readiness today (AWP). The facts come from the lab's copy of the store, worked out
// off the page (4d-facts.js, a worker: the records first, then open-items, then PATH's own plan and runs); the 3D is
// 2/host/scene.js's. Each piece is built by its component's activity (the engine's link, as holds-through follows it): up
// to today as far as its percent complete, spread from its start; after today by the plan's dates. A tower's frame rises
// with its structure and its glass follows the curtain wall that starts with it in the plan. Held: an open item (the
// library's open-items) holds the piece's own activity, today.
import { placedDemoRows } from '../host/site-placement-model.js';
import { scene } from '../host/scene.js';
import { APPS } from '../demo/apps.js';
import { abbr, titled } from '../host/glossary.js';
import { cutFill } from '../../engine/terrain.js';

const FIRST = '2024-03-04', WEEK = 7 * 864e5;
const day = d => Date.parse(d + 'T00:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10);
const dmy = d => d ? d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4) : '';
const clamp = x => Math.max(0, Math.min(1, x));
// the home's first screen (?poster=hero): closer than the page's own view, low over the water from the south-southwest, the towers in the low sun from the west-southwest, the city behind
const HERO = { wide: [[-520, 520, -330, 330, 0, 330], { bearing: 200, tilt: 8, closer: 0.55, lift: 60 }], tall: [[-300, 300, -250, 250, 0, 330], { bearing: 195, tilt: 10, closer: 0.48, lift: -60 }] };
const money = n => n >= 1e9 ? `$${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : `$${Math.round(n).toLocaleString('en-CA')}`;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KIND_WORD = { rfis: 'RFI', submittals: 'Submittal', permits: 'Permit', inventory: 'Materials', packages: 'EWP', requirements: 'Requirement', issues: 'Issue', commitments: 'Commitment', wbs: 'Work package', components: 'Component' };
const said = k => KIND_WORD[k] ? abbr(KIND_WORD[k]) : esc(k);
// a record's id as a link to the app that shows it; activities have none that opens one (the schedule takes no address
// for an activity yet), so an activity's id is plain
const address = (kind, id) => { const app = kind !== 'activities' && APPS.find(a => a.data === kind); return app ? `../apps/${app.id}.html?show=${encodeURIComponent(id)}` : '' };
const link = (kind, id) => address(kind, id) ? `<a class="id" href="${address(kind, id)}">${esc(id)}</a>` : `<span class="id">${esc(id)}</span>`;
const named = (kind, id, name) => address(kind, id) ? `<a href="${address(kind, id)}" title="${esc(id)}">${esc(name)}</a>` : esc(name);   // a list's line: the name, its id on hover

// how each piece looks and grows: its material by what it is (a tower's podium, then glass), along the ground for the long, low ones
const LOOK = { 'Reclaimed Island<1>': 'fill', 'Airfield Fill<1>': 'fill', 'Seawall<1>': 'stone', 'Breakwater<1>': 'stone', 'Runway<1>': 'runway', 'Helipad<1>': 'helipad',
  'Solar Field<1>': 'solar', 'Wind Turbines<1>': 'white', 'Outfall<1>': 'pipe', 'Gas Main<1>': 'pipe', 'Marine Terminal Building<1>': 'building', 'Air Terminal<1>': 'building' };
const GROWS = { 'Shore Tunnel<1>': '-y', 'Gas Main<1>': '-y', 'Outfall<1>': '-x', 'Runway<1>': '+x', 'Airfield Fill<1>': '+x', 'Solar Field<1>': '+y', 'Ferry Piers<1>': '+x', 'Breakwater<1>': '+y' };
const tower = name => /^Tower /.test(name);
const lookOf = name => LOOK[name] ?? (tower(name) ? 'glass' : 'concrete');

// the share of an activity's work done on a day: up to today, its percent complete spread from its start (all of it from
// start to finish when it finished by today); after today, the rest spread to its planned finish
export function done(a, d, today) {
  if (!a) return 0; const pct = clamp((+a.pct || 0) / 100), s = day(a.start), f = day(a.finish), t = day(today), x = day(d);
  if (x <= t) return pct >= 1 && f <= t ? clamp((x - s) / Math.max(864e5, f - s)) : x < s ? 0 : pct * clamp((x - s) / Math.max(864e5, t - s));
  const from = Math.max(s, t); if (x < from) return pct; if (f <= from) return 1; return pct + (1 - pct) * clamp((x - from) / (f - from));
}
const span = a => Math.max(864e5, day(a.finish) - day(a.start));

// the island as the page reads it: each piece with its component, its activity and work packages; a tower with the work
// that finishes it (the activities that start with or after its structure in the plan, in the towers' own area, not a
// milestone nor another piece's own: its curtain wall, then its fit-out), and the AWP tree
export function island(rows) {
  const acts = new Map(rows.activities.map(a => [a.id, a])), wbs = new Map(rows.wbs.map(w => [w.id, w])), kids = new Map(), root = rows.projects[0]?.id;
  for (const w of rows.wbs) (kids.get(w.parent) ?? kids.set(w.parent, []).get(w.parent)).push(w);
  for (const k of kids.values()) k.sort((a, b) => (+a.seq || 99) - (+b.seq || 99) || a.id.localeCompare(b.id));
  const up = id => { const out = []; for (let w = wbs.get(id); w; w = wbs.get(w.parent)) out.push(w); return out };
  const under = id => { const out = [id]; for (const w of kids.get(id) ?? []) out.push(...under(w.id)); return out };
  const areaOf = id => up(id).find(w => w.parent === root);
  const own = new Set(rows.components.map(c => c.activity)), milestone = a => a.start === a.finish && !a.crew, links = (a, k) => String(a[k] ?? '').split(',').map(x => x.trim()).filter(Boolean);
  const finishing = first => { const area = areaOf(first.wbs)?.id, out = [first];
    for (let i = 0; i < out.length; i++) for (const b of rows.activities) if (!out.includes(b) && !milestone(b) && !own.has(b.id) && areaOf(b.wbs)?.id === area && [...links(b, 'after'), ...links(b, 'with')].includes(out[i].id)) out.push(b);
    return out.slice(1) };
  const comps = new Map(rows.components.map(c => [c.name, c]));
  const pieces = rows.elements.filter(e => comps.has(e.element)).map(e => { const c = comps.get(e.element), chain = up(c.wbs), act = acts.get(c.activity);
    return { id: e.id, name: c.part, element: e.element, shapes: e.shapes, colour: e.colour, box: e.box, comp: c, act, then: tower(e.element) && act ? finishing(act) : [], chain, area: areaOf(c.wbs) } });
  const context = rows.elements.filter(e => !comps.has(e.element));
  return { acts, wbs, kids, up, under, pieces, context, project: rows.projects[0], root };
}
// a piece's work done on a day: its activity's; a tower's, its structure and the work that finishes it together, by length
export function progress(p, d, today) {
  const work = [p.act, ...p.then].filter(Boolean); if (!work.length) return 0;
  return work.reduce((t, a) => t + span(a) * done(a, d, today), 0) / work.reduce((t, a) => t + span(a), 0);
}

// the scenery drawn for scale (not in the model, and said so on the page): the island's ground and roads as a building
// site while the work goes on, and as a finished place once every piece is built; trees, containers and traffic
const ISLAND = [[-450, 450, -230, 230], [-420, 420, -270, 270], [-360, 360, -300, 300]];
const ROADS = [[[0, 152], [0, 140], [60, 140], [60, -272]], [[-300, 45], [378, 45]], [[-322, -95], [445, -95]], [[-300, -95], [-300, 205]], [[230, -95], [230, 232]], [[60, 140], [230, 140]]];
function sceneryOf(I) {
  const foot = I.pieces.flatMap(p => p.shapes.filter(Array.isArray).map(s => [s[0], s[1], s[2], s[3]])).filter(([x0, x1, y0, y1]) => (x1 - x0) * (y1 - y0) < 300000);
  const onIsland = (x, y, m = 0) => ISLAND.some(([x0, x1, y0, y1]) => x > x0 + m && x < x1 - m && y > y0 + m && y < y1 - m);
  const clear = (x, y, m) => onIsland(x, y, 14) && !foot.some(([x0, x1, y0, y1]) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m);
  const onRoad = (x, y, m) => ROADS.some(r => r.slice(1).some((b, i) => { const a = r[i]; return x > Math.min(a[0], b[0]) - m && x < Math.max(a[0], b[0]) + m && y > Math.min(a[1], b[1]) - m && y < Math.max(a[1], b[1]) + m }));
  const rnd = seededPage(42), towers = I.pieces.filter(p => tower(p.element)).map(p => p.box);
  const bare = g => { for (const [x0, x1, y0, y1] of foot) g.clearRect(x0, y0, x1 - x0, y1 - y0) };   // the pieces' own ground left as the model draws it
  const outline = g => { g.beginPath(); for (const [x0, x1, y0, y1] of ISLAND) g.rect(x0, y0, x1 - x0, y1 - y0); g.clip() };
  const road = (g, w, colour) => { g.strokeStyle = colour; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; for (const r of ROADS) { g.beginPath(); r.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke() } };
  const works = g => { outline(g);   // a building site: haul roads of compacted gravel, laydown pads, tracks
    for (let i = 0; i < 260; i++) { const x = -440 + rnd() * 880, y = -290 + rnd() * 580, l = 30 + rnd() * 120, a = rnd() * 3.14; g.strokeStyle = 'rgb(120 104 82 / 0.12)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke() }
    g.fillStyle = 'rgb(150 146 138 / 0.9)'; for (const [x0, x1, y0, y1] of towers) g.fillRect(x0 - 16, y0 - 16, x1 - x0 + 32, y1 - y0 + 32);
    for (const [x0, y0, w, h] of [[-250, -60, 90, 70], [100, -200, 80, 60], [260, 150, 90, 60], [-200, 110, 70, 60]]) g.fillRect(x0, y0, w, h);
    road(g, 18, 'rgb(170 156 132 / 0.95)'); road(g, 1.2, 'rgb(110 98 80 / 0.5)'); bare(g) };
  const finished = g => { outline(g);   // a finished place: lawns and pavers, plazas round the towers, the roads paved and marked
    g.fillStyle = 'rgb(112 118 92)'; g.fillRect(-460, -310, 920, 620);
    g.fillStyle = 'rgb(204 198 186)'; for (const [x0, x1, y0, y1] of towers) g.fillRect(x0 - 14, y0 - 14, x1 - x0 + 28, y1 - y0 + 28);
    g.fillRect(-150, 20, 360, 50); g.fillRect(36, -272, 48, 420);
    g.strokeStyle = 'rgb(196 188 172)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = -420 + rnd() * 840, y = -260 + rnd() * 520; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y + 30 * (rnd() - 0.5), x + 80, y + 20 * (rnd() - 0.5)); g.stroke() }
    road(g, 16, 'rgb(62 64 68)'); g.setLineDash([6, 8]); road(g, 0.5, 'rgb(236 232 220)'); g.setLineDash([]); bare(g) };
  const trees = [], boxes = [];
  for (const r of ROADS) for (let i = 1; i < r.length; i++) { const [a, b] = [r[i - 1], r[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
    for (let s = 8; s < len; s += 14) for (const side of [-12, 12]) { const x = a[0] + ux * s - uy * side, y = a[1] + uy * s + ux * side; if (clear(x, y, 6) && !onRoad(x, y, 9)) trees.push([x, y, 3, 11 + rnd() * 5]) } }
  for (let i = 0; i < 900 && trees.length < 640; i++) { const x = -430 + rnd() * 860, y = -280 + rnd() * 560; if (clear(x, y, 10) && !onRoad(x, y, 14)) trees.push([x, y, 3, 10 + rnd() * 8]) }
  const tones = ['#b0453a', '#3c5f8a', '#8c8f93', '#c9a43a', '#6d4a3a', '#d8d6cf'];
  for (const [cx, cy] of [[-205, -25], [140, -170], [305, 180], [-165, 140]]) for (let k = 0; k < 14; k++) { const x = cx - 30 + (k % 7) * 9, y = cy - 8 + Math.floor(k / 7) * 16; if (clear(x, y, 2)) boxes.push([x - 1.2, x + 1.2, y - 6, y + 6, 3, 5.6 + (k % 3 === 0 ? 2.6 : 0), tones[(k * 5 + Math.abs(cx)) % tones.length]]) }
  const lines = ROADS.slice(0, 3);
  return {
    works: { box: [-460, 460, -310, 310, 3.1], paint: works, boxes, traffic: lines.map((line, i) => ({ line, n: 4, size: [9, 3, 3.6], colours: ['#e8b21c', '#f2f0ea', '#e8b21c'], speed: 7 + i })) },
    done: { box: [-460, 460, -310, 310, 3.1], paint: finished, trees, traffic: lines.map((line, i) => ({ line, n: 9, size: [4.6, 1.9, 1.5], colours: ['#f4f4f2', '#2b2f36', '#9aa1a8', '#7a1d1d', '#26466e', '#c8c8c4'], speed: 11 + i * 2 })) },
  };
}
function seededPage(s) { return () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

export async function show(facts, early = [], kept = false) {   // kept: the facts came worked out at publish (4d-kept.js); a worker starts for a what-if only
  const $ = s => document.querySelector(s), css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const page = { date: null, mode: 'build', picked: [], open: null, plan: null, forecast: null, playing: 0 };
  let I, rows, view, dressed = '', iwpCache=new Map(),iwpOpen=null,iwpRows=null,weekKey=[];
  const groundFacts=new WeakMap();
  const params = new URLSearchParams(location.search); let placements=[];
  if(params.has('embed'))try { placements=JSON.parse(new URLSearchParams(location.hash.slice(1)).get('placements')||'[]') } catch {}
  const geometry=rs=>placedDemoRows(rs,placements);
  const say = t => { $('#head').textContent = t }, F = window.fourDFacts ?? { step() {}, saw() {} }, detail = /[?&]poster\b/.test(location.search), hero = /[?&]poster=hero\b/.test(location.search);   // ?poster: the island alone in more detail, for the picture made offline; ?poster=hero: the home's, at sunset
  titled(); if (detail) document.body.classList.add('poster');
  view = scene($('#gl'), { sun: hero ? [250, 11] : [292, 17], held: css('--late'), picked: css('--act'), onPick: id => pick(id ? [id] : [], 'model'), detail, hero });
  if (!view) { say('This browser can\'t draw 3D.'); F.step('engine', 'no', 'no 3D'); document.body.dataset.done = '1'; return }
  F.step('engine', 'ok');
  // the picture drawn offline stays until the live island is drawn with what holds it (or two seconds after, or a touch)
  const unveil = () => { const p = $('#poster'); if (!p || !page.drawn || !(page.open || page.waited) || p.classList.contains('gone')) return; p.classList.add('gone'); setTimeout(() => p.remove(), 600) };
  $('#gl').addEventListener('pointerdown', () => { page.waited = true; unveil() });
  const on = p => {
    if ('whatif' in p) { if (p.whatif !== page.whatif?.n) return;   // a what-if's parts: the latest one asked only
      if (p.failed) { say('The what-if stopped: ' + p.failed); return }
      if (p.open) { page.open = p.open; refresh(); awp() }
      if (p.plan) { page.plan = { finish: p.plan.finish, rows: new Map(p.plan.rows.map(r => [r.id, r])) }; refresh() }
      if (p.forecast) { page.forecast = p.forecast; ends(); week() }
      whatifBar(); return }
    F.saw(p);
    if (p.failed) { say('It stopped: ' + p.failed); return }
    if (p.rows) { rows = geometry(p.rows); I = island(rows); start() }
    if (p.open) { page.open = p.open; say('Working out the critical path and the forecast…'); refresh(); awp(); view.drawn().then(unveil) }
    if (p.plan) { page.plan = { finish: p.plan.finish, rows: new Map(p.plan.rows.map(r => [r.id, r])) }; refresh() }
    if (p.forecast) { page.forecast = p.forecast; say(''); ends(); week(); document.body.dataset.done = '1' }
  };
  // a what-if (the closed loop): these open items closed today, the rest as recorded; the worker runs open-items and PATH
  // again over the lab's copy (nothing written), and the pieces they held, their IWPs and the P80 move on screen
  let asked = 0;
  const ask = ids => {
    if (!ids.length) { if (page.base) Object.assign(page, page.base); page.base = page.whatif = null; refresh(); awp(); ends(); week(); whatifBar(); return }
    page.base ??= { open: page.open, plan: page.plan, forecast: page.forecast }; const n = ++asked; page.whatif = { ids, n };
    if (kept) helper(); if (facts) facts.postMessage({ whatif: ids }); else (async () => { const { whatIf } = await import('./4d-facts.js'); for await (const p of whatIf(ids)) on({ ...p, whatif: n }) })();
    whatifBar() };
  document.addEventListener('click', e => { const b = e.target.closest('[data-resolve]'); if (!b) return; e.preventDefault(); const id = b.dataset.resolve; ask(id ? [...new Set([...(page.whatif?.ids ?? []), id])] : []) });
  function whatifBar() {
    const el = $('#whatif'), w = page.whatif; if (!w) { el.hidden = true; return } el.hidden = false;
    const b = page.base.forecast, f = page.forecast, moved = f && f !== b ? Math.round((day(b.p80) - day(f.p80)) / 864e5) : null;
    const names = w.ids.map(id => { const i = page.base.open.find(x => x.id === id); return i ? `${said(i.kind)} ${named(i.kind, i.id, i.title)}` : esc(id) }).join(', ');
    const floats = w.ids.flatMap(id => page.base.open.find(x => x.id === id)?.holds ?? []).map(h => page.base.plan?.rows.get(h)?.float).filter(x => x != null), least = floats.length ? Math.min(...floats) : null;
    el.innerHTML = `<span class="lv">What if</span> ${names} closed today<br><b class="k-num">P80 ${dmy(b.p80)} → ${f && f !== b ? dmy(f.p80) : '…'}</b> <span class="st">${moved === null ? 'working it out' : moved > 0 ? `${moved} days sooner` : moved < 0 ? `${-moved} days later` : f.settled && least !== null ? `no change: the work it held has ${least} working days of float` : 'no change so far'}${f && f !== b ? `; ${f.runs.toLocaleString('en-CA')} runs${f.settled ? '' : ', more coming'}` : ''}</span> <button type="button" class="k-btn" data-resolve="">Back to the records</button>`;
  }
  // the facts: the worker the page started before this module loaded (its early messages kept), else here; its runs wait while the page is hidden
  const here = async () => { try { const { facts: run } = await import('./4d-facts.js'); for await (const p of run()) on(p) } catch (e) { on({ failed: e.message }) } };
  if (facts) { facts.onmessage = e => on(e.data); facts.onerror = e => { e.preventDefault(); facts.terminate(); facts = null; here() }; for (const p of early.splice(0)) on(p) }
  else if (kept) setTimeout(() => {
    // Published facts are one immutable snapshot: accept it in a single turn.
    const batch = Object.assign({}, ...early.splice(0));
    if (!batch.rows || !batch.open || !batch.plan || !batch.forecast) { for (const [k,v] of Object.entries(batch)) on({[k]:v}); return }
    rows = geometry(batch.rows); I = island(rows); page.open = batch.open;
    page.plan = { finish: batch.plan.finish, rows: new Map(batch.plan.rows.map(r => [r.id,r])) };
    page.forecast = batch.forecast; F.saw(batch); start(); awp(); say(''); document.body.dataset.done = '1';
  }); else here();   // once this function has made everything on() uses
  addEventListener('visibilitychange', () => facts?.postMessage({ hidden: document.hidden }));
  // the worker for a what-if, with the facts kept at publish: started when a held piece is picked, ready by the tap
  function helper() { if (facts || !kept) return facts;
    try { facts = new Worker('4d-facts.js?whatif', { type: 'module' }); facts.onmessage = e => on(e.data); facts.onerror = e => { e.preventDefault(); facts?.terminate(); facts = null; kept = false } } catch { kept = false }
    return facts }

  // ---- the model: every piece added once, then set for the day and the mode
  function start() {
    for (const c of I.context) if (/Shoreline/.test(c.element)) view.shore(c.box);
    for (const s of rows.surfaces ?? []) if (s.kind === 'existing') view.lakebed(s);   // the lakebed under the water (decision 146)
    for (const p of I.pieces) { const look = lookOf(p.element);
      view.add(p.id, p.shapes, { kind: look, kinds: look === 'glass' ? p.shapes.map((_, i) => i === 0 ? 'podium' : 'glass') : null, colour: p.colour, label:p.name, axis: GROWS[p.element] ?? 'up', frame: look === 'glass', spin: /Turbine/.test(p.element) }) }
    if(params.has('embed')&&Array.isArray(placements)&&placements.length)document.body.dataset.sitePlacements=JSON.stringify(I.pieces.filter(p=>placements.some(c=>c.id===p.id)).map(p=>({id:p.id,box:p.box})));
    const sc = sceneryOf(I); view.scenery('works', sc.works); view.scenery('done', sc.done);
    frame(); addEventListener('resize', frame);
    page.date = rows.today; ends(); refresh();
    frameElement?.dispatchEvent(new CustomEvent('taskiap-site-ready'));
    if (!page.open) say(`${I.pieces.length} pieces of the model, each built by its activity. Working out what holds them…`);
    F.step('model', 'on');
    view.drawn().then(() => { performance.mark('4d-island'); document.body.dataset.drawn = '1'; facts?.postMessage({ drawn: true }); setTimeout(lit); F.step('model', 'ok'); page.drawn = true; unveil(); setTimeout(() => { page.waited = true; unveil() }, 2000) });   // the island on screen
  }
  // the view: the island from the south-southeast, the city on the shore behind it; a tall screen stands further back to hold the same island
  let stageSize='';
  const frame = (force = false) => { const r = $('#gl').getBoundingClientRect(), tall = r.height > r.width, key=r.width+'x'+r.height; if(force!==true&&key===stageSize)return;stageSize=key;
    if (hero) return view.fit(...HERO[tall ? 'tall' : 'wide']);
    view.fit([-720, 720, -460, 430, 0, 330], { bearing: 162, tilt: tall ? 32 : 24, closer: tall ? 0.72 : r.width/r.height>1.8 ? 0.48 : 0.56, lift: tall ? 55 : 70 }) };
  // the slider: a week a step from the first day of work to PATH's P80 (the plan's finish until the runs are in)
  function ends() {
    const last = page.forecast?.p80 ?? I.project?.finish ?? '2031-06-30', n = Math.ceil((day(last) - day(FIRST)) / WEEK), r = $('#date');
    r.min = 0; r.max = n; r.value = Math.round((day(page.date) - day(FIRST)) / WEEK);
    const at = (day(rows.today) - day(FIRST)) / WEEK / n * 100; $('#todayMark').style.left = `calc(${at}% + ${(0.5 - at / 100) * 22}px)`;
    $('#first').textContent = dmy(FIRST); $('#last').textContent = page.forecast ? `${dmy(last)} (P80)` : dmy(last);
  }
  const isToday = () => page.date === rows.today;
  // what holds a piece today: the open items holding its own activity (open-items' holds), while that activity isn't done
  const holdsIndex = new WeakMap();
  function indexedHolds(open) {
    if (!open) return new Map();
    if (!holdsIndex.has(open)) { const by = new Map(); for (const item of open) for (const id of new Set(item.holds)) { if (!by.has(id)) by.set(id,[]); by.get(id).push(item) } holdsIndex.set(open,by) }
    return holdsIndex.get(open);
  }
  const heldIn = (open,p) => !open || (+p.act?.pct || 0) >= 100 ? [] : indexedHolds(open).get(p.comp.activity) ?? [], heldBy = p => heldIn(page.open,p);
  const freed = p => page.whatif && isToday() && heldIn(page.base.open, p).length > 0 && !heldBy(p).length;   // held as recorded, not in the what-if: its constraint met
  // an IWP's readiness today: done; held (open items hold its activities not done; with none of its own, its CWP's);
  // released (issued to the field: in progress, and nothing holds it); or planned (not issued yet, nothing holding it)
  function iwpState(w) {
    if(iwpRows!==rows||iwpOpen!==page.open){iwpCache=new Map();iwpRows=rows;iwpOpen=page.open}
    if(iwpCache.has(w.id))return iwpCache.get(w.id);
    const state=computeIwpState(w);iwpCache.set(w.id,state);return state;
  }
  function computeIwpState(w) {
    if (/^Complete/.test(w.status)) return { state: 'done', items: [] };
    let acts = rows.activities.filter(a => a.wbs === w.id); if (!acts.length) acts = rows.activities.filter(a => a.wbs === w.parent);
    const ids = acts.filter(a => (+a.pct || 0) < 100).map(a => a.id), items = (page.open ?? []).filter(i => i.holds.some(h => ids.includes(h)));
    return { state: items.length ? 'held' : /^(In progress|Released|Issued)/.test(w.status) ? 'released' : 'planned', items };
  }
  // a piece's AWP state: its IWP's, or its CWP's IWPs' together; with no IWP, done or none
  const iwpsOf = p => { const w = I.wbs.get(p.comp.wbs); return w?.type === 'IWP' ? [w] : I.under(p.comp.wbs).map(id => I.wbs.get(id)).filter(x => x?.type === 'IWP') };
  function pieceAwp(p) {
    const iwps = iwpsOf(p);
    if (!iwps.length) return (+p.act?.pct || 0) >= 100 ? 'done' : 'none';
    const s = iwps.map(iwpState); return s.some(x => x.state === 'held') ? 'held' : s.every(x => x.state === 'done') ? 'done' : s.some(x => x.state === 'released') ? 'released' : 'planned';
  }
  // the AWP colours: the two statuses from the kit (held is late, released a satisfied constraint); the rest are what
  // clay looks like in the 3D, the same in either theme
  const paintOf = s => ({ held: css('--late'), released: css('--met'), done: '#e4e0d8', planned: '#a9b6c4', none: '#7b8087' })[s];

  // SITE and its embedded demo share timeline and model element IDs, never store contents.
  let fromSite = false, lastSiteDay, lastSitePiece;
  addEventListener('taskiap-site-sync', e => {
    if (!I) return;
    const { day: date, chosen } = e.detail;
    const id = I.pieces.some(p => p.id === chosen) ? chosen : '';
    fromSite = true;
    if (date && date !== page.date && page.mode !== 'awp') { page.date = date; ends(); refresh() }
    if (id !== (page.picked[0] ?? '')) pick(id ? [id] : [], 'site');
    fromSite = false;
    lastSiteDay = page.date; lastSitePiece = page.picked[0] ?? '';
  });
  // ---- the day picked: each piece's state, the lines under it
  function refresh() {
    if (!I) return; const d = page.date, picked = new Set(page.picked), today = isToday(); let built = 0;
    for (const p of I.pieces) { const f = done(p.act, d, rows.today), n = today ? heldBy(p).length : 0;
      if (page.mode === 'awp') view.set(p.id, { show: 'built', fraction: 1, paint: paintOf(pieceAwp(p)), held: 0, picked: picked.has(p.id), crane: false });
      else view.set(p.id, { show: f <= 0 ? 'ghost' : f >= 1 ? 'built' : 'rising', fraction: f, skin: p.then.length ? done(p.then[0], d, rows.today) : null, paint: freed(p) ? css('--met') : null, held: n, picked: picked.has(p.id), crane: tower(p.element) });
      view.spin(p.id, page.mode !== 'awp' && f >= 1); if (f >= 1) built++ }
    const fill = I.pieces.find(p => /Reclaimed Island/.test(p.element)), dress = page.mode === 'awp' ? '' : built === I.pieces.length ? 'done' : fill && done(fill.act, d, rows.today) >= 1 ? 'works' : '';
    if (dress !== dressed) { view.showScenery('works', dress === 'works'); view.showScenery('done', dress === 'done'); dressed = dress } view.look(page.mode === 'awp');
    document.body.dataset.built = built; $('#when').textContent = dmy(d); $('#whenNote').textContent = page.mode === 'awp' ? 'Today' : today ? 'Today' : day(d) < day(rows.today) ? 'Done to date' : 'The plan';
    if (frameElement && !fromSite && (d !== lastSiteDay || (page.picked[0] ?? '') !== lastSitePiece)) {
      const chosen = page.picked[0] ?? '';
      const detail = {};
      if (lastSiteDay !== undefined && d !== lastSiteDay) detail.day = d;
      if (lastSitePiece !== undefined && chosen !== lastSitePiece) detail.chosen = chosen;
      lastSiteDay = d; lastSitePiece = chosen;
      if (Object.keys(detail).length) frameElement.dispatchEvent(new CustomEvent('taskiap-site-change', { detail }));
    }
    week(); legend(); tag(); if (page.picked.length) card(I.pieces.find(p => p.id === page.picked[0]));
  }
  function week() {
    if (!I) return;const key=[I,page.date,page.open,page.plan,page.forecast];if(key.every((v,i)=>v===weekKey[i]))return;weekKey=key; const d = page.date, s = day(d), e = s + 6 * 864e5, list = (as, n = 3) => as.length ? as.slice(0, n).map(a => esc(a.name)).join('; ') + (as.length > n ? `; and ${as.length - n} more` : '') : '';
    const acts = rows.activities, starts = acts.filter(a => day(a.start) >= s && day(a.start) <= e), ends = acts.filter(a => day(a.finish) >= s && day(a.finish) <= e && a.finish !== a.start);
    const model = I.pieces.reduce((t, p) => t + (+p.comp.cost || 0), 0), placed = I.pieces.reduce((t, p) => t + (+p.comp.cost || 0) * progress(p, d, rows.today), 0);
    const committed = rows.commitments.reduce((t, c) => t + (+c.value || 0), 0), invoiced = rows.commitments.reduce((t, c) => t + (+c.invoiced || 0), 0);
    let crit = '';
    if (!page.plan) crit = 'Working out the critical path…';
    else { const on = acts.filter(a => day(a.start) <= e && day(a.finish) >= s && done(a, d, rows.today) < 1), c = on.filter(a => page.plan.rows.get(a.id)?.critical);
      if (c.length) crit = `<b>Critical:</b> ${list(c)} (no float)`;
      else { const near = on.filter(a => page.plan.rows.has(a.id)).sort((a, b) => page.plan.rows.get(a.id).float - page.plan.rows.get(b.id).float)[0];
        crit = near ? `<b>Nothing critical this week.</b> Least float: ${esc(near.name)}, ${page.plan.rows.get(near.id).float} working days` : '<b>Nothing critical this week.</b>' } }
    const heldNow = page.open ? I.pieces.filter(p => heldBy(p).length) : [];
    const next = (k, after) => { const a = acts.filter(x => day(x[k]) > after).sort((x, y) => day(x[k]) - day(y[k]))[0]; return a ? `nothing this week; next, ${esc(a.name)} on ${dmy(a[k])}` : 'nothing' };
    const going = acts.filter(a => day(a.start) <= e && day(a.finish) >= s && a.start !== a.finish && done(a, d, rows.today) < 1).length, f = page.forecast;
    $('#week').innerHTML = `<li><b>Under way:</b> ${going} activities</li><li><b>Starts:</b> ${list(starts) || next('start', e)}</li><li><b>Finishes:</b> ${list(ends) || next('finish', e)}</li>`
      + `<li><b>In place:</b> <span class="k-num" id="placed">${money(placed)}</span> of the model's ${money(model)} (${Math.round(placed / model * 100)}%)</li>`
      + `<li><b>Committed:</b> <span class="k-num">${money(committed)}</span>; invoiced to today <span class="k-num">${money(invoiced)}</span></li>`
      + `<li>${crit}</li>`
      + `<li>${page.open ? `<b>Held today:</b> ${heldNow.length} pieces, by ${new Set(heldNow.flatMap(p => heldBy(p).map(i => i.id))).size} open items` : 'Working out what holds the work…'}</li>`
      + `<li>${f ? `<b>Finish:</b> P50 ${dmy(f.p50)}, P80 ${dmy(f.p80)} <span class="st">(PATH's runs: ${f.runs.toLocaleString('en-CA')}${f.settled ? '' : ', more coming'})</span> <a href="fmc-example.html">Fixed-example risk study</a> · <a href="../apps/path.html?show=fmc">Current PATH risk</a>` : 'Working out the forecast…'}</li>`;
    $('#placed').dataset.value = Math.round(placed);
  }
  function legend() {
    const items = page.mode === 'awp' ? [['done', 'Done'], ['released', `${abbr('IWP')} released`], ['held', `${abbr('IWP')} held`], ['planned', `${abbr('IWP')} planned`], ['none', `No ${abbr('IWP')}`]]
      : [['ghost', 'Not started'], ['built', 'Built, or going up'], ...(isToday() ? [['held', 'Held today · tap numbered badge']] : []), ...(page.whatif && isToday() ? [['released', 'Free in the what-if']] : [])];
    const html=items.map(([k,t])=>`<li><i class="sw ${k}"></i>${t}</li>`).join(''),el=$('#legend');if(el._html!==html)el.innerHTML=el._html=html;
  }
  // the tag over the island for a piece picked: its name and state, and a way to its card (far down the page on a phone)
  function tag() {
    const el = $('#tag'), p = page.picked.length && I.pieces.find(x => x.id === page.picked[0]); if (!p) { el.hidden = true; return }
    const items = isToday() ? heldBy(p) : [], f = progress(p, page.date, rows.today), st = pieceAwp(p);
    el.innerHTML = `<b>${esc(p.name)}${page.picked.length > 1 ? ` and ${page.picked.length - 1} more` : ''}</b><span>${page.mode === 'awp' ? { done: 'Done', held: `${abbr('IWP')} held`, released: `${abbr('IWP')} released`, planned: `${abbr('IWP')} planned`, none: `No ${abbr('IWP')}` }[st] : `${Math.round(f * 100)}% done${items.length ? `; held by ${items.length}` : ''}`}</span><a href="#picked" target="_self">Details</a>`;
    el.hidden = false;
  }

  // ---- a piece picked: its name, activity (and a tower's finishing work), work packages, cost and what holds it
  function card(p) {
    const el = $('#picked'); if (!p) { el.hidden = true; return } el.hidden = false;
    const items = heldBy(p), st = pieceAwp(p); if (items.length && isToday()) helper()?.postMessage({ warm: true });
    const line = (a, label) => `<li><span class="lv">${label}</span> ${link('activities', a.id)} ${esc(a.name)}<br><span class="st">${dmy(a.start)} to ${dmy(a.finish)}; ${+a.pct || 0}% today${isToday() ? '' : `; ${Math.round(done(a, page.date, rows.today) * 100)}% on ${dmy(page.date)}`}</span></li>`;
    const chip = { done: '<span class="k-chip">Done</span>', held: `<span class="k-chip late">${abbr('IWP')} held</span>`, released: `<span class="k-chip met">${abbr('IWP')} released</span>`, planned: `<span class="k-chip">${abbr('IWP')} planned</span>`, none: `<span class="k-chip">No ${abbr('IWP')}</span>` }[page.open ? st : 'none'];
    const levels = p.chain.filter(w => w.parent).map(w => `<li><span class="lv">${w.parent === I.root ? 'Area' : abbr(w.type)}</span> ${link('wbs', w.id)} ${esc(w.name)}</li>`).join('');
    // its IWPs held by work beside it in the same package: said here too, so the chip and the list agree
    const beside = page.open ? iwpsOf(p).map(w => [w, iwpState(w)]).filter(([, s]) => s.state === 'held' && s.items.some(i => !items.includes(i))) : [];
    const iwpHolds = beside.map(([w, s]) => `<li>${abbr('IWP')} ${named('wbs', w.id, w.name)}: held by ${s.items.filter(i => !items.includes(i)).map(i => `${said(i.kind)} ${link(i.kind, i.id)}`).join(', ')}</li>`).join('');
    const holds = !page.open ? '<li>Working out what holds it…</li>' : items.length ? items.map(i => { const through = i.by?.[i.holds.indexOf(p.comp.activity)] ?? [];
      return `<li>${link(i.kind, i.id)} ${said(i.kind)}: ${esc(i.title)} <span class="st">${esc(i.status)}${i.date ? `, needed ${dmy(i.date)}` : ''}${through.length ? `, through ${through.map(esc).join(', ')}` : ''}</span>${page.forecast?.settled || page.whatif ? ` <button type="button" class="k-btn whatif-go" data-resolve="${esc(i.id)}">What if it's closed today</button>` : ''}</li>` }).join('') : `<li>Nothing open holds ${beside.length ? 'its own activity' : 'it'} today.</li>`;
    el.innerHTML = `<header><h3>${esc(p.name)}</h3>${chip}</header>
<ul class="facts">${p.act ? line(p.act, 'Activity') : ''}${p.then.map(a => line(a, 'Then')).join('')}${levels}
<li><span class="lv">Cost</span> <span class="k-num">${money(+p.comp.cost || 0)}</span> <span class="st">(${esc(p.comp.id)}); in place ${money((+p.comp.cost || 0) * progress(p, page.date, rows.today))} on ${dmy(page.date)}</span></li>${groundOf(p)}</ul>
<h4>What holds it today</h4><ul class="facts holds">${holds}${iwpHolds}</ul>`;
  }
  // the ground under a piece (decision 146): the fill or cut from the lakebed as surveyed to the design surfaces inside its box, by the engine
  function groundOf(p) {if(!groundFacts.has(p))groundFacts.set(p,groundMarkup(p));return groundFacts.get(p)}
  function groundMarkup(p) {
    const bed = (rows.surfaces ?? []).find(s => s.kind === 'existing'); if (!bed || lookOf(p.element) !== 'fill') return '';   // the fill's own pieces only: a tower stands on the fill, it isn't it
    const sum = (rows.surfaces ?? []).filter(s => s.kind === 'design').map(s => cutFill(bed, s, p.box)).reduce((a, b) => ({ fill: a.fill + b.fill, cut: a.cut + b.cut, area: a.area + b.area }), { fill: 0, cut: 0, area: 0 });
    if (!sum.area) return '';
    const m3 = v => v >= 1e6 ? `${(v / 1e6).toFixed(2)} million m³` : `${Math.round(v / 1000).toLocaleString('en-CA')},000 m³`;
    return `<li><span class="lv">Ground</span> ${sum.fill ? `fill ${m3(sum.fill)}` : ''}${sum.fill && sum.cut ? ', ' : ''}${sum.cut ? `dredged ${m3(sum.cut)}` : ''} <span class="st">over ${(sum.area / 1e4).toFixed(1)} ha, from the lakebed as surveyed to the finished grade</span></li>`;
  }
  function pick(ids, from, line) {
    page.picked = ids; refresh(); if (!ids.length) { card(null); mark(); return }
    mark(line); if (from === 'list') view.focus(ids);
    if (from === 'list') { const b = $('#stage').getBoundingClientRect(); if (b.top < 0 || b.bottom > innerHeight) $('#stage').scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }   // the move and the pick, in view
    if (from === 'model' && page.mode === 'awp') $('#awp li.on')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  // the line a pick lights: the one tapped; for a piece tapped in the model, the most specific line naming it (its IWP before its CWP and CWA)
  const LEVEL = ['piece', 'iwp', 'ewp', 'cwp', 'cwa'];
  const mark = line => { const lis = [...document.querySelectorAll('#awp li[data-pieces]')], has = li => li.dataset.pieces.split(' ').some(x => page.picked.includes(x));
    const rank = li => li.dataset.pieces.split(' ').length * 10 + LEVEL.indexOf(li.className.split(' ')[0]), best = Math.min(...lis.filter(has).map(rank));
    for (const li of lis) li.classList.toggle('on', page.picked.length > 0 && (line ? li === line : has(li) && rank(li) === best)) };

  // ---- AWP, today: the areas in path-of-construction order; each CWA, CWP and IWP under it, the EWPs, and the pieces with no IWP
  function awp() {
    const piecesUnder = id => { for (let w = I.wbs.get(id); w; w = I.wbs.get(w.parent)) { const ids = I.under(w.id), ps = I.pieces.filter(p => ids.includes(p.comp.wbs)); if (ps.length) return ps.map(p => p.id) } return [] };
    const chipOf = s => ({ done: '<span class="k-chip">Done</span>', held: '<span class="k-chip late">Held</span>', released: '<span class="k-chip met">Released</span>', planned: '<span class="k-chip">Planned</span>' })[s];
    const ewps = id => rows.packages.filter(k => k.cwp === id).map(k => { const holds = (page.open ?? []).some(i => i.id === k.id);
      return `<li class="ewp" data-pieces="${piecesUnder(id).join(' ')}"><span class="lv">${abbr('EWP')}</span> ${named('packages', k.id, k.title)} <span class="k-chip${holds ? ' late' : ''}">${esc(k.status)}</span></li>` }).join('');
    const line = w => {
      if (w.type === 'IWP') { const s = iwpState(w); return `<li class="iwp" data-pieces="${piecesUnder(w.id).join(' ')}"><span class="lv">${abbr('IWP')}</span> ${named('wbs', w.id, w.name)} ${chipOf(s.state)}${s.items.length ? `<span class="by">${s.items.map(i => `${said(i.kind)} ${link(i.kind, i.id)}: ${esc(i.title)}`).join('<br>')}</span>` : ''}</li>` }
      const kids = (I.kids.get(w.id) ?? []).map(line).join(''), own = /^(CWA|CWP)$/.test(w.type) ? `<li class="${w.type.toLowerCase()}" data-pieces="${piecesUnder(w.id).join(' ')}"><span class="lv">${abbr(w.type)}</span> ${named('wbs', w.id, w.name)} <span class="st">${esc(w.status)}</span></li>` : '';
      return own + ewps(w.id) + kids;
    };
    const areas = (I.kids.get(I.root) ?? []).map(a => {
      const ids = I.under(a.id), mine = I.pieces.filter(p => ids.includes(p.comp.wbs)), loose = mine.filter(p => { const w = I.wbs.get(p.comp.wbs); return !(w?.type === 'IWP' || I.under(p.comp.wbs).some(x => I.wbs.get(x)?.type === 'IWP')) });
      const body = (I.kids.get(a.id) ?? []).map(line).join('') + ewps(a.id) + loose.map(p => { const s = pieceAwp(p), items = heldBy(p);
        return `<li class="piece" data-pieces="${p.id}"><span class="lv">Piece</span> ${esc(p.name)} ${s === 'done' ? chipOf('done') : `<span class="k-chip">No ${abbr('IWP')}</span>`}${items.length && s !== 'done' ? `<span class="by">Held by ${items.map(i => `${said(i.kind)} ${link(i.kind, i.id)}`).join(', ')}</span>` : ''}</li>` }).join('');
      const held = mine.filter(p => pieceAwp(p) === 'held').length;
      return `<details open><summary><b>${esc(a.name)}</b> <span class="st">${mine.length} piece${mine.length === 1 ? '' : 's'}${held ? `, ${held} held` : ''}</span></summary><ul>${body}</ul></details>` }).join('');
    $('#awp').innerHTML = `<h2>Work packages today</h2><p class="st">The areas in path-of-construction order. Tap a line to find its pieces.</p>${areas}`;
    mark();
  }

  // ---- the controls: the date, Play (the whole span in about 25 seconds, however fast the device draws), the mode; a tap on a list line picks its pieces
  const at = v => { page.date = iso(day(FIRST) + v * WEEK); if (v === Math.round((day(rows.today) - day(FIRST)) / WEEK)) page.date = rows.today; refresh() };
  $('#date').addEventListener('input', e => at(+e.target.value));
  const stop = () => { cancelAnimationFrame(page.playing); page.playing = 0; $('#play').textContent = 'Play' };
  $('#play').addEventListener('click', () => {
    if (page.playing) return stop();
    const r = $('#date'); if (+r.value >= +r.max) r.value = 0; $('#play').textContent = 'Pause';
    const from = +r.value, t0 = performance.now(), rate = +r.max / 25000;
    const tick = now => { const v = Math.min(+r.max, Math.floor(from + (now - t0) * rate)); if (v !== +r.value) { r.value = v; at(v) } if (v >= +r.max) return stop(); page.playing = requestAnimationFrame(tick) };
    page.playing = requestAnimationFrame(tick);
  });
  $('#today').addEventListener('click', () => { stop(); page.date = rows.today; ends(); refresh() });
  for (const b of document.querySelectorAll('[data-mode]')) b.addEventListener('click', () => {
    page.mode = b.dataset.mode; for (const x of document.querySelectorAll('[data-mode]')) x.setAttribute('aria-pressed', String(x === b));
    const awpOn = page.mode === 'awp'; if (awpOn) { stop(); page.date = rows.today; ends() }   // AWP is today's: what holds a work package is known today only
    for (const x of ['#date', '#play', '#today']) $(x).disabled = awpOn;
    document.body.dataset.mode = page.mode; $('#awp').hidden = !awpOn; refresh() });
  $('#awp').addEventListener('click', e => { if (e.target.closest('a')) return; const li = e.target.closest('li[data-pieces]'); if (li && li.dataset.pieces) pick(li.dataset.pieces.split(' '), 'list', li) });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => refresh());

  // ---- the tour (?tour, or Take the tour): a minute in four steps, each moving this page; every figure is the page's own
  const TOUR = [
    { name: 'Plan it', ms: 13000, go() { if (page.mode !== 'build') fourD.mode('build'); stop(); page.date = rows.today; ends(); refresh() },
      say() { const f = page.forecast, crit = [...(page.plan?.rows.values() ?? [])].filter(r => r.critical).map(r => rows.activities.find(a => a.id === r.id)?.name).filter(Boolean);
        return `PATH runs the schedule ${f.runs.toLocaleString('en-CA')} times: half the runs finish by ${dmy(f.p50)}, four in five by <b>${dmy(f.p80)}</b> (the P80). Critical today: ${esc((crit[0] ?? 'nothing').split(':')[0])}.` },
      link: ['../apps/path.html', 'PATH'] },
    { name: 'See it', ms: 15000, go() { const r = $('#date'), end = Math.round((day(rows.today) - day(FIRST)) / WEEK), t0 = performance.now();
        const tick = now => { if (tour.step !== 1) return; const v = Math.min(end, Math.floor((now - t0) / 8000 * end)); r.value = v; at(v); if (v < end) requestAnimationFrame(tick); else { page.date = rows.today; refresh() } };
        requestAnimationFrame(tick) },
      say() { const placed = +$('#placed')?.dataset.value || 0, all = I.pieces.reduce((t, p) => t + (+p.comp.cost || 0), 0), held = I.pieces.filter(p => heldBy(p).length);
        return `Built from the schedule, week by week: <b>${money(placed)}</b> of ${money(all)} in place on ${dmy(page.date)}.${page.date === rows.today ? ` Numbered badges: ${held.length} pieces held by ${new Set(held.flatMap(p => heldBy(p).map(i => i.id))).size} open items.` : ''}` } },
    { name: 'Do it', ms: 17000, go() { fourD.mode('awp'); pick(['hi-tower-t2'], 'list'); setTimeout(() => { if (tour.step === 2) $('#picked [data-resolve]')?.click() }, 4500) },
      say() { const p = I.pieces.find(x => x.id === 'hi-tower-t2'), w = page.whatif, hold = page.base?.open.find(i => i.id === w?.ids[0]) ?? heldBy(p)[0];
        const iwp = iwpsOf(p)[0], b = page.base?.forecast, f = page.forecast;
        return `<abbr>AWP</abbr> releases work only when nothing holds it. ${iwp ? `<abbr>IWP</abbr> ${esc(iwp.name)}` : esc(p.name)} is held by ${hold ? `${said(hold.kind)} ${esc(hold.title)}` : 'an open item'}. ${w ? `Closed as a what-if: <b>released</b>, and PATH runs again (P80 ${dmy(b.p80)} → ${f !== b ? dmy(f.p80) : '…'}).` : 'Closing it as a what-if…'}` } },
    { name: 'Record it', ms: 12000, go() { if (page.whatif) ask([]); fourD.mode('build') },
      say: () => `Nothing above changed a record: a what-if isn't saved. A person applies a change, by hand or through a procedure they approved, and CORE's log names who and when.`,
      link: ['../apps/proposals.html', 'Changes waiting'] },
  ];
  const tour = { step: -1, timer: 0, at: 0 };
  function tourShow(k) {
    clearInterval(tour.timer); tour.step = k; const el = $('#tour');
    if (k < 0 || k >= TOUR.length) { el.hidden = true; document.body.classList.remove('touring'); if (k >= TOUR.length && page.whatif) ask([]); return }
    const t = TOUR[k]; document.body.classList.add('touring'); el.hidden = false; t.go(); tour.at = performance.now();
    const paint = () => { const left = Math.max(0, 1 - (performance.now() - tour.at) / t.ms);
      el.innerHTML = `<p class="lv">${k + 1} of ${TOUR.length} · ${t.name}</p><p>${t.say()}${t.link ? ` <a href="${t.link[0]}">${t.link[1]} ›</a>` : ''}</p>
<i class="bar" style="--left:${left}"></i><div class="tour-go"><button type="button" class="k-btn" data-tour="back"${k ? '' : ' disabled'}>Back</button><button type="button" class="k-btn primary" data-tour="next">${k === TOUR.length - 1 ? 'Done' : 'Next'}</button><button type="button" class="k-btn" data-tour="close">Close</button></div>`;
      if (!left) tourShow(k + 1) };
    paint(); tour.timer = setInterval(paint, 250);
  }
  $('#tour').addEventListener('click', e => { const b = e.target.closest('[data-tour]'); if (!b) return; const go = b.dataset.tour;
    tourShow(go === 'close' ? -1 : tour.step + (go === 'next' ? 1 : -1)) });
  $('#take').addEventListener('click', () => tourShow(0));
  addEventListener('keydown', e => { if (e.key === 'Escape' && tour.step >= 0) tourShow(-1) });
  // Speed: the look (the scene keeps it, for every page with one; decision 151), detail, shadows and wireframe, kept in this
  // browser and put on the scene once the model is in
  const SPEED = 'taskiap.4d.speed', pop = $('#model-settings-panel'), speedBtn = $('#model-settings'); let speed = {};
  try { speed = JSON.parse(localStorage.getItem(SPEED)) || {} } catch (e) {}
  const speedLit = () => { const now = { detail: 'auto', shadows: true, wire: false, ...speed, look: view.info.look }; document.documentElement.dataset.look = now.look;   // the legend's swatch in the look
    for (const b of pop.querySelectorAll('[data-k]')) { b.setAttribute('aria-pressed', String(String(now[b.dataset.k]) === b.value)); if (b.dataset.k === 'shadows') b.disabled = now.look === 'blueprint' } };   // the blueprint has no shadows
  const useSpeed = look => { view.speed({ ...speed, look }); speedLit() };
  $('#fit-model').addEventListener('click',()=>frame(true));
  speedBtn.addEventListener('click', () => { pop.hidden = !pop.hidden; speedBtn.setAttribute("aria-expanded", String(!pop.hidden)); speedLit() });
  pop.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; if (b.dataset.k === 'look') return useSpeed(b.value);
    speed[b.dataset.k] = b.dataset.k === 'detail' ? b.value : b.value === 'true'; try { localStorage.setItem(SPEED, JSON.stringify(speed)) } catch (e) {} useSpeed() });
  const closeSettings = () => { pop.hidden = true; speedBtn.setAttribute('aria-expanded','false') };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { closeSettings(); speedBtn.focus() } });
  document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!speedBtn.contains(e.target))closeSettings()});
  if (Object.keys(speed).length) useSpeed();   // Escape ends the tour, as a close button would
  const touring = /[?&]tour\b/.test(location.search);
  if (touring) { const ready = () => page.drawn && page.forecast?.settled ? tourShow(0) : setTimeout(ready, 200); ready() }
  // ---- the right-click menu (decision 144): a piece's own on a right-click in the model, opened as it's let go, once the
  // scene has picked what's under it (a right-drag moves the view); a link's anywhere else. Show in 4D (?show=) lights the
  // pieces a record names: its own component, or those its activity builds
  function lit() {
    const u = new URL(location.href), want = (u.searchParams.get('show') || '').split(',').filter(Boolean), what = u.searchParams.get('for') || want[0]; if (!want.length) return;
    const ids = I.pieces.filter(p => [p.id, p.comp.id, p.act?.id].some(x => want.includes(x))).map(p => p.id), el = Object.assign(document.createElement('p'), { className: 'st lit', role: 'status' });
    el.textContent = ids.length ? `${ids.length} piece${ids.length === 1 ? '' : 's'} for ${what}, picked in the model.` : `Nothing in the model for ${what}.`;
    document.querySelector('.lead').after(el); if (ids.length) pick(ids, 'list');
  }
  if(frameElement?.title === 'Harbour Island in 4D') delete document.documentElement.dataset.preview;
  const preview = document.documentElement.hasAttribute('data-preview');
  if (preview) { $('.side').inert=true; $('#tag').inert=true; }
  addEventListener('taskiap-site-active',()=>{delete document.documentElement.dataset.preview;$('.side').inert=false;$('#tag').inert=false;const b=$('#site-xray-action');if(b)b.disabled=false});
  import('../host/menu.js').then(M => {
    M.attach({ targetOf: el => M.linkTarget(el), itemsFor: M.linkItems });
    const gl = $('#gl'); let down = null;
    const siteFrame = !!frameElement && new URLSearchParams(location.search).has('embed');
    const xray=p=>!document.documentElement.hasAttribute('data-preview')&&frameElement?.dispatchEvent(new CustomEvent('taskiap-site-xray',{detail:{id:p?.id||'',label:p?.name||''}}));
    if(siteFrame){
      const b=Object.assign(document.createElement('button'),{id:'site-xray-action',disabled:document.documentElement.hasAttribute('data-preview'),type:'button',textContent:'X-ray',title:'See the selected record’s project relationships',className:$('#model-settings').className});
      b.onclick=()=>xray(I?.pieces.find(x=>x.id===page.picked[0]));$('#model-settings').before(b);
    }
    const items = p => { const go = address('components', p.comp.id), here = new URL(`4d.html?show=${encodeURIComponent(p.comp.id)}&for=${encodeURIComponent(p.comp.id)}`, location.href).href;
      return { head: { id: p.comp.id, title: p.name }, groups: [[siteFrame&&!document.documentElement.hasAttribute('data-preview')&&{text:'X-ray',act:()=>xray(p)},go && { text: 'Open', href: go }, { text: 'Zoom to it', act: () => view.focus([p.id]) }, { text: 'What holds it', act: () => $('#picked').scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }],
        [{ text: 'Copy link', copy: here }, { text: 'Copy id', copy: p.comp.id }]] } };
    gl.addEventListener('contextmenu', e => e.preventDefault());
    gl.addEventListener('pointerdown', e => { down = e.button === 2 ? [e.clientX, e.clientY] : null });
    gl.addEventListener('pointerup', e => { if (document.documentElement.hasAttribute('data-preview') || e.button !== 2 || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) >= 6 || !I) return; down = null;
      const p = I.pieces.find(x => x.id === page.picked[0]);
      M.show(p ? { el: gl, items: () => items(p) } : { el: gl, items: () => ({ groups: [[{ text: 'Copy page link', copy: location.href }]] }) }, { x: e.clientX, y: e.clientY, from: gl }) });
  }).catch(() => {});
  window.fourD = { page, tour: k => tourShow(k), speed: ({ look, ...v } = {}) => { speed = v; useSpeed(look) }, get info() { return view.info }, pixels: () => view.pixels(), set: d => { page.date = d; ends(); refresh() }, mode: m => document.querySelector(`[data-mode=${m}]`).click(), pick: id => pick([id], 'model') };
}
