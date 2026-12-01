// Import: records brought in from the files a project already keeps. A file is dropped, chosen or pasted; its format is
// worked out from what is in it; its columns are matched to an app's fields (by name, and by the names other programs
// use for them); the records it would make are shown first, with anything doubtful said; then they are made, each one
// saying where it came from, and the whole import can be taken back. Everything is read in this browser: nothing is
// sent anywhere. Formats: CSV and TSV (and tables pasted from a spreadsheet), Excel .xlsx, Microsoft Project XML,
// Primavera P6 XER, iCalendar, vCard, JSON (and CORE's own records), BCF issues and GeoJSON.
import { db, persist, reindex, index, esc, fdate, ftime, pdate, money, toast, titleOf, ctx, APPS, appById } from "./core.js";
import { MON } from "../engine/time.js";

const HIST = "taskiap.workspace.imports";
const S = { host: null, header: "", found: null, t: 0, app: null, project: null, map: {}, smap: {}, dmy: true, only: false, err: null, busy: null, done: null, paste: "" };

// ================================================================ reading bytes
const td = u => { try { return new TextDecoder("utf-8", { fatal: true }).decode(u); } catch (e) { return new TextDecoder("windows-1252").decode(u); } };
const noBom = s => s.replace(/^﻿/, "");
const norm = s => String(s == null ? "" : s).toLowerCase().replace(/%/g, " pct ").replace(/#/g, " no ").replace(/[^a-z0-9]+/g, " ").trim();
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;

// ---------------------------------------------------------------- delimited text: quoted fields, "" inside them, line breaks inside them
function parseDelimited(text, d) {
  const rows = []; let row = [], f = "", q = false, i = 0; const n = text.length;
  while (i < n) { const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i += 2; continue; } q = false; i++; continue; } f += c; i++; continue; }
    if (c === '"' && f.trim() === "") { q = true; f = ""; i++; continue; }
    if (c === d) { row.push(f); f = ""; i++; continue; }
    if (c === "\n" || c === "\r") { row.push(f); rows.push(row); row = []; f = ""; i += c === "\r" && text[i + 1] === "\n" ? 2 : 1; continue; }
    f += c; i++; }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(v => v.trim() !== ""));
}
// the separator: the one that splits the first lines into the same number of fields, the most of them
function sniffDelim(text) {
  const head = text.slice(0, 8000); let best = ",", score = -1;
  for (const d of [",", ";", "\t", "|"]) { const rows = parseDelimited(head, d).slice(0, 15); if (text.length > 8000 && rows.length > 1) rows.pop();
    const counts = {}; for (const r of rows) counts[r.length] = (counts[r.length] || 0) + 1;
    const [len, freq] = Object.entries(counts).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0] || ["1", 0];
    const s = +len > 1 ? freq * 100 + +len : 0; if (s > score) { score = s; best = d; } }
  return best;
}
const colName = i => { let s = ""; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
// a grid (the first row its headings) as a table: named columns, rows of text, empty columns dropped
function gridTable(name, grid, extra = {}) {
  grid = grid.filter(r => r && r.some(v => String(v ?? "").trim() !== ""));
  const w = Math.max(0, ...grid.map(r => r.length)), head = grid[0] || [], seen = {};
  const keep = [...Array(w).keys()].filter(i => String(head[i] ?? "").trim() || grid.slice(1).some(r => String(r[i] ?? "").trim()));
  const columns = keep.map(i => { let c = String(head[i] ?? "").trim().replace(/\s+/g, " ") || "Column " + colName(i); if (seen[c]) c += ` (${++seen[c]})`; else seen[c] = 1; return c; });
  return { name, columns, rows: grid.slice(1).map(r => keep.map(i => r[i] == null ? "" : String(r[i]))), ...extra };
}
const cellText = v => v == null ? "" : Array.isArray(v) ? v.map(x => x && typeof x === "object" ? JSON.stringify(x) : x).join(", ") : typeof v === "object" ? JSON.stringify(v) : String(v);
function objTable(name, objs, extra = {}) {
  const columns = []; for (const o of objs) for (const k of Object.keys(o)) if (!columns.includes(k)) columns.push(k);
  return { name, columns, rows: objs.map(o => columns.map(k => cellText(o[k]))), ...extra };
}

// ---------------------------------------------------------------- zip archives (an .xlsx and a .bcfzip are both zips)
async function inflate(u) { return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()); }
async function unzip(ab) {
  const u = new Uint8Array(ab), dv = new DataView(ab); let e = -1;
  for (let i = u.length - 22; i >= Math.max(0, u.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error("It starts like a zip archive, but its directory is missing: the file may be cut short.");
  const count = dv.getUint16(e + 10, true), files = new Map(); let p = dv.getUint32(e + 16, true);
  for (let k = 0; k < count && p + 46 <= u.length; k++) { if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), size = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)), at = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    files.set(name, { method, data: u.subarray(at, at + size) }); p += 46 + nl + xl + cl; }
  const bytes = async n => { const f = files.get(n); if (!f) return null; if (f.method === 0) return f.data; if (f.method === 8) return inflate(f.data); throw new Error(`${n} is packed in a way this reader doesn't know (method ${f.method}).`); };
  return { names: [...files.keys()], has: n => files.has(n), bytes, text: async n => { const b = await bytes(n); return b ? noBom(td(b)) : null; } };
}
// (and writing one, for the samples: deflated, with the checksums Excel wants)
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = u => { let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
async function zip(entries) {
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  for (const [name, content] of entries) {
    const raw = typeof content === "string" ? enc.encode(content) : content, nm = enc.encode(name), crc = crc32(raw);
    const comp = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());
    const h = new DataView(new ArrayBuffer(30)); [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 8, 2], [10, 0, 2], [12, 0x5a93, 2], [14, crc, 4], [18, comp.length, 4], [22, raw.length, 4], [26, nm.length, 2], [28, 0, 2]].forEach(([o, v, s]) => s === 4 ? h.setUint32(o, v, true) : h.setUint16(o, v, true));
    const c = new DataView(new ArrayBuffer(46)); [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 8, 2], [12, 0, 2], [14, 0x5a93, 2], [16, crc, 4], [20, comp.length, 4], [24, raw.length, 4], [28, nm.length, 2], [42, off, 4]].forEach(([o, v, s]) => s === 4 ? c.setUint32(o, v, true) : c.setUint16(o, v, true));
    parts.push(new Uint8Array(h.buffer), nm, comp); central.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + comp.length; }
  const size = central.reduce((t, b) => t + b.length, 0), end = new DataView(new ArrayBuffer(22));
  [[0, 0x06054b50, 4], [8, entries.length, 2], [10, entries.length, 2], [12, size, 4], [16, off, 4]].forEach(([o, v, s]) => s === 4 ? end.setUint32(o, v, true) : end.setUint16(o, v, true));
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)]);
}

// ---------------------------------------------------------------- XML
function xml(s) { const d = new DOMParser().parseFromString(s, "application/xml"); if (d.getElementsByTagName("parsererror").length) throw new Error("The XML in it doesn't read: the file may be damaged or cut short."); return d; }
const kids = (el, n) => el ? [...el.children].filter(c => c.localName === n) : [];
const kid = (el, n) => kids(el, n)[0];
const txt = (el, n) => { const c = kid(el, n); return c ? c.textContent.trim() : ""; };
const all = (el, n) => el ? [...el.getElementsByTagNameNS("*", n)] : [];

// ================================================================ the formats
// ---------------------------------------------------------------- Excel .xlsx: shared and inline strings, numbers, dates by their cell style
const serialToIso = (n, is1904) => new Date(Date.UTC(1899, 11, 30) + Math.floor(n + (is1904 ? 1462 : 0)) * 864e5).toISOString().slice(0, 10);
const isoToSerial = iso => (Date.parse(iso + "T00:00:00Z") - Date.UTC(1899, 11, 30)) / 864e5;
const DATE_IDS = new Set([14, 15, 16, 17, 22, 27, 28, 29, 30, 31, 34, 35, 36, 50, 51, 52, 53, 54, 57, 58]);
const fmtKind = (id, code) => { if (id === 9 || id === 10) return "pct"; if (DATE_IDS.has(id)) return "date"; if (!code) return null; const s = code.replace(/"[^"]*"|\[[^\]]*\]|\\./g, ""); return /%/.test(s) ? "pct" : /[dy]/i.test(s) ? "date" : null; };
const colIndex = ref => { let n = 0; for (const ch of ref.replace(/\d+$/, "")) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
async function readXlsx(z) {
  const wb = xml(await z.text("xl/workbook.xml")), rels = {}, relsT = await z.text("xl/_rels/workbook.xml.rels");
  if (relsT) for (const r of all(xml(relsT), "Relationship")) rels[r.getAttribute("Id")] = r.getAttribute("Target");
  const ssT = await z.text("xl/sharedStrings.xml"), ss = ssT ? all(xml(ssT), "si").map(si => all(si, "t").filter(t => t.parentNode.localName !== "rPh").map(t => t.textContent).join("")) : [];
  const pr = all(wb, "workbookPr")[0], is1904 = !!pr && /^(1|true)$/.test(pr.getAttribute("date1904") || "");
  const kinds = [], stT = await z.text("xl/styles.xml");
  if (stT) { const st = xml(stT), codes = {}; for (const f of all(st, "numFmt")) codes[f.getAttribute("numFmtId")] = f.getAttribute("formatCode");
    kids(all(st, "cellXfs")[0], "xf").forEach((x, i) => { const id = +(x.getAttribute("numFmtId") || 0); kinds[i] = fmtKind(id, codes[id]); }); }
  const tables = [];
  for (const sh of all(wb, "sheet")) {
    const rid = sh.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id") || sh.getAttribute("r:id"), tg = rels[rid] || "";
    const path = tg.startsWith("/") ? tg.slice(1) : "xl/" + tg.replace(/^\.\//, ""), sx = await z.text(path); if (!sx) continue;
    const grid = [];
    for (const row of all(xml(sx), "row")) { const ri = (+row.getAttribute("r") || grid.length + 1) - 1, r = grid[ri] = grid[ri] || []; let ci = -1;
      for (const c of kids(row, "c")) { const ref = c.getAttribute("r"); ci = ref ? colIndex(ref) : ci + 1; const t = c.getAttribute("t"), vEl = kid(c, "v"), v = vEl ? vEl.textContent : "";
        let val = "";
        if (t === "s") val = ss[+v] ?? "";
        else if (t === "inlineStr") val = all(c, "t").map(x => x.textContent).join("");
        else if (t === "b") val = v === "1" ? "TRUE" : "FALSE";
        else if (t === "str" || t === "d") val = v;
        else if (t !== "e" && v !== "") { const k = kinds[+(c.getAttribute("s") || 0)]; val = k === "date" ? serialToIso(+v, is1904) : k === "pct" ? +(+v * 100).toFixed(6) + "%" : v; }
        r[ci] = val; } }
    const t = gridTable(sh.getAttribute("name") || "Sheet", Array.from(grid, r => r ? Array.from(r, x => x ?? "") : []), { serial: true, is1904 });
    if (t.columns.length) tables.push(t); }
  if (!tables.length) throw new Error("The workbook has no sheet with anything in it.");
  return { format: "Excel workbook (.xlsx)", tables, notes: tables.length > 1 ? [`${plural(tables.length, "sheet")}: the first is read; choose another below.`] : [] };
}

// ---------------------------------------------------------------- Microsoft Project XML: tasks to activities, predecessors by UID
function readMsp(doc) {
  const P = doc.documentElement, out = [], parents = []; let sums = 0;
  for (const t of kids(kid(P, "Tasks"), "Task")) {
    const uid = txt(t, "UID"), lvl = +txt(t, "OutlineLevel") || 0;
    if (uid === "" || uid === "0" || txt(t, "IsNull") === "1") continue;
    parents.length = Math.max(0, lvl - 1);
    if (txt(t, "Summary") === "1") { parents[lvl - 1] = txt(t, "Name"); sums++; continue; }
    const slack = txt(t, "TotalSlack");
    out.push({ Name: txt(t, "Name"), Start: txt(t, "Start"), Finish: txt(t, "Finish"), "% complete": txt(t, "PercentComplete"), WBS: txt(t, "WBS") || txt(t, "OutlineNumber"), "Outline level": String(lvl || ""), "Part of": parents.filter(Boolean).join(" › "),
      Milestone: txt(t, "Milestone") === "1" ? "Yes" : "No", Critical: txt(t, "Critical") === "1" ? "Yes" : "No", "Float (days)": slack === "" ? "" : String(Math.round(+slack / 4800 * 10) / 10), Notes: txt(t, "Notes"), UID: uid,
      Predecessors: kids(t, "PredecessorLink").map(l => txt(l, "PredecessorUID")).filter(Boolean).join(", ") }); }
  if (!out.length) throw new Error("It's a Microsoft Project file, but it has no tasks in it.");
  return { format: "Microsoft Project XML", tables: [objTable(txt(P, "Title") || txt(P, "Name") || "Tasks", out, { suggest: "schedule", preset: { UID: "__key", Predecessors: "__after", "Outline level": "__skip", "Part of": "__skip" } })],
    notes: [`${plural(out.length, "task")}${sums ? `; ${plural(sums, "summary task")} left out (each task keeps its outline number as a WBS hint, and the summaries above it under “Part of”)` : ""}.`, "Predecessors become “comes after” links between the new activities."] };
}

// ---------------------------------------------------------------- Primavera P6 XER: %T tables, %F fields, %R rows
function readXer(text) {
  const T = {}; let cur = null;
  for (const line of text.split(/\r?\n/)) { const p = line.split("\t");
    if (p[0] === "%T") cur = T[p[1]] = { f: [], r: [] }; else if (p[0] === "%F" && cur) cur.f = p.slice(1); else if (p[0] === "%R" && cur) cur.r.push(Object.fromEntries(cur.f.map((k, i) => [k, p[i + 1] ?? ""]))); }
  if (!T.TASK) throw new Error("It reads as a Primavera XER file, but it has no TASK table.");
  const W = {}; for (const w of (T.PROJWBS || { r: [] }).r) W[w.wbs_id] = w;
  const wpath = id => { const out = []; let w = W[id], g = 0; while (w && g++ < 60 && w.proj_node_flag !== "Y") { out.unshift(w.wbs_short_name || w.wbs_name); w = W[w.parent_wbs_id]; } return out.join("."); };
  const PR = {}; for (const p of (T.TASKPRED || { r: [] }).r) (PR[p.task_id] = PR[p.task_id] || []).push(p.pred_task_id);
  const ST = { TK_NotStart: "Not started", TK_Active: "In progress", TK_Complete: "Complete" };
  const rows = T.TASK.r.map(t => { const fl = t.total_float_hr_cnt === "" || t.total_float_hr_cnt == null ? "" : String(Math.round(+t.total_float_hr_cnt / 8 * 10) / 10);
    return { "Activity ID": t.task_code, Name: t.task_name, Start: t.target_start_date || t.early_start_date || t.act_start_date || "", Finish: t.target_end_date || t.early_end_date || t.act_end_date || "",
      "% complete": t.status_code === "TK_Complete" ? "100" : t.phys_complete_pct || "0", Status: ST[t.status_code] || t.status_code || "", WBS: wpath(t.wbs_id), "Float (days)": fl,
      Critical: t.driving_path_flag === "Y" || (fl !== "" && +fl <= 0) ? "Yes" : "No", Key: t.task_id, Predecessors: (PR[t.task_id] || []).join(", ") }; });
  const proj = ((T.PROJECT || { r: [] }).r[0] || {}).proj_short_name;
  return { format: "Primavera P6 (XER)", tables: [objTable(proj || "TASK", rows, { suggest: "schedule", preset: { Key: "__key", Predecessors: "__after", "Activity ID": "__skip", Status: "__skip" } })],
    notes: [`${plural(rows.length, "activity", "activities")} in the TASK table${T.TASKPRED ? `, ${plural(T.TASKPRED.r.length, "relationship")} in TASKPRED (they become “comes after” links)` : ""}.`, "Dates are the target dates, or the early dates where there are none. Each activity keeps its WBS path as a hint."] };
}

// ---------------------------------------------------------------- iCalendar and vCard: content lines, unfolded, unescaped
const unfold = text => text.replace(/\r\n?/g, "\n").replace(/\n[ \t]/g, "").split("\n");
const unesc = s => s.replace(/\\([\\,;nN])/g, (_, c) => c === "n" || c === "N" ? "\n" : c);
function contentLine(l) { let q = false, i = 0; for (; i < l.length; i++) { if (l[i] === '"') q = !q; else if (l[i] === ":" && !q) break; } if (i >= l.length) return null;
  const head = l.slice(0, i).split(";"), name = head[0].replace(/^[^.]*\./, "").toUpperCase(), params = {};
  for (const p of head.slice(1)) { const [k, ...v] = p.split("="); params[k.toUpperCase()] = v.join("=").replace(/^"|"$/g, ""); }
  return { name, params, value: l.slice(i + 1) }; }
function blocks(text, kind) {
  const out = []; let cur = null, depth = 0;
  for (const l of unfold(text)) { const u = l.toUpperCase();
    if (u.startsWith("BEGIN:")) { if (!cur && kind.test(u.slice(6))) { cur = { kind: u.slice(6), props: {} }; depth = 0; continue; } if (cur) depth++; continue; }
    if (u.startsWith("END:")) { if (cur && depth === 0) { out.push(cur); cur = null; } else if (cur) depth--; continue; }
    if (!cur || depth) continue; const c = contentLine(l); if (c) (cur.props[c.name] = cur.props[c.name] || []).push(c); }
  return out;
}
const icsDate = c => { if (!c) return ""; const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d))?/.exec(c.value); return m ? `${m[1]}-${m[2]}-${m[3]}${m[4] ? ` ${m[4]}:${m[5]}` : ""}` : c.value; };
const who = c => c ? (c.params.CN || c.value.replace(/^mailto:/i, "")) : "";
function readIcs(text) {
  const items = blocks(text, /^(VEVENT|VTODO)$/), one = (b, k) => (b.props[k] || [])[0];
  if (!items.length) throw new Error("It's a calendar, but it has no events or to-dos in it.");
  const todos = items.filter(b => b.kind === "VTODO").length;
  const rows = items.map(b => ({ ...(todos && todos < items.length ? { Type: b.kind === "VTODO" ? "To-do" : "Event" } : {}), Title: unesc((one(b, "SUMMARY") || { value: "" }).value), Start: icsDate(one(b, "DTSTART")), End: icsDate(one(b, "DTEND")), Due: icsDate(one(b, "DUE")),
    Location: unesc((one(b, "LOCATION") || { value: "" }).value), Description: unesc((one(b, "DESCRIPTION") || { value: "" }).value), Organizer: who(one(b, "ORGANIZER")), Attendees: (b.props.ATTENDEE || []).map(who).join("; "),
    Status: (one(b, "STATUS") || { value: "" }).value, Categories: unesc((one(b, "CATEGORIES") || { value: "" }).value), UID: (one(b, "UID") || { value: "" }).value }));
  return { format: "Calendar (iCalendar .ics)", tables: [objTable("Calendar", rows, { suggest: todos > items.length / 2 ? "actions" : "meetings", preset: { UID: "__skip" } })],
    notes: [`${plural(items.length - todos, "event")}${todos ? ` and ${plural(todos, "to-do")}` : ""}. Events suit Meetings (the start is the date held); for the Action log, the start or due date becomes the due date.`] };
}
function readVcf(text) {
  const cards = blocks(text, /^VCARD$/), one = (b, k) => (b.props[k] || [])[0], val = (b, k) => unesc((one(b, k) || { value: "" }).value);
  if (!cards.length) throw new Error("It's a contact file, but it has no cards in it.");
  const pick = (b, k) => { const cs = b.props[k] || []; const pref = cs.find(c => /pref|work/i.test(c.params.TYPE || "") || c.params.PREF); return (pref || cs[0] || { value: "" }).value.replace(/^(mailto|tel):/i, ""); };
  const rows = cards.map(b => { const n = val(b, "N").split(";"); const org = (one(b, "ORG") || { value: "" }).value.split(/(?<!\\);/).map(unesc);
    return { Name: val(b, "FN") || [n[1], n[0]].filter(Boolean).join(" "), Organization: org[0] || "", Role: val(b, "TITLE") || val(b, "ROLE"), Email: pick(b, "EMAIL"), Phone: pick(b, "TEL"), Note: val(b, "NOTE") }; });
  return { format: "Contacts (vCard .vcf)", tables: [objTable("Contacts", rows, { suggest: "contacts" })], notes: [`${plural(cards.length, "card")}. An organization already in CORE is linked by its name.`] };
}

// ---------------------------------------------------------------- JSON, CORE's own records, and GeoJSON
const flat = (o, pre = "") => Object.fromEntries(Object.entries(o || {}).flatMap(([k, v]) => v && typeof v === "object" && !Array.isArray(v) ? Object.entries(flat(v, pre + k + ".")) : [[pre + k, v]]));
function where(g) {
  if (!g || !g.coordinates) return "";
  const f5 = n => (Math.round(n * 1e5) / 1e5).toFixed(5);
  if (g.type === "Point") return `${f5(g.coordinates[1])}, ${f5(g.coordinates[0])}`;
  const pts = []; const walk = c => Array.isArray(c[0]) ? c.forEach(walk) : pts.push(c); walk(g.coordinates);
  const lat = pts.reduce((t, p) => t + p[1], 0) / pts.length, lon = pts.reduce((t, p) => t + p[0], 0) / pts.length;
  return `${g.type} of ${pts.length} points, centred on ${f5(lat)}, ${f5(lon)}`;
}
function readGeo(j) {
  const fs = j.type === "Feature" ? [j] : (j.features || []).filter(f => f && f.type === "Feature");
  if (!fs.length) throw new Error("It's GeoJSON, but it has no features in it.");
  const loc = fs.some(f => f.properties && Object.keys(f.properties).some(k => norm(k) === "location")) ? "Coordinates" : "Location";
  const rows = fs.map(f => ({ ...flat(f.properties), [loc]: where(f.geometry) }));
  return { format: "GeoJSON", tables: [objTable("Features", rows, { suggest: "punch", preset: { [loc]: "location" } })],
    notes: [`${plural(fs.length, "feature")}: their properties are the columns, and where each one is (latitude, longitude) is kept as text in “${loc}”.`] };
}
const isObj = o => o && typeof o === "object" && !Array.isArray(o);
function readJson(text) {
  let j; try { j = JSON.parse(text); } catch (e) { throw new Error("It looks like JSON, but it doesn't parse: " + e.message); }
  if (isObj(j) && (j.type === "FeatureCollection" || j.type === "Feature")) return readGeo(j);
  if (Array.isArray(j) && j.length && j.every(Array.isArray)) return { format: "JSON (rows of values)", tables: [gridTable("Rows", j.map(r => r.map(cellText)))], notes: ["The first row is taken as the headings."] };
  if (Array.isArray(j)) { const os = j.filter(isObj); if (!os.length) throw new Error("It's JSON, but not a list of records."); return { format: "JSON (a list of records)", tables: [objTable("Records", os.map(o => flat(o)))], notes: [] }; }
  const own = isObj(j) && j.v && isObj(j.db), src = own ? j.db : j;
  const tables = Object.entries(src || {}).filter(([, v]) => Array.isArray(v) && v.some(isObj)).map(([k, v]) => { const a = APPS.find(x => x.data === k && x.fields); return objTable(k, v.filter(isObj), { suggest: a ? a.id : null }); });
  if (!tables.length) throw new Error("It's JSON, but there is no list of records in it.");
  return { format: own ? "CORE's own records (JSON)" : "JSON", tables, notes: [own ? "Saved by CORE: each list goes back to its own app. Ids already in use are given new ones." : tables.length > 1 ? `${plural(tables.length, "list")} of records: choose one below.` : ""].filter(Boolean) };
}

// ---------------------------------------------------------------- BCF: each topic's markup.bcf, with its comments
function bcfRow(doc) {
  const T = all(doc, "Topic")[0]; if (!T) return null;
  const comments = all(doc, "Comment").filter(c => kid(c, "Comment") || kid(c, "Date")).map(c => `${txt(c, "Author")}: ${txt(c, "Comment")}`.replace(/^: /, ""));
  return { Title: txt(T, "Title"), Description: txt(T, "Description"), Status: T.getAttribute("TopicStatus") || "", Type: T.getAttribute("TopicType") || "", Priority: txt(T, "Priority"), Author: txt(T, "CreationAuthor"),
    "Assigned to": txt(T, "AssignedTo"), Created: txt(T, "CreationDate"), Due: txt(T, "DueDate"), Labels: kids(T, "Labels").map(l => l.textContent.trim()).join(", "), Comments: comments.join(" / "), Guid: T.getAttribute("Guid") || "" };
}
async function readBcf(z) {
  const names = z.names.filter(n => /(^|\/)markup\.bcf$/i.test(n)), rows = [];
  for (const n of names) { const r = bcfRow(xml(await z.text(n))); if (r) rows.push(r); }
  if (!rows.length) throw new Error("It's a BCF archive, but no topic in it reads.");
  const ver = z.has("bcf.version") ? (/VersionId="([^"]+)"/.exec(await z.text("bcf.version")) || [])[1] : "";
  return { format: `BCF issues${ver ? ` (BCF ${ver})` : ""}`, tables: [objTable("Topics", rows, { suggest: "issues", preset: { Guid: "__skip", Type: "__skip" } })],
    notes: [`${plural(rows.length, "topic")} from the model. They suit Issues, or RFIs (the description becomes the question). The viewpoints and snapshots stay in the BCF file.`] };
}

// ---------------------------------------------------------------- what a file is, from its first bytes and its text
async function readFile(file) {
  const ab = await file.arrayBuffer(), u = new Uint8Array(ab), name = file.name || "", ext = ((/\.([a-z0-9]+)$/i.exec(name) || [])[1] || "").toLowerCase();
  if (!u.length) throw new Error("The file is empty.");
  if (u[0] === 0x50 && u[1] === 0x4b && u[2] === 3 && u[3] === 4) {
    const z = await unzip(ab);
    if (z.has("xl/workbook.xml")) return readXlsx(z);
    if (z.names.some(n => /(^|\/)markup\.bcf$/i.test(n))) return readBcf(z);
    if (z.has("word/document.xml")) throw new Error("It's a Word document. Copy its table into the paste box below instead.");
    throw new Error("It's a zip archive, but not an Excel workbook or a BCF file.");
  }
  if (u[0] === 0xd0 && u[1] === 0xcf && u[2] === 0x11) throw new Error("This is the older Excel format (.xls). Save it from Excel as .xlsx or CSV and bring that in.");
  if (u[0] === 0x25 && u[1] === 0x50 && u[2] === 0x44 && u[3] === 0x46) throw new Error("It's a PDF. Its tables can't be read here: export them to Excel or CSV first.");
  return readText(td(u), ext);
}
function readText(text, ext) {
  text = noBom(text); const t = text.trimStart();
  if (!t) throw new Error("There is nothing in it to read.");
  if (/^[[{]/.test(t) || ext === "json" || ext === "geojson") return readJson(t);
  if (t.startsWith("<")) { const d = xml(t), root = d.documentElement;
    if (root.localName === "Project" && /schemas\.microsoft\.com\/project/.test(root.namespaceURI || "")) return readMsp(d);
    if (root.localName === "Markup") { const r = bcfRow(d); if (r) return { format: "BCF topic (markup.bcf)", tables: [objTable("Topic", [r], { suggest: "issues", preset: { Guid: "__skip", Type: "__skip" } })], notes: [] }; }
    throw new Error(`It's XML (<${root.localName}>), but not a Microsoft Project file. Save it from Project as XML, or bring the table in as CSV.`); }
  if (/^BEGIN:VCALENDAR/i.test(t)) return readIcs(t);
  if (/^BEGIN:VCARD/i.test(t)) return readVcf(t);
  if (/^ERMHDR/.test(t) || /(^|\n)%T\t/.test(t)) return readXer(t);
  const d = ext === "tsv" || ext === "tab" ? "\t" : sniffDelim(text), grid = parseDelimited(text, d);
  if (grid.length < 2 || Math.max(...grid.map(r => r.length)) < 2) throw new Error("No table found in it: a table needs a row of headings and at least one row under them, in columns.");
  const what = d === "\t" ? (ext ? "Tab-separated text (TSV)" : "A table pasted from a spreadsheet") : d === ";" ? "CSV, separated by semicolons" : d === "|" ? "Text separated by |" : "CSV";
  return { format: what, tables: [gridTable("Table", grid, { decimalComma: d === ";" })], notes: d === ";" ? ["Numbers are read with a comma for the decimal point (1.234,50)."] : [] };
}

// ================================================================ the apps a file can go to, and their fields
const importable = () => APPS.filter(a => a.data && a.fields && !a.special && Array.isArray(db[a.data]));
const TITLES = ["title", "name", "summary"];
const titleKey = app => (app.fields.find(f => TITLES.includes(f.k)) || { k: "title" }).k;
const statusKey = app => { if (!app.statuses) return null; const f = app.fields.find(f => f.type === "status"); return f ? f.k : null; };
function targetsFor(app) {
  const fs = app.fields.filter(f => !(f.type === "status" && !statusKey(app))), out = fs.map(f => ({ k: f.k, label: f.label, f }));
  out.push({ k: "__id", label: "Its id (kept if free)" }, { k: "__key", label: "A key other rows point to" });
  if (app.data === "activities") out.push({ k: "__after", label: "Comes after (predecessors)" });
  if (!fs.some(f => f.k === "location")) out.push({ k: "location", label: "Location (kept as text)", f: { k: "location", label: "Location", type: "text" } });
  return out;
}
const TITLE_SYN = ["title", "name", "subject", "summary", "task name", "activity name", "task", "activity", "topic", "heading", "item", "full name", "fn", "event", "what", "deficiency", "material", "description"];
const SYN = {
  title: TITLE_SYN, name: TITLE_SYN, summary: ["summary", "subject", "notes", "description", ...TITLE_SYN],
  question: ["question", "description", "details", "body", "query"], answer: ["answer", "response", "reply"],
  owner: ["owner", "assigned to", "assignee", "responsible", "person", "resource names", "who", "rented from"],
  "raised:person": ["raised by", "author", "created by", "creator", "originator", "requested by", "from", "by"],
  "raised:date": ["raised", "created", "creation date", "date raised", "opened", "reported", "date", "on"],
  by: ["by", "author", "reported by", "observed by", "decided by", "created by", "raised by"], to: ["to", "assigned to", "addressed to", "recipient"],
  on: ["date", "on", "held", "created", "creation date", "date raised", "raised", "meeting date", "start", "dtstart", "when"],
  due: ["due", "due date", "deadline", "needed by", "need by", "answer needed by", "required by", "date due", "target date", "finish", "end"],
  need: ["needed on site", "need", "needed", "need by", "needed by", "required on site", "required by", "delivery", "due"],
  start: ["start", "start date", "begin", "target start", "early start", "planned start", "dtstart"],
  finish: ["finish", "end", "finish date", "end date", "target finish", "early finish", "planned finish", "dtend"],
  pct: ["pct complete", "percent complete", "complete", "progress", "pct", "physical pct complete", "phys complete pct"],
  status: ["status", "state", "topic status", "condition"], stage: ["stage", "status", "phase", "state"],
  priority: ["priority", "severity", "urgency"], email: ["email", "e mail", "mail", "email address"], phone: ["phone", "telephone", "tel", "mobile", "cell", "phone number"],
  org: ["organization", "organisation", "company", "org", "firm", "employer", "client"], role: ["role", "job title", "position", "title"],
  location: ["location", "where", "place", "area", "room", "coordinates", "geometry", "lat lon"],
  wbs: ["wbs", "wbs code", "outline number", "wbs path", "work package"], crew: ["crew", "resource", "resources", "team"], trade: ["trade", "discipline", "subcontractor", "crew"],
  discipline: ["discipline", "trade"], kind: ["kind", "type", "category", "categories", "class"], type: ["type", "kind", "category"], category: ["category", "kind", "type"],
  value: ["value", "amount", "price", "total"], cost: ["cost", "cost impact", "cost if it happens", "amount"], invoiced: ["invoiced", "billed"],
  project: ["project", "project id", "job", "job number"], links: ["links", "linked", "related", "references"],
  attendees: ["attendees", "participants", "invitees", "present"], chair: ["chair", "organizer", "organiser", "host", "chaired by"],
  float: ["float", "float days", "total float", "slack", "total slack"], critical: ["critical", "on critical path", "driving"], size: ["crew size", "headcount"],
  ordered: ["ordered", "qty ordered", "quantity ordered", "quantity", "qty"], received: ["received", "qty received"], issued: ["issued", "qty issued"], unit: ["unit", "uom", "units", "unit of measure"],
  p: ["likelihood", "probability"], i: ["impact", "consequence"], cause: ["cause", "because"], effect: ["effect", "consequences"], response: ["response", "mitigation", "treatment"],
  trend: ["trend", "direction"], reason: ["reason", "why", "justification"], why: ["why", "reason", "rationale"], basis: ["basis", "notes"], notes: ["notes", "note", "comments"],
  days: ["days", "schedule impact", "schedule impact days", "delay days"], court: ["ball in court", "court"], spec: ["specification", "spec", "spec section", "section"],
  last: ["last contact", "last contacted", "last spoke"], city: ["city", "town", "municipality"],
  happened: ["what happened", "happened"], learned: ["what we do now", "learned", "lesson", "recommendation"],
  __id: ["id", "ref", "reference", "record id", "number", "no", "rfi no", "rfi number", "record"], __key: ["uid", "key", "task id", "guid", "unique id"],
  __after: ["predecessors", "predecessor", "after", "comes after", "depends on"],
};
const namesOf = t => [norm(t.k), norm(t.label), ...(SYN[t.k + ":" + (t.f || {}).type] || SYN[t.k] || [])];
const validId = s => /^[a-z][a-z0-9]*(?:[-.][a-z0-9]+)+$/.test(s);
const mostlyIds = (tb, ci) => { const vs = tb.rows.map(r => String(r[ci] || "").trim().toLowerCase()).filter(Boolean); return vs.length > 0 && vs.filter(validId).length >= vs.length * 0.6; };
// each column to the field it best matches (a column to one field, a field to one column), and how well the whole fits
function autoMap(tb, app) {
  const ts = targetsFor(app), cand = [], map = {};
  tb.columns.forEach((c, ci) => { const n = norm(c); for (const t of ts) { const names = namesOf(t), at = names.indexOf(n);
    const s = at === 0 || at === 1 ? 100 - at : at > 1 ? 90 - at : n.length >= 4 && names.some(x => x.length >= 4 && (` ${n} `).includes(` ${x} `)) ? 30 : 0; if (s) cand.push([s, ci, t.k]); } });
  for (const [c, k] of Object.entries(tb.preset || {})) { const ci = tb.columns.indexOf(c); if (ci >= 0 && (k === "__skip" || ts.some(t => t.k === k))) cand.push([1000, ci, k]); }
  cand.sort((a, b) => b[0] - a[0]); const used = new Set(); let score = 0;
  for (const [s, ci, k] of cand) { if (ci in map || (k !== "__skip" && used.has(k))) continue; if (k === "__id" && !mostlyIds(tb, ci)) continue; map[ci] = k; if (k !== "__skip") { used.add(k); score += Math.min(s, 100); } }
  // an action's due date: a calendar's start will do when there is no due date
  if (!used.has("due") && app.fields.some(f => f.k === "due")) { const ci = tb.columns.findIndex((c, i) => !(i in map) && ["start", "dtstart", "date"].includes(norm(c))); if (ci >= 0) map[ci] = "due"; }
  tb.columns.forEach((c, ci) => { if (!(ci in map)) map[ci] = "__skip"; });
  return { map, score: score + (used.has(titleKey(app)) ? 50 : 0) };
}
function suggestApp(tb, file) {
  if (tb.suggest && appById[tb.suggest]) return tb.suggest;
  const fn = norm(file); let best = "actions", top = -1;
  for (const a of importable()) { const s = autoMap(tb, a).score + (fn && (` ${fn} `.includes(` ${norm(a.id)} `) || ` ${fn} `.includes(` ${norm(a.name)} `) || ` ${fn} `.includes(` ${norm(a.data)} `)) ? 200 : 0); if (s > top) { top = s; best = a.id; } }
  return best;
}

// ================================================================ values: each one as its field keeps it
const ymd = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return y > 1900 && y < 2200 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : null; };
const SLASH = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})(?:$|[\sT])/;
function orderOf(tb, ci) {   // day/month or month/day, as the column's own dates say (or "?" if none of them can say)
  tb._ord = tb._ord || {}; if (ci in tb._ord) return tb._ord[ci]; let o = null;
  for (const r of tb.rows) { const m = SLASH.exec(String(r[ci] || "").trim()); if (!m) continue; if (+m[1] > 12) { o = "dmy"; break; } if (+m[2] > 12) { o = "mdy"; break; } o = "?"; }
  return tb._ord[ci] = o;
}
function toIso(raw, tb, ord) {
  const s = String(raw).trim(); let m;
  if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:$|[T\s])/.exec(s))) return ymd(+m[1], +m[2], +m[3]);
  if ((m = /^(\d{4})(\d\d)(\d\d)(?:T\d{4,6}Z?)?$/.exec(s))) return ymd(+m[1], +m[2], +m[3]);
  if ((m = /^(\d{4})\/(\d{1,2})\/(\d{1,2})(?:$|\s)/.exec(s))) return ymd(+m[1], +m[2], +m[3]);
  const p = pdate(s.replace(/[\sT]+\d{1,2}:\d\d.*$/, "")); if (p) return p;
  if ((m = /^(?:[A-Za-z]{3,},?\s+)?([A-Za-z]{3,})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/.exec(s))) { const mi = MON.indexOf(m[1].slice(0, 3).toUpperCase()); if (mi >= 0) return ymd(+m[3], mi + 1, +m[2]); }
  if ((m = SLASH.exec(s))) { let y = +m[3]; if (y < 100) y += 2000; const a = +m[1], b = +m[2], dmy = a > 12 ? true : b > 12 ? false : ord === "dmy" ? true : ord === "mdy" ? false : S.dmy; return dmy ? ymd(y, b, a) : ymd(y, a, b); }
  if (/^\d{4,5}(\.\d+)?$/.test(s) && (tb.serial || (+s > 20000 && +s < 80000))) return serialToIso(+s, tb.is1904);
  return null;
}
function toNum(raw, tb) {
  let s = String(raw).trim().replace(/[−–]/g, "-").replace(/\s|\$|€|£|CAD|USD|C\$/gi, ""); const neg = /^\(.*\)$/.test(s); s = s.replace(/^\(|\)$/g, "").replace(/%$/, "");
  if (tb.decimalComma || /^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "").replace(",", "."); else s = s.replace(/,/g, "");
  if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return null; const n = Number(s); return Number.isFinite(n) ? (neg ? -n : n) : null;
}
// statuses from elsewhere, to the nearest the app has
const SGROUP = [["done", /^(done|closed?|complete|completed|finished|resolved|fixed|answered|approved|accepted|issued|met|validated|won|tk complete|100 pct)$/], ["progress", /^(in progress|active|started|underway|under way|ongoing|in process|tk active|working)$/],
  ["open", /^(open|new|reopened|re opened|to do|todo|needs action|pending|assigned|submitted|raised|outstanding|not done)$/], ["draft", /^(draft|not started|tk notstart|planned|proposed|tentative|confirmed|scheduled|not yet due|future)$/],
  ["hold", /^(on hold|hold|blocked|waiting|deferred|suspended|paused)$/], ["cancel", /^(cancelled|canceled|rejected|void|lost|invalidated|declined|withdrawn)$/]];
const PREF = { done: ["Done", "Closed", "Resolved", "Answered", "Approved", "Issued", "Met", "Validated", "Complete", "Set", "Won", "Committed", "Received", "Issued for construction", "On site"],
  progress: ["In progress", "Open", "Under review", "In review", "Submitted", "Pending", "Watch", "In design", "In production", "Partly issued", "In transit", "On order"],
  open: ["Open", "Pending", "Submitted", "In progress", "Watch", "Under review", "In review", "Lead", "Not ordered", "To apply"],
  draft: ["Draft", "Not started", "Planned", "Not yet due", "To apply", "Lead", "Not ordered", "Shop drawings", "Open"],
  hold: ["On hold", "Waiting on design", "Waiting on agreement", "Waiting on approval", "In revision", "Revise and resubmit", "Constrained", "Watch", "Open"],
  cancel: ["Rejected", "Invalidated", "Lost", "Not met", "Closed"] };
const ALIAS = { normal: "Medium", moderate: "Medium", med: "Medium", critical: "High", urgent: "High", major: "High", minor: "Low" };   // (priorities, as other programs write them)
const statusesOf = app => Object.keys(app.statuses || {});
const defaultStatus = app => { const st = statusesOf(app); return [...PREF.open, ...PREF.draft].find(s => st.includes(s)) || st[0]; };
function statusGuess(app, raw) {
  const st = statusesOf(app), v = String(raw).trim(); if (!v) return { s: defaultStatus(app), empty: true };
  const hit = st.find(s => s.toLowerCase() === v.toLowerCase()); if (hit) return { s: hit };
  const g = (SGROUP.find(([, re]) => re.test(norm(v))) || [])[0], near = g && PREF[g].find(s => st.includes(s));
  return near ? { s: near, near: true } : { s: st[0], unknown: true };
}
const statusFor = (app, raw) => { const v = String(raw).trim(); return S.smap[v] ? { s: S.smap[v], chosen: true } : statusGuess(app, v); };
let titles = null, titlesAt = null;
function findRef(raw) {
  const low = raw.toLowerCase(); if (index.has(low)) return low; if (index.has(raw)) return raw;
  if (titlesAt !== index) { titles = new Map(); for (const { r } of index.values()) { const t = String(titleOf(r)).toLowerCase(); if (!titles.has(t)) titles.set(t, r.id); } titlesAt = index; }
  return titles.get(low) || null;
}
function convert(f, raw, app, tb, ci) {
  const T = f.type;
  if (T === "date") { const iso = toIso(raw, tb, orderOf(tb, ci)); return iso ? { v: iso } : { p: ["bad", `${f.label}: “${raw}” isn't a date: left empty`] }; }
  if (/^(num|money|pct|pct1)$/.test(T)) { let n = toNum(raw, tb); if (n == null) return { p: ["bad", `${f.label}: “${raw}” isn't a number: left empty`] };
    if (T === "pct1" && (/%/.test(raw) || n > 1)) n = n / 100; if (T === "pct") n = Math.max(0, Math.min(100, Math.round(n * 10) / 10)); return { v: n }; }
  if (T === "bool") return { v: /^(y|yes|true|1|x|✓|✔|on|oui)$/i.test(raw) };
  if (T === "status") { const g = statusFor(app, raw); return { v: g.s, p: g.unknown && !g.chosen ? ["warn", `Status “${raw}” isn't one ${app.name} has: set to ${g.s}`] : null }; }
  if (T === "select") { const low = raw.toLowerCase(), o = (f.options || []).find(o => o.toLowerCase() === low) || (f.options || []).find(o => o === ALIAS[low]); return o ? { v: o } : { v: raw, p: ["warn", `${f.label}: “${raw}” isn't one of its choices: kept as written`] }; }
  if (T === "project") { const low = raw.toLowerCase(), p = [...db.projects, ...db.portfolios].find(p => p.id === low || String(p.title).toLowerCase() === low);
    return p ? { v: p.id } : { p: ["warn", `Project “${raw}” isn't one here: put in ${S.project}`] }; }
  if (T === "ref") { const id = findRef(raw); return id ? { v: id } : { v: raw, p: f.k === "wbs" ? null : ["note", `${f.label}: “${raw}” isn't a record here: kept as text`] }; }   // (a schedule's own WBS codes are kept as a hint, said once above)
  if (T === "links") { const ids = raw.split(/[,;\s]+/).filter(Boolean), ok = ids.map(i => i.toLowerCase()).filter(i => index.has(i)), no = ids.filter(i => !index.has(i.toLowerCase()));
    return { v: ok.join(", "), p: no.length ? ["warn", `Links: ${no.slice(0, 3).join(", ")}${no.length > 3 ? "…" : ""} not in CORE: left off`] : null }; }
  return { v: T === "long" ? raw : raw.replace(/\s*\n\s*/g, " ") };
}

// ================================================================ the plan: the records an import would make
const singular = s => s.replace(/ies$/, "y").replace(/s$/, "");
function idMaker(app, avoid) {
  const by = {}; for (const r of db[app.data]) { const m = /^([a-z][a-z-]*?)-(\d+)$/.exec(r.id); if (m) (by[m[1]] = by[m[1]] || []).push(m[2]); }
  const top = Object.entries(by).sort((a, b) => b[1].length - a[1].length)[0], ok = top && top[1].length >= 2;
  const pre = ok ? top[0] : singular(app.data), width = ok ? top[1][0].length : 2; let n = ok ? Math.max(...top[1].map(Number)) : 0;
  return () => { let id; do id = `${pre}-${String(++n).padStart(width, "0")}`; while (index.has(id) || avoid.has(id)); avoid.add(id); return id; };
}
function plan() {
  const tb = S.found.tables[S.t], app = appById[S.app], ts = Object.fromEntries(targetsFor(app).map(t => [t.k, t])), tk = titleKey(app), sk = statusKey(app);
  const cols = tb.columns.map((c, ci) => [ci, S.map[ci]]).filter(([, k]) => k && k !== "__skip" && (ts[k] || k.startsWith("__")));
  const hasProject = app.fields.some(f => f.k === "project"), idCol = (cols.find(([, k]) => k === "__id") || [])[0];
  // ids the file asks for: the first free use of each is kept; the rest get new ones
  const keep = new Set(), seen = new Map();
  if (idCol != null) tb.rows.forEach((row, ri) => { const w = String(row[idCol] || "").trim().toLowerCase(); if (validId(w) && !index.has(w) && !seen.has(w)) { seen.set(w, ri); keep.add(w); } });
  const next = idMaker(app, new Set(keep)), recs = [], skipped = [], keyTo = new Map();
  tb.rows.forEach((row, ri) => {
    if (cols.every(([ci]) => String(row[ci] ?? "").trim() === "")) return;
    const r = {}, probs = []; let idRaw = "", key = "", after = "";
    for (const [ci, k] of cols) { const raw = String(row[ci] ?? "").trim();
      if (k === "__id") idRaw = raw; else if (k === "__key") key = raw; else if (k === "__after") after = raw;
      else if (raw) { const { v, p } = convert(ts[k].f, raw, app, tb, ci); if (p) probs.push(p); if (v !== undefined && v !== "") r[k] = v; } }
    if (!r[tk]) { r[tk] = `Imported row ${ri + 2}`; probs.push(["warn", `No ${ts[tk] ? ts[tk].label.toLowerCase() : "title"}: called “${r[tk]}”`]); }
    if (sk && r[sk] == null) r[sk] = S.smap[""] || defaultStatus(app);
    if (hasProject && !r.project) r.project = S.project;
    if (app.data === "activities") {
      if (!r.start && r.finish) r.start = r.finish; if (r.start && !r.finish) r.finish = r.start;
      if (!r.start) { skipped.push({ ri, r, probs: [...probs, ["bad", "No start or finish date: an activity needs one, so it is left out"]] }); return; }
      if (r.finish < r.start) { probs.push(["warn", `Finishes before it starts: finish set to ${fdate(r.start)}`]); r.finish = r.start; }
      if (r.pct == null) r.pct = 0; r.bstart = r.start; r.bfinish = r.finish; }
    let id; const want = idRaw.toLowerCase();
    if (idRaw) { if (!validId(want)) probs.push(["warn", `Id “${idRaw}” isn't one CORE can use: given a new one`]);
      else if (index.has(want)) probs.push(["warn", `Id ${want} is already in use: given a new one`]);
      else if (seen.get(want) !== ri) probs.push(["bad", `Id ${want} is in the file more than once (row ${seen.get(want) + 2} keeps it): given a new one`]);
      else id = want; }
    id = id || next();
    if (key && !keyTo.has(key)) keyTo.set(key, id); if (idRaw && !keyTo.has(idRaw)) keyTo.set(idRaw, id);
    recs.push({ ri, r: { id, ...r }, probs, after });
  });
  // predecessors, from the file's keys to the new ids (or to an activity already here)
  for (const x of recs) if (x.after) { const out = [], miss = [];
    for (const p of x.after.split(/[,;\s]+/).filter(Boolean)) { const k = keyTo.has(p) ? p : p.replace(/(FS|SS|FF|SF)([+-].*)?$/i, ""), id = keyTo.get(k) || (index.has(k.toLowerCase()) ? k.toLowerCase() : null); if (id && id !== x.r.id) { if (!out.includes(id)) out.push(id); } else if (!id) miss.push(p); }
    if (out.length) x.r.after = out.join(", "); if (miss.length) x.probs.push(["warn", `Comes after ${miss.join(", ")}, not in the file: link left off`]); }
  return { tb, app, recs, skipped, tk, sk };
}

// ================================================================ importing, and taking it back
const history = () => { try { const h = JSON.parse(localStorage.getItem(HIST) || "[]"); return Array.isArray(h) ? h.filter(e => e && Array.isArray(e.ids) && db[e.data]) : []; } catch (e) { return []; } };
const saveHistory = h => { try { localStorage.setItem(HIST, JSON.stringify(h.slice(0, 12))); } catch (e) {} };
const stillThere = e => db[e.data].filter(r => e.ids.includes(r.id) && r.log && r.log[0] && r.log[0].what === `Imported from ${e.file}`);
function doImport() {
  const p = plan(); if (!p.recs.length) return;
  const at = ftime(), made = p.recs.map(x => ({ ...x.r, log: [{ at, what: `Imported from ${S.found.file}` }] })), list = db[p.app.data];
  if (p.app.data === "activities") list.push(...made); else list.unshift(...made);
  persist(); reindex();
  const entry = { key: Date.now().toString(36), at, file: S.found.file, app: p.app.id, data: p.app.data, ids: made.map(r => r.id) };
  saveHistory([entry, ...history()]); S.done = entry; render();
  toast(`${plural(made.length, "record")} imported into ${p.app.name}`, ["Undo", () => undo(entry.key)]);
}
function undo(key) {
  const e = history().find(h => h.key === key); if (!e) return;
  const gone = new Set(stillThere(e)), list = db[e.data]; for (let i = list.length - 1; i >= 0; i--) if (gone.has(list[i])) list.splice(i, 1);
  persist(); reindex(); saveHistory(history().filter(h => h.key !== key));
  if (S.done && S.done.key === key) S.done = { ...S.done, undone: gone.size };
  render(); toast(`${plural(gone.size, "imported record")} taken out of ${(appById[e.app] || {}).name || e.data}`);
}

// ================================================================ samples to try, made here
const X = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const SAMPLES = [
  ["csv", "CSV", "RFIs"], ["tsv", "TSV", "issues"], ["paste", "Pasted from a spreadsheet", "punch list"], ["xlsx", "Excel", "materials"], ["msp", "Microsoft Project", "a schedule"], ["xer", "Primavera P6", "a schedule"],
  ["ics", "Calendar", "meetings"], ["vcf", "vCard", "contacts"], ["json", "JSON", "risks"], ["bcf", "BCF", "model issues"], ["geojson", "GeoJSON", "site points"],
];
const PASTE_SAMPLE = "Deficiency\tLocation\tTrade\tStatus\nDoor closer missing at the lunchroom\tLunchroom, ground floor\tCarpentry\tOpen\nTouch-up paint on the stair stringer\tStair, north side\tPainting\tOpen\nGFCI cover cracked at the wash station\tWashroom trailer\tElectrical\tDone\n\"Skirting gap, east side\nabout 300 mm\"\tOffice stack, east\tCarpentry\tOpen\n";
async function xlsxSample() {
  const head = ["Material", "Unit", "Ordered", "Received", "Issued", "Location", "Needed on site", "Status"];
  const rows = [["Cribbing, 6x6 timber", "pcs", 120, 120, 96, "Laydown A", "2027-04-26", "Partly issued"], ["Granular A", "t", 340, 340, 340, "Pad", "2027-04-12", "Issued"], ["Stair guard posts, galvanized", "pcs", 14, 0, 0, "", "2027-05-03", "on order"],
    ["Skirting panels, vinyl", "m", 64, 32, 0, "Laydown B", "2027-05-10", "In transit"], ["Ramp handrail kit", "kit", 1, 0, 0, "", "TBC", "Backordered"], ["GFCI receptacles", "pcs", 18, 18, 6, "Site office store", "2027-04-22", "Partly issued"]];
  const ss = [], si = s => { let i = ss.indexOf(s); if (i < 0) { ss.push(s); i = ss.length - 1; } return i; };
  const cell = (v, c, r, k) => { const ref = colName(c) + r; if (typeof v === "number") return `<c r="${ref}"><v>${v}</v></c>`; if (k === 6 && /^\d{4}-/.test(v)) return `<c r="${ref}" s="1"><v>${isoToSerial(v)}</v></c>`; if (r === 4 && c === 0) return `<c r="${ref}" t="inlineStr"><is><t>${X(v)}</t></is></c>`; return v === "" ? "" : `<c r="${ref}" t="s"><v>${si(v)}</v></c>`; };
  const sheet = rs => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rs.map((r, i) => `<row r="${i + 1}">${r.map((v, c) => cell(v, c, i + 1, c)).join("")}</row>`).join("")}</sheetData></worksheet>`;
  const s1 = sheet([head, ...rows]), s2 = sheet([["Note"], ["Quantities from the site office's material log, week of 19APR2027."]]);
  const NS = "http://schemas.openxmlformats.org", CT = "application/vnd.openxmlformats-officedocument.spreadsheetml";
  return zip([
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CT}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${CT}.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="${CT}.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${CT}.styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="${CT}.sharedStrings+xml"/></Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships"><sheets><sheet name="Materials" sheetId="1" r:id="rId1"/><sheet name="Notes" sheetId="2" r:id="rId2"/></sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="${NS}/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId4" Type="${NS}/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/></Relationships>`],
    ["xl/styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="${NS}/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd&quot;-&quot;mmm&quot;-&quot;yyyy"/></numFmts><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>`],
    ["xl/worksheets/sheet1.xml", s1], ["xl/worksheets/sheet2.xml", s2],
    ["xl/sharedStrings.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><sst xmlns="${NS}/spreadsheetml/2006/main" count="${ss.length}" uniqueCount="${ss.length}">${ss.map(s => `<si><t xml:space="preserve">${X(s)}</t></si>`).join("")}</sst>`],
  ]);
}
function mspSample() {
  const T = [[1, "Site works", "1", 1, "2027-05-03", "2027-05-14", 0, 1], [2, "Survey and layout", "1.1", 2, "2027-05-03", "2027-05-04", 100, 0, [], 1, 0], [3, "Strip and proof-roll", "1.2", 2, "2027-05-05", "2027-05-07", 40, 0, [2], 1, 0], [4, "Gravel pad", "1.3", 2, "2027-05-10", "2027-05-14", 0, 0, [3], 1, 0],
    [5, "Buildings", "2", 1, "2027-05-17", "2027-05-24", 0, 1], [6, "Set the office trailers", "2.1", 2, "2027-05-17", "2027-05-18", 0, 0, [4], 1, 0], [7, "Washroom trailer", "2.2", 2, "2027-05-17", "2027-05-17", 0, 0, [4], 0, 4800],
    [8, "Power and water hook-up", "2.3", 2, "2027-05-19", "2027-05-21", 0, 0, [6, 7], 1, 0], [9, "Occupancy inspection", "2.4", 2, "2027-05-24", "2027-05-24", 0, 0, [8], 1, 0, 1]];
  const task = ([uid, name, wbs, lvl, s, f, pct, sum, preds = [], crit = 0, slack = 0, ms = 0]) => `<Task><UID>${uid}</UID><ID>${uid}</ID><Name>${X(name)}</Name><WBS>${wbs}</WBS><OutlineNumber>${wbs}</OutlineNumber><OutlineLevel>${lvl}</OutlineLevel><Start>${s}T08:00:00</Start><Finish>${f}T17:00:00</Finish><PercentComplete>${pct}</PercentComplete><Summary>${sum}</Summary><Milestone>${ms}</Milestone><Critical>${crit}</Critical><TotalSlack>${slack}</TotalSlack>${preds.map(p => `<PredecessorLink><PredecessorUID>${p}</PredecessorUID><Type>1</Type></PredecessorLink>`).join("")}</Task>`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Project xmlns="http://schemas.microsoft.com/project">\n<SaveVersion>14</SaveVersion><Name>Glenridge site offices.xml</Name><Title>Glenridge site offices</Title><StartDate>2027-05-03T08:00:00</StartDate>\n<Tasks>\n<Task><UID>0</UID><ID>0</ID><Name>Glenridge site offices</Name><OutlineLevel>0</OutlineLevel><Summary>1</Summary></Task>\n${T.map(task).join("\n")}\n</Tasks>\n</Project>\n`;
}
function xerSample() {
  const tb = (name, f, rows) => [`%T\t${name}`, `%F\t${f.join("\t")}`, ...rows.map(r => `%R\t${r.join("\t")}`)].join("\r\n");
  return ["ERMHDR\t19.12\t2027-04-19\tProject\tadmin\tdbxDatabaseNoName\tProject Management\tCAD",
    tb("PROJECT", ["proj_id", "proj_short_name"], [[101, "LAKEVIEW-EXP"]]),
    tb("PROJWBS", ["wbs_id", "proj_id", "parent_wbs_id", "wbs_short_name", "wbs_name", "proj_node_flag"], [[200, 101, "", "LAKEVIEW-EXP", "Lakeview expansion site office", "Y"], [201, 101, 200, "SITE", "Site works", "N"], [202, 101, 200, "BLDG", "Building", "N"]]),
    tb("TASK", ["task_id", "proj_id", "wbs_id", "task_code", "task_type", "status_code", "task_name", "phys_complete_pct", "total_float_hr_cnt", "target_start_date", "target_end_date", "early_start_date", "early_end_date", "driving_path_flag"], [
      [3001, 101, 201, "A1000", "TT_Task", "TK_Complete", "Mobilize and survey", 100, 0, "2027-04-26 08:00", "2027-04-27 17:00", "", "", "Y"],
      [3002, 101, 201, "A1010", "TT_Task", "TK_Active", "Extend the gravel pad", 35, 0, "2027-04-28 08:00", "2027-05-05 17:00", "", "", "Y"],
      [3003, 101, 202, "A1020", "TT_Task", "TK_NotStart", "Set the second office trailer", 0, 16, "", "", "2027-05-06 08:00", "2027-05-07 17:00", "N"],
      [3004, 101, 202, "A1030", "TT_Task", "TK_NotStart", "Connect power and data", 0, 0, "2027-05-10 08:00", "2027-05-11 17:00", "", "", "Y"],
      [3005, 101, 202, "A1040", "TT_Mile", "TK_NotStart", "Expansion ready for occupancy", 0, 0, "2027-05-12 17:00", "2027-05-12 17:00", "", "", "Y"],
      [3006, 101, 201, "A1050", "TT_Task", "TK_NotStart", "Landscaping (not yet planned)", 0, "", "", "", "", "", "N"]]),
    tb("TASKPRED", ["task_pred_id", "task_id", "pred_task_id", "proj_id", "pred_proj_id", "pred_type", "lag_hr_cnt"], [[1, 3002, 3001, 101, 101, "PR_FS", 0], [2, 3003, 3002, 101, 101, "PR_FS", 0], [3, 3004, 3002, 101, 101, "PR_FS", 0], [4, 3004, 3003, 101, 101, "PR_FS", 0], [5, 3005, 3004, 101, 101, "PR_FS", 0]]),
    "%E", ""].join("\r\n");
}
const ICS_SAMPLE = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Example//Site calendar//EN", "BEGIN:VTIMEZONE", "TZID:America/Toronto", "END:VTIMEZONE",
  "BEGIN:VEVENT", "UID:oac-13@example.com", "DTSTAMP:20270419T120000Z", "DTSTART;TZID=America/Toronto:20270428T100000", "DTEND;TZID=America/Toronto:20270428T113000", "SUMMARY:Owner-architect-contractor meeting #13", "LOCATION:Site office\\, boardroom",
  "DESCRIPTION:Agenda: the stair\\, the ramp\\, and the occupancy inspection.\\nMinutes to follow.", "ORGANIZER;CN=Priya Raman:mailto:p.raman@example.com", "ATTENDEE;CN=Daniel Kim:mailto:d.kim@example.com", "ATTENDEE;CN=\"Tanaka, Aiko\":mailto:a.tanaka@example.com", "STATUS:CONFIRMED", "CATEGORIES:OAC", "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-PT15M", "END:VALARM", "END:VEVENT",
  "BEGIN:VEVENT", "UID:safety-walk@example.com", "DTSTART;VALUE=DATE:20270430", "SUMMARY:Monthly safety walk with the joint health and safety committee before the office stac", " k is occupied", "ORGANIZER;CN=Sam Okoro:mailto:s.okoro@example.com", "STATUS:TENTATIVE", "CATEGORIES:Safety", "END:VEVENT",
  "BEGIN:VEVENT", "UID:design-review-4@example.com", "DTSTART:20270505T140000Z", "SUMMARY:Design review: the ramp and the platform lift", "ORGANIZER;CN=Aiko Tanaka:mailto:a.tanaka@example.com", "CATEGORIES:Design review", "END:VEVENT",
  "END:VCALENDAR", ""].join("\r\n");
const VCF_SAMPLE = ["BEGIN:VCARD", "VERSION:3.0", "N:Lindqvist;Maja;;;", "FN:Maja Lindqvist", "ORG:Halden Architects;Site services", "TITLE:Contract administrator", "EMAIL;TYPE=INTERNET,WORK:m.lindqvist@example.com", "TEL;TYPE=WORK,VOICE:416-555-0141", "END:VCARD",
  "BEGIN:VCARD", "VERSION:4.0", "FN:Joseph Thunderbird", "N:Thunderbird;Joseph;;;", "ORG:Tamarack Surveying", "TITLE:Party chief", "EMAIL:j.thunderbird@example.com", "TEL;TYPE=cell:tel:+1-705-555-0177", "NOTE:Sets out the cribbing grid\\, and the pad levels.", "END:VCARD",
  "BEGIN:VCARD", "VERSION:3.0", "FN:Hélène Roy", "ORG:Arcbridge Rentals", "TITLE:Fleet coordinator", "EMAIL:h.roy@example.com", "TEL:514-555-0123", "END:VCARD", ""].join("\r\n");
const JSON_SAMPLE = JSON.stringify([
  { title: "Frost heave under the cribbing in a late thaw", cause: "Fill under the pad holds water", effect: "Trailers out of level; doors bind", owner: "Marc Tremblay", likelihood: 3, impact: 3, cost: "$18,000", status: "open", trend: "up" },
  { title: "Platform lift arrives after occupancy", cause: "Twelve-week lead time", effect: "No barrier-free access at opening", owner: "Priya Raman", likelihood: 4, impact: 4, cost: "$42,500", status: "Watch", trend: "flat" },
  { title: "Crane mats short for the second lift", cause: "Shared with the tower's crane", effect: "Lift slips a day", owner: "Sam Okoro", likelihood: 2, impact: 2, cost: "$6,000", status: "mitigated", trend: "down" },
], null, 2);
const GEO_SAMPLE = JSON.stringify({ type: "FeatureCollection", features: [
  { type: "Feature", properties: { name: "Fire hydrant to be bagged during the lift", kind: "Hydrant", trade: "Site services", status: "Open" }, geometry: { type: "Point", coordinates: [-79.38318, 43.65348] } },
  { type: "Feature", properties: { name: "Survey benchmark BM-2 disturbed", kind: "Benchmark", trade: "Survey", status: "Open" }, geometry: { type: "Point", coordinates: [-79.38262, 43.65371] } },
  { type: "Feature", properties: { name: "Silt fence down along the north edge", kind: "Erosion control", trade: "Site services", status: "Closed" }, geometry: { type: "LineString", coordinates: [[-79.3833, 43.6539], [-79.3829, 43.654], [-79.3825, 43.6541]] } },
  { type: "Feature", properties: { name: "Ponding at the laydown area", kind: "Drainage", trade: "Civil", status: "Open" }, geometry: { type: "Polygon", coordinates: [[[-79.3830, 43.6532], [-79.3827, 43.6532], [-79.3827, 43.6534], [-79.3830, 43.6534], [-79.3830, 43.6532]]] } },
] }, null, 2);
async function bcfSample() {
  const topics = [["0a7c2e4b-91f3-4c9e-b1d2-3f6a8e0c5d11", "Issue", "Open", "Stair guard 1000 mm at the landing; 1070 mm needed", "The model's guard at the upper landing is 1000 mm. RFI rfi-003 says 1070 mm governs.", "High", "luc.gagnon@example.com", "rui.costa@example.com", "2027-04-15T10:22:00-04:00", "2027-04-22", [["rui.costa@example.com", "Agreed. Rev B of the structural package will show 1070 mm."]]],
    ["5d1e8f20-7b3a-4f6c-9e2d-0b4c6a8f1e37", "Clash", "Active", "Downspout clashes with the ramp handrail", "At grid C/4 the downspout runs through the handrail's top rail.", "Normal", "aiko.tanaka@example.com", "", "2027-04-16T14:05:00-04:00", "", []],
    ["c3b9a6d4-2e8f-4a1b-8c7d-5f0e9b2a4c63", "Request", "Closed", "Confirm the cribbing grid under the upper office", "Is the cribbing grid at 2.4 m both ways, as modelled?", "Low", "marc.tremblay@example.com", "luc.gagnon@example.com", "2027-04-09T09:00:00-04:00", "2027-04-12", [["luc.gagnon@example.com", "Yes, 2.4 m both ways."], ["marc.tremblay@example.com", "Thanks: set out to suit."]]]];
  const markup = ([g, type, st, title, desc, pri, by, to, on, due, cs]) => `<?xml version="1.0" encoding="UTF-8"?>\n<Markup xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\n  <Topic Guid="${g}" TopicType="${type}" TopicStatus="${st}">\n    <Title>${X(title)}</Title>\n    <Priority>${pri}</Priority>\n    <CreationDate>${on}</CreationDate>\n    <CreationAuthor>${by}</CreationAuthor>\n${to ? `    <AssignedTo>${to}</AssignedTo>\n` : ""}${due ? `    <DueDate>${due}T00:00:00-04:00</DueDate>\n` : ""}    <Description>${X(desc)}</Description>\n  </Topic>\n${cs.map(([a, t], i) => `  <Comment Guid="${g.slice(0, 30)}${i}aaaaa">\n    <Date>${on}</Date>\n    <Author>${a}</Author>\n    <Comment>${X(t)}</Comment>\n    <Topic Guid="${g}"/>\n  </Comment>\n`).join("")}</Markup>\n`;
  return zip([["bcf.version", `<?xml version="1.0" encoding="UTF-8"?>\n<Version VersionId="2.1"><DetailedVersion>2.1</DetailedVersion></Version>\n`], ...topics.map(t => [`${t[0]}/markup.bcf`, markup(t)])]);
}
const CSV_SAMPLE = `RFI #,Subject,Question,Discipline,Raised by,To,Date raised,Answer needed by,Status,Cost impact\r
rfi-101,Anchor bolts at the stair stringer,"S-201 shows 4 bolts, detail 5 shows 6. Which governs?",Structural,Luc Gagnon,Rui Costa,2027-04-14,21APR2027,Open,TBD\r
rfi-001,Trailer skirting material,"Is vinyl skirting acceptable, or must it be ""non-combustible"" under the fire safety plan?",Architectural,Priya Raman,Aiko Tanaka,15/04/2027,22/04/2027,Answered,No\r
rfi-101,Grounding of the office stack,"Ground rod, or tie to the tower's grid?
Please advise before the electrician mobilizes.",Electrical,Sam Okoro,Utility planner,Apr 16 2027,2027-04-23,With designer,Yes\r
,Septic tank access lid,Is a traffic-rated lid needed at the gate?,Civil,Marc Tremblay,Rui Costa,2027-04-17,someday,draft,No\r
`;
const TSV_SAMPLE = "Issue\tOwner\tRaised\tPriority\tStatus\nCrane mats not on site for the lift\tSam Okoro\t2027-04-18\tHigh\tOpen\nHoarding gate sticks in cold weather\tMarc Tremblay\t2027-04-12\tlow\tclosed\nGFCI trips under load in the power trailer\tSam Okoro\t2027-04-19\tUrgent\tIn progress\n";
export async function sampleFile(kind) {
  const f = (parts, name, type) => new File(Array.isArray(parts) ? parts : [parts], name, { type });
  switch (kind) {
    case "csv": return f("﻿" + CSV_SAMPLE, "rfis-from-the-designer.csv", "text/csv");
    case "tsv": return f(TSV_SAMPLE, "site-issues.tsv", "text/tab-separated-values");
    case "xlsx": return f([await xlsxSample()], "material-log.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    case "msp": return f(mspSample(), "glenridge-site-offices.xml", "application/xml");
    case "xer": return f(xerSample(), "lakeview-expansion.xer", "text/plain");
    case "ics": return f(ICS_SAMPLE, "site-meetings.ics", "text/calendar");
    case "vcf": return f(VCF_SAMPLE, "new-contacts.vcf", "text/vcard");
    case "json": return f(JSON_SAMPLE, "risk-workshop.json", "application/json");
    case "bcf": return f([await bcfSample()], "model-review.bcfzip", "application/octet-stream");
    case "geojson": return f(GEO_SAMPLE, "site-walk.geojson", "application/geo+json");
  }
  return null;
}

// ================================================================ the page
async function take(file, sample) {
  S.err = null; S.done = null; S.busy = file.name || "the pasted text"; render();
  try { const found = await readFile(file); found.file = file.name || "pasted text"; found.size = file.size;
    if (S.found && S.found.url) URL.revokeObjectURL(S.found.url); if (sample) found.url = URL.createObjectURL(file);
    S.found = found; S.t = 0; choose(); }
  catch (e) { S.found = null; S.err = { file: file.name || "The pasted text", msg: e && e.message ? e.message : String(e) }; }
  S.busy = null; render();
  const at = S.host && S.host.querySelector(S.err ? ".imp-err" : ".imp-found"); if (at && at.scrollIntoView) at.scrollIntoView({ behavior: "smooth", block: "start" });
}
function choose(appId) {
  const tb = S.found.tables[S.t]; S.app = appId || suggestApp(tb, S.found.file); S.map = autoMap(tb, appById[S.app]).map; S.smap = {}; S.only = false;
}
const projectOptions = v => db.portfolios.map(pf => `<optgroup label="${esc(pf.title)}"><option value="${esc(pf.id)}"${pf.id === v ? " selected" : ""}>${esc(pf.title)}: shared by the portfolio</option>${db.projects.filter(p => p.portfolio === pf.id).map(p => `<option value="${esc(p.id)}"${p.id === v ? " selected" : ""}>${esc(p.title)}</option>`).join("")}</optgroup>`).join("");
const sizeOf = n => n > 1e6 ? (n / 1e6).toFixed(1) + " MB" : n > 1e3 ? Math.round(n / 1e3) + " kB" : n + " bytes";
function startPanel() {
  return `<section class="panel imp-start"><h2><span class="imp-n">1</span>Bring a file in</h2>
    <p class="imp-lede">A register, a schedule, a calendar or a contact list from another program. It is read here, in this browser: nothing is uploaded.</p>
    <label class="imp-drop${S.busy ? " busy" : ""}" data-fk="drop"><input type="file" class="sr" data-fk="file" accept=".csv,.tsv,.tab,.txt,.xlsx,.xml,.xer,.ics,.vcf,.json,.geojson,.bcf,.bcfzip">
      <b>${S.busy ? `Reading ${esc(S.busy)}…` : "Drop a file here, or choose one"}</b>
      <span>CSV or TSV · Excel (.xlsx) · Microsoft Project (.xml) · Primavera P6 (.xer) · calendar (.ics) · contacts (.vcf) · JSON or GeoJSON · BCF (.bcfzip)</span></label>
    <details class="imp-paste"${S.paste ? " open" : ""}><summary>Or paste it</summary>
      <p class="small mut">Cells copied from Excel or Google Sheets (with their headings), or the text of a CSV, JSON, calendar or contact file. PULSE reports sent by text message go to Field reports: <button class="linkish" data-act="pulse">Paste from a text</button>.</p>
      <textarea rows="6" data-fk="paste" aria-label="Pasted text" spellcheck="false" placeholder="Paste here">${esc(S.paste)}</textarea>
      <div class="imp-actions"><button class="btn" data-act="paste">Read what's pasted</button>${S.paste ? `<button class="btn" data-act="clearpaste">Clear</button>` : ""}</div></details>
    <div class="imp-samples"><span class="small mut">Or try a sample:</span>${SAMPLES.map(([k, a, b]) => `<button class="btn small" data-sample="${k}" title="A small made-up ${esc(a)} file of ${esc(b)}">${esc(a)}<span class="mut">: ${esc(b)}</span></button>`).join("")}</div></section>`;
}
function foundPanel() {
  const F = S.found, tb = F.tables[S.t];
  return `<section class="panel imp-found"><h2><span class="imp-n">2</span>What's in it</h2>
    <div class="tiles small"><div class="tile"><small>Format</small><b class="imp-fmt">${esc(F.format)}</b><span>${esc(F.file)} · ${sizeOf(F.size)}</span></div><div class="tile"><small>Rows</small><b>${tb.rows.length}</b><span>${F.tables.length > 1 ? `in “${esc(tb.name)}”` : "under the headings"}</span></div><div class="tile"><small>Columns</small><b>${tb.columns.length}</b><span>each can go to a field</span></div></div>
    ${F.notes && F.notes.length ? F.notes.map(n => `<p class="small">${esc(n)}</p>`).join("") : ""}
    ${F.tables.length > 1 ? `<label class="imp-field"><span>${F.format.startsWith("Excel") ? "Sheet" : "List"}</span><select data-fk="table">${F.tables.map((t, i) => `<option value="${i}"${i === S.t ? " selected" : ""}>${esc(t.name)} (${plural(t.rows.length, "row")})</option>`).join("")}</select></label>` : ""}
    <div class="imp-chips" aria-label="Columns">${tb.columns.map(c => `<span>${esc(c)}</span>`).join("")}</div>
    ${F.url ? `<p class="small mut">A made-up sample. <a href="${F.url}" download="${esc(F.file)}">Save it</a> to open it in its own program.</p>` : ""}</section>`;
}
function mapPanel() {
  const tb = S.found.tables[S.t], app = appById[S.app], ts = targetsFor(app), tk = titleKey(app), sk = statusKey(app);
  const sample = ci => { const vs = [...new Set(tb.rows.map(r => String(r[ci] || "").trim()).filter(Boolean))]; return vs.slice(0, 3).map(v => v.length > 40 ? v.slice(0, 38) + "…" : v).join(" · ") || "(empty)"; };
  const opts = ci => `<option value="__skip">Leave out</option><optgroup label="${esc(app.name)}">${ts.filter(t => !t.k.startsWith("__") && t.k !== "location" || app.fields.some(f => f.k === t.k)).map(t => `<option value="${t.k}"${S.map[ci] === t.k ? " selected" : ""}>${esc(t.label)}</option>`).join("")}</optgroup><optgroup label="Also">${ts.filter(t => t.k.startsWith("__") || (t.k === "location" && !app.fields.some(f => f.k === "location"))).map(t => `<option value="${t.k}"${S.map[ci] === t.k ? " selected" : ""}>${esc(t.label)}</option>`).join("")}</optgroup>`;
  const used = Object.values(S.map), noTitle = !used.includes(tk), hasProject = app.fields.some(f => f.k === "project");
  const dateCols = tb.columns.map((c, ci) => ci).filter(ci => { const t = ts.find(x => x.k === S.map[ci]); return t && t.f && t.f.type === "date"; }), amb = dateCols.some(ci => orderOf(tb, ci) === "?");
  const sci = tb.columns.findIndex((c, ci) => S.map[ci] === sk), svals = sk && sci >= 0 ? [...new Set(tb.rows.map(r => String(r[sci] || "").trim()))].sort((a, b) => (a === "") - (b === "")) : [];
  return `<section class="panel imp-mapping"><h2><span class="imp-n">3</span>Where it goes</h2>
    <div class="imp-where"><label class="imp-field"><span>Into</span><select data-fk="app">${importable().map(a => `<option value="${a.id}"${a.id === S.app ? " selected" : ""}>${esc(a.name)}</option>`).join("")}</select></label>
      ${hasProject ? `<label class="imp-field"><span>For the project</span><select data-fk="project">${projectOptions(S.project)}</select><small class="mut">unless a column says otherwise</small></label>` : `<p class="small mut">${esc(app.name)} belong to the whole company, not to one project.</p>`}
      ${amb ? `<label class="imp-field"><span>Dates like 04/05/2027 are</span><select data-fk="dmy"><option value="1"${S.dmy ? " selected" : ""}>day/month/year (4 May)</option><option value="0"${S.dmy ? "" : " selected"}>month/day/year (5 April)</option></select></label>` : ""}</div>
    <h3 class="imp-h3">Each column, and the field it goes to</h3>
    <p class="small mut">Matched by name, and by the names other programs use. Change any of them.</p>
    <div class="imp-map">${tb.columns.map((c, ci) => `<div class="imp-mrow${S.map[ci] === "__skip" ? " skip" : ""}"><div class="imp-col"><b>${esc(c)}</b><small>${esc(sample(ci))}</small></div><span class="imp-arrow" aria-hidden="true">→</span><select data-fk="ci-${ci}" data-ci="${ci}" aria-label="Where ${esc(c)} goes">${opts(ci)}</select></div>`).join("")}</div>
    ${noTitle ? `<p class="imp-say"><span class="pill bad">Needed</span> Choose the column that holds each record's ${esc((app.fields.find(f => f.k === tk) || { label: "title" }).label.toLowerCase())}.</p>` : ""}
    ${svals.length ? `<h3 class="imp-h3">Each status, and what it becomes</h3><div class="imp-map imp-status">${svals.map((v, i) => { const g = statusFor(app, v), n = tb.rows.filter(r => String(r[sci] || "").trim() === v).length;
      return `<div class="imp-mrow"><div class="imp-col"><b>${v ? esc(v) : "<i>(empty)</i>"}</b><small>${plural(n, "row")}${g.unknown && !g.chosen ? ` · <span class="warn">not one ${esc(app.name)} has</span>` : g.near && !g.chosen ? " · nearest match" : ""}</small></div><span class="imp-arrow" aria-hidden="true">→</span><select data-fk="sv-${i}" data-sv="${esc(v)}" aria-label="Status for ${esc(v || "empty")}">${statusesOf(app).map(s => `<option${s === g.s ? " selected" : ""}>${esc(s)}</option>`).join("")}</select></div>`; }).join("")}</div>`
      : sk ? `<p class="small mut">No column goes to ${esc((app.fields.find(f => f.k === sk) || {}).label || "Status")}: every record starts as ${esc(defaultStatus(app))}.</p>` : ""}</section>`;
}
const tone = p => p[0];
function cellOut(f, v, app) {
  if (v == null || v === "") return `<span class="none">—</span>`;
  switch (f.type) { case "date": return fdate(v); case "money": return money(v); case "pct": return esc(v) + "%"; case "pct1": return Math.round(v * 100) + "%"; case "bool": return v ? "Yes" : "No"; case "num": return esc(Number(v).toLocaleString("en-CA"));
    case "status": return `<span class="pill ${(app.statuses || {})[v] || "muted"}">${esc(v)}</span>`; }
  const s = String(v); return esc(s.length > 90 ? s.slice(0, 88) + "…" : s);
}
function previewPanel() {
  const app = appById[S.app], tk = titleKey(app), noTitle = !Object.values(S.map).includes(tk);
  if (noTitle) return "";
  const p = plan(), serious = x => x.probs.some(q => tone(q) !== "note"), withProb = p.recs.filter(serious), shown = (S.only ? [...withProb, ...p.skipped] : [...p.recs, ...p.skipped].sort((a, b) => a.ri - b.ri)).slice(0, 20);
  const used = new Set(Object.values(S.map)), fs = app.fields.filter(f => used.has(f.k) && f.k !== tk && f.k !== "project" && f.type !== "links").slice(0, 6);
  if (used.has("location") && !app.fields.some(f => f.k === "location")) fs.push({ k: "location", label: "Location", type: "text" });
  const after = app.data === "activities" && used.has("__after");
  const total = p.recs.length + p.skipped.length;
  return `<section class="panel imp-preview"><h2><span class="imp-n">4</span>What it will make</h2>
    <div class="tiles small"><div class="tile good"><small>Records to make</small><b>${p.recs.length}</b><span>in ${esc(app.name)}</span></div><div class="tile ${withProb.length ? "warn" : ""}"><small>With something to check</small><b>${withProb.length}</b><span>imported as shown</span></div><div class="tile ${p.skipped.length ? "bad" : ""}"><small>Left out</small><b>${p.skipped.length}</b><span>${p.skipped.length ? "can't be made" : "none"}</span></div></div>
    <div class="imp-actions"><label class="imp-check"><input type="checkbox" data-fk="only"${S.only ? " checked" : ""}> Only the rows with something to check</label><span class="small mut">${shown.length < (S.only ? withProb.length + p.skipped.length : total) ? `The first ${shown.length} of ${S.only ? withProb.length + p.skipped.length : total}` : `All ${shown.length}`}</span></div>
    ${shown.length ? `<div class="tablewrap"><table class="reg imp-table"><thead><tr><th>Id</th><th>${esc((app.fields.find(f => f.k === tk) || { label: "Title" }).label)}</th><th>To check</th>${fs.map(f => `<th class="${/money|num/.test(f.type) ? "n" : ""}">${esc(f.label)}</th>`).join("")}${after ? "<th>Comes after</th>" : ""}</tr></thead><tbody>
      ${shown.map(x => { const out = p.skipped.includes(x); return `<tr class="${out ? "imp-out" : ""}"><td class="id">${out ? "left out" : esc(x.r.id)}</td><td class="main"><b>${esc(x.r[tk])}</b><small class="mut imp-row">row ${x.ri + 2}</small></td>
        <td>${x.probs.length ? `<ul class="imp-probs">${x.probs.map(q => `<li class="${tone(q)}">${esc(q[1])}</li>`).join("")}</ul>` : `<span class="pill good">Fine</span>`}</td>${fs.map(f => `<td class="${/money|num/.test(f.type) ? "n" : ""}">${cellOut(f, x.r[f.k], app)}</td>`).join("")}${after ? `<td class="imp-ids">${esc(x.r.after || "")}</td>` : ""}</tr>`; }).join("")}</tbody></table></div>` : `<div class="emptybox">Nothing to check.</div>`}
    <div class="imp-actions imp-go"><button class="btn main" data-act="import"${p.recs.length ? "" : " disabled"}>Import ${plural(p.recs.length, "record")} into ${esc(app.name)}</button><span class="small mut">Each one notes that it came from ${esc(S.found.file)}. You can undo it.</span></div></section>`;
}
function donePanel() {
  const e = S.done, app = appById[e.app] || { name: e.data };
  if (e.undone != null) return `<section class="panel imp-done"><h2>Taken back</h2><p>${plural(e.undone, "record")} from ${esc(e.file)} taken out of ${esc(app.name)}. Nothing else changed.</p><div class="imp-actions"><button class="btn main" data-act="again">Map it again</button><button class="btn" data-act="another">Bring in another file</button></div></section>`;
  const first = e.ids.slice(0, 8);
  return `<section class="panel imp-done"><h2><span class="pill good">Imported</span> ${plural(e.ids.length, "record")} into ${esc(app.name)}</h2>
    <p>From ${esc(e.file)}, ${esc(e.at)}. Each record's history says so.</p>
    <div class="imp-chips">${first.map(id => `<a class="chip" href="#/${esc(e.app)}/${encodeURIComponent(id)}"><b>${esc(id)}</b></a>`).join("")}${e.ids.length > first.length ? `<span>and ${e.ids.length - first.length} more</span>` : ""}</div>
    <div class="imp-actions"><a class="btn main" href="#/${esc(e.app)}">Open ${esc(app.name)}</a><button class="btn" data-undo="${esc(e.key)}">Undo this import</button><button class="btn" data-act="another">Bring in another file</button></div></section>`;
}
function historyPanel() {
  const h = history().filter(e => !S.done || e.key !== S.done.key).map(e => ({ e, n: stillThere(e).length })).filter(x => x.n);
  if (!h.length) return "";
  return `<section class="panel imp-hist"><h2>Earlier imports in this browser</h2><ul>${h.map(({ e, n }) => `<li><div><b>${esc(e.file)}</b><span class="small mut">${esc(e.at)} · ${plural(n, "record")} in ${esc((appById[e.app] || {}).name || e.data)}</span></div><button class="btn small" data-undo="${esc(e.key)}">Undo</button></li>`).join("")}</ul></section>`;
}
function render() {
  const H = S.host; if (!H || !H.isConnected) return;
  const fk = document.activeElement && H.contains(document.activeElement) ? document.activeElement.dataset.fk : null;
  H.innerHTML = S.header + `<div class="imp">${startPanel()}${S.err ? `<section class="panel imp-err" role="alert"><h2><span class="pill bad">Can't read it</span> ${esc(S.err.file)}</h2><p>${esc(S.err.msg)}</p></section>` : ""}${S.found && !S.done ? foundPanel() + mapPanel() + previewPanel() : ""}${S.done ? donePanel() : ""}${historyPanel()}</div>`;
  wire(H.querySelector(".imp"));
  if (fk) { const el = H.querySelector(`[data-fk="${fk}"]`); if (el) el.focus({ preventScroll: true }); }
}
function wire(root) {
  const drop = root.querySelector(".imp-drop"), input = root.querySelector('input[type="file"]');
  input.onchange = () => { const f = input.files && input.files[0]; if (f) take(f); };
  root.ondragover = e => { if (![...(e.dataTransfer.types || [])].includes("Files")) return; e.preventDefault(); drop.classList.add("over"); };
  root.ondragleave = e => { if (!root.contains(e.relatedTarget)) drop.classList.remove("over"); };
  root.ondrop = e => { const f = e.dataTransfer.files && e.dataTransfer.files[0]; if (!f) return; e.preventDefault(); drop.classList.remove("over"); take(f); };
  root.oninput = e => { if (e.target.dataset.fk === "paste") S.paste = e.target.value; };
  root.onclick = async e => {
    const s = e.target.closest("[data-sample]"); if (s) { const k = s.dataset.sample;
      if (k === "paste") { S.paste = PASTE_SAMPLE; render(); take(new File([PASTE_SAMPLE], "", { type: "text/plain" })); return; }
      take(await sampleFile(k), true); return; }
    const u = e.target.closest("[data-undo]"); if (u) { undo(u.dataset.undo); return; }
    const a = e.target.closest("[data-act]"); if (!a) return; const act = a.dataset.act;
    if (act === "paste") { const t = root.querySelector("textarea").value; S.paste = t; const F = t.trim() && await import("./fieldreports.js");
      if (F && F.isPulse(t)) F.pasteDialog(t); else if (t.trim()) take(new File([t], "", { type: "text/plain" })); else toast("Paste a table or some text first"); }
    else if (act === "pulse") (await import("./fieldreports.js")).pasteDialog(S.paste);
    else if (act === "clearpaste") { S.paste = ""; render(); }
    else if (act === "import") doImport();
    else if (act === "again") { S.done = null; render(); }
    else if (act === "another") { S.done = null; S.found = null; S.err = null; render(); const d = S.host.querySelector(".imp-drop"); if (d) { d.scrollIntoView({ block: "center" }); d.focus(); } }
  };
  root.onchange = e => { const t = e.target, fk = t.dataset.fk; if (!fk || fk === "file" || fk === "paste") return;
    if (fk === "app") choose(t.value);
    else if (fk === "table") { S.t = +t.value; choose(); }
    else if (fk === "project") S.project = t.value;
    else if (fk === "dmy") S.dmy = t.value === "1";
    else if (fk === "only") S.only = t.checked;
    else if (t.dataset.ci != null) { const ci = +t.dataset.ci, k = t.value; if (k !== "__skip") for (const [c, v] of Object.entries(S.map)) if (v === k && +c !== ci) S.map[c] = "__skip"; S.map[ci] = k; if (k === statusKey(appById[S.app])) S.smap = {}; }
    else if (t.dataset.sv != null) S.smap[t.dataset.sv] = t.value;
    render(); };
}
export function importApp(host, header) {
  S.host = host; S.header = header || "";
  if (!S.project || !(db.projects.some(p => p.id === S.project) || db.portfolios.some(p => p.id === S.project))) S.project = ctx.project === "ALL" ? "riverside-tower-site-offices" : ctx.project;
  if (S.done && S.done.undone == null && !stillThere(S.done).length) S.done = null;
  render();
}
