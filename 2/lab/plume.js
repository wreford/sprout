// The soil plume page (decision 152): controls, results, the cutaway, a plan and a section. The model is plume-model.js,
// the voxels and drawing voxel.js. Runs in this tab only.
import { start, stepping, results, timeline, fuel, dateOf, wellPlaces, SITE, FILLS, FUEL, ASSUMPTIONS as A, DEFAULTS, OPTIONS } from './plume-model.js';
import { drawCutaway, drawSlice, painter, kit, savedLook, saveLook, lookColours, index } from './voxel.js';

const $ = id => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e };
const count = v => Math.round(v).toLocaleString('en-CA'), litres = kg => count(kg / A.density) + ' L';
const money = v => v >= 1e6 ? '$' + (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? '$' + Math.round(v / 1e3) + 'k' : '$' + Math.round(v);
const HEIGHT = 3, SECTION = 5, CUT = { i: SITE.spill.i + 1, j: SITE.spill.j + 4 };   // the cutaway's and the section's height exaggeration; where the corner is cut
let settings = { ...DEFAULTS }, look = savedLook(), state, job = 0, depth = 4;   // state: built by compute()

// ---- what each cell shows: the fuel over the threshold, then the ground (worked out once a day shown and a look)
let seen = {};
function view() {
  if (seen.state === state && seen.day === state.day && seen.look === look) return seen.view;
  const g = state.grid, all = fuel(state), limit = state.limit, columns = g.nx * g.ny, under = new Uint8Array(columns), paint = FUEL[look], wall = g.layers.length - 1;
  for (let c = 0; c < g.n; c++) if (all[c] > limit) under[c % columns] = 1;
  const tint = c => all[c] > 10 * limit ? paint.strong : all[c] > limit ? paint.over : null, trace = c => tint(c) || (all[c] > limit / 10 ? paint.trace : null);
  const v = { g, tint, trace, top: c => tint(c) || (under[c % columns] ? paint.below : null), block: c => g.layer[c] === wall ? g.layers[wall].colour[look] : tint(c), paint };
  seen = { state, day: state.day, look, view: v }; return v;
}
const ink = tokens => look === 'blueprint' ? lookColours(look).line : tokens.ink;
// a well draws almost all its water from the fill: drawn down to the fill's base (the k of its lowest cell)
const fillBase = (g, i, j) => { let k = g.nz; while (k > 0 && g.layer[index(g, i, j, k - 1)] === 0) k--; return k };
const paintCut = painter($('cutaway'), (ctx, w, h, ratio) => {
  const v = view(), tokens = kit(document.body), g = v.g, wells = state.wells.map(i => ({ i, j: SITE.wells.j, colour: ink(tokens), height: 4, from: fillBase(g, i, SITE.wells.j) }));
  drawCutaway(ctx, w, h, ratio, g, { look, kit: tokens, cut: CUT, exaggerate: HEIGHT, face: v.trace, top: v.top, block: v.block, level: SITE.waterTable,
    pins: [{ i: SITE.spill.i, j: SITE.spill.j, colour: v.paint.strong, height: 5 }, ...wells],
    compass: true, arrows: [{ from: [4, 24], to: [4, 12], text: 'Groundwater', dy: -8 }],
    labels: [{ i: CUT.i / 2, j: 0, k: 0, text: 'Seawall', dx: -14, dy: 18 }, { i: SITE.spill.i + .5, j: SITE.spill.j + .5, k: g.nz + 5, text: 'Fuel tank', dy: -8 }] });
});
// the plan and the section share their across: north on the left, the seawall on the right
function marks(ctx, slice, ratio, plan) {
  const g = state.grid, tokens = kit(document.body), [w, h] = slice.size, u = j => g.ny - 1 - j;
  ctx.strokeStyle = ink(tokens); ctx.fillStyle = ink(tokens); ctx.lineWidth = 1.5 * ratio;
  if (plan) { const f = state.footprint, [x, y] = slice.at(u(f.j + f.side - 1), g.nx - f.i - f.side); ctx.setLineDash([4 * ratio, 3 * ratio]); ctx.strokeRect(x, y, f.side * w, f.side * h); ctx.setLineDash([]);
    for (const i of state.wells) { const [x, y] = slice.at(u(SITE.wells.j) + .5, g.nx - 1 - i + .5); ctx.beginPath(); ctx.arc(x, y, Math.max(3 * ratio, w * .32), 0, 7); ctx.fill() } }
  else { const k = (SITE.waterTable - g.z0) / g.dz, [x0, y] = slice.at(0, g.nz - k), [x1] = slice.at(g.ny, 0);
    ctx.strokeStyle = lookColours(look).water; ctx.lineWidth = 2 * ratio; ctx.setLineDash([5 * ratio, 4 * ratio]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]);
    if (state.wells.includes(SITE.spill.i)) { const [x, top] = slice.at(u(SITE.wells.j) + .5, 0), [, bottom] = slice.at(0, g.nz - fillBase(g, SITE.spill.i, SITE.wells.j)); ctx.strokeStyle = ink(tokens); ctx.lineWidth = 3 * ratio; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke() } }
}
const paintPlan = painter($('plan'), (ctx, w, h, ratio) => { const v = view(), slice = drawSlice(ctx, w, h, ratio, v.g, { look, axis: 'plan', at: v.g.nz - depth, face: v.trace }); marks(ctx, slice, ratio, true) });
const paintSection = painter($('section'), (ctx, w, h, ratio) => { const v = view(), slice = drawSlice(ctx, w, h, ratio, v.g, { look, axis: 'section', at: SITE.spill.i, face: v.trace, exaggerate: SECTION }); marks(ctx, slice, ratio, false) });
const paintAll = () => { paintCut(); paintPlan(); paintSection() };

// ---- the results
function tile(label, value, context) { const t = el('div', undefined, 'k-tile'); t.append(el('span', label, 'k-label'), el('span', value, 'value'), el('span', context, 'context')); return t }
function show(done) {
  const r = results(state), s = state.settings, response = s.response === 'wall' ? 'Includes the wall, ' + money(r.response) : s.response === 'wells' ? 'Includes the wells, ' + money(r.response) : 'Dig, haul and backfill';
  $('tiles').replaceChildren(
    tile('Soil over the threshold', count(r.volume) + ' m³', count(r.tonnes) + ' t over ' + A.threshold + ' mg/kg'),
    tile('At the seawall', r.shoreDay === null ? 'Not yet' : 'Day ' + r.shoreDay, r.shoreDay === null ? 'Under ' + A.threshold + ' mg/kg to day ' + r.day : dateOf(r.shoreDay) + ', over ' + A.threshold + ' mg/kg'),
    tile('Dig and haul', count(r.trucks) + ' loads', A.payload + ' t a load'),
    tile('Total cost', money(r.total), response),
    tile('Fuel to the lake', litres(r.fuel.lake), [r.lakeDay === null ? 'None by day ' + r.day : 'First on day ' + r.lakeDay, ...(s.response === 'wells' ? [litres(r.fuel.recovered) + ' recovered'] : [])].join(' · ')));
  $('tiles').setAttribute('aria-busy', done ? 'false' : 'true');
  $('cut-note').textContent = 'Day ' + r.day + ', ' + dateOf(r.day) + '. Looking north-west, the corner nearest the seawall lifted out. Height × ' + HEIGHT + '.';
  if (!done) return;
  $('timeline').replaceChildren(...timeline(state).map(t => { const li = el('li'); li.append(el('time', t.date), el('small', 'Day ' + t.day), el('span', t.text)); return li }));
  document.body.dataset.done = '1'; document.body.dataset.day = r.day;
}
// run the model to the chosen day a step at a time, letting the page breathe every 40 ms (and once the ground is built)
// and drawing the cutaway every 400 ms (everything in about 40 frames when played); a newer run stops an older one
const wait = ms => new Promise(go => setTimeout(go, ms)), channel = new MessageChannel();
const breathe = () => new Promise(go => { channel.port1.onmessage = go; channel.port2.postMessage(0) });   // a turn without setTimeout's 4 ms floor
async function compute(animate = false) {
  const mine = ++job, target = settings.days, stride = animate ? Math.max(10, Math.ceil(target / 400) * 10) : 10;
  document.body.dataset.done = '0'; state = start(settings); legend(); show(false); paintAll();
  let shown = performance.now(), yielded = 0;
  for (const moved of stepping(state, target)) {
    const now = performance.now(), frame = animate && moved && state.day % stride === 0;
    if (frame || !animate && moved && now - shown > 400) { show(false); if (animate) paintAll(); else paintCut(); shown = now }
    if (frame || now - yielded > 40) { await (frame ? wait(30) : breathe()); yielded = performance.now(); if (mine !== job) return }
  }
  show(true); paintAll();
}

// ---- the controls
function outputs() {
  $('litres-out').textContent = count(settings.litres) + ' L';
  $('days-out').textContent = settings.days + ' · ' + dateOf(settings.days);
  $('plan-title').textContent = 'Plan, ' + (depth - 1) + ' to ' + depth + ' m deep';
  for (const seg of document.querySelectorAll('.k-seg')) for (const b of seg.children) b.setAttribute('aria-pressed', String((seg.dataset.key === 'look' ? look : settings[seg.dataset.key]) === b.value));
  $('wells').disabled = settings.response !== 'wells';
}
function legend() {
  const g = state.grid, paint = FUEL[look], swatch = (colour, text, cls) => { const li = el('li'), i = el('i', undefined, cls); if (cls) { i.style.color = colour; i.style.backgroundColor = look === 'blueprint' ? lookColours(look).ground : '' } else i.style.background = colour; li.append(i, text); return li };
  $('legend').replaceChildren(...g.layers.slice(0, -1).map(l => swatch(l.colour[look], l.name)), swatch(paint.over, 'Fuel over ' + A.threshold + ' mg/kg'), swatch(paint.strong, 'Over ' + count(A.threshold * 10) + ' mg/kg'),
    swatch(paint.below, 'Over the threshold, below ground'), swatch(paint.trace, 'A trace, under the threshold'), swatch(lookColours(look).water, 'Water table', 'line'), ...(settings.response === 'wall' ? [swatch(g.layers.at(-1).colour[look], 'Sheet-pile wall')] : []));
}
function assumptions() {
  const R = A.rates, coarse = FILLS.coarse, fine = FILLS.fine, lines = [
    'Fictional and illustrative. Not an environmental assessment.',
    'Harbour Island, under the fuel tank at the south edge of the towers\u2019 laydown pad, 170 m from the south seawall.',
    'Island fill over lakebed silt, clay, glacial till and shale. Hydraulic conductivity: coarse fill ' + coarse.conductivity + ' m a day, fine fill ' + fine.conductivity + '.',
    'Water table at the lake\u2019s level, 3 m below grade, falling ' + SITE.gradient * 100 + ' % toward the seawall.',
    'Diesel, ' + A.density + ' kg/L. It soaks in over about ' + A.spread + ' L per m\u00b2: half caught above the water table, half on it.',
    'Each day ' + A.release * 100 + ' % of the caught fuel comes loose and is carried in and on the groundwater, at two thirds of the water\u2019s speed.',
    'The spread is exaggerated, faster and farther than real diesel, so the effect shows within two years.',
    'Half the fuel in the ground breaks down in ' + A.halfLife / 365 + ' years.',
    'Cleanup threshold ' + A.threshold + ' mg of fuel per kg of soil. Soil ' + A.bulk + ' t/m\u00b3.',
    'Wall: sheet piles 20 m in from the seawall, 65 m long, 1 m into the clay. Water and fuel can pass round its ends.',
    'Wells: 30 m down the flow from the tank, 10 m apart, drawing almost all their water from the fill, each pumping ' + coarse.pump + ' m\u00b3 a day in coarse fill, ' + fine.pump + ' in fine. In fine fill they recover little and pull the fuel toward them.',
    'Rates in Canadian dollars: dig $' + R.dig + '/m\u00b3, haul and dispose $' + R.haul + '/t, backfill $' + R.backfill + '/m\u00b3, wall $' + R.wall + '/m\u00b2, well $' + count(R.well) + ' plus $' + R.wellDay + ' a day to run and treat the water. A truck carries ' + A.payload + ' t.',
    'Model: ' + SITE.cells.join(' \u00d7 ') + ' cells of ' + SITE.size.join(' \u00d7 ') + ' m. Steady groundwater flow; the fuel carried and spread in steps of a few days.',
  ];
  $('assumptions').replaceChildren(...lines.map(t => el('li', t)));
}
let timer;
const later = () => { clearTimeout(timer); timer = setTimeout(() => compute(), 220) };
for (const [id, key] of [['litres', 'litres'], ['days', 'days']]) { const input = $(id); input.value = settings[key]; input.oninput = () => { settings[key] = +input.value; outputs(); later() } }
$('depth').value = depth; $('depth').oninput = () => { depth = +$('depth').value; outputs(); paintPlan() };
$('wells').append(...Array.from({ length: OPTIONS.wells[1] - OPTIONS.wells[0] + 1 }, (_, n) => { const o = el('option', String(n + 1)); o.value = n + 1; return o }));
$('wells').value = settings.wells; $('wells').onchange = () => { settings.wells = +$('wells').value; compute() };
for (const seg of document.querySelectorAll('.k-seg')) seg.onclick = e => { const b = e.target.closest('button'); if (!b) return;
  if (seg.dataset.key === 'look') { look = b.value; saveLook(look); outputs(); legend(); paintAll(); return }
  if (settings[seg.dataset.key] === b.value) return; settings[seg.dataset.key] = b.value; outputs(); compute() };
$('play').onclick = () => compute(true);
new MutationObserver(paintAll).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintAll);
outputs(); assumptions(); compute();
