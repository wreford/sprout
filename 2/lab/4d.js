// Harbour Island in 4D: the island's model built week by week from its schedule (4D), what holds each piece of work
// (the +), and its work packages' readiness (AWP). The facts come from the lab's copy of the store, worked out off the
// page (4d-facts.js, a worker: the records first, then open-items, then PATH's critical path and forecast); the 3D is
// 2/host/scene.js's. Up to today a piece is as far along as its activity's percent complete, spread from its start;
// after today it follows the plan's dates. Held: an open item (the library's open-items) holds one of the piece's
// activities not done: its component's own, or another in the same work package.
import { scene } from '../host/scene.js';
import { APPS } from '../demo/apps.js';

const FIRST = '2024-03-04', WEEK = 7 * 864e5;
const day = d => Date.parse(d + 'T00:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10);
const dmy = d => d ? d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4) : '';
const clamp = x => Math.max(0, Math.min(1, x));
const money = n => n >= 1e9 ? `$${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : `$${Math.round(n).toLocaleString('en-CA')}`;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// acronyms bare, the full term on hover: the glossary's words (workspace/apps.js, GLOSSARY; 2.0 has no glossary module yet)
const TERMS = { RFI: 'request for information', CWA: 'construction work area', CWP: 'construction work package', IWP: 'installation work package', EWP: 'engineering work package', WBS: 'work breakdown structure', AWP: 'advanced work packaging' };
const ab = t => `<abbr title="${TERMS[t]}">${t}</abbr>`;
const KIND_WORD = { rfis: 'RFI', submittals: 'Submittal', permits: 'Permit', inventory: 'Materials', packages: 'EWP', requirements: 'Requirement', issues: 'Issue', commitments: 'Commitment', wbs: 'Work package', components: 'Component' };
const said = k => KIND_WORD[k] ? (TERMS[KIND_WORD[k]] ? ab(KIND_WORD[k]) : KIND_WORD[k]) : esc(k);
const address = (kind, id) => { const app = APPS.find(a => a.data === kind); return app ? `../apps/${app.id}.html?show=${encodeURIComponent(id)}` : '' };
const link = (kind, id) => address(kind, id) ? `<a class="id" href="${address(kind, id)}">${esc(id)}</a>` : `<span class="id">${esc(id)}</span>`;
const named = (kind, id, name) => address(kind, id) ? `<a href="${address(kind, id)}" title="${esc(id)}">${esc(name)}</a>` : esc(name);   // a list's line: the name, its id on hover

// how each piece looks and grows: its material by what it is, and along the ground for the long, low ones
const LOOK = { 'Reclaimed Island<1>': 'fill', 'Airfield Fill<1>': 'fill', 'Seawall<1>': 'stone', 'Breakwater<1>': 'stone', 'Runway<1>': 'runway', 'Helipad<1>': 'helipad',
  'Solar Field<1>': 'solar', 'Wind Turbines<1>': 'white', 'Outfall<1>': 'pipe', 'Gas Main<1>': 'pipe', 'Marine Terminal Building<1>': 'building', 'Air Terminal<1>': 'building' };
const GROWS = { 'Shore Tunnel<1>': '-y', 'Gas Main<1>': '-y', 'Outfall<1>': '-x', 'Runway<1>': '+x', 'Airfield Fill<1>': '+x', 'Solar Field<1>': '+y', 'Ferry Piers<1>': '+x', 'Breakwater<1>': '+y' };
const lookOf = name => LOOK[name] ?? (/^Tower /.test(name) ? 'glass' : 'concrete');

// the share of an activity's work done on a day: up to today, its percent complete spread from its start (all of it from
// start to finish when it finished by today); after today, the rest spread to its planned finish
export function done(a, d, today) {
  if (!a) return 0; const pct = clamp((+a.pct || 0) / 100), s = day(a.start), f = day(a.finish), t = day(today), x = day(d);
  if (x <= t) return pct >= 1 && f <= t ? clamp((x - s) / Math.max(864e5, f - s)) : x < s ? 0 : pct * clamp((x - s) / Math.max(864e5, t - s));
  const from = Math.max(s, t); if (x < from) return pct; if (f <= from) return 1; return pct + (1 - pct) * clamp((x - from) / (f - from));
}

// the island as the page reads it: each piece with its component, activity and work packages, and the AWP tree
export function island(rows) {
  const acts = new Map(rows.activities.map(a => [a.id, a])), wbs = new Map(rows.wbs.map(w => [w.id, w])), kids = new Map();
  for (const w of rows.wbs) (kids.get(w.parent) ?? kids.set(w.parent, []).get(w.parent)).push(w);
  for (const k of kids.values()) k.sort((a, b) => (+a.seq || 99) - (+b.seq || 99) || a.id.localeCompare(b.id));
  const up = id => { const out = []; for (let w = wbs.get(id); w; w = wbs.get(w.parent)) out.push(w); return out };
  const under = id => { const out = [id]; for (const w of kids.get(id) ?? []) out.push(...under(w.id)); return out };
  const comps = new Map(rows.components.map(c => [c.name, c]));
  const pieces = rows.elements.filter(e => comps.has(e.element)).map(e => { const c = comps.get(e.element), chain = up(c.wbs);
    const inPackage = new Set(under(c.wbs)), own = rows.activities.filter(a => inPackage.has(a.wbs)).map(a => a.id);
    return { id: e.id, name: c.part, element: e.element, shapes: e.shapes, colour: e.colour, box: e.box, comp: c, act: acts.get(c.activity), acts: [...new Set([c.activity, ...own])], chain,
      area: chain.find(w => w.parent === rows.projects[0]?.id) ?? chain[chain.length - 1] } });
  const context = rows.elements.filter(e => !comps.has(e.element));
  return { acts, wbs, kids, up, under, pieces, context, project: rows.projects[0] };
}

export async function show() {
  const $ = s => document.querySelector(s), css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const page = { date: null, mode: 'build', picked: [], open: null, plan: null, forecast: null, playing: 0 };
  let I, rows, view;
  const say = t => { $('#head').textContent = t };
  // the facts, off the page where the browser can (a module worker), else here
  const parts = (on) => { try { const w = new Worker(new URL('./4d-facts.js', import.meta.url), { type: 'module' }); w.onmessage = e => on(e.data); w.onerror = e => { e.preventDefault(); w.terminate(); here(on) } }
    catch { here(on) } };
  const here = async on => { try { const { facts } = await import('./4d-facts.js'); for await (const p of facts()) on(p) } catch (e) { on({ failed: e.message }) } };
  view = scene($('#gl'), { sun: [234, 19], held: css('--late'), picked: css('--act'), onPick: id => pick(id ? [id] : [], 'model') });
  if (!view) { say('This browser can\'t draw 3D.'); document.body.dataset.done = '1'; return }
  parts(p => {
    if (p.failed) { say('It stopped: ' + p.failed); return }
    if (p.rows) { rows = p.rows; I = island(rows); start() }
    if (p.open) { page.open = p.open; say('Working out the critical path and the forecast…'); refresh(); awp() }
    if (p.plan) { page.plan = { finish: p.plan.finish, rows: new Map(p.plan.rows.map(r => [r.id, r])) }; refresh() }
    if (p.forecast) { page.forecast = p.forecast; say(''); ends(); refresh(); document.body.dataset.done = '1' }
  });

  // ---- the model: every piece added once, then set for the day and the mode
  function start() {
    for (const c of I.context) if (/Shoreline/.test(c.element)) view.shore(c.box);
    for (const p of I.pieces) view.add(p.id, p.shapes, { kind: lookOf(p.element), colour: p.colour, axis: GROWS[p.element] ?? 'up' });
    view.fit([-460, 700, -440, 430, 0, 330], { bearing: 122, tilt: 14, closer: 0.6, lift: 40 });
    page.date = rows.today; ends(); refresh();
    say(`${I.pieces.length} pieces of the model, each built by its activity. Working out what holds them…`);
    document.body.dataset.drawn = '1';
  }
  // the slider: a week a step from the first day of work to the forecast's P80 (the plan's finish until the forecast is in)
  function ends() {
    const last = page.forecast?.p80 ?? I.project?.finish ?? '2031-06-30', n = Math.ceil((day(last) - day(FIRST)) / WEEK), r = $('#date');
    r.min = 0; r.max = n; r.value = Math.round((day(page.date) - day(FIRST)) / WEEK);
    const at = (day(rows.today) - day(FIRST)) / WEEK / n * 100; $('#todayMark').style.left = `calc(${at}% + ${(0.5 - at / 100) * 22}px)`;
    $('#first').textContent = dmy(FIRST); $('#last').textContent = page.forecast ? `${dmy(last)} (P80)` : dmy(last);
  }
  const heldBy = p => !page.open ? [] : page.open.filter(i => i.holds.some(a => p.acts.includes(a) && (+I.acts.get(a)?.pct || 0) < 100));
  // an IWP's readiness: done, held (open items hold its activities; with none of its own, its CWP's) or released
  function iwpState(w) {
    if (/^Complete/.test(w.status)) return { state: 'done', items: [] };
    let acts = rows.activities.filter(a => a.wbs === w.id); if (!acts.length) acts = rows.activities.filter(a => a.wbs === w.parent);
    const ids = acts.filter(a => (+a.pct || 0) < 100).map(a => a.id), items = (page.open ?? []).filter(i => i.holds.some(h => ids.includes(h)));
    return { state: items.length ? 'held' : 'released', items };
  }
  // a piece's AWP state: its IWP's, or its CWP's IWPs' together, else done or no IWP yet
  function pieceAwp(p) {
    const w = I.wbs.get(p.comp.wbs), iwps = w?.type === 'IWP' ? [w] : I.under(p.comp.wbs).map(id => I.wbs.get(id)).filter(x => x?.type === 'IWP');
    if (!iwps.length) return (+p.act?.pct || 0) >= 100 ? 'done' : 'none';
    const s = iwps.map(iwpState); return s.some(x => x.state === 'held') ? 'held' : s.every(x => x.state === 'done') ? 'done' : 'released';
  }
  const PAINT = { done: '--closed-tint', held: '--late', released: '--met', none: '--slate-3' };

  // ---- the day picked: each piece's state, the lines under it
  function refresh() {
    if (!I) return; const d = page.date, after = day(d) >= day(rows.today), picked = new Set(page.picked); let built = 0;
    for (const p of I.pieces) { const f = done(p.act, d, rows.today), held = page.open && after && f < 1 && heldBy(p).length > 0, tall = (GROWS[p.element] ?? 'up') === 'up';
      if (page.mode === 'awp') view.set(p.id, { show: 'built', fraction: 1, paint: css(PAINT[pieceAwp(p)]), held: false, picked: picked.has(p.id), crane: false });
      else view.set(p.id, { show: f <= 0 ? 'ghost' : f >= 1 ? 'built' : 'rising', fraction: f, paint: null, held, picked: picked.has(p.id), crane: tall && /^Tower /.test(p.element) }); if (f >= 1) built++ }
    document.body.dataset.built = built; $('#when').textContent = dmy(d); $('#whenNote').textContent = d === rows.today ? 'Today' : day(d) < day(rows.today) ? 'Done to date' : 'The plan';
    week(); legend(); if (page.picked.length) card(I.pieces.find(p => p.id === page.picked[0]));
  }
  function week() {
    const d = page.date, s = day(d), e = s + 6 * 864e5, list = (as, n = 3) => as.length ? as.slice(0, n).map(a => esc(a.name)).join('; ') + (as.length > n ? `; and ${as.length - n} more` : '') : '';
    const acts = rows.activities, starts = acts.filter(a => day(a.start) >= s && day(a.start) <= e), ends = acts.filter(a => day(a.finish) >= s && day(a.finish) <= e && a.finish !== a.start);
    const model = I.pieces.reduce((t, p) => t + (+p.comp.cost || 0), 0), placed = I.pieces.reduce((t, p) => t + (+p.comp.cost || 0) * done(p.act, d, rows.today), 0);
    let committed = 0, cdone = 0;
    for (const c of rows.commitments) { const v = +c.value || 0, as = String(c.links ?? '').split(',').map(x => I.acts.get(x.trim())).filter(Boolean); if (!v || !as.length) continue;
      const span = as.reduce((t, a) => t + Math.max(1, day(a.finish) - day(a.start)), 0); committed += v; cdone += v * as.reduce((t, a) => t + Math.max(1, day(a.finish) - day(a.start)) / span * done(a, d, rows.today), 0) }
    let crit = '';
    if (!page.plan) crit = 'Working out the critical path…';
    else { const on = acts.filter(a => day(a.start) <= e && day(a.finish) >= s && done(a, d, rows.today) < 1), c = on.filter(a => page.plan.rows.get(a.id)?.critical);
      if (c.length) crit = `<b>Critical:</b> ${list(c)} (no float)`;
      else { const near = on.filter(a => page.plan.rows.has(a.id)).sort((a, b) => page.plan.rows.get(a.id).float - page.plan.rows.get(b.id).float)[0];
        crit = near ? `<b>Nothing critical this week.</b> Least float: ${esc(near.name)}, ${page.plan.rows.get(near.id).float} working days` : '<b>Nothing critical this week.</b>' } }
    const heldNow = page.open ? I.pieces.filter(p => heldBy(p).length && done(p.act, rows.today, rows.today) < 1) : [];
    const next = (k, after) => { const a = acts.filter(x => day(x[k]) > after).sort((x, y) => day(x[k]) - day(y[k]))[0]; return a ? `nothing this week; next, ${esc(a.name)} on ${dmy(a[k])}` : 'nothing' };
    const going = acts.filter(a => day(a.start) <= e && day(a.finish) >= s && a.start !== a.finish && done(a, d, rows.today) < 1).length;
    $('#week').innerHTML = `<li><b>Under way:</b> ${going} activities</li><li><b>Starts:</b> ${list(starts) || next('start', e)}</li><li><b>Finishes:</b> ${list(ends) || next('finish', e)}</li>`
      + `<li><b>In place:</b> <span class="k-num" id="placed">${money(placed)}</span> of the model's ${money(model)} (${Math.round(placed / model * 100)}%); committed work done ${money(cdone)} of ${money(committed)}</li>`
      + `<li>${crit}</li>`
      + `<li>${page.open ? `<b>Held today:</b> ${heldNow.length} pieces, by ${new Set(heldNow.flatMap(p => heldBy(p).map(i => i.id))).size} open items` : 'Working out what holds the work…'}${page.forecast ? `; finish P50 ${dmy(page.forecast.p50)}, P80 ${dmy(page.forecast.p80)} (${page.forecast.runs.toLocaleString('en-CA')} runs)` : ''}</li>`;
    $('#placed').dataset.value = Math.round(placed);
  }
  function legend() {
    const items = page.mode === 'awp' ? [['done', 'Done'], ['released', `${ab('IWP')} released`], ['held', `${ab('IWP')} held`], ['none', `No ${ab('IWP')} yet`]]
      : [['ghost', 'Not started'], ['built', 'Built, or going up'], ['held', 'Held by an open item']];
    $('#legend').innerHTML = items.map(([k, t]) => `<li><i class="sw ${k}"></i>${t}</li>`).join('');
  }

  // ---- a piece picked: its name, activity, work packages, cost and what holds it, each id a link to its app
  function card(p) {
    const el = $('#picked'); if (!p) { el.hidden = true; return } el.hidden = false;
    const a = p.act, f = done(a, page.date, rows.today), items = heldBy(p), st = pieceAwp(p);
    const chip = { done: '<span class="k-chip">Done</span>', held: `<span class="k-chip late">${ab('IWP')} held</span>`, released: `<span class="k-chip met">${ab('IWP')} released</span>`, none: `<span class="k-chip">No ${ab('IWP')} yet</span>` }[page.open ? st : 'none'];
    const levels = p.chain.filter(w => w.parent).map(w => `<li><span class="lv">${TERMS[w.type] ? ab(w.type) : w.parent === I.project?.id ? 'Area' : ab('WBS')}</span> ${link('wbs', w.id)} ${esc(w.name)}</li>`).join('');
    const holds = !page.open ? '<li>Working out what holds it…</li>' : items.length ? items.map(i => { const through = i.by?.[i.holds.findIndex(h => p.acts.includes(h))] ?? [];
      return `<li>${link(i.kind, i.id)} ${said(i.kind)}: ${esc(i.title)} <span class="st">${esc(i.status)}${i.date ? `, needed ${dmy(i.date)}` : ''}${through.length ? `, through ${through.map(esc).join(', ')}` : ''}</span></li>` }).join('') : '<li>Nothing open holds it.</li>';
    el.innerHTML = `<header><h3>${esc(p.name)}</h3>${chip}</header>
<ul class="facts"><li><span class="lv">Activity</span> ${link('activities', a?.id)} ${esc(a?.name)}<br><span class="st">${dmy(a?.start)} to ${dmy(a?.finish)}; ${+a?.pct || 0}% today${page.date !== rows.today ? `; ${Math.round(f * 100)}% on ${dmy(page.date)}` : ''}</span></li>${levels}
<li><span class="lv">Cost</span> <span class="k-num">${money(+p.comp.cost || 0)}</span> <span class="st">(${esc(p.comp.id)})</span></li></ul>
<h4>What holds it</h4><ul class="facts holds">${holds}</ul>`;
  }
  function pick(ids, from, line) {
    page.picked = ids; refresh(); if (!ids.length) { card(null); mark(); return }
    card(I.pieces.find(p => p.id === ids[0])); mark(line); if (from === 'list') view.focus(ids);
    if (from === 'model' && page.mode === 'awp') $('#awp li.on')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  // the line a pick lights: the one tapped; for a piece tapped in the model, the most specific line naming it (its IWP before its CWP and CWA)
  const LEVEL = ['piece', 'iwp', 'ewp', 'cwp', 'cwa'];
  const mark = line => { const lis = [...document.querySelectorAll('#awp li[data-pieces]')], has = li => li.dataset.pieces.split(' ').some(x => page.picked.includes(x));
    const rank = li => li.dataset.pieces.split(' ').length * 10 + LEVEL.indexOf(li.className.split(' ')[0]), best = Math.min(...lis.filter(has).map(rank));
    for (const li of lis) li.classList.toggle('on', page.picked.length > 0 && (line ? li === line : has(li) && rank(li) === best)) };

  // ---- AWP: the areas in path-of-construction order; each CWA, CWP and IWP under it, the EWPs, and the pieces with no IWP
  function awp() {
    const piecesUnder = id => { for (let w = I.wbs.get(id); w; w = I.wbs.get(w.parent)) { const ids = I.under(w.id), ps = I.pieces.filter(p => ids.includes(p.comp.wbs)); if (ps.length) return ps.map(p => p.id) } return [] };
    const chipOf = s => ({ done: '<span class="k-chip">Done</span>', held: '<span class="k-chip late">Held</span>', released: '<span class="k-chip met">Released</span>' })[s];
    const ewps = id => rows.packages.filter(k => k.cwp === id).map(k => { const holds = (page.open ?? []).some(i => i.id === k.id);
      return `<li class="ewp" data-pieces="${piecesUnder(id).join(' ')}"><span class="lv">${ab('EWP')}</span> ${named('packages', k.id, k.title)} <span class="k-chip ${holds ? 'late' : 'met'}">${esc(k.status)}</span></li>` }).join('');
    const line = w => {
      if (w.type === 'IWP') { const s = iwpState(w); return `<li class="iwp" data-pieces="${piecesUnder(w.id).join(' ')}"><span class="lv">${ab('IWP')}</span> ${named('wbs', w.id, w.name)} ${chipOf(s.state)}${s.items.length ? `<span class="by">${s.items.map(i => `${said(i.kind)} ${link(i.kind, i.id)}: ${esc(i.title)}`).join('<br>')}</span>` : ''}</li>` }
      const kids = (I.kids.get(w.id) ?? []).map(line).join(''), own = /^(CWA|CWP)$/.test(w.type) ? `<li class="${w.type.toLowerCase()}" data-pieces="${piecesUnder(w.id).join(' ')}"><span class="lv">${ab(w.type)}</span> ${named('wbs', w.id, w.name)} <span class="st">${esc(w.status)}</span></li>` : '';
      return own + ewps(w.id) + kids;
    };
    const areas = (I.kids.get(I.project?.id) ?? []).map(a => {
      const ids = I.under(a.id), mine = I.pieces.filter(p => ids.includes(p.comp.wbs)), loose = mine.filter(p => { const w = I.wbs.get(p.comp.wbs); return !(w?.type === 'IWP' || I.under(p.comp.wbs).some(x => I.wbs.get(x)?.type === 'IWP')) });
      const body = (I.kids.get(a.id) ?? []).map(line).join('') + ewps(a.id) + loose.map(p => { const s = pieceAwp(p), items = heldBy(p);
        return `<li class="piece" data-pieces="${p.id}"><span class="lv">Piece</span> ${esc(p.name)} ${s === 'done' ? chipOf('done') : `<span class="k-chip">No ${ab('IWP')} yet</span>`}${items.length && s !== 'done' ? `<span class="by">Held by ${items.map(i => `${said(i.kind)} ${link(i.kind, i.id)}`).join(', ')}</span>` : ''}</li>` }).join('');
      const held = mine.filter(p => pieceAwp(p) === 'held').length;
      return `<details open><summary><b>${esc(a.name)}</b> <span class="st">${mine.length} piece${mine.length === 1 ? '' : 's'}${held ? `, ${held} held` : ''}</span></summary><ul>${body}</ul></details>` }).join('');
    $('#awp').innerHTML = `<h2>Work packages</h2><p class="st">The areas in path-of-construction order. Tap a line to find its pieces.</p>${areas}`;
    mark();
  }

  // ---- the controls: the date, Play, the mode; a tap on a list line picks its pieces
  $('#date').addEventListener('input', e => { page.date = iso(day(FIRST) + e.target.value * WEEK); if (+e.target.value === Math.round((day(rows.today) - day(FIRST)) / WEEK)) page.date = rows.today; refresh() });
  $('#play').addEventListener('click', () => {
    if (page.playing) { clearInterval(page.playing); page.playing = 0; $('#play').textContent = 'Play'; return }
    const r = $('#date'); if (+r.value >= +r.max) r.value = 0; $('#play').textContent = 'Pause';
    page.playing = setInterval(() => { if (+r.value >= +r.max) { clearInterval(page.playing); page.playing = 0; $('#play').textContent = 'Play'; return } r.value = +r.value + 1; r.dispatchEvent(new Event('input')) }, 90);
  });
  $('#today').addEventListener('click', () => { page.date = rows.today; ends(); refresh() });
  for (const b of document.querySelectorAll('[data-mode]')) b.addEventListener('click', () => {
    page.mode = b.dataset.mode; for (const x of document.querySelectorAll('[data-mode]')) x.setAttribute('aria-pressed', String(x === b));
    document.body.dataset.mode = page.mode; $('#awp').hidden = page.mode !== 'awp'; refresh() });
  $('#awp').addEventListener('click', e => { if (e.target.closest('a')) return; const li = e.target.closest('li[data-pieces]'); if (li && li.dataset.pieces) pick(li.dataset.pieces.split(' '), 'list', li) });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => refresh());
  window.fourD = { page, get info() { return view.info }, pixels: () => view.pixels(), set: d => { page.date = d; ends(); refresh() }, mode: m => document.querySelector(`[data-mode=${m}]`).click(), pick: id => pick([id], 'model') };
}
