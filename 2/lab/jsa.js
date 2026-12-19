// Tomorrow's JSA, a first cut for each job on Harbour Island's schedule: steps, hazards and controls are a template for each
// kind of work; the records (data.js, 4d-kept.js) add the rest. Sign-on lives in the page: nothing is saved.
import kept from './4d-kept.js';
import * as D from '../demo/data.js';
import { APPS } from '../demo/apps.js';

const DAY = new Date(Date.parse(D.TODAY) + 864e5).toISOString().slice(0, 10), TUBE = 'activity-hi-tunnel-tube';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dmy = d => d ? d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4) : '';
const now = () => `${dmy(DAY)} ${new Date().toTimeString().slice(0, 5)}`;
const links = r => String(r?.links ?? '').split(',').map(s => s.trim()).filter(Boolean), count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const DONE = /^(Closed|Done|Answered|Validated|Approved|Approved as noted|Rejected|Resolved|Issued|Met)$/;   // as late() in apps.js
const BYID = new Map(APPS.filter(app => app.data).flatMap(app => (D[app.data.replace(/-(\w)/g, (_, c) => c.toUpperCase())] ?? [])
  .map(r => [r.id, [app.data === 'activities' ? 'path' : app.id, r]])));   // every record by its id, with the app that opens it
const chip = id => {
  const [app, r] = BYID.get(id) ?? [], label = `<span>${esc(id)}</span>`, href = app && `../apps/${app}.html?show=${encodeURIComponent(id)}`;
  return app ? `<a class="id" href="${href}" title="${esc(r.title ?? r.name ?? id)}">${label}</a>` : `<span class="id">${label}</span>`;
};
const STKY = '<abbr title="things that can hurt you">STKY</abbr>';
const LEVELS = ['Eliminate', 'Substitute', 'Engineer', 'Administrate', '<abbr title="personal protective equipment">PPE</abbr>'];

// each hazard: what it is; its rating before and after controls (probability, severity, irreversibility, each 1 to 5);
// its controls (level in the hierarchy, what, who owns it); and a control still missing, with what the foreman fills in
const H = Object.fromEntries(Object.entries({
  flood: ['Water let into the tank while someone is inside', [3, 5, 5], [1, 5, 5],
    [[2, 'Blank flange on the inlet; valves double blocked', 'Marine engineer'], [3, 'Every valve and pump on the list locked and tagged', 'Foreman']]],
  gas: ['Too little oxygen, or a toxic gas, in the tank', [3, 5, 5], [1, 5, 4], [[0, 'Inspect by camera from the manhole where that will do', 'Foreman'],
    [2, 'Forced air all shift', 'Crew'], [3, 'Four-gas test before entry, then a monitor', 'Attendant'], [4, 'A personal gas monitor', 'Each entrant']]],
  ladder: ['Fall at the manhole ladder or on the wet tank floor', [3, 3, 3], [2, 3, 2], [[2, 'Ladder fixed at the top; lights in the tank', 'Crew'],
    [3, 'Three points of contact; tools lowered on a line', 'Each entrant'], [4, 'Non-slip boots', 'Each entrant']]],
  rescue: ['Someone hurt or overcome deep inside the tank', [2, 5, 5], [1, 5, 5], [[2, 'Tripod and winch over the manhole: rescue without entry', 'Crew'],
    [4, 'Harness on the winch line', 'Each entrant']], 'No standby rescue team named in the records.', 'Standby rescue team'],
  line: ['A hose or pump line under pressure whips or sprays', [3, 4, 3], [1, 4, 3], [[2, 'Whip checks on couplings; a relief valve on the pump', 'Crew'],
    [3, 'Pressure bled off before a coupling is touched or a blockage cleared', 'Foreman'], [4, 'Face shield', 'Each worker']]],
  left: ['Someone still inside when the tank is filled', [2, 5, 5], [1, 5, 5],
    [[3, 'Tag board at the manhole: each entrant tags in and out', 'Attendant'], [3, 'The permit signed closed before ballasting', 'Area manager']]],
  cave: ['The side of the excavation caves in', [3, 5, 5], [1, 5, 5], [[2, 'Shoring or a cut-back slope to the design', 'Temporary works engineer'],
    [3, 'Shoring checked each shift; spoil and plant kept back from the edge', 'Foreman']]],
  water: ['Groundwater floods the excavation', [2, 4, 4], [1, 4, 3],
    [[2, 'Dewatering pumps running, a standby pump on site', 'Crew'], [3, 'Ladders at both ends; everyone out if the water rises', 'Foreman']]],
  edge: ['Fall from an open edge or the form', [3, 5, 4], [1, 5, 4],
    [[2, 'Edge screens and guardrails up before work starts', 'Foreman'], [4, 'Harness tied off wherever a screen is open', 'Each worker']]],
  load: ['Struck by a load from the crane or the forks', [3, 4, 3], [1, 4, 3],
    [[3, 'Tag lines, a signaller, no one under a load', 'Signaller'], [4, 'Hard hat and high-visibility vest', 'Each worker']]],
  burn: ['Wet concrete burns the skin', [3, 2, 2], [2, 2, 1], [[4, 'Gloves, long sleeves, boots taped', 'Each worker']]],
  tip: ['The rig or crane tips on soft ground', [2, 5, 4], [1, 5, 4],
    [[2, 'Crane mats under the outriggers or tracks', 'Operator'], [3, 'Ground bearing checked against the lift plan', 'Lift engineer']]],
  dust: ['Silica dust from cutting or breaking concrete', [3, 3, 5], [1, 3, 5],
    [[1, 'Cut wet, not dry', 'Crew'], [2, 'Shroud and extraction on the tool', 'Crew'], [4, 'Fit-tested respirator', 'Each worker']]],
  fire: ['Fire or fumes from welding, cutting or brazing', [2, 5, 4], [1, 5, 4], [[2, 'Fume extraction and fire blankets at the work', 'Crew'],
    [3, 'A fire watch during the work and 60 minutes after', 'Foreman'], [4, 'Welding gear and fire-resistant clothing', 'Each worker']]],
  noise: ['Noise from driving piles', [4, 2, 5], [2, 2, 5], [[2, 'Shroud on the hammer', 'Operator'], [4, 'Hearing protection in the zone', 'Each worker']]],
  cut: ['Hands caught or cut', [3, 2, 2], [2, 2, 1], [[4, 'Cut-resistant gloves', 'Each worker']]],
  wind: ['Wind catches a unit on the hoist', [3, 4, 3], [1, 4, 3], [[3, 'No hoisting over the wind limit', 'Foreman'], [3, 'Tag lines on every unit', 'Crew']]],
  lake: ['Fall into the lake from the pontoon or the boat', [2, 5, 5], [1, 5, 3],
    [[2, 'Guardrails and gangway chains in place', 'Foreman'], [4, 'Life jacket on over the water', 'Each worker']]],
  struck: ['Struck by a truck or plant on the haul roads or in the tube', [2, 5, 4], [1, 5, 4],
    [[3, 'Keep to the marked route; a spotter for reversing plant', 'Crew'], [4, 'High-visibility vest; a cap lamp in the tube', 'Each worker']]],
  shock: ['Electric shock or arc flash', [2, 5, 5], [1, 5, 5], [[0, 'Work dead: isolate, test', 'Electrician'], [4, 'Arc-rated gear to test', 'Electrician']]],
  strain: ['Strain from carrying heavy loads', [3, 2, 3], [2, 2, 2], [[2, 'Trolleys and lifting aids', 'Foreman'], [3, 'Two people over 23 kg', 'Crew']]],
  cable: ['Outriggers over the lake cable', [2, 5, 5], [1, 5, 5],
    [[2, 'Crane mats spread the load off the route', 'Operator'], [3, 'Cable route marked before the outriggers go down', 'Superintendent']]],
  tank: ['Fall into an open tank', [2, 5, 4], [1, 5, 4], [[2, 'Guardrails round open tanks', 'Foreman'], [4, 'Harness where a rail is off', 'Each worker']]],
  air: ['Poor air in the tube', [2, 4, 4], [1, 4, 4], [[2, 'Ventilation running', 'Crew'], [3, 'Gas monitor at the work face', 'Foreman']]],
  trip: ['Slips and trips on stairs and cluttered floors', [3, 3, 2], [2, 3, 2],
    [[2, 'Temporary lighting on every stair', 'Electrician'], [3, 'Clear the floor at the end of each task', 'Crew']]],
}).map(([key, [text, before, after, controls, missing, ask]]) => [key, { text, before, after, controls, missing, ask }]));

// each kind of work: its steps (a name, its hazards, what a record must say to belong to the step), permits, isolations, team
const POUR = [['Land rebar and formwork', 'load cut', /rebar|forks/i], ['Pour and vibrate the concrete', 'line burn'],
  ['Work at the open edge and the formwork', 'edge', /screen|edge|jump/i]];
const WORK = {
  ballast: { team: 4, permits: ['confined'], isolations: ['Ballast pumps and inlet valves, locked, tagged and tried'], steps: [
    ['Isolate the ballast pumps and valves', 'flood', /valve|pump/i], ['Test the air and ventilate', 'gas'], ['Enter and inspect the tanks', 'ladder rescue'],
    ['Connect and test the ballast hoses on deck', 'line', /hose/i], ['Close out: locks off, headcount, permit closed', 'left']] },
  pour: { permits: ['height', 'lift'], steps: POUR },
  dig: { permits: ['excavation', 'height', 'lift'], steps: [['Dig, shore and dewater the box', 'cave water', /shor|excavat|dewater/i], ...POUR] },
  pile: { permits: ['lift'], steps: [['Set up the rig', 'tip'], ['Drive the piles', 'noise load'], ['Cut off the pile heads', 'dust', /cut-off/i]] },
  glaze: { permits: ['height', 'lift'], steps: [['Hoist the curtain wall units', 'load wind'], ['Fix the units at the slab edge', 'edge', /shim|edge/i]] },
  fitout: { permits: ['hot'], steps: [['Move materials up the building', 'strain'], ['Cut, braze and fix', 'dust cut fire'],
    ['Use the stairs and floors', 'trip', /stair|handrail|landing/i]] },
  marine: { permits: ['lift'], steps: [['Work from the pontoon and the boat', 'lake', /gangway|pontoon|chain/i], ['Lift the fenders into place', 'load']] },
  tunnel: { permits: ['hot'], steps: [['Travel and work in the tube', 'air struck'], ['Weld the door frames', 'fire'], ['Grout and seal the joint', 'line']] },
  survey: { permits: [], steps: [['Walk the settlement points', 'struck']] },
  solar: { permits: [], isolations: ['Strings left open at the combiner box until checked'],
    steps: [['Drive the racking piles', 'noise'], ['Fix the modules to the racking', 'strain cut', /rail|racking/i], ['Plug in the strings', 'shock']] },
  mech: { permits: ['lift'], isolations: ['Blower power locked out'],
    steps: [['Lift the cassettes into the tanks', 'load tank', /tank|cassette/i], ['Fit the blowers and pipework', 'cut']] },
  elec: { permits: [], isolations: ['The panel worked on, locked out and tested dead'],
    steps: [['Isolate and test dead', 'shock'], ['Pull and terminate the cable', 'strain']] },
  rig: { permits: ['lift'], steps: [['Set the crane and lift the trailer', 'cable tip load', /lift|cable/i], ['Set the stair and ramp', 'edge']] },
};
const CREW = { 'concrete crew': 'pour', 'marine crew': 'marine', 'piling crew': 'pile', 'tunnel crew': 'tunnel', 'survey crew': 'survey',
  glaziers: 'glaze', 'glaziers and finishing trades': 'glaze', 'building trades': 'fitout', 'finishing trades': 'fitout',
  'solar crew': 'solar', 'mechanical crew': 'mech', electricians: 'elec', riggers: 'rig' };
const PERMITS = { hot: ['Hot work', /hot work/i], confined: ['Confined space entry', /confined/i], height: ['Work at height', /height/i],
  excavation: ['Excavation', /excavat/i], lift: ['Lift plan', /lift plan/i] };

const wbs = id => D.wbs.find(x => x.id === id), area = id => { let w = wbs(id); while (w && w.parent !== 'harbour-island') w = wbs(w.parent); return w?.name };
const roleOf = name => { const c = D.contacts.find(x => x.name === name); return (c && D.positions.find(p => p['held-by'] === c.id)?.title) ?? c?.role ?? '' };
const tower = s => (String(s).match(/\bT[1-5]\b/) ?? [])[0];
const covers = p => p.status === 'Issued' && p.issued <= DAY && (!p.expires || p.expires >= DAY);
const workPermit = p => Object.values(PERMITS).some(([, re]) => re.test(p.title));
const index = h => h[0] * h[1] * h[2], at = n => ((n - 1) / 124 * 100).toFixed(1);
const live = (j, h) => !!h.missing && !j.st.fix[h.key]?.trim();   // a hazard with no control yet: the only red

// what the records say on a job: safety records that link it, safety lessons, hazard and near-miss reports on its tower or component
function records(a) {
  const component = f => f.about.map(x => D.components.find(c => c.name === kept.rows.elements.find(e => e.id === 'hi-' + x.element)?.element)?.wbs);
  const place = f => tower(f.location + ' ' + f.about.map(x => x.element.replace('tower-t', 'T')).join(' '));
  const ours = f => (tower(a.name) && place(f) === tower(a.name)) || component(f).includes(a.wbs);
  return [...D.safety.filter(s => links(s).includes(a.id)).map(s => ({ id: s.id, on: s.on, kind: s.kind,
      what: s.title.replace(new RegExp('^' + s.kind + ': ', 'i'), ''), open: s.status === 'Open' })),
    ...D.fieldReports.filter(f => /hazard|near-miss/.test(f.type) && ours(f)).map(f => ({ id: f.id, on: f.at.slice(0, 10),
      kind: f.type === 'hazard' ? 'Hazard' : 'Near miss', what: `${f.title}, ${f.location}`, open: f.type === 'hazard' })),
    ...D.lessons.filter(l => l.category === 'Safety' && links(l).includes(a.id)).map(l => ({ id: l.id, kind: 'Lesson', what: `${l.title}. ${l.learned}` }))];
}
// where element 15 is (the dry dock it is cast in, where its gaskets are held), its test, an action due before it floats
function where() {
  const cast = D.activities.find(x => /dry dock/i.test(x.name)), inv = D.inventory.find(i => /elements 15/.test(i.title));
  const sub = D.submittals.find(s => /element 15/i.test(s.title)), act = D.actions.find(x => /element 15 floats/i.test(x.title) && !DONE.test(x.status));
  return [cast && `Where: ${esc((inv?.location ?? 'the dry dock').replace(/^Dry dock/, 'the dry dock'))} ${chip(cast.id)} ${inv ? chip(inv.id) : ''}`,
    sub && `its watertightness test ${chip(sub.id)} is ${esc(sub.status.toLowerCase())}`,
    act && `an action to close before it floats ${chip(act.id)}, due ${dmy(act.due)}, ${esc(act.status.toLowerCase())}`].filter(Boolean).join('; ') + '.';
}
// one job's draft: its steps and hazards, the records that belong to them, its permits and open items, who signs: the foreman
// (named in the records, or typed in) and the area manager, who reviews; the crew type their own names
function draft(a) {
  const kind = a.id === TUBE ? 'ballast' : /cut-and-cover|excavat/i.test(a.name) ? 'dig' : CREW[a.crew], work = WORK[kind];
  const steps = work.steps.map(([name, keys, match]) => ({ name, match, seen: [], hazards: keys.split(' ').map(k => ({ ...H[k] })) }));
  for (const r of records(a)) {
    const step = steps.find(s => s.match?.test(r.what)), like = step?.hazards.reduce((x, y) => index(y.before) > index(x.before) ? y : x);
    // a hazard a record leaves open rates as the step's worst hazard, at probability 3 or more
    if (r.open && step) step.hazards.push({ text: r.what, id: r.id, before: [Math.max(3, like.before[0]), ...like.before.slice(1)],
      after: like.after, controls: [], missing: `${r.kind}, ${dmy(r.on)}, open in the records.`, ask: 'Control, and who owns it' });
    else if (step) step.seen.push(r);
  }
  const linked = D.permits.filter(p => links(p).includes(a.id));
  const permits = work.permits.map(k => { const [name, re] = PERMITS[k], p = linked.find(p => re.test(p.title)); return { name, p, ok: !!p && covers(p) } });
  const items = kept.open.filter(o => o.holds.includes(a.id) && !DONE.test(o.status)).map(o => ({ ...o, due: !!o.date && o.date <= DAY }));
  const held = [...permits.filter(p => !p.ok).map(p => p.p ? `${p.name} ${chip(p.p.id)} ${esc(p.p.status.toLowerCase())}`
    : `no ${p.name.toLowerCase()} permit in the records`), ...items.filter(o => o.due).map(o => `${chip(o.id)} due ${dmy(o.date)}`)];
  const position = D.positions.find(p => /^Foreman/.test(p.title) && p['held-by'] && p.title.includes(a.crew.split(' ')[0]));
  const people = [{ key: 'foreman', name: D.contacts.find(c => c.id === position?.['held-by'])?.name ?? '', role: position?.title ?? 'Foreman' },
    { key: a.owner, name: a.owner, role: `Reviews: ${roleOf(a.owner)}`, review: true }];
  const hazards = steps.flatMap(s => s.hazards); hazards.forEach((h, n) => h.key = String(n));
  return { a, kind, work, steps, permits, approvals: linked.filter(p => !workPermit(p)), items, held, hazards, people, area: area(a.wbs),
    team: work.team ?? Math.min(a.size, 10), crew: work.team ? 'the entry team (assumed)' : a.size > 10 ? 'a task crew (assumed)' : 'the crew in the schedule',
    where: kind === 'ballast' ? where() : '', title: kind === 'ballast' ? 'Element 15: enter the ballast tanks before it floats' : a.name,
    st: { signed: new Map(), log: [], text: '', foreman: '', fix: {} } };
}
// the day's jobs: work with a crew, not done, under way or starting on the day; the confined-space job first
export const jobs = () => D.activities.filter(a => a.crew && CREW[a.crew] && a.pct < 100 && a.start <= DAY && a.finish >= DAY).map(draft)
  .sort((x, y) => (y.a.id === TUBE) - (x.a.id === TUBE) || x.title.localeCompare(y.title));

const level = ([l, text, owner]) => `<li><span class="lv">${LEVELS[l]}</span><span>${esc(text)} <em>· ${esc(owner)}</em></span></li>`;
// a hazard, rated before and after its controls (in hierarchy order); red, with no after, while a control is missing (class no)
function hazard(h, j) {
  const b = index(h.before), a = index(h.after), ctl = h.controls.slice().sort((x, y) => x[0] - y[0]).map(level).join('');
  const field = `<label class="k-field fix"><span>${esc(h.ask)}</span><input class="k-input" data-fix="${h.key}" value="${esc(j.st.fix[h.key])}"></label>`;
  const gap = h.missing ? `<li>${tag('late', 'Missing')}${tag('fixed', 'Added')}<span>${esc(h.missing)}${field}</span></li>` : '';
  return `<div class="hz${live(j, h) ? ' no' : ''}"><p class="what">${esc(h.text)}${h.id ? ' ' + chip(h.id) : ''}</p>`
    + `<p class="num"><b>${b}</b><i> → <b>${a}</b></i><small>${h.before.join('×')}<i> → ${h.after.join('×')}</i></small></p>`
    + `<div class="scale" aria-hidden="true"><s style="left:${at(a)}%;width:${(at(b) - at(a)).toFixed(1)}%"></s><i class="a" style="left:${at(a)}%"></i>`
    + `<i class="b" style="left:${at(b)}%"></i></div><ul class="ctl">${ctl}${gap}</ul></div>`;
}
const seen = r => `<p class="seen"><b>Seen before</b> ${chip(r.id)} ${r.on ? dmy(r.on) + ', ' : ''}${esc(r.kind.toLowerCase())}: ${esc(r.what)}</p>`;
const tag = (tone, text) => `<span class="k-chip${tone ? ' ' + tone : ''}">${esc(text)}</span>`;
const row = (name, id, note, chips = '') => `<li><b>${esc(name)}</b>${id ? chip(id) : ''}<span class="mut">${note}</span>${chips}</li>`;
const span = p => [p.issued && `issued ${dmy(p.issued)}`, p.expires && `to ${dmy(p.expires)}`].filter(Boolean).join(', ') || esc(p.status);
// the job's permits (holding it, expiring or covering the day), other approvals, open items on the work, isolations
function rows(j) {
  const holds = tag('late', 'Holds the work'), permit = p => !p.p ? row(p.name, '', 'none in the records', holds) : row(p.name, p.p.id, span(p.p),
    !p.ok ? holds : p.p.expires && p.p.expires < j.a.finish ? tag('risk', `Expires ${dmy(p.p.expires)}`) : tag('met', `Covers ${dmy(DAY)}`));
  const item = o => row(o.title, o.id, `${esc(o.status)}${o.date ? ', due ' + dmy(o.date) : ''}`, o.due ? holds : tag('risk', 'Open item'));
  return [...j.permits.map(permit), ...j.approvals.map(p => row('Project approval', p.id, `${esc(p.title.split(':')[0])}, ${span(p)}; not a work permit`)),
    ...j.items.map(item), ...(j.work.isolations ?? []).map(t => row('Isolation', '', esc(t), tag('', 'Lock out before work')))].join('');
}

export async function show() {
  const $ = s => document.querySelector(s);
  try {
    [['.day', DAY], ['.today', D.TODAY]].forEach(([css, d]) => document.querySelectorAll(css).forEach(e => e.textContent = dmy(d)));
    const all = jobs(), n = f => all.filter(f).length; let j, st;
    const summary = () => $('#day').innerHTML = [[all.length, '# jobs on the schedule'], [n(j => j.permits.some(p => !p.ok)), D.permits.some(workPermit)
      ? '# held: a work permit missing or not covering the day' : 'The records hold no work permits yet, so the # jobs that need one are held'],
      [n(j => j.items.some(o => o.due)), '# held: an open item due by then'],
      [n(j => j.items.length), '# with an open item on the work'], [n(j => j.hazards.some(h => live(j, h))), '# with a hazard not yet under control']]
      .filter(([c]) => c).map(([c, t]) => `<p>${t.replace('#', `<b>${c}</b>`)}.</p>`).join('');   // a count of zero is left out
    const head = () => {
      const a = j.a, open = j.hazards.filter(h => live(j, h)).length, high = f => `<b>${Math.max(...j.hazards.map(f))}</b>`;
      $('#head').innerHTML = [`<p class="t">${esc(j.title)}</p>`,
        `<p class="mut">${chip(a.id)} ${j.title !== a.name ? esc(a.name) + '; ' : ''}${esc(j.area)}; `
        + `${esc(a.crew)}, ${a.size}; ${a.pct}% done; owner ${esc(a.owner)}.</p>`,
        j.where && `<p class="mut">${j.where}</p>`, `<p class="state${j.held.length ? ' held' : ''}">${j.held.length ? `<b>Held:</b> ${j.held.join('; ')}.`
          : `<b>Not held:</b> no permit missing, no open item due by ${dmy(DAY)}.`}</p>`,
        `<p class="mut">${count(j.steps.length, 'step')}, ${count(j.hazards.length, 'hazard')}. Highest ${STKY} before controls ${high(h => index(h.before))}, `
        + `after ${high(h => index(live(j, h) ? h.before : h.after))}.${open ? ` <b class="no">${open} not yet under control.</b>` : ''}</p>`].join('');
    };
    $('#job').innerHTML = all.map((j, i) => `<option value="${i}">${esc(j.title)}${j.held.length ? ' (held)' : ''}</option>`).join('');
    // the sign-on buttons; a tapped one keeps the focus
    const paint = () => {
      const typed = st.foreman.trim(), had = document.activeElement?.dataset?.key;
      const crew = [...st.signed].filter(([k]) => k.startsWith('crew ')).map(([key, s]) => ({ key, name: s.name, role: 'Crew' }));
      $('#signers').innerHTML = [...j.people, ...crew].map(p => {
        const s = st.signed.get(p.key), unnamed = p.key === 'foreman' && !p.name, name = s?.name ?? (unnamed ? typed || 'Foreman' : p.name);
        const note = s ? (s.stale ? 'Changed: sign again' : `${p.review ? 'Reviewed' : 'Signed'} ${s.at}`) : unnamed && !typed ? 'Type the name above' : p.role;
        return `<button type="button" class="k-btn${s?.stale ? ' stale' : ''}" aria-pressed="${!!s && !s.stale}" data-key="${esc(p.key)}">`
          + `<span>${esc(name)}</span><small>${esc(note)}</small></button>`;
      }).join('');
      if (had) $(`#signers [data-key="${CSS.escape(had)}"]`)?.focus();
      const signed = [...st.signed.values()].filter(s => !s.stale && !s.review).length;
      $('#count').innerHTML = `Signed on: <b>${signed}</b> of ${j.team}, ${j.crew}.${signed > j.team ? ` ${signed - j.team} more than planned.` : ''}`;
      $('#log').innerHTML = st.log.map(l => `<li>${esc(l)}</li>`).join('');
    };
    const render = () => {
      j = all[+$('#job').value]; st = j.st; head();
      $('#steps').innerHTML = j.steps.map((s, i) => `<li class="step"><h3><span class="n">${i + 1}</span>${esc(s.name)}</h3>`
        + `${s.hazards.map(h => hazard(h, j)).join('')}${s.seen.map(seen).join('')}</li>`).join('');
      $('#permits').innerHTML = rows(j) || '<li class="mut">No permit, open item or isolation for this work.</li>';
      $('#edit').value = st.text; $('#fore').value = st.foreman; $('#fore-field').hidden = !!j.people[0].name; $('#crew').value = '';
      paint();
    };
    const sign = (key, name, review) => {
      const was = st.signed.get(key), at = now(); if (was && !was.stale) return;
      st.signed.set(key, { at, name, review }); st.log.push(`${at} ${name} ${review ? 'reviewed the draft' : was ? 'signed again' : 'signed on'}`); paint();
    };
    $('#signers').addEventListener('click', e => {
      const b = e.target.closest('button'), p = b && j.people.find(p => p.key === b.dataset.key); if (!b) return;
      if (!p) return sign(b.dataset.key, st.signed.get(b.dataset.key).name);   // a crew member signing again
      if (p.key === 'foreman' && !p.name && !st.foreman.trim()) return $('#fore').focus();
      sign(p.key, p.name || st.foreman.trim(), p.review);
    });
    $('#join').addEventListener('submit', e => {
      e.preventDefault(); const name = $('#crew').value.trim();
      if (name) { sign('crew ' + name, name); $('#crew').value = '' } else $('#crew').focus();
    });
    // an edit, to the changes or a missing control, marks every signature stale
    $('.cols').addEventListener('input', e => {
      const fix = e.target.dataset.fix, hz = e.target.closest('.hz');
      if (fix) { st.fix[fix] = e.target.value; hz.classList.toggle('no', live(j, j.hazards[fix])); head(); summary() }
      else if (e.target.id === 'edit') st.text = e.target.value; else return;
      const fresh = [...st.signed.values()].filter(s => !s.stale); if (!fresh.length) return; fresh.forEach(s => s.stale = true);
      st.log.push(`${now()} The foreman ${fix ? 'added a control' : 'changed the draft'}: ${fresh.length} to sign again`); paint();
    });
    $('#fore').addEventListener('input', e => { st.foreman = e.target.value; paint() });
    $('#job').addEventListener('change', render); summary(); render();
  } catch (e) { $('#day').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
