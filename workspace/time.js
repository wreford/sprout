// Time, by scope. Made for a phone at the end of a shift, or a tablet in the site office: say who you are once, tap the
// work you're on to start the clock, tap the next one to switch, tap Stop to finish. Or tap +1 h. The week shows as a
// timesheet you can type into, each work package shows its hours against what its budget allows, and the week is
// submitted with one button. Hours are kept to the quarter hour.
import { db, esc, fdate, ctx, inProject, persist, reindex, toast, people, short$ } from "./core.js";
import { TODAY } from "./data.js";
import { day } from "./apps.js";
import { isoOf } from "../engine/time.js";

const RUN = "taskiap.time.running", ME = "taskiap.time.me", RATE = 95;   // $95 an hour: the demo's blended crew rate, to turn a budget into hours
const GENERAL = [["general-supervision", "Supervision"], ["general-safety", "Safety: talks, inspections, orientation"], ["general-meetings", "Meetings and coordination"], ["general-travel", "Travel between sites"], ["general-training", "Training"]];
const st = { pick: null, q: "", week: null };
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch (e) { return d; } };
const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const q4 = h => Math.max(0, Math.round(h * 4) / 4), hh = h => (Math.round(h * 100) / 100).toLocaleString("en-CA");
const iso = isoOf;
const monday = d => { const n = day(d), w = new Date(n * 864e5).getUTCDay(); return n - ((w + 6) % 7); };
// the scopes a person can book to: the installation work packages in view (or the construction package, where it has
// none yet), and the general codes every job has
function scopes() {
  const w = db.wbs.filter(inProject), pk = w.filter(x => x.type === "IWP"), cwps = w.filter(x => x.type === "CWP" && !pk.some(i => i.parent === x.id)), area = id => { const p = db.wbs.find(x => x.id === id); const a = p && db.wbs.find(x => x.id === p.parent); return a && a.type === "CWA" ? a.name : p ? p.name : ""; };
  return [...pk.map(x => ({ id: x.id, name: x.name, group: area(x.parent), budget: x.budget, status: x.status })), ...cwps.map(x => ({ id: x.id, name: x.name, group: area(x.id), budget: x.budget, status: x.status })), ...GENERAL.map(([id, name]) => ({ id, name, group: "General", budget: 0 }))];
}
const scopeName = id => { const g = GENERAL.find(x => x[0] === id); if (g) return g[1]; const w = db.wbs.find(x => x.id === id); return w ? w.name : id; };
const nextId = () => `time-${String(Math.max(0, ...db.time.map(t => +(/-(\d+)$/.exec(t.id) || [0, 0])[1])) + 1).padStart(3, "0")}`;
function book(person, scope, hours, date = TODAY, note = "") {
  if (!(hours > 0)) return null; const same = db.time.find(t => t.person === person && t.scope === scope && t.date === date && t.status !== "Submitted" && t.status !== "Approved" && !t.note && !note);
  if (same) same.hours = q4(same.hours + hours); else db.time.push({ id: nextId(), project: ctx.project === "ALL" ? "" : ctx.project, person, scope, date, hours: q4(hours), note, status: "Draft" });
  persist(); reindex(); return true;
}

// what PULSE booked on this phone or tablet, taken in once (taskiap.time.inbox)
function takeInbox() { const inbox = get("taskiap.time.inbox", []); if (!Array.isArray(inbox) || !inbox.length) return 0; let n = 0;
  for (const e of inbox) { if (!e || typeof e.person !== "string" || typeof e.scope !== "string" || !/^\d{4}-\d\d-\d\d$/.test(e.date || "") || !(e.hours > 0) || db.time.some(t => t.id === e.id)) continue;
    db.time.push({ id: /^[\w.-]{1,60}$/.test(e.id || "") ? e.id : nextId(), project: ctx.project === "ALL" ? "" : ctx.project, person: e.person.slice(0, 80), scope: e.scope.slice(0, 120), date: e.date, hours: q4(Math.min(24, e.hours)), note: String(e.note || "From PULSE").slice(0, 300), status: "Draft" }); n++; }
  put("taskiap.time.inbox", null); if (n) { persist(); reindex(); } return n; }
export function timeApp(host, header) {
  const took = takeInbox(); if (took) setTimeout(() => toast(`${took} entr${took === 1 ? "y" : "ies"} from PULSE taken in`), 50);
  const me = get(ME, ""), names = [...new Set([...people().filter(p => /^[A-Z][a-z]/.test(p) && /\s/.test(p))])].sort(), run = get(RUN, null), all = scopes();
  const wk = st.week ?? monday(TODAY), days = Array.from({ length: 7 }, (_, i) => iso(wk + i)), mine = db.time.filter(t => t.person === me);
  const today = mine.filter(t => t.date === TODAY), todayH = today.reduce((a, t) => a + t.hours, 0);
  const shown = all.filter(s => !st.q || (s.name + " " + s.group + " " + s.id).toLowerCase().includes(st.q.toLowerCase())), groups = [...new Set(shown.map(s => s.group))];
  const weekRows = [...new Set(mine.filter(t => days.includes(t.date)).map(t => t.scope))], cell = (s, d) => mine.filter(t => t.scope === s && t.date === d).reduce((a, t) => a + t.hours, 0);
  const elapsed = run ? (Date.now() - run.at) / 3.6e6 : 0, submitted = mine.some(t => days.includes(t.date) && (t.status === "Submitted" || t.status === "Approved")), drafts = mine.filter(t => days.includes(t.date) && t.status !== "Submitted");
  host.innerHTML = header + `<div class="tm">
    <section class="panel tm-who"><label><span>I'm</span><select data-me><option value="">Pick your name</option>${names.map(n => `<option${n === me ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
      ${me ? `<p class="tm-today"><b>${hh(todayH + elapsed)} h</b> today, ${fdate(TODAY)}</p>` : `<p class="mut">Once, on this device. Then it's a tap to start.</p>`}</section>
    ${me ? `
    <section class="panel tm-clock ${run ? "on" : ""}">${run ? `<p class="mut small">On the clock since ${new Date(run.at).toTimeString().slice(0, 5)}</p><h2>${esc(scopeName(run.scope))}</h2><p class="tm-big" data-tick>${clock(elapsed)}</p><p class="row"><button class="btn tm-stop" data-stop>Stop and keep ${hh(q4(elapsed) || 0.25)} h</button><button class="btn" data-cancel>Throw it away</button></p><p class="small mut">Tap another piece of work below to switch: this one is kept and the clock moves.</p>`
      : `<h2>What are you working on?</h2><p class="mut">Tap it to start the clock, or add hours straight away.</p>`}</section>
    <section class="panel"><input type="search" class="tm-find" placeholder="Find the work: a package, an area, a word" value="${esc(st.q)}" data-q aria-label="Find the work">
      ${groups.map(g => `<h3 class="tm-g">${esc(g)}</h3><div class="tm-scopes">${shown.filter(s => s.group === g).map(s => { const used = db.time.filter(t => t.scope === s.id).reduce((a, t) => a + t.hours, 0), allow = s.budget ? s.budget / RATE : 0;
        return `<div class="tm-scope${run && run.scope === s.id ? " on" : ""}${st.pick === s.id ? " picked" : ""}"><button class="tm-start" data-start="${esc(s.id)}"><b>${esc(s.name)}</b><small>${esc(s.id)}${s.status ? ` · ${esc(s.status)}` : ""}</small>${allow ? `<i class="tm-bar"><i style="width:${Math.min(100, used / allow * 100).toFixed(1)}%" class="${used > allow ? "over" : ""}"></i></i><small>${hh(used)} of about ${hh(Math.round(allow))} h booked</small>` : ""}</button>
          <span class="tm-add">${[0.5, 1, 2, 4, 8].map(h => `<button class="btn" data-add="${esc(s.id)}" data-h="${h}" aria-label="Add ${h} hours to ${esc(s.name)}">+${h}</button>`).join("")}</span></div>`; }).join("")}</div>`).join("") || `<p class="mut">Nothing matches.</p>`}</section>
    <section class="panel"><h2>Today</h2>${today.length ? `<ul class="tm-list">${today.map(t => `<li><span><b>${hh(t.hours)} h</b> ${esc(scopeName(t.scope))}${t.note ? ` <small class="mut">${esc(t.note)}</small>` : ""}</span>${t.status === "Submitted" ? `<span class="pill good">submitted</span>` : `<span><button class="linkish" data-note="${t.id}">Note</button> <button class="linkish" data-del="${t.id}">Remove</button></span>`}</li>`).join("")}</ul>` : `<p class="mut">Nothing yet today.</p>`}</section>
    <section class="panel"><div class="row tm-weekhead"><h2>The week of ${fdate(days[0])}</h2><span><button class="btn" data-wk="-7" aria-label="The week before">‹</button><button class="btn" data-wk="0">This week</button><button class="btn" data-wk="7" aria-label="The week after">›</button></span></div>
      <div class="tablewrap"><table class="reg tm-sheet"><thead><tr><th>Work</th>${days.map(d => `<th class="n${d === TODAY ? " now" : ""}">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][days.indexOf(d)]}<br><small>${fdate(d).slice(0, 5)}</small></th>`).join("")}<th class="n">Total</th></tr></thead><tbody>
        ${weekRows.map(s => `<tr><td>${esc(scopeName(s))}</td>${days.map(d => `<td class="n"><input type="number" min="0" max="24" step="0.25" value="${cell(s, d) || ""}" data-cell="${esc(s)}|${d}" aria-label="${esc(scopeName(s))}, ${fdate(d)}"${mine.some(t => t.scope === s && t.date === d && t.status === "Submitted") ? " disabled" : ""}></td>`).join("")}<td class="n"><b>${hh(days.reduce((a, d) => a + cell(s, d), 0))}</b></td></tr>`).join("") || `<tr><td colspan="9" class="mut">No hours this week.</td></tr>`}
        <tr class="tot"><td>Day</td>${days.map(d => `<td class="n">${hh(mine.filter(t => t.date === d).reduce((a, t) => a + t.hours, 0))}</td>`).join("")}<td class="n"><b>${hh(mine.filter(t => days.includes(t.date)).reduce((a, t) => a + t.hours, 0))}</b></td></tr></tbody></table></div>
      <p class="row">${drafts.length ? `<button class="btn main" data-submit>Submit the week (${drafts.length} entr${drafts.length === 1 ? "y" : "ies"})</button>` : submitted ? `<span class="pill good">Submitted</span>` : ""}<button class="btn" data-copy>Copy last week's work into this one</button><button class="btn" data-csv>Download as CSV</button></p>
      <p class="small mut">A row comes from booking work; type a number into any day to change it. Submitted days are locked. Hours against each package's budget use $${RATE} an hour.</p></section>` : ""}
  </div>`;
  const redraw = () => timeApp(host, header);
  const tick = host.querySelector("[data-tick]"); if (tick) { const iv = setInterval(() => { if (!tick.isConnected) return clearInterval(iv); tick.textContent = clock((Date.now() - run.at) / 3.6e6); }, 1000); }
  const qi = host.querySelector("[data-q]"); if (qi) qi.oninput = e => { st.q = e.target.value; const pos = e.target.selectionStart; redraw(); const n = host.querySelector("[data-q]"); n.focus(); n.setSelectionRange(pos, pos); };
  host.onchange = e => { const t = e.target;
    if (t.hasAttribute("data-me")) { put(ME, t.value); return redraw(); }
    if (t.dataset.cell) { const [s, d] = t.dataset.cell.split("|"), v = t.value === "" ? 0 : +t.value; if (!Number.isFinite(v)) return redraw();
      const ex = db.time.filter(x => x.person === me && x.scope === s && x.date === d && x.status !== "Submitted"); ex.forEach(x => db.time.splice(db.time.indexOf(x), 1));
      if (v > 0) db.time.push({ id: nextId(), project: ctx.project === "ALL" ? "" : ctx.project, person: me, scope: s, date: d, hours: q4(Math.min(24, v)), note: "", status: "Draft" }); persist(); reindex(); redraw(); } };
  host.onclick = e => { const b = e.target.closest("button"); if (!b || !me) return;
    const stopRun = () => { const r = get(RUN, null); if (!r) return 0; const h = q4((Date.now() - r.at) / 3.6e6) || 0.25; book(me, r.scope, h); put(RUN, null); return h; };
    if (b.dataset.start) { const was = get(RUN, null); if (was && was.scope === b.dataset.start) return; const kept = stopRun(); put(RUN, { scope: b.dataset.start, at: Date.now(), person: me }); toast(kept ? `Kept ${hh(kept)} h; now on ${scopeName(b.dataset.start)}` : `On the clock: ${scopeName(b.dataset.start)}`); return redraw(); }
    if (b.hasAttribute("data-stop")) { const h = stopRun(); toast(`Kept ${hh(h)} h`); return redraw(); }
    if (b.hasAttribute("data-cancel")) { put(RUN, null); return redraw(); }
    if (b.dataset.add) { book(me, b.dataset.add, +b.dataset.h); toast(`+${b.dataset.h} h on ${scopeName(b.dataset.add)}`); return redraw(); }
    if (b.dataset.del) { const i = db.time.findIndex(t => t.id === b.dataset.del); if (i >= 0) { const [x] = db.time.splice(i, 1); persist(); reindex(); toast(`Removed ${hh(x.hours)} h`); } return redraw(); }
    if (b.dataset.note) { const t = db.time.find(x => x.id === b.dataset.note), n = prompt("A note for this time (what was done, or why)", t.note || ""); if (n != null) { t.note = n.trim().slice(0, 300); persist(); } return redraw(); }
    if (b.dataset.wk) { st.week = +b.dataset.wk === 0 ? null : wk + +b.dataset.wk; return redraw(); }
    if (b.hasAttribute("data-submit")) { drafts.forEach(t => { t.status = "Submitted"; t.submitted = TODAY; }); persist(); reindex(); toast(`Submitted ${hh(drafts.reduce((a, t) => a + t.hours, 0))} h`); return redraw(); }
    if (b.hasAttribute("data-copy")) { const prev = mine.filter(t => day(t.date) >= wk - 7 && day(t.date) < wk); let n = 0; for (const t of prev) { const d = iso(day(t.date) + 7); if (!mine.some(x => x.scope === t.scope && x.date === d)) { db.time.push({ ...t, id: nextId(), date: d, status: "Draft", note: "", submitted: undefined }); n++; } } persist(); reindex(); toast(n ? `Copied ${n} entries: change what was different` : "Nothing to copy"); return redraw(); }
    if (b.hasAttribute("data-csv")) { const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`, rows = [["id", "person", "scope", "scope name", "date", "hours", "status", "note"], ...db.time.filter(inProject).map(t => [t.id, t.person, t.scope, scopeName(t.scope), t.date, t.hours, t.status, t.note])];
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(q).join(",")).join("\n")], { type: "text/csv" })); a.download = "taskiap-demo-time.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); } };
}
const clock = h => { const s = Math.max(0, Math.floor(h * 3600)); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
export { short$ };
