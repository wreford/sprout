// How TaskIAP is built: the rings from the outside in, SQLite under them and what it runs on, one SVG laid out for its width;
// a tap shows what a box holds. Numbers: 4d-kept.js at once, then the lab's own SQLite copy of the demonstration (never the visitor's).
import kept from './4d-kept.js';
import { store, K, dmy } from './lab.js';
import { APPS, late } from '../demo/apps.js';
import { GLOSSARY } from '../host/glossary.js';

const NS = 'http://www.w3.org/2000/svg', A = '../apps/', R = kept.rows;
// the long names (decision 149) and the glossary's, for hover
const LONG = { CORE: 'Common Official Record Environment', SITE: 'Schedule In The Environment', PATH: 'Predicting All The Holdups',
  TODAY: 'The One Daily Agenda, Yours', SCOPE: 'Structured Cost Outline of Project Elements', PACK: 'Packages Assembled, Constraints Known',
  TRACE: 'Trail of Records, Approvals, Changes and Evidence', FMC: 'Full Monte Carlo', BIM: 'building information modelling',
  SIMD: 'single instruction, multiple data', P50: 'half the runs finish by then', P80: '80 in 100 runs finish by then', ...GLOSSARY };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ab = t => `<abbr title="${esc(LONG[t])}">${t}</abbr>`, num = v => `<span class="num">${v}</span>`;
// what this browser offers: SIMD (a tiny module with one i8x16.splat validates only where it has it), WebGPU if it gives an adapter
const SIMD = (() => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0,
  10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])) } catch { return false } })() ? 'yes' : 'no';
const gpuCheck = async () => !navigator.gpu ? 'no' : await Promise.race([navigator.gpu.requestAdapter().catch(() => null),
  new Promise(done => setTimeout(done, 3000, null))]) ? 'yes' : 'offered, but no graphics adapter here';
let GPU = 'being checked';

// the picture: each ring holds its boxes, then the ring inside it; the engine's floor is the store
const TREE = { id: 'screens', label: 'The screens people use', note: 'a phone, a desk, the wall', flow: ['propose', 'apply', 'named'],
  inner: { id: 'apps', label: 'Apps', note: 'each on the records, never on another app',
    boxes: ['TODAY', 'PATH', 'SITE', 'SCOPE', 'PACK', 'TRACE', 'PULSE', 'XTRUD', 'CORE'],
    inner: { id: 'outer', label: 'Outer ring', note: 'runs by itself', boxes: ['sops', 'forecast', 'queue'],
      inner: { id: 'engine', label: 'CORE engine', note: ['engines talk only through records', 'only through records'],
        boxes: ['loop', 'trace', 'time', 'fmc', 'geo'], floor: 'store' } } } };
const BASE = [{ id: 'sqlite', label: 'SQLite in this browser', note: 'the one source of truth', boxes: ['records', 'derived', 'log', 'versions'],
  base: true }, { id: 'runs', label: 'What it runs on', boxes: ['wasm', 'gpu', 'js'] }];
const names = f => ({ propose: ['AI', 'proposes'], apply: ['A person', 'applies'], named: ['TRACE', 'names them'], TODAY: ['TODAY', 'your day'],
  PATH: ['PATH', 'the schedule'], SITE: ['SITE', 'map and model'], SCOPE: ['SCOPE', 'WBS and cost'], PACK: ['PACK', 'work packages'],
  TRACE: ['TRACE', 'every change'], PULSE: ['PULSE', 'chat and field'], XTRUD: ['Xtrůd', 'the model'], CORE: ['CORE', 'every record'],
  sops: ['Procedures', 'apply once approved'], forecast: ['Forecast', 'proposes'], queue: ['Assistant queue', 'proposes'],
  loop: ['One loop', 'what happens next'], trace: ['TRACE', 'who did what'], time: ['Time', 'one calendar'], fmc: ['FMC', 'Monte Carlo'],
  geo: ['Geo and BIM', 'one site anchor'], store: ['One store', 'the only way records are kept'],
  records: ['Records', f ? `${K(f.records)} in ${f.kinds} kinds` : 'reading…'], derived: ['Derived', 'search, what is near'],
  log: ['Change log', f ? `${K(f.log)} entries` : 'reading…'], versions: ['Versions', 'app code, only added'],
  wasm: ['WebAssembly SIMD', 'dense number work'], gpu: ['WebGPU', 'parallel work'], js: ['JavaScript', 'thin glue'] });
// boxes that share a panel: the screens' three steps, TRACE in the engine and as an app, the store and its arrows
const PANEL = { propose: 'apply', named: 'apply', trace: 'TRACE', write: 'store' };
const hover = { TODAY: 'TODAY', PATH: 'PATH', SITE: 'SITE', SCOPE: 'SCOPE', PACK: 'PACK', TRACE: 'TRACE', trace: 'TRACE', named: 'TRACE',
  CORE: 'CORE', engine: 'CORE', fmc: 'FMC', geo: 'BIM', wasm: 'SIMD' };

// what each box holds: a heading, a page where it can be seen and its link's words, a few bullets, record chips
const n = (f, k) => num(f ? K(f[k]) : '…'), [PLAN, P50, P80] = [kept.plan.finish, kept.forecast.p50, kept.forecast.p80].map(d => num(dmy(d)));
const ODDS = `${ab('P50')} ${P50} and ${ab('P80')} ${P80} from ${num(K(kept.forecast.runs))} runs`;
const I = (h, go, label, li, ids) => ({ h, go, label, li, ids }), DB = '../sqlite/';
const INFO = {
  screens: () => I('The screens people use', A + 'home.html', 'Open the project home', ['A phone first, then a desk and the wall: the same pages.',
    'One menu, the project home, and Find on every page (<kbd>Ctrl-K</kbd> or <kbd>⌘-K</kbd>).']),
  apply: () => I('AI proposes; people apply', A + 'waiting.html', 'See changes waiting', [
    'An assistant or the forecast only proposes: before and after, by whom or what, and why.',
    'A person applies it: by hand, by a procedure they approved, or by an assistant on a scoped, recorded grant.',
    `Nothing writes records except through the loop; ${ab('TRACE')} names the person behind each change.`]),
  apps: () => I('Apps', A + 'index.html', 'Every app', ['Each app is a page in the app language, run by one shell; it never reaches into another.',
    'One home for each fact: the schedule lives in PATH; SITE draws it and keeps no copy.']),
  TODAY: f => I(ab('TODAY'), A + 'today.html', 'Open TODAY', [
    `What needs you today: ${ab('RFI')}s with you or late, submittals to review, punch items, changes to decide, actions due.`,
    `Past their date today, ${dmy(R.today)}: ${num(f ? f.late.length : '…')}.`], f?.late),
  PATH: () => I(ab('PATH'), A + 'path.html', 'Open PATH', [
    'The schedule: dates, float and the critical path. The one home of the activities.', `Plan finish ${PLAN}; ${ODDS}.`]),
  SITE: () => I(ab('SITE'), A + 'site.html', 'Open SITE', ['The map and the model in one view, from the site\'s one anchor.',
    `It draws PATH's ${num(R.activities.length)} activities as built on any date, and keeps no copy.`]),
  SCOPE: () => I(ab('SCOPE'), A + 'wbs.html', 'Open the WBS', [
    `The ${ab('WBS')} and its cost, down to each ${['CWA', 'CWP', 'EWP', 'PWP'].map(ab).join(', ')} and ${ab('IWP')}.`,
    `${num(R.wbs.length)} parts in Harbour Island's ${ab('WBS')}, budgets rolled up.`]),
  PACK: () => I(ab('PACK'), './4d.html', 'See readiness in 4D', [
    `Work packages (${ab('AWP')}) with their constraints known: what holds each one, and until when.`,
    `Open items holding work today: ${num(kept.open.length)}.`], kept.open.map(o => [o.kind, o.id, o.title])),
  TRACE: f => I(ab('TRACE'), DB, 'See the change log', ['Who did what, and who may: each change names the person, when, why and its turn.',
    'An assistant acts only on a scoped, recorded grant.', `${n(f, 'log')} entries in this copy's log, never edited; undo is a new entry.`]),
  PULSE: f => I('PULSE', A + 'pulse.html', 'Open PULSE', [
    'Chat with the field built in, a thread on every record: <kbd>/</kbd> runs any app\'s action, <kbd>?</kbd> asks the assistant.',
    `${n(f, 'reports')} field reports, ${n(f, 'photos')} with a photo, each with where it was found.`]),
  XTRUD: () => I('Xtrůd', './4d.html', 'See the model in 4D', [
    'Authors the model: the solids, drawings and quantities. It keeps no schedule, owners, rates or log of its own.',
    `It publishes ${num(R.elements.length)} model elements for ${num(R.components.length)} components, read by SITE and 4D.`]),
  CORE: f => I(ab('CORE'), A + 'atlas.html', 'See every kind in the atlas', [
    `Record types live here: ${ab('RFI')}s, permits, actions, field reports and the rest, with their fields, links and history.`,
    `${n(f, 'records')} records in ${n(f, 'kinds')} kinds. ${n(f, 'own')} name Harbour Island as their project; the other ${n(f, 'other')}`
      + ' name none: the project itself, contacts, organizations, procedures, the library.']),
  outer: () => I('Outer ring', A + 'waiting.html', 'See changes waiting', [
    'Procedures run on the records by themselves, once a person approves their revision.', 'The forecast and the assistant queue only propose.']),
  sops: f => I('Procedures', A + 'sops.html', 'Open the procedures', [
    `${n(f, 'sops')} procedures (${ab('SOP')}s): purpose, roles, steps and checks.`, 'Each runs only once a person approves its revision.']),
  forecast: () => I('The forecast', A + 'path.html?show=fmc', 'Open current PATH risk forecast', [
    `The finish and the cost from P10 to P90 by ${ab('FMC')}, after every change. It never moves a date.`, `Published fixed example: ${ODDS}; plan ${PLAN}. The current PATH view recalculates from stored records.`]),
  queue: () => I('The assistant queue', A + 'waiting.html', 'See changes waiting', [
    'Changes an assistant or a procedure proposes, each with before and after, by whom or what, and why.',
    'Each waits until a person applies it or turns it down; the change carries their name.']),
  engine: () => I(`${ab('CORE')} engine`, DB, 'See the store\'s tables', ['What an app needs to be correct, not what it needs to look right.',
    'One of everything: one store, one loop, one TRACE, one calendar, one critical path, one Monte Carlo.',
    'Engines talk only through records: one writes a record, the others read it.']),
  loop: () => I('One loop', DB, 'See the events table', [
    'Something happens, and the apps that listen take their turn: events, turns and waits are tables in the store.',
    'A turn is all or nothing, in one transaction with its event; one past 5 s is stopped.']),
  time: () => I('Time', A + 'schedule.html', 'Open the schedule', [
    'Working days: one calendar for the critical path, the look-ahead and Monte Carlo.', `The demonstration's today: ${num(dmy(R.today))}.`]),
  fmc: () => I(ab('FMC'), A + 'path.html?show=fmc', 'Open current PATH risk forecast', ['The schedule run thousands of times with its risks, its open items and its cost.',
    `It runs in a worker beside the page, over numbers in WebAssembly where it can; the 4D page's ${num(K(kept.forecast.runs))} runs`
      + ' are worked out at publish.']),
  geo: f => I(`Geo and ${ab('BIM')}`, A + 'site.html', 'Open SITE', [
    `One stored coordinate per site, the model's anchor (Harbour Island's: ${num(f?.anchor ?? '…')}); the rest is worked out from it.`,
    'Triggers keep model elements and field reports in R-trees, to find what is near.']),
  store: () => I('One store', DB, 'See its tables', [
    'The only way records are kept: every read and write goes through it, in a worker. Tabs share it under a lock.',
    'A write is a turn of the loop, all or nothing: the records and the change log together, and an event queued.']),
  sqlite: f => I('SQLite in this browser', DB, 'Browse it and run SQL', [
    'The one source of truth: records, the apps\' code, derived results and the change log.',
    'In the browser\'s private file system, else in memory with a copy saved.',
    `This page opened a copy, wrote the demonstration into it and read it back in ${n(f, 'ms')} ms.`]),
  records: f => I('Records', A + 'atlas.html', 'See every kind', [
    `${n(f, 'records')} records in ${n(f, 'kinds')} kinds: each one's values and its place in its list.`, 'Apps read them; only the loop writes.']),
  derived: f => I('Derived results', DB, 'See the tables', [
    'Find\'s full-text index is kept in step on every write; triggers keep the R-trees for what is near in step.',
    `In this copy: ${n(f, 'search')} search rows and ${n(f, 'triggers')} triggers; the app's own store adds those for versions.`,
    'Triggers only keep derived tables in step, keep logs append-only and queue events: never logic.']),
  log: f => I('The change log', DB, 'See the log', ['Every write, in order: what changed, when and who. Sync, audit and undo read it.',
    f?.log === f?.records + 1 ? `${n(f, 'log')} entries: one for each of the ${n(f, 'records')} records, one for the row`
      + ' naming the demonstration\'s version.' : `${n(f, 'log')} entries.`, 'A trigger refuses any edit to an entry: it is only ever added to.']),
  versions: () => I('Append-only versions', A + 'index.html', 'See every app', [
    'Each app page\'s code is kept as versions, only ever added: triggers refuse any update or delete; drafts the same.',
    'A new version queues an event, as any change does.']),
  runs: () => I('What it runs on', A + 'path.html?show=fmc', 'Open current PATH risk forecast', [
    'WebAssembly for dense work, WebGPU for parallel work where the browser has it, JavaScript as thin glue.',
    `This browser: ${ab('SIMD')} ${SIMD}; WebGPU ${GPU}.`]),
  wasm: () => I(`WebAssembly ${ab('SIMD')}`, DB, 'See SQLite at work', [
    'SQLite itself runs as WebAssembly; so do runs over numbers, the schedule\'s passes and Monte Carlo.',
    `${ab('SIMD')} kernels are built and measured; no app loads them yet. This browser: ${ab('SIMD')} ${SIMD}.`]),
  gpu: () => I('WebGPU', A + 'path.html?show=fmc', 'Open current PATH risk forecast', [
    'For parallel work, where the browser has it. The forecast runs on the CPU today, in a worker beside the page.', `This browser: WebGPU ${GPU}.`]),
  js: () => I('JavaScript', A + 'home.html', 'See it in the project home', [
    'Thin glue: the tab draws, a worker holds the store and runs the apps.', 'Moving slowly to WebAssembly.']),
};
const chip = ([kind, id, title]) => { const app = APPS.find(a => a.data === kind);
  return app ? `<a href="${A}${app.id}.html?show=${encodeURIComponent(id)}" title="${esc(title)}">${esc(id)}</a>` : '' };

// the lab's copy of the demonstration: counts, the late records, the anchor, and how long it took to open, write and read
async function read() {
  const t = performance.now(), { db } = await store(), one = s => db.selectValue(s);
  try {
    const rows = db.selectObjects("select kind, id, data from records where kind <> 'meta'").map(r => ({ ...r, d: JSON.parse(r.data) }));
    const site = rows.find(r => r.kind === 'model-sites')?.d, of = k => rows.filter(r => r.kind === k);
    const own = rows.filter(r => r.d.project === 'harbour-island').length;
    return { ms: performance.now() - t, records: rows.length, kinds: new Set(rows.map(r => r.kind)).size, own, other: rows.length - own,
      reports: of('field-reports').length, photos: of('field-reports').filter(r => r.d.photo).length, sops: of('sops').length,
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
  const el = (tag, at, to) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); to?.append(e); return e };

  function draw() {
    const W = Math.max(260, Math.round(svg.getBoundingClientRect().width)), N = names(facts), rm = px('--r-m'), rs = px('--r-s');
    const BH = 52, HEAD = 44, GAP = 8, P = W < 480 ? 8 : 12, out = []; drawnAt = W; svg.replaceChildren();
    const ruler = el('text', { visibility: 'hidden' }, svg);   // text measured in the page's own type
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
    y = top; for (const g of BASE) y = ring(g, 0, y, W, 0) + 16;
    const H = y - 16; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    for (const f of out) f(); mark();
  }
  const mark = () => { for (const g of svg.querySelectorAll('.tap')) g.classList.toggle('on', g.dataset.panel === picked) };
  // on a phone the panel is a sheet over the bottom: the page gets room under it, as tall as the sheet is
  const pad = () => { document.body.style.paddingBottom = wide.matches || panel.hidden ? '' : panel.offsetHeight + 'px' };
  const list = li => `<ul>${li.map(l => `<li>${l}</li>`).join('')}</ul>`;
  function open(id, from) {
    picked = id; mark();
    if (!id) { if (wide.matches) home(); else panel.hidden = true; return pad() }
    const p = INFO[id](facts), ids = (p.ids ?? []).map(chip).filter(Boolean);
    panel.innerHTML = `<button class="shut" type="button" aria-label="Close">×</button><h2>${p.h}</h2>${list(p.li)}`
      + (ids.length ? `<div class="ids">${ids.join('')}</div>` : '') + `<a class="go" href="${p.go}">${p.label}</a>`;
    panel.hidden = false; pad();
    const r = from?.getBoundingClientRect();
    if (!wide.matches && r && r.bottom > innerHeight - panel.offsetHeight) scrollBy({ top: r.top - innerHeight * 0.12, behavior: 'smooth' });
  }
  // the panel with nothing picked (a desk only)
  const home = () => { panel.hidden = false; panel.innerHTML = `<h2>Tap a box</h2>${list([
    'Each box shows what it holds, and a page where you can see it.',
    `${n(facts, 'records')} records in ${n(facts, 'kinds')} kinds; ${n(facts, 'own')} name Harbour Island as their project.`,
    `AI proposes; people apply; ${ab('TRACE')} names them.`])}` };
  // the figures a project manager wants, on every width: the finish, what holds work, what is late
  const head = () => { $('#head').innerHTML = `Harbour Island on ${dmy(R.today)}: plan finish <b>${PLAN}</b>, ${ab('P80')} <b>${P80}</b>;`
    + ` <b>${num(kept.open.length)}</b> open items holding work; <b>${num(facts ? facts.late.length : '…')}</b> past their date.` };
  const pick = e => { const g = e.target.closest?.('.tap'); if (g) open(g.dataset.panel === picked && !wide.matches ? '' : g.dataset.panel, g) };
  svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('.tap')) { e.preventDefault(); pick(e) } });
  panel.addEventListener('click', e => { if (e.target.closest('.shut')) open('') }); svg.addEventListener('click', pick);
  addEventListener('keydown', e => { if (e.key === 'Escape' && picked) open('') }); wide.addEventListener('change', () => open(picked));
  addEventListener('resize', () => { if (Math.abs(svg.getBoundingClientRect().width - drawnAt) > 12) draw(); pad() });
  await document.fonts?.ready;
  head(); draw(); open(''); let copy = '';
  try {
    facts = await read(); head();
    copy = `The lab's copy in this browser's SQLite: ${n(facts, 'records')} records in ${n(facts, 'kinds')} kinds,`
      + ` opened, written and read in ${n(facts, 'ms')} ms. `;
  } catch (e) { copy = `The store did not open here: ${esc(e.message)}. `; console.error(e) }
  GPU = await gpuAnswer; $('#here').innerHTML = `${copy}This browser: WebAssembly ${ab('SIMD')} ${SIMD}; WebGPU ${GPU}.`;
  draw(); open(picked, null); document.body.dataset.done = '1';
}
