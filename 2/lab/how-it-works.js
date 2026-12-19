// How TaskIAP is built, in one picture: the rings from the inside out (the CORE engine, the outer ring, the apps, the
// screens), SQLite under them and what it all runs on, as one SVG laid out for the width it has; a tap shows what a box
// holds. Numbers: 4d-kept.js at once, then the lab's own SQLite copy of the demonstration (never the visitor's records).
import kept from './4d-kept.js';
import { store, K, dmy } from './lab.js';
import { APPS, late } from '../demo/apps.js';
import { GLOSSARY } from '../host/glossary.js';
import { SIZE } from '../../engine/fmc-pool.js';

const NS = 'http://www.w3.org/2000/svg', A = '../apps/', R = kept.rows;
// the long names (decision 149) and the glossary's, for hover
const LONG = { CORE: 'Common Official Record Environment', SITE: 'Schedule In The Environment', PATH: 'Predicting All The Holdups', TODAY: 'The One Daily Agenda, Yours',
  SCOPE: 'Structured Cost Outline of Project Elements', PACK: 'Packages Assembled, Constraints Known', TRACE: 'Trail of Records, Approvals, Changes and Evidence',
  FMC: 'Full Monte Carlo', BIM: 'building information modelling', ...GLOSSARY };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ab = t => `<abbr title="${esc(LONG[t])}">${t}</abbr>`;
// a tiny module that only validates where WebAssembly has SIMD (one i8x16.splat)
const SIMD = (() => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])) } catch { return false } })();
const GPU = typeof navigator !== 'undefined' && 'gpu' in navigator;

// the picture: each ring holds its boxes, then the ring inside it; the engine's floor is the store
const TREE = { id: 'screens', label: 'The screens people use', note: 'a phone, a desk, the wall', flow: ['propose', 'apply', 'named'],
  inner: { id: 'apps', label: 'Apps', note: 'each on the records, never on another app', boxes: ['TODAY', 'PATH', 'SITE', 'SCOPE', 'PACK', 'TRACE', 'PULSE', 'XTRUD', 'CORE'],
    inner: { id: 'outer', label: 'Outer ring', note: 'runs by itself', boxes: ['sops', 'forecast', 'queue'],
      inner: { id: 'engine', label: 'CORE engine', note: 'one of everything', boxes: ['loop', 'trace', 'time', 'fmc', 'geo'], floor: 'store' } } } };
const BASE = [{ id: 'sqlite', label: 'SQLite in this browser', note: 'the one source of truth', boxes: ['records', 'derived', 'log', 'versions'], base: true },
  { id: 'runs', label: 'What it runs on', boxes: ['wasm', 'gpu', 'js'] }];
const names = f => ({ propose: ['AI', 'proposes'], apply: ['A person', 'applies'], named: ['TRACE', 'names them'],
  TODAY: ['TODAY', 'your day'], PATH: ['PATH', 'the schedule'], SITE: ['SITE', 'map and model'], SCOPE: ['SCOPE', 'WBS and cost'], PACK: ['PACK', 'work packages'],
  TRACE: ['TRACE', 'every change'], PULSE: ['PULSE', 'chat and field'], XTRUD: ['XTRŮD', 'the model'], CORE: ['CORE', 'every record'],
  sops: ['Procedures', 'once approved'], forecast: ['Forecast', 'proposes'], queue: ['Assistant queue', 'proposes'],
  loop: ['One loop', 'events, turns'], trace: ['TRACE', 'who did what'], time: ['Time', 'one calendar'], fmc: ['FMC', 'Monte Carlo'], geo: ['Geo and BIM', 'one anchor'],
  store: ['One store', 'the only way records are kept'],
  records: ['Records', f ? `${K(f.records)} rows` : 'reading…'], derived: ['Derived', 'kept in step'], log: ['Change log', f ? `${K(f.log)} writes` : 'reading…'], versions: ['Versions', 'only added to'],
  wasm: ['WebAssembly SIMD', 'dense work'], gpu: ['WebGPU', 'parallel work'], js: ['JavaScript', 'thin glue'] });
const PANEL = { propose: 'apply', named: 'apply' };   // the three steps of the screens' row share one panel
const hover = { TODAY: 'TODAY', PATH: 'PATH', SITE: 'SITE', SCOPE: 'SCOPE', PACK: 'PACK', TRACE: 'TRACE', trace: 'TRACE', named: 'TRACE', CORE: 'CORE', fmc: 'FMC', geo: 'BIM' };

// what each box holds: a heading, a few bullets, record chips, and a page where it can be seen
const n = (f, k) => f ? K(f[k]) : '…';
const INFO = {
  screens: () => ({ h: 'The screens people use', li: ['A phone first, then a desk and the wall: the same pages.', 'One menu, the project home, and Find on every page (Ctrl-K or ⌘-K).', 'The tab only draws: a worker holds the store and runs the apps.', 'What you enter stays in this browser.'], go: [A + 'home.html', 'Open the project home'] }),
  apply: () => ({ h: 'AI proposes; people apply', li: ['An assistant or the forecast only proposes: before and after, who or what proposed it, and why.', 'A person applies it: by hand, through a procedure they approved, or through an assistant they delegated to on a scoped, recorded grant.', `Nothing writes records except through the loop; ${ab('TRACE')} names the person behind each change.`], go: [A + 'waiting.html', 'See changes waiting'] }),
  apps: () => ({ h: 'Apps', li: ['Each app is a page in the app language, run by one shell, on the same records.', 'An app never reaches into another: what two need moves into the engine or a shared piece.', 'One home for each fact: the schedule lives in PATH; SITE draws the same activities and keeps no copy.'], go: [A + 'index.html', 'Every app'] }),
  TODAY: f => ({ h: ab('TODAY'), li: ['What needs you today, one thing at a time, for a phone.', `${ab('RFI')}s with you or late, submittals to review, punch items to check, changes to decide, actions due.`, `Past their date today, ${dmy(R.today)}: <span class="num">${f ? f.late.length : '…'}</span>.`], ids: f?.late, go: [A + 'today.html', 'Open TODAY'] }),
  PATH: () => ({ h: ab('PATH'), li: ['The schedule: dates, float and the critical path. The one home of the activities.', `Plan finish <span class="num">${dmy(kept.plan.finish)}</span>; P50 <span class="num">${dmy(kept.forecast.p50)}</span>, P80 <span class="num">${dmy(kept.forecast.p80)}</span> from <span class="num">${K(kept.forecast.runs)}</span> runs with the risks and the open items holding work.`, 'A what-if sits beside the real schedule until a person applies it with a why.'], go: [A + 'path.html', 'Open PATH'] }),
  SITE: () => ({ h: ab('SITE'), li: ['The map and the model in one view, from the site\'s one anchor.', `It draws PATH's <span class="num">${R.activities.length}</span> activities and keeps no copy.`, 'A date shows it as built that day; tap a piece for when it goes in and what it costs.'], go: [A + 'site.html', 'Open SITE'] }),
  SCOPE: () => ({ h: ab('SCOPE'), li: [`The whole ${ab('WBS')} plus cost: the project down through each ${ab('CWA')}, ${ab('CWP')} and the ${ab('EWP')}, ${ab('PWP')} and ${ab('IWP')} under it.`, `<span class="num">${R.wbs.length}</span> parts in Harbour Island's ${ab('WBS')}, budgets rolled up.`], go: [A + 'wbs.html', 'Open the WBS'] }),
  PACK: () => ({ h: ab('PACK'), li: [`Work packages (${ab('AWP')}) with their constraints known: what holds each one, and until when.`, `Open items holding work today: <span class="num">${kept.open.length}</span>.`], ids: kept.open.map(o => [o.kind, o.id, o.title]), go: ['./4d.html', 'See readiness in 4D'] }),
  TRACE: f => ({ h: ab('TRACE'), li: ['Every change with who made it, when and why.', `<span class="num">${n(f, 'log')}</span> writes in this copy's log, never changed after.`, 'Undo is a new change; any date shows the records as they were.'], go: [A + 'waiting.html', 'See changes waiting'] }),
  PULSE: f => ({ h: 'PULSE', li: ['The project\'s chat with the field built in: a thread on every record, / to run any app\'s action, ? to ask the assistant.', 'A photo and the place go with each field report.', `<span class="num">${n(f, 'reports')}</span> field reports in the store.`], go: [A + 'pulse.html', 'Open PULSE'] }),
  XTRUD: () => ({ h: 'Xtrůd', li: ['Authors the model: the solids, drawings and quantities.', `Publishes derived rows: <span class="num">${R.elements.length}</span> model elements for <span class="num">${R.components.length}</span> components, read by SITE and 4D.`, 'Keeps no schedule, owners, rates or log of its own.'], go: ['./4d.html', 'See the model in 4D'] }),
  CORE: f => ({ h: ab('CORE'), li: [`Record types live here: ${ab('RFI')}s, permits, actions, field reports and the rest, each with its fields, links and history.`, `<span class="num">${n(f, 'records')}</span> records in <span class="num">${n(f, 'kinds')}</span> kinds; <span class="num">${n(f, 'own')}</span> are Harbour Island's, the rest the company's: people, procedures, standards, factors.`], go: [A + 'atlas.html', 'See every kind in the atlas'] }),
  outer: () => ({ h: 'Outer ring', li: ['What runs on the records by itself.', 'Procedures run once a person approves their revision; the forecast and the assistant queue only propose.'], go: [A + 'waiting.html', 'See changes waiting'] }),
  sops: f => ({ h: 'Procedures', li: [`<span class="num">${n(f, 'sops')}</span> procedures (${ab('SOP')}s), each with its purpose, roles, steps and checks.`, 'A person approves each revision; only then does it run on its own.', 'What it proposes waits in Changes waiting.'], go: [A + 'sops.html', 'Open the procedures'] }),
  forecast: () => ({ h: 'The forecast', li: [`The finish and the cost from P10 to P90 by ${ab('FMC')}, worked out again after every change and refined in the background.`, `Harbour Island: P50 <span class="num">${dmy(kept.forecast.p50)}</span>, P80 <span class="num">${dmy(kept.forecast.p80)}</span>, against the plan's <span class="num">${dmy(kept.plan.finish)}</span>.`, 'It proposes; it never moves a date.'], go: ['./fmc.html', 'See when Harbour Island finishes'] }),
  queue: () => ({ h: 'The assistant queue', li: ['Changes an assistant or a procedure proposes, each before and after, with who or what proposed it and why.', 'Nothing applies without a person\'s tap; the change is written with their name.'], go: [A + 'waiting.html', 'See changes waiting'] }),
  engine: () => ({ h: `${ab('CORE')} engine`, li: ['Everything an app needs to be correct, and nothing it needs to look right.', 'One of everything: one store, one loop, one TRACE, one calendar, one critical path, one Monte Carlo.', 'Engines talk only through records.'], go: ['../sqlite/', 'See the store\'s tables'] }),
  loop: () => ({ h: 'One loop', li: ['Something happened, who listens: events, turns and waits are tables in the store.', 'A turn is all or nothing, in one transaction with its event.', 'A turn past 5 s is stopped as one that never ends.'], go: ['../sqlite/', 'See the events table'] }),
  trace: () => ({ h: ab('TRACE'), li: ['Who did what, and who may: each change in the log names the person and the turn that made it.', 'An assistant acts only on a scoped, recorded grant.'], go: [A + 'waiting.html', 'See changes waiting'] }),
  time: () => ({ h: 'Time', li: ['Dates and working days: one calendar, the only copy.', 'The schedule\'s core reads it: the critical path, the look-ahead, Monte Carlo.', `Today in the demonstration: <span class="num">${dmy(R.today)}</span>; <span class="num">${R.milestones.length}</span> milestones.`], go: [A + 'schedule.html', 'Open the schedule'] }),
  fmc: () => ({ h: ab('FMC'), li: ['Monte Carlo: the schedule run thousands of times with its risks, its open items and its cost.', `The 4D page's forecast: <span class="num">${K(kept.forecast.runs)}</span> runs, worked out ahead.`, `On this machine up to <span class="num">${SIZE}</span> CPU workers share the runs.`], go: ['./fmc.html', 'See the runs'] }),
  geo: f => ({ h: `Geo and ${ab('BIM')}`, li: ['One stored coordinate per site, the model\'s anchor; everything spatial is worked out from it.', `Harbour Island's anchor: <span class="num">${f?.anchor ?? '…'}</span>.`, 'Model elements and field reports kept in R-trees by triggers, to find what is near.'], go: [A + 'site.html', 'Open SITE'] }),
  store: () => ({ h: 'One store', li: ['The only way records are kept: every write goes through it, in a worker.', 'Tabs share it under a lock; in a private window it runs in memory.'], go: ['../sqlite/', 'See its tables'] }),
  rule: () => ({ h: 'Engines talk only through records', li: ['No engine or app calls another: one writes a record, the others read it.', 'Every write is announced; the pages that read that kind draw again.', 'So each fact has one home.'], go: [A + 'atlas.html', 'See how the kinds link'] }),
  sqlite: f => ({ h: 'SQLite in this browser', li: ['The one source of truth: records, the apps\' edited code, derived results and the change log.', 'In the browser\'s private file system, else in memory with a copy saved.', `This page wrote the demonstration into it and read it back in <span class="num">${f ? K(f.ms) : '…'}</span> ms.`], go: ['../sqlite/', 'Browse it and run SQL'] }),
  records: f => ({ h: 'Records', li: [`<span class="num">${n(f, 'records')}</span> rows in <span class="num">${n(f, 'kinds')}</span> kinds: each record's current values, and its place in its list.`, 'Apps read them; only the loop writes them.'], go: [A + 'atlas.html', 'See every kind'] }),
  derived: f => ({ h: 'Derived results', li: ['Kept in step by triggers: a full-text index for Find, R-trees for what is near.', `Here: <span class="num">${n(f, 'search')}</span> rows in the search index, <span class="num">${n(f, 'triggers')}</span> triggers.`, 'Triggers only keep derived tables in step, keep the log append-only and queue events: never logic.'], go: ['../sqlite/', 'See the tables'] }),
  log: f => ({ h: 'The change log', li: ['Every write, in order: what changed, when and who.', 'Sync, audit and undo read it; the records table is its current state.', `<span class="num">${n(f, 'log')}</span> writes in this copy: the seed's, one a row.`], go: ['../sqlite/', 'See the log'] }),
  versions: () => ({ h: 'Append-only versions', li: ['A trigger refuses any update to the log: it is only ever added to.', 'A record\'s past is its rows in the log, so any date can be shown as it was.', 'Undo takes back a change as a new change.'], go: ['../sqlite/', 'See the log'] }),
  runs: () => ({ h: 'What it runs on', li: ['WebAssembly for dense work, WebGPU for parallel work where the browser has it, JavaScript as thin glue.'] }),
  wasm: () => ({ h: 'WebAssembly SIMD', li: ['SQLite itself runs as WebAssembly.', 'Runs over numbers, the schedule\'s passes and Monte Carlo, are written as WebAssembly in the page.', 'SIMD kernels are built and measured; no app loads them yet.', `This browser: SIMD ${SIMD ? 'yes' : 'no'}.`] }),
  gpu: () => ({ h: 'WebGPU', li: ['For parallel work, where the browser has it.', `The forecast runs on CPU workers today: up to <span class="num">${SIZE}</span> here.`, `This browser: ${GPU ? 'WebGPU offered' : 'no WebGPU'}.`] }),
  js: () => ({ h: 'JavaScript', li: ['Thin glue: the tab draws, a worker holds the store and runs the apps.', 'Moving slowly to WebAssembly.'] }),
};
const address = (kind, id) => { const app = APPS.find(a => a.data === kind); return app ? `${A}${app.id}.html?show=${encodeURIComponent(id)}` : '' };
const chip = ([kind, id, title]) => address(kind, id) ? `<a href="${address(kind, id)}" title="${esc(title)}">${esc(id)}</a>` : '';

// the lab's copy of the demonstration: counts, the late records, the anchor, and how long it took
async function read() {
  const t = performance.now(), { db } = await store();
  try {
    const rows = db.selectObjects("select kind, id, data from records where kind <> 'meta'").map(r => ({ kind: r.kind, id: r.id, d: JSON.parse(r.data) })), one = s => db.selectValue(s);
    const site = rows.find(r => r.kind === 'model-sites')?.d, count = k => rows.filter(r => r.kind === k).length;
    return { ms: performance.now() - t, records: rows.length, kinds: new Set(rows.map(r => r.kind)).size, own: rows.filter(r => r.d.project === 'harbour-island').length,
      log: one('select count(*) from changes'), search: one('select count(*) from search'), triggers: one("select count(*) from sqlite_master where type = 'trigger'"),
      late: rows.filter(r => late(r.d)).map(r => [r.kind, r.id, r.d.title ?? r.d.name ?? r.id]), reports: count('field-reports'), sops: count('sops'),
      anchor: site ? `${site.latitude}, ${site.longitude}` : null };
  } finally { db.close() }
}

export async function show() {
  const $ = s => document.querySelector(s), svg = $('#pic'), panel = $('#panel'), wide = matchMedia('(min-width: 900px)');
  const px = v => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v)) || 14;
  let facts = null, picked = '', drawnAt = 0;
  const el = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); parent?.append(e); return e };

  function draw() {
    const W = Math.max(300, Math.round(svg.getBoundingClientRect().width)), N = names(facts), rm = px('--r-m'), rs = px('--r-s');
    const BH = 52, HEAD = 44, GAP = 8, P = W < 480 ? 8 : 12, out = [];
    drawnAt = W; svg.replaceChildren();
    const ruler = el('text', { visibility: 'hidden' }, svg), textW = (s, cls) => { ruler.setAttribute('class', cls); ruler.textContent = s; return ruler.getComputedTextLength() };   // measured in the page's own type
    const tap = (id, label, g) => { g.classList.add('tap'); g.dataset.panel = PANEL[id] ?? id; g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', label); return g };
    const box = (id, x, y, w) => { const [name, sub] = N[id], g = tap(id, `${name}, ${sub}`, el('g', { class: 'box' }, svg));
      if (hover[id]) el('title', {}, g).textContent = `${name}: ${LONG[hover[id]]}`;
      el('rect', { x: x + 0.5, y: y + 0.5, width: w - 1, height: BH - 1, rx: rs }, g);
      el('text', { x: x + w / 2, y: y + 22, 'text-anchor': 'middle', class: 'name' }, g).textContent = name;
      el('text', { x: x + w / 2, y: y + 40, 'text-anchor': 'middle', class: 'sub' }, g).textContent = sub };
    // boxes in rows that share the width: as many to a row as their text allows, the rows as even as can be
    const rows = (ids, x, y, w) => { const need = Math.max(...ids.map(id => Math.max(textW(N[id][0], 'name'), textW(N[id][1], 'sub')) + 20));
      const fit = Math.max(1, Math.min(ids.length, Math.floor((w + GAP) / (need + GAP)))), count = Math.ceil(ids.length / fit); let i = 0;
      for (let r = 0; r < count; r++) { const k = Math.ceil((ids.length - i) / (count - r)), bw = (w - GAP * (k - 1)) / k;
        for (let c = 0; c < k; c++, i++) { const id = ids[i]; out.push(() => box(id, x + c * (bw + GAP), y + r * (BH + GAP), bw)) } }
      return count * BH + (count - 1) * GAP };
    const ring = (g, x, y, w, depth) => {
      const at0 = out.length; let at = y + HEAD;
      if (g.flow) { const bw = (w - 2 * P - 48) / 3, fy = at; g.flow.forEach((id, i) => { const bx = x + P + i * (bw + 24); out.push(() => box(id, bx, fy, bw));
        if (i) out.push(() => { el('text', { x: bx - 12, y: fy + 32, 'text-anchor': 'middle', class: 'then', 'aria-hidden': 'true' }, svg).textContent = '→' }) }); at += BH + P }
      if (g.boxes) at += rows(g.boxes, x + P, at, w - 2 * P) + P;
      if (g.inner) at = ring(g.inner, x + P, at, w - 2 * P, depth + 1) + P;
      if (g.floor) { const fy = at; out.push(() => box(g.floor, x + P, fy, w - 2 * P)); floor = { x: x + P, y: fy, w: w - 2 * P }; at += BH + P }
      const h = at - y;
      out.splice(at0, 0, () => {   // the ring under its boxes, its name in the head (the head a tap target)
        el('rect', { x: x + 0.5, y: y + 0.5, width: w - 1, height: h - 1, rx: rm, class: `ring${g.base ? ' base' : depth % 2 ? ' alt' : ''}` }, svg);
        const hd = tap(g.id, g.label, el('g', {}, svg)), lw = textW(g.label, 'label');
        el('rect', { x: x + 2, y: y + 1, width: w - 4, height: HEAD, rx: rm - 2, class: 'hit' }, hd);
        el('text', { x: x + 12, y: y + 27, class: 'label' }, hd).textContent = g.label;
        if (g.note && 12 + lw + 12 + textW(g.note, 'note') + 12 < w) el('text', { x: x + 12 + lw + 12, y: y + 27, class: 'note' }, hd).textContent = g.note });
      return at };
    let floor = null, y = ring(TREE, 0, 0, W, 0);
    // the store's floor to SQLite: arrows through the rings, and the rule they stand for
    const G = 52, y0 = y, top = y + G, ax = [floor.x + 16, floor.x + floor.w - 16], says = 'Engines talk only through records';
    out.push(() => { for (const x of ax) { el('path', { d: `M${x} ${floor.y + BH + 6}V${top - 6}`, class: 'arrow' }, svg);
      for (const [yy, s] of [[floor.y + BH + 2, 1], [top - 2, -1]]) el('path', { d: `M${x - 5} ${yy + 7 * s}L${x} ${yy}L${x + 5} ${yy + 7 * s}Z`, class: 'head-tip' }, svg) }
      const g = tap('rule', says, el('g', {}, svg));
      el('rect', { x: ax[0] + 10, y: y0 + 4, width: ax[1] - ax[0] - 20, height: G - 8, class: 'hit' }, g);
      el('text', { x: W / 2, y: y0 + G / 2 + 5, 'text-anchor': 'middle', class: 'rule' }, g).textContent = textW(says, 'rule') + 28 < ax[1] - ax[0] ? says : 'Only through records' });
    y = top;
    for (const g of BASE) y = ring(g, 0, y, W, 1) + 16;
    const H = y - 16;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    for (const f of out) f();
    mark();
  }
  const mark = () => { for (const g of svg.querySelectorAll('.tap')) g.classList.toggle('on', g.dataset.panel === picked) };
  function open(id, from) {
    picked = id; mark();
    if (!id) { if (wide.matches) home(); else { panel.hidden = true; document.body.classList.remove('sheet') } return }
    const p = INFO[id](facts), ids = (p.ids ?? []).map(chip).filter(Boolean);
    panel.innerHTML = `<button class="shut" type="button" aria-label="Close">×</button><h2>${p.h}</h2><ul>${p.li.map(l => `<li>${l}</li>`).join('')}</ul>`
      + (ids.length ? `<div class="ids">${ids.join('')}</div>` : '') + (p.go ? `<a class="go" href="${p.go[0]}">${p.go[1]}</a>` : '');
    panel.hidden = false;
    if (!wide.matches) { document.body.classList.add('sheet'); const r = from?.getBoundingClientRect(); if (r && r.bottom > innerHeight * 0.42) scrollBy({ top: r.top - innerHeight * 0.12, behavior: 'smooth' }) }
  }
  // the panel with nothing picked (a desk only): the numbers this page read
  const home = () => { panel.hidden = false; panel.innerHTML = `<h2>Tap a box</h2><ul>${[
    `<span class="num">${n(facts, 'records')}</span> records in <span class="num">${n(facts, 'kinds')}</span> kinds, <span class="num">${n(facts, 'log')}</span> writes in the log.`,
    `PATH: plan finish <span class="num">${dmy(kept.plan.finish)}</span>, P80 <span class="num">${dmy(kept.forecast.p80)}</span>.`,
    `<span class="num">${kept.open.length}</span> open items holding work today.`].map(l => `<li>${l}</li>`).join('')}</ul>` };
  const pick = e => { const g = e.target.closest?.('.tap'); if (g) open(g.dataset.panel === picked && !wide.matches ? '' : g.dataset.panel, g) };
  svg.addEventListener('click', pick);
  svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('.tap')) { e.preventDefault(); pick(e) } });
  panel.addEventListener('click', e => { if (e.target.closest('.shut')) open('') });
  addEventListener('keydown', e => { if (e.key === 'Escape' && picked) open('') });
  wide.addEventListener('change', () => open(picked));
  addEventListener('resize', () => { if (Math.abs(svg.getBoundingClientRect().width - drawnAt) > 12) draw() });
  await document.fonts?.ready;
  draw(); open('');
  try {
    facts = await read();
    $('#head').innerHTML = `The demonstration, Harbour Island, in this browser's SQLite: <b>${K(facts.records)}</b> records in <b>${facts.kinds}</b> kinds, <b>${K(facts.log)}</b> writes in the log, written and read in <b>${K(facts.ms)}</b> ms.`;
  } catch (e) { $('#head').textContent = 'The store did not open here: ' + e.message; console.error(e) }
  draw(); open(picked, null);
  document.body.dataset.done = '1';
}
