// How TaskIAP is built, in one picture: the rings from the outside in (the screens, the apps, the outer ring, the CORE
// engine), SQLite under them and what it all runs on, as one SVG laid out for the width it has; a tap shows what a box
// holds. Numbers: 4d-kept.js at once, then the lab's own SQLite copy of the demonstration (never the visitor's records).
import kept from './4d-kept.js';
import { store, K, dmy } from './lab.js';
import { APPS, late } from '../demo/apps.js';
import { GLOSSARY } from '../host/glossary.js';

const NS = 'http://www.w3.org/2000/svg', A = '../apps/', R = kept.rows;
// the long names (decision 149) and the glossary's, for hover
const LONG = { CORE: 'Common Official Record Environment', SITE: 'Schedule In The Environment', PATH: 'Predicting All The Holdups',
  TODAY: 'The One Daily Agenda, Yours', SCOPE: 'Structured Cost Outline of Project Elements', PACK: 'Packages Assembled, Constraints Known',
  TRACE: 'Trail of Records, Approvals, Changes and Evidence', FMC: 'Full Monte Carlo', BIM: 'building information modelling', ...GLOSSARY };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ab = t => `<abbr title="${esc(LONG[t])}">${t}</abbr>`, num = v => `<span class="num">${v}</span>`;
// what this browser offers: SIMD (a tiny module with one i8x16.splat validates only where it has it), the forecast's CPU
// workers (counted as engine/fmc-pool.js counts them), and WebGPU only if it hands over an adapter
const SIMD = (() => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0,
  10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])) } catch { return false } })();
const WORKERS = Math.max(1, Math.min(/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent) ? 2 : 8, (navigator.hardwareConcurrency || 4) - 1));
const gpuCheck = async () => !navigator.gpu ? 'no' : await Promise.race([navigator.gpu.requestAdapter().catch(() => null),
  new Promise(done => setTimeout(done, 3000, null))]) ? 'yes' : 'listed, no adapter';
let GPU = 'being checked';

// the picture: each ring holds its boxes, then the ring inside it; the engine's floor is the store
const TREE = { id: 'screens', label: 'The screens people use', note: 'a phone, a desk, the wall', flow: ['propose', 'apply', 'named'],
  inner: { id: 'apps', label: 'Apps', note: 'each on the records, never on another app',
    boxes: ['TODAY', 'PATH', 'SITE', 'SCOPE', 'PACK', 'TRACE', 'PULSE', 'XTRUD', 'CORE'],
    inner: { id: 'outer', label: 'Outer ring', note: 'runs by itself', boxes: ['sops', 'forecast', 'queue'],
      inner: { id: 'engine', label: 'CORE engine', note: ['engines talk only through records', 'only through records'],
        boxes: ['loop', 'trace', 'time', 'fmc', 'geo'], floor: 'store' } } } };
const BASE = [{ id: 'sqlite', label: 'SQLite in this browser', note: 'the one source of truth', boxes: ['records', 'derived', 'log', 'versions'], base: true },
  { id: 'runs', label: 'What it runs on', boxes: ['wasm', 'gpu', 'js'] }];
const names = f => ({ propose: ['AI', 'proposes'], apply: ['A person', 'applies'], named: ['TRACE', 'names them'], TODAY: ['TODAY', 'your day'],
  PATH: ['PATH', 'the schedule'], SITE: ['SITE', 'map and model'], SCOPE: ['SCOPE', 'WBS and cost'], PACK: ['PACK', 'work packages'],
  TRACE: ['TRACE', 'every change'], PULSE: ['PULSE', 'chat and field'], XTRUD: ['XTRŮD', 'the model'], CORE: ['CORE', 'every record'],
  sops: ['Procedures', 'once approved'], forecast: ['Forecast', 'proposes'], queue: ['Assistant queue', 'proposes'], loop: ['One loop', 'events, turns'],
  trace: ['TRACE', 'who did what'], time: ['Time', 'one calendar'], fmc: ['FMC', 'Monte Carlo'], geo: ['Geo and BIM', 'one anchor'],
  store: ['One store', 'the only way records are kept'], records: ['Records', f ? `${K(f.records)} in ${f.kinds} kinds` : 'reading…'],
  derived: ['Derived', 'kept in step'], log: ['Change log', f ? `${K(f.log)} writes` : 'reading…'], versions: ['Versions', 'only added to'],
  wasm: ['WebAssembly SIMD', 'dense work'], gpu: ['WebGPU', 'parallel work'], js: ['JavaScript', 'thin glue'] });
// boxes that share a panel: the screens' three steps, TRACE in the engine and as an app, the store and its arrows
const PANEL = { propose: 'apply', named: 'apply', trace: 'TRACE', write: 'store' };
const hover = { TODAY: 'TODAY', PATH: 'PATH', SITE: 'SITE', SCOPE: 'SCOPE', PACK: 'PACK', TRACE: 'TRACE', trace: 'TRACE', named: 'TRACE',
  CORE: 'CORE', engine: 'CORE', fmc: 'FMC', geo: 'BIM' };

// what each box holds: a heading, a few bullets, record chips, and a page where it can be seen
const n = (f, k) => num(f ? K(f[k]) : '…'), [PLAN, P50, P80] = [kept.plan.finish, kept.forecast.p50, kept.forecast.p80].map(d => num(dmy(d)));
const INFO = {
  screens: () => ({ h: 'The screens people use', go: [A + 'home.html', 'Open the project home'], li: [
    'A phone first, then a desk and the wall: the same pages.',
    'One menu, the project home, and Find on every page (<kbd>Ctrl-K</kbd> or <kbd>⌘-K</kbd>).'] }),
  apply: () => ({ h: 'AI proposes; people apply', go: [A + 'waiting.html', 'See changes waiting'], li: [
    'An assistant or the forecast only proposes: before and after, by whom or what, and why.',
    'A person applies it: by hand, by a procedure they approved, or by an assistant on a scoped, recorded grant.',
    `Nothing writes records except through the loop; ${ab('TRACE')} names the person behind each change.`] }),
  apps: () => ({ h: 'Apps', go: [A + 'index.html', 'Every app'], li: [
    'Each app is a page in the app language, run by one shell; it never reaches into another.',
    'One home for each fact: the schedule lives in PATH; SITE draws it and keeps no copy.'] }),
  TODAY: f => ({ h: ab('TODAY'), ids: f?.late, go: [A + 'today.html', 'Open TODAY'], li: [
    `What needs you today, on a phone: ${ab('RFI')}s with you or late, submittals to review, punch items to check, changes to decide, actions due.`,
    `Past their date today, ${dmy(R.today)}: ${num(f ? f.late.length : '…')}.`] }),
  PATH: () => ({ h: ab('PATH'), go: [A + 'path.html', 'Open PATH'], li: [
    'The schedule: dates, float and the critical path. The one home of the activities.',
    `Plan finish ${PLAN}; P50 ${P50} and P80 ${P80} from ${num(K(kept.forecast.runs))} runs.`] }),
  SITE: () => ({ h: ab('SITE'), go: [A + 'site.html', 'Open SITE'], li: [
    'The map and the model in one view, from the site\'s one anchor.',
    `It draws PATH's ${num(R.activities.length)} activities as built on any date, and keeps no copy.`] }),
  SCOPE: () => ({ h: ab('SCOPE'), go: [A + 'wbs.html', 'Open the WBS'], li: [
    `The whole ${ab('WBS')} plus cost, down through each ${ab('CWA')}, ${ab('CWP')} and the ${ab('EWP')}, ${ab('PWP')} and ${ab('IWP')} under it.`,
    `${num(R.wbs.length)} parts in Harbour Island's ${ab('WBS')}, budgets rolled up.`] }),
  PACK: () => ({ h: ab('PACK'), ids: kept.open.map(o => [o.kind, o.id, o.title]), go: ['./4d.html', 'See readiness in 4D'], li: [
    `Work packages (${ab('AWP')}) with their constraints known: what holds each one, and until when.`,
    `Open items holding work today: ${num(kept.open.length)}.`] }),
  TRACE: f => ({ h: ab('TRACE'), go: [A + 'waiting.html', 'See changes waiting'], li: [
    'Who did what, and who may: each change in the log names the person, when, why and the turn that made it.',
    'An assistant acts only on a scoped, recorded grant.',
    `${n(f, 'log')} writes in this copy's log, never changed after; undo is a new change.`] }),
  PULSE: f => ({ h: 'PULSE', go: [A + 'pulse.html', 'Open PULSE'], li: [
    'Chat with the field built in, a thread on every record: type <kbd>/</kbd> to run any app\'s action, <kbd>?</kbd> to ask the assistant.',
    `A photo and the place go with each field report: ${n(f, 'reports')} in the store.`] }),
  XTRUD: () => ({ h: 'Xtrůd', go: ['./4d.html', 'See the model in 4D'], li: [
    'Authors the model: the solids, drawings and quantities. It keeps no schedule, owners, rates or log of its own.',
    `It publishes ${num(R.elements.length)} model elements for ${num(R.components.length)} components, read by SITE and 4D.`] }),
  CORE: f => ({ h: ab('CORE'), go: [A + 'atlas.html', 'See every kind in the atlas'], li: [
    `Record types live here: ${ab('RFI')}s, permits, actions, field reports and the rest, with their fields, links and history.`,
    `${n(f, 'records')} records in ${n(f, 'kinds')} kinds; ${n(f, 'own')} are Harbour Island's, the rest the company's.`] }),
  outer: () => ({ h: 'Outer ring', go: [A + 'waiting.html', 'See changes waiting'], li: [
    'What runs on the records by itself: procedures once a person approves their revision.',
    'The forecast and the assistant queue only propose.'] }),
  sops: f => ({ h: 'Procedures', go: [A + 'sops.html', 'Open the procedures'], li: [
    `${n(f, 'sops')} procedures (${ab('SOP')}s), each with its purpose, roles, steps and checks.`,
    'A person approves each revision; only then does it run on its own.'] }),
  forecast: () => ({ h: 'The forecast', go: ['./fmc.html', 'See when Harbour Island finishes'], li: [
    `The finish and the cost from P10 to P90 by ${ab('FMC')}, after every change. It never moves a date.`,
    `Harbour Island: P50 ${P50}, P80 ${P80}, plan ${PLAN}.`] }),
  queue: () => ({ h: 'The assistant queue', go: [A + 'waiting.html', 'See changes waiting'], li: [
    'Changes an assistant or a procedure proposes, each with before and after, by whom or what, and why.',
    'Nothing applies without a person\'s tap; the change is written with their name.'] }),
  engine: () => ({ h: `${ab('CORE')} engine`, go: ['../sqlite/', 'See the store\'s tables'], li: [
    'Everything an app needs to be correct, and nothing it needs to look right.',
    'One of everything: one store, one loop, one TRACE, one calendar, one critical path, one Monte Carlo.',
    'Engines talk only through records: one writes a record, the others read it.'] }),
  loop: () => ({ h: 'One loop', go: ['../sqlite/', 'See the events table'], li: [
    'Something happened, who listens: events, turns and waits are tables in the store.',
    'A turn is all or nothing, in one transaction with its event; one past 5 s is stopped.'] }),
  time: () => ({ h: 'Time', go: [A + 'schedule.html', 'Open the schedule'], li: [
    'Dates and working days: one calendar, read by the critical path, the look-ahead and Monte Carlo.',
    `Today in the demonstration: ${num(dmy(R.today))}.`] }),
  fmc: () => ({ h: ab('FMC'), go: ['./fmc.html', 'See the runs'], li: [
    'The schedule run thousands of times with its risks, its open items and its cost.',
    `The 4D page's ${num(K(kept.forecast.runs))} runs are worked out ahead; here up to ${num(WORKERS)} CPU workers share them.`] }),
  geo: f => ({ h: `Geo and ${ab('BIM')}`, go: [A + 'site.html', 'Open SITE'], li: [
    `One stored coordinate per site, the model's anchor (Harbour Island's: ${num(f?.anchor ?? '…')}); the rest is worked out from it.`,
    'Triggers keep model elements and field reports in R-trees, to find what is near.'] }),
  store: () => ({ h: 'One store', go: ['../sqlite/', 'See its tables'], li: [
    'The only way records are kept: every read and write goes through it, in a worker.',
    'A write is a turn of the loop, all or nothing: the records and the change log together, and an event queued.',
    'Tabs share it under a lock; in a private window it runs in memory.'] }),
  sqlite: f => ({ h: 'SQLite in this browser', go: ['../sqlite/', 'Browse it and run SQL'], li: [
    'The one source of truth: records, the apps\' edited code, derived results and the change log.',
    'In the browser\'s private file system, else in memory with a copy saved.',
    `This page wrote the demonstration into it and read it back in ${num(f ? K(f.ms) : '…')} ms.`] }),
  records: f => ({ h: 'Records', go: [A + 'atlas.html', 'See every kind'], li: [
    `${n(f, 'records')} records in ${n(f, 'kinds')} kinds: each one's current values, and its place in its list.`,
    'Apps read them; only the loop writes them.'] }),
  derived: f => ({ h: 'Derived results', go: ['../sqlite/', 'See the tables'], li: [
    'The full-text index for Find is kept in step on every write; triggers keep the R-trees for what is near in step.',
    `Here: ${n(f, 'search')} rows in the search index and ${n(f, 'triggers')} triggers.`,
    'Triggers only keep derived tables in step, keep the log append-only and queue events: never logic.'] }),
  log: f => ({ h: 'The change log', go: ['../sqlite/', 'See the log'], li: [
    'Every write, in order: what changed, when and who. Sync, audit and undo read it.',
    f?.log === f?.records + 1 ? `${n(f, 'log')} writes: one for each of the ${n(f, 'records')} records, one for the row`
      + ' naming the demonstration\'s version.' : `${n(f, 'log')} writes.`] }),
  versions: () => ({ h: 'Append-only versions', go: ['../sqlite/', 'See the log'], li: [
    'A trigger refuses any update to the log: it is only ever added to.',
    'A record\'s past is its rows in the log, so any date can be shown as it was.'] }),
  runs: () => ({ h: 'What it runs on', go: ['./fmc.html', 'See the runs on CPU workers'], li: [
    'WebAssembly for dense work, WebGPU for parallel work where the browser has it, JavaScript as thin glue.',
    `This browser: SIMD ${SIMD ? 'yes' : 'no'}; WebGPU ${GPU}; up to ${num(WORKERS)} CPU workers.`] }),
  wasm: () => ({ h: 'WebAssembly SIMD', go: ['../sqlite/', 'See SQLite at work'], li: [
    'SQLite itself runs as WebAssembly; so do runs over numbers, the schedule\'s passes and Monte Carlo.',
    `SIMD kernels are built and measured; no app loads them yet. This browser: SIMD ${SIMD ? 'yes' : 'no'}.`] }),
  gpu: () => ({ h: 'WebGPU', go: ['./fmc.html', 'See the runs'], li: [
    `For parallel work, where the browser has it. The forecast runs on CPU workers today: up to ${num(WORKERS)} here.`,
    `This browser: WebGPU ${GPU}.`] }),
  js: () => ({ h: 'JavaScript', go: [A + 'home.html', 'See it in the project home'], li: [
    'Thin glue: the tab draws, a worker holds the store and runs the apps.',
    'Moving slowly to WebAssembly.'] }),
};
const address = (kind, id) => { const app = APPS.find(a => a.data === kind); return app ? `${A}${app.id}.html?show=${encodeURIComponent(id)}` : '' };
const chip = ([kind, id, title]) => address(kind, id) ? `<a href="${address(kind, id)}" title="${esc(title)}">${esc(id)}</a>` : '';

// the lab's copy of the demonstration: counts, the late records, the anchor, and how long it took
async function read() {
  const t = performance.now(), { db } = await store(), one = s => db.selectValue(s);
  try {
    const rows = db.selectObjects("select kind, id, data from records where kind <> 'meta'").map(r => ({ kind: r.kind, id: r.id, d: JSON.parse(r.data) }));
    const site = rows.find(r => r.kind === 'model-sites')?.d, count = k => rows.filter(r => r.kind === k).length;
    return { ms: performance.now() - t, records: rows.length, kinds: new Set(rows.map(r => r.kind)).size,
      own: rows.filter(r => r.d.project === 'harbour-island').length, reports: count('field-reports'), sops: count('sops'),
      log: one('select count(*) from changes'), search: one('select count(*) from search'),
      triggers: one("select count(*) from sqlite_master where type = 'trigger'"),
      late: rows.filter(r => late(r.d)).map(r => [r.kind, r.id, r.d.title ?? r.d.name ?? r.id]),
      anchor: site ? `${site.latitude}, ${site.longitude}` : null };
  } finally { db.close() }
}

export async function show() {
  const $ = s => document.querySelector(s), svg = $('#pic'), panel = $('#panel'), wide = matchMedia('(min-width: 900px)');
  const px = v => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v)) || 14, gpuAnswer = gpuCheck();
  let facts = null, picked = '', drawnAt = 0;
  const el = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); parent?.append(e); return e };

  function draw() {
    const W = Math.max(260, Math.round(svg.getBoundingClientRect().width)), N = names(facts), rm = px('--r-m'), rs = px('--r-s');
    const BH = 52, HEAD = 44, GAP = 8, P = W < 480 ? 8 : 12, out = [];
    drawnAt = W; svg.replaceChildren();
    // text measured in the page's own type
    const ruler = el('text', { visibility: 'hidden' }, svg);
    const textW = (s, cls) => { ruler.setAttribute('class', cls); ruler.textContent = s; return ruler.getComputedTextLength() };
    const tap = (id, label, g) => { g.classList.add('tap'); g.dataset.panel = PANEL[id] ?? id; g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button'); g.setAttribute('aria-label', label);
      if (hover[id]) el('title', {}, g).textContent = `${hover[id]}: ${LONG[hover[id]]}`; return g };
    const box = (id, x, y, w) => { const [name, sub] = N[id], g = tap(id, `${name}, ${sub}`, el('g', { class: 'box' }, svg));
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
      if (g.flow) { const bw = (w - 2 * P - 48) / 3, fy = at;
        g.flow.forEach((id, i) => { const bx = x + P + i * (bw + 24); out.push(() => box(id, bx, fy, bw));
          if (i) out.push(() => { el('text', { x: bx - 12, y: fy + 32, 'text-anchor': 'middle', class: 'then', 'aria-hidden': 'true' }, svg)
            .textContent = '→' }) });
        at += BH + P }
      if (g.boxes) at += rows(g.boxes, x + P, at, w - 2 * P) + P;
      if (g.inner) at = ring(g.inner, x + P, at, w - 2 * P, depth + 1) + P;
      if (g.floor) { const fy = at; out.push(() => box(g.floor, x + P, fy, w - 2 * P)); floor = { x: x + P, y: fy, w: w - 2 * P }; at += BH + P }
      const h = at - y;
      out.splice(at0, 0, () => {   // the ring under its boxes, its name in the head (the head a tap target), its note if it fits
        el('rect', { x: x + 0.5, y: y + 0.5, width: w - 1, height: h - 1, rx: rm, class: `ring${g.base ? ' base' : depth % 2 ? ' alt' : ''}` }, svg);
        const hd = tap(g.id, g.label, el('g', {}, svg)), lw = textW(g.label, 'label');
        const note = [].concat(g.note ?? []).find(s => 12 + lw + 12 + textW(s, 'note') + 12 < w);
        el('rect', { x: x + 2, y: y + 1, width: w - 4, height: HEAD, rx: rm - 2, class: 'hit' }, hd);
        el('text', { x: x + 12, y: y + 27, class: 'label' }, hd).textContent = g.label;
        if (note) el('text', { x: x + 12 + lw + 12, y: y + 27, class: 'note' }, hd).textContent = note });
      return at };
    let floor = null, y = ring(TREE, 0, 0, W, 0);
    // the store's floor to SQLite: every read and write goes through it
    const G = 52, y0 = y, top = y + G, ax = [floor.x + 16, floor.x + floor.w - 16], says = 'Every read and write';
    out.push(() => {
      for (const x of ax) { el('path', { d: `M${x} ${floor.y + BH + 6}V${top - 6}`, class: 'arrow' }, svg);
        for (const [yy, s] of [[floor.y + BH + 2, 1], [top - 2, -1]])
          el('path', { d: `M${x - 5} ${yy + 7 * s}L${x} ${yy}L${x + 5} ${yy + 7 * s}Z`, class: 'head-tip' }, svg) }
      const g = tap('write', says, el('g', {}, svg));
      el('rect', { x: ax[0] + 10, y: y0 + 4, width: ax[1] - ax[0] - 20, height: G - 8, class: 'hit' }, g);
      el('text', { x: W / 2, y: y0 + G / 2 + 5, 'text-anchor': 'middle', class: 'rule' }, g).textContent = says });
    y = top; for (const g of BASE) y = ring(g, 0, y, W, 1) + 16;
    const H = y - 16; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    for (const f of out) f();
    mark();
  }
  const mark = () => { for (const g of svg.querySelectorAll('.tap')) g.classList.toggle('on', g.dataset.panel === picked) };
  // on a phone the panel is a sheet over the bottom: the page gets room under it, as tall as the sheet is
  const pad = () => { document.body.style.paddingBottom = wide.matches || panel.hidden ? '' : panel.offsetHeight + 'px' };
  function open(id, from) {
    picked = id; mark();
    if (!id) { if (wide.matches) home(); else panel.hidden = true; return pad() }
    const p = INFO[id](facts), ids = (p.ids ?? []).map(chip).filter(Boolean);
    panel.innerHTML = `<button class="shut" type="button" aria-label="Close">×</button><h2>${p.h}</h2><ul>${p.li.map(l => `<li>${l}</li>`).join('')}</ul>`
      + (ids.length ? `<div class="ids">${ids.join('')}</div>` : '') + (p.go ? `<a class="go" href="${p.go[0]}">${p.go[1]}</a>` : '');
    panel.hidden = false; pad();
    const r = from?.getBoundingClientRect();
    if (!wide.matches && r && r.bottom > innerHeight - panel.offsetHeight) scrollBy({ top: r.top - innerHeight * 0.12, behavior: 'smooth' });
  }
  // the panel with nothing picked (a desk only): the numbers this page read
  const home = () => { panel.hidden = false; panel.innerHTML = `<h2>Tap a box</h2><ul>${[
    `${n(facts, 'records')} records in ${n(facts, 'kinds')} kinds; ${n(facts, 'own')} of them Harbour Island's.`,
    `PATH: plan finish ${PLAN}, P80 ${P80}.`,
    `${num(kept.open.length)} open items holding work today.`].map(l => `<li>${l}</li>`).join('')}</ul>` };
  const pick = e => { const g = e.target.closest?.('.tap'); if (g) open(g.dataset.panel === picked && !wide.matches ? '' : g.dataset.panel, g) };
  svg.addEventListener('click', pick);
  svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('.tap')) { e.preventDefault(); pick(e) } });
  panel.addEventListener('click', e => { if (e.target.closest('.shut')) open('') });
  addEventListener('keydown', e => { if (e.key === 'Escape' && picked) open('') });
  wide.addEventListener('change', () => open(picked));
  addEventListener('resize', () => { if (Math.abs(svg.getBoundingClientRect().width - drawnAt) > 12) draw(); pad() });
  await document.fonts?.ready;
  draw(); open('');
  try {
    facts = await read();
    $('#head').innerHTML = `The demonstration in this browser's SQLite: <b>${K(facts.records)}</b> records in <b>${facts.kinds}</b> kinds`
      + ` (<b>${K(facts.own)}</b> of them Harbour Island's), written and read in <b>${K(facts.ms)}</b> ms.`;
  } catch (e) { $('#head').textContent = 'The store did not open here: ' + e.message; console.error(e) }
  GPU = await gpuAnswer;
  $('#here').innerHTML = `This browser: WebAssembly SIMD ${SIMD ? 'yes' : 'no'}; WebGPU ${GPU};`
    + ` up to ${num(WORKERS)} CPU workers for Monte Carlo.`;
  draw(); open(picked, null);
  document.body.dataset.done = '1';
}
