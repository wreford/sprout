// Experiment 3 (a queue item): as-of and undo from the change log. On 1.0's changes table (every version, only ever
// added): one record as it was on a date, the whole project's open RFIs as of a date, and undo written as a reverse
// change (the version before, kept again: the log still only grows). On the demonstration with a made-up history, and
// on 100,000 changes; each answer checked against the log replayed in JavaScript.
import { store, rfis, seeded, median, once, K, ms, day, dmy, cli } from './lab.js';

export const title = 'As-of and undo from the change log';
export const about = `1.0's store with the demonstration, then a made-up history of RFIs written into its change log, dated in order: first 300 changes to the demonstration's eighteen RFIs in January and February 2027, then 2,000 more RFIs and their changes to 100,000 changes in all, to the end of April. Three things read from the log: an RFI as it was on a date, every open RFI of a project as of a date, and undo, written as a new change that puts back the version before (the log is only ever added to; the store's trigger refuses a change to it). Each answer is checked against the whole log replayed in JavaScript.`;
const P = 'harbour-island', OPEN = ['Open', 'Draft'], STATUS = ['Draft', 'Open', 'Open', 'Answered', 'Closed'];
const at = d => Date.UTC(2027, 0, 1) + d * 864e5 + 9 * 36e5;   // 09:00 on day d of 2027
// a made-up history: changes to the RFIs given (and their creation, for new ones), dated in order from day d0 to d1
function history(db, base, add, count, d0, d1, seed) {
  const r = seeded(seed), cur = new Map(base.map(x => [x.id, x])), ids = [...cur.keys()], ins = db.prepare('insert into changes(at, kind, id, data, who) values (?, ?, ?, ?, ?)');
  let k = 0; const when = () => at(d0 + Math.floor((d1 - d0) * k++ / count));
  db.exec('insert into now values (null, -1)');   // as the demonstration's seed: one event for all of it, not one each
  try { db.transaction(() => {
    for (const x of add) { cur.set(x.id, x); ids.push(x.id); ins.bind([when(), 'rfis', x.id, JSON.stringify(x), 'made up']).stepReset() }
    while (k < count) { const id = ids[Math.floor(r() * ids.length)], x = { ...cur.get(id) }, c = r();
      if (c < 0.3) x.status = STATUS[Math.floor(r() * STATUS.length)]; else if (c < 0.7) x.days = Math.floor(r() * 15); else x.due = day(60 + Math.floor(r() * 150));
      cur.set(id, x); ins.bind([when(), 'rfis', id, JSON.stringify(x), 'made up']).stepReset() }
    for (const [id, x] of cur) db.exec({ sql: "update records set data = ? where kind = 'rfis' and id = ?", bind: [JSON.stringify(x), id] });   // records: the log's latest, as derived
    db.exec({ sql: "insert or ignore into records select 'rfis', value->>'id', 100000 + key, value from json_each(?)", bind: [JSON.stringify(add)] }); }) }
  finally { ins.finalize(); db.exec('delete from now') }
}
// the reference: the log replayed in JavaScript up to a moment
const replay = (db, until) => { const m = new Map(); for (const [id, d] of db.selectArrays("select id, data from changes where kind = 'rfis' and at <= ? order by n", [until])) d == null ? m.delete(id) : m.set(id, JSON.parse(d)); return m };
const ONE = "select data from changes where kind = 'rfis' and id = ?1 and at <= ?2 order by n desc limit 1";
const ALL_WINDOW = `select id from (select id, data, row_number() over (partition by id order by n desc) k from changes where kind = 'rfis' and at <= ?2)
  where k = 1 and data is not null and data->>'project' = ?1 and data->>'status' in ('Open', 'Draft') order by id`;
const ALL_LAST = `select c.id from (select id, max(n) n from changes where kind = 'rfis' and n <= (select max(n) from changes where at <= ?2) group by id) l join changes c on c.n = l.n
  where c.data is not null and c.data->>'project' = ?1 and c.data->>'status' in ('Open', 'Draft') order by c.id`;

export async function run(say) {
  const { db, E } = await store(), demo = db.selectObjects("select data from records where kind = 'rfis'").map(x => JSON.parse(x.data));
  // the demonstration's history in January and February, then the rest to the end of April; each asked about a day in its own span
  for (const [label, add, count, d0, d1, q, seed] of [['the demonstration', [], 300, 0, 58, 40, 1], ['100,000 changes', rfis(2000, 1001, 7), 100000 - 300 - db.selectValue('select count(*) from changes'), 59, 118, 90, 2]]) {
    history(db, db.selectObjects("select data from records where kind = 'rfis'").map(x => JSON.parse(x.data)), add, count, d0, d1, seed);
    const n = db.selectValue('select count(*) from changes'), when = at(q) + 36e5, D = dmy(day(q));   // 10:00 that day
    say(label, `${K(n)} changes in the log, ${K(db.selectValue("select count(*) from changes where kind = 'rfis'"))} of them to ${K(db.selectValue("select count(*) from records where kind = 'rfis'"))} RFIs`);
    const ref = replay(db, when), id = 'rfi-hi-01';
    const [t1, v1] = await median(() => db.selectValue(ONE, [id, when]), 9);
    say(`  ${id} as of ${D}`, `${ms(t1)}: ${JSON.parse(v1).status}, due ${dmy(JSON.parse(v1).due)} (${v1 === JSON.stringify(ref.get(id)) ? 'the same as the replay' : 'DIFFERENT from the replay'})`);
    const want = [...ref.values()].filter(x => x.project === P && OPEN.includes(x.status)).map(x => x.id).sort().join();
    const [t2, v2] = await median(() => db.selectValues(ALL_WINDOW, [P, when]), 5), [t3, v3] = await median(() => db.selectValues(ALL_LAST, [P, when]), 5);
    db.exec('create index changes_at on changes(at)'); const [t4, v4] = await median(() => db.selectValues(ALL_LAST, [P, when]), 5); db.exec('drop index changes_at');
    const [tr] = await median(() => replay(db, when), 3);
    say(`  ${P}'s open RFIs as of ${D}`, `${K(v2.length)}: every version's latest by a window ${ms(t2)} · each RFI's last change before then ${ms(t3)}, ${ms(t4)} with an index on the time · the whole log replayed in JavaScript ${ms(tr)} · ${[v2, v3, v4].every(v => v.join() === want) ? 'the same three ways and as the replay' : 'DIFFERENT'}`);
    // undo: the newest change to an RFI, reversed by keeping the version before it again (a new change)
    const [last] = db.selectArrays("select n, id from changes where kind = 'rfis' order by n desc limit 1"), [, rid] = last;
    const before = db.selectValue("select data from changes where kind = 'rfis' and id = ? and n < ? order by n desc limit 1", [rid, last[0]]);
    const [tu] = await once(() => db.transaction(() => E.keep(db, [['rfis', rid, before, db.selectValue("select pos from records where kind = 'rfis' and id = ?", [rid])]], [], 'the lab, undoing')));
    let refused = ''; try { db.exec(`update changes set data = null where n = ${last[0]}`) } catch (e) { refused = e.message.replace(/^.*: /, '') }
    say(`  Undo ${rid}'s last change`, `${ms(tu)}: the log ${K(n)} → ${K(db.selectValue('select count(*) from changes'))} changes, the record is the version before again (${db.selectValue("select data from records where kind = 'rfis' and id = ?", [rid]) === before ? 'checked' : 'NOT'}); changing the log itself is refused ("${refused}")`);
  }
  db.close();
}
await cli(import.meta.url, { title, run });
