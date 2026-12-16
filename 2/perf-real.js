// Real workloads for TaskIAP 2.0's measuring page (2/perf.html): each one in Sprout 2.0 (compiled), in 1.0's Sprout
// (sproutsql/) and in plain JavaScript, at the same sizes, with the result checked to be the same in all three. The data
// (actions, punch items, constraints) is made in JavaScript and handed to each as a value; only the programs are Sprout.
// A tap or a keystroke is a response: its turn should finish within about 100 ms (docs/EVENT-LOOP.md rule 16).
const K = n => n.toLocaleString('en-CA'), RESPONSE = 100;
const median = async (f, k = 5) => { await f(-1); const ms = []; let v; for (let i = 0; i < k; i++) { const t = performance.now(); v = await f(i); ms.push(performance.now() - t) } ms.sort((a, b) => a - b); return [ms[k >> 1], v] };
const within = ms => ms <= RESPONSE ? `within the ${RESPONSE} ms a response has` : `over the ${RESPONSE} ms a response has`;

// ---- 1. a notebook keystroke: a 200-line page, one number changed, every value worked out again
const block2 = (k, a) => `a-${k} : (${a} mod 50 + 1)\nb-${k} : (a-${k} * 2 + 3)\np-${k} : [w : a-${k}, h : (b-${k} / 2), area : (w * h)]
f-${k} : [x y | if (x > y) ["big", "small"]]\nxs-${k} : (10 times [n | n * a-${k}])\ns-${k} : (xs-${k} fold [0, [t n | t + n]])\nr-${k} : p-${k} .. [w := 5]
msg-${k} : "area {r-${k} area} and {f-${k} [s-${k}, 10]}"\nc-${k} : (true match [s-${k} < 0, "neg", s-${k} = 0, "zero", any, "pos"])\n#about-${k} : "block ${k}: numbers, a cell, a copy, a choice"`;
const block1 = (k, a) => `a-${k} : ${a} % 50 + 1\nb-${k} : a-${k} * 2 + 3\np-${k} :\n  w : a-${k}\n  h : b-${k} / 2\n  area : [left w * (left h)]
f-${k} : [x y : 0 | x > y ["big"] else ["small"]]\nxs-${k} : range 10 collect [n | n * a-${k}]\ns-${k} : xs-${k} fold [0, [t n | t + n]]\nr-${k} : p-${k} with [w : 5]
msg-${k} : "area [r-${k} area] and [f-${k} [s-${k}, 10]]"\nc-${k} : cond [s-${k} < 0, "neg", s-${k} = 0, "zero", any, "pos"]`;
const notebookJS = (n, first) => Array.from({ length: n }, (_, i) => { const k = i + 1, a = (k === 1 ? first : k) % 50 + 1, b = a * 2 + 3, s = 55 * a;
  return `area ${5 * (b / 2)} and ${s > 10 ? 'big' : 'small'}|${s < 0 ? 'neg' : s === 0 ? 'zero' : 'pos'}` }).join(';');

// ---- 2. a punch list tap: the tap, the update, the save carried out in SQLite, the screen described again
const punch2 = `status : [item day | true match [item done, "closed", item due < day, "late", any, "open"]]
close : [s id | closed : (s items keep [i | i id = id]) 1 .. [done := true], closed save, s items := (s items each [i | if (i id = id) [closed, i]]), s]
update : [state event | event on match ["close", close [state, event id], any, state]]
draw : [s | column [heading "Punch list, {s today}", column (s items each [i | row [chip (status [i, s today]), label (i what), chip (i trade), if (i done) [nothing, button ["Close", [on : "close", id : i id]]]]])]]`;
const punch1 = `status : [item day | item done ["closed"] else [item due < day ["late"] else ["open"]]]
close : [s id | s with [items : s items collect [i | i id = id [i with [done : true]] else [i]]]]
new : event on = "close" [close [state, event id]] else [state]
closed : new items keep [i | i id = event id] @ 1
r : [tag : "column", heading : "Punch list, [new today]", rows : new items collect [i | [tag : "row", status : status [i, new today], what : i what, trade : i trade, button : i done ["-"] else ["Close"]]]]`;
export { punch2, punch1, cpm2, activities };
export const items = n => Array.from({ length: n }, (_, i) => ({ id: `i-${i + 1}`, what: `Item ${i + 1} to finish`, trade: ['doors', 'painting', 'electrical', 'drywall'][i % 4],
  due: `2026-${String(11 + (i % 2)).padStart(2, '0')}-${String(1 + (i * 7) % 28).padStart(2, '0')}`, done: i % 7 === 0 }));

export const shape1 = (S1, r) => ({ tag: 'column', $: [{ tag: 'heading', text: S1.format(r.field('heading')) }, { tag: 'column', $: S1.partsOf(r.field('rows')).map(x => ({ tag: 'row', $: [
  { tag: 'chip', text: S1.format(x.field('status')) }, { tag: 'label', text: S1.format(x.field('what')) }, { tag: 'chip', text: S1.format(x.field('trade')) },
  S1.format(x.field('button')) === 'Close' ? { tag: 'button', text: 'Close' } : { tag: 'nothing' }] })) }] });
export const drawJS = s => ({ tag: 'column', $: [{ tag: 'heading', text: `Punch list, ${s.today}` }, { tag: 'column', $: s.items.map(i => ({ tag: 'row', $: [
  { tag: 'chip', text: i.done ? 'closed' : i.due < s.today ? 'late' : 'open' }, { tag: 'label', text: i.what }, { tag: 'chip', text: i.trade }, i.done ? { tag: 'nothing' } : { tag: 'button', text: 'Close' }] })) }] });
// ---- 3. a procedure over 1,000 actions: the late ones (due before today, not done), and a notice to each owner
const late2 = 'go : [actions today | late : (actions keep [a | a due < today and (a done = false)]), sent : (late each [a | [owner : a owner, about : a id] notify]), sent #count]';
const late1 = 'late : actions keep [a | a due < today and (a done = false)]\nr : late collect [a | [owner : a owner, about : a id]]';
const actions = n => Array.from({ length: n }, (_, i) => ({ id: `a-${i + 1}`, owner: `person-${i % 20}`, due: `2026-${String(9 + (i % 4)).padStart(2, '0')}-${String(1 + (i * 11) % 28).padStart(2, '0')}`, done: i % 3 === 0 }));

// ---- 4. a model rebuild: a stair's numbers, one changed (no geometry, just the Sprout)
const stair2 = f => `floor-to-floor : ${f}\nrisers : (floor-to-floor / 175 floor + 1)\nrise : (floor-to-floor / risers)\ntreads : (risers - 1)\ngoing : 280\nrun : (treads * going)\nwidth : 1200\nwaist : 150
steps : (risers times [i | [n : i, height : (i * rise), nosing : ((i - 1) * going)]])\nstep-volume : (rise * going / 2 * width)\nsteps-volume : (treads * step-volume)\nwaist-volume : (waist * run * width)
landing : [depth : 1200, volume : (1200 * width * waist)]\nconcrete : (steps-volume + waist-volume + (landing volume))\nheights : (steps fold [0, [t s | t + (s height)]])\ncheck : (if (rise > 180) ["too steep", "fine"])
"{risers} risers, {concrete / 1000000 floor} litres of concrete, {heights}, {check}"`;
const stair1 = f => `floor-to-floor : ${f}\nrisers : floor-to-floor / 175 floor + 1\nrise : floor-to-floor / risers\ntreads : risers - 1\ngoing : 280\nrun : treads * going\nwidth : 1200\nwaist : 150
steps : range risers collect [i | [n : i, height : i * rise, nosing : (i - 1) * going]]\nstep-volume : rise * going / 2 * width\nsteps-volume : treads * step-volume\nwaist-volume : waist * run * width
landing : [depth : 1200, volume : 1200 * width * waist]\nconcrete : steps-volume + waist-volume + (landing volume)\nheights : steps fold [0, [t s | t + (s height)]]\ncheck : rise > 180 ["too steep"] else ["fine"]
r : "[risers] risers, [concrete / 1000000 floor] litres of concrete, [heights], [check]"`;
const stairJS = f => { const risers = Math.floor(f / 175) + 1, rise = f / risers, treads = risers - 1, going = 280, run = treads * going, width = 1200, waist = 150;
  let heights = 0; for (let i = 1; i <= risers; i++) heights += i * rise;
  const concrete = treads * (rise * going / 2 * width) + waist * run * width + 1200 * width * waist;
  return `${risers} risers, ${Math.floor(concrete / 1000000)} litres of concrete, ${+heights.toPrecision(15)}, ${rise > 180 ? 'too steep' : 'fine'}` };

// ---- 5. a critical path's forward pass over 5,000 constraints (1,000 activities, finish to start, each after up to 5 before it)
const cpm2 = 'go : [acts | finish : (acts fold [[], [done a | es : (a preds fold [0, [m p | m max (done p)]]), done .. [es + (a d)]]]), finish fold [0, [m f | m max f]]]';
const cpm1 = 'finish : acts fold [[], [done a | es : (a preds) fold [0, [m p | e : done @ p, m > e [m] else [e]]], done .. [es + (a d)]]]\nr : finish fold [0, [m f | m > f [m] else [f]]]';
const activities = n => Array.from({ length: n }, (_, i) => ({ d: 1 + (i * 7) % 10, preds: Array.from({ length: Math.min(i, 5) }, (_, k) => 1 + (i * 31 + k * 17) % i) }));

export async function measure({ C, up2, S1, sq, add, effects, small }) {
  const one = x => Array.isArray(x) ? S1.valueCellOf(x.map(one)) : x && typeof x === 'object' ? S1.valueCellOf([], new Map(Object.entries(x).map(([k, v]) => [k, one(v)]))) : x;
  const two = x => C.fromJS(x), same = (what, a, b, c) => add(`${what}: the same result in all three`, 0, 1, a === b && b === c ? 'passed' : `failed: 2.0 ${String(a).slice(0, 60)} · 1.0 ${String(b).slice(0, 60)} · JS ${String(c).slice(0, 60)}`, 'check', a === b && b === c);
  const db = new sq.oo1.DB(':memory:'); db.exec('create table records(v integer primary key, kind text, id text, value text)');
  const store = (kind, id, value) => db.exec({ sql: 'insert into records(kind, id, value) values (?, ?, ?)', bind: [kind, id, value] });
  const turn = (fx, carry) => { const held = []; effects.on = e => (held.push(e), true); try { const r = fx(); db.exec('begin'); for (const e of held) carry(e); db.exec('commit'); return r } finally { effects.on = null } };
  const S1load = (src, host) => S1.load(src, { host });

  // 1
  { const n = small ? 5 : 20, page2 = a => Array.from({ length: n }, (_, i) => block2(i + 1, i ? i + 1 : a)).join('\n'), page1 = a => Array.from({ length: n }, (_, i) => block1(i + 1, i ? i + 1 : a)).join('\n');
    const lines = page2(1).split('\n').length, sum2 = c => Array.from({ length: n }, (_, i) => `${C.show(c.f.get('msg-' + (i + 1)).v)}|${C.show(c.f.get('c-' + (i + 1)).v)}`).join(';');
    const sum1 = c => Array.from({ length: n }, (_, i) => `${S1.format(c.field('msg-' + (i + 1)))}|${S1.format(c.field('c-' + (i + 1)))}`).join(';');
    const [m2, v2] = await median(i => sum2(C.exec(C.load(page2(7 + i)), up2).cell)), [m1, v1] = await median(i => sum1(S1load(page1(7 + i), {}))), [mj, vj] = await median(i => notebookJS(n, 7 + i));
    add(`1. A keystroke in a ${K(lines)}-line notebook, 2.0`, m2, 1, `the page read, compiled and every cell worked out again; ${within(m2)}`);
    add('   the same in 1.0', m1, 1, `the page compiled and every field read; ${within(m1)}`); add('   the same in plain JavaScript', mj, 1, 'the same values worked out');
    same('1. The notebook', v2, v1, vj) }
  // 2
  { const n = 100, data = items(n), ev = { on: 'close', id: 'i-50' };
    const page = C.exec(C.load(punch2), up2).cell, update = C.get(page, 'update', up2), draw = C.get(page, 'draw', up2), state2 = C.fromJS({ today: '2026-12-04', items: data });
    const tap2 = () => turn(() => C.toJS(C.call(draw, C.call(update, C.list([state2, two(ev)]), up2), up2)), e => store('punch', String(C.get(e.cell, 'id', up2)), C.show(e.cell, 1, 1)));
    const tap1 = () => { const c = S1load(punch1, { state: one({ today: '2026-12-04', items: data }), event: one(ev) }), view = S1.format(c.field('r')), closed = c.field('closed');
      db.exec('begin'); store('punch', 'i-50', S1.format(closed)); db.exec('commit'); return view };
    const tapJS = () => { const s = { today: '2026-12-04', items: data.map(i => i.id === ev.id ? { ...i, done: true } : i) }, closed = s.items.find(i => i.id === ev.id);
      db.exec('begin'); store('punch', closed.id, JSON.stringify(closed)); db.exec('commit');
      return { tag: 'column', rows: s.items.map(i => ({ tag: 'row', status: i.done ? 'closed' : i.due < s.today ? 'late' : 'open', what: i.what, trade: i.trade })) } };
    const [m2, v2] = await median(tap2), [m1, v1] = await median(tap1), [mj, vj] = await median(tapJS);
    add(`2. A tap on a punch list of ${n} items, 2.0`, m2, 1, `the update, the save carried out in SQLite, the screen described again; ${within(m2)}`);
    add('   the same in 1.0', m1, 1, `its items made again from the data each time, then the same; ${within(m1)}`); add('   the same in plain JavaScript', mj, 1, 'the same');
    const closed = (t, w) => (t.match(new RegExp(w, 'g')) || []).length;
    same('2. The punch list', closed(JSON.stringify(v2), '"text":"closed"'), closed(v1, 'status : closed'), vj.rows.filter(r => r.status === 'closed').length) }
  // 3
  { const n = small ? 200 : 1000, data = actions(n), today = '2026-12-04', go = C.get(C.exec(C.load(late2), up2).cell, 'go', up2), acts2 = two(data);
    const run2 = () => turn(() => C.call(go, C.list([acts2, today]), up2), e => store('notice', String(C.get(e.cell, 'about', up2)), C.show(e.cell, 1, 1)));
    const run1 = () => { const c = S1load(late1, { actions: one(data), today }), notes = S1.partsOf(c.field('r')); db.exec('begin'); for (const x of notes) store('notice', x.field('about'), S1.format(x)); db.exec('commit'); return notes.length };
    const runJS = () => { const notes = data.filter(a => a.due < today && !a.done).map(a => ({ owner: a.owner, about: a.id })); db.exec('begin'); for (const x of notes) store('notice', x.about, JSON.stringify(x)); db.exec('commit'); return notes.length };
    const [m2, v2] = await median(run2), [m1, v1] = await median(run1), [mj, vj] = await median(runJS);
    add(`3. A procedure over ${K(n)} actions, 2.0`, m2, 1, `the late ones found, a notice to each owner held to the turn's end, then carried out in SQLite (${v2}); ${within(m2)}`);
    add('   the same in 1.0', m1, 1, `the notices made, then written; ${within(m1)}`); add('   the same in plain JavaScript', mj, 1, 'the same');
    same('3. The procedure', v2, v1, vj) }
  // 4
  { const [m2, v2] = await median(i => C.show(C.exec(C.load(stair2(3000 + 10 * i)), up2).last)), [m1, v1] = await median(i => S1.format(S1load(stair1(3000 + 10 * i), {}).field('r'))), [mj, vj] = await median(i => stairJS(3000 + 10 * i));
    add('4. A stair rebuilt after its floor-to-floor height changes, 2.0', m2, 1, 'its numbers only: risers, steps, volumes; read and compiled each time');
    add('   the same in 1.0', m1, 1, 'compiled and read each time'); add('   the same in plain JavaScript', mj, 1, '');
    same('4. The stair', v2, v1, vj) }
  // 5
  { const n = small ? 200 : 1000, data = activities(n), cons = data.reduce((t, a) => t + a.preds.length, 0), go = C.get(C.exec(C.load(cpm2), up2).cell, 'go', up2), acts2 = two(data);
    const runJS = () => { const fin = []; for (const a of data) { let es = 0; for (const p of a.preds) es = Math.max(es, fin[p - 1]); fin.push(es + a.d) } return Math.max(0, ...fin) };
    const [m2, v2] = await median(() => C.call(go, acts2, up2), 3), [m1, v1] = await median(() => S1load(cpm1, { acts: one(data) }).field('r'), 3), [mj, vj] = await median(runJS);
    add(`5. A critical path's forward pass: ${K(n)} activities, ${K(cons)} constraints, 2.0`, m2, 1, 'finish to start, written in Sprout');
    add('   the same in 1.0', m1, 1, ''); add('   the same in plain JavaScript', mj, 1, '');
    same('5. The critical path', String(v2), String(v1), String(vj)) }
}

// ---- the same 2.0 workloads under different sets of compiler strategies, side by side (2/perf.html): each set's time
// and answer for each; the answers must agree. under(set, f) runs f with set's strategies (2/sprout/harness.js).
export async function side({ C, up2, sq, effects, small, sets, under, label }) {
  const db = new sq.oo1.DB(':memory:'); db.exec('create table records(v integer primary key, kind text, id text, value text)');
  const store = (kind, id, value) => db.exec({ sql: 'insert into records(kind, id, value) values (?, ?, ?)', bind: [kind, id, value] });
  const turn = (fx, carry) => { const held = []; effects.on = e => (held.push(e), true); try { const r = fx(); db.exec('begin'); for (const e of held) carry(e); db.exec('commit'); return r } finally { effects.on = null } };
  const n1 = small ? 5 : 20, page2 = a => Array.from({ length: n1 }, (_, i) => block2(i + 1, i ? i + 1 : a)).join('\n');
  const data2 = items(100), ev = C.fromJS({ on: 'close', id: 'i-50' }), state2 = C.fromJS({ today: '2026-12-04', items: data2 });
  const acts3 = C.fromJS(actions(small ? 200 : 1000)), acts5 = C.fromJS(activities(small ? 200 : 1000));
  const work = [   // [what, a run giving its answer as text]
    ['1. A keystroke in the notebook', () => i => C.show(C.exec(C.load(page2(7 + i)), up2).cell, 1, 1)],
    ['2. A tap on the punch list', () => { const p = C.exec(C.load(punch2), up2).cell, update = C.get(p, 'update', up2), draw = C.get(p, 'draw', up2);
      return () => JSON.stringify(turn(() => C.toJS(C.call(draw, C.call(update, C.list([state2, ev]), up2), up2)), e => store('punch', String(C.get(e.cell, 'id', up2)), C.show(e.cell, 1, 1)))) }],
    ['3. The procedure over actions', () => { const go = C.get(C.exec(C.load(late2), up2).cell, 'go', up2);
      return () => String(turn(() => C.call(go, C.list([acts3, '2026-12-04']), up2), e => store('notice', String(C.get(e.cell, 'about', up2)), C.show(e.cell, 1, 1)))) }],
    ['4. The stair', () => i => C.show(C.exec(C.load(stair2(3000 + 10 * i)), up2).last)],
    ['5. The critical path', () => { const go = C.get(C.exec(C.load(cpm2), up2).cell, 'go', up2); return () => C.show(C.call(go, acts5, up2)) }],
  ];
  const rows = [];
  for (const [what, make] of work) { const row = { what, times: [], answers: [] };
    for (const set of sets) { const [ms, v] = await under(set, async () => { const f = make(); return median(i => f(Math.max(0, i))) }); row.times.push(ms); row.answers.push(v) }
    row.same = row.answers.every(a => a === row.answers[0]); rows.push(row) }
  return { labels: sets.map(label), rows };
}
