// A constructability review of Harbour Island: where the design and the plan of how it gets built pull against each
// other, found by ten plain rules over the demonstration's own records (demo.js's fresh copy, never the visitor's store).
// Each finding proposes a fix a person accepts or turns down on this page; nothing is written.
import { fresh, PROJECT } from '../demo/demo.js';
import { TODAY } from '../demo/data.js';
import { APPS } from '../demo/apps.js';
import { abbr } from '../host/glossary.js';

// the thresholds, each said on the page under Assumed
export const AHEAD = 182, LEAD = 112, OVERLAP = 14, TALL = 30;
const LIFTS = /concrete|glaziers/, WATER = /marine|dredging/, BLOCKED = /^(Revise|Waiting|Rejected)/, PERMIT = /water|lake/i;
const T = s => Date.parse(s + 'T00:00:00Z'), days = (a, b) => Math.round((T(b) - T(a)) / 864e5), plus = (d, n) => new Date(T(d) + n * 864e5).toISOString().slice(0, 10);
export const dmy = d => d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const links = r => String(r?.links ?? '').split(',').map(s => s.trim()).filter(Boolean), list = v => String(v ?? '').split(',').map(s => s.trim()).filter(Boolean);
const centre = b => [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2], corners = b => [[b[0], b[2]], [b[0], b[3]], [b[1], b[2]], [b[1], b[3]]];
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), boxDist = (b, p) => Math.hypot(Math.max(b[0] - p[0], 0, p[0] - b[1]), Math.max(b[2] - p[1], 0, p[1] - b[3]));
const inBox = (b, p) => p[0] >= b[0] && p[0] <= b[1] && p[1] >= b[2] && p[1] <= b[3], head = t => t.split(':')[0];
const NUMBER = 'zero one two three four five six seven eight nine ten'.split(' '), count = n => NUMBER[n] ?? n;
// where work happens, from the words of a name or a title (an activity's own piece comes from its component first)
const NAMED = [[/T(\d) to T(\d)/, m => Array.from({ length: m[2] - m[1] + 1 }, (_, i) => 'hi-tower-t' + (+m[1] + i))], [/\bT(\d)\b/, m => ['hi-tower-t' + m[1]]],
  [/utility gallery|through the tube|cross-passage|tube element/i, () => ['hi-tunnel-tube']], [/island portal/i, () => ['hi-tunnel-portal']], [/membrane|plant/i, () => ['hi-wastewater-plant']],
  [/solar/i, () => ['hi-solar-field']], [/pier|fender|pontoon|gangway/i, () => ['hi-ferry-piers']], [/terminal building/i, () => ['hi-marine-terminal']], [/energy centre/i, () => ['hi-energy-centre']]];
const pad = l => head(l.title).toLowerCase() + ' laydown';   // a laydown's name: the towers laydown
const SHORT = { 'hi-tunnel-tube': 'the tunnel tube', 'hi-tunnel-portal': 'the island portal', 'hi-ferry-piers': 'the ferry piers', 'hi-gas-main': 'the gas main' };

// the findings, each { n, rule, what, where: [[kind, id]], area, why: [[text, [[kind, id]]]], fix }, and the checks that came out clear
export function review(R, today = TODAY) {
  const mine = r => r.project === PROJECT, end = plus(today, AHEAD), byId = new Map(), out = [], clear = [];
  for (const [kind, rs] of Object.entries(R)) if (Array.isArray(rs)) for (const r of rs) if (mine(r) && !byId.has(r.id)) byId.set(r.id, [kind, r]);
  const E = new Map(R['model-elements'].filter(mine).map(e => [e.id, e])), wbs = new Map(R.wbs.filter(mine).map(w => [w.id, w]));
  const acts = R.activities.filter(mine), act = id => acts.find(a => a.id === id);
  const areaOf = a => { let w = wbs.get(a?.wbs); while (w && wbs.get(w.parent)?.parent) w = wbs.get(w.parent); return w ?? wbs.get('harbour-island-general') };
  const place = text => { for (const [re, f] of NAMED) { const m = String(text).match(re); if (m) return f(m).filter(id => E.has(id)) } return [] };
  const pieces = a => [...new Set([...R.components.filter(c => c.activity === a.id).map(c => R['model-elements'].find(e => e.element === c.name)?.id), ...place(a.name)].filter(id => E.has(id)))];
  const named = id => SHORT[id] ?? E.get(id).element.replace(/<\d+>$/, '').replace(/^Tower /, '');
  const live = a => a.crew && a.finish >= today && a.start <= end, under = a => a.start <= today, ahead = acts.filter(live);
  const when = a => under(a) ? `under way (${a.pct}%), to ${dmy(a.finish)}` : `${dmy(a.start)} to ${dmy(a.finish)}`, did = a => [`${a.crew}, ${when(a)}`, [['activities', a.id]]];
  const add = (rule, what, where, a, why, fix) => { const f = { rule, what, where, area: areaOf(a), why, fix, ids: why.flatMap(([, c]) => c.map(x => x[1])),
    place: where.map(([k, id]) => k === 'laydown' ? 'the ' + pad(byId.get(id)[1]) : named(id)).join(', ') }; out.push(f); return f };
  const at = ps => ps.map(p => ['model-elements', p]);
  // a tower crane stands at the centre of the piece it climbs today (assumed); a barge works from the water
  const cranes = R.fleet.filter(f => mine(f) && f.kind === 'Crane' && f.status === 'On site').map(f => {
    const jib = +(f.size.match(/Jib (\d+) m/) ?? [])[1], serve = links(f).map(act).find(a => a && under(a) && a.finish >= today), p = serve && pieces(serve)[0];
    return { f, jib, serve, core: p && named(p), at: jib && p ? centre(E.get(p).box) : null, name: f.title.match(/TC-\d+/)?.[0] ?? head(f.title) } }).filter(c => c.at);
  const onSite = (c, a) => c.f.since <= a.finish && (c.f.until ?? a.finish) >= (under(a) ? today : a.start);

  // 1. lifts on a tall piece with no tower crane whose jib covers all of it
  const grade = E.get('hi-island-fill')?.box[5] ?? 0, high = p => Math.round(E.get(p).box[5] - grade), tall = new Map(); for (const a of ahead.filter(a => LIFTS.test(a.crew))) for (const p of pieces(a)) if (high(p) > TALL) (tall.get(p) ?? tall.set(p, []).get(p)).push(a);
  for (const [p, as] of tall) {
    const b = E.get(p).box, far = c => Math.round(Math.max(...corners(b).map(q => dist(c.at, q)))), ok = cranes.find(c => as.every(a => onSite(c, a)) && far(c) <= c.jib);
    if (ok) { clear.push([`${ok.name} reaches all of ${named(p)}: farthest corner ${far(ok)} m, jib ${ok.jib} m`, [['fleet', ok.f.id]]]); continue }
    const c = cranes.sort((x, y) => boxDist(b, x.at) - boxDist(b, y.at))[0], now = as.find(under), next = as.find(a => !under(a));
    const lifts = a => /glaziers/.test(a.crew) ? ['crane, hoist or mast climber', 'curtain wall units'] : ['crane', 'rebar and formwork'];
    add('Crane', `No crane in the records reaches ${named(p)}`, at([p]), as[0], [...as.map(a => [`${a.crew}, ${when(a)}, on a piece ${high(p)} m tall`, [['activities', a.id]]]),
      ...(c ? [[`${c.name}, the nearest tower crane, at ${c.core}'s core: ${named(p)} is ${Math.round(boxDist(b, c.at))} to ${far(c)} m off, its jib ${c.jib} m`, [['fleet', c.f.id]]]] : [])],
      now ? `Record the ${lifts(now)[0]} that lifts ${named(p)}'s ${lifts(now)[1]}${next ? `, and plan the lifts for its ${lifts(next)[1]} from ${dmy(next.start)}` : ''}.`
        : `Put a tower crane on ${named(p)}'s core by ${dmy(next.start)}, or record the crane or hoist that will lift there.`);
  }
  // 2. a laydown out of reach of the tower crane that serves its area
  const laid = R.laydown.filter(l => mine(l) && l.from <= end && l.until >= today);
  for (const l of laid) for (const c of cranes.filter(c => areaOf(c.serve).name.toLowerCase().split(' ').some(w => w.length > 3 && head(l.title).toLowerCase().includes(w)))) {
    const near = Math.round(boxDist(l.box, c.at)), m2 = (l.box[1] - l.box[0]) * (l.box[3] - l.box[2]);
    if (near <= c.jib) { clear.push([`${c.name} reaches the ${pad(l)}`, [['laydown', l.id]]]); continue }
    add('Crane', `${c.name} cannot reach the ${pad(l)}`, [['laydown', l.id]], c.serve, [[`${m2.toLocaleString('en-CA')} m² for ${l.title.split(': ')[1]}, ${dmy(l.from)} to ${dmy(l.until)}`, [['laydown', l.id]]],
      [`${c.name} at ${c.core}'s core: the pad's nearest corner is ${near} m off, its jib ${c.jib} m`, [['fleet', c.f.id]]]],
      `Set a pick-up zone inside ${c.name}'s ${c.jib} m reach, fed from the pad by telehandler, or move the pad within reach.`);
  }
  // 3. a design package not issued for construction 16 weeks before its work starts
  const below = id => { const ws = [id]; for (const w of wbs.values()) if (ws.includes(w.parent)) ws.push(w.id); return ws };
  for (const p of R.packages.filter(mine)) {
    const ws = p.cwp ? below(p.cwp) : [], a = acts.filter(a => a.crew && (links(p).includes(a.id) || ws.includes(a.wbs))).sort((x, y) => x.start.localeCompare(y.start))[0];
    if (!a || a.finish < today) continue;
    if (/construction/i.test(p.status)) { clear.push([`${head(p.title)}: issued for construction, rev ${p.rev}`, [['packages', p.id]]]); continue }
    const ifc = p.forecast > today ? p.forecast : today, gap = days(ifc, a.start), late = days(p.planned, p.forecast), by = plus(a.start, -LEAD); if (gap >= LEAD) continue;
    const f = add('Design', `${head(p.title)}: design not issued for construction in time`, at(pieces(a).slice(0, 1)), a,
      [[`${p.status.toLowerCase()}, rev ${p.rev}, ${p.discipline.toLowerCase()}${p.forecast > today ? `: to be issued for construction ${dmy(p.forecast)}${late > 0 ? `, ${late} days late on plan` : ''}` : ''}`, [['packages', p.id]]],
       [`starts ${dmy(a.start)}: ${gap} days ${p.forecast > today ? 'after that' : 'from today'}, under ${LEAD / 7} weeks`, [['activities', a.id]]]],
      by < today ? `Already inside ${LEAD / 7} weeks: buy its long-lead items at award, or move the start to ${dmy(plus(ifc, LEAD))}.` : `Issue it for construction by ${dmy(by)}, or move the start to ${dmy(plus(ifc, LEAD))}.`);
    f.ids.push(...links(p));
    for (const q of R.requirements.filter(q => mine(q) && q.status !== 'Met' && links(q).includes(p.id))) f.why.push([`still open: ${q.have}`, [['requirements', q.id]]]);
    for (const [k, r] of links(p).map(id => byId.get(id) ?? [])) if (k === 'commitments' && r.status !== 'Committed') f.why.push([`${r.status.toLowerCase()}, award expected ${dmy(r.expected)}`, [[k, r.id]]]);
  }
  // 4. an open RFI on work under way or starting soon; how soon the work reaches it, where a work package and an assumption say
  for (const q of R.rfis.filter(q => mine(q) && q.status === 'Open')) for (const a of links(q).map(act).filter(a => a && live(a))) {
    const over = days(q.due, today), f = add('RFI', `${head(q.title).replace(/\?$/, '')}: open RFI on work ${under(a) ? 'under way' : 'starting soon'}`, at(pieces(a)), a,
      [[`open with ${q.to}, due ${dmy(q.due)}${over > 0 ? `, ${over} days overdue` : ''}${q.expected ? `, answer expected ${dmy(q.expected)}` : ''}`, [['rfis', q.id]]], did(a)],
      `Close it with ${q.to} before more of the work is built, and hold what it covers until then.`);
    const need = +(q.title.match(/level (\d+)/) ?? [])[1], w = links(q).map(id => wbs.get(id)).find(w => /level \d+/i.test(w?.notes ?? '')), now = w && +w.notes.match(/level (\d+)/i)[1];
    const cycle = R.assumptions.find(s => mine(s) && s.status === 'Open' && links(s).includes(a.id) && /every (\w+) days/.test(s.title)), k = cycle && NUMBER.indexOf(cycle.title.match(/every (\w+) days/)[1]);
    if (need > now && k > 0) { const date = plus(today, Math.round((need - now) * k * 7 / 5)); f.level = { need, date };
      f.fix = `Close it with ${q.to} before level ${need}, about ${dmy(date)}, and hold that level until then.`; f.why.push([`at level ${now}, a floor every ${count(k)} working days: level ${need} about ${dmy(date)}`, [['wbs', w.id], ['assumptions', cycle.id]]]) }
  }
  // 5. a submittal that blocks its work, or comes due too late for it; joined to a finding it names, or one of its own
  for (const s of R.submittals.filter(mine)) {
    const a = links(s).flatMap(id => act(id) ?? (byId.get(id)?.[0] === 'rfis' ? links(byId.get(id)[1]).map(act) : [])).find(a => a && live(a)); if (!a) continue;
    if (/^Approved/.test(s.status)) { clear.push([`${s.title.split(', ')[0].replace(': ', ', ')}: ${s.status.toLowerCase()}`, [['submittals', s.id]]]); continue }
    const late = !under(a) && days(s.due, a.start) < LEAD; if (!BLOCKED.test(s.status) && s.due >= today && !late) continue;
    const line = [`${s.status.toLowerCase()}, due ${dmy(s.due)}${late ? `, ${days(s.due, a.start)} days before the work starts` : ''}${s.expected ? `, expected ${dmy(s.expected)}` : ''}`, [['submittals', s.id]]];
    const host = out.find(f => f.ids.includes(s.id) || links(s).some(id => f.ids.includes(id))), lv = host?.level, exp = s.expected ?? s.due;
    if (lv && exp >= lv.date) Object.assign(host, { rule: 'Submittal', what: `${head(s.title)}: submittal expected ${exp === lv.date ? 'the day' : `${days(lv.date, exp)} days after`} it reaches level ${lv.need}`,
      fix: `Have ${s.reviewer ?? 'its reviewer'} approve ${s.title.split(': ')[1] ?? 'it'} ${s.due < lv.date ? `by ${dmy(s.due)}, its due date` : `before ${dmy(lv.date)}`}, or hold the work below level ${lv.need} until it is approved.` }).why.unshift(line);
    else if (host) host.why.push(line); if (host) continue;
    add('Submittal', `${head(s.title)}: not approved, on work ${under(a) ? 'under way' : 'starting soon'}`, at(place(s.title).length ? place(s.title) : pieces(a)), a,
      [line, did(a), ...links(s).flatMap(id => { const [k, r] = byId.get(id) ?? []; return k === 'assumptions' && r.status === 'Open' ? [[`open: ${r.title.toLowerCase()}`, [[k, id]]]] : [] })],
      `Resubmit it now, and hold the work it covers until it is approved.`);
  }
  // 6. an open requirement on a piece whose work is under way
  for (const q of R.requirements.filter(mine)) for (const c of links(q).map(id => R.components.find(c => c.id === id)).filter(Boolean)) {
    const a = act(c.activity), p = R['model-elements'].find(e => e.element === c.name)?.id; if (!a || !live(a)) continue;
    if (q.status === 'Met') { clear.push([`${q.title}: ${q.have}, ${q.need} asked`, [['requirements', q.id]]]); continue }
    if (under(a)) add('Design', `${named(p)} goes up while a requirement on it is open`, at([p]), a, [[`${q.title.toLowerCase()}: ${q.have}`, [['requirements', q.id]]], did(a)],
      `Settle the design for ${named(p)} before its core passes the podium, or hold the work it touches.`);
  }
  // 7. work that starts before the work it follows in the plan has finished
  for (const a of ahead) for (const b of list(a.after).map(act).filter(b => b && b.finish >= a.start))
    add('Plan', `${head(a.name)}: starts before the work it follows ends`, at(pieces(a).slice(0, 1)), a,
      [[`${a.crew}, starts ${dmy(a.start)}, after it in the plan`, [['activities', a.id]]], [`finishes ${dmy(b.finish)}: ${days(a.start, b.finish)} days of overlap`, [['activities', b.id]]]],
      `Start it after ${dmy(b.finish)}, as the plan's link says, or record why the two can overlap.`);
  // 8. crews in one place at once for two weeks or more, where the plan does not run them together
  const group = new Map(acts.map(a => [a.id, a.id])), root = id => group.get(id) === id ? id : root(group.get(id)), crowd = new Map();
  for (const a of acts) for (const id of list(a.with).filter(id => group.has(id))) group.set(root(a.id), root(id));
  for (const a of ahead) for (const b of ahead) if (a.id < b.id && a.crew !== b.crew && root(a.id) !== root(b.id)) for (const p of pieces(a).filter(p => pieces(b).includes(p))) {
    const from = [a.start, b.start, today].sort()[2], to = a.finish < b.finish ? a.finish : b.finish; if (days(from, to) < OVERLAP) continue;
    const g = crowd.get(p) ?? crowd.set(p, { as: new Set(), from, to }).get(p); g.as.add(a).add(b); if (from < g.from) g.from = from; if (to > g.to) g.to = to;
  }
  for (const [p, g] of crowd) { const as = [...g.as].sort((x, y) => x.start.localeCompare(y.start)), on = d => as.filter(b => b.start <= d && b.finish >= d).length;
    const n = count(Math.max(...as.map(a => on(a.start > today ? a.start : today))));   // the most at work there on one day
    add('Crews', `${n[0].toUpperCase() + n.slice(1)} crews at once in ${named(p)}`, at([p]), as.at(-1), as.map(a => [`${a.crew}, ${dmy(a.start)} to ${dmy(a.finish)}`, [['activities', a.id]]]),
      `One crew at a time in ${named(p)}, or a shared access plan and one coordinator from ${dmy(g.from)} to ${dmy(g.to)}.`) }
  // 9. a laydown in use on the footprint or route of work in the same weeks
  for (const l of laid) for (const a of ahead.filter(a => a.start <= l.until && a.finish >= l.from)) for (const p of pieces(a)) {
    let m = 0, line = false; for (const s of E.get(p).shapes) if (s.from) { const n = Math.ceil(dist(s.from, s.to)); line = true; for (let i = 0; i < n; i++) m += inBox(l.box, [0, 1].map(j => s.from[j] + (s.to[j] - s.from[j]) * (i + 0.5) / n)) }
      else m += Math.min(s[1], l.box[1]) > Math.max(s[0], l.box[0]) && Math.min(s[3], l.box[3]) > Math.max(s[2], l.box[2]);
    if (m) add('Laydown', `The ${pad(l)} sits on ${named(p)}${line ? "'s route" : ''}`, [['laydown', l.id], ...at([p])], a, [[`holds ${l.title.split(': ')[1]}, ${dmy(l.from)} to ${dmy(l.until)}`, [['laydown', l.id]]],
      [`${a.crew}, ${when(a)}: ${named(p)} crosses the pad${line ? ` for ${m} m` : ''}`, [['activities', a.id]]]], `Move the pad clear of ${named(p)}, or build that stretch first, before the pad fills.`);
  }
  // 10. in-water work outside the window of its water permit
  const permits = R.permits.filter(p => mine(p) && PERMIT.test(p.title)), took = permits.find(p => p.issued);
  for (const a of ahead.filter(a => WATER.test(a.crew) || permits.some(p => links(p).includes(a.id)))) {
    const p = permits.find(p => links(p).includes(a.id));
    if (p?.status === 'Issued' && p.issued <= a.start && a.finish <= p.expires) { clear.push([`${head(a.name)}: ends ${dmy(a.finish)}, inside its permit to ${dmy(p.expires)}, ${days(a.finish, p.expires)} days spare`, [['permits', p.id]]]); continue }
    add('Water', `${head(a.name)}: in-water work ${p ? 'outside its permit' : 'with no permit linked'}`, at(pieces(a)), a,
      [[`${a.crew}, ${when(a)}${p ? '' : '; no lake or navigable waters permit in the records names it'}`, [['activities', a.id]]], ...(p ? [[p.status.toLowerCase(), [['permits', p.id]]]] : []), ...(took ? [[`the last water permit took ${days(took.applied, took.issued)} days from applying`, [['permits', took.id]]]] : [])],
      under(a) ? `Confirm which approval covers in-water work at ${pieces(a).length ? named(pieces(a)[0]) : 'this work'}, or stop in-water work there until one does.` : `Link the approval that covers it before ${dmy(a.start)}, or move the work.`);
  }
  out.sort((x, y) => (+x.area.seq || 99) - (+y.area.seq || 99)).forEach((f, i) => f.n = i + 1);
  return { findings: out, clear, byId, E, cranes, laid, end };
}

// the page: a plan from above with the findings as numbered markers, a filter by area, the rows, the checks that came out clear
const X0 = -470, X1 = 715, Y0 = -320, TOP = 470, SKIP = /^(Harbour|Shoreline|Reclaimed Island|Seawall)</;
const HREF = { activities: id => `../apps/path.html?show=${encodeURIComponent(id)}`, laydown: () => '../apps/site.html' };   // PATH opens an activity; Site shows the laydown on its map
export async function show() {
  const $ = s => document.querySelector(s), canvas = $('#plan'), g = canvas.getContext('2d'), narrow = matchMedia('(max-width: 899px)');
  const tok = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  try {
    const R = fresh(), { findings, clear, byId, E, cranes, laid, end } = review(R), decided = new Map(), comp = id => R.components.find(c => c.name === E.get(id).element)?.id, act0 = c => c && R.activities.find(a => a.id === c.activity);
    const areas = [...new Map(findings.map(f => [f.area.id, f.area])).values()];
    let sel = 0, area = '', spots = [], groups = [], k = 1;
    const chip = ([kind, id]) => { const app = APPS.find(a => a.data === kind), href = kind === 'model-elements' ? `4d.html?show=${comp(id)}&for=${comp(id)}` : HREF[kind]?.(id) ?? (app ? `../apps/${app.id}.html?show=${encodeURIComponent(id)}` : ''), r = byId.get(id)?.[1];
      return href ? `<a class="id" href="${href}" title="${esc(String(r?.title ?? r?.name ?? r?.element ?? id).replace(/<\d+>$/, ''))}"><span>${esc(id)}</span></a>` : `<span class="id"><span>${esc(id)}</span></span>` };
    const words = s => esc(s).replace(/\bRFI\b/, abbr('RFI')), shown = () => findings.filter(f => !area || f.area.id === area);
    const spot = id => { if (!E.has(id)) return centre(byId.get(id)[1].box);
      const e = E.get(id), b = e.shapes.find(s => !s.from), s = e.shapes.filter(s => s.from).at(-1);
      return b ? centre([Math.max(b[0], X0), Math.min(b[1], X1), Math.max(b[2], Y0), Math.min(b[3], TOP)]) : [0, 1].map(j => (s.from[j] + s.to[j]) / 2) };
    const draw = () => {
      const w = canvas.clientWidth, h = Math.round(w * (TOP - Y0) / (X1 - X0)), dpr = devicePixelRatio || 1; k = w / (X1 - X0);
      canvas.style.height = h + 'px'; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const P = (x, y) => [(x - X0) * k, (TOP - y) * k], rect = b => { const [x, y] = P(b[0], b[3]); g.beginPath(); g.rect(x, y, (b[1] - b[0]) * k, (b[3] - b[2]) * k) };
      const font = (n, s = '--fs-1') => g.font = `${n} ${tok(s)} ${getComputedStyle(document.body).fontFamily}`;
      g.fillStyle = tok('--bg'); g.fillRect(0, 0, w, h);
      g.fillStyle = tok('--soft'); for (const s of E.get('hi-island-fill').shapes) { rect(s); g.fill() }
      const pick = findings.find(f => f.n === sel), lit = new Set(pick?.where.map(x => x[1]));
      for (const e of E.values()) if (!SKIP.test(e.element)) {
        const a = R.activities.find(a => a.id === R.components.find(c => c.name === e.element)?.activity), later = !a || a.start > TODAY;
        g.setLineDash(later ? [4, 3] : []); g.lineWidth = lit.has(e.id) ? 3 : 1; g.strokeStyle = lit.has(e.id) ? tok('--act') : tok('--slate-4');
        for (const s of e.shapes) if (s.from) { g.beginPath(); g.moveTo(...P(s.from[0], s.from[1])); g.lineTo(...P(s.to[0], s.to[1])); g.lineWidth = lit.has(e.id) ? 4 : 2; g.stroke() }
          else { rect(s); if (!later) { g.fillStyle = tok('--slate-1'); g.fill() } g.stroke() }
      }
      for (const l of laid) { rect(l.box); g.fillStyle = tok('--slate-2'); g.fill(); g.setLineDash([4, 3]); g.lineWidth = lit.has(l.id) ? 3 : 1; g.strokeStyle = lit.has(l.id) ? tok('--act') : tok('--mut'); g.stroke() }
      font(700);
      // markers: one chain of numbers for each piece, on it, or as near as leaves a 44 px target clear of the others, with a leader back
      const r = 11, step = 2 * r - 4, by = new Map(), near = (p, m) => Math.hypot(p[0] - m[0], p[1] - m[1]);
      // names: a tower's above it, which no marker covers; the rest inside where they fit and no marker covers them
      const names = [...E.values()].filter(e => !SKIP.test(e.element) && !e.shapes.some(s => s.from)).map(e => { const t = e.element.replace(/<\d+>$/, '').replace(/^Tower |^Wastewater |^Ferry |^Solar Field/, m => m === 'Solar Field' ? 'Solar' : ''), b = e.box, tower = /^Tower/.test(e.element);
        return { t, b, tower, tw: g.measureText(t).width, at: tower ? P(centre(b)[0], b[3]).map((v, i) => v - i * 9) : P(...centre(b)), a: R.components.find(c => c.name === e.element) } });
      const fit = (x, y, hw) => x - hw > 0 && x + hw < w && y - r > 0 && y + r < h && groups.every(o => Math.abs(o.x - x) >= Math.max(22, hw) + Math.max(22, o.hw) || Math.abs(o.y - y) >= 44)
        && names.every(n => !n.tower || Math.abs(n.at[0] - x) >= n.tw / 2 + hw + 2 || Math.abs(n.at[1] - y) >= r + 7);
      const line = id => { const e = E.get(id); if (!e?.shapes.every(s => s.from)) return [];   // a line piece takes its marker anywhere along it, out from the middle of its longest stretch in view
        const segs = e.shapes.map(s => { const a = P(...s.from), b = P(...s.to), n = Math.ceil(near(a, b) / 4); return Array.from({ length: n }, (_, i) => [0, 1].map(j => a[j] + (b[j] - a[j]) * i / n)).filter(([x, y]) => x > 0 && x < w && y > 0 && y < h) });
        const long = segs.reduce((p, q) => q.length > p.length ? q : p), m = long[long.length >> 1]; return segs.flat().sort((p, q) => near(p, m) - near(q, m)) };
      for (const f of shown()) (by.get(f.where[0][1]) ?? by.set(f.where[0][1], []).get(f.where[0][1])).push(f);
      spots = []; groups = []; g.setLineDash([]); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      // longer chains first, then the pieces with the fewest others near; lines last, as they can take a marker anywhere along them
      const todo = [...by].map(([id, fs]) => ({ fs, a: P(...spot(id)), ln: line(id) })), crowd = o => todo.filter(q => Math.abs(q.a[0] - o.a[0]) < 44 && Math.abs(q.a[1] - o.a[1]) < 44).length;
      for (const { fs, a: [ax, ay], ln } of todo.sort((p, q) => !!p.ln.length - !!q.ln.length || q.fs.length - p.fs.length || crowd(p) - crowd(q))) {
        const hw = r + (fs.length - 1) * step / 2, tries = [...ln, [ax, ay]];
        for (let d = 8; d <= 120; d += 8) for (let i = 0; i < 8; i++) tries.push([ax + d * Math.cos(i * Math.PI / 4), ay + d * Math.sin(i * Math.PI / 4)]);
        const i = tries.findIndex(([x, y]) => fit(x, y, hw)), [x, y] = tries[i] ?? [ax, ay];
        groups.push({ x, y, hw, fs, lead: i > ln.length && [ax, ay] }); fs.forEach((f, i) => spots.push({ x: x - hw + r + i * step, y, f }));
      }
      for (const { t, b, tower, tw, at: [x, y], a } of names) if (tower || tw + 4 <= (b[1] - b[0]) * k && b[3] <= TOP && act0(a)?.start <= TODAY && !spots.some(s => Math.abs(s.x - x) < tw / 2 + r && Math.abs(s.y - y) < r + 6)) {
        g.lineWidth = 3; g.strokeStyle = tok('--bg'); g.strokeText(t, x, y); g.fillStyle = tok('--ink'); g.fillText(t, x, y) }
      const tube = E.get('hi-tunnel-tube'); font(400); g.textAlign = 'left'; g.fillStyle = tok('--mut'); g.fillText(`to the shore, ${((tube.box[3] - 300) / 1000).toFixed(1)} km`, P(tube.box[1], 0)[0] + 6, 10);
      g.strokeStyle = g.fillStyle = tok('--ink'); g.lineWidth = 1.5;
      for (const { x, y, lead } of groups) if (lead) { g.beginPath(); g.moveTo(x, y); g.lineTo(...lead); g.stroke(); g.beginPath(); g.arc(...lead, 3, 0, 2 * Math.PI); g.fill() }
      for (const c of cranes) { const [x, y] = P(...c.at), at = [x - c.jib * k * 0.72, y + c.jib * k * 0.72]; g.lineWidth = 1.5; g.setLineDash([6, 4]); g.strokeStyle = tok('--act'); g.beginPath(); g.arc(x, y, c.jib * k, 0, 2 * Math.PI); g.stroke()
        g.setLineDash([]); g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.moveTo(x, y - 4); g.lineTo(x, y + 4); g.stroke(); font(700); g.textAlign = 'right'; g.textBaseline = 'top'
        g.lineWidth = 3; g.strokeStyle = tok('--bg'); g.strokeText(c.name, ...at); g.fillStyle = tok('--act'); g.fillText(c.name, ...at) }
      font(700); g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const { x, y, f } of spots.sort((a, b) => (a.f.n === sel) - (b.f.n === sel))) { g.beginPath(); g.arc(x, y, f.n === sel ? r + 2 : r, 0, 2 * Math.PI); g.fillStyle = tok(f.n === sel ? '--act' : decided.has(f.n) ? '--closed' : '--risk'); g.fill();
        g.lineWidth = 2; g.strokeStyle = tok('--bg'); g.stroke(); g.fillStyle = tok(f.n === sel ? '--on-act' : '--bg'); g.fillText(f.n, x, y + 1) }
    };
    const row = f => { const open = sel === f.n, d = decided.get(f.n), cap = s => s[0].toUpperCase() + s.slice(1);
      return `<li data-n="${f.n}" class="${open ? 'on' : ''}"><button class="sel" aria-expanded="${open}"><span class="num${d ? ' done' : ''}">${f.n}</span><span class="what">${words(f.what)}</span>`
        + `<span class="sub">${esc(f.rule)} · ${esc(cap(f.place || 'the island'))}${d ? ` · <b>${d}</b>` : ''}</span></button>`
        + (!open ? '' : `<div class="more"><p class="ids">Where: ${f.where.map(chip).join(' ')}</p><ul class="why">${f.why.map(([t, c]) => `<li>${words(t)} ${c.map(chip).join(' ')}</li>`).join('')}</ul>`
          + `<div class="fix"><p><b>Proposed:</b> ${esc(f.fix)}</p>${d ? `<p class="said">${cap(d)} on this page. Nothing is saved.</p><button class="k-btn quiet undo">Undo</button>`
          : '<button class="k-btn yes">Accept</button><button class="k-btn quiet no">Turn down</button>'}</div></div>`) + '</li>' };
    const render = () => {
      const n = v => [...decided.values()].filter(d => d === v).length, list = shown();
      $('#sum').innerHTML = `<b>${findings.length}</b> findings in <b>${areas.length}</b> areas · <b>${clear.length}</b> checks clear · <b>${n('accepted')}</b> accepted, <b>${n('turned down')}</b> turned down, on this page only`;
      $('#areas').innerHTML = [['', 'All', findings.length], ...areas.map(a => [a.id, a.name, findings.filter(f => f.area.id === a.id).length])]
        .map(([id, name, c]) => `<button class="k-btn" data-area="${id}" aria-pressed="${area === id}">${esc(name)} <b>${c}</b></button>`).join('');
      $('#rows').innerHTML = list.map(row).join('');
      canvas.setAttribute('aria-label', `Harbour Island from above with ${list.length} findings numbered on it`);
      draw();
    };
    const reveal = () => { const li = $('#rows li.on'); if (!li) return; const low = narrow.matches ? $('.plan').offsetHeight : 0, b = li.getBoundingClientRect();   // below the plan as it sticks
      if (b.top < low || b.bottom > innerHeight) scrollBy({ top: b.top - low - 8, behavior: 'smooth' }) };
    $('#rows').addEventListener('click', e => {
      const b = e.target.closest('button'), n = +e.target.closest('li')?.dataset.n; if (!b || !n) return;
      if (b.classList.contains('sel')) sel = sel === n ? 0 : n; else if (b.classList.contains('undo')) decided.delete(n); else decided.set(n, b.classList.contains('yes') ? 'accepted' : 'turned down');
      const which = b.className.split(' ').at(-1); render(); $(`#rows li[data-n="${n}"] button.${b.classList.contains('sel') ? 'sel' : which === 'undo' ? 'yes' : 'undo'}`)?.focus({ preventScroll: true });
    });
    $('#areas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; area = b.dataset.area; if (!shown().some(f => f.n === sel)) sel = 0; render() });
    canvas.addEventListener('click', e => { const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      const o = groups.find(o => Math.abs(o.x - x) <= Math.max(22, o.hw) && Math.abs(o.y - y) <= 22), i = o ? o.fs.findIndex(f => f.n === sel) : -1;   // tap again: the next on that piece
      sel = !o ? 0 : i < 0 ? o.fs[0].n : o.fs[i + 1]?.n ?? 0; render(); reveal() });
    $('#end').textContent = dmy(end);
    $('#clear').innerHTML = clear.map(([t, c]) => `<li><span class="ok" aria-hidden="true">✓</span><span>${words(t)}</span> ${c.map(chip).join(' ')}</li>`).join('');
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
    let w0 = canvas.clientWidth; addEventListener('resize', () => { if (canvas.clientWidth !== w0) { w0 = canvas.clientWidth; draw() } });
    render();
  } catch (e) { $('#sum').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
