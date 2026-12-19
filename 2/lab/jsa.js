// Tomorrow's JSA: a first cut of the job safety analysis for each job on Harbour Island's schedule tomorrow, drafted from
// the demonstration's own records (2/demo/data.js) and the open items that hold work today (4d-kept.js). The steps, hazards
// and controls are a template for each kind of work; the records add the permits, near misses, open hazards, lessons,
// firms and people. The ballast tank entry is the confined-space job. Sign-on lives in the page: nothing is written anywhere.
import kept from './4d-kept.js';
import * as D from '../demo/data.js';
import { APPS } from '../demo/apps.js';

const DAY = new Date(Date.parse(D.TODAY) + 864e5).toISOString().slice(0, 10), TUBE = 'activity-hi-tunnel-tube';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dmy = d => d ? d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4) : '';
const now = () => { const t = new Date(); return `${dmy(DAY)} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}` };
const links = r => String(r?.links ?? '').split(',').map(s => s.trim()).filter(Boolean);
const KINDS = { activities: D.activities, permits: D.permits, safety: D.safety, 'field-reports': D.fieldReports, lessons: D.lessons, commitments: D.commitments,
  inventory: D.inventory, submittals: D.submittals, rfis: D.rfis, packages: D.packages, interactions: D.interactions, fleet: D.fleet };
// a record's id as a chip that opens it in its app (an activity in PATH)
const chip = id => { const k = Object.keys(KINDS).find(k => KINDS[k].some(r => r.id === id)), r = k && KINDS[k].find(x => x.id === id), app = k === 'activities' ? 'path' : APPS.find(a => a.data === k)?.id;
  return app ? `<a class="id" href="../apps/${app}.html?show=${encodeURIComponent(id)}" title="${esc(r.title ?? r.name ?? id)}"><span>${esc(id)}</span></a>` : `<span class="id"><span>${esc(id)}</span></span>` };
const STKY = '<abbr title="things that can hurt you">STKY</abbr>';
const LEVELS = ['Eliminate', 'Substitute', 'Engineer', 'Administrate', '<abbr title="personal protective equipment">PPE</abbr>'];

// each hazard: what it is, its rating before controls (probability, severity, reversibility, each 1 to 5), its controls
// (level in the hierarchy, what, who owns it) and its rating after them; no controls is a hazard with no control yet
const H = {
  flood: ['Water let into the tank while someone is inside', [3, 5, 5], [[2, 'Blank flange on the inlet; valves double blocked', 'Marine engineer'], [3, 'Lock and tag every valve and pump on the isolation list', 'Foreman']], [1, 5, 5]],
  gas: ['Too little oxygen, or a toxic gas, in the tank', [3, 5, 5], [[0, 'Inspect by camera from the manhole where that will do', 'Foreman'], [2, 'Forced air through the tank all shift', 'Crew'], [3, 'Four-gas test before entry, a monitor running after', 'Attendant'], [4, 'A gas monitor on each entrant', 'Each entrant']], [1, 5, 4]],
  ladder: ['Fall at the manhole ladder or on the wet tank floor', [3, 3, 3], [[2, 'Tripod and winch over the manhole', 'Crew'], [4, 'Harness on the winch line, non-slip boots', 'Each entrant']], [2, 3, 2]],
  rescue: ['Someone hurt or overcome inside, far from the manhole', [2, 5, 5], [], 'The records name no rescue team or standby: the foreman names one.'],
  hose: ['A hose under pressure lets go and whips', [3, 4, 3], [[2, 'Whip checks on every coupling', 'Crew'], [3, 'Pressure off and bled before a coupling is touched', 'Foreman']], [1, 4, 3]],
  left: ['Someone still inside when the tank is filled', [2, 5, 5], [[3, 'Tag board at the manhole: each entrant tags in and out', 'Attendant'], [3, 'The permit signed closed before ballasting', 'Area manager']], [1, 5, 5]],
  edge: ['Fall from an open edge or the form', [3, 5, 4], [[2, 'Edge screens and guardrails up before work starts', 'Foreman'], [4, 'Harness tied off wherever a screen is open', 'Each worker']], [1, 5, 4]],
  load: ['Struck by a load from the crane or the forks', [3, 4, 3], [[3, 'Tag lines, a signaller, no one under a load', 'Signaller'], [4, 'Hard hat and high-visibility vest', 'Each worker']], [1, 4, 3]],
  pump: ['The pump line whips or bursts', [2, 4, 3], [[2, 'Clamps and whip checks on the line', 'Pump operator'], [3, 'Clear a blockage only with the pressure off', 'Pump operator']], [1, 4, 3]],
  burn: ['Wet concrete burns the skin', [3, 2, 2], [[4, 'Gloves, long sleeves, boots taped', 'Each worker']], [2, 2, 1]],
  tip: ['The rig or crane tips on soft ground', [2, 5, 4], [[2, 'Crane mats under the outriggers or tracks', 'Operator'], [3, 'Ground bearing checked against the lift plan', 'Lift engineer']], [1, 5, 4]],
  dust: ['Silica dust from cutting or breaking concrete', [3, 3, 5], [[1, 'Cut wet, not dry', 'Crew'], [2, 'Shroud and extraction on the tool', 'Crew'], [4, 'Fit-tested respirator', 'Each worker']], [1, 3, 5]],
  noise: ['Noise from driving piles', [4, 2, 5], [[2, 'Shroud on the hammer', 'Operator'], [4, 'Hearing protection inside the marked zone', 'Each worker']], [2, 2, 5]],
  cut: ['Hands caught or cut', [3, 2, 2], [[4, 'Cut-resistant gloves', 'Each worker']], [2, 2, 1]],
  wind: ['Wind catches a unit on the hoist', [3, 4, 3], [[3, 'Stop hoisting above the lift plan wind limit', 'Foreman'], [3, 'Tag lines on every unit', 'Crew']], [1, 4, 3]],
  lake: ['Fall into the lake from the pontoon or the boat', [2, 5, 5], [[2, 'Guardrails and gangway chains in place', 'Foreman'], [4, 'Life jacket on over the water', 'Each worker']], [1, 5, 3]],
  traffic: ['Struck by a truck or plant on the haul roads', [2, 5, 4], [[3, 'Walk the marked route; a spotter for reversing plant', 'Crew'], [4, 'High-visibility vest', 'Each worker']], [1, 5, 4]],
  shock: ['Electric shock or arc flash', [2, 5, 5], [[0, 'Work dead: isolate and test before touching', 'Electrician'], [4, 'Arc-rated gear for the test', 'Electrician']], [1, 5, 5]],
  strain: ['Strain from carrying panels, cable or modules', [3, 2, 3], [[2, 'Trolleys and lifting aids', 'Foreman'], [3, 'Two people for anything over 23 kg', 'Crew']], [2, 2, 2]],
  cable: ['Outriggers over the lake cable', [2, 5, 5], [[2, 'Crane mats spread the load off the route', 'Operator'], [3, 'Cable route marked before the outriggers go down', 'Superintendent']], [1, 5, 5]],
  tank: ['Fall into an open process tank', [2, 5, 4], [[2, 'Guardrails round every open tank', 'Foreman'], [4, 'Harness wherever a rail is off for a lift', 'Each worker']], [1, 5, 4]],
  grout: ['Grout under pressure sprays the face', [2, 3, 3], [[2, 'Relief valve on the grout pump', 'Crew'], [4, 'Face shield', 'Each worker']], [1, 3, 2]],
  air: ['Poor air in the tube', [2, 4, 4], [[2, 'Ventilation running', 'Crew'], [3, 'Gas monitor at the work face', 'Foreman']], [1, 4, 4]],
  trip: ['Slips and trips on stairs and cluttered floors', [3, 3, 2], [[2, 'Temporary lighting on every stair', 'Electrician'], [3, 'Clear the floor at the end of each task', 'Crew']], [2, 3, 2]],
};
// each kind of work: its steps (a name, its hazards, what a record must say to belong to the step), permits and isolations
const WORK = {
  ballast: { steps: [['Isolate the ballast pumps and valves', 'flood', /valve|pump/i], ['Test the air and ventilate', 'gas'], ['Enter and inspect the tanks and pipework', 'ladder rescue'],
    ['Connect and test the ballast hoses on deck', 'hose', /hose/i], ['Close out: locks off, headcount, permit closed', 'left']], permits: ['confined'], isolations: ['Ballast pumps and inlet valves, locked, tagged and tried'] },
  pour: { steps: [['Land rebar and formwork', 'load cut', /rebar|forks/i], ['Pour and vibrate the concrete', 'pump burn'], ['Work at the slab edge and the jump form', 'edge', /screen|edge|jump/i]], permits: ['height', 'lift'] },
  pile: { steps: [['Set up the rig on the platform', 'tip'], ['Drive the piles', 'noise load'], ['Cut off the pile heads', 'dust', /cut-off/i]], permits: ['lift'] },
  glaze: { steps: [['Hoist the curtain wall units', 'load wind'], ['Fix the units at the slab edge', 'edge', /shim|edge/i]], permits: ['height', 'lift'] },
  fitout: { steps: [['Move materials up the building', 'strain'], ['Cut and fix', 'dust cut'], ['Use the stairs and floors', 'trip', /stair|handrail|landing/i]], permits: ['hot'] },
  marine: { steps: [['Work from the pontoon and the boat', 'lake', /gangway|pontoon|chain/i], ['Lift the fenders into place', 'load']], permits: ['lift'] },
  tunnel: { steps: [['Travel and work in the tube', 'air traffic'], ['Grout and seal the joint', 'grout']], permits: ['hot'] },
  survey: { steps: [['Walk the settlement points', 'traffic']], permits: [] },
  solar: { steps: [['Drive the racking piles', 'noise'], ['Fix the modules to the racking', 'strain cut', /rail|racking/i], ['Plug in the strings', 'shock']], permits: [], isolations: ['Strings left open at the combiner box until checked'] },
  mech: { steps: [['Lift the cassettes into the tanks', 'load tank', /tank|cassette/i], ['Fit the blowers and pipework', 'cut']], permits: ['lift'], isolations: ['Blower power locked out'] },
  elec: { steps: [['Isolate and test dead', 'shock'], ['Pull and terminate the cable', 'strain']], permits: [], isolations: ['The panel worked on, locked out and tested dead'] },
  rig: { steps: [['Set the crane and lift the trailer', 'cable tip load', /lift|cable/i], ['Set the stair and ramp', 'edge']], permits: ['lift'] },
};
const CREW = { 'concrete crew': 'pour', 'marine crew': 'marine', 'piling crew': 'pile', 'tunnel crew': 'tunnel', 'survey crew': 'survey', glaziers: 'glaze', 'glaziers and finishing trades': 'glaze',
  'building trades': 'fitout', 'finishing trades': 'fitout', 'solar crew': 'solar', 'mechanical crew': 'mech', electricians: 'elec', riggers: 'rig' };
const PERMITS = { hot: ['Hot work', /hot work/i], confined: ['Confined space entry', /confined/i], height: ['Work at height', /height/i], excavation: ['Excavation', /excavat/i], lift: ['Lift plan', /lift plan/i] };
const OPEN = [3, 4, 4];   // a hazard a record leaves open, until the foreman rates it

const area = id => { let w = D.wbs.find(x => x.id === id); while (w && w.parent !== 'harbour-island') w = D.wbs.find(x => x.id === w.parent); return w?.name ?? '' };
const orgName = id => D.orgs.find(o => o.id === id)?.name ?? id;
const roleOf = name => { const c = D.contacts.find(x => x.name === name); return D.positions.find(p => p['held-by'] && p['held-by'] === c?.id)?.title ?? c?.role ?? '' };
const tower = s => (String(s).match(/\bT[1-5]\b/) ?? [])[0];

// one job's draft: its steps and hazards, the records that belong to them, its permits and holds, its firms and people
function draft(a) {
  const kind = a.id === TUBE ? 'ballast' : CREW[a.crew], work = WORK[kind];
  const steps = work.steps.map(([name, keys, match]) => ({ name, match, seen: [], hazards: keys.split(' ').map(k => ({ text: H[k][0], before: H[k][1], controls: H[k][2], after: H[k][3] })) }));
  // what the records say on this work: safety records that link it; hazard and near-miss reports about its tower or its component
  const wbsOf = f => f.about.map(x => D.components.find(c => c.name === kept.rows.elements.find(e => e.id === 'hi-' + x.element)?.element)?.wbs);
  const ours = f => (tower(a.name) && tower(f.location + ' ' + f.about.map(x => x.element.replace('tower-t', 'T')).join(' ')) === tower(a.name)) || wbsOf(f).includes(a.wbs);
  const records = [...D.safety.filter(s => links(s).includes(a.id)).map(s => ({ id: s.id, on: s.on, kind: s.kind, what: s.title.replace(new RegExp('^' + s.kind + ': ', 'i'), ''), open: s.status === 'Open', linked: true })),
    ...D.fieldReports.filter(f => /hazard|near-miss/.test(f.type) && ours(f)).map(f => ({ id: f.id, on: f.at.slice(0, 10), kind: f.type === 'hazard' ? 'Hazard' : 'Near miss', what: `${f.title}, ${f.location}`, open: f.type === 'hazard' })),
    ...D.lessons.filter(l => links(l).includes(a.id)).map(l => ({ id: l.id, kind: 'Lesson', what: `${l.title}. ${l.learned}`, linked: true }))];
  const also = [];
  for (const r of records) { const s = steps.find(s => s.match?.test(r.what));
    if (r.open && s) s.hazards.push({ text: r.what, id: r.id, before: OPEN, controls: [], after: `${r.kind}, ${dmy(r.on)}, open in the records.` });
    else if (s) s.seen.push(r); else if (r.linked) also.push(r); }
  const covers = p => p.status === 'Issued' && p.issued <= DAY && (!p.expires || p.expires >= DAY), recs = D.permits.filter(p => links(p).includes(a.id));
  const permits = [...work.permits.map(k => { const [name, re] = PERMITS[k], p = recs.find(p => re.test(p.title)); return { name, p, ok: !!p && covers(p) } }),
    ...recs.filter(p => !work.permits.some(k => PERMITS[k][1].test(p.title))).map(p => ({ name: p.title, p, ok: covers(p) }))];
  const holds = kept.open.filter(o => o.holds.includes(a.id));
  const held = [...permits.filter(p => !p.ok).map(p => `${p.p ? `${esc(p.name)} ${chip(p.p.id)} ${esc(p.p.status.toLowerCase())}` : `no ${esc(p.name.toLowerCase())} permit in the records`}`),
    ...holds.map(o => `${chip(o.id)} ${esc(o.status.toLowerCase())}${o.date ? ', due ' + dmy(o.date) : ''}`)];
  const firms = [...D.commitments.filter(c => c.vendor && links(c).includes(a.id)).map(c => [c.vendor, c.id]), ...D.interactions.filter(i => links(i).includes(a.id)).map(i => [i.org, i.id]),
    ...D.fleet.filter(f => f.kind === 'Crane' && links(f).includes(a.id)).map(f => [f.owner, f.id])].filter((f, i, all) => all.findIndex(g => g[0] === f[0]) === i);
  const foreman = D.positions.find(p => /^Foreman/.test(p.title) && p['held-by'] && p.title.includes(a.crew.split(' ')[0]));
  const people = [foreman ? { name: D.contacts.find(c => c.id === foreman['held-by'])?.name, role: foreman.title } : { name: 'Foreman', role: 'not named in the records' }, { name: a.owner, role: roleOf(a.owner) },
    ...D.contacts.filter(c => firms.some(f => f[0] === c.org) && !/account|sales|estimat/i.test(c.role)).map(c => ({ name: c.name, role: `${c.role}, ${orgName(c.org)}` }))].filter((p, i, all) => all.findIndex(q => q.name === p.name) === i);
  const inv = D.inventory.find(i => /elements 15/.test(i.title)), sub = D.submittals.find(s => /element 15/i.test(s.title));
  return { a, kind, work, steps, also, permits, holds, held, firms, people, area: area(a.wbs),
    title: kind === 'ballast' ? 'Element 15: enter the ballast tanks before it floats' : a.name,
    where: kind === 'ballast' && inv ? `Where: ${esc(inv.location.replace(/^Dry dock/, 'the dry dock'))} ${chip(inv.id)}; ${sub ? `element 15's watertightness test ${chip(sub.id)} is ${esc(sub.status.toLowerCase())}.` : ''}` : '',
    open: steps.reduce((n, s) => n + s.hazards.filter(h => !h.controls.length).length, 0) };
}
// the day's jobs: work with a crew, not done, under way or starting on the day; the confined-space job first
export const jobs = () => D.activities.filter(a => a.crew && CREW[a.crew] && a.pct < 100 && a.start <= DAY && a.finish >= DAY).map(draft)
  .sort((x, y) => (y.a.id === TUBE) - (x.a.id === TUBE) || x.title.localeCompare(y.title));

const index = h => h[0] * h[1] * h[2], pc = n => ((n - 1) / 124 * 100).toFixed(1);
const hazard = (h, j) => { const no = !h.controls.length, b = index(h.before), a = no ? b : index(h.after), ctl = h.controls.slice().sort((x, y) => x[0] - y[0]);
  return `<div class="hz${no ? ' no' : ''}"><p class="what">${esc(h.text)}${h.id ? ' ' + chip(h.id) : ''}</p>
    <p class="num"><b>${b}</b>${no ? '' : ` → <b>${a}</b>`}<small>${h.before.join('×')}${no ? '' : ' → ' + h.after.join('×')}</small></p>
    <div class="scale" role="img" aria-label="${no ? `${b} of 125, no control yet` : `${b} before controls, ${a} after, of 125`}">${no ? '' : `<s style="left:${pc(a)}%;width:${(pc(b) - pc(a)).toFixed(1)}%"></s><i class="a" style="left:${pc(a)}%"></i>`}<i class="b" style="left:${pc(b)}%"></i></div>
    <ul class="ctl">${no ? `<li><span class="k-chip late">No control yet</span><span>${esc(h.after)}</span></li>`
      : ctl.map(([l, t, o]) => `<li><span class="lv">${LEVELS[l]}</span><span>${esc(t)} <em>· ${esc(o === 'Area manager' ? `${o}, ${j.a.owner}` : o)}</em></span></li>`).join('')}</ul></div>` };
const seen = r => `<p class="seen"><b>Seen before</b> ${chip(r.id)} ${r.on ? dmy(r.on) + ', ' : ''}${esc(r.kind.toLowerCase())}: ${esc(r.what.replace(/^[A-Z](?=[a-z ])/, c => c.toLowerCase()))}</p>`;

export async function show() {
  const $ = s => document.querySelector(s);
  try {
    const all = jobs(), state = all.map(() => ({ signed: new Map(), extra: 0, log: [], text: '' }));
    let j, st;
    $('#day').innerHTML = `<b>${all.length}</b> jobs on the schedule for ${dmy(DAY)}: <b>${all.filter(j => j.held.length).length}</b> held by a permit or an open item, <b>${all.filter(j => j.open).length}</b> with a hazard that has no control yet.`;
    $('#job').innerHTML = all.map((j, i) => `<option value="${i}">${esc(j.title)}${j.held.length ? ' (held)' : ''}</option>`).join('');
    const sign = () => {
      const crew = [...st.signed.keys()].filter(n => /^Crew member/.test(n)).map(name => ({ name, role: 'Crew' }));
      $('#signers').innerHTML = [...j.people, ...crew].map(p => { const s = st.signed.get(p.name);
        return `<button type="button" class="k-btn${s?.stale ? ' stale' : ''}" data-name="${esc(p.name)}" aria-pressed="${!!s && !s.stale}">${esc(p.name)}<small>${s ? (s.stale ? 'Changed since: sign again' : 'Signed ' + s.at.slice(-5)) : esc(p.role)}</small></button>` }).join('')
        + '<button type="button" class="k-btn quiet" data-name="">Another crew member</button>';
      $('#count').innerHTML = `Signed on: <b>${[...st.signed.values()].filter(s => !s.stale).length}</b> of ${j.a.size}, the crew size in the schedule.`;
      $('#log').innerHTML = st.log.map(l => `<li>${esc(l)}</li>`).join('');
    };
    const render = () => {
      const i = +$('#job').value, a = (j = all[i]).a, hz = j.steps.flatMap(s => s.hazards), before = Math.max(...hz.map(h => index(h.before))), after = Math.max(...hz.map(h => index(h.controls.length ? h.after : h.before)));
      st = state[i];
      $('#head').innerHTML = `<p class="t">${esc(j.title)}</p>
        <p class="mut">${chip(a.id)} ${j.title !== a.name ? esc(a.name) + '; ' : ''}${esc(j.area)}; ${esc(a.crew)}, ${a.size}; ${a.pct}% done; owner ${esc(a.owner)}.</p>
        ${j.firms.length ? `<p class="mut">Firms: ${j.firms.map(([o, id]) => `${esc(orgName(o))} ${chip(id)}`).join(', ')}.</p>` : ''}${j.where ? `<p class="mut">${j.where}</p>` : ''}
        <p class="state${j.held.length ? ' held' : ''}">${j.held.length ? `<b>Held:</b> ${j.held.join('; ')}.` : '<b>Not held:</b> no permit missing, no open item holding it.'}</p>
        <p class="mut">${j.steps.length} steps, ${hz.length} hazards. Highest ${STKY} before controls <b>${before}</b>, after <b>${after}</b>.${j.open ? ` <b class="no">${j.open} with no control yet.</b>` : ''}</p>`;
      $('#steps').innerHTML = j.steps.map((s, n) => `<li class="step"><h3><span class="n">${n + 1}</span>${esc(s.name)}</h3>${s.hazards.map(h => hazard(h, j)).join('')}${s.seen.map(seen).join('')}</li>`).join('');
      $('#also').innerHTML = j.also.map(seen).join('');
      $('#permits').innerHTML = [...j.permits.map(p => `<li><b>${esc(p.name)}</b>${p.p ? `${chip(p.p.id)}<span class="mut">${p.p.issued ? `issued ${dmy(p.p.issued)}` : esc(p.p.status)}${p.p.expires ? `, to ${dmy(p.p.expires)}` : ''}</span>` : '<span class="mut">none in the records</span>'}${
          !p.ok ? '<span class="k-chip late">Holds the work</span>' : p.p.expires && p.p.expires < a.finish ? `<span class="k-chip risk">Expires ${dmy(p.p.expires)}</span>` : `<span class="k-chip met">Covers ${dmy(DAY)}</span>`}</li>`),
        ...j.holds.map(o => `<li><b>${esc(o.title)}</b>${chip(o.id)}<span class="mut">${esc(o.status)}${o.date ? ', due ' + dmy(o.date) : ''}</span><span class="k-chip late">Holds the work</span></li>`),
        ...(j.work.isolations ?? []).map(t => `<li><b>Isolation</b><span>${esc(t)}</span><span class="k-chip">Lock out before work</span></li>`)].join('') || '<li class="mut">No permit or isolation for this work.</li>';
      $('#edit').value = st.text;
      sign();
    };
    $('#signers').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      const name = b.dataset.name || `Crew member ${++st.extra}`, was = st.signed.get(name); if (was && !was.stale) return;
      st.signed.set(name, { at: now() }); st.log.push(`${now()} ${name} ${was ? 'signed again' : 'signed on'}`); sign();
      $(`#signers [data-name="${CSS.escape(b.dataset.name)}"]`)?.focus() });
    $('#edit').addEventListener('change', e => { if (e.target.value === st.text) return; st.text = e.target.value;
      const live = [...st.signed.values()].filter(s => !s.stale); live.forEach(s => s.stale = true);
      st.log.push(`${now()} The foreman changed the draft${live.length ? `: ${live.length} to sign again` : ''}`); sign() });
    $('#job').addEventListener('change', render);
    render();
  } catch (e) { $('#day').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
