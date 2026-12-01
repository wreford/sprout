// The calendar: every dated thing in view on one month, from every app: actions due, answers needed, meetings,
// milestones, activities starting and finishing, permits expiring, assumptions to verify, materials needed. A chip opens
// its record; drag one to another day and its date moves (and the record says so in its history). On a phone the month
// becomes a list of days. The same calendar sits behind each list's Calendar view, showing only that list.
import { db, esc, ctx, inProject, rec, titleOf, update, updateMany, statusOf, viewIds, dshort, fdate, fmonth } from "./core.js";
import { appById, late, day, today } from "./apps.js";   // (not through core.js: core imports this file)
import { TODAY } from "./data.js";

// for each kind of record, the dates it has: [field, what the date is, editable]
export const DATES = {
  actions: [["due", "due"]], rfis: [["due", "answer needed"]], submittals: [["due", "due"]], meetings: [["on", "meeting"]],
  activities: [["start", "starts"], ["finish", "finishes"]], permits: [["expires", "expires"]], assumptions: [["verify", "verify by"]],
  inventory: [["need", "needed on site"]], sops: [["review", "review by"]], fleet: [["until", "leaves site"]], packages: [["forecast", "forecast issue"]],
  opportunities: [["close", "decision expected"]], modules: [["ship", "ships"]], commitments: [["awarded", "awarded"]], changes: [["raised", "raised"]], milestones: [["date", "milestone"]],
};
const KIND = { actions: "Actions", rfis: "RFIs", submittals: "Submittals", meetings: "Meetings", activities: "Schedule", permits: "Permits", assumptions: "Assumptions", inventory: "Materials", sops: "Procedures", fleet: "Trailers", packages: "Design packages", opportunities: "Opportunities", commitments: "Commitments", changes: "Changes", milestones: "Milestones", modules: "Offsite modules" };
const ON = new Set(["actions", "rfis", "submittals", "meetings", "activities", "permits", "milestones", "assumptions", "inventory"]);   // shown at first; the rest a click away
const APP_OF = Object.fromEntries(Object.values(appById).filter(a => a.data).map(a => [a.data, a.id]));
const iso = d => new Date(d * 864e5).toISOString().slice(0, 10), dayOf = s => day(s);
const state = { month: TODAY.slice(0, 7), kinds: null };

// the things on the calendar, for the kinds asked for, in view
function events(kinds, rows) {
  const out = [], ids = viewIds();
  for (const k of kinds) for (const r of rows && kinds.length === 1 ? rows : (db[k] || [])) {
    if (k === "milestones" ? !(ctx.project === "ALL" || ids.has(r.project)) : !(appById[APP_OF[k]] && appById[APP_OF[k]].global) && !inProject(r)) continue;
    for (const [f, what] of DATES[k]) if (r[f]) { const app = appById[APP_OF[k]], st = app ? statusOf(app, r) : ""; out.push({ k, f, what, r, d: r[f], late: f !== "start" && f !== "on" && late({ ...r, due: r[f] }) || (k === "milestones" && !r.done && dayOf(r.date) < today), done: /^(Done|Closed|Answered|Issued|Met|Validated|Approved|Resolved|Complete|Won|Received)$/.test(st) || (k === "milestones" && r.done) }); }
  }
  return out.sort((a, b) => a.d.localeCompare(b.d) || a.k.localeCompare(b.k));
}
const hrefOf = e => `#/${e.k === "milestones" ? "portfolio" : APP_OF[e.k]}/${encodeURIComponent(e.r.id)}`;
const chipOf = e => `<a class="ev k-${e.k}${e.late ? " late" : ""}${e.done ? " done" : ""}" href="${hrefOf(e)}" draggable="true" data-ev="${esc(e.r.id)}" data-f="${e.f}" title="${esc(KIND[e.k])}, ${esc(e.what)}: ${esc(titleOf(e.r))} (${esc(e.r.id)})${e.late ? " · late" : ""}"><b>${esc(e.what === "starts" ? "▸ " : e.what === "finishes" ? "◂ " : "")}${esc(titleOf(e.r))}</b></a>`;

export function calendarInto(host, { only, rows } = {}) {
  const kindsAll = only ? [only] : Object.keys(DATES), kinds = only ? [only] : kindsAll.filter(k => (state.kinds || ON).has(k));
  const evs = events(kinds, rows), [y, m] = state.month.split("-").map(Number), first = Date.UTC(y, m - 1, 1) / 864e5, last = Date.UTC(y, m, 0) / 864e5;
  const start = first - ((new Date(first * 864e5).getUTCDay() + 6) % 7), weeks = Math.ceil((last - start + 1) / 7), byDay = {};
  for (const e of evs) (byDay[e.d] = byDay[e.d] || []).push(e);
  const title = fmonth(state.month), inMonth = evs.filter(e => e.d.startsWith(state.month));
  host.innerHTML = `<div class="cal"><div class="calbar"><button class="btn small" data-cal="-1" aria-label="The month before">‹</button><h2>${esc(title)}</h2><button class="btn small" data-cal="1" aria-label="The month after">›</button><button class="btn small" data-cal="today">This month</button>
      <span class="count">${inMonth.length} this month${inMonth.filter(e => e.late).length ? ` · <b class="late">${inMonth.filter(e => e.late).length} late</b>` : ""}</span></div>
    ${only ? "" : `<details class="kindsbox"${typeof matchMedia !== "undefined" && matchMedia("(max-width: 760px)").matches ? "" : " open"}><summary>What to show <small>(${kinds.length} of ${kindsAll.length})</small></summary><div class="kinds" role="group" aria-label="What to show">${kindsAll.map(k => `<label class="calkind k-${k}"><input type="checkbox" data-kind="${k}"${kinds.includes(k) ? " checked" : ""}> ${esc(KIND[k])}</label>`).join("")}</div></details>`}
    <div class="month" role="grid" aria-label="${esc(title)}"><div class="dow">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => `<span>${d}</span>`).join("")}</div>
      ${Array.from({ length: weeks }, (_, w) => `<div class="wk">${Array.from({ length: 7 }, (_, i) => { const d = start + w * 7 + i, s = iso(d), es = byDay[s] || [], out = s.slice(0, 7) !== state.month;
        return `<div class="dc${out ? " out" : ""}${d === today ? " today" : ""}${i > 4 ? " we" : ""}" data-day="${s}" role="gridcell" aria-label="${dshort(s)}: ${es.length} item${es.length === 1 ? "" : "s"}"><span class="dn">${Number(s.slice(8))}</span>${es.slice(0, 4).map(chipOf).join("")}${es.length > 4 ? `<button class="more" data-more="${s}">${es.length - 4} more</button>` : ""}</div>`; }).join("")}</div>`).join("")}</div>
    <div class="agenda">${Object.keys(byDay).filter(s => s.startsWith(state.month)).sort().map(s => `<section${dayOf(s) === today ? ' class="today"' : ""}><h3>${fdate(s)}</h3>${byDay[s].map(e => `<div class="ag">${chipOf(e)}<small>${esc(KIND[e.k])} · ${esc(e.what)}</small></div>`).join("")}</section>`).join("") || `<p class="mut">Nothing this month.</p>`}</div>
    <p class="small mut">Drag an item to another day to move its date. ▸ starts, ◂ finishes; late in red, done faded.</p></div>`;
  const cal = host.querySelector(".cal");
  cal.onclick = e => { const b = e.target.closest("[data-cal]"); if (b) { const v = b.dataset.cal; if (v === "today") state.month = TODAY.slice(0, 7); else { const d = new Date(Date.UTC(y, m - 1 + Number(v), 1)); state.month = d.toISOString().slice(0, 7); } calendarInto(host, { only, rows }); return; }
    const mo = e.target.closest("[data-more]"); if (mo) { const cell = mo.closest(".dc"); cell.classList.add("open"); cell.innerHTML = `<span class="dn">${Number(mo.dataset.more.slice(8))}</span>` + byDay[mo.dataset.more].map(chipOf).join(""); } };
  cal.onchange = e => { const k = e.target.dataset.kind; if (!k) return; const s = new Set(state.kinds || ON); e.target.checked ? s.add(k) : s.delete(k); state.kinds = s; calendarInto(host, { only, rows }); };
  let drag = null;
  cal.ondragstart = e => { const a = e.target.closest("[data-ev]"); if (!a) return; drag = { id: a.dataset.ev, f: a.dataset.f }; e.dataTransfer.setData("text/plain", a.dataset.ev); e.dataTransfer.effectAllowed = "move"; };
  cal.ondragover = e => { const d = e.target.closest("[data-day]"); if (!d || !drag) return; e.preventDefault(); cal.querySelectorAll(".dc.over").forEach(x => x !== d && x.classList.remove("over")); d.classList.add("over"); };
  cal.ondrop = e => { const d = e.target.closest("[data-day]"); if (!d || !drag) return; e.preventDefault(); const x = rec(drag.id), to = d.dataset.day; if (!x || x.r[drag.f] === to) { drag = null; return; }
    // an activity moves whole: its start and finish together, so its length stays and it never ends before it starts
    if (x.data === "activities" && x.r.start && x.r.finish && (drag.f === "start" || drag.f === "finish")) { const by = day(to) - day(x.r[drag.f]), mv = s => new Date((day(s) + by) * 864e5).toISOString().slice(0, 10);
      updateMany(drag.id, { start: mv(x.r.start), finish: mv(x.r.finish) }, `Moved on the calendar: ${fdate(x.r.start)}–${fdate(x.r.finish)} → ${fdate(mv(x.r.start))}–${fdate(mv(x.r.finish))}`); }
    else update(drag.id, drag.f, to, `${drag.f === "on" ? "Held" : drag.f[0].toUpperCase() + drag.f.slice(1)}: ${fdate(x.r[drag.f])} → ${fdate(to)} (on the calendar)`);
    drag = null; };
  cal.ondragend = () => { cal.querySelectorAll(".dc.over").forEach(x => x.classList.remove("over")); drag = null; };
}
// the Calendar app: everything in view
export function calendarApp(host, header) {
  host.innerHTML = header + `<div class="calhost"></div>`;
  calendarInto(host.querySelector(".calhost"));
  host.onclick = null;
}
