// Who's away, against the work marked critical: Harbour Island's key roles down, sixteen weeks across from today, the
// work each activity's record marks critical on top (PATH's whole-project plan floats it all until each area has its own
// handover date), and each cover gap as one line with a proposed dated delegation in the org chart
// (never a proposal to move anyone's time off). The records are the demonstration's own (demo.js's seed, never the
// visitor's), with the plan's float worked out ahead (4d-kept.js). No record holds away weeks, permit signers or crews'
// weekly headcounts yet: those below are the demonstration's, made up, and the page says so. Nothing is saved.
import kept from './4d-kept.js';
import { seedRows, PROJECT } from '../demo/demo.js';
import { APPS } from '../demo/apps.js';

const TODAY = kept.rows.today, WEEKS = 16, DAY = 864e5;
// the demonstration's away weeks, by the week's Monday: both tunnel confined-space signers away the week of the closure
// joint, Maya Chen away over the first ferry, and two that leave no gap
const AWAY = { 'Sam Okoro': { '2027-05-10': 'pencilled', '2027-06-14': 'firm' }, 'Jen Walsh': { '2027-06-14': 'pencilled' },
  'Stephen Osei': { '2027-06-28': 'firm' }, 'Maya Chen': { '2027-07-05': 'firm' } };
// who can sign which permit for which area's work: the permit, the area, its signers
const SIGNS = [['confined space', 'harbour-island-tunnel', 'Jen Walsh', 'Sam Okoro'], ['confined space', 'harbour-island-wastewater', 'Rohan Mehta'],
  ['lift', 'harbour-island-tunnel', 'Tomas Lindqvist', 'Sam Okoro'], ['lift', 'harbour-island-towers', 'Aisha Benali', 'Sam Okoro'],
  ['height', 'harbour-island-towers', 'Aisha Benali', 'Sam Okoro'], ['hot work', 'harbour-island-towers', 'Aisha Benali', 'Sam Okoro'],
  ['excavation', 'harbour-island-towers', 'Stephen Osei', 'Sam Okoro']];
// the crews their contractors have entered: the activity, the firm, the share of the crew there in a week (else all of it)
const CREWS = [['activity-hi-t2-structure', 'organization-23', { '2027-08-02': 0.7 }], ['activity-hi-tunnel-tube', 'organization-22', {}]];
// an immersed tube has a closure joint, not a breakthrough (the owner, 18DEC2026): the record's milestone as the page names it
const NAMES = { 'activity-hi-tunnel-breakthrough': 'Closure joint' };
const HOLIDAYS = { '2027-08-02': 'Civic Holiday' };   // the August long weekend's Monday, by its week

const day = d => Date.parse(d + 'T00:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10), plus = (d, n) => iso(day(d) + n * DAY);
const dmy = d => d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = s => s[0].toUpperCase() + s.slice(1), list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const workdays = (d, n) => { let t = day(d); while (n > 0) { t += DAY; if (new Date(t).getUTCDay() % 6) n-- } return iso(t) };   // n working days on, Monday to Friday
const nameOf = a => NAMES[a.id] ?? a.name;
const appOf = kind => kind === 'activities' ? 'path' : APPS.find(a => a.data === kind)?.id;   // PATH opens an activity, as the host's worker says
const chip = (kind, id) => `<a class="chip" href="../apps/${appOf(kind)}.html?show=${encodeURIComponent(id)}"><span>${esc(id)}</span></a>`;

// the records and what the page reads from them: the weeks, the areas with critical work (and their milestones), the key
// roles (each such area's manager and who reports to them, then the permit signers), the crews
export function model() {
  const R = {}; for (const [kind, , r] of seedRows(null)) if (r.project === PROJECT || r.id === PROJECT || /^(contacts|orgs|positions)$/.test(kind)) (R[kind] ??= []).push(r);
  const weeks = Array.from({ length: WEEKS }, (_, i) => plus(TODAY, 7 * i)), last = plus(weeks.at(-1), 6);
  const wbs = new Map(R.wbs.map(w => [w.id, w])), areaOf = id => { let w = wbs.get(id); while (w && w.parent !== PROJECT) w = wbs.get(w.parent); return w?.id };
  const runs = (a, w) => a.start <= plus(w, 6) && a.finish >= w, seen = a => a.start <= last && a.finish >= weeks[0];
  const critical = R.activities.filter(a => a.critical && +a.pct < 100 && seen(a)), milestones = R.activities.filter(a => a.start === a.finish && !a.crew && seen(a));
  const areas = R.wbs.filter(w => w.parent === PROJECT).map(w => ({ ...w, work: critical.filter(a => areaOf(a.wbs) === w.id), marks: milestones.filter(a => areaOf(a.wbs) === w.id) })).filter(w => w.work.length);
  const contact = n => R.contacts.find(c => c.name === n), name = id => R.contacts.find(c => c.id === id)?.name ?? '';
  const held = n => R.positions.filter(p => p['held-by'] === contact(n)?.id && p.project === PROJECT);
  const rows = [], add = (n, pos) => rows.some(r => r.name === n) || rows.push({ name: n, pos, signs: [...new Set(SIGNS.filter(s => s.slice(2).includes(n)).map(s => s[0]))] });
  for (const A of areas) { A.pos = held(A.owner).find(p => /^Area manager/.test(p.title)); add(A.owner, A.pos);
    for (const q of R.positions.filter(p => p['reports-to'] === A.pos.id && p['held-by'])) add(name(q['held-by']), q) }
  for (const [, , ...who] of SIGNS) for (const n of who) add(n, held(n)[0]);
  const crews = CREWS.map(([id, firm, share]) => ({ act: R.activities.find(a => a.id === id), firm: R.orgs.find(o => o.id === firm), share: { ...share } }));
  const float = new Map(kept.plan.rows.map(r => [r.id, r.float]));
  return { R, weeks, areas, rows, crews, float, runs, critical, milestones, name };
}

// the cover gaps: each week an area has critical work it needs its manager or a delegate, and someone to sign each permit
// its work needs. A role's delegate: who reports to it, else the role it reports to; a permit's: another of its signers.
// An accepted cover holds while its delegate is here that week. The same gap in weeks running on, with the same
// delegate, is one line. Who may accept: the delegate, or the role's holder or the area's manager.
export function gaps(M, away, accepted) {
  const out = [], off = (n, w) => away[n]?.[w], { R } = M, holder = id => M.name(R.positions.find(p => p.id === id)?.['held-by']);
  const granted = (from, w) => R.grants.some(g => g.from === from && g.starts <= plus(w, 6) && g.ends >= w);
  for (const w of M.weeks) for (const A of M.areas) {
    const work = A.work.filter(a => M.runs(a, w)); if (!work.length) continue;
    const at = { w, work, marks: A.marks.filter(a => M.runs(a, w)) };
    if (off(A.owner, w) && !granted(A.pos.id, w)) {
      const next = [...R.positions.filter(p => p['reports-to'] === A.pos.id && p['held-by']).map(p => M.name(p['held-by'])), holder(A.pos['reports-to'])];
      out.push({ ...at, key: A.pos.id, what: A.pos.title, gone: [A.owner], to: next.find(n => n && !off(n, w)), as: 'acts for ' + A.owner.split(' ')[0], boss: [A.owner, holder(A.pos['reports-to'])] });
    }
    for (const [permit, area, ...who] of SIGNS) if (area === A.id && who.every(n => off(n, w)))
      out.push({ ...at, key: permit + ' ' + area, what: `${cap(permit)}, ${A.name.toLowerCase()}`, gone: who, as: `signs ${permit} permits`,
        to: SIGNS.filter(s => s[0] === permit).flatMap(s => s.slice(2)).find(n => !who.includes(n) && !off(n, w)), boss: [A.owner] });
  }
  out.sort((a, b) => a.key.localeCompare(b.key) || a.w.localeCompare(b.w));
  const lines = [];
  for (const g of out) {
    const took = accepted[g.key + ' ' + g.w], cover = took && !off(took.to, g.w) ? took : undefined, prev = lines.at(-1);
    if (cover) g.to = cover.to;
    if (prev && prev.key === g.key && prev.to === g.to && plus(prev.until, 1) === g.w && prev.cover === cover) {
      prev.until = plus(g.w, 6); prev.weeks.push(g.w);
      for (const k of ['work', 'marks', 'gone']) prev[k] = [...new Set([...prev[k], ...g[k]])];
    } else lines.push({ ...g, until: plus(g.w, 6), weeks: [g.w], cover });
  }
  return lines.sort((a, b) => a.w.localeCompare(b.w) || a.what.localeCompare(b.what));
}

// a short crew's effect on its work: the worker-days short, and the working days its own finish moves unless made up
export function short(M, c) {
  const a = c.act, size = +a.size, weeks = M.weeks.filter(w => (c.share[w] ?? 1) < 1 && M.runs(a, w));
  const head = w => Math.round(size * c.share[w]), lost = weeks.reduce((t, w) => t + (1 - head(w) / size) * 5, 0), days = Math.ceil(lost - 1e-9);
  return { weeks, head, size, workerDays: weeks.reduce((t, w) => t + (size - head(w)) * 5, 0), days, finish: workdays(a.finish, days) };
}

export function show() {
  const $ = s => document.querySelector(s);
  try {
    const M = model(), away = structuredClone(AWAY), accepted = {};
    const firms = M.crews.map(c => c.firm.name);
    let you = '';
    $('#you').innerHTML = `<option value="">Pick who you are</option>` + M.rows.map(r => `<option>${esc(r.name)}</option>`).join('')
      + firms.map(f => `<option value="${esc(f)}">${esc(f)} (crew)</option>`).join('');
    const fl = M.critical.map(a => M.float.get(a.id)).filter(f => f != null), joint = M.R.activities.find(a => NAMES[a.id]), tube = M.R.activities.find(a => a.id === 'activity-hi-tunnel-tube');
    $('#assumed').innerHTML = [
      'Away weeks, who signs which permit and the crews’ weekly headcounts are the demonstration’s, made up here: no record holds them yet.',
      'A week counts whole: away any day of it is away that week. People give dates only, firm or pencilled, never a reason.',
      `Marked critical: as each activity’s record marks it. PATH’s plan gives the same work ${Math.min(...fl)} to ${Math.max(...fl).toLocaleString('en-CA')} days of float, because only T4’s finishing work drives the project’s finish until each area has its own handover date.`,
      'Each area with work marked critical in a week needs its manager or a delegate, and a signer for each permit its work needs.',
      'A delegate is proposed from the org chart: who reports to the role, else the role above it; for a permit, another person who signs it. Accepting: the delegate, the role’s own holder, or for a permit the area’s manager.',
      `The closure joint is the records’ tunnel milestone on ${dmy(joint.start)}, the portal cofferdam opened to the trench. Tube elements are placed until ${dmy(tube.finish)}, so that date is to be checked in the records.`,
      'A short crew loses its share of the week’s five working days, Monday to Friday, as the schedule counts them (it keeps no holidays yet).',
    ].map(t => `<li>${esc(t)}</li>`).join('');
    $('#work').innerHTML = [...M.critical, ...M.milestones.filter(a => !a.critical)].sort((a, b) => a.start.localeCompare(b.start)).map(a => {
      const ms = a.start === a.finish, when = ms ? dmy(a.start) : `${dmy(a.start)} to ${dmy(a.finish)}`;
      return `<li>${chip('activities', a.id)}${esc(nameOf(a))}, ${when}${a.critical ? '' : ' <span class="st">(a milestone, not marked critical)</span>'}</li>` }).join('');

    const toWeek = (w, behavior) => { const d = $('#grid .d[data-week="' + w + '"]');   // the week on the grid, just after the names
      if (d) $('.scroll').scrollTo({ left: d.offsetLeft - $('#grid .lab.d').offsetWidth - d.offsetWidth, behavior }) };
    const draw = focus => {
      const lines = gaps(M, away, accepted), open = lines.filter(g => !g.cover), gapAt = new Set(open.flatMap(g => g.gone.flatMap(n => g.weeks.map(w => n + ' ' + w))));
      const gapWeeks = new Set(open.flatMap(g => g.weeks)), cells = ['<div class="lab mon"></div>'];
      for (let i = 0; i < WEEKS;) { let n = 1; while (i + n < WEEKS && M.weeks[i + n].slice(0, 7) === M.weeks[i].slice(0, 7)) n++;
        const w = M.weeks[i], year = !i || w.slice(5, 7) === '01';   // the year on the first month and on a January only
        cells.push(`<div class="mon" style="grid-column: span ${n}"><span>${dmy(w).slice(2, year ? 9 : 5)}</span></div>`); i += n }
      cells.push('<div class="lab d">Week of</div>', ...M.weeks.map((w, i) => `<div class="d${i ? '' : ' now'}${gapWeeks.has(w) ? ' gap' : ''}" data-week="${w}" title="Week of ${dmy(w)}${gapWeeks.has(w) ? ': a cover gap' : ''}">${w.slice(8)}</div>`));
      cells.push('<div class="sec"><span>Work marked critical</span></div>');
      for (const A of M.areas) {
        cells.push(`<div class="lab band"><b>${esc(A.name)}</b></div>`);
        for (const w of M.weeks) { const run = A.work.filter(a => M.runs(a, w) && a.start !== a.finish), ms = A.marks.filter(a => M.runs(a, w));
          const tip = [...run.map(nameOf), ...ms.map(a => `${nameOf(a)} ${dmy(a.start)}`)].join('; ');
          cells.push(`<div class="c band${run.length ? ' run' : ''}"${tip ? ` title="${esc(tip)}"` : ''}>${ms.length ? '<i class="ms"></i>' : ''}${tip ? `<span class="k-sr">${esc(tip)}</span>` : ''}</div>`) }
      }
      cells.push('<div class="sec"><span>Key roles</span></div>');
      for (const r of M.rows) {
        const mine = r.name === you;
        cells.push(`<div class="lab${mine ? ' mine' : ''}"><b>${esc(r.name)}</b><span>${esc(r.pos?.title ?? '')}</span>${r.signs.length ? `<span>Signs ${esc(list(r.signs))}</span>` : ''}</div>`);
        for (const w of M.weeks) { const st = away[r.name]?.[w] ?? '', cls = `c ${st}${gapAt.has(r.name + ' ' + w) ? ' gap' : ''}`, said = st ? `away, ${st}` : 'here';
          cells.push(mine ? `<button class="${cls}" data-w="${w}" aria-label="Week of ${dmy(w)}: ${said}"></button>`
            : `<div class="${cls}"${st ? ` title="Week of ${dmy(w)}: ${said}"><span class="k-sr">Week of ${dmy(w)}: ${said}</span></div>` : '></div>'}`) }
      }
      cells.push('<div class="sec"><span>Crews, weekly headcount</span></div>');
      M.crews.forEach((c, i) => {
        const mine = c.firm.name === you, a = c.act, size = +a.size;
        cells.push(`<div class="lab${mine ? ' mine' : ''}"><b>${esc(cap(a.crew))}</b><span>${esc(a.name.split(':')[0])}</span><span>${esc(c.firm.name)}</span></div>`);
        for (const w of M.weeks) { if (!M.runs(a, w)) { cells.push('<div class="c"></div>'); continue }
          const h = Math.round(size * (c.share[w] ?? 1)), cls = `c${h < size ? ' short' : ''}`, said = `Week of ${dmy(w)}: ${h} of ${size}`;
          cells.push(mine ? `<button class="${cls}" data-crew="${i}" data-w="${w}" aria-label="${said}"><span class="n">${h}</span></button>` : `<div class="${cls}" title="${said}"><span class="n">${h}</span></div>`) }
      });
      $('#grid').innerHTML = cells.join('');

      $('#gaps').innerHTML = lines.map((g, i) => {
        const gone = list(g.gone.map(n => `${esc(n)} <span class="st">(${g.weeks.map(w => away[n]?.[w]).includes('firm') ? 'firm' : 'pencilled'})</span>`));
        const marks = g.marks.map(a => ` ${chip('activities', a.id)}${esc(nameOf(a))} ${dmy(a.start)}.`).join(''), on = g.work.filter(a => !g.marks.includes(a)).map(a => chip('activities', a.id)).join('');
        const what = g.as.startsWith('signs') ? `no one to sign. ${gone} away.` : `${gone} away, no delegate.`;
        const to = g.to ? `Proposed: <b>${esc(g.to)}</b> ${esc(g.as)}, ${dmy(g.w)} to ${dmy(g.until)}.` : 'No one free to propose.';
        const can = [...new Set([g.to, ...g.boss])].filter(n => M.rows.some(r => r.name === n)), may = can.includes(you);
        const end = g.cover ? `<span class="ok">Accepted by ${esc(g.cover.by)}, ${g.cover.at}</span>` : !g.to ? ''
          : `<span class="acc"><button class="k-btn" data-gap="${i}"${may ? '' : ' disabled'}>Accept</button>${may ? '' : `<span class="st">${esc(can.join(' or '))} can accept: pick who you are above.</span>`}</span>`;
        return `<li><button class="when" data-week="${g.w}" title="Show it on the grid">${dmy(g.w)} to ${dmy(g.until)}</button><span class="what"><b>${esc(g.what)}</b>: ${what}${marks} ${to}${on ? ` Marked critical then: ${on}` : ''}</span>${end}</li>` }).join('')
        || '<li class="none">No cover gaps: every area with work marked critical has its manager or a delegate, and a signer for each permit.</li>';

      $('#crews').innerHTML = M.crews.map(c => ({ c, s: short(M, c) })).filter(x => x.s.weeks.length).map(({ c, s }) => {
        const a = c.act, weeks = list(s.weeks.map(w => `the ${HOLIDAYS[w] ? HOLIDAYS[w] + ' week, ' : 'week of '}${dmy(w)} (${s.head(w)} of ${s.size})`)), fl = M.float.get(a.id);
        return `<li><span class="what">${chip('activities', a.id)}<b>${esc(a.name.split(':')[0])}</b>: ${esc(a.crew)} short ${weeks}, ${s.workerDays} worker-days.
          Its own finish moves ${s.days} working day${s.days === 1 ? '' : 's'}, ${dmy(a.finish)} to ${dmy(s.finish)}, unless made up.${fl != null ? ` That is not the <abbr title="four runs in five finish by then">P80</abbr>: PATH gives it ${fl} days of float, so the project’s finish does not move.` : ''}</span></li>` }).join('')
        || '<li class="none">No crew short in these weeks.</li>';

      $('#sum').innerHTML = `${dmy(M.weeks[0])} to ${dmy(plus(M.weeks.at(-1), 6))}: <b>${M.rows.length}</b> key roles, <b>${M.crews.length}</b> crews, <b>${open.length}</b> cover gap${open.length === 1 ? '' : 's'} open.`;
      $('#hint').textContent = !you ? 'Pick who you are to enter your own away weeks or accept a cover.' : firms.includes(you) ? 'Tap a week of your crew: each tap takes off a tenth, down to half, then back to full.'
        : 'Tap your own weeks: once away firm, twice pencilled, a third time here.';
      if (focus) $(focus)?.focus();
    };

    $('#you').addEventListener('change', e => { you = e.target.value; draw() });
    $('#grid').addEventListener('click', e => {
      const b = e.target.closest('button[data-w]'); if (!b) return;
      const w = b.dataset.w;
      if (b.dataset.crew) { const c = M.crews[+b.dataset.crew], f = c.share[w] ?? 1; c.share[w] = f <= 0.55 ? 1 : Math.round((f - 0.1) * 10) / 10; if (c.share[w] === 1) delete c.share[w];
        return draw(`button[data-crew="${b.dataset.crew}"][data-w="${w}"]`) }
      const mine = (away[you] ??= {}), next = { '': 'firm', firm: 'pencilled', pencilled: '' }[mine[w] ?? ''];
      if (next) mine[w] = next; else delete mine[w];
      draw(`button[data-w="${w}"]:not([data-crew])`);
    });
    $('#gaps').addEventListener('click', e => {
      const when = e.target.closest('button[data-week]');
      if (when) { toWeek(when.dataset.week, 'smooth'); $('.scroll').scrollIntoView({ behavior: 'smooth', block: 'start' }); return }
      const b = e.target.closest('button[data-gap]'); if (!b || b.disabled || !you) return;
      const g = gaps(M, away, accepted)[+b.dataset.gap], cover = { to: g.to, by: you, at: `${dmy(TODAY)} ${new Date().toTimeString().slice(0, 5)}` };
      for (const w of g.weeks) accepted[g.key + ' ' + w] = cover;
      draw();
    });
    draw();
    const first = gaps(M, away, accepted)[0]; if (first) toWeek(first.w, 'instant');   // a phone opens on the first gap
  } catch (e) { $('#sum').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
