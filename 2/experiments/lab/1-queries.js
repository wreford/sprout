// Experiment 1 (a queue item): queries instead of loading. 1.0's store with the demonstration and made-up RFIs to
// 10,000 and 100,000; three questions asked today's way (every RFI read into Sprout cells, as the host's "rfis" records
// does, then keep, count-by and sum-by) and as SQL over indexes on the JSON's project, status and due; time, memory,
// and the answers required to be the same.
import { store, sprout, reader, rfis, median, once, heap, K, ms, MB, TODAY, cli } from './lab.js';

export const title = 'Queries instead of loading';
export const about = `1.0's store in memory with the demonstration, then made-up RFIs to 10,000 and to 100,000. Three questions: the late RFIs of one project (keep), its RFIs by status (count-by), and the days of schedule impact by project (sum-by). Today's way reads every RFI into Sprout cells first, as a 2.0 page's "rfis" records does; the other way asks SQLite, with no index and then with indexes on the JSON's project with status, due and days. The answers must be the same.`;
const P = 'riverside-tower', CLOSED = ['Closed', 'Done', 'Answered', 'Validated', 'Approved', 'Approved as noted', 'Rejected', 'Resolved', 'Issued', 'Met'];
// the three in Sprout, over the records as cells (ring 3's is-late, ring 1's keep, count-by, sum-by)
const SP = `late : [rs p today | rs keep [r | r project = p and (r is-late today)] each [r | r id]]
by-status : [rs p | rs keep [r | r project = p] count-by [r | r status]]
days-by-project : [rs | rs sum-by [[r | r project], [r | if (r days = "") [0, r days]]]]`;
// the same three in SQL; the order is the records' (pos), and count-by's and sum-by's is a key's first record
const Q = { late: `select id from records where kind = 'rfis' and data->>'project' = ?1 and coalesce(data->>'due', '') <> '' and data->>'due' < ?2
    and coalesce(data->>'status', '') not in (${CLOSED.map(s => `'${s}'`).join(', ')}) order by pos`,
  'by-status': `select data->>'status', count(*) from records where kind = 'rfis' and data->>'project' = ?1 group by 1 order by min(pos)`,
  'days-by-project': `select data->>'project', sum(coalesce(data->>'days', 0)) from records where kind = 'rfis' group by 1 order by min(pos)` };
// one index a question, each led by the kind and the project (the project in view is in almost every question)
const INDEXES = `create index records_status on records(kind, data->>'project', data->>'status');
create index records_due on records(kind, data->>'project', data->>'due');
create index records_days on records(kind, data->>'project', data->>'days')`, UNINDEX = 'drop index if exists records_status; drop index if exists records_due; drop index if exists records_days';

export async function run(say) {
  const { db, E } = await store(), { C, up } = await sprout(), { fromRecord, FIELDS } = await reader();
  const page = C.exec(C.load(SP), up).cell, w = k => C.get(page, k, up);
  // today's way: the host's records word, then the word
  const load = () => C.list(db.selectObjects("select id, data from records where kind = 'rfis' order by pos").map(x => fromRecord(x.data, FIELDS.rfis)));
  const sql = (k, args) => db.selectArrays(Q[k], args);
  const asJS = v => C.toJS(v), pairs = o => Object.entries(o);
  let have = db.selectValue("select count(*) from records where kind = 'rfis'"), next = 101;
  // a phone stops at 10,000: 100,000 RFIs as cells take hundreds of megabytes, more than a Safari tab is given
  const phone = /iPhone|iPad|Android/.test(globalThis.navigator?.userAgent || ''); if (phone) say('On a phone', 'only 10,000 RFIs; 100,000 as cells would take more memory than a tab is given');
  for (const n of phone ? [10000] : [10000, 100000]) {
    const add = rfis(n - have, next, 20261206 + n), pos = have; next += add.length; have = n;
    const [tw] = await once(() => db.transaction(() => E.keep(db, add.map((r, i) => ['rfis', r.id, JSON.stringify(r), pos + i]))));
    say(`${K(n)} RFIs`, `${K(add.length)} made up and written through the store's own keep (the log and the search index too) in ${ms(tw)}; the database ${MB(db.selectValue('select page_count * page_size from pragma_page_count, pragma_page_size'))}`);
    // memory: the cells one load holds
    const h0 = heap(); let cells = load(); const h1 = heap();
    if (h0 != null) say('  Memory, today\'s way', `${MB(h1 - h0)} of JavaScript heap for the cells, ${K((h1 - h0) / n)} bytes an RFI`);
    cells = null;
    const [tl] = await median(load, 3);
    say('  Reading every RFI into cells', ms(tl));
    const runs = [['late', [P, TODAY], c => C.call(w('late'), C.list([c, P, TODAY]), up), r => asJS(r), r => r.map(x => x[0])],
      ['by-status', [P], c => C.call(w('by-status'), C.list([c, P]), up), r => pairs(asJS(r)), r => r],
      ['days-by-project', [], c => C.call(w('days-by-project'), c, up), r => pairs(asJS(r)), r => r]];
    for (const [k, args, f, a, b] of runs) {
      const c = load(), [ts, vs] = await median(() => f(c), 3);
      db.exec(UNINDEX);
      const [tq, vq] = await median(() => sql(k, args), 5);
      db.exec(INDEXES); const plan = db.selectArrays('explain query plan ' + Q[k], args).map(r => r[3]).join('; ');
      const [ti, vi] = await median(() => sql(k, args), 5);
      const same = JSON.stringify(a(vs)) === JSON.stringify(b(vi)) && JSON.stringify(b(vq)) === JSON.stringify(b(vi));
      say(`  ${k}`, `Sprout ${ms(tl + ts)} (${ms(ts)} after the reading) · SQL with no index ${ms(tq)} · SQL with the indexes ${ms(ti)}: ${K((tl + ts) / ti)} times faster · ${same ? 'the same answers' : 'ANSWERS DIFFER'} (${k === 'late' ? K(vi.length) + ' late' : K(vi.length) + ' keys'})`);
      say('    plan', plan);
      db.exec(UNINDEX);
    }
    const [tx] = await once(() => db.exec(INDEXES)); say('  The three indexes made', ms(tx));
    db.exec(UNINDEX);
  }
  db.close();
}
await cli(import.meta.url, { title, run });
