// Who's away, against each area's least-float work: Harbour Island's key roles down, sixteen weeks across from today,
// each area's work with the least float in PATH's plan on top (PATH's critical path, T4's finishing work, comes after
// these weeks), and each cover gap as one line with a proposed dated delegation in the org chart
// (never a proposal to move anyone's time off). The records are the demonstration's own (demo.js's seed, never the
// visitor's), with the plan's float worked out ahead (4d-kept.js). No record holds away weeks, permit signers or crews'
// weekly headcounts yet: those below are the demonstration's, made up, and the page says so. Nothing is saved.
import kept from './4d-kept.js';
import { seedRows, PROJECT } from '../demo/demo.js';
import { APPS } from '../demo/apps.js';

const TODAY = kept.rows.today, WEEKS = 16, DAY = 864e5, NEAR = 5;   // an area's least-float work: within a working week of its least float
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
// (its chip is left off until the record itself is renamed)
const NAMES = { 'activity-hi-tunnel-breakthrough': 'Closure joint' };
const HOLIDAYS = { '2027-08-02': 'Civic Holiday' };   // the August long weekend's Monday, by its week

const day = d => Date.parse(d + 'T00:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10), plus = (d, n) => iso(day(d) + n * DAY);
const dmy = d => d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = s => s[0].toUpperCase() + s.slice(1), list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const workdays = (d, n) => { let t = day(d); while (n > 0) { t += DAY; if (new Date(t).getUTCDay() % 6) n-- } return iso(t) };   // n working days on, Monday to Friday
const nameOf = a => NAMES[a.id] ?? a.name;
const appOf = kind => kind === 'activities' ? 'path' : APPS.find(a => a.data === kind)?.id;   // PATH opens an activity, as the host's worker says
const chip = (kind, id) => NAMES[id] ? '' : `<a class="chip" href="../apps/${appOf(kind)}.html?show=${encodeURIComponent(id)}"><span>${esc(id)}</span></a>`;

// the records and what the page reads from them: the weeks, each area with work in them, its least float in PATH's plan,
// the work within a week of it and the area's milestones; PATH's critical path; the key roles (each such area's manager,
// then the permit signers) and the people who may pick themselves (they and their managers); the crews
export function model() {
  const R = {}; for (const [kind, , r] of seedRows(null)) if (r.project === PROJECT || r.id === PROJECT || /^(contacts|orgs|positions)$/.test(kind)) (R[kind] ??= []).push(r);
  const weeks = Array.from({ length: WEEKS }, (_, i) => plus(TODAY, 7 * i)), last = plus(weeks.at(-1), 6);
  const wbs = new Map(R.wbs.map(w => [w.id, w])), areaOf = id => { let w = wbs.get(id); while (w && w.parent !== PROJECT) w = wbs.get(w.parent); return w?.id };
  const runs = (a, w) => a.start <= plus(w, 6) && a.finish >= w, seen = a => a.start <= last && a.finish >= weeks[0];
  const float = new Map(kept.plan.rows.map(r => [r.id, r.float])), path = R.activities.filter(a => kept.plan.rows.some(r => r.id === a.id && r.critical) && +a.pct < 100).sort((a, b) => a.start.localeCompare(b.start));
  const open = R.activities.filter(a => +a.pct < 100 && seen(a) && float.has(a.id)), milestones = open.filter(a => a.start === a.finish && !a.crew);
  const areas = R.wbs.filter(w => w.parent === PROJECT).map(w => { const mine = open.filter(a => areaOf(a.wbs) === w.id), least = Math.min(...mine.map(a => float.get(a.id)));
    return { ...w, least, work: mine.filter(a => float.get(a.id) <= least + NEAR), marks: milestones.filter(a => areaOf(a.wbs) === w.id) } }).filter(w => w.work.length);
  const contact = n => R.contacts.find(c => c.name === n), name = id => R.contacts.find(c => c.id === id)?.name ?? '', holder = id => name(R.positions.find(p => p.id === id)?.['held-by']);
  const held = n => R.positions.filter(p => p['held-by'] === contact(n)?.id && p.project === PROJECT);
  const rows = [], add = (n, pos) => rows.some(r => r.name === n) || rows.push({ name: n, pos, signs: [...new Set(SIGNS.filter(s => s.slice(2).includes(n)).map(s => s[0]))] });
  for (const A of areas) { A.pos = held(A.owner).find(p => /^Area manager/.test(p.title)); add(A.owner, A.pos) }
  for (const [, , ...who] of SIGNS) for (const n of who) add(n, held(n)[0]);
  const people = [...new Set([...rows.map(r => r.name), ...rows.map(r => holder(r.pos?.['reports-to']))])].filter(n => n);
  const crews = CREWS.map(([id, firm, share]) => ({ act: R.activities.find(a => a.id === id), firm: R.orgs.find(o => o.id === firm), share: { ...share } }));
  return { R, weeks, areas, rows, people, crews, float, path, runs, name, holder };
}

// the cover gaps: each week an area's least-float work runs it needs its manager or a delegate, and someone to sign each
// permit its work needs. A role's delegate: who reports to it, else the role it reports to; a permit's: another of its
// signers, the same area's first. An accepted cover holds while its delegate is here that week. The same gap in weeks
// running on, with the same delegate, is one line. Who may grant it (decision 59: the holder grants): the role's holder
// or their manager; for a permit, its signers or the area's manager; never the delegate.
export function gaps(M, away, accepted) {
  const out = [], off = (n, w) => away[n]?.[w], { R, holder } = M;
  const granted = (from, w) => R.grants.some(g => g.from === from && g.starts <= plus(w, 6) && g.ends >= w);
  for (const w of M.weeks) for (const A of M.areas) {
    const work = A.work.filter(a => M.runs(a, w)); if (!work.length) continue;
    const at = { w, work, marks: A.marks.filter(a => M.runs(a, w)) };
    if (off(A.owner, w) && !granted(A.pos.id, w)) {
      const next = [...R.positions.filter(p => p['reports-to'] === A.pos.id && p['held-by']).map(p => M.name(p['held-by'])), holder(A.pos['reports-to'])];
      out.push({ ...at, key: A.pos.id, what: A.pos.title, gone: [A.owner], to: next.find(n => n && !off(n, w)), as: 'acts for ' + A.owner.split(' ')[0], grant: [A.owner, holder(A.pos['reports-to'])] });
    }
    for (const [permit, area, ...who] of SIGNS) if (area === A.id && who.every(n => off(n, w)))
      out.push({ ...at, key: permit + ' ' + area, what: `${cap(permit)}, ${A.name.toLowerCase()}`, gone: who, as: `signs ${permit} permits`,
        to: SIGNS.filter(s => s[0] === permit).sort((s, t) => (t[1] === area) - (s[1] === area)).flatMap(s => s.slice(2)).find(n => !who.includes(n) && !off(n, w)), grant: [...who, A.owner] });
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

// a short crew's effect on its work: the worker-days short (a holiday's week has four working days), and the working days
// its own finish moves unless made up
export function short(M, c) {
  const a = c.act, size = +a.size, weeks = M.weeks.filter(w => (c.share[w] ?? 1) < 1 && M.runs(a, w)), days = w => HOLIDAYS[w] ? 4 : 5;
  const head = w => Math.round(size * c.share[w]), lost = weeks.reduce((t, w) => t + (1 - head(w) / size) * days(w), 0), moved = Math.ceil(lost - 1e-9);
  return { weeks, head, size, days, workerDays: weeks.reduce((t, w) => t + (size - head(w)) * days(w), 0), moved, finish: workdays(a.finish, moved) };
}

export function show() {
  const $ = s => document.querySelector(s);
  try {
    const M = model(), away = structuredClone(AWAY), accepted = {};
    const firms = M.crews.map(c => c.firm.name);
    let you = '';
    $('#you').innerHTML = `<option value="">Pick who you are</option>` + M.people.map(n => `<option>${esc(n)}</option>`).join('')
      + firms.map(f => `<option value="${esc(f)}">${esc(f)} (crew)</option>`).join('');
    const days = n => `${n.toLocaleString('en-CA')} day${n === 1 ? '' : 's'}`, joint = M.R.activities.find(a => NAMES[a.id]), first = M.path[0];
    $('#path').innerHTML = first ? `<b>PATH’s critical path</b>: ${M.path.map(a => chip('activities', a.id)).join('')}${dmy(first.start)} to ${dmy(M.path.at(-1).finish)}${first.start > plus(M.weeks.at(-1), 6) ? ', after these weeks' : ''}.` : '';
    $('#assumed').innerHTML = [
      'Away weeks, permit signers and crew headcounts are made up: no record holds them yet.',
      'A week counts whole. Dates only, firm or pencilled, never a reason.',
      'An area’s least-float work: its work within a week of its least float in PATH’s plan.',
      'While that work runs, the area needs its manager or a delegate, and a signer for each permit.',
      'A delegate: who reports to the role, else the role above. For a permit: another signer, the same area’s first.',
      'Who accepts: the role’s holder or their manager. For a permit: a signer or the area’s manager.',
      `Closure joint: the records’ tunnel milestone, ${dmy(joint.start)}.`,
      'A short crew loses its share of each working day, Monday to Friday, less the Civic Holiday.',
    ].map(t => `<li>${esc(t)}</li>`).join('');
    $('#work').innerHTML = M.areas.flatMap(A => [...new Set([...A.work, ...A.marks])]).sort((a, b) => a.start.localeCompare(b.start)).map(a => {
      const when = a.start === a.finish ? dmy(a.start) : `${dmy(a.start)} to ${dmy(a.finish)}`;
      return `<li>${chip('activities', a.id)}${esc(nameOf(a))}, ${when} <span class="st">(float ${days(M.float.get(a.id))})</span></li>` }).join('');

    const toWeek = (w, behavior) => { const d = $('#grid .d[data-week="' + w + '"]');   // the week on the grid, just after the names
      if (d) $('.scroll').scrollTo({ left: d.offsetLeft - $('#grid .lab.d').offsetWidth - d.offsetWidth, behavior }) };
    const draw = focus => {
      const lines = gaps(M, away, accepted), open = lines.filter(g => !g.cover), gapAt = new Set(open.flatMap(g => g.gone.flatMap(n => g.weeks.map(w => n + ' ' + w))));
      const gapWeeks = new Set(open.flatMap(g => g.weeks)), cells = ['<div class="lab mon"></div>'];
      for (let i = 0; i < WEEKS;) { let n = 1; while (i + n < WEEKS && M.weeks[i + n].slice(0, 7) === M.weeks[i].slice(0, 7)) n++;
        const w = M.weeks[i], year = !i || w.slice(5, 7) === '01';   // the year on the first month and on a January only
        cells.push(`<div class="mon" style="grid-column: span ${n}"><span>${dmy(w).slice(2, year ? 9 : 5)}</span></div>`); i += n }
      cells.push('<div class="lab d">Week of</div>', ...M.weeks.map((w, i) => `<div class="d${i ? '' : ' now'}${gapWeeks.has(w) ? ' gap' : ''}" data-week="${w}" title="Week of ${dmy(w)}${gapWeeks.has(w) ? ': a cover gap' : ''}">${w.slice(8)}</div>`));
      cells.push('<div class="sec"><span>Least-float work, by area</span></div>');
      for (const A of M.areas) {
        cells.push(`<div class="lab band"><b>${esc(A.name)}</b><span>Float ${days(A.least)}</span></div>`);
        for (const w of M.weeks) { const run = A.work.filter(a => M.runs(a, w) && a.start !== a.finish), ms = A.marks.filter(a => M.runs(a, w));
          const tip = [...run.map(nameOf), ...ms.map(a => `${nameOf(a)} ${dmy(a.start)}`)].join('; ');
          cells.push(`<div class="c band${run.length ? ' run' : ''}${run.length && !A.least ? ' crit' : ''}"${tip ? ` title="${esc(tip)}"` : ''}>${ms.length ? '<i class="ms"></i>' : ''}${tip ? `<span class="k-sr">${esc(tip)}</span>` : ''}</div>`) }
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
        const what = g.cover ? `${gone} away.` : g.as.startsWith('signs') ? `no one to sign. ${gone} away.` : `${gone} away, no delegate.`;
        const to = !g.to ? 'No one free to propose.' : `${g.cover ? 'Covered' : 'Proposed'}: <b>${esc(g.to)}</b> ${esc(g.as)}, ${dmy(g.w)} to ${dmy(g.until)}.`;
        const can = [...new Set(g.grant)].filter(n => n && n !== g.to && M.people.includes(n)), may = can.includes(you);
        const end = g.cover ? `<span class="ok">Accepted by ${esc(g.cover.by)}, ${g.cover.at}</span>` : !g.to ? ''
          : `<span class="acc"><button class="k-btn" data-gap="${i}"${may ? '' : ' disabled'}>Accept</button>${may ? '' : `<span class="st">${esc(list(can).replace(/ and /, ' or '))} can accept: pick who you are above.</span>`}</span>`;
        return `<li data-key="${esc(g.key + ' ' + g.w)}"><button class="when" data-week="${g.w}" title="Show it on the grid">${dmy(g.w)} to ${dmy(g.until)}</button><span class="what"><b>${esc(g.what)}</b>: ${what}${marks} ${to}${on ? ` Work then: ${on}` : ''}</span>${end}</li>` }).join('')
        || '<li class="none">No cover gaps: every area’s least-float work has its manager or a delegate, and a signer for each permit.</li>';

      $('#crews').innerHTML = M.crews.map(c => ({ c, s: short(M, c) })).filter(x => x.s.weeks.length).map(({ c, s }) => {
        const a = c.act, weeks = list(s.weeks.map(w => `the ${HOLIDAYS[w] ? HOLIDAYS[w] + ' week, ' : 'week of '}${dmy(w)} (${s.head(w)} of ${s.size}${s.days(w) < 5 ? `, ${s.days(w)} working days` : ''})`)), fl = M.float.get(a.id);
        return `<li><span class="what">${chip('activities', a.id)}<b>${esc(a.name.split(':')[0])}</b>: ${esc(a.crew)} short ${weeks}, ${s.workerDays.toLocaleString('en-CA')} worker-days.
          Its own finish moves ${s.moved} working day${s.moved === 1 ? '' : 's'}, ${dmy(a.finish)} to ${dmy(s.finish)}, unless made up.${fl == null ? '' : fl > s.moved ? ` PATH’s plan gives it ${days(fl)} of float, so the project’s finish holds.` : ` PATH’s plan gives it ${days(fl)} of float, so the project’s finish moves too.`}</span></li>` }).join('')
        || '<li class="none">No crew short in these weeks.</li>';

      $('#sum').innerHTML = `${dmy(M.weeks[0])} to ${dmy(plus(M.weeks.at(-1), 6))}: <b>${M.rows.length}</b> key roles, <b>${M.crews.length}</b> crews, <b>${open.length}</b> cover gap${open.length === 1 ? '' : 's'} open.`;
      $('#hint').textContent = !you ? 'Pick who you are to enter your own away weeks or accept a cover.' : firms.includes(you) ? 'Tap a week of your crew: each tap takes off a tenth, down to half, then back to full.'
        : M.rows.some(r => r.name === you) ? 'Tap your own weeks: once away firm, twice pencilled, a third time here.' : 'Accept a cover below for a role that reports to you.';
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
      draw(`#gaps li[data-key="${CSS.escape(g.key + ' ' + g.w)}"] .when`);   // focus stays on the same line
    });
    draw();
    const gap = gaps(M, away, accepted)[0]; if (gap) toWeek(gap.w, 'instant');   // a phone opens on the first gap
  } catch (e) { $('#sum').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
