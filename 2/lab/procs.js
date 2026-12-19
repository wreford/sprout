// PROCS: a procedure written once, each step its words for people beside its rule for the run. Two procedures on
// Harbour Island: a concrete pour with hold points (procedure-08's ITP) and an RFI from raised to closed (procedure-01).
// The rules read the demonstration's own records (2/demo/data.js) and the open items that hold work today, as the 4D
// page works them out ahead (4d-kept.js). A run lives in the page: nothing is written anywhere.
import kept from './4d-kept.js';
import * as D from '../demo/data.js';
import { APPS } from '../demo/apps.js';
import { weatherYears, maskOf } from '../../engine/fmc.js';

const TODAY = D.TODAY, POUR = 'activity-hi-t2-structure', RFI = 'rfi-hi-02';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dmy = d => d ? d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4) : '';
const KINDS = ['activities', 'rfis', 'safety', 'submittals', 'actions', 'changes', 'sops', 'permits', 'commitments', 'packages', 'wbs'];
const kindOf = id => KINDS.find(k => D[k]?.some(r => r.id === id));
const find = id => D[kindOf(id)]?.find(r => r.id === id);
const links = r => String(r?.links ?? '').split(',').map(s => s.trim()).filter(Boolean);
// a record's id as a chip that opens it in its app (an activity in PATH, as the host opens one)
const chip = id => { const k = kindOf(id), app = k === 'activities' ? 'path' : APPS.find(a => a.data === k)?.id, r = find(id);
  return app ? `<a class="id" href="../apps/${app}.html?show=${encodeURIComponent(id)}" title="${esc(r?.title ?? r?.name ?? id)}"><span>${esc(id)}</span></a>` : esc(id) };
// who holds a position on the project, from the org chart
const holder = pos => { const p = D.positions.find(x => x.id === pos), c = D.contacts.find(x => x.id === p?.['held-by']); return { name: c?.name ?? '', role: p?.title ?? pos } };
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const now = () => { const t = new Date(); return `${dmy(TODAY)} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}` };
const ITP = '<abbr title="inspection and test plan">ITP</abbr>', RFIW = '<abbr title="request for information">RFI</abbr>';

// the pour: T2's structure, held today by rfi-hi-02 (the level 40 outrigger walls)
function pour() {
  const a = find(POUR), held = kept.open.filter(o => o.holds.includes(POUR)), quality = D.sops.find(s => s.id === 'procedure-08');
  const obs = D.safety.filter(s => links(s).includes(POUR) && s.status !== 'Closed');
  const doy = days(TODAY.slice(0, 4) + '-01-01', TODAY), stops = String(a.weather ?? '').split(/,\s*/).filter(Boolean);
  const bad = weatherYears().filter(y => y[doy] & maskOf(a.weather)).length;
  return {
    subject: `<p><b>${esc(a.name.split(':')[0])}, the level 40 outrigger walls</b> ${chip(POUR)}</p>
      <p>${esc(a.crew.replace(/^./, c => c.toUpperCase()))}, ${a.pct}% done, ${a.critical ? 'critical' : 'not critical'}, ${a.float} days float. From ${chip('procedure-08')} rev ${esc(quality.rev)}, ${ITP}s.</p>
      <p>Assumed: the next pour is the walls ${chip(RFI)} asks about.</p>`,
    done: 'Ready to pour.', notDone: 'Not ready to pour.',
    steps: [
      { words: 'Start only when no open RFI, submittal or permit holds the work.', title: 'No open item holds it',
        check: () => held.length ? { ok: false, note: held.map(o => `${chip(o.id)} ${esc(o.status)}, due ${dmy(o.date)}: ${esc(o.title)}`).join('<br>') } : { ok: true, note: 'No open item holds it today.' } },
      { words: 'Start only when no open safety observation stands on the work.', title: 'No open safety observation',
        check: () => obs.length ? { ok: false, note: obs.map(s => `${chip(s.id)} ${esc(s.status)}: ${esc(s.title)}`).join('<br>') } : { ok: true, note: 'None open on this work.' } },
      { words: 'The field engineer checks the forms and embeds against the survey.', title: 'Forms and embeds', sign: holder('position-field-engineer-hi-general') },
      { words: 'The engineer of record inspects the reinforcement.', title: 'Reinforcement', sign: holder('position-engineer-of-record-hi-towers') },
      { words: 'The area manager releases the pour: weather fit, concrete and testing booked.', title: 'Release to pour', sign: holder('position-project-manager-hi-towers'),
        note: `Stops for ${esc(stops.join(' and '))} (its record). ${esc(stops.join(' or ').replace(/^./, c => c.toUpperCase()))} on ${dmy(TODAY)} in ${bad} of the engine's 30 illustrative years: read the forecast before signing.` },
      { words: 'Pour. Test slump, air and temperature at the truck; cast cylinders.', title: 'Pour and test', work: true, note: 'Work, not a check: the run marks it done.' },
      { words: 'Cure and protect; strip at the strength the engineer sets.', title: 'Cure and strip', work: true, note: 'Work, not a check: the run marks it done.' },
      { words: `The quality lead closes the ${ITP} line with the measured values.`, title: `${ITP} line closed`, sign: { name: quality.owner, role: 'Quality lead' } },
    ],
  };
}

// the RFI: rfi-hi-02, open, from raised to closed
function rfi() {
  const r = find(RFI), sop = D.sops.find(s => s.id === 'procedure-01'), drawing = r.question?.match(/\b[A-Z]-\d+\b/)?.[0];
  const holds = kept.open.find(o => o.id === RFI)?.holds ?? [], due = days(TODAY, r.due), change = links(r).find(id => kindOf(id) === 'changes');
  const follow = links(r).filter(id => ['actions', 'submittals', 'changes'].includes(kindOf(id)));
  const to = D.contacts.find(c => c.name === r.to), toPos = D.positions.find(p => p['held-by'] === to?.id);
  return {
    subject: `<p><b>${esc(r.title)}</b> ${chip(RFI)}</p>
      <p>${esc(r.status)} since ${dmy(r.on)}, due ${dmy(r.due)}, with the ${esc(String(r.court).toLowerCase())}. From ${chip('procedure-01')} rev ${esc(sop.rev)}.</p>`,
    done: 'Closed in this run.', notDone: `Closed in this run; the record still says ${esc(r.status)}.`,
    steps: [
      { words: 'Raise one question, citing the drawing it concerns.', title: 'Raised',
        check: () => r.question && drawing ? { ok: true, note: `By ${esc(r.raised)}, ${dmy(r.on)}. Cites ${esc(drawing)}.` } : { ok: false, note: 'No question, or no drawing cited.' } },
      { words: 'The project manager screens it: clear, one question, not a change in disguise.', title: 'Screened', sign: holder('position-project-manager-hi-towers') },
      { words: 'Send it to the responder with a due date taken from the schedule.', title: 'Sent, with a due date',
        check: () => r.status !== 'Draft' && r.due ? { ok: true, note: `To ${esc(r.to)}, due ${dmy(r.due)}. It holds ${holds.map(chip).join(' ') || 'no activity'}.` } : { ok: false, note: 'Not sent, or no due date.' } },
      { words: 'Chase on the due date; escalate at three working days overdue.', title: 'Chased when due',
        check: () => due >= 0 ? { ok: true, note: `Due in ${due} days: no chase owed yet.` } : { ok: false, note: `${-due} days overdue: chase and escalate.` } },
      { words: 'The engineer of record answers in writing.', title: 'Answered', sign: { name: r.to, role: toPos?.title ?? to?.role ?? 'Responder' },
        note: r.answer ? 'The record holds an answer.' : 'No answer in the record yet.' },
      { words: `Review the answer: cost or time means a potential change, ${chip('procedure-02')}.`, title: 'Cost and time reviewed',
        check: () => (r.cost === 'No' && !(+r.days > 0)) || change ? { ok: true, note: change ? `Potential change ${chip(change)}.` : 'No cost or time marked.' }
          : { ok: false, note: `Cost ${esc(r.cost)}, ${esc(r.days)} days marked; no potential change linked.` } },
      { words: 'Every follow-on (drawing, change, action) gets its own record.', title: 'Follow-ons recorded',
        check: () => follow.length ? { ok: true, note: follow.map(id => `${chip(id)} ${esc(find(id)?.status)}`).join(' ') } : { ok: true, note: 'No follow-on linked.' } },
      { words: 'The project coordinator closes it: nothing more is owed.', title: 'Closed', sign: holder('position-project-coordinator-hi-general') },
    ],
  };
}

export async function show() {
  const $ = s => document.querySelector(s);
  try {
    const demos = { pour: pour(), rfi: rfi() }, runs = {};
    const fresh = d => ({ at: 0, steps: d.steps.map(s => ({ state: 'waiting', trail: [], note: s.check ? s.check().note : s.note ?? '' })) });
    let key = 'pour';
    const cur = () => [demos[key], runs[key] ??= fresh(demos[key])];
    // one step at the cursor: a rule is met or held; a hold point waits for its signature; work is done
    const step = () => {
      const [d, run] = cur(), i = run.at, s = d.steps[i], st = run.steps[i]; if (!s) return false;
      if (s.check) { const r = s.check(); st.note = r.note; st.state = r.ok ? 'met' : 'held'; if (!r.ok) return false }
      else if (s.sign) return false;
      else { st.state = 'done'; st.trail.push(`Done in this run, ${now()}`) }
      run.at++; return true;
    };
    const draw = () => {
      const [d, run] = cur(), n = d.steps.length, s = d.steps[run.at], st = run.steps[run.at];
      $('#subject').innerHTML = d.subject;
      const chipOf = (x, i) => { const t = x.state === 'waiting' && i === run.at && d.steps[i].sign ? ['act', 'waiting'] : { met: ['met', 'met'], held: ['late', 'held'], done: ['', 'done'], waiting: ['wait', 'waiting'] }[x.state];
        return `<span class="k-chip ${t[0]}">${t[1]}</span>` };
      $('#steps').innerHTML = `<h2>As people read it</h2><h2 class="runhead">As it runs</h2>` + d.steps.map((p, i) => {
        const x = run.steps[i], here = i === run.at ? ' now' : '', sig = p.sign ? `<p>${p.sign.name ? `${esc(p.sign.name)}, ${esc(p.sign.role)}` : `No one holds ${esc(p.sign.role)}`}</p>` : '';
        return `<div class="w${here}"><span class="n">${i + 1}</span><span>${p.words.replace(/\bRFI\b/, RFIW)}${p.sign ? ' <span class="hp">Hold point</span>' : ''}</span></div>
          <div class="r${here}"><header><span class="n">${i + 1}</span><b>${p.title}</b>${chipOf(x, i)}</header>${sig}${x.note ? `<p>${x.note}</p>` : ''}
          <ul class="trail">${x.trail.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
      }).join('');
      const sign = $('#sign'), held = run.steps.flatMap((x, i) => x.state === 'held' ? [i + 1] : []);
      sign.disabled = !(s?.sign?.name || (st?.state === 'held'));
      sign.textContent = s?.sign ? (s.sign.name ? `Sign as ${s.sign.name}` : 'No one to sign') : st?.state === 'held' ? 'What if it clears' : 'Sign';
      $('#run').disabled = $('#step').disabled = run.at >= n;
      $('#status').innerHTML = run.at >= n ? `Run to the end. ${held.length ? `Still held in the records: step${held.length > 1 ? 's' : ''} ${held.join(' and ')}. ${d.notDone}` : d.done}`
        : s.sign ? `Step ${run.at + 1} is a hold point: waiting for ${s.sign.name ? esc(s.sign.name) + ' to sign' : 'someone to hold ' + esc(s.sign.role)}.`
        : st.state === 'held' ? `Held at step ${run.at + 1}: the records stop it. What if it clears runs on; the hold stays.`
        : run.at ? `Next: step ${run.at + 1}.` : 'Run goes until a hold point or a record stops it. Step takes one at a time.';
    };
    $('#run').onclick = () => { while (step()); draw() };
    $('#step').onclick = () => { step(); draw() };
    $('#sign').onclick = () => {
      const [d, run] = cur(), s = d.steps[run.at], st = run.steps[run.at]; if (!s) return;
      if (s.sign?.name) { st.state = 'met'; st.trail.push(`Signed by ${s.sign.name}, ${s.sign.role}, ${now()}`); run.at++ }
      else if (st.state === 'held') { st.trail.push(`Run on as if cleared, ${now()}. The records still hold it.`); run.at++ }
      draw();
    };
    $('#again').onclick = () => { runs[key] = fresh(demos[key]); draw() };
    for (const b of document.querySelectorAll('[data-demo]')) b.onclick = () => {
      key = b.dataset.demo; for (const o of document.querySelectorAll('[data-demo]')) o.setAttribute('aria-pressed', String(o === b)); draw() };
    draw();
  } catch (e) { $('#subject').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
