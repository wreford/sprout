// Experiment 4 (idea 6): a scenario as a fork. The store copied in memory (sqlite3_deserialize of the live database's
// bytes), one change made in the copy through the store's own keep (an activity's duration, or a new risk), the
// schedule's forecast run on the copy by ring 3's words as PATH runs them (its hedged, then schedule and forecast), the
// finish and P80 compared with the real one's, and the copy thrown away. Against: the same inside a savepoint, rolled back.
import { store, sprout, reader, text, once, K, ms, dmy, TODAY, cli } from './lab.js';

export const title = 'A scenario as a fork';
export const about = `1.0's store with the demonstration, in memory. A what-if is a copy of the whole store: its bytes exported and opened again as a second database (sqlite3_deserialize), the change written in the copy through the store's own keep, so its log and search index follow. The schedule's forecast then runs on the copy as PATH runs it (ring 3's words: PATH's hedged, the critical path and 2,000 Monte Carlo runs with the project's risks and open items, in WebAssembly), and the finish, P50, P80 and cost are compared with the real store's; then the copy is closed and gone. Two what-ifs: the critical activity with the most work left takes 10 more working days, and a new risk. The other way to fork, a savepoint rolled back, is timed too.`;
const PROJECT = 'riverside-tower-site-offices', RUNS = 2000, HOLDING = ['rfis', 'submittals', 'permits', 'inventory', 'packages', 'requirements', 'issues', 'commitments', 'wbs'];

export async function run(say) {
  const { S, db, E } = await store(), { C, up } = await sprout(), { fromRecord, FIELDS } = await reader();
  await import('../../sprout/wasm.js'); C.choose({ numbers: 'wasm' });   // as 2.0's worker runs the schedule
  // PATH's page, read as it is, over the host's views (its tests run as it loads): its effects (later, save) answered by doing nothing, as no loop is here
  const view = C.scope(C.exec(C.load(await text('2/host/view.sp'), 'view'), up).cell, up);
  const quiet = C.scope(C.exec(C.load('literal-cell : literal-cell .. [~later : cell, ~save : cell]\nliteral-text : literal-text .. [save : [r | r]]'), view).cell, view);
  const path = C.exec(C.load(await text('2/apps/path.sp'), 'path.sp'), quiet).cell;
  // what PATH works out on a change, as a word over its own: the open items, then hedged, the critical path and the runs
  const said = C.exec(C.load(`said : [s kinds |
  h : hedged [s .. [open := open-items [kinds, s acts]], []], sc : schedule (h net), fc : forecast [h net, ${RUNS}, draws 7]
  [finish : sc finish, p50 : fc p50, p80 : fc p80, cost : fc cost p80, rows : sc activities]
]`), C.scope(path, quiet)).cell;
  // the store's records as PATH reads them ("activities" records …), and what PATH says
  const records = (d, kind) => C.list(d.selectObjects('select id, data from records where kind = ? order by pos', [kind]).map(x => fromRecord(x.data, FIELDS[kind])));
  const forecast = d => C.toJS(C.call(C.get(said, 'said', up), C.list([C.fields({ today: TODAY, view: C.fields({ project: PROJECT, projects: records(d, 'projects'), portfolios: records(d, 'portfolios') }),
    acts: records(d, 'activities'), risks: records(d, 'risks'), open: C.list([]), projects: records(d, 'projects') }), C.fields(Object.fromEntries(HOLDING.map(k => [k, records(d, k)])))]), up));
  const told = f => `finish ${dmy(f.finish)}, P50 ${dmy(f.p50)}, P80 ${dmy(f.p80)}, cost P80 $${K(f.cost)}`;
  const [tr, real] = await once(() => forecast(db));
  say('The real store', `${told(real)} (${K(RUNS)} runs in ${ms(tr)})`);
  // the critical activity with the most working days left, from the real schedule
  const rows = real.rows, acts = db.selectObjects("select data from records where kind = 'activities'").map(x => JSON.parse(x.data));
  const crit = rows.filter(r => r.critical).map(r => ({ r, a: acts.find(a => a.id === r.id) })).filter(x => x.a && (x.a.pct ?? 0) < 100).sort((x, y) => y.r.days - x.r.days)[0];
  const later = (d, n) => { let t = Date.parse(d + 'T00:00:00Z'); while (n > 0) { t += 864e5; const w = new Date(t).getUTCDay(); if (w && w < 6) n-- } return new Date(t).toISOString().slice(0, 10) };
  const whatIfs = [[`${crit.a.id} (${crit.a.name}) takes 10 more working days`, d => ['activities', crit.a.id, { ...crit.a, finish: later(crit.a.finish, 10) }]],
    ['a new risk on the same activity: the stacked offices need levelling again after the thaw, likely (4 of 5), 8 days and $9,000', d => ['risks', 'risk-99', { id: 'risk-99', project: PROJECT, title: 'The stacked offices need levelling again after the thaw', p: 4, i: 3, days: 8, cost: 9000, status: 'Open', links: crit.a.id }]]];
  for (const [what, change] of whatIfs) {
    // the fork: the live database's bytes, opened again as a database of its own
    const [tf, fork] = await once(() => { const b = S.capi.sqlite3_js_db_export(db), f = new S.oo1.DB(':memory:');
      f.checkRc(S.capi.sqlite3_deserialize(f.pointer, 'main', S.wasm.allocFromTypedArray(b), b.length, b.length, S.capi.SQLITE_DESERIALIZE_FREEONCLOSE | S.capi.SQLITE_DESERIALIZE_RESIZEABLE)); E.ready(f); return f });
    const write = d => { const [k, id, r] = change(d); d.savepoint(() => E.keep(d, [[k, id, JSON.stringify(r), d.selectValue('select coalesce((select pos from records where kind = ?1 and id = ?2), (select count(*) from records where kind = ?1))', [k, id])]], [], 'what-if')) };
    const [tw] = await once(() => write(fork)), [tc, f] = await once(() => forecast(fork)); fork.close();
    say(`What if ${what}`, told(f));
    say('  Against the real one', `finish ${dmy(real.finish)} → ${dmy(f.finish)}, P80 ${dmy(real.p80)} → ${dmy(f.p80)}, cost P80 $${K(real.cost)} → $${K(f.cost)}`);
    say('  Time', `fork ${ms(tf)} (${K(S.capi.sqlite3_js_db_export(db).length / 1024)} KB copied) · the change ${ms(tw)} · the forecast on the fork ${ms(tc)} · thrown away by closing it`);
    // the same with a savepoint on the live database, rolled back
    const [ts, s] = await once(() => { db.exec('savepoint whatif'); try { write(db); return forecast(db) } finally { db.exec('rollback to whatif; release whatif') } });
    say('  As a savepoint, rolled back', `${ms(ts)} with the forecast; ${s.p80 === f.p80 && s.finish === f.finish ? 'the same answer' : 'A DIFFERENT answer'}; the real store unchanged: ${forecast(db).p80 === real.p80 ? 'checked' : 'NO'}`);
  }
  db.close();
}
await cli(import.meta.url, { title, run });
