// A constructability review of Harbour Island: where the design and the plan of how it gets built pull against each
// other, found by eight plain rules over the demonstration's own records (demo.js's fresh copy, never the visitor's store).
// Each finding proposes a fix a person accepts or turns down on this page; nothing is written.
import { freshCompact as fresh, PROJECT } from '../demo/demo.js';
import { TODAY } from '../demo/data.js';
import { APPS } from '../demo/apps.js';
import { abbr } from '../host/glossary.js';

// the thresholds, each said on the page under Assumed
export const AHEAD = 182, LEAD = 112, OVERLAP = 14, TALL = 30;
const LIFTS = /concrete|glaziers/, BLOCKED = /^(Revise|Waiting|Rejected)/, PERMIT = /water|lake/i;
const T = s => Date.parse(s + 'T00:00:00Z'), days = (a, b) => Math.round((T(b) - T(a)) / 864e5);
const plus = (d, n) => new Date(T(d) + n * 864e5).toISOString().slice(0, 10);
export const dmy = d => d.slice(8) + 'JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC'.substr(3 * (d.slice(5, 7) - 1), 3) + d.slice(0, 4);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const list = v => String(v ?? '').split(',').map(s => s.trim()).filter(Boolean), links = r => list(r?.links);
const head = t => t.split(':')[0], cap = s => s[0].toUpperCase() + s.slice(1), first = (x, y) => x.start.localeCompare(y.start);
const NUMBER = 'zero one two three four five six seven eight nine ten'.split(' '), count = n => NUMBER[n] ?? n;
// boxes are [west, east, south, north] in metres
const centre = b => [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2], dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const inBox = (b, p) => p[0] >= b[0] && p[0] <= b[1] && p[1] >= b[2] && p[1] <= b[3];
const nearest = (b, p) => Math.round(Math.hypot(Math.max(b[0] - p[0], 0, p[0] - b[1]), Math.max(b[2] - p[1], 0, p[1] - b[3])));
const farthest = (b, p) => Math.round(Math.max(...[[b[0], b[2]], [b[0], b[3]], [b[1], b[2]], [b[1], b[3]]].map(q => dist(p, q))));
// where work happens, from the words of a name or a title (an activity's own piece comes from its component first)
const NAMED = [[/\bT(\d)\b/, m => 'hi-tower-t' + m[1]], [/utility gallery|cross-passage|through the tube/i, () => 'hi-tunnel-tube']];
const pad = l => head(l.title).toLowerCase() + ' laydown';   // the towers laydown
// what a crew needs lifted: the work, the loads, and what lifts them
const job = a => /glaziers/.test(a.crew) ? ['curtain wall', 'curtain wall units', 'crane, hoist or mast climber'] : ['structure', 'rebar and formwork', 'crane'];

// the findings, each { n, rule, what, where: [[kind, id]], area, place, why: [[text, [[kind, id]]]], fix }, and the checks that came out clear
export function review(R, today = TODAY) {
  const mine = r => r.project === PROJECT, end = plus(today, AHEAD), out = [], clear = [], byId = new Map();
  for (const [kind, rs] of Object.entries(R)) if (Array.isArray(rs)) for (const r of rs) if (mine(r) && !byId.has(r.id)) byId.set(r.id, [kind, r]);
  const E = new Map(R['model-elements'].filter(mine).map(e => [e.id, e])), wbs = new Map(R.wbs.filter(mine).map(w => [w.id, w]));
  const acts = R.activities.filter(mine), act = id => acts.find(a => a.id === id);
  const top = w => wbs.get(w?.parent)?.parent ? top(wbs.get(w.parent)) : w;   // an area: the top of the work breakdown, below the project
  const areaOf = a => top(wbs.get(a?.wbs)) ?? wbs.get('harbour-island-general');
  const place = text => NAMED.map(([re, f]) => text.match(re) && f(text.match(re))).filter(id => E.has(id)).slice(0, 1);
  const elementOf = c => R['model-elements'].find(e => e.element === c.name)?.id;
  const pieces = a => [...new Set([...R.components.filter(c => c.activity === a.id).map(elementOf), ...place(a.name)])].filter(id => E.has(id));
  const named = id => { const t = E.get(id).element.replace(/<\d+>$/, ''); return /^Tower /.test(t) ? t.slice(6) : 'the ' + t.toLowerCase() };
  const under = a => a.start <= today, live = a => a.crew && a.finish >= today && a.start <= end, ahead = acts.filter(live);
  const when = a => under(a) ? `under way (${a.pct}%), to ${dmy(a.finish)}` : `${dmy(a.start)} to ${dmy(a.finish)}`;
  const did = a => [`${a.crew}, ${when(a)}`, [['activities', a.id]]], at = ps => ps.map(p => ['model-elements', p]);
  const add = (rule, what, where, a, why, fix) => {
    const f = { rule, what, where, area: areaOf(a), why, fix, place: where.map(([k, id]) => k === 'laydown' ? 'the ' + pad(byId.get(id)[1]) : named(id)).join(', ') };
    out.push(f); return f;
  };
  // a tower crane stands at the centre of the piece it climbs today (assumed); a barge works from the water
  const cranes = R.fleet.filter(f => mine(f) && f.kind === 'Crane' && f.status === 'On site').flatMap(f => {
    const jib = +(f.size.match(/Jib (\d+) m/) ?? [])[1], serve = links(f).map(act).find(a => a && under(a) && a.finish >= today);
    const p = jib && serve && pieces(serve)[0], name = f.title.match(/TC-\d+/)?.[0] ?? head(f.title);
    return p ? [{ f, jib, serve, name, core: named(p), at: centre(E.get(p).box) }] : [];
  });
  const off = (c, b, what) => [`${c.name}, assumed at ${c.core}'s core: ${what} is ${nearest(b, c.at)} to ${farthest(b, c.at)} m off, its jib ${c.jib} m`,
    [['fleet', c.f.id]]];

  // 1. lifts on a tall piece: a tower crane whose jib covers all of it, on site to the end of the work
  const grade = E.get('hi-island-fill')?.box[5] ?? 0, high = p => Math.round(E.get(p).box[5] - grade), tall = new Map();
  for (const a of ahead.filter(a => LIFTS.test(a.crew))) for (const p of pieces(a).filter(p => high(p) > TALL)) tall.set(p, [...tall.get(p) ?? [], a]);
  for (const [p, as] of tall) {
    const b = E.get(p).box, c = cranes.find(c => farthest(b, c.at) <= c.jib), gone = as.filter(a => c?.f.until < a.finish);
    if (c && !gone.length) clear.push([`${c.name} reaches all of ${named(p)}, to the end of its lifts`, [['fleet', c.f.id]]]);
    for (const a of gone) add('Crane', `${c.name} leaves ${named(p)} ${dmy(c.f.until)}; its ${job(a)[0]} runs to ${dmy(a.finish)}`, at([p]), a,
      [[`${c.name} on site to ${dmy(c.f.until)}, then ${c.f.next}`, [['fleet', c.f.id]]], did(a)],
      `Record the ${job(a)[2]} for ${named(p)}'s ${job(a)[1]} after ${dmy(c.f.until)}, or keep ${c.name} to ${dmy(a.finish)}.`);
    if (c) continue;
    const why = as.map(a => [`${a.crew}, ${when(a)}, on a piece ${high(p)} m tall`, [['activities', a.id]]]), now = as.find(under), next = as.find(a => !under(a));
    add('Crane', `No crane in the records reaches ${named(p)}`, at([p]), as[0], cranes.length ? [...why, off(cranes[0], b, named(p))] : why, now
      ? `Record the ${job(now)[2]} that lifts ${named(p)}'s ${job(now)[1]}` + (next ? `, and plan the lifts for its ${job(next)[1]} from ${dmy(next.start)}.` : '.')
      : `Put a tower crane on ${named(p)}'s core by ${dmy(next.start)}, or record the crane or hoist that will lift there.`);
  }
  // 2. a laydown out of reach of the tower crane that serves its area
  const laid = R.laydown.filter(l => mine(l) && l.from <= end && l.until >= today);
  const serves = (c, l) => areaOf(c.serve).name.toLowerCase().split(' ').some(w => w.length > 3 && head(l.title).toLowerCase().includes(w));
  for (const l of laid) for (const c of cranes.filter(c => serves(c, l))) {
    const m2 = (l.box[1] - l.box[0]) * (l.box[3] - l.box[2]);
    if (nearest(l.box, c.at) <= c.jib) { clear.push([`${c.name} reaches the ${pad(l)}`, [['laydown', l.id]]]); continue }
    add('Crane', `${c.name} cannot reach the ${pad(l)}`, [['laydown', l.id]], c.serve,
      [[`${m2.toLocaleString('en-CA')} m² for ${l.title.split(': ')[1]}, ${dmy(l.from)} to ${dmy(l.until)}`, [['laydown', l.id]]], off(c, l.box, 'the pad')],
      `Set a pick-up zone inside ${c.name}'s ${c.jib} m reach, fed from the pad by telehandler, or move the pad within reach.`);
  }
  // 3. a design package not issued for construction 16 weeks before its work starts
  const below = id => { const ws = [id]; for (const w of wbs.values()) if (ws.includes(w.parent)) ws.push(w.id); return ws };
  for (const p of R.packages.filter(mine)) {
    const ws = p.cwp ? below(p.cwp) : [], a = acts.filter(a => a.crew && (links(p).includes(a.id) || ws.includes(a.wbs))).sort(first)[0];
    if (!a || a.finish < today) continue;
    if (/construction/i.test(p.status)) { clear.push([`${head(p.title)}: issued for construction, rev ${p.rev}`, [['packages', p.id]]]); continue }
    const coming = p.forecast > today, ifc = coming ? p.forecast : today, gap = days(ifc, a.start), late = days(p.planned, p.forecast);
    if (gap >= LEAD) continue;
    const state = `${p.status.toLowerCase()}, rev ${p.rev}, ${p.discipline.toLowerCase()}`
      + (coming ? `: to be issued for construction ${dmy(p.forecast)}` + (late > 0 ? `, ${late} days late on plan` : '') : '');
    const by = plus(a.start, -LEAD), move = ` move the start to ${dmy(plus(ifc, LEAD))}.`;
    const f = add('Design', `${head(p.title)}: design not issued for construction in time`, at(pieces(a).slice(0, 1)), a,
      [[state, [['packages', p.id]]], [`starts ${dmy(a.start)}: ${gap} days ${coming ? 'after that' : 'from today'}, under ${LEAD / 7} weeks`, [['activities', a.id]]]],
      by < today ? `Already inside ${LEAD / 7} weeks: buy its long-lead items at award, or${move}` : `Issue it for construction by ${dmy(by)}, or${move}`);
    const open = R.requirements.filter(q => mine(q) && q.status !== 'Met' && links(q).includes(p.id));
    f.why.push(...open.map(q => [`still open: ${q.title.toLowerCase()}: ${q.have}`, [['requirements', q.id]]]));
    const award = R.commitments.filter(r => links(p).includes(r.id) && r.status !== 'Committed');
    f.why.push(...award.map(r => [`${r.status.toLowerCase()}, award expected ${dmy(r.expected)}`, [['commitments', r.id]]]));
  }
  // 4. an open RFI on work under way or starting soon; how soon the work reaches it, where a work package and an assumption say
  for (const q of R.rfis.filter(q => mine(q) && q.status === 'Open')) for (const a of links(q).map(act).filter(a => a && live(a))) {
    const over = days(q.due, today), soon = under(a) ? 'under way' : 'starting soon';
    const state = `open with ${q.to}, due ${dmy(q.due)}` + (over > 0 ? `, ${over} days overdue` : '') + (q.expected ? `, answer expected ${dmy(q.expected)}` : '');
    const f = add('RFI', `${head(q.title).replace(/\?$/, '')}: open RFI on work ${soon}`, at(pieces(a)), a, [[state, [['rfis', q.id]]], did(a)],
      `Close it with ${q.to} before more of the work is built, and hold what it covers until then.`);
    // the level it asks about, the level reached (a work package's notes) and a floor every so many days (an assumption)
    const need = +(q.title.match(/level (\d+)/) ?? [])[1];
    const w = links(q).map(id => wbs.get(id)).find(w => /level \d+/i.test(w?.notes ?? '')), now = w && +w.notes.match(/level (\d+)/i)[1];
    const cycle = R.assumptions.find(s => mine(s) && s.status === 'Open' && links(s).includes(a.id) && /every (\w+) days/.test(s.title));
    const k = cycle && NUMBER.indexOf(cycle.title.match(/every (\w+) days/)[1]);
    if (!(need > now && k > 0)) continue; const date = plus(today, Math.round((need - now) * k * 7 / 5));
    f.level = { need, date }; f.fix = `Close it with ${q.to} before level ${need}, about ${dmy(date)}, and hold that level until then.`;
    f.why.push([`at level ${now}, a floor every ${count(k)} working days: level ${need} about ${dmy(date)}`, [['wbs', w.id], ['assumptions', cycle.id]]]);
  }
  // 5. a submittal that blocks its work, or comes due too late for it: a line on a finding it names, or a finding of its own
  for (const s of R.submittals.filter(mine)) {
    const via = id => act(id) ?? (byId.get(id)?.[0] === 'rfis' ? links(byId.get(id)[1]).map(act) : []);
    const a = links(s).flatMap(via).find(a => a && live(a)), st = s.status.toLowerCase(); if (!a) continue;
    if (/^Approved/.test(s.status)) { clear.push([`${s.title.split(', ')[0].replace(': ', ', ')}: ${st}`, [['submittals', s.id]]]); continue }
    const late = !under(a) && days(s.due, a.start) < LEAD; if (!BLOCKED.test(s.status) && s.due >= today && !late) continue;
    const host = out.find(f => f.why.some(([, c]) => c.some(([, id]) => links(s).includes(id)))), lv = host?.level, exp = s.expected ?? s.due;
    let text = `${st}${/due/.test(st) ? ':' : ', due'} ${dmy(s.due)}` + (late ? `, ${days(s.due, a.start)} days before the work starts` : '');
    if (s.expected) text += `, expected ${dmy(s.expected)}`;
    if (lv && exp >= lv.date) text += `, ${exp === lv.date ? 'the day' : `${days(lv.date, exp)} days after`} the work reaches level ${lv.need}`;
    if (host) { host.why.push([text, [['submittals', s.id]]]); continue }
    add('Submittal', `${head(s.title)}: not approved, on work ${under(a) ? 'under way' : 'starting soon'}`, at(place(s.title).length ? place(s.title) : pieces(a)), a,
      [[text, [['submittals', s.id]]], did(a)], 'Resubmit it now, and hold the work it covers until it is approved.');
  }
  // 6. crews in one place at once for two weeks or more, where the plan does not run them together (linked by with, at any remove)
  const group = new Map(acts.map(a => [a.id, a.id])), root = id => group.get(id) === id ? id : root(group.get(id)), crowd = new Map();
  for (const a of acts) for (const id of list(a.with).filter(id => group.has(id))) group.set(root(a.id), root(id));
  for (const a of ahead) for (const b of ahead) if (a.id < b.id && a.crew !== b.crew && root(a.id) !== root(b.id)) {
    const from = [a.start, b.start, today].sort()[2], to = a.finish < b.finish ? a.finish : b.finish;
    for (const p of days(from, to) < OVERLAP ? [] : pieces(a).filter(p => pieces(b).includes(p))) {
      const g = crowd.get(p) ?? crowd.set(p, { as: new Set(), from, to }).get(p);
      g.as.add(a).add(b); g.from = from < g.from ? from : g.from; g.to = to > g.to ? to : g.to;
    }
  }
  for (const [p, g] of crowd) {
    const as = [...g.as].sort(first), on = d => as.filter(b => b.start <= d && b.finish >= d).length;
    const most = Math.max(...as.map(a => on(a.start > today ? a.start : today)));   // the most at work there on one day
    add('Crews', `${cap(count(most))} crews at once in ${named(p)}`, at([p]), as.at(-1),
      as.map(a => [`${a.crew}, ${dmy(a.start)} to ${dmy(a.finish)}`, [['activities', a.id]]]),
      `One crew at a time in ${named(p)}, or a shared access plan and one coordinator from ${dmy(g.from)} to ${dmy(g.to)}.`);
  }
  // 7. a laydown in use on the route of work in the same weeks, the route walked a metre at a time
  const across = (l, s, n = Math.ceil(dist(s.from, s.to))) => [...Array(n).keys()]
    .filter(i => inBox(l.box, [0, 1].map(j => s.from[j] + (s.to[j] - s.from[j]) * (i + 0.5) / n))).length;
  for (const l of laid) for (const a of ahead.filter(a => a.start <= l.until && a.finish >= l.from)) for (const p of pieces(a)) {
    const m = E.get(p).shapes.filter(s => s.from).reduce((m, s) => m + across(l, s), 0);
    if (m) add('Laydown', `The ${pad(l)} sits on ${named(p)}'s route`, [['laydown', l.id], ...at([p])], a,
      [[`holds ${l.title.split(': ')[1]}, ${dmy(l.from)} to ${dmy(l.until)}`, [['laydown', l.id]]],
        [`${a.crew}, ${when(a)}: ${named(p)} crosses the pad for ${m} m`, [['activities', a.id]]]],
      `Move the pad clear of ${named(p)}, or build that stretch first, before the pad fills.`);
  }
  // 8. in-water work a water permit names, inside the permit's dates
  for (const p of R.permits.filter(p => mine(p) && PERMIT.test(p.title))) for (const a of links(p).map(act).filter(a => a && live(a))) {
    const spare = days(a.finish, p.expires), ok = p.status === 'Issued' && p.issued <= a.start && spare >= 0;
    if (ok) clear.push([`${head(a.name)}: ends ${dmy(a.finish)}, inside its permit to ${dmy(p.expires)}, ${spare} days spare`, [['permits', p.id]]]);
    else add('Water', `${head(a.name)}: in-water work outside its permit`, at(pieces(a)), a, [did(a), [p.status.toLowerCase(), [['permits', p.id]]]],
      `Have the permit cover ${dmy(a.start)} to ${dmy(a.finish)} before the work goes on, or move the work into its window.`);
  }
  out.sort((x, y) => (+x.area.seq || 99) - (+y.area.seq || 99)).forEach((f, i) => f.n = i + 1);
  return { findings: out, clear, byId, E, cranes, laid, end };
}

// the page: a plan from above with the findings as numbered markers, a filter by area, the rows, the checks that came out clear
const VIEW = [-470, 715, -320, 470];
// PATH opens an activity; Site shows the laydowns on its map; the 4D page a piece of the model
const HREF = { activities: id => `../apps/path.html?show=${encodeURIComponent(id)}`, laydown: () => '../apps/site.html' };
export async function show() {
  const $ = s => document.querySelector(s), canvas = $('#plan'), g = canvas.getContext('2d'), narrow = matchMedia('(max-width: 899px)');
  const tok = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  try {
    const R = fresh(), { findings, clear, byId, E, cranes, laid, end } = review(R), decided = new Map();
    const areas = [...new Map(findings.map(f => [f.area.id, f.area])).values()], compOf = id => R.components.find(c => c.name === E.get(id).element);
    const started = id => R.activities.find(a => a.id === compOf(id)?.activity)?.start <= TODAY;
    const shown = () => findings.filter(f => !area || f.area.id === area), words = s => esc(s).replace(/\bRFI\b/, abbr('RFI'));
    let sel = 0, area = '', spots = [];
    const chip = ([kind, id]) => {
      const r = byId.get(id)?.[1], c = kind === 'model-elements' && compOf(id)?.id, tip = esc(String(r?.title ?? r?.name ?? r?.element ?? id).replace(/<\d+>$/, ''));
      const href = c ? `4d.html?show=${c}&for=${c}` : HREF[kind]?.(id) ?? `../apps/${APPS.find(a => a.data === kind).id}.html?show=${encodeURIComponent(id)}`;
      return `<a class="id" href="${href}" title="${tip}"><span>${esc(id)}</span></a>`;
    };
    // where a piece sits on the plan: the middle of its first box in view, or of the last stretch of its route
    const spot = id => {
      const e = E.get(id), b = e?.shapes.find(s => !s.from), s = e?.shapes.at(-1);
      if (b) return centre([Math.max(b[0], VIEW[0]), Math.min(b[1], VIEW[1]), Math.max(b[2], VIEW[2]), Math.min(b[3], VIEW[3])]);
      return e ? centre([s.from[0], s.to[0], s.from[1], s.to[1]]) : centre(byId.get(id)[1].box);
    };
    const draw = () => {
      const w = canvas.clientWidth, k = w / (VIEW[1] - VIEW[0]), h = Math.round(k * (VIEW[3] - VIEW[2])), dpr = devicePixelRatio || 1;
      canvas.style.height = h + 'px'; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const P = (x, y) => [(x - VIEW[0]) * k, (VIEW[3] - y) * k], busy = [];   // busy: a box around each name and marker drawn
      const pen = (colour, width, dash = []) => { g.strokeStyle = tok(colour); g.lineWidth = width; g.setLineDash(dash) };
      const rect = (b, fill) => {
        const [x, y] = P(b[0], b[3]); g.beginPath(); g.rect(x, y, (b[1] - b[0]) * k, (b[3] - b[2]) * k);
        if (fill) { g.fillStyle = tok(fill); g.fill() }
      };
      const font = n => g.font = `${n} ${tok('--fs-1')} ${getComputedStyle(document.body).fontFamily}`;
      const label = (t, x, y, colour, align = 'center') => {
        const half = g.measureText(t).width / 2;
        g.textAlign = align; pen('--bg', 3); g.strokeText(t, x, y); g.fillStyle = tok(colour); g.fillText(t, x, y);
        busy.push({ x: x + half * ({ left: 1, right: -1 }[align] ?? 0), y, hw: half + 2, hh: 8 });
      };
      const free = (x, y) => x > 13 && x < w - 13 && y > 13 && y < h - 13 && busy.every(o => Math.abs(o.x - x) >= o.hw + 22 || Math.abs(o.y - y) >= o.hh + 22);
      for (const s of E.get('hi-island-fill').shapes) rect(s, '--soft');
      // the pieces, filled once their work has started, and the laydowns; the chosen finding's in --act
      const lit = new Set(findings.find(f => f.n === sel)?.where.map(x => x[1]));
      for (const e of E.values()) if (!/^(Harbour|Shoreline|Reclaimed Island|Seawall)</.test(e.element)) for (const s of e.shapes) {
        pen(lit.has(e.id) ? '--act' : '--slate-4', (lit.has(e.id) ? 2 : 1) * (s.from ? 2 : 1), started(e.id) ? [] : [4, 3]);
        if (s.from) { g.beginPath(); g.moveTo(...P(...s.from)); g.lineTo(...P(...s.to)) } else rect(s, started(e.id) && '--slate-1');
        g.stroke();
      }
      for (const l of laid) { rect(l.box, '--slate-2'); pen(lit.has(l.id) ? '--act' : '--mut', lit.has(l.id) ? 3 : 1, [4, 3]); g.stroke() }
      // names: a tower's above it, and the crane's by its reach
      font(700); g.textBaseline = 'middle';
      for (const e of E.values()) if (/^Tower /.test(e.element)) label(e.element.slice(6, -3), P(...centre(e.box))[0], P(0, e.box[3])[1] - 9, '--ink');
      for (const c of cranes) {
        const [x, y] = P(...c.at), r = c.jib * k;
        pen('--act', 1.5, [6, 4]); g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.stroke();
        g.setLineDash([]); label(c.name, x - r * 0.72, y + r * 0.72 + 6, '--act', 'right');
      }
      // markers: one for each finding, on its piece or as near as leaves it a 44 px target, with a leader back
      spots = [];
      for (const f of shown()) {
        const [ax, ay] = P(...spot(f.where[0][1])), tries = [[ax, ay]];
        for (let d = 8; d <= 200; d += 8) for (let i = 0; i < 16; i++) tries.push([ax + d * Math.cos(i * Math.PI / 8), ay + d * Math.sin(i * Math.PI / 8)]);
        const [x, y] = tries.find(([x, y]) => free(x, y)) ?? [ax, ay];
        spots.push({ x, y, f, from: [ax, ay] }); busy.push({ x, y, hw: 22, hh: 22 });
      }
      pen('--ink', 1.5); g.fillStyle = tok('--ink');
      for (const { x, y, from } of spots) if (dist([x, y], from) > 11) {
        g.beginPath(); g.moveTo(x, y); g.lineTo(...from); g.stroke(); g.beginPath(); g.arc(...from, 3, 0, 2 * Math.PI); g.fill();
      }
      font(700); g.textAlign = 'center';
      for (const { x, y, f } of spots) {
        const on = f.n === sel;
        g.beginPath(); g.arc(x, y, on ? 13 : 11, 0, 2 * Math.PI); g.fillStyle = tok(on ? '--act' : decided.has(f.n) ? '--closed' : '--risk'); g.fill();
        pen('--bg', 2); g.stroke(); g.fillStyle = tok(on ? '--on-act' : '--bg'); g.fillText(f.n, x, y + 1);
      }
    };
    const row = f => {
      const open = sel === f.n, d = decided.get(f.n), sub = `${esc(f.rule)} · ${esc(cap(f.place))}${d ? ` · <b>${d}</b>` : ''}`;
      const html = `<li data-n="${f.n}" class="${open ? 'on' : ''}"><button class="sel" aria-expanded="${open}"><span class="num${d ? ' done' : ''}">${f.n}</span>`
        + `<span class="what">${words(f.what)}</span><span class="sub">${sub}</span></button>`;
      if (!open) return html + '</li>';
      const why = f.why.map(([t, c]) => `<li>${words(t)} ${c.map(chip).join(' ')}</li>`).join('');
      const choose = d ? `<p class="said">${cap(d)} on this page. Nothing is saved.</p><button class="k-btn quiet undo">Undo</button>`
        : '<button class="k-btn yes">Accept</button><button class="k-btn quiet no">Turn down</button>';
      return html + `<div class="more"><p class="ids">Where: ${f.where.map(chip).join(' ')}</p><ul class="why">${why}</ul>`
        + `<div class="fix"><p><b>Proposed:</b> ${esc(f.fix)}</p>${choose}</div></div></li>`;
    };
    const render = () => {
      const n = v => [...decided.values()].filter(d => d === v).length, said = ['accepted', 'turned down'].filter(n).map(v => `<b>${n(v)}</b> ${v}`);
      $('#sum').innerHTML = `<b>${findings.length}</b> findings in <b>${areas.length}</b> areas · <b>${clear.length}</b> checks clear`
        + (said.length ? ` · ${said.join(', ')}, on this page only` : '');
      $('#areas').innerHTML = [['', 'All', findings.length], ...areas.map(a => [a.id, a.name, findings.filter(f => f.area.id === a.id).length])]
        .map(([id, name, c]) => `<button class="k-btn" data-area="${id}" aria-pressed="${area === id}">${esc(name)} <b>${c}</b></button>`).join('');
      $('#rows').innerHTML = shown().map(row).join('');
      canvas.setAttribute('aria-label', `Harbour Island from above with ${shown().length} findings numbered on it`);
      draw();
    };
    $('#rows').addEventListener('click', e => {
      const n = +e.target.closest('li[data-n]')?.dataset.n, kind = ['sel', 'yes', 'no', 'undo'].find(c => e.target.closest('button')?.classList.contains(c));
      if (!kind || !n) return;
      if (kind === 'sel') sel = sel === n ? 0 : n;
      else if (kind === 'undo') decided.delete(n);
      else decided.set(n, kind === 'yes' ? 'accepted' : 'turned down');
      render();
      $(`#rows li[data-n="${n}"] button.${kind === 'sel' ? 'sel' : kind === 'undo' ? 'yes' : 'undo'}`)?.focus({ preventScroll: true });
    });
    $('#areas').addEventListener('click', e => {
      const b = e.target.closest('button'); if (b) { area = b.dataset.area; sel = shown().some(f => f.n === sel) ? sel : 0; render() }
    });
    canvas.addEventListener('click', e => {   // a marker opens its row, scrolled below the plan where the plan sticks
      const b = canvas.getBoundingClientRect(), s = spots.find(s => Math.abs(s.x - e.clientX + b.left) <= 22 && Math.abs(s.y - e.clientY + b.top) <= 22);
      sel = s && s.f.n !== sel ? s.f.n : 0;
      render();
      const r = $('#rows li.on')?.getBoundingClientRect(), low = narrow.matches ? $('.plan').offsetHeight : 0;
      if (r && (r.top < low || r.bottom > innerHeight)) scrollBy({ top: r.top - low - 8, behavior: 'smooth' });
    });
    $('#end').textContent = dmy(end);
    $('#clear').innerHTML = clear.map(([t, c]) => `<li><span class="ok" aria-hidden="true">✓</span><span>${words(t)}</span> ${c.map(chip).join(' ')}</li>`).join('');
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
    addEventListener('resize', draw);
    render();
  } catch (e) { $('#sum').textContent = 'It stopped: ' + e.message; console.error(e) }
  document.body.dataset.done = '1';
}
