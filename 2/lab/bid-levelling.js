// Bid levelling, a first cut: three made-up bids for Harbour Island's gas main and energy centre (commitment-hi-04),
// levelled on the owner's quantities (a missing line plugged at the highest other bid for it), the working days each
// runs past the gas main's float priced at the project's own delay rate (the one place the schedule counts), and a
// scorecard whose weights were fixed when the tender went out, with how far they must move to change who is first.
// The package, its dates, budget, float and delay rate are the demonstration's records (4d-kept.js); the firms, bids,
// quantities and scores are made up here.
import kept from './4d-kept.js';
import { APPS } from '../demo/apps.js';

const R = kept.rows, AS_OF = '2027-05-25', OPENED = '2027-05-21', TRENCH = 2800;
const W = { price: 75, technical: 25 };   // fixed before the bids opened; lateness is in the price
const byId = (list, id) => (R[list] ?? []).find(r => r.id === id) ?? {};
const act = id => byId('activities', id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dmy = d => d ? d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4) : '';
const money = n => '$' + Math.round(n).toLocaleString('en-CA'), short = n => '$' + (n / 1e6).toFixed(1) + 'M';
const K = n => n.toLocaleString('en-CA');
// working days (Monday to Friday) from a to b: negative when b is before a
const weekdays = (a, b) => { const s = Math.sign(Date.parse(b) - Date.parse(a)); let n = 0;
  for (let t = Date.parse(a + 'T00:00Z'); t !== Date.parse(b + 'T00:00Z'); ) { t += s * 864e5; const d = new Date(t).getUTCDay(); if (d && d < 6) n += s } return n };
// a record's id as a chip that opens it in its app (an activity opens in Schedule)
const chip = (kind, id) => { const app = APPS.find(a => a.data === kind);
  return app ? `<a class="chip" href="../apps/${app.id}.html?show=${encodeURIComponent(id)}"><span>${esc(id)}</span></a>` : `<span class="chip"><span>${esc(id)}</span></span>` };

// the owner's quantities (made up); the lines the records name take the record's words, except the pipe: its activity
// still says the utility gallery, and the plan's trench is priced here (said under Assumed)
const LINES = [
  { key: 'mob', name: 'Mobilization, marine plant and bonds', qty: 1, unit: 'lot' },
  { key: 'trench', name: "Dredge and backfill the gas main's own trench beside the tube", qty: TRENCH, unit: 'm' },
  { key: 'pipe', name: 'Steel gas main, coated, welded and laid in the trench', qty: TRENCH, unit: 'm', id: 'activity-hi-gas-main' },
  { key: 'cp', name: 'Cathodic protection', qty: 1, unit: 'lot' },
  { key: 'test', name: 'Pressure test, purge and commission', qty: 1, unit: 'lot' },
  { key: 'station', id: 'activity-hi-gas-station', qty: 1, unit: 'lot' },
  { key: 'centre', id: 'activity-hi-energy-centre', qty: 1, unit: 'lot' },
  { key: 'loops', id: 'activity-hi-energy-loops', qty: 5, unit: 'towers' },
  { key: 'winter', name: 'Winter heat and hoarding', qty: 1, unit: 'lot' },
].map(l => ({ ...l, name: l.name ?? act(l.id).name ?? l.key }));
// three fictional firms: unit rates, what each left out and why, its gas main in service, the panel's technical score
// of its proposal, what it left to clarify, and its key roles against the required experience (yes or no; people are
// never scored)
const ROLES = ['Project manager: 15 years, a marine pipeline', 'Superintendent: 10 years, dredged trench work', 'Welding inspector: certified, 5 years on gas mains'];
const BIDS = [
  { key: 'A', name: 'Gullwing Pipe and Marine', short: 'Gullwing', service: '2028-03-17', technical: 84, roles: [true, true, true],
    rate: { mob: 7200000, trench: 5750, pipe: 9400, cp: 2380000, station: 9900000, centre: 82450000, loops: 3540000 },
    out: { test: 'not priced', winter: 'excluded' }, more: [] },
  { key: 'B', name: 'Lantern Bay Mechanical', short: 'Lantern Bay', service: '2027-12-10', technical: 78, roles: [true, true, true],
    rate: { mob: 6850000, trench: 6200, pipe: 9850, cp: 2140000, test: 1960000, station: 9400000, centre: 83600000, loops: 3520000, winter: 1910000 },
    out: {}, more: ['Permit fees: excluded; the owner pays them under the tender, so no plug'] },
  { key: 'C', name: 'Ninepin Energy Works', short: 'Ninepin', service: '2028-01-21', technical: 66, roles: [true, true, false],
    rate: { mob: 6400000, trench: 6050, pipe: 10100, test: 2240000, centre: 85900000, loops: 3400000, winter: 2140000 },
    out: { cp: 'excluded', station: 'by others' }, clarify: 'Contaminated sediment disposal', more: [] },
];

// the levelling: each line's amounts or plugs, each bid's totals, its days late and their cost, and its scores
export function level() {
  const need = byId('milestones', 'milestone-harbour-island-energy-2').date || act('activity-hi-gas-main').finish;
  const float = act('activity-hi-gas-main').float ?? 0, delay = R.projects[0].delay?.time ?? { likely: R.projects[0].indirect, basis: '' };
  const lines = LINES.map(l => { const v = BIDS.map(b => b.rate[l.key] == null ? null : l.qty * b.rate[l.key]);
    return { ...l, cells: v.map((x, i) => { if (x != null) return { v: x }; let j = -1; v.forEach((y, k) => { if (y != null && (j < 0 || y > v[j])) j = k });
      return { plug: v[j], from: j, why: BIDS[i].out[l.key] } }) } });
  const out = BIDS.map((b, i) => { const sub = lines.reduce((t, l) => t + (l.cells[i].v ?? 0), 0), plugs = lines.reduce((t, l) => t + (l.cells[i].plug ?? 0), 0);
    const late = weekdays(need, b.service), past = Math.max(0, late - float), cost = past * delay.likely;
    return { sub, plugs, levelled: sub + plugs, late, past, cost, evaluated: sub + plugs + cost } });
  const low = Math.min(...out.map(o => o.evaluated));
  out.forEach((o, i) => { o.s = { price: 100 * low / o.evaluated, technical: BIDS[i].technical };
    o.total = Object.keys(W).reduce((t, k) => t + W[k] * o.s[k] / 100, 0) });
  return { lines, out, need, float, delay };
}

// the technical weight (price taking the rest) at which another bid would be first: the crossing nearest today's weight
export function sensitivity(out) {
  const first = out.reduce((b, o, i) => o.total > out[b].total ? i : b, 0), f = out[first].s;
  let best = null;
  out.forEach((o, j) => { if (j === first) return; const dp = o.s.price - f.price, dt = o.s.technical - f.technical;
    if (dp === dt) return; const x = 100 * dp / (dp - dt);
    if (x >= 0 && x <= 100 && (!best || Math.abs(x - W.technical) < Math.abs(best.x - W.technical))) best = { x, j } });
  return { first, best };
}

const row = (head, cells, cls = '') => `<div role="row" class="${cls}"><div role="rowheader">${head}</div>${cells.map(c => `<div role="cell" class="c ${c.cls ?? ''}" ${c.title ? `title="${esc(c.title)}"` : ''}>${c.html}</div>`).join('')}</div>`;
const headRow = (first, sub = b => esc(b.short)) => `<div role="row" class="h"><div role="columnheader">${first}</div>${BIDS.map(b => `<div role="columnheader" class="c">${b.key}<small>${sub(b)}</small></div>`).join('')}</div>`;
const lowest = (vals, i) => vals[i] === Math.min(...vals) ? '<small>lowest</small>' : BIDS[i].clarify ? '<small>a floor</small>' : '';
const lateText = (o, float) => o.late <= 0 ? (o.late < 0 ? `${-o.late} early` : 'on the day') : o.past ? `${o.late}, ${o.past} past float` : `${o.late}, inside float`;

export function show() {
  const $ = s => document.querySelector(s);
  try {
    const L = level(), S = sensitivity(L.out), O = L.out, c = byId('commitments', 'commitment-hi-04'), pkg = byId('packages', 'design-package-hi-03');
    const award = c.expected || act('activity-hi-gas-tender').finish, fixed = act('activity-hi-gas-tender').start;
    const pick = f => { const v = O.map(f), i = v.indexOf(Math.min(...v)); return { i, v: v[i] } };
    const sub = pick(o => o.sub), lev = pick(o => o.levelled), ev = pick(o => o.evaluated);
    $('#sum').innerHTML = [`${chip('commitments', c.id)} ${esc(c.title)}`, `Budget <b>${short(c.budget)}</b>`, `Award <b>${dmy(award)}</b>`,
      `Gas main in service <b>${dmy(L.need)}</b> ${chip('activities', 'activity-hi-gas-main')}`, pkg.id ? `Tender drawings ${chip('packages', pkg.id)} rev ${esc(pkg.rev)}` : '', `As of <b>${dmy(AS_OF)}</b>`]
      .filter(Boolean).map(s => `<li>${s}</li>`).join('');
    $('#tiles').innerHTML = [['Lowest as submitted', sub], ['Lowest levelled', lev], ['Lowest, late days priced', ev]]
      .map(([t, p], n) => `<div class="tile${n === 2 ? ' last' : ''}">${t}<b>${short(p.v)}</b>${BIDS[p.i].key} ${esc(BIDS[p.i].short)}</div>`).join('');

    const draw = v => {
      const body = L.lines.map(l => row(`${esc(l.name)} <span class="q">${K(l.qty)} ${l.unit}</span> ${l.id ? chip('activities', l.id) : ''}`, l.cells.map(x =>
        x.v != null ? { html: money(x.v) } : v === 'sub' ? { html: esc(x.why), cls: 'gap' }
          : { html: `${money(x.plug)}<small>plug: ${BIDS[x.from].key}'s price</small>`, cls: 'plug', title: `${BIDS[x.from].short}'s price, the highest other bid for the line` })));
      const when = [row(`In service <span class="q">need ${dmy(L.need)}</span>`, BIDS.map((b, i) => ({ html: dmy(b.service), cls: O[i].late > 0 ? 'late' : '' }))),
        row('Working days late', O.map(o => ({ html: lateText(o, L.float), cls: o.late > 0 ? 'late' : '' })))];
      const foot = v === 'sub' ? [row('Total as submitted', O.map((o, i) => ({ html: money(o.sub) + lowest(O.map(p => p.sub), i) })), 'tot'), ...when]
        : [row('As submitted', O.map(o => ({ html: money(o.sub) }))), row('Plugs', O.map(o => ({ html: o.plugs ? '+' + money(o.plugs) : 'none' }))),
          row('Levelled', O.map((o, i) => ({ html: money(o.levelled) + lowest(O.map(p => p.levelled), i) })), 'tot'), ...when,
          row(`Late days past float <span class="q">at ${money(L.delay.likely)} a day</span>`, O.map(o => ({ html: o.cost ? '+' + money(o.cost) : 'none' }))),
          row('Evaluated total', O.map((o, i) => ({ html: money(o.evaluated) + lowest(O.map(p => p.evaluated), i) })), 'tot')];
      $('#bids').innerHTML = headRow("Line, owner's quantity") + body.join('') + foot.join('');
      for (const b of document.querySelectorAll('.k-seg button')) b.setAttribute('aria-pressed', String(b.dataset.v === v));
    };
    for (const b of document.querySelectorAll('.k-seg button')) b.addEventListener('click', () => draw(b.dataset.v));
    draw('lev');

    $('#ex').innerHTML = BIDS.map((b, i) => `<div><h3>${b.key} ${esc(b.name)} <span class="q">(fictional)</span></h3><ul>${[
      ...L.lines.filter(l => l.cells[i].plug != null).map(l => `${esc(l.name)}: ${esc(l.cells[i].why)}; plugged at ${BIDS[l.cells[i].from].key}'s price`), ...b.more.map(esc),
      ...(b.clarify ? [`${esc(b.clarify)}: excluded; no tender quantity to plug it, so it is clarified before award and ${b.key}'s levelled total is a floor`] : [])]
      .map(s => `<li>${s}</li>`).join('') || '<li>None</li>'}</ul></div>`).join('');

    const first = S.first, F = BIDS[first], name = { price: 'Price', technical: 'Technical' };
    const how = { price: 'lowest evaluated total ÷ this one, late days priced', technical: "the panel's score of the proposal" };
    $('#card-h').textContent = `Scorecard, weights fixed ${dmy(fixed)}`;
    $('#card').innerHTML = headRow('Criterion, weight', b => esc(b.short)) + Object.keys(W).map(k => row(`${name[k]} <b class="c">${W[k]}</b><small>${how[k]}</small>`, O.map(o => ({ html: Math.round(o.s[k]) })))).join('')
      + row('Out of 100', O.map((o, i) => ({ html: o.total.toFixed(1) + (i === first ? '<small>first</small>' : ''), cls: i === first ? 'first' : '' })), 'tot')
      + ROLES.map((r, n) => row(`Key role <small>${esc(r)}</small>`, BIDS.map(b => ({ html: b.roles[n] ? 'Yes' : 'No<small>to clarify</small>', cls: b.roles[n] ? '' : 'no' })))).join('');
    const m = S.best, up = m && m.x > W.technical, to = m && (up ? Math.ceil(m.x) : Math.floor(m.x));
    $('#sens').innerHTML = `Sensitivity: ${F.key} stays first ` + (m ? `unless technical ${up ? 'rises' : 'falls'} from <b>${W.technical}</b> to <b>${to}</b> and price ${up ? 'falls' : 'rises'} from <b>${W.price}</b> to <b>${100 - to}</b> (then ${BIDS[m.j].key}).` : 'at any split of the weights.');
    const under = c.budget - O[first].evaluated;
    $('#award').innerHTML = `${F.key} ${esc(F.name)} (fictional): first on the scorecard at <b>${O[first].total.toFixed(1)}</b>, evaluated <b>${short(O[first].evaluated)}</b>${first === ev.i ? ', the lowest' : ''}; in service ${dmy(F.service)}; ${short(Math.abs(under))} ${under >= 0 ? 'under' : 'over'} the ${short(c.budget)} budget. A person confirms it.`;
    $('#confirm').addEventListener('click', e => { const on = $('#confirmed').hidden; $('#confirmed').hidden = !on;
      e.target.textContent = on ? 'Undo' : 'Confirm the award'; e.target.classList.toggle('primary', !on);
      $('#confirmed').innerHTML = `Confirmed by you, here only: the lab writes no records. In TaskIAP the award is a change to ${chip('commitments', c.id)}, and the change log names who made it.` });

    $('#assumed').innerHTML = [`Set on ${dmy(AS_OF)}, three days before the award. Today in the demonstration is ${dmy(R.today)}: the firms, bids, quantities and scores are made up.`,
      `Quantities: the owner's, made up; the records give the scope, not quantities. The trench taken as ${K(TRENCH)} m, the island's distance off the shore.`,
      'A missing line is plugged at the highest other bid for it.',
      `Late days: Monday to Friday after ${dmy(L.need)}. Inside the gas main's ${L.float} days of float (its activity record) they cost nothing; past it each costs ${money(L.delay.likely)}, the project's own delay rate${L.delay.low ? ` (low ${money(L.delay.low)}, high ${money(L.delay.high)})` : ''}${L.delay.basis ? ': ' + esc(L.delay.basis[0].toLowerCase() + L.delay.basis.slice(1)) : ''}.`,
      `Tender terms: weights fixed ${dmy(fixed)} when the tender went out; bids opened ${dmy(OPENED)}; award on the scorecard. Lateness counts once, in the price: there is no separate schedule score. A risk-adjusted total does not count toward award.`,
      "Key roles: yes or no against the required experience, never scored; proposals are scored, never people. A No is clarified before award; still a No at award, the bid fails.",
      `The plan puts the gas main in its own trench beside the tube, never in the tunnel's gallery. Its activity and the tender drawings still say the utility gallery; this page prices the trench. ${chip('activities', 'activity-hi-gas-main')} ${pkg.id ? chip('packages', pkg.id) : ''}`].map(s => `<li>${s}</li>`).join('');
  } catch (e) { $('#sum').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
