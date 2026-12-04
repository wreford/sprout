// The cost of not acting: every open item holding a project's work, priced by what waiting on it costs a day, from
// FMC's forecast records (forecast.js does the work; this page only reads the records and edits the project's
// settings). Ranked by what clearing it saves less what clearing it takes. Costs belong to items: there is no column,
// grouping or sort by person, company or discipline, and there won't be (the whitepaper, ch. 6: the system never ranks people).
import { db, esc, ctx, isPortfolio, chip, rec, titleOf, update, toast } from "./core.js";
import * as FC from "./forecast.js";

const inView = () => { const c = ctx.project; return c === "ALL" ? db.projects : isPortfolio(c) ? db.projects.filter(p => p.portfolio === c) : db.projects.filter(p => p.id === c || p.host === c); };
const $ = v => "$" + (Math.round(v / 100) * 100).toLocaleString("en-CA");   // to the nearest $100: these are forecasts
const range = x => x ? FC.dollarRange(x) : "—";
const days = n => `${n} working day${n === 1 ? "" : "s"}`;
const per = w => w.n === 1 ? "a day" : "a day";
// one item's line, and its why
function row(it, w, pid) {
  const r = (rec(it.id) || {}).r, name = r ? chip(it.id) : esc(it.id), parts = `<small class="mut">(${esc(FC.partsLabel(w))})</small>`;
  const head = it.verdict === "chase" ? `<b>${range(it.perDay)} a day</b> ${parts}${it.soFar ? ` · has cost about ${range(it.soFar)} since ${FC.fd(it.soFar.since)}` : ""} · clearing it: ${it.clear.dollars ? $(it.clear.dollars) : "not given"} · <b>net ${$(it.net)}</b> over ${days(w.n)}`
    : it.verdict === "not yet" ? `${range(it.perDay)} a day ${parts}, but not worth chasing yet: ${esc(it.reason)}`
    : it.verdict === "free" ? `Costs nothing until <b>${FC.fd(it.freeUntil)}</b>, then about ${range(it.after)} a day ${parts}`
    : it.verdict === "never" ? `Never reaches the path to the finish: waiting on it doesn't move the finish in these runs`
    : esc(it.reason);
  const why = it.verdict === "dark" ? "" : `<details class="chasewhy"><summary>Why</summary>
    <p class="small"><b>A forecast, not an invoice.</b> FMC worked the schedule out ${w.runs.toLocaleString("en-CA")} times with the same dice twice: ${esc(it.id)} cleared on its expected day (${FC.fd(it.expected)}), and cleared ${days(w.n)} later. The difference in the finish is its doing alone.</p>
    <ul class="small"><li>It holds: ${it.holds.map(h => rec(h) ? chip(h) : esc(h)).join(" ")}</li>
      <li>Path to the finish: ${it.path.map(h => esc((rec(h) || { r: { name: h } }).r.name || h)).join(" → ") || "—"}</li>
      <li>Float before it moves the finish: ${Number.isFinite(it.free.p50) ? `${it.free.p50} working days (P50; ${it.free.p10} to ${it.free.p90}, P10 to P90)` : "more than the schedule's length"}</li>
      <li>The finish moves ${it.slipPerDay.p50.toFixed(2)} working days per day of waiting (P50; ${it.slipPerDay.p80.toFixed(2)} at P80)${it.verdict === "free" ? ` once its float is used up` : ""}</li>
      <li>A day of delay costs: ${w.components.map(c => `${esc(c.label)}, $${c.low.toLocaleString("en-CA")} to $${c.high.toLocaleString("en-CA")} (likely $${c.likely.toLocaleString("en-CA")}) a ${esc(c.per)}${c.basis ? `: ${esc(c.basis)}` : ""}`).join("; ")}${w.off.length ? `. Not counted: ${esc(w.off.join(", "))}` : ""}</li>
      ${it.due && it.due !== it.expected ? `<li>It was needed by ${FC.fd(it.due)}; still open, it clears today at the earliest.</li>` : ""}
      <li>Clearing it: ${it.clear.hours ? `${it.clear.hours} hours at $${w.hourRate} an hour` : ""}${it.clear.cost ? `${it.clear.hours ? " + " : ""}${$(it.clear.cost)}` : ""}${!it.clear.dollars ? "not given (set Hours to clear it or Cost to clear it on the item)" : ""}</li></ul></details>`;
  return `<li class="chaserow"><div>${name}</div><div class="small">${head}</div>${why}</li>`;
}
function settings(p) {
  const d = FC.delayOf(p), part = (id, x) => `<fieldset class="chasepart"><legend><label><input type="checkbox" data-on="${id}"${x.on ? " checked" : ""}${id === "time" ? " disabled" : ""}> ${esc(FC.DELAY_PARTS[id])}${id === "time" ? " (always counted)" : ""}</label></legend>
    <label>Low <input type="number" min="0" step="any" data-v="${id}.low" value="${x.low}"></label><label>Likely <input type="number" min="0" step="any" data-v="${id}.likely" value="${x.likely}"></label><label>High <input type="number" min="0" step="any" data-v="${id}.high" value="${x.high}"></label>
    <label>Per <select data-v="${id}.per">${["working day", "calendar day"].map(o => `<option${x.per === o ? " selected" : ""}>${o}</option>`).join("")}</select></label>
    <label class="wide">Basis <input data-v="${id}.basis" value="${esc(x.basis || "")}" placeholder="Where the figure comes from"></label>${x.auto ? `<p class="small mut wide">Worked out automatically, and again whenever the budget or the plan changes. Change any figure to use your own.</p>` : ""}</fieldset>`;
  const blank = { on: false, low: 0, likely: 0, high: 0, per: "calendar day", basis: "" };
  return `<details class="chaseset"><summary>What a day of delay costs on ${esc(p.title)}</summary><form data-delay="${esc(p.id)}">
    ${part("time", d.time)}${part("ld", d.ld || blank)}${part("revenue", d.revenue || blank)}
    <p class="row"><label>An engineer's hour, for clearing items <input type="number" min="0" step="5" data-v="hourRate" value="${+p.hourRate || 0}"></label><button class="btn main">Save</button></p></form></details>`;
}
function project(p) {
  const c = FC.cellOf(p.id), w = c && c.waiting;
  if (!w) return `<section class="panel"><h2>${esc(p.title)}</h2><p class="mut">Working it out…</p></section>`;
  const sec = (v, h, note) => { const xs = w.items.filter(i => i.verdict === v); return xs.length ? `<h3>${h} <small class="mut">${xs.length}</small></h3>${note ? `<p class="small mut">${note}</p>` : ""}<ol class="chaselist">${xs.map(i => row(i, w, p.id)).join("")}</ol>` : ""; };
  const chase = w.items.filter(i => i.verdict === "chase").sort((a, b) => b.net - a.net || (a.id < b.id ? -1 : 1));
  return `<section class="panel chaseproj" id="chase-${esc(p.id)}"><div class="fmchead"><h2>${esc(p.title)}</h2><span class="pill ${w.state === "settled" ? "open" : "warn"}">${w.state === "settled" ? "settled" : "updating"}</span></div>
    <p class="small mut">${w.state === "settled" ? `as of ${esc(FC.stamp(w.asOf))}` : `as of ${esc(FC.stamp(w.asOf))}, updating`} · each figure counts ${esc(FC.partsLabel(w))}${w.off.length ? ` (not ${esc(w.off.join(", "))})` : ""} · ${w.runs.toLocaleString("en-CA")} runs each, the same dice · a forecast, not an invoice</p>
    <p class="chasetotal">${(xs => xs.length ? `Waiting on ${xs.length} open item${xs.length === 1 ? "" : "s"} costs about <b>${FC.dollarRange(xs.reduce((t, i) => ({ p50: t.p50 + i.perDay.p50, p80: t.p80 + i.perDay.p80 }), { p50: 0, p80: 0 }))} a day</b>, P50 to P80 (${esc(FC.partsLabel(w))}).` : "Nothing open is moving the finish today.")(w.items.filter(i => i.status === "costing"))} <a href="#/forecast/forecast-${esc(p.id)}">The forecast</a></p>
    ${settings(p)}
    ${chase.length ? `<h3>Worth chasing today <small class="mut">${chase.length}</small></h3><p class="small mut">Ranked by what clearing it this week saves, less what clearing it takes (P50).</p><ol class="chaselist">${chase.map(i => row(i, w, p.id)).join("")}</ol>` : `<p class="mut">Nothing open is moving the finish today.</p>`}
    ${sec("not yet", "Not worth chasing yet", "Clearing it costs more than a week of waiting on it saves.")}
    ${sec("free", "Free for now", "Each has float: waiting costs nothing until the date shown.")}
    ${sec("never", "Never on the path to the finish")}
    ${sec("dark", "Can't be priced yet", "No expected date and no date it's needed by. Give it one and it's priced; until then the forecast is conditional on it.")}</section>`;
}
export function chaseApp(host, header) {
  const draw = () => {
    const ps = inView().filter(p => db.activities.some(a => a.project === p.id));
    host.innerHTML = header + `<p class="labnote">Every open item that holds work (an RFI, a submittal, a permit, a delivery, a design package…) costs money for each day it waits once it's on the path to the finish. Each figure here is the finish's move per day of waiting times what a day of delay costs, as a range (P50 to P80). It belongs to the item: nothing here ranks people, companies or disciplines.</p>
      ${ps.map(project).join("") || `<p class="mut">No project in view has a schedule.</p>`}`;
  };
  draw();
  const page = location.hash.split("/")[1]; let t = null; const off = FC.onChange(() => { if (!host.isConnected || location.hash.split("/")[1] !== page || !host.querySelector(".chaseproj, .labnote")) return off(); if (host.querySelector("details.chaseset[open], details.chasewhy[open]") && host.contains(document.activeElement) && document.activeElement.matches("input, select")) return; clearTimeout(t); t = setTimeout(() => location.hash.split("/")[1] === page && draw(), 150); });
  host.onsubmit = e => { const f = e.target.closest("[data-delay]"); if (!f) return; e.preventDefault(); const p = db.projects.find(x => x.id === f.dataset.delay); if (!p) return;
    const d = FC.delayOf(p); for (const id of ["ld", "revenue"]) d[id] = d[id] || { on: false, low: 0, likely: 0, high: 0, per: "calendar day", basis: "" };
    for (const el of f.querySelectorAll("[data-on]")) if (el.dataset.on !== "time") d[el.dataset.on].on = el.checked;
    let rate = +p.hourRate || 0;
    for (const el of f.querySelectorAll("[data-v]")) { const [id, k] = el.dataset.v.split("."); if (id === "hourRate") { rate = Math.max(0, +el.value || 0); continue; } d[id][k] = k === "per" || k === "basis" ? el.value : Math.max(0, +el.value || 0); }
    for (const x of Object.values(d)) { x.low = Math.min(x.low, x.likely); x.high = Math.max(x.high, x.likely); }
    const auto = FC.autoTime(p); if (d.time.auto && auto && ["low", "likely", "high", "per", "basis"].every(k => d.time[k] === auto[k])) d.time = { auto: true };
    else { if (auto && d.time.basis === auto.basis) d.time.basis = `Entered by hand (worked out, it was $${auto.likely} a working day)`; delete d.time.auto; }   // left as worked out: keep working it out
    update(p.id, "delay", d, "What a day of delay costs: changed"); if (rate !== (+p.hourRate || 0)) update(p.id, "hourRate", rate, "An engineer's hour: changed");
    toast("Saved: the costs are being worked out again"); };
}
