// Time, in 2.0 (1.0's workspace/#/time): timesheets by person and week, on 1.0's own time records in the shared store,
// the same ones PULSE's clock books (2/apps/pulse.sp): who, the work (a work package or a general code), the day, hours to
// the quarter. The clock stays in PULSE; here the week is checked, typed into, submitted by its person and approved (or
// sent back) by their supervisor, with the totals by project and package and a CSV. Every write goes through the store
// (engine/store.js), which logs it with the person named here (trust.js). People are listed by name, never by hours.
// Who the supervisor is follows the org chart (decision 103): the holder of the position theirs reports to, past
// vacancies, or someone that position has delegated time approval to by a grant in date; nobody approves their own.
// That rule is ring 3's approvers (2/sprout/batteries.sp), run here from Sprout's own library: one definition. The
// rest is plain JavaScript. The scopes and the $95 an hour are 1.0's (workspace/time.js).
import * as St from "../host/store.js";
import * as T from "../../engine/trust.js";
import { fdate, dayOf as day, isoOf as iso, weekday } from "../../engine/time.js";
import { seedRows, past, orgMissing, PROJECT } from "../demo/demo.js";
import * as S from "../sprout/compile.js";
import { library, files } from "../sprout/rings.js";
import { TODAY } from "../demo/data.js";

const RATE = 95;
const GENERAL = [["general-supervision", "Supervision"], ["general-safety", "Safety: talks, inspections, orientation"], ["general-meetings", "Meetings and coordination"], ["general-travel", "Travel between sites"], ["general-training", "Training"]];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const q4 = h => Math.max(0, Math.round(h * 4) / 4), hh = h => (Math.round(h * 100) / 100).toLocaleString("en-CA");
const monday = d => { const n = day(d); return n - ((weekday(n) + 6) % 7); };
const sum = xs => xs.reduce((a, t) => a + (+t.hours || 0), 0);
const locked = t => t.status === "Submitted" || t.status === "Approved";

let time = [], pos = new Map(), wbs = new Map(), projects = new Map(), positions = [], grants = [], contacts = [];
const project = PROJECT;   // the one project (decision 148)
const st = { week: monday(TODAY), person: "", extra: [], said: "", queuePage: 0, queuePerson: false };
const QUEUE_PAGE = 40;

const scopeName = id => { const g = GENERAL.find(x => x[0] === id); if (g) return g[1]; const w = wbs.get(id); return w ? w.name : id; };
const groupOf = id => { if (GENERAL.some(x => x[0] === id)) return "General"; const w = wbs.get(id), p = w && wbs.get(w.parent), a = p && wbs.get(p.parent); return a && a.type === "CWA" ? a.name : p ? p.name : ""; };
const inView = t => t.project === project || !t.project;
const nextId = () => `time-${String(Math.max(0, ...time.map(t => +(/^time-(\d+)$/.exec(t.id) || [0, 0])[1])) + 1).padStart(3, "0")}`;
const keep = async (put, del = []) => { let at = Math.max(-1, ...pos.values()); St.write(put.map(r => ["time", r.id, r, pos.has(r.id) ? pos.get(r.id) : ++at]), del.map(r => ["time", r.id])); await St.idle(); await read(); };
// ring 3's approvers, from Sprout's library as the host loads it: approvers([positions, grants, contact, project, what, today])
let approvers = null;
const ring = (async () => { const src = {}; await Promise.all(files().map(async f => { src[f] = await (await fetch(new URL("../sprout/" + f, import.meta.url))).text(); }));
  const L = library(S, f => src[f]), fn = S.exec(S.load("[ps gs c proj job today | approvers [ps, gs, c, proj, job, today]]"), L.up).last; approvers = a => S.toJS(S.call(fn, S.fromJS(a), L.up)); })();
// a person here is a name; on the chart, a contact: the one of that name who holds a position, else the first of that name
const contactOf = name => { const cs = contacts.filter(c => c.name === name); return (cs.find(c => positions.some(p => p["held-by"] === c.id)) || cs[0] || {}).id || ""; };
const nameOf = id => (contacts.find(c => c.id === id) || {}).name || id;
const pname = id => id ? (projects.get(id) || {}).title || id : "No project given";
// who may approve a person's time on a project: their names, the grant each delegate has it under, and how it's said
function may(person, proj) { const c = contactOf(person), a = approvers([positions, grants, c, proj || "", "time approval", TODAY]), p = positions.find(x => x.id === a.position), on = proj ? ` on ${pname(proj)}` : "";
  const names = (a.may || []).map(nameOf), del = (a.delegates || []).map(nameOf).filter(n => n !== person), head = a.holder && nameOf(a.holder) !== person ? `${nameOf(a.holder)} (${p.title})` : "";
  const said = names.length ? [head, del.length ? `${del.join(", ")} by delegation` : ""].filter(Boolean).join(", or ")
    : !c || !positions.some(x => x["held-by"] === c) ? `nobody: ${person} holds no position on the org chart${on}` : `nobody: no one holds a position above ${person}'s on the org chart${on}`;
  return { names, said, grant: n => ((a.grants || []).find(g => nameOf(g.to) === n && nameOf(a.holder) !== n) || {}).id || "" }; }
// a week's approvers: by each project it has hours on
const mayWeek = (person, ts) => [...new Set(ts.map(t => t.project || ""))].map(pr => ({ pr, ...may(person, pr) }));
// the person named here (T.me), asked once; writes are logged with it
const who = () => T.whoOrAsk("for the timesheet");

function draw() {
  const me = T.me(), days = Array.from({ length: 7 }, (_, i) => iso(st.week + i)), all = time.filter(inView), week = all.filter(t => days.includes(t.date));
  const people = [...new Set([...time.map(t => t.person).filter(Boolean), ...(me ? [me] : [])])].sort((a, b) => a.localeCompare(b));
  if (!st.person) st.person = people.includes(me) ? me : people[0] || "";
  const mine = week.filter(t => t.person === st.person), own = st.person && st.person === me;
  const rows = [...new Set([...mine.map(t => t.scope), ...(own ? st.extra : [])])], cell = (s, d) => sum(mine.filter(t => t.scope === s && t.date === d));
  const drafts = mine.filter(t => !locked(t)), state = !mine.length ? "No hours this week" : drafts.length ? `Draft (${drafts.length} entr${drafts.length === 1 ? "y" : "ies"} not submitted)` : mine.every(t => t.status === "Approved") ? `Approved by ${esc([...new Set(mine.map(t => t.approvedBy + (t.approvedUnder ? ` (by delegation, ${t.approvedUnder})` : "")))].join(", "))}` : "Submitted, waiting for approval";
  const ws = [...wbs.values()], iwp = ws.filter(w => w.type === "IWP"), cwp = ws.filter(w => w.type === "CWP" && !iwp.some(i => i.parent === w.id)), pick = [...iwp, ...cwp].filter(w => !rows.includes(w.id));
  const groups = [...new Set(pick.map(w => groupOf(w.id)))].sort();
  // waiting for a supervisor: each person's submitted week, by name, then week
  const subs = new Map(); for (const t of all) if (t.status === "Submitted") { const k = t.person + "|" + monday(t.date); (subs.get(k) || subs.set(k, []).get(k)).push(t); }
  const queue = [...subs.entries()].map(([k, ts]) => ({ person: k.split("|")[0], week: +k.split("|")[1], ts })).sort((a, b) => a.person.localeCompare(b.person) || b.week - a.week);
  const filteredQueue = st.queuePerson ? queue.filter(q => q.person === st.person) : queue;
  const queuePages = Math.max(1, Math.ceil(filteredQueue.length / QUEUE_PAGE));
  st.queuePage = Math.min(queuePages-1, Math.max(0,st.queuePage));
  const pageStart=st.queuePage*QUEUE_PAGE, visibleQueue=filteredQueue.slice(pageStart,pageStart+QUEUE_PAGE);
  // the totals: by project, then package or code, this week and to date (every person together)
  const projs = [...new Set(all.map(t => t.project || ""))].sort();
  $("#app").innerHTML = `<h1>Time</h1>
    <p class="t-lede">Timesheets by person and week, in hours to the quarter: the hours PULSE's clock books, and any typed here. A person submits their week; their supervisor by the <a href="org-chart.html">org chart</a>, or someone that supervisor has delegated to, approves it or sends it back. Each change is kept with who made it.</p>
    <form class="t-bar t-me" id="me"><label><span>You are</span><input id="who" class="v-text-box" value="${esc(me)}" placeholder="Your name" autocomplete="name"></label><button class="v-button">${me ? "Change" : "Save"}</button></form>
    <div class="t-bar">
      <label><span>Person</span><select class="v-pick" data-f="person">${people.map(p => `<option${p === st.person ? " selected" : ""}>${esc(p)}</option>`).join("") || `<option value="">Nobody has booked time</option>`}</select></label>
      <span class="t-week"><button class="v-button" data-wk="-7" aria-label="The week before">‹</button><button class="v-button" data-wk="0">This week</button><button class="v-button" data-wk="7" aria-label="The week after">›</button></span></div>
    <h2>${esc(st.person || "Timesheet")}: the week of ${fdate(days[0])}</h2>
    <p class="t-small"><b>${state}</b>${own ? "" : st.person ? ` <span class="t-mut">· only ${esc(st.person)} types into this timesheet</span>` : ""}</p>
    <div class="t-wrap"><table class="t-table t-sheet"><thead><tr><th>Work</th>${days.map(d => `<th class="n${d === TODAY ? " now" : ""}">${DAYS[days.indexOf(d)]}<br>${fdate(d).slice(0, 5)}</th>`).join("")}<th class="n">Total</th></tr></thead><tbody>
      ${rows.map(s => `<tr><td>${esc(scopeName(s))}<br><span class="t-mut t-small">${esc(s)}</span></td>${days.map(d => { const v = cell(s, d), lock = !own || mine.some(t => t.scope === s && t.date === d && locked(t));
        return `<td class="n"><input type="number" inputmode="decimal" min="0" max="24" step="0.25" value="${v || ""}" data-cell="${esc(s)}|${d}" aria-label="${esc(scopeName(s))}, ${fdate(d)}"${lock ? " disabled" : ""}></td>`; }).join("")}<td class="n"><b>${hh(days.reduce((a, d) => a + cell(s, d), 0))}</b></td></tr>`).join("") || `<tr><td colspan="9" class="t-mut">No hours this week.</td></tr>`}
      <tr class="tot"><td>Day</td>${days.map(d => `<td class="n">${hh(sum(mine.filter(t => t.date === d)))}</td>`).join("")}<td class="n">${hh(sum(mine))}</td></tr></tbody></table></div>
    ${own ? `<div class="t-acts"><label class="t-small t-mut">Add a row <select class="v-pick" data-f="add" aria-label="Add work to the timesheet"><option value="">Work package or code…</option>
        <optgroup label="General">${GENERAL.filter(g => !rows.includes(g[0])).map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join("")}</optgroup>
        ${groups.map(g => `<optgroup label="${esc(g || "Packages")}">${pick.filter(w => groupOf(w.id) === g).map(w => `<option value="${esc(w.id)}">${esc(w.name)} (${esc(w.type)})</option>`).join("")}</optgroup>`).join("")}</select></label>
      ${drafts.length ? `<button class="v-button" data-b="submit">Submit the week (${hh(sum(drafts))} h)</button>` : ""}</div>` : ""}
    <p class="t-small t-mut">Type a number into any day to change it (to the quarter hour). Submitted and approved days are locked; a week sent back opens again. PULSE's clock books into these same records.</p>
    ${st.said ? `<p class="t-said" role="status">${esc(st.said)}</p>` : ""}
    <div class="t-acts"><button class="v-button" data-b="csv">Download the week as CSV</button><button class="v-button" data-b="print">Print or save as PDF</button></div>
    <h2>Waiting for approval</h2>
    <div class="t-bar"><label><span>Approval queue</span><select class="v-pick" data-f="queue-person"><option value="all"${st.queuePerson?"":" selected"}>All people</option><option value="person"${st.queuePerson?" selected":""}>Selected person</option></select></label><span class="t-small t-mut">${queue.length} submitted weeks total</span></div>
    ${filteredQueue.length ? `<div class="t-acts" aria-label="Approval queue pages"><button class="v-button" data-b="queue-prev"${st.queuePage===0?" disabled":""}>‹ Previous</button><span class="t-small">Showing ${pageStart+1}–${pageStart+visibleQueue.length} of ${filteredQueue.length}</span><button class="v-button" data-b="queue-next"${st.queuePage===queuePages-1?" disabled":""}>Next ›</button></div><ul class="t-q">${visibleQueue.map(q => { const ms = mayWeek(q.person, q.ts), can = ms.map(m => (ms.length > 1 ? pname(m.pr) + ": " : "") + m.said).join("; ");
      return `<li><span class="t-who"><b>${esc(q.person)}</b>, the week of ${fdate(iso(q.week))}: ${hh(sum(q.ts))} h in ${q.ts.length} entr${q.ts.length === 1 ? "y" : "ies"} <button class="v-button" data-open="${esc(q.person)}|${q.week}">Open</button><br><span class="t-mut t-small" data-can="${esc(q.person)}">Approves: ${esc(can)}</span></span>
      <span>${q.person === me ? `<span class="t-mut t-small">Your own week: you don't approve it</span>` : `<button class="v-button" data-approve="${esc(q.person)}|${q.week}">Approve</button> <button class="v-button" data-back="${esc(q.person)}|${q.week}">Send back</button>`}</span></li>`; }).join("")}</ul>` : `<p class="t-mut">No submitted weeks waiting${st.queuePerson?" for "+esc(st.person):project && project !== "ALL" ? " on this project" : ""}.</p>`}
    <h2>Totals by project and package</h2>
    <div class="t-wrap"><table class="t-table"><thead><tr><th>Work</th><th class="n">Week of ${fdate(days[0])}</th><th class="n">To date</th><th class="n">Budget allows about</th></tr></thead><tbody>
      ${projs.map(p => { const ts = all.filter(t => (t.project || "") === p), sc = [...new Set(ts.map(t => t.scope))].sort((a, b) => scopeName(a).localeCompare(scopeName(b)));
        return `<tr class="grp"><td>${esc(pname(p))}</td><td class="n">${hh(sum(ts.filter(t => days.includes(t.date))))}</td><td class="n">${hh(sum(ts))}</td><td></td></tr>` + sc.map(s => { const x = ts.filter(t => t.scope === s), w = wbs.get(s), allow = w && w.budget ? Math.round(w.budget / RATE) : 0, to = sum(x);
          return `<tr><td>${esc(scopeName(s))}</td><td class="n">${hh(sum(x.filter(t => days.includes(t.date))))}</td><td class="n${allow && to > allow ? " t-bad" : ""}">${hh(to)}</td><td class="n">${allow ? hh(allow) + " h" : "—"}</td></tr>`; }).join(""); }).join("") || `<tr><td colspan="4" class="t-mut">No hours booked.</td></tr>`}
      <tr class="tot"><td>Total</td><td class="n">${hh(sum(week))}</td><td class="n">${hh(sum(all))}</td><td></td></tr></tbody></table></div>
    <p class="t-small t-mut">What a package's budget allows is its budget at $${RATE} an hour, the demo's blended crew rate. Hours are added up by work, not by person.</p>
`;
  $("#app").dataset.week = days[0];
}

const said = s => { st.said = s; draw(); };
$("#app").addEventListener("submit", e => { e.preventDefault(); const n = T.setMe($("#who").value); st.person = n || st.person; st.extra = []; said(n ? `Changes will be kept as made by ${n}.` : "Name cleared."); });
$("#app").addEventListener("change", async e => { const t = e.target, f = t.dataset.f;
  if (f === "person") { st.person = t.value; st.extra = []; st.queuePage=0; return said(""); }
  if (f === "queue-person") { st.queuePerson = t.value === "person"; st.queuePage=0; return said(""); }
  if (f === "add") { if (t.value && !st.extra.includes(t.value)) st.extra.push(t.value); return said(""); }
  if (!t.dataset.cell) return;
  const [s, d] = t.dataset.cell.split("|"), v = t.value === "" ? 0 : +t.value; if (!Number.isFinite(v) || v < 0) return said("Hours are a number, to the quarter hour.");
  if (!who() || T.me() !== st.person) return said("Only the person whose timesheet it is types into it.");
  const old = time.filter(x => x.person === st.person && x.scope === s && x.date === d && !locked(x)), h = q4(Math.min(24, v));
  const put = h > 0 ? [{ ...old[0], id: old[0] ? old[0].id : nextId(), project: old[0] ? old[0].project : project, person: st.person, scope: s, date: d, hours: h, note: old[0] ? old[0].note || "" : "", status: "Draft" }] : [];
  await keep(put, old.filter(x => !put.some(p => p.id === x.id))); said(`${hh(h)} h on ${scopeName(s)}, ${fdate(d)}`); });
$("#app").addEventListener("click", async e => { const b = e.target.closest("button"); if (!b || b.form) return;
  if (b.dataset.b === "queue-prev" || b.dataset.b === "queue-next") { st.queuePage += b.dataset.b === "queue-next" ? 1 : -1; return said(""); }
  if (b.dataset.wk) { st.week = +b.dataset.wk === 0 ? monday(TODAY) : st.week + +b.dataset.wk; st.extra = []; return said(""); }
  if (b.dataset.open) { const [p, w] = b.dataset.open.split("|"); st.person = p; st.week = +w; if(st.queuePerson) st.queuePage=0; return said(""); }
  const pw = b.dataset.approve || b.dataset.back;
  if (pw) { const [p, w] = pw.split("|"), n = who(); if (!n) return said("Give your name first: an approval is kept with who gave it.");
    if (n === p) return said("A person doesn't approve their own week.");
    const ts = time.filter(t => t.person === p && t.status === "Submitted" && monday(t.date) === +w && inView(t));
    // the org chart decides: the supervisor of each project the week has hours on, or their delegate while the grant is in date
    const ms = mayWeek(p, ts), no = ms.find(m => !m.names.includes(n));
    if (no) return said(no.names.length ? `Only ${no.said} can ${b.dataset.approve ? "approve" : "send back"} ${p}'s week${ms.length > 1 ? ` on ${pname(no.pr)}` : ""}, by the org chart.` : `By the org chart, ${no.said.replace(/^nobody: /, "")}, so nobody can ${b.dataset.approve ? "approve" : "send back"} this week yet: the org chart app sets it.`);
    const under = t => { const g = ms.find(m => m.pr === (t.project || "")).grant(n); return g ? { approvedUnder: g } : {}; };
    await keep(ts.map(t => b.dataset.approve ? { ...t, status: "Approved", approvedBy: n, approved: TODAY, ...under(t) } : { ...t, status: "Draft", returnedBy: n, returned: TODAY }));
    return said(b.dataset.approve ? `Approved ${p}'s week of ${fdate(iso(+w))}: ${hh(sum(ts))} h` : `Sent ${p}'s week of ${fdate(iso(+w))} back to them`); }
  if (b.dataset.b === "submit") { if (!who() || T.me() !== st.person) return said("Only the person whose timesheet it is submits it.");
    const days = Array.from({ length: 7 }, (_, i) => iso(st.week + i)), ds = time.filter(t => t.person === st.person && days.includes(t.date) && !locked(t) && inView(t));
    await keep(ds.map(t => ({ ...t, status: "Submitted", submitted: TODAY }))); return said(`Submitted ${hh(sum(ds))} h for approval`); }
  if (b.dataset.b === "print") return window.print();
  if (b.dataset.b === "csv") { const days = Array.from({ length: 7 }, (_, i) => iso(st.week + i)), q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["id", "project", "person", "scope", "scope name", "date", "hours", "status", "approved by", "note", "crew", "shift", "activity", "work detail", "work detail name"], ...time.filter(t => inView(t) && days.includes(t.date)).sort((a, b) => a.person.localeCompare(b.person) || a.date.localeCompare(b.date)).map(t => [t.id, t.project, t.person, t.scope, scopeName(t.scope), t.date, t.hours, t.status, t.approvedBy, t.note, t.crew, t.shift, t.activity, t.workDetail, t.workDetail ? scopeName(t.workDetail) : ""])];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(q).join(",")).join("\n")], { type: "text/csv" })); a.download = `taskiap-demo-time-${days[0]}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    return said("The week is saved as CSV."); } });

// 1.0's records, read from the shared store (the demonstration seeded once, as 2.0's host does, where nothing is kept yet;
// a store written before the org chart gets its positions, grants and people once, added by nobody: demo.js orgMissing)
const KINDS = ["time", "wbs", "projects", "positions", "grants", "contacts"]; let topped = false;
async function read() {
  if (!(await St.query("select 1 from records where kind = 'meta' limit 1")).length) { const rows = seedRows({}); St.seed(rows, past(rows)); await St.idle(); }
  if (!topped) { topped = true; const more = orgMissing((await St.query("select kind, id from records where kind in ('positions', 'grants', 'contacts')")).map(r => [r.kind, r.id])); if (more.length) { St.write(more, [], false, [], null); await St.idle(); } }
  const rows = await St.query(`select kind, pos, data from records where kind in (${KINDS.map(k => `'${k}'`).join(", ")}) order by kind, pos`);
  time = []; pos = new Map(); wbs = new Map(); projects = new Map(); positions = []; grants = []; contacts = [];
  for (const r of rows) { const x = JSON.parse(r.data); if (r.kind === "time") { time.push(x); pos.set(x.id, r.pos); } else if (r.kind === "wbs" || r.kind === "projects") (r.kind === "wbs" ? wbs : projects).set(x.id, x); else ({ positions, grants, contacts })[r.kind].push(x); }
}
St.heard(kinds => { if (kinds.some(k => KINDS.includes(k))) read().then(draw); });   // PULSE booked, the org chart moved, or 1.0 changed something, in another tab
Promise.all([read(), ring]).then(draw, e => { $("#app").innerHTML = `<h1>Time</h1><p class="t-bad">The store didn't open: ${esc(e.message || e)}</p>`; });
