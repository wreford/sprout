// Thirty years of weather: the forecast engine's thirty illustrative years of wind, rain and cold (engine/fmc.js makes
// them from a fixed seed), a ring a year with every day coloured, and outside the rings the span of each weather-tagged
// activity in view, so a visitor sees how many days of its weather each piece of work meets across the thirty years.
// Under it, a table: activity, what stops it, its span, and the days met (fewest, median, most over the years).
import { store, dmy } from './lab.js';
import { weatherYears, maskOf, YEARS } from '../../engine/fmc.js';
import { dayOf, weekday, MON } from '../../engine/time.js';

export const title = 'Thirty years of weather';
const FIRST = 'harbour-island';
// drawn in this order, so a day with more than one kind shows the last: cold over rain over wind
const KINDS = [['wind', 1, '--s1'], ['rain', 2, '--num'], ['cold', 4, '--s2']];
const MONTH_STARTS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];   // the day of the year each month begins (a leap day lands in March)
// the day of its year (0 to 365) of a day number, as the engine maps a working day to the weather
const doyOf = d => { const t = new Date(d * 864e5); return Math.round((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5) };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// the demonstration's projects and activities, read from the lab's copy of the store (never the visitor's own)
export async function read() {
  const { db } = await store();
  try {
    const rows = kind => db.selectObjects('select id, data from records where kind = ? order by pos', [kind]).map(x => ({ ...JSON.parse(x.data), id: x.id }));
    return { projects: rows('projects'), activities: rows('activities') };
  } finally { db.close() }
}

// the weather-tagged activities of one project: the working days of each one's span, and how many of them each of
// the thirty years' weather would stop (its days met), with the fewest, the median and the most
export function meets(activities, project, years = weatherYears()) {
  return activities.filter(a => a.project === project && maskOf(a.weather) && a.start && a.finish).map(a => {
    const mask = maskOf(a.weather), s = dayOf(a.start), f = dayOf(a.finish), days = [];
    for (let d = s; d <= f; d++) if (weekday(d) % 6) days.push(doyOf(d));
    const met = years.map(y => days.reduce((n, doy) => n + (y[doy] & mask ? 1 : 0), 0)), sorted = met.slice().sort((p, q) => p - q), h = sorted.length >> 1;
    const kind = KINDS.find(([k]) => String(a.weather).toLowerCase().includes(k))[0];   // the colour of its band: the first kind named
    return { ...a, mask, kind, working: days.length, calendar: f - s + 1, from: doyOf(s), to: doyOf(f), met, min: sorted[0], median: sorted.length % 2 ? sorted[h] : (sorted[h - 1] + sorted[h]) / 2, max: sorted[sorted.length - 1] };
  });
}

// how many days a year each kind of weather comes, on average over the thirty years
export const yearly = (years = weatherYears()) => KINDS.map(([k, bit]) => [k, years.reduce((n, y) => n + y.reduce((m, v) => m + (v & bit ? 1 : 0), 0), 0) / years.length]);

// the rings on the canvas: a year each, the first innermost, every day around it (01JAN at the top, clockwise) in
// the colour of its weather; month lines across them; outside them a band for each activity, numbered as the table
export function draw(canvas, acts, years = weatherYears()) {
  const size = Math.max(240, Math.min(canvas.parentElement.clientWidth - 16 || 640, 640)), dpr = devicePixelRatio || 1;
  canvas.width = Math.round(size * dpr); canvas.height = Math.round(size * dpr); canvas.style.width = canvas.style.height = size + 'px';
  const g = canvas.getContext('2d'); g.scale(dpr, dpr); g.translate(size / 2, size / 2);
  // Reserve a positive weather ring even when dozens of activities occupy a tiny viewport.
  const R = size / 2 - 2, gap = acts.length ? Math.min(size < 480 ? 8 : 11, Math.max(.6, (R - 18 - 40 - 6) / acts.length)) : 0, bw = Math.max(.35, gap * .72), outer = Math.max(24, R - 18 - acts.length * gap - (acts.length ? 6 : 0)), inner = outer * .28, ring = (outer - inner) / Math.max(1, years.length);
  const ang = doy => doy / 366 * 2 * Math.PI - Math.PI / 2, colour = Object.fromEntries(KINDS.map(([k, , v]) => [k, css(v)]));
  g.clearRect(-size / 2, -size / 2, size, size);
  g.lineWidth = ring * 0.8;
  years.forEach((y, i) => { const r = inner + (i + 0.5) * ring;
    g.strokeStyle = css('--mutbg'); g.beginPath(); g.arc(0, 0, r, 0, 2 * Math.PI); g.stroke();
    for (const [k, bit] of KINDS) { g.strokeStyle = colour[k];
      for (let d = 0; d < 366;) { if (!(y[d] & bit)) { d++; continue } let e = d; while (e < 366 && y[e] & bit) e++; g.beginPath(); g.arc(0, 0, r, ang(d), ang(e)); g.stroke(); d = e } } });
  // the months: a line across the rings where each begins, its name outside everything
  g.lineWidth = 1; g.strokeStyle = css('--bg'); g.fillStyle = css('--muted'); g.font = `${size < 480 ? 10 : 11}px ${css('--sans') || 'system-ui'}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  MONTH_STARTS.forEach((d, m) => { const a = ang(d); g.beginPath(); g.moveTo(inner * Math.cos(a), inner * Math.sin(a)); g.lineTo(outer * Math.cos(a), outer * Math.sin(a)); g.stroke();
    const t = ang(d + 15); g.fillText(MON[m], (R - 7) * Math.cos(t), (R - 7) * Math.sin(t)) });
  // the activities' spans: a band each, outside the rings, in the colour of what stops it, numbered at its start
  acts.forEach((a, i) => { const r = outer + 6 + i * gap + bw / 2, s = ang(a.from), e = a.calendar >= 366 ? s + 2 * Math.PI : ang(a.to + 1);
    g.lineWidth = bw; g.strokeStyle = colour[a.kind]; g.beginPath(); g.arc(0, 0, r, s, e); g.stroke();
    if (gap < 4 && i % Math.ceil(4 / gap) !== 0) return; const t = s - 9 / r; g.fillStyle = css('--fg'); g.font = `700 ${size < 480 ? 9 : 11}px ${css('--sans') || 'system-ui'}`; g.fillText(String(i + 1), r * Math.cos(t), r * Math.sin(t)) });
  g.setTransform(1, 0, 0, 1, 0, 0);
}

const dot = k => `<i style="background:var(${KINDS.find(x => x[0] === k)[2]})"></i>`;
export const legend = () => KINDS.map(([k]) => `<li>${dot(k)}${k}</li>`).join('') + `<li><i style="background:var(--mutbg)"></i>no weather that stops work</li>`;

// the table: a row an activity, numbered as its band
export function table(acts, project) {
  if (!acts.length) return `<p class="head">No activity of ${esc(project?.title || 'this project')} is tagged with the weather that stops it.</p>`;
  const row = (a, i) => `<tr><td class="act">${i + 1}. ${esc(a.name)}</td><td>${dot(a.kind)}${esc(a.weather)}</td><td class="wide">${dmy(a.start)} to ${dmy(a.finish)}</td><td class="n wide">${a.working}</td><td class="n">${a.min}</td><td class="n">${a.median}</td><td class="n">${a.max}</td></tr>`;
  return `<table class="met"><thead><tr><th>Activity</th><th>Stopped by</th><th class="wide">Span</th><th class="n wide">Working days</th><th class="n">Fewest met</th><th class="n">Median</th><th class="n">Most met</th></tr></thead><tbody>${acts.map(row).join('')}</tbody></table>`;
}

// the page: the project picked, the rings, the legend, the table; redrawn on a change of project, size or theme
export async function show() {
  const $ = s => document.querySelector(s);
  try {
    const { projects, activities } = await read(), years = weatherYears();
    const order = [...projects.filter(p => p.id === FIRST), ...projects.filter(p => p.id !== FIRST)], sel = $('#project');
    sel.innerHTML = order.map(p => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join('');
    $('#climate').textContent = 'On average over the thirty years: ' + yearly(years).map(([k, n]) => `${k} on ${Math.round(n)} days a year`).join(', ') + '.';
    $('#legend').innerHTML = legend();
    const redraw = () => { const acts = meets(activities, sel.value, years), project = order.find(p => p.id === sel.value);
      $('#head').innerHTML = acts.length ? `<b>${acts.length}</b> ${acts.length === 1 ? 'activity' : 'activities'} of ${esc(project.title)} stopped by weather; each is a band outside the rings, numbered as in the table.` : `${esc(project.title)} has no activity tagged with the weather that stops it; the rings alone.`;
      draw($('#rings'), acts, years); $('#table').innerHTML = table(acts, project) };
    sel.onchange = redraw; addEventListener('resize', redraw); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
    redraw();
  } catch (e) { $('#head').innerHTML = `<span class="fail">It stopped: ${esc(e.message)}</span>`; console.error(e) }
  finally { document.body.dataset.done = '1' }
}
