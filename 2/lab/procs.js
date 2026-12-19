// PROCS: a procedure written once, each step its words for people beside its rule for the run. Two procedures on
// Harbour Island: a concrete pour with a hold point (procedure-08) and an RFI from raised to closed (procedure-01).
// The rules read the demonstration's own records (2/demo/data.js) and the open items that hold work today, as the 4D
// page works them out ahead (4d-kept.js). A run lives in the page, with its own clock: nothing is written anywhere.
import kept from './4d-kept.js';
import * as D from '../demo/data.js';
import { APPS } from '../demo/apps.js';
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
// who holds a position on the project, from the org chart
const holder = pos => { const p = D.positions.find(x => x.id === pos), c = D.contacts.find(x => x.id === p?.['held-by']); return { name: c?.name ?? '', role: p?.title ?? pos } };
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const workdays = (a, b) => wdOf(dayOf(b)) - wdOf(dayOf(a));
// a run's clock: the demonstration's today at your clock's time, plus whatever a What if moved it on
const clock = run => { const t = new Date(); return Date.UTC(+TODAY.slice(0, 4), TODAY.slice(5, 7) - 1, +TODAY.slice(8), t.getHours(), t.getMinutes()) + run.plus };
const stamp = ms => { const s = new Date(ms).toISOString(); return `${dmy(s.slice(0, 10))} ${s.slice(11, 16)}` };
const ITP = '<abbr title="inspection and test plan">ITP</abbr>', RFIW = '<abbr title="request for information">RFI</abbr>';

// the pour: the next one on T2's structure, assumed to be the level 40 outrigger walls rfi-hi-02 asks about
function pour() {
  const a = find(POUR), quality = D.sops.find(s => s.id === 'procedure-08'), held = kept.open.filter(o => o.holds.includes(POUR));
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
    return !run.notice ? { ok: false, wait: true, note: `Needs 48 hours' notice first (step 3).` }
      : clock(run) >= from ? { ok: true, note: `Notice given ${stamp(run.notice)}: 48 hours have passed.` }
      : { ok: false, wait: true, clock: from, note: `Notice given ${stamp(run.notice)}: no inspection before ${stamp(from)}.` } };
  const engineer = holder('position-field-engineer-hi-general');
  return {
    subject: `<p><b>${esc(a.name.split(':')[0])}: the next pour</b> ${chip(POUR)}</p>
      <p>The activity: ${esc(a.crew)}, ${a.pct}% done, ${a.critical ? 'critical' : 'not critical'}, ${a.float} days float. Procedure: ${chip('procedure-08')} rev ${esc(quality.rev)}, ${esc(quality.title.toLowerCase())}.</p>
      <p>Assumed: the pour is the level 40 outrigger walls ${chip(RFI)} asks about. The records hold no ${ITP} for T2 yet, so the lines marked Assumed are the page's own.</p>`,
    done: 'Ready to pour.', notDone: 'Not ready to pour.',
    steps: [
      { words: 'Start only when no open RFI, submittal or permit holds the work.', title: 'No open item holds it', assumed: true,
        check: () => holds.length ? { ok: false, note: holds.map(row).join('<br>') + (also.length ? '<br>Also open: ' + also.map(row).join('<br>') : '') } : { ok: true, note: 'No open item holds it today.' } },
      { words: 'Start only when no open safety observation stands on the work.', title: 'No open safety observation', assumed: true,
        check: () => obs.length ? { ok: false, note: obs.map(s => `${chip(s.id)} ${esc(s.status)}: ${esc(s.title)}`).join('<br>') } : { ok: true, note: 'None open on this work.' } },
      { words: `Give the inspector at least 48 hours' notice of the hold point, and record it.`, title: 'Notice given', tag: 'Notice', notice: true, sign: engineer },
      { words: 'The engineer of record inspects the forms, embeds and reinforcement.', title: 'Forms and reinforcement', assumed: true, sign: holder('position-engineer-of-record-hi-towers'), check: notice },
      { words: 'The area manager releases the pour: weather fit, concrete and testing booked.', title: 'Release to pour', tag: 'Release', assumed: true, sign: holder('position-project-manager-hi-towers'), check: weather },
      { words: 'Pour. Test slump, air and temperature at the truck; cast cylinders.', title: 'Pour and test', assumed: true, note: 'Work, not a check: the run marks it done.' },
      { words: `The inspector records the measured values, not a tick, signs and dates the ${ITP} line, and attaches the test results.`, title: `${ITP} line signed`, tag: 'Sign-off', sign: engineer },
    ],
  };
}

// the RFI: rfi-hi-02, open, from raised to closed
function rfi() {
  const r = find(RFI), sop = D.sops.find(s => s.id === 'procedure-01'), drawing = r.question?.match(/\b[A-Z]-\d+\b/)?.[0];
  const holds = kept.open.find(o => o.id === RFI)?.holds ?? [], change = links(r).find(id => kindOf(id) === 'changes');
  const follow = links(r).filter(id => ['actions', 'submittals', 'changes'].includes(kindOf(id)));
  const screener = holder('position-project-manager-hi-towers'), marks = `cost ${esc(r.cost)}, ${esc(r.days)} days`;
  // procedure-01's turnaround: 5 working days, 2 where work is held, up to 10 for analysis agreed when it is sent
  const given = workdays(r.on, r.due), allowed = holds.length ? 2 : 5, left = workdays(TODAY, r.due);
  return {
    subject: `<p><b>${esc(r.title)}</b> ${chip(RFI)}</p>
      <p>${esc(r.status)} since ${dmy(r.on)}, due ${dmy(r.due)}, with the ${esc(String(r.court).toLowerCase())}. From ${chip('procedure-01')} rev ${esc(sop.rev)}.</p>`,
    done: 'Closed in this run.', notDone: `Closed in this run; the record still says ${esc(r.status)}.`,
    steps: [
      { words: 'Raise one question, citing the drawing it concerns.', title: 'Raised',
        check: () => r.question && drawing ? { ok: true, note: `By ${esc(r.raised)}, ${dmy(r.on)}. Cites ${esc(drawing)}.` } : { ok: false, note: 'No question, or no drawing cited.' } },
      { words: 'The area manager screens it: clear, one question, not a change in disguise. Never the person who raised it.', title: 'Screened by a second person', sign: screener,
        check: () => screener.name !== r.raised ? { ok: true, note: `Raised by ${esc(r.raised)}, screened by someone else.` }
          : { ok: false, note: `${esc(r.raised)} raised it and is also the area manager who screens it. ${chip('procedure-01')} gives the two to different roles.` } },
      { words: 'Send it to the responder with a due date from the schedule: 5 working days, 2 where work is held.', title: 'Sent, with a due date',
        check: () => r.status === 'Draft' || !r.due ? { ok: false, note: 'Not sent, or no due date.' }
          : given <= allowed ? { ok: true, note: `To ${esc(r.to)}, due ${dmy(r.due)}: ${given} working days.` }
          : { ok: false, note: `Given ${given} working days, ${dmy(r.on)} to ${dmy(r.due)}. ${chip('procedure-01')} allows ${allowed}${holds.length ? ` where work is held, as here: it holds ${holds.map(chip).join(' ')}` : ''}.${given <= 10 ? ' Up to 10 needs analysis agreed when sent; the record shows none.' : ''}` } },
      { words: 'Chase on the due date; escalate at three working days overdue.', title: 'Chased when due',
        check: () => left > 0 ? { ok: true, note: `Due in ${left} working days: no chase owed yet.` }
          : { ok: false, note: left === 0 ? 'Due today: ask for the answer or a firm date.' : `${-left} working days overdue: ${left <= -3 ? `escalate to the consultant's principal` : 'chase'}.` } },
      { words: 'The engineer of record answers in writing.', title: 'Answered', assume: 'What if it is answered',
        check: () => r.answer ? { ok: true, note: `${esc(r.to)} answered: ${esc(r.answer)}` } : { ok: false, wait: true, note: `No answer from ${esc(r.to)} in the record yet; due ${dmy(r.due)}.` } },
      { words: `Review the answer: cost or time means a potential change under ${chip('procedure-02')}.`, title: 'Cost and time reviewed', assume: 'What if it is reviewed',
        check: () => !r.answer ? { ok: false, wait: true, note: `Nothing to review until it is answered. Marked so far: ${marks}.` }
          : change ? { ok: true, note: `Potential change ${chip(change)}.` }
          : r.cost === 'TBD' ? { ok: false, note: 'Answered, but cost is still TBD: mark it Yes or No.' }
          : r.cost === 'Yes' || +r.days > 0 ? { ok: false, note: `Answered, ${marks}; no potential change linked.` }
          : { ok: true, note: 'No cost or time marked.' } },
      { words: 'Every follow-on (drawing, change, action) gets its own record.', title: 'Follow-ons recorded',
        check: () => follow.length ? { ok: true, note: follow.map(id => `${chip(id)} ${esc(find(id)?.status)}`).join(' ') }
          : r.status === 'Closed' ? { ok: true, note: 'Closed with no follow-on.' } : { ok: false, wait: true, note: 'No follow-on linked yet.' } },
      { words: 'The project coordinator closes it: nothing more is owed.', title: 'Closed', tag: 'Sign-off', sign: holder('position-project-coordinator-hi-general') },
    ],
  };
}

export async function show() {
  const $ = s => document.querySelector(s);
  try {
    const demos = { pour: pour(), rfi: rfi() }, runs = {};
    const fresh = d => { const run = { at: 0, plus: 0, notice: 0 };
      run.steps = d.steps.map(s => ({ state: 'waiting', stopped: false, clock: 0, trail: [], note: s.check ? s.check(run).note : s.note ?? '' })); return run };
    let key = 'pour';
    const cur = () => [demos[key], runs[key] ??= fresh(demos[key])];
    const time = run => stamp(clock(run)), plural = (w, xs) => `${w}${xs.length > 1 ? 's' : ''} ${xs.join(' and ')}`;
    // a rule at the cursor: met, or the run stops there (held by the records, or waiting on them or on the clock)
    const check = (s, st, run) => { const r = s.check(run); st.note = r.note; st.clock = r.clock ?? 0; st.stopped = !r.ok; st.state = r.ok ? (s.sign ? 'waiting' : 'met') : r.wait ? 'waiting' : 'held'; return r.ok };
    // move the cursor on; a step that is signed and has a rule of its own is checked as the run reaches it
    const advance = (d, run) => { run.at++; const s = d.steps[run.at]; if (s?.sign && s.check) check(s, run.steps[run.at], run) };
    // one step at the cursor: a rule is checked, a signature is waited for, work is done
    const step = () => {
      const [d, run] = cur(), s = d.steps[run.at], st = run.steps[run.at]; if (!s) return false;
      if (s.check && !check(s, st, run)) return false;
      if (s.sign) return false;
      if (!s.check) { st.state = 'done'; st.trail.push(`Done in this run, ${time(run)}`) }
      advance(d, run); return true;
    };
    const draw = () => {
      const [d, run] = cur(), n = d.steps.length, s = d.steps[run.at], st = run.steps[run.at];
      $('#subject').innerHTML = d.subject;
      const chipOf = (x, i) => { const t = x.state === 'waiting' && i === run.at && d.steps[i].sign && !x.stopped ? ['act', 'waiting'] : { met: ['met', 'met'], held: ['late', 'held'], done: ['', 'done'], signed: ['', 'signed'], waiting: ['wait', 'waiting'] }[x.state];
        return `<span class="k-chip ${t[0]}">${t[1]}</span>` };
      $('#steps').innerHTML = `<h2>As people read it</h2><h2 class="runhead">As it runs</h2>` + d.steps.map((p, i) => {
        const x = run.steps[i], here = i === run.at ? ' now' : '', sig = p.sign ? `<p>${p.sign.name ? `${esc(p.sign.name)}, ${esc(p.sign.role)}` : `No one holds ${esc(p.sign.role)}`}</p>` : '';
        return `<div class="w${here}"><span class="n">${i + 1}</span><span>${p.words.replace(/\bRFI\b/, RFIW)}${p.sign ? ` <span class="hp">${p.tag ?? 'Hold point'}</span>` : ''}${p.assumed ? ' <span class="as">Assumed</span>' : ''}</span></div>
          <div class="r${here}"><header><span class="n">${i + 1}</span><b>${p.title}</b>${chipOf(x, i)}</header>${sig}${x.note ? `<p>${x.note}</p>` : ''}
          <ul class="trail">${x.trail.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
      }).join('');
      const passed = state => run.steps.flatMap((x, i) => x.state === state && i < run.at ? [i + 1] : []), held = passed('held'), waits = passed('waiting');
      $('#sign').disabled = !s?.sign?.name || st.stopped;
      $('#sign').textContent = s?.sign ? (s.sign.name ? `Sign as ${s.sign.name}` : 'No one to sign') : 'Sign';
      $('#whatif').hidden = !st?.stopped;
      $('#whatif').textContent = st?.clock ? 'What if 48 hours pass' : s?.assume ?? 'What if it clears';
      $('#run').disabled = $('#step').disabled = run.at >= n || st.stopped || !!s.sign;
      $('#status').innerHTML = run.at >= n ? `Run to the end. ${held.length ? `Still held in the records: ${plural('step', held)}. ` : ''}${waits.length ? `Still waiting on the records: ${plural('step', waits)}. ` : ''}${held.length || waits.length ? d.notDone : d.done}`
        : st.clock ? `Waiting at step ${run.at + 1}: the 48 hours' notice runs to ${stamp(st.clock)}. Tap What if to move the run's clock on.`
        : st.stopped ? `${st.state === 'held' ? 'Held' : 'Waiting'} at step ${run.at + 1}: the records ${st.state === 'held' ? 'break the rule' : 'do not show it yet'}. Tap What if to see the rest; the step stays ${st.state}.`
        : s.sign ? `Step ${run.at + 1} waits for ${s.sign.name ? esc(s.sign.name) + ' to sign' : 'someone to hold ' + esc(s.sign.role)}.`
        : run.at ? `Next: step ${run.at + 1}.` : 'Run goes until a signature or a record stops it. Step takes one at a time.';
    };
    $('#run').onclick = () => { while (step()); draw() };
    $('#step').onclick = () => { step(); draw() };
    $('#sign').onclick = () => {
      const [d, run] = cur(), i = run.at, s = d.steps[i], st = run.steps[i]; if (!s?.sign?.name) return;
      if (!s.check || check(s, st, run)) {
        // a signature after the run went past a held or waiting step is signed, not met: the records still stop the work
        const over = run.steps.slice(0, i).some(x => x.state === 'held' || x.state === 'waiting');
        if (s.notice) run.notice = clock(run);
        st.state = over ? 'signed' : 'met'; st.trail.push(`${s.notice ? 'Notice given' : 'Signed'} by ${s.sign.name}, ${s.sign.role}, ${time(run)}`); advance(d, run);
      }
      draw();
    };
    $('#whatif').onclick = () => {
      const [d, run] = cur(), s = d.steps[run.at], st = run.steps[run.at]; if (!st?.stopped) return;
      if (st.clock) { run.plus += st.clock - clock(run); st.trail.push(`Assumed: 48 hours passed. The run's clock is now ${time(run)}.`); check(s, st, run) }
      else { st.stopped = false; st.trail.push(`Assumed and run on, ${time(run)}. The record is unchanged.`); advance(d, run) }
      draw();
    };
    $('#again').onclick = () => { runs[key] = fresh(demos[key]); draw() };
    for (const b of document.querySelectorAll('[data-demo]')) b.onclick = () => {
      key = b.dataset.demo; for (const o of document.querySelectorAll('[data-demo]')) o.setAttribute('aria-pressed', String(o === b)); draw() };
    draw();
  } catch (e) { $('#subject').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
