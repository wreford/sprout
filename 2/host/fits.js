// How it fits together (home.sp's fits tile): a calm loop of 15 s in SVG, in the kit's colours (tab.css, .v-fits). Records
// of every kind come in and become the same card in one store; PATH's runs land past the schedule's bars and spread from
// P50 to P80; then the bars, in time, raise Harbour Island's pieces on its plan (the island, the tunnel, five towers: the
// footprints and the bars kept at publish, 2/lab/4d-kept.js). The plan's finish, P50, P80 and the runs are PATH's live
// figures from the finish tile (home.sp puts them on the tag), the kept ones only until PATH has run. Three panels of 320 by 180 side by side
// on a tile 760 px wide or more, one after another on a narrower one; the drawing fits the tile's shape, so its words stay
// big enough to read. It runs only on screen with the tab in view; with reduced motion, its last frame.
import kept from '../lab/4d-kept.js';
import { dmy } from './sheet.js';
import { GLOSSARY } from './glossary.js';
const hover = w => GLOSSARY[w] ? `<title>${w}: ${GLOSSARY[w]}</title>` : '';   // an acronym's full term, as the glossary has it
const T = 15, END = 13.4, day = iso => Date.parse(iso) / 864e5, ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), at = (t, from, len) => ease((t - from) / len);
const KINDS = [['RFI', 'M1 3h14v8H7l-4 3v-3H1z'], ['Submittal', 'M3 1h7l3 3v11H3zM10 1v3h3'], ['Activity', 'M1 5h9v5H1zM12 5h3v5h-3'], ['Cost line', 'M1 3h14M1 8h14M1 13h9'],
  ['Photo', 'M1 3h14v11H1zM3 12l4-5 3 3 2-2 3 3'], ['Model piece', 'M8 1l6 3.5v7L8 15l-6-3.5v-7zM2 4.5L8 8l6-3.5M8 8v7'], ['Map parcel', 'M2 4l6-3 6 4-2 9-8 1z']];
export function fits(el) {   // called again each time the tag changes: drawn afresh only when its figures did
  const n = el._n || {}, f = n.p80 ? n : { plan: kept.plan.finish, p50: kept.forecast.p50, p80: kept.forecast.p80, runs: kept.forecast.runs }, key = [f.plan, f.p50, f.p80, f.runs].join();
  if (el._key === key) return; el._key = key;
  const r = kept.rows, plan = day(f.plan), p50 = day(f.p50), p80 = day(f.p80), element = id => r.elements.find(e => e.id === id);
  const bars = [['Island', 'hi-island-fill'], ['Tunnel', 'hi-tunnel-tube'], ...[1, 2, 3, 4, 5].map(n => [`T${n}`, `hi-tower-t${n}`])].map(([name, id]) => {
    const a = r.activities.find(a => a.id === r.components.find(c => c.id === 'component-' + id)?.activity); return { name, e: element(id), s: day(a.start), f: day(a.finish) } });
  // the schedule's axis (whole years) and the runs' close-up under it, where the runs land
  const y0 = new Date(Math.min(...bars.map(b => b.s)) * 864e5).getUTCFullYear(), y1 = new Date(p80 * 864e5).getUTCFullYear() + 1, A = day(`${y0}-01-01`), B = day(`${y1}-01-01`);
  const gx = d => (64 + (d - A) / (B - A) * 244).toFixed(1), z0 = plan - (p80 - plan) * .3, z1 = p80 + (p80 - plan) * .7, zx = d => 64 + (d - z0) / (z1 - z0) * 244;
  const q = u => u < .5 ? plan + (p50 - plan) * u / .5 : u < .8 ? p50 + (p80 - p50) * (u - .5) / .3 : p80 + (p80 - p50) * 1.1 * (u - .8) / .2;   // the runs' finishes through P50 and P80, the last inside the close-up
  const piles = {}, runs = Array.from({ length: 48 }, (_, i) => { const x = Math.round(zx(q((i + .5) / 48)) / 6) * 6, n = piles[x] = (piles[x] || 0) + 1; return { x, y: 161 - n * 4.4, at: 5.4 + ((i * 29) % 48) * .065 } });
  const by = i => i < 2 ? 28 + i * 16 : 60 + (i - 2) * 8, bh = i => i < 2 ? 8 : 6;   // the island's bar, the tunnel's, then the five towers' close together
  // the island in a slanted plan: x east, y north, z up, in metres; the water from the island to the shore drawn short
  const isle = bars[0].e, edge = isle.box[3], tube = bars[1].e.box, shore = element('hi-shoreline')?.box[2] ?? tube[3], north = y => y <= edge ? y : edge + (y - edge) * .3;
  const P = (x, y, z) => `${(160 + .22 * (x + .5 * north(y))).toFixed(1)},${(114 - .22 * (.45 * north(y) + z)).toFixed(1)}`, rect = (x0, x1, y0, y1, z) => [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)].join(' ');
  const towers = bars.slice(2).sort((a, b) => b.e.box[2] - a.e.box[2]), tx = (tube[0] + tube[1]) / 2, ground = isle.box[5], polys = c => isle.shapes.map(s => `<polygon class="${c}" points="${rect(s[0], s[1], s[2], s[3], ground)}"/>`).join('');
  const svg = `<svg viewBox="0 0 960 180" role="img" aria-label="Every record one shape in one store; PATH runs the schedule ${f.runs} times; the schedule raises Harbour Island: the plan's finish ${dmy(f.plan)}, P50 ${dmy(f.p50)}, P80 ${dmy(f.p80)}">
<g class="p1"><text class="cap" x="8" y="17">Every record, one shape, one store</text>${KINDS.map(([k, d], i) => `<g transform="translate(8 ${28 + i * 21})"><path class="glyph" d="${d}"/><text x="20" y="13">${k}${hover(k)}</text></g>`).join('')}
<rect class="store" x="202" y="26" width="112" height="152" rx="8"/><text class="key" x="258" y="42" text-anchor="middle">One store</text>
<g class="dyn">${KINDS.map(([, d]) => `<g class="card"><rect width="84" height="15" rx="3"/><path class="glyph" d="${d}" transform="translate(4 2.5) scale(.6)"/><path class="field" d="M18 5.5h52M18 10h34"/></g>`).join('')}</g></g>
<g class="p2"><text class="cap" x="8" y="17">PATH runs the schedule ${Number(f.runs).toLocaleString('en-CA')} times${hover('PATH')}</text>
${Array.from({ length: Math.floor((y1 - y0 - 1) / 2) + 1 }, (_, i) => y0 + 2 * i).map(y => `<text class="key" x="${gx(day(`${y}-01-01`))}" y="126" text-anchor="middle">${y}</text>`).join('')}
<text x="8" y="36">Island</text><text x="8" y="52">Tunnel</text><text x="8" y="84">Towers</text>${bars.map((b, i) => `<rect class="bar" x="${gx(b.s)}" y="${by(i)}" width="${gx(b.f) - gx(b.s)}" height="${bh(i)}"/>`).join('')}
<path class="mark" d="M${gx(plan)} 102l4 4-4 4-4-4z"/><text x="8" y="110">Finish</text><path class="zoom" d="M${gx(Math.max(z0, A))} 130L64 140M${gx(Math.min(z1, B))} 130L308 140"/>
<g class="dyn"><rect class="band" x="${zx(p50)}" y="141" width="${zx(p80) - zx(p50)}" height="21"/>${bars.map((b, i) => `<rect class="built" x="${gx(b.s)}" y="${by(i)}" width="0" height="${bh(i)}"/>`).join('')}
${runs.map(d => `<circle class="run" cx="${d.x}" cy="${d.y}" r="2"/>`).join('')}<line class="now" y1="26" y2="100"/>
${[['Plan', plan], ['P50', p50], ['P80', p80]].map(([k, d]) => `<g class="line"><path class="mark" d="M${zx(d)} 141V163"/><text class="key" x="${zx(d)}" y="177" text-anchor="middle">${k}</text></g>`).join('')}</g></g>
<g class="p3"><text class="cap" x="8" y="17">The schedule raises the island</text>
<path class="shore" d="M4 ${P(0, shore, 0).split(',')[1]}H316"/><text class="key" x="316" y="${P(0, shore, 0).split(',')[1] - 6}" text-anchor="end">Shore</text>
${polys('ghost')}${polys('hide')}<g class="isle">${polys('coast')}${polys('land')}</g>
<path class="ghost" d="M${P(tx, edge, 0)}L${P(tx, shore, 0)}"/>${towers.map(b => `<polygon class="ghost" points="${rect(...b.e.box.slice(0, 4), ground)}"/>`).join('')}
<g class="dyn"><path class="tube" d=""/>${towers.map(() => '<g class="tower"><polygon class="side"/><polygon class="front"/><polygon class="top"/></g>').join('')}
${[['Plan', f.plan], ['P50', f.p50], ['P80', f.p80]].map(([k, d], i) => `<g class="date"><text class="key" x="${8 + i * 104}" y="160">${k}</text><text class="day" x="${8 + i * 104}" y="176">${dmy(d)}</text></g>`).join('')}</g></g></svg>`;
  el.innerHTML = svg;
  const $ = s => [...el.querySelectorAll(s)], root = el.firstChild, panels = $('svg > g'), dyn = $('.dyn'), cards = $('.card'), built = $('.built'), dots = $('.run'), lines = $('.line'), band = el.querySelector('.band'), now = el.querySelector('.now');
  const land = el.querySelector('.isle'), pipe = el.querySelector('.tube'), tw = $('.tower'), dates = $('.date'), was = new Map();
  const set = (e, k, v) => { const key = e, m = was.get(key) || was.set(key, {}).get(key); if (m[k] !== v) { m[k] = v; e.setAttribute(k, v) } };
  let wide = true;
  const shape = () => { const { width: W, height: H } = el.getBoundingClientRect(); if (!W || !H) return; wide = W >= 760;   // the viewBox is the tile's shape, the panels centred in it
    const k = Math.min(W / (wide ? 960 : 320), H / 180), vw = W / k, vh = H / k; root.setAttribute('viewBox', `0 0 ${vw.toFixed(1)} ${vh.toFixed(1)}`);
    panels.forEach((p, i) => set(p, 'transform', `translate(${((wide ? (i + .5) * vw / 3 : vw / 2) - 160).toFixed(1)} ${((vh - 180) / 2).toFixed(1)})`)) };
  const draw = t => {
    const fade = String(1 - at(t, 14.4, .6)); dyn.forEach(g => set(g, 'opacity', fade));
    const out = at(t, 14.4, .6);   // narrow: one panel at a time, the last fading into the first as the loop goes round; wide: all three
    panels.forEach((p, i) => set(p, 'opacity', wide ? '1' : String(i === 0 ? Math.max(1 - at(t, 4.9, .4), out) : i === 1 ? at(t, 4.9, .4) * (1 - at(t, 9.1, .4)) : at(t, 9.1, .4) * (1 - out))));
    cards.forEach((c, i) => { const p = at(t, .6 + i * .55, .9); set(c, 'transform', `translate(${(120 + 96 * p).toFixed(1)} ${(28 + i * 21 + (20 - 3 * i) * p).toFixed(1)})`); set(c, 'opacity', String(Math.min(1, (t - .6 - i * .55) * 4) > 0 ? 1 : 0)) });
    const tau = A + (plan - A) * at(t, 9.2, 3.4), sweeping = t > 9.2 && t < 12.7;
    bars.forEach((b, i) => set(built[i], 'width', (Math.max(0, Math.min(tau, b.f) - b.s) / (B - A) * 244).toFixed(1)));
    set(now, 'x1', gx(tau)); set(now, 'x2', gx(tau)); set(now, 'opacity', sweeping ? '1' : '0');
    dots.forEach((d, i) => { const p = at(t, runs[i].at, .3); set(d, 'opacity', p > 0 ? '1' : '0'); set(d, 'transform', `translate(0 ${(-(1 - p) * 14).toFixed(1)})`) });
    const marks = String(at(t, 8.6, .5)); set(band, 'opacity', marks); lines.forEach(l => set(l, 'opacity', marks));
    const grown = b => ease((tau - b.s) / (b.f - b.s));
    set(land, 'opacity', String(Math.min(1 - at(t, 14.4, .6), grown(bars[0]))));
    const tg = grown(bars[1]); set(pipe, 'd', tg > 0 ? `M${P(tx, edge, 0)}L${P(tx, edge + (shore - edge) * tg, 0)}` : '');
    towers.forEach((b, i) => { const [x0, x1, y0, y1, zb, zt] = b.e.box, g = grown(b), z = zb + (zt - zb) * g, [side, front, top] = tw[i].children;
      set(tw[i], 'opacity', g > 0 ? '1' : '0'); tw[i].classList.toggle('rising', g > 0 && g < 1);
      set(side, 'points', [P(x1, y0, zb), P(x1, y1, zb), P(x1, y1, z), P(x1, y0, z)].join(' ')); set(front, 'points', rect(x0, x1, y0, y0, zb).split(' ').slice(0, 2).concat(P(x1, y0, z), P(x0, y0, z)).join(' ')); set(top, 'points', rect(x0, x1, y0, y1, z)) });
    dates.forEach((d, i) => set(d, 'opacity', String(at(t, 12.6 + i * .15, .4))));
  };
  el._shape = shape; el._draw = draw; shape();
  if (el._loop) return draw(el._loop.clock);   // drawn afresh: the loop going on where it was
  const loop = el._loop = { clock: END };
  new ResizeObserver(() => { el._shape(); el._draw(loop.clock) }).observe(el);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return draw(END);
  loop.clock = 0; draw(0);
  let last = 0, seen = false, frame = 0;
  const tick = now => { frame = 0; if (!seen || document.hidden) return; if (now - last >= 32) { loop.clock = (loop.clock + Math.min(now - last, 100) / 1000) % T; last = now; el._draw(loop.clock) } frame = requestAnimationFrame(tick) };
  const run = () => { if (seen && !document.hidden && !frame) { last = performance.now(); frame = requestAnimationFrame(tick) } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run() }).observe(el);
  document.addEventListener('visibilitychange', run);
}
