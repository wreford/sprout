// Experiment 2 (a queue item): records read in place. 100,000 made-up RFIs laid out as fixed bytes in our SQLite
// build's own memory (sqlite3_malloc), counted late by a WebAssembly kernel started over that memory (zero-copy, as
// perf/kernels.js does), against the same RFIs as today's Sprout cells; bytes a record, and the time to count.
import { sqlite, sprout, reader, rfis, median, heap, bytes, K, ms, MB, TODAY, cli } from './lab.js';

export const title = 'Records read in place';
export const about = `100,000 made-up RFIs, three ways: as today's Sprout cells (what a 2.0 page holds after "rfis" records), as plain JavaScript objects, and as fixed bytes in our SQLite build's own memory: a 40-byte part for each record (its number, project, status, court, discipline, cost, days, raised and due as day numbers, where its text starts and each text's length) and the texts after, all in one block from sqlite3_malloc. A small C kernel (late.c, 552 bytes of WebAssembly) counts the late ones where they lie. Bytes a record, and the time to count, the counts required to be the same.`;
const STATUS = ['Draft', 'Open', 'Answered', 'Closed', 'Done', 'Validated', 'Approved', 'Approved as noted', 'Rejected', 'Resolved', 'Issued', 'Met'];
const CLOSED = ['Closed', 'Done', 'Answered', 'Validated', 'Approved', 'Approved as noted', 'Rejected', 'Resolved', 'Issued', 'Met'];
const MASK = CLOSED.reduce((m, s) => m | 1 << STATUS.indexOf(s), 0), TEXTS = ['title', 'question', 'answer', 'raised', 'to', 'links'];
const dayOf = d => d ? Math.round(Date.parse(d + 'T00:00:00Z') / 864e5) : -1;
// the layout: 40 bytes a record, then the texts (UTF-8) in one area after all of them
function lay(rs, projects, X, mem) {
  const enc = new TextEncoder(), texts = rs.map(r => TEXTS.map(k => enc.encode(r[k] || ''))), size = 40 * rs.length + texts.reduce((t, ts) => t + ts.reduce((u, b) => u + b.length, 0), 0);
  const at = X.sqlite3_malloc(size); if (!at) throw new Error("SQLite's memory is full");
  const dv = new DataView(mem.buffer), u8 = new Uint8Array(mem.buffer); let tp = at + 40 * rs.length;
  rs.forEach((r, i) => { const p = at + 40 * i;
    dv.setUint32(p, +r.id.slice(4), true); dv.setUint16(p + 4, projects.indexOf(r.project), true); u8[p + 6] = STATUS.indexOf(r.status); u8[p + 7] = ['Contractor', 'Designer', 'Owner', '—'].indexOf(r.court);
    u8[p + 8] = 0; u8[p + 9] = ['Yes', 'No', 'TBD'].indexOf(r.cost); dv.setInt16(p + 10, r.days || 0, true); dv.setInt32(p + 12, dayOf(r.on), true); dv.setInt32(p + 16, dayOf(r.due), true);
    dv.setUint32(p + 20, tp - at, true); texts[i].forEach((b, j) => { dv.setUint16(p + 24 + 2 * j, b.length, true); u8.set(b, tp); tp += b.length }) });
  return { at, size };
}
export async function run(say) {
  const n = 100000, rs = rfis(n), projects = [...new Set(rs.map(r => r.project))];
  const { C, up } = await sprout(), { fromRecord, FIELDS } = await reader(), today = dayOf(TODAY);
  // today's cells, and plain objects, measured on the heap
  let h0 = heap(); let cells = C.list(rs.map(r => fromRecord(JSON.stringify(r), FIELDS.rfis))); const hc = heap();
  const json = rs.map(r => JSON.stringify(r)); let h1 = heap(); let objs = json.map(t => JSON.parse(t)); const ho = heap();
  const S = await sqlite(true), X = S.wasm.exports, mem = S.wasm.memory, m0 = mem.buffer.byteLength;
  const t0 = performance.now(), { at, size } = lay(rs, projects, X, mem), tLay = performance.now() - t0;
  if (h0 != null) say('Memory a record', `Sprout cells ${K((hc - h0) / n)} bytes · plain objects ${K((ho - h1) / n)} · fixed bytes ${K(size / n)} (${K(40)} fixed and ${K(size / n - 40)} of text) · the JSON text alone ${K(json.reduce((t, s) => t + s.length, 0) / n)}`);
  else say('Memory a record', `fixed bytes ${K(size / n)} (40 fixed and ${K(size / n - 40)} of text); the JavaScript heap can't be read here`);
  say('In all', `${h0 != null ? `cells ${MB(hc - h0)} · ` : ''}fixed bytes ${MB(size)} in SQLite's memory (it grew from ${MB(m0)} to ${MB(mem.buffer.byteLength)})`);
  say('Laying them out', `${ms(tLay)} for ${K(n)} (paid once, when records are written, not when they're read)`);
  // the count, four ways
  const page = C.exec(C.load('late : [rs today | rs keep [r | r is-late today] count]'), up).cell, late = C.get(page, 'late', up);
  const closed = new Set(CLOSED), [tS, cS] = await median(() => C.call(late, C.list([cells, TODAY]), up), 3);
  const [tO, cO] = await median(() => { let c = 0; for (const r of objs) if (r.due && r.due < TODAY && !closed.has(r.status)) c++; return c });
  // the two fast ones counted 20 times a measurement, as a browser's clock is coarse (a tenth of a millisecond, or worse)
  const twenty = async f => { const [t, v] = await median(() => { let v; for (let i = 0; i < 20; i++) v = f(); return v }, 9); return [t / 20, v] };
  const [tD, cD] = await twenty(() => { const dv = new DataView(mem.buffer), u8 = new Uint8Array(mem.buffer); let c = 0;
    for (let i = 0, p = at; i < n; i++, p += 40) { const d = dv.getInt32(p + 16, true); if (d >= 0 && d < today && !(MASK >> u8[p + 6] & 1)) c++ } return c });
  const k = (await WebAssembly.instantiate(await bytes('2/experiments/lab/late.wasm'), { env: { memory: mem } })).instance.exports;
  const [tK, cK] = await twenty(() => k.count_late(at, n, today, MASK));
  const same = cS === cO && cO === cD && cD === cK;
  say('Late, in Sprout over the cells', `${ms(tS)} (${K(cS)} late)`);
  say('Late, plain JavaScript over objects', ms(tO));
  say('Late, JavaScript reading the bytes (a DataView)', ms(tD));
  say('Late, the C kernel over SQLite\'s memory, zero-copy', `${ms(tK)}: ${K(tS / tK)} times Sprout's speed, ${(tO / tK).toFixed(1)} times plain JavaScript's`);
  say('The same answer', same ? `all four count ${K(cK)}` : `NO: ${cS}, ${cO}, ${cD}, ${cK}`);
  // a text read back from the bytes, to show nothing was lost
  const dv = new DataView(mem.buffer), p = at + 40 * 4, tp = at + dv.getUint32(p + 20, true), len = dv.getUint16(p + 24, true);
  say('Read back', `${rs[4].id}'s title from the bytes: "${new TextDecoder().decode(new Uint8Array(mem.buffer, tp, len))}" (${new TextDecoder().decode(new Uint8Array(mem.buffer, tp, len)) === rs[4].title ? 'the same' : 'DIFFERENT'})`);
  X.sqlite3_free(at); cells = objs = null;
}
await cli(import.meta.url, { title, run });
