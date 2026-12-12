// Experiment 5 (idea 1), second round: uncertain numbers, now Sprout's library (ring 2's gene uncertain, ring 3's tri,
// pert, ± and normal; decision 106), proved on a real schedule. Riverside Tower site offices' activities, read from the
// store as PATH reads them; each one's working days written as an uncertain number (5-uncertain.sp); the critical path
// summed, then every path merged; beside PATH's own P50 and P80 for the same project.
import { store, sprout, reader, text, once, K, ms, dmy, TODAY, cli } from './lab.js';

export const title = 'Uncertain numbers';
export const about = `An uncertain number is written as Sprout reads it: tri [20, 22, 31], or 12 ± 3. It carries 500 samples, drawn once from its shape with the library's seeded draws, and +, -, *, / and max work sample by sample, so a total's spread comes out of plain arithmetic and p-80 reads it. Here the demonstration's Riverside Tower site offices schedule is written that way: each activity's working days an uncertain number from its fastest, likely and slowest, drawn under its own id. First the critical path is summed. Then every path is merged, the schedule's forward pass written with + and max, in whole days, and checked run by run against ring 3's Monte Carlo on the same draws. Open items hold their activities as PATH holds them (a start no sooner than the day each clears). Beside both: what PATH says for the same project, which adds its risks, in 2,000 runs.`;
const PROJECT = 'riverside-tower-site-offices', RUNS = 2000, SEED = 2026, HOLDING = ['rfis', 'submittals', 'permits', 'inventory', 'packages', 'requirements', 'issues', 'commitments', 'wbs'];

export async function run(say) {
  const { db } = await store(), { C, up } = await sprout(), { fromRecord, FIELDS } = await reader();
  // PATH's page, read as it is, over the host's views; its effects answered by doing nothing, as no loop is here (as experiment 4 does)
  const view = C.scope(C.exec(C.load(await text('2/host/view.sp'), 'view'), up).cell, up);
  const quiet = C.scope(C.exec(C.load('literal-cell : literal-cell .. [later : cell, save : cell]\nliteral-text : literal-text .. [save : [r | r]]'), view).cell, view);
  const path = C.exec(C.load(await text('2/apps/path.sp'), 'path.sp'), quiet).cell;
  const page = C.exec(C.load(await text('2/lab/5-uncertain.sp'), '5-uncertain.sp'), up).cell;
  // what PATH works out: the network with its risks and open items (hedged), the critical path, its runs; and the same
  // network without the risks (the open items still holding their activities), which the uncertain numbers are written from
  const asked = C.exec(C.load(`asked : [s kinds |
  h : hedged [s .. [open := open-items [kinds, s acts]], []], sc : schedule (h net), fc : forecast [h net, ${RUNS}, draws 7]
  alone : network-of [h acts, s today, h items], bare : forecast [alone, ${RUNS}, draws 7], rs : h net risks
  [net : alone, sch : sc, bare50 : bare finishes percentile 0.5, bare80 : bare finishes percentile 0.8, risk-days : rs count / 4 times [j | rs (j * 4 - 3) * (rs (j * 4 - 2))] fold [0, [t x | t + x]], finish : sc finish, end : sc end, p50 : fc p50, p80 : fc p80, p50-day : fc finishes percentile 0.5, p80-day : fc finishes percentile 0.8, risks : h net risks count / 4, items : h items count, dated : h items keep [i | i date != ""] count]
]`), C.scope(path, quiet)).cell;
  const records = kind => C.list(db.selectObjects('select id, data from records where kind = ? order by pos', [kind]).map(x => fromRecord(x.data, FIELDS[kind])));
  const [tp, a] = await once(() => C.call(C.get(asked, 'asked', up), C.list([C.fields({ today: TODAY, view: C.fields({ project: PROJECT, projects: records('projects'), portfolios: records('portfolios') }),
    acts: records('activities'), risks: records('risks'), open: C.list([]), projects: records('projects') }), C.fields(Object.fromEntries(HOLDING.map(k => [k, records(k)])))]), up));
  const net = C.get(a, 'net', up), sch = C.get(a, 'sch', up), P = C.toJS(C.fields({ finish: C.get(a, 'finish', up), end: C.get(a, 'end', up), p50: C.get(a, 'p50', up), p80: C.get(a, 'p80', up), d50: C.get(a, 'p50-day', up), d80: C.get(a, 'p80-day', up), risks: C.get(a, 'risks', up), items: C.get(a, 'items', up), dated: C.get(a, 'dated', up), b50: C.get(a, 'bare50', up), b80: C.get(a, 'bare80', up), rd: C.get(a, 'risk-days', up) }));
  const proof = () => C.toJS(C.call(C.get(page, 'proof', up), C.list([net, sch, SEED]), up));
  const [tu, u] = await once(proof);
  const told = x => `P50 ${dmy(x['p50-date'])}, P80 ${dmy(x['p80-date'])}`, days = n => `${Math.round(n) > 0 ? '+' : ''}${K(n)} working day${Math.abs(Math.round(n)) === 1 ? '' : 's'}`;
  say('The schedule', `${C.toJS(C.get(net, 'ids', up)).length} activities; the critical path's finish ${dmy(P.finish)}; critical: ${u.critical.map(i => i.replace('activity-', '')).join(', ')}`);
  say('The critical path summed, as uncertain numbers', `${told(u.sum)} (working day ${u.sum.range})`);
  say('Every path merged, whole days', `${told(u.all)} (working day ${u.all.range})`);
  say('  Run by run against ring 3\'s Monte Carlo, the same draws', u.same ? 'the same finish in all 500 runs' : `differ in ${K(u.differ)} runs`);
  say('PATH, with its risks and open items', `P50 ${dmy(P.p50)}, P80 ${dmy(P.p80)} (${K(RUNS)} runs, ${P.risks} risks, ${P.items} open items)`);
  say('How close', `the sum against PATH: P50 ${days(u.sum.p50 - P.d50)}, P80 ${days(u.sum.p80 - P.d80)}; merged against PATH: P50 ${days(u.all.p50 - P.d50)}, P80 ${days(u.all.p80 - P.d80)}; merging the other paths moved the sum's P50 by ${days(u.all.p50 - u.sum.p50)}`);
  say('Why they differ', `PATH's runs add the days of the risks that fire: ${P.risks} risks here, ${K(P.rd)} working days in an average run. PATH's own runs with the risks taken out: merged against those, P50 ${days(u.all.p50 - P.b50)}, P80 ${days(u.all.p80 - P.b80)}; what is left is the dice (PATH draws by activity number, 2,000 runs; these, 500 samples by activity id). The open items (${P.items}, ${P.dated} with a date) hold their activities in all of them: the network's starts carry the day each clears`);
  say('Time', `PATH's network, critical path and ${K(RUNS)} runs twice ${ms(tp)} · the uncertain numbers (14 drawn twice, the sum, the forward pass, ring 3's 500 runs) ${ms(tu)}`);
  await import('../sprout/wasm.js'); const was = { ...C.use }; C.choose({ numbers: 'wasm' });   // as 2.0's worker runs Sprout
  try { const [tw, w] = await once(proof); say('Time, numbers in WebAssembly', `the uncertain numbers ${ms(tw)}${w.all.p80 === u.all.p80 && w.sum.p50 === u.sum.p50 && w.same === u.same ? ', the same answers' : ' (DIFFERENT answers)'}`) } finally { C.choose(was) }
  db.close();
}
await cli(import.meta.url, { title, run });
