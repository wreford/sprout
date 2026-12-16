// Experiment 5 (idea 1), second round: uncertain numbers, now Sprout's library (decision 107), proved on a real
// schedule. Riverside Tower site offices' activities, read from the store as PATH reads them; each one's working days
// written as an uncertain number (5-uncertain.sp); the critical path summed, then every path merged; beside PATH's own
// P50 and P80 for the same project. The page runs it when it opens and draws three dates and where the finish lands.
import { store, sprout, reader, text, K, dmy, TODAY, cli } from './lab.js';
import { colourCode } from '../host/colour.js';

export const title = 'Uncertain numbers';
const PROJECT = 'riverside-tower-site-offices', RUNS = 500, SEED = 2026, HOLDING = ['rfis', 'submittals', 'permits', 'inventory', 'packages', 'requirements', 'issues', 'commitments', 'wbs'];

// the three finishes (P50 and P80, as working days and dates), the merged finish's samples, and the Sprout shown
export async function forecast() {
  const { db } = await store(), { C, up } = await sprout(), { fromRecord, FIELDS } = await reader();
  const was = { ...C.use };
  try { await import('../sprout/wasm.js'); C.choose({ numbers: 'wasm' }) } catch { }   // as 2.0's worker runs Sprout, where it can
  try {
    // PATH's page, read as it is, over the host's views; its effects answered by doing nothing, as no loop is here
    const view = C.scope(C.exec(C.load(await text('2/host/view.sp'), 'view'), up).cell, up);
    const quiet = C.scope(C.exec(C.load('literal-cell : literal-cell .. [later : cell, save : cell]\nliteral-text : literal-text .. [save : [r | r]]'), view).cell, view);
    const path = C.exec(C.load(await text('2/apps/path.sp'), 'path.sp'), quiet).cell;
    const source = await text('2/lab/5-uncertain.sp'), page = C.exec(C.load(source, '5-uncertain.sp'), up).cell;
    // PATH's network with its risks and open items, its critical path and runs; the same network without the risks
    // (the open items still holding their activities), which the uncertain numbers are written from
    const asked = C.exec(C.load(`asked : [s kinds |
  h : hedged [s .. [open := open-items [kinds, s acts]], []], sc : schedule (h net), fc : forecast [h net, ${RUNS}, draws 7]
  [net : network-of [h acts, s today, h items], sch : sc, p50 : fc p50, p80 : fc p80, p50-day : (fc finishes percentile 0.5), p80-day : (fc finishes percentile 0.8)]
]`), C.scope(path, quiet)).cell;
    const records = kind => C.list(db.selectObjects('select id, data from records where kind = ? order by pos', [kind]).map(x => fromRecord(x.data, FIELDS[kind])));
    const a = C.call(C.get(asked, 'asked', up), C.list([C.fields({ today: TODAY, view: C.fields({ project: PROJECT, projects: records('projects'), portfolios: records('portfolios') }),
      acts: records('activities'), risks: records('risks'), open: C.list([]), projects: records('projects') }), C.fields(Object.fromEntries(HOLDING.map(k => [k, records(k)])))]), up);
    const net = C.get(a, 'net', up), u = C.toJS(C.call(C.get(page, 'proof', up), C.list([net, C.get(a, 'sch', up), SEED]), up));
    const P = { p50: C.toJS(C.get(a, 'p50-day', up)), p80: C.toJS(C.get(a, 'p80-day', up)), 'p50-date': C.toJS(C.get(a, 'p50', up)), 'p80-date': C.toJS(C.get(a, 'p80', up)) };
    const date = n => C.toJS(C.call(C.get(page, 'date-of', up), C.list([net, n]), up));
    const ends = [Math.min(...u.samples, u.sum.p50, P.p50), Math.max(...u.samples, u.sum.p80, P.p80)];
    return { alone: u.sum, merged: u.all, path: P, samples: u.samples, ends, endDates: ends.map(date), code: source.match(/^merged :[^]*?\n\]/m)[0] };
  } finally { C.choose(was); db.close() }
}

const LABELS = { alone: 'The critical path alone', merged: 'Every path merged', path: 'PATH, with its risks' };
const MARKS = { alone: 'Critical path P50', merged: 'Merged P50', path: 'PATH P50' };
const range = x => `${dmy(x['p50-date'])} to ${dmy(x['p80-date'])}`;

// where the merged finish lands, as 24 bars from the first day to the last (the bars from its P50 to its P80 lit, as
// the home page's finish), a thin mark at each of the three P50s, and under them each P50 to P80 as a band
function chart(f) {
  const [lo, hi] = f.ends, w = (hi - lo + 1) / 24, at = n => ((n - lo) / (hi - lo + 1) * 100).toFixed(2) + '%';
  const counts = Array.from({ length: 24 }, (_, k) => f.samples.filter(s => Math.min(23, Math.floor((s - lo) / w)) === k).length), top = Math.max(...counts);
  const bars = counts.map((c, k) => { const mid = lo + (k + 0.5) * w, part = mid < f.merged.p50 ? 'early' : mid <= f.merged.p80 + 1 ? 'likely' : 'late';
    return `<span class="b h${Math.round(c * 7 / top) + 1} ${part}"></span>` }).join('');
  const bands = Object.keys(LABELS).map(k => `<div class="band"><span class="name">${LABELS[k]}</span><span class="track"><span style="left:${at(f[k].p50)};width:calc(${at(f[k].p80 + 1)} - ${at(f[k].p50)})"></span></span></div>`).join('');
  // the critical path's and the merged P50 as one mark when they fall within a bar of each other, so their labels don't stack
  const one = Math.abs(f.alone.p50 - f.merged.p50) < w, shown = one ? [['merged', 'Critical path and merged P50'], ['path', MARKS.path]] : Object.entries(MARKS);
  const marks = shown.map(([k, label], row) => `<span class="mark${(f[k].p50 - lo) / (hi - lo + 1) > 0.6 ? ' flip' : ''}" style="left:${at(f[k].p50)};top:${row * 16}px"><span>${label}</span></span>`).join('');
  return `<div class="plot" style="padding-top:${shown.length * 16}px">${marks}<div class="spark" role="img" aria-label="Where the merged finish lands in ${K(f.samples.length)} ways, from ${dmy(f.endDates[0])} to ${dmy(f.endDates[1])}">${bars}</div></div>
<div class="ends"><span>${dmy(f.endDates[0])}</span><span>${dmy(f.endDates[1])}</span></div>${bands}`;
}

// the page: three dates, the chart, the Sprout; it runs when the page opens
export async function show() {
  const $ = s => document.querySelector(s);
  try {
    const f = await forecast();
    for (const k of Object.keys(LABELS)) $(`#${k} b`).textContent = range(f[k]);
    $('#chart').innerHTML = chart(f); $('#code').textContent = f.code; colourCode();   // Sprout in colour, as the editor colours it
  } catch (e) { $('#chart').textContent = 'It stopped: ' + e.message; console.error(e) }
}

// from Node: node 2/lab/5-uncertain.js
export async function run(say) { const f = await forecast(); for (const k of Object.keys(LABELS)) say(LABELS[k], range(f[k]) + ' (P50 to P80)') }
await cli(import.meta.url, { title, run });
