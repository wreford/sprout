// Tomorrow's JSA, a first cut for each job on Harbour Island's schedule: steps, hazards and controls are a template for each
// kind of work; the records (data.js, 4d-kept.js) add the rest. Sign-on lives in the page: nothing is saved.
import kept from './4d-kept.js';
import * as D from '../demo/data.js';
import { APPS } from '../demo/apps.js';

const DAY = new Date(Date.parse(D.TODAY) + 864e5).toISOString().slice(0, 10), TUBE = 'activity-hi-tunnel-tube';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dmy = d => d ? d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4) : '';
const now = () => `${dmy(DAY)} ${new Date().toTimeString().slice(0, 5)}`;
const links = r => String(r?.links ?? '').split(',').map(s => s.trim()).filter(Boolean);
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const DONE = /^(Closed|Done|Answered|Validated|Approved|Approved as noted|Rejected|Resolved|Issued|Met)$/;   // as late() in apps.js
const KINDS = { activities: D.activities, permits: D.permits, safety: D.safety, 'field-reports': D.fieldReports, lessons: D.lessons,
  commitments: D.commitments, inventory: D.inventory, submittals: D.submittals, rfis: D.rfis, packages: D.packages, interactions: D.interactions, fleet: D.fleet };
// a record's id as a chip that opens it in its app (an activity in PATH)
const chip = id => {
  const kind = Object.keys(KINDS).find(k => KINDS[k].some(r => r.id === id)), r = kind && KINDS[kind].find(x => x.id === id);
  const app = kind === 'activities' ? 'path' : APPS.find(a => a.data === kind)?.id, label = `<span>${esc(id)}</span>`;
  if (!app) return `<span class="id">${label}</span>`;
  return `<a class="id" href="../apps/${app}.html?show=${encodeURIComponent(id)}" title="${esc(r.title ?? r.name ?? id)}">${label}</a>`;
};
const STKY = '<abbr title="things that can hurt you">STKY</abbr>';
const LEVELS = ['Eliminate', 'Substitute', 'Engineer', 'Administrate', '<abbr title="personal protective equipment">PPE</abbr>'];

// each hazard: what it is; its rating before and after controls (probability, severity, reversibility, each 1 to 5);
// its controls (level in the hierarchy, what, who owns it); and a control still missing, where one is
const H = Object.fromEntries(Object.entries({
  flood: ['Water let into the tank while someone is inside', [3, 5, 5], [1, 5, 5],
    [[2, 'Blank flange on the inlet; valves double blocked', 'Marine engineer'], [3, 'Each valve and pump on the isolation list locked and tagged', 'Foreman']]],
  gas: ['Too little oxygen, or a toxic gas, in the tank', [3, 5, 5], [1, 5, 4], [[0, 'Inspect by camera from the manhole where that will do', 'Foreman'],
    [2, 'Forced air all shift', 'Crew'], [3, 'Four-gas test before entry, a monitor running after', 'Attendant'], [4, 'A gas monitor on each entrant', 'Each entrant']]],
  ladder: ['Fall at the manhole ladder or on the wet tank floor', [3, 3, 3], [2, 3, 2], [[2, 'Ladder fixed at the top; lights in the tank', 'Crew'],
    [3, 'Three points of contact; tools lowered on a line', 'Each entrant'], [4, 'Non-slip boots', 'Each entrant']]],
  rescue: ['Someone hurt or overcome inside, far from the manhole', [2, 5, 5], null, [[2, 'Tripod and winch over the manhole: rescue without entry', 'Crew'],
    [4, 'Harness on the winch line', 'Each entrant']], 'No standby rescue team named in the records: the foreman names one.'],
  hose: ['A hose under pressure lets go and whips', [3, 4, 3], [1, 4, 3],
    [[2, 'Whip checks on every coupling', 'Crew'], [3, 'Pressure bled off before a coupling is touched', 'Foreman']]],
  left: ['Someone still inside when the tank is filled', [2, 5, 5], [1, 5, 5],
    [[3, 'Tag board at the manhole: each entrant tags in and out', 'Attendant'], [3, 'The permit signed closed before ballasting', 'Area manager']]],
  edge: ['Fall from an open edge or the form', [3, 5, 4], [1, 5, 4],
    [[2, 'Edge screens and guardrails up before work starts', 'Foreman'], [4, 'Harness tied off wherever a screen is open', 'Each worker']]],
  load: ['Struck by a load from the crane or the forks', [3, 4, 3], [1, 4, 3],
    [[3, 'Tag lines, a signaller, no one under a load', 'Signaller'], [4, 'Hard hat and high-visibility vest', 'Each worker']]],
  pump: ['The pump line whips or bursts', [2, 4, 3], [1, 4, 3],
    [[2, 'Clamps and whip checks on the line', 'Pump operator'], [3, 'Clear a blockage only with the pressure off', 'Pump operator']]],
  burn: ['Wet concrete burns the skin', [3, 2, 2], [2, 2, 1], [[4, 'Gloves, long sleeves, boots taped', 'Each worker']]],
  tip: ['The rig or crane tips on soft ground', [2, 5, 4], [1, 5, 4],
    [[2, 'Crane mats under the outriggers or tracks', 'Operator'], [3, 'Ground bearing checked against the lift plan', 'Lift engineer']]],
  dust: ['Silica dust from cutting or breaking concrete', [3, 3, 5], [1, 3, 5],
    [[1, 'Cut wet, not dry', 'Crew'], [2, 'Shroud and extraction on the tool', 'Crew'], [4, 'Fit-tested respirator', 'Each worker']]],
  fire: ['Fire or fumes from welding, cutting or brazing', [2, 5, 4], [1, 5, 4], [[2, 'Fume extraction and fire blankets at the work', 'Crew'],
    [3, 'A fire watch during the work and 60 minutes after', 'Foreman'], [4, 'Welding gear and fire-resistant clothing', 'Each worker']]],
  noise: ['Noise from driving piles', [4, 2, 5], [2, 2, 5], [[2, 'Shroud on the hammer', 'Operator'], [4, 'Hearing protection in the marked zone', 'Each worker']]],
  cut: ['Hands caught or cut', [3, 2, 2], [2, 2, 1], [[4, 'Cut-resistant gloves', 'Each worker']]],
  wind: ['Wind catches a unit on the hoist', [3, 4, 3], [1, 4, 3], [[3, 'No hoisting above the lift plan wind limit', 'Foreman'], [3, 'Tag lines on every unit', 'Crew']]],
  lake: ['Fall into the lake from the pontoon or the boat', [2, 5, 5], [1, 5, 3],
    [[2, 'Guardrails and gangway chains in place', 'Foreman'], [4, 'Life jacket on over the water', 'Each worker']]],
  traffic: ['Struck by a truck or plant on the haul roads', [2, 5, 4], [1, 5, 4],
    [[3, 'Walk the marked route; a spotter for reversing plant', 'Crew'], [4, 'High-visibility vest', 'Each worker']]],
  plant: ['Struck by plant moving in the tube', [2, 5, 4], [1, 5, 4],
    [[3, 'Keep to the marked walkway; a spotter for reversing plant', 'Crew'], [4, 'High-visibility vest and a cap lamp', 'Each worker']]],
  shock: ['Electric shock or arc flash', [2, 5, 5], [1, 5, 5], [[0, 'Work dead: isolate and test first', 'Electrician'], [4, 'Arc-rated gear for the test', 'Electrician']]],
  strain: ['Strain from carrying panels, cable or modules', [3, 2, 3], [2, 2, 2],
    [[2, 'Trolleys and lifting aids', 'Foreman'], [3, 'Two people for anything over 23 kg', 'Crew']]],
  cable: ['Outriggers over the lake cable', [2, 5, 5], [1, 5, 5],
    [[2, 'Crane mats spread the load off the route', 'Operator'], [3, 'Cable route marked before the outriggers go down', 'Superintendent']]],
  tank: ['Fall into an open process tank', [2, 5, 4], [1, 5, 4], [[2, 'Guardrails round every open tank', 'Foreman'], [4, 'Harness where a rail is off', 'Each worker']]],
  grout: ['Grout under pressure sprays the face', [2, 3, 3], [1, 3, 2], [[2, 'Relief valve on the grout pump', 'Crew'], [4, 'Face shield', 'Each worker']]],
  air: ['Poor air in the tube', [2, 4, 4], [1, 4, 4], [[2, 'Ventilation running', 'Crew'], [3, 'Gas monitor at the work face', 'Foreman']]],
  trip: ['Slips and trips on stairs and cluttered floors', [3, 3, 2], [2, 3, 2],
    [[2, 'Temporary lighting on every stair', 'Electrician'], [3, 'Clear the floor at the end of each task', 'Crew']]],
}).map(([key, [text, before, after, controls, missing]]) => [key, { text, before, after, controls, missing }]));

// each kind of work: its steps (a name, its hazards, what a record must say to belong to the step), permits, isolations;
// team is the people on the job where it is fewer than the activity's crew
const WORK = {
  ballast: { team: 4, permits: ['confined'], isolations: ['Ballast pumps and inlet valves, locked, tagged and tried'], steps: [
    ['Isolate the ballast pumps and valves', 'flood', /valve|pump/i], ['Test the air and ventilate', 'gas'], ['Enter and inspect the tanks', 'ladder rescue'],
    ['Connect and test the ballast hoses on deck', 'hose', /hose/i], ['Close out: locks off, headcount, permit closed', 'left']] },
  pour: { permits: ['height', 'lift'], steps: [['Land rebar and formwork', 'load cut', /rebar|forks/i], ['Pour and vibrate the concrete', 'pump burn'],
    ['Work at the open edge and the formwork', 'edge', /screen|edge|jump/i]] },
  pile: { permits: ['lift'], steps: [['Set up the rig on the platform', 'tip'], ['Drive the piles', 'noise load'], ['Cut off the pile heads', 'dust', /cut-off/i]] },
  glaze: { permits: ['height', 'lift'], steps: [['Hoist the curtain wall units', 'load wind'], ['Fix the units at the slab edge', 'edge', /shim|edge/i]] },
  fitout: { permits: ['hot'], steps: [['Move materials up the building', 'strain'], ['Cut, braze and fix', 'dust cut fire'],
    ['Use the stairs and floors', 'trip', /stair|handrail|landing/i]] },
  marine: { permits: ['lift'], steps: [['Work from the pontoon and the boat', 'lake', /gangway|pontoon|chain/i], ['Lift the fenders into place', 'load']] },
  tunnel: { permits: ['hot'], steps: [['Travel and work in the tube', 'air plant'], ['Weld the passage door frames', 'fire'], ['Grout and seal the joint', 'grout']] },
  survey: { permits: [], steps: [['Walk the settlement points', 'traffic']] },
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
const OPEN = [3, 4, 4];   // a hazard a record leaves open, until the foreman rates it

const area = id => { let w = D.wbs.find(x => x.id === id); while (w && w.parent !== 'harbour-island') w = D.wbs.find(x => x.id === w.parent); return w?.name ?? '' };
const orgName = id => D.orgs.find(o => o.id === id)?.name ?? id;
const roleOf = name => { const c = D.contacts.find(x => x.name === name); return D.positions.find(p => p['held-by'] && p['held-by'] === c?.id)?.title ?? c?.role ?? '' };
const tower = s => (String(s).match(/\bT[1-5]\b/) ?? [])[0];
const covers = p => p.status === 'Issued' && p.issued <= DAY && (!p.expires || p.expires >= DAY);
const workPermit = p => Object.values(PERMITS).some(([, re]) => re.test(p.title));

// what the records say on a job: safety records that link it, safety lessons, hazard and near-miss reports on its tower or component
function records(a) {
  const component = f => f.about.map(x => D.components.find(c => c.name === kept.rows.elements.find(e => e.id === 'hi-' + x.element)?.element)?.wbs);
  const place = f => tower(f.location + ' ' + f.about.map(x => x.element.replace('tower-t', 'T')).join(' '));
  const ours = f => (tower(a.name) && place(f) === tower(a.name)) || component(f).includes(a.wbs);
  return [...D.safety.filter(s => links(s).includes(a.id)).map(s => ({ id: s.id, on: s.on, kind: s.kind, linked: true,
      what: s.title.replace(new RegExp('^' + s.kind + ': ', 'i'), ''), open: s.status === 'Open' })),
    ...D.fieldReports.filter(f => /hazard|near-miss/.test(f.type) && ours(f)).map(f => ({ id: f.id, on: f.at.slice(0, 10),
      kind: f.type === 'hazard' ? 'Hazard' : 'Near miss', what: `${f.title}, ${f.location}`, open: f.type === 'hazard' })),
    ...D.lessons.filter(l => l.category === 'Safety' && links(l).includes(a.id))
      .map(l => ({ id: l.id, kind: 'Lesson', what: `${l.title}. ${l.learned}`, linked: true }))];
}
// who signs: the foreman (named in the records, or typed in), the firms' people on site, and the area manager, who reviews
function people(a, firms) {
  const position = D.positions.find(p => /^Foreman/.test(p.title) && p['held-by'] && p.title.includes(a.crew.split(' ')[0]));
  const foreman = position && D.contacts.find(c => c.id === position['held-by']);
  const site = D.contacts.filter(c => c !== foreman && firms.some(f => f[0] === c.org) && /foreman|superintendent|supervisor|operator/i.test(c.role));
  return [{ key: 'foreman', name: foreman?.name ?? '', role: position?.title ?? 'Foreman' },
    ...site.map(c => ({ key: c.name, name: c.name, role: `${c.role}, ${orgName(c.org)}` })),
    { key: a.owner, name: a.owner, role: `Reviews: ${roleOf(a.owner)}`, review: true }];
}
// where element 15 is: the dry dock the elements are cast in, the gaskets held there, its test
function where() {
  const cast = D.activities.find(x => /dry dock/i.test(x.name)), inv = D.inventory.find(i => /elements 15/.test(i.title));
  const sub = D.submittals.find(s => /element 15/i.test(s.title)), dock = (inv?.location ?? 'the dry dock').replace(/^Dry dock/, 'the dry dock');
  return [cast && `Where: ${esc(dock)} ${chip(cast.id)}`, inv && `gaskets for 15 to 18 held there ${chip(inv.id)}`,
    sub && `element 15's watertightness test ${chip(sub.id)} is ${esc(sub.status.toLowerCase())}`].filter(Boolean).join('; ') + '.';
}
// one job's draft: its steps and hazards, the records that belong to them, its permits and open items, its firms and people
function draft(a) {
  const kind = a.id === TUBE ? 'ballast' : CREW[a.crew], work = WORK[kind], also = [];
  const steps = work.steps.map(([name, keys, match]) => ({ name, match, seen: [], hazards: keys.split(' ').map(k => ({ ...H[k] })) }));
  for (const r of records(a)) {
    const step = steps.find(s => s.match?.test(r.what));
    if (r.open && step) step.hazards.push({ text: r.what, id: r.id, before: OPEN, controls: [], missing: `${r.kind}, ${dmy(r.on)}, open in the records.` });
    else if (step) step.seen.push(r);
    else if (r.linked) also.push(r);
  }
  const linked = D.permits.filter(p => links(p).includes(a.id));
  const permits = work.permits.map(k => { const [name, re] = PERMITS[k], p = linked.find(p => re.test(p.title)); return { name, p, ok: !!p && covers(p) } });
  const items = kept.open.filter(o => o.holds.includes(a.id) && !DONE.test(o.status)).map(o => ({ ...o, due: !!o.date && o.date <= DAY }));
  const held = [...permits.filter(p => !p.ok).map(p => p.p ? `${esc(p.name)} ${chip(p.p.id)} ${esc(p.p.status.toLowerCase())}`
    : `no ${esc(p.name.toLowerCase())} permit in the records`), ...items.filter(o => o.due).map(o => `${chip(o.id)} ${esc(o.status.toLowerCase())}, due ${dmy(o.date)}`)];
  const firms = [...D.commitments.filter(c => c.vendor && links(c).includes(a.id)).map(c => [c.vendor, c.id]),
    ...D.interactions.filter(i => links(i).includes(a.id)).map(i => [i.org, i.id]),
    ...D.fleet.filter(f => f.kind === 'Crane' && links(f).includes(a.id)).map(f => [f.owner, f.id])].filter((f, i, all) => all.findIndex(g => g[0] === f[0]) === i);
  const hazards = steps.flatMap(s => s.hazards);
  return { a, kind, work, steps, also, permits, approvals: linked.filter(p => !workPermit(p)), items, held, firms, hazards,
    people: people(a, firms), team: work.team ?? a.size, area: area(a.wbs), where: kind === 'ballast' ? where() : '',
    title: kind === 'ballast' ? 'Element 15: enter the ballast tanks before it floats' : a.name, open: hazards.filter(h => h.missing).length };
}
// the day's jobs: work with a crew, not done, under way or starting on the day; the confined-space job first
export const jobs = () => D.activities.filter(a => a.crew && CREW[a.crew] && a.pct < 100 && a.start <= DAY && a.finish >= DAY).map(draft)
  .sort((x, y) => (y.a.id === TUBE) - (x.a.id === TUBE) || x.title.localeCompare(y.title));

const index = h => h[0] * h[1] * h[2], at = n => ((n - 1) / 124 * 100).toFixed(1);
const level = ([l, text, owner], j) => `<li><span class="lv">${LEVELS[l]}</span><span>${esc(text)} <em>· ${esc(owner === 'Area manager' ? `${owner}, ${j.a.owner}` : owner)}</em></span></li>`;
function hazard(h, j) {
  const no = !!h.missing, b = index(h.before), a = no ? b : index(h.after), ctl = h.controls.slice().sort((x, y) => x[0] - y[0]);
  const dots = no ? '' : `<s style="left:${at(a)}%;width:${(at(b) - at(a)).toFixed(1)}%"></s><i class="a" style="left:${at(a)}%"></i>`;
  const gap = no ? `<li><span class="k-chip late">${h.controls.length ? 'Still missing' : 'No control yet'}</span><span>${esc(h.missing)}</span></li>` : '';
  return `<div class="hz${no ? ' no' : ''}"><p class="what">${esc(h.text)}${h.id ? ' ' + chip(h.id) : ''}</p>
    <p class="num"><b>${b}</b>${no ? '' : ` → <b>${a}</b>`}<small>${h.before.join('×')}${no ? '' : ' → ' + h.after.join('×')}</small></p>
    <div class="scale" role="img" aria-label="${no ? `${b} of 125, a control missing` : `${b} before controls, ${a} after, of 125`}">${dots}<i class="b" style="left:${at(b)}%"></i></div>
    <ul class="ctl">${ctl.map(c => level(c, j)).join('')}${gap}</ul></div>`;
}
const seen = r => `<p class="seen"><b>Seen before</b> ${chip(r.id)} ${r.on ? dmy(r.on) + ', ' : ''}${esc(r.kind.toLowerCase())}: ${esc(r.what.replace(/^[A-Z](?=[a-z ])/, c => c.toLowerCase()))}</p>`;
const tag = (tone, text) => `<span class="k-chip${tone ? ' ' + tone : ''}">${esc(text)}</span>`;
const row = (name, id, note, chips = '') => `<li><b>${esc(name)}</b>${id ? chip(id) : ''}<span class="mut">${note}</span>${chips}</li>`;
const span = p => [p.issued && `issued ${dmy(p.issued)}`, p.expires && `to ${dmy(p.expires)}`].filter(Boolean).join(', ') || esc(p.status);
// the job's permits (holding it, expiring or covering the day), other approvals, open items on the work, isolations
function rows(j) {
  const permit = p => !p.p ? row(p.name, '', 'none in the records', tag('late', 'Holds the work')) : row(p.name, p.p.id, span(p.p),
    !p.ok ? tag('late', 'Holds the work') : p.p.expires && p.p.expires < j.a.finish ? tag('risk', `Expires ${dmy(p.p.expires)}`) : tag('met', `Covers ${dmy(DAY)}`));
  return [...j.permits.map(permit), ...j.approvals.map(p => row('Project approval', p.id, `${esc(p.title.split(':')[0])}, ${span(p)}; not a work permit`)),
    ...j.items.map(o => row(o.title, o.id, `${esc(o.status)}${o.date ? ', due ' + dmy(o.date) : ''}`, o.due ? tag('late', 'Holds the work') : tag('risk', 'Open item on this work'))),
    ...(j.work.isolations ?? []).map(t => row('Isolation', '', esc(t), tag('', 'Lock out before work')))].join('');
}

export async function show() {
  const $ = s => document.querySelector(s);
  try {
    [['.day', DAY], ['.today', D.TODAY]].forEach(([css, d]) => document.querySelectorAll(css).forEach(e => e.textContent = dmy(d)));
    const all = jobs(), state = all.map(() => ({ signed: new Map(), extra: 0, log: [], text: '', foreman: '', editing: false }));
    const n = f => `<b>${all.filter(f).length}</b>`, lapsed = all.filter(j => j.permits.some(p => p.p && !p.ok)).length;
    let i, j, st;
    $('#day').innerHTML = `<b>${all.length}</b> jobs on the schedule. Held: ${n(j => j.permits.some(p => !p.p))} with no work permit in the records yet, `
      + `${lapsed ? `<b>${lapsed}</b> by a permit that does not cover the day, ` : ''}${n(j => j.items.some(o => o.due))} by an open item due by then. `
      + `${n(j => j.items.length)} with an open item on the work, ${n(j => j.open)} with a hazard not yet under control.`;
    $('#job').innerHTML = all.map((j, i) => `<option value="${i}">${esc(j.title)}${j.held.length ? ' (held)' : ''}</option>`).join('');
    // the sign-on buttons, updated in place so a tap that ends an edit still lands on its button
    const paint = () => {
      const box = $('#signers'), crew = [...st.signed.keys()].filter(k => /^Crew member/.test(k)).map(k => ({ key: k, name: k, role: 'Crew' }));
      const list = [...j.people, ...crew];
      if (box.dataset.list !== `${i} ${list.length}`) {
        box.dataset.list = `${i} ${list.length}`;
        box.innerHTML = list.map(p => `<button type="button" class="k-btn" data-key="${esc(p.key)}"><span></span><small></small></button>`).join('')
          + '<button type="button" class="k-btn quiet" data-key="">Another crew member</button>';
      }
      list.forEach((p, n) => {
        const b = box.children[n], s = st.signed.get(p.key), unnamed = p.key === 'foreman' && !p.name, typed = st.foreman.trim();
        b.classList.toggle('stale', !!s?.stale); b.setAttribute('aria-pressed', String(!!s && !s.stale));
        b.firstChild.textContent = s?.name ?? (unnamed ? typed || 'Foreman' : p.name);
        b.lastChild.textContent = s ? (s.stale ? 'Changed since: sign again' : `${p.review ? 'Reviewed' : 'Signed'} ${s.at.slice(-5)}`)
          : unnamed && !typed ? 'Type the name above to sign' : p.role;
      });
      const signed = [...st.signed.values()].filter(s => !s.stale && !s.review).length;
      $('#count').innerHTML = `Signed on: <b>${signed}</b> of ${j.team}, ${j.work.team ? 'the entry team (assumed)' : 'the crew size in the schedule'}.`;
      $('#log').innerHTML = st.log.map(l => `<li>${esc(l)}</li>`).join('');
    };
    const render = () => {
      i = +$('#job').value; j = all[i]; st = state[i]; st.editing = false;
      const a = j.a, before = Math.max(...j.hazards.map(h => index(h.before))), after = Math.max(...j.hazards.map(h => index(h.missing ? h.before : h.after)));
      $('#head').innerHTML = [`<p class="t">${esc(j.title)}</p>`,
        `<p class="mut">${chip(a.id)} ${j.title !== a.name ? esc(a.name) + '; ' : ''}${esc(j.area)}; ${esc(a.crew)}, ${a.size}; ${a.pct}% done; owner ${esc(a.owner)}.</p>`,
        j.firms.length ? `<p class="mut">Firms: ${j.firms.map(([o, id]) => `${esc(orgName(o))} ${chip(id)}`).join(', ')}.</p>` : '',
        j.where ? `<p class="mut">${j.where}</p>` : '',
        `<p class="state${j.held.length ? ' held' : ''}">${j.held.length ? `<b>Held:</b> ${j.held.join('; ')}.` : `<b>Not held:</b> no permit missing, no open item due by ${dmy(DAY)}.`}</p>`,
        `<p class="mut">${count(j.steps.length, 'step')}, ${count(j.hazards.length, 'hazard')}. Highest ${STKY} before controls <b>${before}</b>, after <b>${after}</b>.`
        + `${j.open ? ` <b class="no">${j.open} not yet under control.</b>` : ''}</p>`].join('');
      $('#steps').innerHTML = j.steps.map((s, n) => `<li class="step"><h3><span class="n">${n + 1}</span>${esc(s.name)}</h3>`
        + `${s.hazards.map(h => hazard(h, j)).join('')}${s.seen.map(seen).join('')}</li>`).join('');
      $('#also').innerHTML = j.also.map(seen).join('');
      $('#permits').innerHTML = rows(j) || '<li class="mut">No permit, open item or isolation for this work.</li>';
      $('#edit').value = st.text; $('#fore').value = st.foreman; $('#fore-field').hidden = !!j.people[0].name;
      paint();
    };
    $('#signers').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const p = j.people.find(p => p.key === b.dataset.key), unnamed = p?.key === 'foreman' && !p.name;
      if (unnamed && !st.foreman.trim()) { $('#fore').focus(); return }
      const key = b.dataset.key || `Crew member ${++st.extra}`, was = st.signed.get(key); if (was && !was.stale) return;
      const name = unnamed ? st.foreman.trim() : p?.name ?? key;
      st.signed.set(key, { at: now(), name, review: !!p?.review });
      st.log.push(`${now()} ${name} ${p?.review ? 'reviewed the draft' : was ? 'signed again' : 'signed on'}`);
      paint(); $(`#signers [data-key="${CSS.escape(b.dataset.key)}"]`)?.focus();
    });
    // the first keystroke of an edit marks every signature stale; leaving the box rebuilds nothing
    $('#edit').addEventListener('input', e => {
      st.text = e.target.value; if (st.editing) return; st.editing = true;
      const live = [...st.signed.values()].filter(s => !s.stale); live.forEach(s => s.stale = true);
      st.log.push(`${now()} The foreman changed the draft${live.length ? `: ${live.length} to sign again` : ''}`); paint();
    });
    $('#edit').addEventListener('blur', () => { st.editing = false });
    $('#fore').addEventListener('input', e => { st.foreman = e.target.value; paint() });
    $('#job').addEventListener('change', render);
    render();
  } catch (e) { $('#day').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
