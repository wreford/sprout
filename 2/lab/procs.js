// PROCS: a procedure as the controlled document a site works from (number, revision, owner and status on top; then
// purpose, scope, references, roles, prerequisites, steps with hold and witness points, records, revisions and a
// sign-off), run against Harbour Island's records. Two runs: the next pour on T2's structure under procedure-08 and
// rfi-hi-02 under procedure-01. The text is the procedure's own (its record in 2/demo/data.js, its words in
// 2/demo/sop-docs.js); each prerequisite and step carries the rule that checks it against the demonstration's records
// and the open items that hold work today, as the 4D page works them out ahead (4d-kept.js). A run lives in the page,
// with its own clock: nothing is written anywhere.
import kept from './4d-kept.js';
import * as D from '../demo/data.js';
import { SOP_DOCS } from '../demo/sop-docs.js';
import { APPS } from '../demo/apps.js';
import { GLOSSARY } from '../host/glossary.js';
import { weatherYears, maskOf } from '../../engine/fmc.js';
import { dayOf, wdOf } from '../../engine/time.js';

const TODAY = D.TODAY, POUR = 'activity-hi-t2-structure', RFI = 'rfi-hi-02', HOUR = 36e5;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dmy = d => d ? d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4) : '';
const cap = s => s.replace(/^./, c => c.toUpperCase());
const KINDS = ['activities', 'rfis', 'safety', 'submittals', 'actions', 'changes', 'sops', 'permits', 'commitments', 'packages', 'wbs'];
const kindOf = id => KINDS.find(k => D[k]?.some(r => r.id === id));
const find = id => D[kindOf(id)]?.find(r => r.id === id);
const links = r => String(r?.links ?? '').split(',').map(s => s.trim()).filter(Boolean);
const open = r => r && !['Closed', 'Done', 'Approved', 'Approved as noted', 'Issued'].includes(r.status);
// a record's id as a chip that opens it in its app (an activity in PATH; Procedures reads its record from the hash)
const chip = id => { const k = kindOf(id), app = k === 'activities' ? 'path' : APPS.find(a => a.data === k)?.id, r = find(id);
  const href = app === 'sops' ? `sops.html#${encodeURIComponent(id)}` : `${app}.html?show=${encodeURIComponent(id)}`;
  return app ? `<a class="id" href="../apps/${href}" title="${esc(r?.title ?? r?.name ?? id)}"><span>${esc(id)}</span></a>` : esc(id) };
// plain text as the page shows it: acronyms bare with the full term on hover, record ids as chips
const TERMS = { ...GLOSSARY, ITP: 'inspection and test plan', NCR: 'nonconformance report' };
const words = s => esc(s).replace(/\b([A-Z]{2,5})(s?)\b/g, (m, t, p) => TERMS[t] ? `<abbr title="${TERMS[t]}${p}">${t}${p}</abbr>` : m)
  .replace(/\b(?:procedure|rfi|submittal|safety|activity|action|change)-[a-z0-9-]*\d\b/g, id => kindOf(id) ? chip(id) : id);
// who holds a position on the project, from the org chart
const holder = pos => { const p = D.positions.find(x => x.id === pos), c = D.contacts.find(x => x.id === p?.['held-by']); return { name: c?.name ?? '', role: p?.title ?? pos } };
const who = p => p.name ? `${esc(p.name)}${p.role ? `, ${esc(p.role)}` : ''}` : `No one holds ${esc(p.role)}`;
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const workdays = (a, b) => wdOf(dayOf(b)) - wdOf(dayOf(a));
// a run's clock: the demonstration's today at your clock's time, plus whatever a What if moved it on
const clock = run => { const t = new Date(); return Date.UTC(+TODAY.slice(0, 4), TODAY.slice(5, 7) - 1, +TODAY.slice(8), t.getHours(), t.getMinutes()) + run.plus };
const stamp = ms => { const s = new Date(ms).toISOString(); return `${dmy(s.slice(0, 10))} ${s.slice(11, 16)}` };
// procedure-08's point types: H hold (work stops until signed), W witness (work may go on if the witness does not attend)
const POINT = { H: 'Hold point: work stops until signed', W: 'Witness point: work may go on if the witness is not there' };
const pt = k => `<abbr class="pt" title="${POINT[k]}">${k}</abbr>`;

// the pour: the next one on T2's structure, assumed to be the level 40 outrigger walls rfi-hi-02 asks about
function pour() {
  const a = find(POUR), held = kept.open.filter(o => o.holds.includes(POUR));
  // what the holding items link to: an open submittal or permit holds the work too, an open action is context
  const via = [...new Set(held.flatMap(o => links(find(o.id))))].filter(id => ['submittals', 'permits', 'actions'].includes(kindOf(id)) && !held.some(o => o.id === id) && open(find(id)));
  const items = [...held.map(o => [o.id, o.status, o.date, o.title]), ...via.map(id => { const r = find(id); return [id, r.status, r.due, r.title] })];
  const holds = items.filter(x => kindOf(x[0]) !== 'actions'), also = items.filter(x => kindOf(x[0]) === 'actions');
  const row = ([id, status, due, title]) => `${chip(id)} ${esc(status)}${due ? `, due ${dmy(due)}` : ''}: ${esc(title)}`;
  const obs = D.safety.filter(s => links(s).includes(POUR) && s.status !== 'Closed');
  const years = weatherYears(), mask = maskOf(a.weather), stops = String(a.weather ?? '').split(/,\s*/).filter(Boolean);
  const weather = run => { const iso = new Date(clock(run)).toISOString().slice(0, 10), bad = years.filter(y => y[days(iso.slice(0, 4) + '-01-01', iso)] & mask).length;
    return { ok: true, note: `Stops for ${esc(stops.join(' and '))} (its record). ${esc(cap(stops.join(' or ')))} on ${dmy(iso)} in ${bad} of ${years.length} years of made-up weather: read the forecast before signing.` } };
  // procedure-08: notice at least 48 hours before a hold or witness point
  const notice = run => { const from = run.notice + 48 * HOUR;
    return !run.notice ? { ok: false, wait: true, note: `Needs 48 hours' notice first (6.1).` }
      : clock(run) >= from ? { ok: true, note: `Notice given ${stamp(run.notice)}: 48 hours have passed.` }
      : { ok: false, wait: true, clock: from, note: `Notice given ${stamp(run.notice)}: no inspection before ${stamp(from)}.` } };
  const engineer = holder('position-field-engineer-hi-general');
  return {
    sop: 'procedure-08', done: 'Ready to pour.', notDone: 'Not ready to pour.',
    applied: `${chip(POUR)} ${esc(a.name.split(':')[0])}, the next pour: ${esc(a.crew)}, ${a.pct}% done, ${a.critical ? 'critical' : 'not critical'}, ${a.float} days float.`,
    scope: `This run: the next pour on T2's structure, assumed to be the level 40 outrigger walls ${RFI} asks about. The records hold no ITP for T2 yet, so the lines marked Assumed are this page's own.`,
    steps: [
      { part: 'pre', title: 'No open item holds it', words: 'No open RFI, submittal or permit holds the work.', assumed: true,
        check: () => holds.length ? { ok: false, note: holds.map(row).join('<br>') + (also.length ? '<br>Also open: ' + also.map(row).join('<br>') : '') } : { ok: true, note: 'No open item holds it today.' } },
      { part: 'pre', title: 'No open safety observation', words: 'No open safety observation stands on the work.', assumed: true,
        check: () => obs.length ? { ok: false, note: obs.map(s => `${chip(s.id)} ${esc(s.status)}: ${esc(s.title)}`).join('<br>') } : { ok: true, note: 'None open on this work.' } },
      { title: 'Notice given', words: `Give the inspector at least 48 hours' notice of the hold and witness points, and record it.`, notice: true, sign: engineer },
      { title: 'Forms and reinforcement', words: 'The engineer of record inspects the forms, embeds and reinforcement.', point: 'H', assumed: true, sign: holder('position-engineer-of-record-hi-towers'), check: notice },
      { title: 'Release to pour', words: 'The area manager releases the pour: weather fit, concrete and testing booked.', point: 'H', assumed: true, sign: holder('position-project-manager-hi-towers'), check: weather },
      { title: 'Pour and test', words: 'Pour. The testing agency tests slump, air and temperature at the truck and casts cylinders.', point: 'W', assumed: true, sign: engineer },
      { part: 'off', title: 'ITP line signed', words: 'The inspector records the measured values, not a tick, signs and dates the ITP line, and attaches the test results.', sign: engineer },
    ],
  };
}

// the RFI: rfi-hi-02, open, from raised to closed
function rfi() {
  const r = find(RFI), drawing = r.question?.match(/\b[A-Z]-\d+\b/)?.[0];
  const holds = kept.open.find(o => o.id === RFI)?.holds ?? [], change = links(r).find(id => kindOf(id) === 'changes');
  const follow = links(r).filter(id => ['actions', 'submittals', 'changes'].includes(kindOf(id)));
  const manager = holder('position-project-manager-hi-towers'), coordinator = holder('position-project-coordinator-hi-general'), marks = `cost ${esc(r.cost)}, ${esc(r.days)} days`;
  // procedure-01's turnaround: 5 working days, 2 where work is held, up to 10 for analysis agreed when it is sent
  const given = workdays(r.on, r.due), allowed = holds.length ? 2 : 5, left = workdays(TODAY, r.due);
  return {
    sop: 'procedure-01', done: 'Closed in this run.', notDone: `Closed in this run; the record still says ${esc(r.status)}.`,
    applied: `${chip(RFI)} ${esc(r.title)}: ${esc(r.status)} since ${dmy(r.on)}, due ${dmy(r.due)}, with the ${esc(String(r.court).toLowerCase())}.`,
    scope: `This run: ${RFI}, from raised to closed.`,
    steps: [
      { part: 'pre', title: 'Raised', words: 'One question, citing the drawing it concerns.', by: { name: r.raised },
        check: () => r.question && drawing ? { ok: true, note: `${dmy(r.on)}. Cites ${esc(drawing)}.` } : { ok: false, note: 'No question, or no drawing cited.' } },
      { title: 'Screened by a second person', words: 'The area manager screens it: clear, one question, not a change in disguise. Never the person who raised it.', point: 'H', sign: manager,
        check: () => manager.name !== r.raised ? { ok: true, note: `Raised by ${esc(r.raised)}, screened by someone else.` }
          : { ok: false, note: `${esc(r.raised)} raised it and is also the area manager who screens it. ${chip('procedure-01')} gives the two to different roles.` } },
      { title: 'Sent, with a due date', words: 'Send it to the responder with a due date from the schedule: 5 working days, 2 where work is held.', by: manager,
        check: () => r.status === 'Draft' || !r.due ? { ok: false, note: 'Not sent, or no due date.' }
          : given <= allowed ? { ok: true, note: `To ${esc(r.to)}, due ${dmy(r.due)}: ${given} working days.` }
          : { ok: false, note: `Given ${given} working days, ${dmy(r.on)} to ${dmy(r.due)}. ${chip('procedure-01')} allows ${allowed}${holds.length ? ` where work is held, as here: it holds ${holds.map(chip).join(' ')}` : ''}.${given <= 10 ? ' Up to 10 needs analysis agreed when sent; the record shows none.' : ''}` } },
      { title: 'Chased when due', words: 'Chase on the due date; escalate at three working days overdue.', by: coordinator,
        check: () => left > 0 ? { ok: true, note: `Due in ${left} working days: no chase owed yet.` }
          : { ok: false, note: left === 0 ? 'Due today: ask for the answer or a firm date.' : `${-left} working days overdue: ${left <= -3 ? `escalate to the consultant's principal` : 'chase'}.` } },
      { title: 'Answered', words: 'The engineer of record answers in writing.', by: holder('position-engineer-of-record-hi-towers'), assume: 'What if it is answered',
        check: () => r.answer ? { ok: true, note: `${esc(r.to)} answered: ${esc(r.answer)}` } : { ok: false, wait: true, note: `No answer from ${esc(r.to)} in the record yet; due ${dmy(r.due)}.` } },
      { title: 'Cost and time reviewed', words: 'Review the answer: cost or time means a potential change under procedure-02.', by: manager, assume: 'What if it is reviewed',
        check: () => !r.answer ? { ok: false, wait: true, note: `Nothing to review until it is answered. Marked so far: ${marks}.` }
          : change ? { ok: true, note: `Potential change ${chip(change)}.` }
          : r.cost === 'TBD' ? { ok: false, note: 'Answered, but cost is still TBD: mark it Yes or No.' }
          : r.cost === 'Yes' || +r.days > 0 ? { ok: false, note: `Answered, ${marks}; no potential change linked.` }
          : { ok: true, note: 'No cost or time marked.' } },
      { title: 'Follow-ons recorded', words: 'Every follow-on (drawing, change, action) gets its own record.', by: coordinator,
        check: () => follow.length ? { ok: true, note: follow.map(id => `${chip(id)} ${esc(find(id)?.status)}`).join(' ') }
          : r.status === 'Closed' ? { ok: true, note: 'Closed with no follow-on.' } : { ok: false, wait: true, note: 'No follow-on linked yet.' } },
      { part: 'off', title: 'Closed', words: 'The project coordinator closes it: nothing more is owed.', sign: coordinator },
    ],
  };
}

export async function show() {
  const $ = s => document.querySelector(s);
  try {
    const demos = { pour: pour(), rfi: rfi() }, runs = {};
    // each prerequisite numbered 5.n and each step 6.n, as the document's sections; the last step is the sign-off
    for (const d of Object.values(demos)) { const c = { pre: 0, step: 0 }; d.rec = D.sops.find(s => s.id === d.sop); d.text = SOP_DOCS[d.sop];
      for (const s of d.steps) { s.part ??= 'step'; s.n = s.part === 'off' ? 'Sign-off' : `${s.part === 'pre' ? 5 : 6}.${++c[s.part]}` } }
    const fresh = d => { const run = { at: 0, plus: 0, notice: 0, log: [] };
      run.steps = d.steps.map(s => ({ state: 'waiting', stopped: false, clock: 0, at: '', note: s.check ? s.check(run).note : '' })); return run };
    let key = 'pour';
    const cur = () => [demos[key], runs[key] ??= fresh(demos[key])];
    const time = run => stamp(clock(run)), log = (run, s, what) => run.log.push([time(run), s.part === 'off' ? '' : s.n, what]);
    // a rule at the cursor: met, or the run stops there (held by the records, or waiting on them or on the clock)
    const check = (s, st, run) => { const r = s.check(run); st.note = r.note; st.clock = r.clock ?? 0; st.stopped = !r.ok; st.state = r.ok ? (s.sign ? 'waiting' : 'met') : r.wait ? 'waiting' : 'held'; return r.ok };
    // move the cursor on; a step that is signed and has a rule of its own is checked as the run reaches it
    const advance = (d, run) => { run.at++; const s = d.steps[run.at]; if (s?.sign && s.check) check(s, run.steps[run.at], run) };
    // one step at the cursor: a rule is checked, a signature is waited for, work is done; Step goes past a witness point unsigned
    const step = one => {
      const [d, run] = cur(), s = d.steps[run.at], st = run.steps[run.at]; if (!s) return false;
      if (s.check && !check(s, st, run)) return false;
      if (s.sign && !(one && s.point === 'W')) return false;
      if (!s.check || s.point === 'W') { st.state = 'done'; if (s.point === 'W') st.note = 'Went on without the witness.'; log(run, s, s.point === 'W' ? 'Done, not witnessed' : 'Done') }
      advance(d, run); return true;
    };
    const chipOf = (d, run, i) => { const x = run.steps[i], t = x.state === 'waiting' && i === run.at && d.steps[i].sign && !x.stopped ? ['act', 'waiting'] : { met: ['met', 'met'], held: ['late', 'held'], done: ['', 'done'], signed: ['', 'signed'], waiting: ['', 'waiting'] }[x.state];
      return `<span class="k-chip ${t[0]}">${t[1]}</span>` };
    // a prerequisite or step as a numbered clause: its words, who does it (H or W with the signer), and where the run has it
    const clause = (d, run, i) => { const p = d.steps[i], x = run.steps[i], by = p.sign ?? p.by;
      return `<li${i === run.at ? ' class="now" aria-current="step"' : ''}><span class="n">${p.n}</span><div>
        <p><b>${words(p.title)}.</b> ${words(p.words)}${p.assumed ? ' <span class="as">Assumed</span>' : ''}</p>
        ${by ? `<p class="by">${p.point ? pt(p.point) : 'By '}${who(by)}${x.at ? `, signed ${x.at}` : ''}</p>` : ''}
        ${i <= run.at || x.note ? `<p class="res">${i <= run.at ? chipOf(d, run, i) : ''} ${x.note}</p>` : ''}</div></li>` };
    const doc = (d, run) => { const r = d.rec, t = d.text, of = part => d.steps.flatMap((s, i) => s.part === part ? [clause(d, run, i)] : []).join('');
      const o = d.steps.findIndex(s => s.part === 'off'), p = d.steps[o], x = run.steps[o];
      const status = r.effective > TODAY ? 'Not yet in effect' : r.review < TODAY ? `Review overdue since ${dmy(r.review)}` : `In effect, review by ${dmy(r.review)}`;
      const cell = (k, v, wide) => `<div${wide ? ' class="wide"' : ''}><dt>${k}</dt><dd>${v}</dd></div>`;
      const sec = (n, h, body) => `<section><h3><span class="n">${n}</span>${h}</h3>${body}</section>`;
      return `<header class="ctl"><h2>${words(r.title)}</h2><dl>${cell('Procedure', chip(r.id))}${cell('Revision', `${esc(r.rev)}, ${dmy(t.changes.at(-1)?.date)}`)}${cell('Owner', esc(r.owner))}${cell('Approved by', 'Not recorded')}${cell('Effective', dmy(r.effective))}${cell('Status', status)}${cell('Applied to', d.applied, true)}</dl></header>
        ${sec(1, 'Purpose', `<p>${words(t.purpose)}</p>`)}
        ${sec(2, 'Scope', `<p>${words(t.scope)}</p><p>${words(d.scope)}</p>`)}
        ${sec(3, 'References', `<ul>${t.references.map(([a, b]) => `<li><b>${words(a)}.</b> ${words(b)}</li>`).join('')}</ul>`)}
        ${sec(4, 'Roles', `<dl class="roles">${t.roles.map(([a, b]) => `<dt>${words(a)}</dt><dd>${words(b)}</dd>`).join('')}</dl>`)}
        ${sec(5, 'Prerequisites', `<ol class="cl">${of('pre')}</ol>`)}
        ${sec(6, 'Steps', `<p class="key">${[...new Set(d.steps.map(s => s.point).filter(Boolean))].map(k => pt(k) + POINT[k].toLowerCase() + '.').join(' ')}</p><ol class="cl">${of('step')}</ol>`)}
        ${sec(7, 'Records kept', `<ul>${t.records.map(x => `<li>${words(x)}</li>`).join('')}</ul>`)}
        ${sec(8, 'Revision history', `<ul>${[...t.changes].reverse().map(c => `<li><b>Rev ${esc(c.rev)}</b>, ${dmy(c.date)}, ${esc(c.by)}: ${words(c.what)}</li>`).join('')}</ul>`)}
        <section class="off${o === run.at ? ' now' : ''}"${o === run.at ? ' aria-current="step"' : ''}><h3>Sign-off: ${words(p.title)}</h3><p>${words(p.words)}</p>
          <dl><dt>Name</dt><dd>${who(p.sign)}</dd><dt>Signature</dt><dd class="sig">${x.at ? esc(p.sign.name) : ''}</dd><dt>Date</dt><dd>${x.at}</dd></dl>${o <= run.at ? chipOf(d, run, o) : ''}</section>`;
    };
    const draw = () => {
      const [d, run] = cur(), n = d.steps.length, s = d.steps[run.at], st = run.steps[run.at];
      $('#doc').innerHTML = doc(d, run);
      $('#log').innerHTML = run.log.length ? run.log.map(([t, k, w]) => `<li><time>${t}</time><span>${k} ${esc(w)}</span></li>`).join('') : '<li>Nothing yet: Run or Step.</li>';
      const passed = state => run.steps.flatMap((x, i) => x.state === state && i < run.at ? [d.steps[i].n] : []), held = passed('held'), waits = passed('waiting');
      $('#sign').disabled = !s?.sign?.name || st.stopped;
      $('#sign').textContent = s?.sign ? (s.sign.name ? `Sign as ${s.sign.name}` : 'No one to sign') : 'Sign';
      $('#whatif').hidden = !st?.stopped;
      $('#whatif').textContent = st?.clock ? 'What if 48 hours pass' : s?.assume ?? 'What if it clears';
      $('#run').disabled = run.at >= n || st.stopped || !!s.sign;
      $('#step').disabled = run.at >= n || st.stopped || !!s.sign && s.point !== 'W';
      $('#status').innerHTML = run.at >= n ? `Run to the end. ${held.length ? `Still held: ${held.join(', ')}. ` : ''}${waits.length ? `Still waiting: ${waits.join(', ')}. ` : ''}${held.length || waits.length ? d.notDone : d.done}`
        : st.clock ? `Waiting at ${s.n}: the notice runs to ${stamp(st.clock)}. What if moves the run's clock on.`
        : st.stopped ? `${cap(st.state)} at ${s.n}: the records ${st.state === 'held' ? 'break the rule' : 'do not show it yet'}. What if runs on; the step stays ${st.state}.`
        : s.point === 'W' ? `${s.n} is a witness point: ${esc(s.sign.name)} signs, or Step goes on without.`
        : s.sign ? `${s.n} waits for ${s.sign.name ? esc(s.sign.name) + ' to sign' : 'someone to hold ' + esc(s.sign.role)}.`
        : run.at ? `Next: ${s.n}.` : 'Run goes until a signature or a record stops it. Step takes one at a time.';
    };
    $('#run').onclick = () => { while (step(false)); draw() };
    $('#step').onclick = () => { step(true); draw() };
    $('#sign').onclick = () => {
      const [d, run] = cur(), i = run.at, s = d.steps[i], st = run.steps[i]; if (!s?.sign?.name) return;
      if (!s.check || check(s, st, run)) {
        // a signature after the run went past a held or waiting step is signed, not met: the records still stop the work
        const over = run.steps.slice(0, i).some(x => x.state === 'held' || x.state === 'waiting');
        if (s.notice) run.notice = clock(run);
        st.state = over ? 'signed' : 'met'; st.at = time(run);
        log(run, s, `${s.notice ? 'Notice given' : s.point === 'W' ? 'Witnessed' : s.part === 'off' ? 'Signed off' : 'Signed'} by ${s.sign.name}`); advance(d, run);
      }
      draw();
    };
    $('#whatif').onclick = () => {
      const [d, run] = cur(), s = d.steps[run.at], st = run.steps[run.at]; if (!st?.stopped) return;
      if (st.clock) { run.plus += st.clock - clock(run); log(run, s, 'Assumed: 48 hours passed'); check(s, st, run) }
      else { st.stopped = false; log(run, s, 'Assumed clear and run on'); advance(d, run) }
      draw();
    };
    $('#again').onclick = () => { runs[key] = fresh(demos[key]); draw() };
    for (const b of document.querySelectorAll('[data-demo]')) b.onclick = () => {
      key = b.dataset.demo; for (const o of document.querySelectorAll('[data-demo]')) o.setAttribute('aria-pressed', String(o === b)); draw() };
    draw();
  } catch (e) { $('#doc').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
