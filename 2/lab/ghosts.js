// Ghost towers: Harbour Island's five towers on a date picked, each three ways at once: solid to the level the plan has
// it at (built as 4D builds it, 4d.js's done), and a ghost shell to the level the forecast's runs reach at each P the kept
// forecast says. The facts are 4D's, worked out at publish (4d-kept.js): the records, what holds work, PATH's plan and
// its settled runs. No runs here: the kept forecast gives the whole job's finish at each P, and each tower's work ahead
// is taken to run as much longer as the job's does (checked against PATH's own runs of each piece: within a few weeks).
// The 3D is 2/host/scene.js's, read-only: a shell is a piece of its own, made the first time its level is needed.
import kept from './4d-kept.js';
import { scene } from '../host/scene.js';
import { done, island } from './4d.js';
import { APPS } from '../demo/apps.js';

const WEEK = 7 * 864e5, day = d => Date.parse(d + 'T00:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10);
const dmy = d => d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SAY = { p10: 'one run in ten reaches', p50: 'half the runs reach', p80: 'four runs in five reach', p90: 'nine runs in ten reach' };
// how the other pieces look and grow (4D's, the few that differ from concrete rising up)
const LOOK = { 'Reclaimed Island<1>': 'fill', 'Airfield Fill<1>': 'fill', 'Seawall<1>': 'stone', 'Breakwater<1>': 'stone', 'Runway<1>': 'runway', 'Helipad<1>': 'helipad',
  'Solar Field<1>': 'solar', 'Outfall<1>': 'pipe', 'Gas Main<1>': 'pipe', 'Marine Terminal Building<1>': 'building', 'Air Terminal<1>': 'building' };
const GROWS = { 'Shore Tunnel<1>': '-y', 'Gas Main<1>': '-y', 'Outfall<1>': '-x', 'Runway<1>': '+x', 'Airfield Fill<1>': '+x', 'Solar Field<1>': '+y', 'Ferry Piers<1>': '+x', 'Breakwater<1>': '+y' };
const kindOf = id => ({ design: 'packages' })[id.split('-')[0]] ?? id.split('-')[0] + 's';
const chip = (kind, id, late) => { const app = APPS.find(a => a.data === kind);
  return app ? `<a class="chip${late ? ' late' : ''}" href="../apps/${app.id}.html?show=${encodeURIComponent(id)}"><span>${esc(id)}</span></a>` : `<span class="chip"><span>${esc(id)}</span></span>` };

// each tower's level on a date: its structure's share done (4D's done: the percent recorded up to today, the plan's dates
// after) times its storeys, rounded down; for a P, the days after today stretched as the whole job's are at that P
export function towers(facts = kept) {
  const { rows, plan, forecast: F } = facts, today = rows.today, I = island(rows);
  const P = ['p10', 'p50', 'p80', 'p90'].filter(k => F[k]), ahead = day(plan.finish) - day(today);
  const stretch = Object.fromEntries(P.map(k => [k, (day(F[k]) - day(today)) / ahead]));
  const list = I.pieces.filter(p => /^Tower /.test(p.element) && p.act).map(p => ({ p, name: p.name, storeys: +(p.act.name.match(/(\d+) storeys/)?.[1] ?? 0) }));
  const at = (t, d, k) => { const x = !k || day(d) <= day(today) ? d : iso(day(today) + (day(d) - day(today)) / stretch[k]); return Math.floor(done(t.p.act, x, today) * t.storeys + 1e-9) };
  const levels = (t, d) => ({ plan: at(t, d), ...Object.fromEntries(P.map(k => [k, at(t, d, k)])) });
  return { I, P, stretch, list, levels, today, last: F.p80 ?? F[P.at(-1)] };
}

export function show() {
  const $ = s => document.querySelector(s), css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const { I, P, stretch, list, levels, today, last } = towers(), { rows, open } = kept;
  const page = { date: today, picked: null };
  const view = scene($('#gl'), { sun: [292, 17], picked: css('--risk'), onPick: id => { const t = list.find(x => x.p.id === id.split(':')[0]); if (t) pick(t) } });
  if (!view) { $('#say').textContent = 'This browser can\'t draw 3D.'; document.body.dataset.done = '1'; return }
  // the island as 4D draws it, without its scenery: the shore, every piece, each tower in glass over its frame
  for (const c of I.context) if (/Shoreline/.test(c.element)) view.shore(c.box);
  for (const p of I.pieces) { const t = list.find(x => x.p === p);
    view.add(p.id, p.shapes, t ? { kind: 'glass', kinds: p.shapes.map((_, i) => i ? 'glass' : 'podium'), colour: p.colour, frame: true } : { kind: LOOK[p.element] ?? 'concrete', colour: p.colour, axis: GROWS[p.element] ?? 'up' }) }
  view.speed({ detail: 'low', shadows: false });   // a phone first: one pixel a point, no shadows, until Detail
  const frame = () => { const r = $('#gl').getBoundingClientRect(), tall = r.height > r.width;
    view.fit([-150, 190, -80, 150, 0, 330], { bearing: 20, tilt: tall ? 14 : 12, closer: tall ? 0.9 : 1, lift: 60 }) };   // from the north-northeast: T4 and T5, the last up, in front
  frame(); addEventListener('resize', frame);

  // a tower's ghost at a level: a collar a storey deep round its shaft (wider for the later P), its top at the level
  const made = new Set();
  const shell = (t, level, k) => { const id = `${t.p.id}:${level}:${k}`; if (made.has(id)) return id; made.add(id);
    const [x0, x1, y0, y1] = t.p.shapes[1] ?? t.p.box, [, , , , z0, z1] = t.p.box, e = 5 + 4 * k, z = z0 + (z1 - z0) * level / t.storeys;
    view.add(id, [[x0 - e, x1 + e, y0 - e, y1 + e, z - 3, z]], { kind: 'white' }); return id };
  const state = f => f <= 0 ? 'ghost' : f >= 1 ? 'built' : 'rising';

  // the slider: a week a step from today to the P80 finish
  const weeks = Math.ceil((day(last) - day(today)) / WEEK), dateOf = v => v >= weeks ? last : iso(day(today) + v * WEEK);
  Object.assign($('#date'), { max: weeks });
  $('#first').textContent = `${dmy(today)} today`; $('#last').textContent = `${dmy(last)} P80`;
  const gap = (t, L) => L.plan - Math.min(...P.map(k => L[k]));
  // it opens on the week the plan and the runs are furthest apart, summed over the towers
  let wide = 0, most = -1; for (let v = 0; v <= weeks; v++) { const s = list.reduce((n, t) => n + gap(t, levels(t, dateOf(v))), 0); if (s > most) { most = s; wide = v } }

  let shown = new Set();
  function draw() {
    const d = page.date, now = new Set();
    $('#when').textContent = dmy(d) + (d === today ? ' today' : '');
    for (const p of I.pieces) { const t = list.find(x => x.p === p), f = done(p.act, d, today);
      if (!t) { view.set(p.id, { show: state(f), fraction: f }); continue }
      const L = levels(t, d), g = L.plan / t.storeys;
      view.set(p.id, { show: state(g), fraction: g, skin: p.then.length ? done(p.then[0], d, today) : null, crane: false });
      const seen = new Set([L.plan]); P.forEach((k, i) => { if (L[k] > 0 && !seen.has(L[k])) { seen.add(L[k]); now.add(shell(t, L[k], i)) } }) }
    for (const id of shown) if (!now.has(id)) view.set(id, { show: 'hidden', picked: false });
    for (const id of now) if (!shown.has(id)) view.set(id, { show: 'ghost', picked: true });
    shown = now; table(); say(); card();
  }

  // the line under the view, for the tower picked (else the one furthest from its plan)
  const focus = () => page.picked ?? list.reduce((a, t) => gap(t, levels(t, page.date)) > gap(a, levels(a, page.date)) ? t : a, list[0]);
  function say() {
    const t = focus(), L = levels(t, page.date), same = P.every(k => L[k] === L.plan);
    $('#say').innerHTML = `<b>${esc(t.name)}</b> on ${dmy(page.date)}: ` + (same ? `level ${L.plan} of ${t.storeys}, the same in the plan and the runs.`
      : `the plan has level <b>${L.plan}</b> of ${t.storeys}. ` + P.map((k, i) => `${i ? SAY[k] : SAY[k][0].toUpperCase() + SAY[k].slice(1)} level <b>${L[k]}</b> (${k.toUpperCase()})`).join('; ') + '.');
  }
  function table() {
    const el = $('#rows'); el.style.setProperty('--n', P.length + 1);
    el.innerHTML = `<div class="head"><span>Tower</span><span>Plan</span>${P.map(k => `<span>${k.toUpperCase()}</span>`).join('')}</div>` + list.map((t, i) => { const L = levels(t, page.date);
      return `<button type="button" data-i="${i}" aria-pressed="${page.picked === t}"><span><b>${esc(t.name.replace('Tower ', ''))}</b> <span class="st">${t.storeys} storeys</span></span><span>${L.plan}</span>${P.map(k => `<span class="${L[k] < L.plan ? 'behind' : ''}">${L[k]}</span>`).join('')}</button>` }).join('');
  }
  // the card: the levels, the activity building it, and what holds that activity today (4D's rule: open items holding it while it isn't done)
  function card() {
    const el = $('#card'), t = page.picked; el.classList.toggle('none', !t); if (!t) { el.textContent = 'Tap a tower, or its row, for what builds it and what holds it.'; return }
    const a = t.p.act, L = levels(t, page.date), held = (+a.pct || 0) >= 100 ? [] : open.filter(i => i.holds.includes(a.id));
    const holds = held.length ? held.map(i => { const through = i.by?.[i.holds.indexOf(a.id)] ?? [];
      return `<li>${chip(i.kind, i.id, i.date && i.date < today)} ${esc(i.title)} <span class="st">${esc(i.status)}${i.date ? `, needed ${dmy(i.date)}` : ''}</span>${through.length ? ` <span class="st">through</span> ${through.map(id => chip(kindOf(id), id)).join('')}` : ''}</li>` }).join('')
      : `<li>Nothing open holds it${(+a.pct || 0) >= 100 ? ': its structure is done' : ' today'}.</li>`;
    el.innerHTML = `<h2>${esc(t.name)} <span class="st">${t.storeys} storeys</span></h2><ul>
<li><span class="lv">Level on ${dmy(page.date)}</span>Plan <b>${L.plan}</b>${P.map(k => ` · ${k.toUpperCase()} <b>${L[k]}</b>`).join('')}</li>
<li><span class="lv">Built by</span>${chip('activities', a.id)} ${esc(a.name)} <span class="st">${dmy(a.start)} to ${dmy(a.finish)} in the plan; ${+a.pct || 0}% done today</span></li></ul>
<ul><li class="lv">What holds it</li>${holds}</ul>`;
  }
  function pick(t, fly) { page.picked = page.picked === t ? null : t; draw(); if (fly) page.picked ? view.focus([t.p.id]) : frame() }

  $('#key').innerHTML = `<span><i class="solid"></i>the plan</span><span><i class="ring"></i>ghost rings: where the runs reach, ${P.map(k => k.toUpperCase()).join(' above ')}</span>`;
  $('#assumed').innerHTML = [`PATH ran the schedule ${kept.forecast.runs.toLocaleString('en-CA')} times: the whole job finishes by ${P.map(k => `${dmy(kept.forecast[k])} at ${k.toUpperCase()}`).join(' and ')}, against ${dmy(kept.plan.finish)} in the plan.`,
    `Each tower's work after today is taken to run as much longer as the whole job's does: ${P.map(k => `${Math.round((stretch[k] - 1) * 100)}% at ${k.toUpperCase()}`).join(', ')}.`,
    'A level is the share of the structure done times its storeys, rounded down: up to today as recorded, then spread evenly to the plan\'s finish.']
    .map(s => `<li>${esc(s)}</li>`).join('');
  $('#rows').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) pick(list[+b.dataset.i], true) });
  $('#date').addEventListener('input', e => { page.date = dateOf(+e.target.value); draw() });
  $('#detail').addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(on)); view.speed(on ? {} : { detail: 'low', shadows: false }) });
  $('#date').value = wide; page.date = dateOf(wide); draw();
  const finished = () => { document.body.dataset.done = '1' }; view.drawn().then(finished); setTimeout(finished, 8000);   // drawn, or eight seconds (an island off screen isn't drawn)
  window.ghosts = { page, levels, list, set: d => { page.date = d; draw() } };
}
