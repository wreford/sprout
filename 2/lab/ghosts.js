// Ghost towers: Harbour Island's five towers on a date picked, solid to the level the plan has them at (4d.js's done),
// with a ring at the level each reaches at the pace of the job's P50 and P80 finishes. The facts are 4D's, worked out at
// publish (4d-kept.js); it keeps only the whole job's finish at each P, nothing per activity, so a tower's work after
// today is stretched as the job's is. A pace, not the tower's own runs: every tower structure has float in the plan
// (T4's 170 working days the least), and the job's slip comes from other work. The 3D is 2/host/scene.js's, read-only.
import kept from './4d-kept.js';
import { scene } from '../host/scene.js';
import { done, island } from './4d.js';
import { APPS } from '../demo/apps.js';

const WEEK = 7 * 864e5, day = d => Date.parse(d + 'T00:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10);
const dmy = d => d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// how the other pieces look and grow (4D's, the few that differ from concrete rising up)
const LOOK = { 'Reclaimed Island<1>': 'fill', 'Airfield Fill<1>': 'fill', 'Seawall<1>': 'stone', 'Breakwater<1>': 'stone', 'Runway<1>': 'runway', 'Helipad<1>': 'helipad',
  'Solar Field<1>': 'solar', 'Outfall<1>': 'pipe', 'Gas Main<1>': 'pipe', 'Marine Terminal Building<1>': 'building', 'Air Terminal<1>': 'building' };
const GROWS = { 'Shore Tunnel<1>': '-y', 'Gas Main<1>': '-y', 'Outfall<1>': '-x', 'Runway<1>': '+x', 'Airfield Fill<1>': '+x', 'Solar Field<1>': '+y', 'Ferry Piers<1>': '+x', 'Breakwater<1>': '+y' };
const kindOf = id => ({ design: 'packages' })[id.split('-')[0]] ?? id.split('-')[0] + 's';
// a record's id as a chip that opens it in its app (the schedule picks an activity from ?show=); plain text where no app opens it
const chip = (kind, id, late) => { const app = APPS.find(a => a.data === kind);
  return app ? `<a class="chip${late ? ' late' : ''}" href="../apps/${app.id}.html?show=${encodeURIComponent(id)}"><span>${esc(id)}</span></a>` : `<span class="id">${esc(id)}</span>` };
const ABBR = { p50: 'an even chance: half the runs finish by then', p80: 'four runs in five finish by then' };
const P$ = k => ABBR[k] ? `<abbr title="${ABBR[k]}">${k.toUpperCase()}</abbr>` : k.toUpperCase();

// each tower's level on a date: its structure's share done (4D's done: the percent recorded up to today, the plan's dates
// after) times its storeys, rounded down; for a P, the days after today stretched as the whole job's are at that P
export function towers(facts = kept) {
  const { rows, plan, forecast: F } = facts, today = rows.today, I = island(rows);
  const P = ['p10', 'p50', 'p80', 'p90'].filter(k => F[k]), ahead = day(plan.finish) - day(today);
  const stretch = Object.fromEntries(P.map(k => [k, (day(F[k]) - day(today)) / ahead]));
  const list = I.pieces.filter(p => /^Tower /.test(p.element) && p.act).map(p => ({ p, name: p.name, storeys: +(p.act.name.match(/(\d+) storeys/)?.[1] ?? 0), float: plan.rows.find(r => r.id === p.act.id)?.float }));
  const at = (t, d, k) => { const x = !k || day(d) <= day(today) ? d : iso(day(today) + (day(d) - day(today)) / stretch[k]); return Math.floor(done(t.p.act, x, today) * t.storeys + 1e-9) };
  const levels = (t, d) => ({ plan: at(t, d), ...Object.fromEntries(P.map(k => [k, at(t, d, k)])) });
  return { I, P, stretch, list, levels, today, last: F.p80 ?? F[P.at(-1)] };
}

export function show() {
  const $ = s => document.querySelector(s), css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const { I, P, stretch, list, levels, today, last } = towers(), { rows, open } = kept;
  const page = { date: today, picked: null };
  const view = scene($('#gl'), { sun: [292, 17], picked: css('--act'), onPick: id => { const t = list.find(x => x.p.id === String(id).split(':')[0]); if (t) pick(t) } });
  if (!view) { $('#say').textContent = 'This browser can\'t draw 3D.'; document.body.dataset.done = '1'; return }
  // the island as 4D draws it, without its scenery: the shore, every piece, each tower in glass over its frame
  for (const c of I.context) if (/Shoreline/.test(c.element)) view.shore(c.box);
  for (const p of I.pieces) { const t = list.find(x => x.p === p);
    view.add(p.id, p.shapes, t ? { kind: 'glass', kinds: p.shapes.map((_, i) => i ? 'glass' : 'podium'), colour: p.colour, frame: true } : { kind: LOOK[p.element] ?? 'concrete', colour: p.colour, axis: GROWS[p.element] ?? 'up' }) }
  view.speed({ detail: 'low', shadows: false });   // a phone first: one pixel a point, no shadows, until Detail
  const frame = () => { const r = $('#gl').getBoundingClientRect(); tall = r.height > r.width;
    view.fit([-150, 190, -80, 150, 0, 330], { bearing: 20, tilt: tall ? 14 : 12, closer: tall ? 0.9 : 1, lift: 60 }) };   // from the north-northeast: T4 and T5, the last up, in front
  // framed again only when the stage turns between tall and wide (a phone's address bar hiding mustn't undo a pick's view)
  let tall = null; const reframe = () => { const r = $('#gl').getBoundingClientRect(); if ((r.height > r.width) !== tall) frame() };
  frame(); addEventListener('resize', reframe);

  // a tower's ring at a level: a painted collar round the part of the tower at that height (podium, shaft or crown), its
  // top where the solid's top would be at that level; one piece a level, shared by both paces (scene.js keeps every piece)
  const made = new Set(), ring = css('--risk');
  const shell = (t, level) => { const id = `${t.p.id}:${level}`; if (made.has(id)) return id; made.add(id);
    const [, , , , z0, z1] = t.p.box, z = z0 + (z1 - z0) * level / t.storeys, [x0, x1, y0, y1] = t.p.shapes.find(s => z - 1.25 <= s[5]) ?? t.p.box;
    view.add(id, [[x0 - 5, x1 + 5, y0 - 5, y1 + 5, z - 2.5, z]], { kind: 'white' }); return id };
  const state = f => f <= 0 ? 'ghost' : f >= 1 ? 'built' : 'rising';

  // the slider: a week a step from today to the P80 finish
  const weeks = Math.ceil((day(last) - day(today)) / WEEK), dateOf = v => v >= weeks ? last : iso(day(today) + v * WEEK);
  Object.assign($('#date'), { max: weeks });
  $('#first').textContent = `${dmy(today)} today`; $('#last').innerHTML = `${dmy(last)} ${P$('p80')}`;
  const gap = (t, L) => L.plan - Math.min(...P.map(k => L[k]));
  // it opens on the week the plan and the runs are furthest apart, summed over the towers
  let wide = 0, most = -1; for (let v = 0; v <= weeks; v++) { const s = list.reduce((n, t) => n + gap(t, levels(t, dateOf(v))), 0); if (s > most) { most = s; wide = v } }

  let shown = new Set();
  function draw() {
    const d = page.date, now = new Set(), named = focus();
    $('#when').textContent = dmy(d) + (d === today ? ' today' : '');
    for (const p of I.pieces) { const t = list.find(x => x.p === p), f = done(p.act, d, today);
      if (!t) { view.set(p.id, { show: state(f), fraction: f }); continue }
      const L = levels(t, d), g = L.plan / t.storeys;
      view.set(p.id, { show: state(g), fraction: g, skin: p.then.length ? done(p.then[0], d, today) : null, crane: false, picked: t === named });
      for (const k of P) if (L[k] > 0 && L[k] !== L.plan) now.add(shell(t, L[k])) }
    for (const id of shown) if (!now.has(id)) view.set(id, { show: 'hidden' });
    for (const id of now) if (!shown.has(id)) view.set(id, { show: 'built', paint: ring });
    shown = now; table(); say(named); card();
  }

  // the tower the line names, outlined in the view: the one picked, else the one furthest from its plan, else one still rising
  const focus = () => { const d = page.date, g = t => gap(t, levels(t, d)), most = list.reduce((a, t) => g(t) > g(a) ? t : a, list[0]), lv = t => levels(t, d).plan;
    return page.picked ?? (g(most) > 0 ? most : list.find(t => lv(t) > 0 && lv(t) < t.storeys) ?? list.find(t => lv(t) < t.storeys) ?? null) };
  const paces = P.map(P$).join(' and ');
  function say(t) {
    if (!t) { $('#say').innerHTML = `All ${list.length} towers topped out by ${dmy(page.date)} in the plan and at the job's ${paces} paces; the job's P80 finish is ${dmy(last)}.`; return }
    const L = levels(t, page.date), same = P.every(k => L[k] === L.plan);
    $('#say').innerHTML = `<b>${esc(t.name)}</b> on ${dmy(page.date)}: ` + (same ? `level <b>${L.plan}</b> of ${t.storeys} in the plan and at the job's ${paces} paces.`
      : `the plan has level <b>${L.plan}</b> of ${t.storeys}; ` + P.map((k, i) => `at ${i ? 'its' : 'the job\'s'} ${P$(k)} pace level <b>${L[k]}</b>`).join(', ') + '.');
  }
  function table() {
    const el = $('#rows'); el.style.setProperty('--n', P.length + 1);
    el.innerHTML = `<div class="head"><span>Tower</span><span>Plan</span>${P.map(k => `<span>${P$(k)} pace</span>`).join('')}</div>` + list.map((t, i) => { const L = levels(t, page.date);
      return `<button type="button" data-i="${i}" aria-pressed="${page.picked === t}"><span><b>${esc(t.name.replace('Tower ', ''))}</b> <span class="st">${t.storeys} storeys</span></span><span>${L.plan}</span>${P.map(k => `<span class="${L[k] < L.plan ? 'behind' : ''}">${L[k]}</span>`).join('')}</button>` }).join('');
  }
  // the card: the levels, the activity building it, and what holds that activity today (4D's rule: open items holding it while it isn't done)
  function card() {
    const el = $('#card'), t = page.picked; el.classList.toggle('none', !t); if (!t) { el.textContent = 'Tap a tower, or its row, for what builds it and what holds it.'; return }
    const a = t.p.act, L = levels(t, page.date), held = (+a.pct || 0) >= 100 ? [] : open.filter(i => i.holds.includes(a.id));
    const holds = held.length ? held.map(i => { const through = i.by?.[i.holds.indexOf(a.id)] ?? [];
      return `<li>${chip(i.kind, i.id, i.date && i.date < today)} ${esc(i.title)} <span class="st">${esc(i.status)}${i.date ? `, needed ${dmy(i.date)}` : ''}</span>${through.length ? ` <span class="st">through</span> ${through.map(id => chip(kindOf(id), id)).join(' ')}` : ''}</li>` }).join('')
      : `<li>Nothing open${(+a.pct || 0) >= 100 ? ': its structure is done' : ''}.</li>`;
    el.innerHTML = `<h2>${esc(t.name)} <span class="st">${t.storeys} storeys</span></h2><ul>
<li><span class="lv">Level on ${dmy(page.date)}</span>Plan <b>${L.plan}</b>${P.map(k => ` · ${P$(k)} pace <b>${L[k]}</b>`).join('')}</li>
<li><span class="lv">The activity building it</span>${chip('activities', a.id)} ${esc(a.name)} <span class="st">${dmy(a.start)} to ${dmy(a.finish)} in the plan; ${+a.pct || 0}% done today${t.float == null ? '' : `; float ${t.float} working days`}</span></li></ul>
<ul><li class="lv">What holds it today</li>${holds}</ul>`;
  }
  // a pick outlines the tower, names it in the view and fills the card; on a phone the page moves just enough to show the card
  function pick(t, fly) { page.picked = page.picked === t ? null : t; draw(); if (fly) page.picked ? view.focus([t.p.id]) : frame(); if (page.picked) reveal() }
  const reveal = () => { const s = $('#stage').getBoundingClientRect(), c = $('#card').getBoundingClientRect();
    const by = s.top < 0 ? s.top : Math.min(s.top, Math.max(0, c.bottom - innerHeight + 8)); if (Math.abs(by) > 4) scrollBy({ top: by, behavior: 'smooth' }) };

  $('#key').innerHTML = [['solid', 'the plan: built to here'], ['rest', 'the rest of the tower, still to build'], ['ring', `rings: its level at the pace of the job's ${paces} finishes; the lower is ${P$(P.at(-1))}`], ['line', 'outlined: the tower named under the view']]
    .map(([c, s]) => `<span><i class="${c}"></i><span>${s}</span></span>`).join('');
  const ahead = list.filter(t => (+t.p.act.pct || 0) < 100 && t.float != null).sort((a, b) => a.float - b.float);
  $('#assumed').innerHTML = [`PATH ran the schedule ${kept.forecast.runs.toLocaleString('en-CA')} times: the whole job finishes by ${P.map(k => `${dmy(kept.forecast[k])} at ${P$(k)}`).join(' and ')}, against ${dmy(kept.plan.finish)} in the plan.`,
    `The rings are the job's slip spread evenly, not each tower's own runs: its work after today is taken to run as much longer as the whole job's does, ${P.map(k => `${Math.round((stretch[k] - 1) * 100)}% at the ${P$(k)} pace`).join(', ')}.`,
    ahead.length ? `The towers still rising all have float in the plan (${ahead.map((t, i) => `${esc(t.name.replace('Tower ', ''))} ${t.float}${i ? '' : ' working days'}`).join(', ')}): the job's slip comes from other work, so a ring is a pace, not a forecast for that tower.` : null,
    `The page has the job's ${paces} finishes only, so there are no rings for other odds.`,
    'A level is the share of the structure done times its storeys, rounded down: up to today as recorded, then spread evenly to the plan\'s finish.']
    .filter(Boolean).map(s => `<li>${s}</li>`).join('');
  $('#rows').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) pick(list[+b.dataset.i], true) });
  $('#date').addEventListener('input', e => { page.date = dateOf(+e.target.value); draw() });
  $('#detail').addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(on)); view.speed(on ? {} : { detail: 'low', shadows: false }) });
  $('#date').value = wide; page.date = dateOf(wide); draw();
  const finished = () => { document.body.dataset.done = '1' }; view.drawn().then(finished); setTimeout(finished, 8000);   // drawn, or eight seconds (an island off screen isn't drawn)
  window.ghosts = { page, levels, list, set: d => { page.date = d; draw() } };
}
