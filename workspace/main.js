// CORE shell: the navigation (apps in groups, each with what needs attention in it), the project switcher,
// search, and the router. #/rfi is the RFI register; #/rfi/rfi-002 the same with that record open.
import { $, esc, db, ctx, setScope, prefs, savePrefs, header, register, setView, fromXtrud, takeScheduleChanges, takeProgress, toast, paletteActions, edit, update, drawer, closeDrawer, palette, resetDemo, edited, inProject, late, statusOf, APPS, appById, GROUPS, DISCLAIMER } from "./core.js";
import { home, metrics, portfolio, wbsView, model, scopeFigure, modelInView, charts3d } from "./views.js";
import { calendarApp } from "./calendar.js";
import { openRoom } from "./planroom.js";
import { reportsApp } from "./reports.js";
import { budgetApp } from "./budget.js";
import { libraryApp } from "./library.js";
import { quantitiesApp, waterApp } from "./civil.js";
import { toolsApp } from "./tools.js";
import { labApp } from "./lab.js";
import { sopsApp } from "./sops.js";
import { atlasApp } from "./atlas.js";
import { timeApp } from "./time.js";
import { changesApp } from "./changes.js";
import { waiting as aiWaiting, onChange as onAiChange } from "./ai.js";
import { emit } from "../engine/loop.js";
import { mountHome, attentionCount, onChecks } from "./sop-engine.js";
import { forecastApp, fill as fmcFill, mountReceipts, fillWhatIfs } from "./fmc-view.js";
import { holdsKnown } from "./schedule.js";
import { chaseApp } from "./chase.js";
import { commandBar } from "./command.js";
import { icon, appIcon } from "./icons.js";
import * as FC from "./forecast.js";
import * as Store from "../engine/store.js";
// the bigger tools load when they're opened, with their own styles
const lazy = (id, load, fn, css) => (host, rec) => { if (css && !document.querySelector(`link[href="${css}"]`)) document.head.insertAdjacentHTML("beforeend", `<link rel="stylesheet" href="${css}">`);
  host.innerHTML = `<p class="mut">Loading…</p>`; load().then(m => m[fn](host, header(appById[id]), rec)).catch(e => { host.innerHTML = `<p class="mut">This one didn't load: ${e.message}</p>`; }); };

const SPECIAL = { home, metrics, portfolio, wbs: wbsView, model, calendar: host => calendarApp(host, header(appById.calendar)), reports: host => reportsApp(host, header(appById.reports)), budget: host => budgetApp(host, header(appById.budget)), library: (host, rec) => libraryApp(host, header(appById.library), rec), lab: (host, rec) => labApp(host, header(appById.lab), rec), sops: (host, rec) => sopsApp(host, header(appById.sops), rec), atlas: host => atlasApp(host, header(appById.atlas)), time: host => timeApp(host, header(appById.time)), forecast: (host, rec) => forecastApp(host, header(appById.forecast), rec), chase: host => chaseApp(host, header(appById.chase)), proposals: host => changesApp(host, header(appById.proposals)), control: lazy("control", () => import("./control.js"), "controlApp", "control.css"), import: lazy("import", () => import("./importers.js"), "importApp", "importers.css"), sql: lazy("sql", () => import("./sqlapp.js"), "sqlApp", "sqlapp.css"), claude: lazy("claude", () => import("./claude.js"), "claudeApp"), oauth: lazy("oauth", () => import("./oauth.js"), "oauthApp"), quantities: host => quantitiesApp(host, header(appById.quantities)), water: host => waterApp(host, header(appById.water)), tools: host => toolsApp(host, header(appById.tools)), charts3d, board: host => { setView("actions", "board"); register(appById.actions, host); } };
// what needs attention in each app: the count beside its name in the navigation
// the count beside an app: what the procedures say needs attention in it (and, for Changes waiting, what waits)
const badge = a => a.id === "proposals" ? aiWaiting().length : attentionCount(a.id);
// the menu, simple at first: the apps most days need; the rest wait under More apps (and Customize changes either)
const DEFAULT_HIDDEN = ["metrics", "portfolio", "fleet", "modules", "standards", "factors", "assumptions", "decisions", "submittals", "inventory", "permits", "punch", "lessons", "orgs", "contacts", "pipeline", "interactions"];
let navOpen = false;   // More apps stays open once opened, as the menu redraws
const hiddenApps = () => new Set(prefs.hidden || DEFAULT_HIDDEN);
const navLink = (a, cur) => { const n = badge(a); return `<a href="#/${a.id}" class="${cur === a.id ? "on" : ""}"${cur === a.id ? ' aria-current="page"' : ""}><i>${appIcon(a)}</i><span>${esc(a.name)}</span>${n ? `<b title="${a.id === "proposals" ? `${n} waiting for a person` : `${n} flagged by the procedures as needing attention`}">${n}</b>` : ""}</a>`; };
// Basic mode (the first time, and until someone asks for more): the apps most days need, and the pages without their
// expert controls. Expert mode: every app, every control, the tools. The choice is kept in this browser.
const BASIC = [["Today", ["home", "proposals"]], ["The plan", ["schedule", "forecast"]], ["Open items", ["actions", "rfi", "requirements", "risks"]]];
const expert = () => prefs.mode === "expert";
function applyMode() { document.body.classList.toggle("basic", !expert()); const b = $("#mode"); if (b) { b.textContent = expert() ? "Expert" : "Basic"; b.setAttribute("aria-pressed", String(expert())); b.title = expert() ? "Expert mode: every app and every control. Click for basic mode." : "Basic mode: the apps most days need. Click for expert mode: everything."; } }
export function setMode(m) { prefs.mode = m; savePrefs(); applyMode(); nav(); shown = ""; route(); toast(m === "expert" ? "Expert mode: every app, every control and the tools" : "Basic mode: the apps most days need"); }
function nav() {
  const cur = (location.hash.split("/")[1] || "home");
  if (!expert()) { const inBasic = BASIC.some(([, ids]) => ids.includes(cur));
    $("#nav").innerHTML = BASIC.map(([g, ids]) => `<div class="ng"><h4>${esc(g)}</h4>${ids.map(id => appById[id]).filter(Boolean).map(a => navLink(a, cur)).join("")}</div>`).join("") +
      (inBasic ? "" : `<div class="ng"><h4>Also open</h4>${navLink(appById[cur] || appById.home, cur)}</div>`) +
      `<div class="ng basicmore"><p class="small">${APPS.length} apps in all, the control centre, procedures and the tools are in expert mode.</p><a href="#" data-mode="expert"><i>${icon("expert")}</i><span>Switch to expert mode</span></a><a href="#" data-help><i>${icon("help")}</i><span>How it works</span></a></div>`;
    $("#sidescope").innerHTML = ""; return; }
  const hidden = hiddenApps(), more = APPS.filter(a => hidden.has(a.id) && a.id !== cur);
  $("#nav").innerHTML = GROUPS.map(g => { const as = APPS.filter(a => a.group === g && (!hidden.has(a.id) || a.id === cur)); return as.length ? `<div class="ng"><h4>${esc(g)}</h4>${as.map(a => navLink(a, cur)).join("")}</div>` : ""; }).join("") +
    (more.length ? `<details class="ng moreapps"${navOpen ? " open" : ""}><summary><h4>More apps <small>(${more.length})</small></h4></summary>${GROUPS.map(g => { const as = more.filter(a => a.group === g); return as.length ? `<div class="mg"><h5>${esc(g)}</h5>${as.map(a => navLink(a, cur)).join("")}</div>` : ""; }).join("")}</details>` : "") +
    `<div class="ng"><h4>The tools</h4><a href="../source/" target="source"><i>${icon("code")}</i><span>Source code</span></a><a href="../parametricIDE/#compound" target="xtrud"><i>${icon("xtrud")}</i><span>Xtrůd: the model</span></a><a href="#" data-planit=""><i>${icon("planning")}</i><span>TaskIAP Interactive Planning</span></a><a href="../pulse/" target="pulse"><i>${icon("pulse")}</i><span>PULSE: the field app</span></a></div><div class="ng"><a href="#" data-customize><i>${icon("customize")}</i><span>Customize</span></a><a href="#" data-help><i>${icon("help")}</i><span>How it works</span></a></div>`;
  const mo = $("#nav .moreapps"); if (mo) mo.ontoggle = () => { navOpen = mo.open; };
  $("#sidescope").innerHTML = cur === "home" || cur === "model" || !modelInView() ? "" : scopeFigure();   // the scope stays in view; once is enough
}
// embedded in Xtrůd or TaskIAP Interactive Planning (?embed=schedule): the schedule's views alone, without the menu and the bar
const EMBED = new URLSearchParams(location.search).get("embed"); if (EMBED) document.body.classList.add("embed");
const OWN_ROUTES = new Set(["lab", "library", "sops", "forecast"]);   // apps whose #/app/x opens x in the app itself, not the record drawer
let lastOpened = null;
// pages that keep their own content up to date: a record changing elsewhere doesn't redraw them (that would throw away
// a query being typed); only going to them does
const STEADY = new Set(["sql", "lab", "tools", "import", "oauth", "claude", "quantities", "water"]);
let shown = "";
function route() {
  const h = location.hash; if (h === shown && STEADY.has((h.split("/")[1] || "")) && $("#main").childElementCount) return; shown = h;
  if (EMBED && !/^#\/(schedule|calendar|board)/.test(location.hash)) history.replaceState(null, "", "#/" + (EMBED === "calendar" ? "calendar" : "schedule"));
  if (!location.hash || location.hash === "#" || location.hash === "#/") { history.replaceState(null, "", "#/" + (prefs.start || "home")); }
  const [, id = "home", rec] = location.hash.split("/").map(decodeURIComponent), app = appById[id] || appById.home, host = $("#main");
  document.title = `${app.name} · TaskIAP CORE (demo)`;
  nav(); $("#side").classList.remove("open");
  if (SPECIAL[app.id]) SPECIAL[app.id](host, rec); else register(app, host, rec);
  if (app.id === "home") mountHome(host);
  fmcFill(host);
  if (app.id !== lastOpened) { lastOpened = app.id; emit({ type: "opened", app: app.id }); }   // procedures that check something when an app opens
  if (rec && !OWN_ROUTES.has(app.id)) drawer(rec);
  else if (OWN_ROUTES.has(app.id)) { const d = $("#drawer"); if (d) d.hidden = true; document.body.classList.remove("drawer-open"); }   // the app shows it: the address keeps naming it
  else closeDrawer();
  if (!rec) $("#main").focus({ preventScroll: true }), window.scrollTo(0, 0);
}
// the project in view: one project, or the whole portfolio
// (a portfolio first, then its projects; a project sees what its portfolio shares)
$("#project").innerHTML = `<option value="ALL">Every portfolio</option>` + db.portfolios.map(pf => `<optgroup label="${esc(pf.title)}"><option value="${pf.id}">${esc(pf.title)}: the whole portfolio</option>${db.projects.filter(p => p.portfolio === pf.id).map(p => `<option value="${p.id}">${esc(p.title)}</option>`).join("")}</optgroup>`).join("");
const asked = new URLSearchParams(location.search).get("p"); if (asked && (asked === "ALL" || db.projects.some(p => p.id === asked) || db.portfolios.some(p => p.id === asked))) { ctx.project = asked; try { localStorage.setItem("taskiap.workspace.project", asked); } catch (e) {} }
$("#project").value = ctx.project; $("#project").onchange = e => setScope(e.target.value);
$("#search").onclick = () => commandBar();
// ---------------------------------------------------------------- Customize: the menu, the look, where to start (this browser)
const applyLook = () => { document.body.classList.toggle("compact", prefs.density === "compact"); };
function customize() {
  const hidden = hiddenApps(), theme = document.documentElement.dataset.theme || "auto", m = document.createElement("div"); m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Customize");
  m.innerHTML = `<form class="in custom"><h2>Customize</h2><p class="small mut">Kept in this browser. Each list's columns are chosen from the list itself (Columns).</p>
    <fieldset><legend>Look</legend>${["auto", "light", "dark"].map(t => `<label class="opt"><input type="radio" name="theme" value="${t}"${theme === t ? " checked" : ""}> ${t === "auto" ? "Like the computer" : t === "light" ? "Light" : "Dark"}</label>`).join("")}
      <span class="sep"></span>${[["comfortable", "Roomy"], ["compact", "Compact"]].map(([v, l]) => `<label class="opt"><input type="radio" name="density" value="${v}"${(prefs.density || "comfortable") === v ? " checked" : ""}> ${l}</label>`).join("")}</fieldset>
    <fieldset><legend>Mode</legend><label class="opt"><input type="radio" name="mode" value="basic"${expert() ? "" : " checked"}> Basic: the apps most days need</label><label class="opt"><input type="radio" name="mode" value="expert"${expert() ? " checked" : ""}> Expert: every app, every control, the tools</label></fieldset>
    <label class="row"><span>Start on</span><select name="start">${APPS.map(a => `<option value="${a.id}"${(prefs.start || "home") === a.id ? " selected" : ""}>${esc(a.name)}</option>`).join("")}</select></label>
    <fieldset><legend>In the menu <small class="mut">(expert mode)</small></legend><div class="appgrid">${GROUPS.map(g => { const as = APPS.filter(a => a.group === g); return as.length ? `<div><h4>${esc(g)}</h4>${as.map(a => `<label><input type="checkbox" name="show" value="${a.id}"${hidden.has(a.id) ? "" : " checked"}${a.id === "home" ? " disabled" : ""}> ${icon(a.icon)} ${esc(a.name)}</label>`).join("")}</div>` : ""; }).join("")}</div></fieldset>
    <div class="row"><button class="btn main" type="submit">Done</button><button class="btn" type="button" data-reset>Put everything back</button><button class="btn" type="button" data-resetdemo>Reset the demo data</button><button class="btn" type="button" data-welcomeagain>Show the welcome again</button></div></form>`;
  document.body.appendChild(m); m.querySelector("input").focus();
  const f = m.querySelector("form"), live = () => { const fd = new FormData(f); const t = fd.get("theme"); if (t === "auto") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; try { t === "auto" ? localStorage.removeItem("taskiap.workspace.theme") : localStorage.setItem("taskiap.workspace.theme", t); } catch (e) {}
    if (fd.get("mode") && fd.get("mode") !== prefs.mode) { prefs.mode = fd.get("mode"); applyMode(); route(); }
    prefs.density = fd.get("density"); prefs.start = fd.get("start"); prefs.hidden = APPS.filter(a => a.id !== "home" && !fd.getAll("show").includes(a.id)).map(a => a.id); savePrefs(); applyLook(); nav(); };
  f.onchange = live; f.onsubmit = e => { e.preventDefault(); live(); m.remove(); };
  m.querySelector("[data-reset]").onclick = () => { for (const k of Object.keys(prefs)) delete prefs[k]; savePrefs(); delete document.documentElement.dataset.theme; try { localStorage.removeItem("taskiap.workspace.theme"); } catch (e) {} applyLook(); m.remove(); route(); };
  m.querySelector("[data-welcomeagain]").onclick = () => { delete prefs.welcomed; savePrefs(); m.remove(); location.hash = "#/home"; route(); };
  m.querySelector("[data-resetdemo]").onclick = () => { if (confirm("Put the demo's records back as they were? Your changes in this browser go.")) resetDemo(); };
  m.onclick = e => { if (e.target === m) m.remove(); };
}
document.addEventListener("click", e => { if (e.target.closest("[data-customize]")) { e.preventDefault(); customize(); } });
// ---------------------------------------------------------------- how it works: CORE in one page
function help() {
  const m = document.createElement("div"); m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "How it works");
  m.innerHTML = `<div class="in help"><h2>How CORE works</h2><p class="demo small">Demonstration only. Fictional data; changes stay in this browser until you reset the demo.</p>
    <h3>One set of records, linked</h3><p>Every RFI, requirement, risk, action, commitment, meeting and work package is one record with an id in words (rfi-002, requirement-201). A record lists what it links to and what links to it; click any id to open it.</p>
    <h3>What's in view</h3><p>The selector at the top shows every portfolio, one portfolio (its projects and what they share), or one project (its own records, what its portfolio shares, and the company's). Every page follows it.</p>
    <h3>Changing things</h3><p>Open a record and click any value to change it; Enter keeps it, Esc puts it back. Add a field, link another record by its id, add a line to a meeting's minutes, or delete it (with Undo). <b>New</b> on a list asks for the title and a few fields.</p>
    <h3>Three ways to see a list</h3><p><b>List</b> (choose its Columns), <b>Board</b> (a list of cards per status: drag a card to move it on, or add one at the foot of a list) and <b>Calendar</b> (drag an item to move its date). The <b>Calendar</b> page shows everything dated at once.</p>
    <h3>Reports</h3><p>A status report, portfolio summary, look-ahead, requirements, risks, actions or any list, written from what's in view. Print it, save it as PDF from the print dialog, download it, or copy its text.</p>
    <h3>The tools</h3><p><b>Xtrůd</b> is the model (Model shows each component with its time, cost and the records about it). The schedule is kept here; Xtrůd shows it against the model and the <b>TaskIAP Interactive Planning</b> builds it with the crews, and both can change it. The Experimental group holds tools still being tried out: the component library, civil quantities and water, field calculators and 3D charts.</p>
    <h3>Basic and expert</h3><p>CORE starts in <b>basic mode</b>: the eight apps most days need. The <b>Basic</b> button at the top switches to <b>expert mode</b>: every app, the control centre, procedures, the tools and every control.</p>
    <h3>The forecast</h3><p>Every finish is a range worked out thousands of times (FMC): <b>P80</b> is the date it finishes by in four runs out of five. After any change, a card at the foot says what it did to the forecast, and <b>Undo</b> takes the change back. A proposal says what it would do before it's applied.</p>
    <h3>Procedures run CORE</h3><p>What needs attention, the counts in the menu and what holds work come from procedures, each row naming the one that flagged it.</p>
    <h3>How it's written</h3><p>Every file is readable at <a href="../source/" target="source">the source code viewer</a>.</p>
    <h3>Keys</h3><p><kbd>Ctrl</kbd> <kbd>K</kbd> the command line: search everything, apps and actions too, or type a command (help lists them) · <kbd>?</kbd> this help · <kbd>/</kbd> search this list · <kbd>Esc</kbd> close · <kbd>Enter</kbd> on a row opens it · <kbd>Alt</kbd> <kbd>←</kbd> <kbd>→</kbd> moves a focused card on the board</p>
    <div class="row"><button class="btn main" data-x>Got it</button></div></div>`;
  document.body.appendChild(m); m.querySelector("[data-x]").focus(); m.onclick = e => { if (e.target === m || e.target.closest("[data-x]")) m.remove(); };
}
document.addEventListener("click", e => { if (e.target.closest("[data-help]")) { e.preventDefault(); help(); } });
applyMode(); $("#mode").onclick = () => setMode(expert() ? "basic" : "expert");
document.addEventListener("click", e => { const m = e.target.closest("[data-mode]"); if (m) { e.preventDefault(); setMode(m.dataset.mode); } const ft = e.target.closest("[data-firsttask]"); if (ft) { e.preventDefault(); const a = db.activities.find(x => x.id === "activity-stair"); if (!a) return; setScope(a.project); update(a.id, "slowest", (+a.slowest || 9) + 2, "Tried from the welcome: two days slower"); location.hash = "#/schedule/" + a.id; return; }
  const w = e.target.closest("[data-welcome]"); if (w) { e.preventDefault(); prefs.welcomed = true; savePrefs(); if (w.dataset.welcome === "expert") setMode("expert"); else { const c = document.querySelector(".welcome"); if (c) c.remove(); } } });
applyLook(); $("#menu").onclick = () => $("#side").classList.toggle("open");
for (const [b, n] of [["#menu", "menu"], ["#theme", "theme"], [".top [data-customize]", "customize"]]) $(b).innerHTML = icon(n);   // labelled by the button
$("#reset").onclick = () => { if (confirm("Put the demo back as it was? Your changes in this browser go.")) resetDemo(); };
$("#reset").hidden = !edited();
const themeLabel = () => { const d = document.documentElement, dark = d.dataset.theme === "dark" || (!d.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches), b = $("#theme"); b.setAttribute("aria-label", dark ? "Switch to light" : "Switch to dark"); b.title = dark ? "Switch to light" : "Switch to dark"; };
$("#theme").onclick = () => { const d = document.documentElement, dark = d.dataset.theme === "dark" || (!d.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches); d.dataset.theme = dark ? "light" : "dark"; try { localStorage.setItem("taskiap.workspace.theme", d.dataset.theme); } catch (e) {} themeLabel(); };
try { const t = localStorage.getItem("taskiap.workspace.theme"); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
$("#foot").innerHTML = esc(DISCLAIMER) + " © 2026 TaskIAP. Released under the MIT licence. <a href=\"../source/\" target=\"source\">Source code</a> · <a href=\"../help/\" target=\"help\">Manual</a>";
themeLabel();
addEventListener("hashchange", route);
onAiChange(() => nav());   // the count of changes waiting, in the menu
// the procedures' checks came back with something new: the menu's counts, and Home if it's open
let holdsShown = holdsKnown();
onChecks(() => { FC.kick("what holds work, as the procedures say, changed"); nav();
  // Home follows the checks; any page drawn before the first answer (what holds work) is drawn again once it's in
  const first = !holdsShown && holdsKnown(), [, cur = "home", rid] = location.hash.split("/").map(decodeURIComponent); holdsShown = holdsKnown();
  if (document.querySelector(".modal") || document.activeElement.matches("#drawer input, #drawer textarea, #drawer select")) return;
  // only what shows it: Home, and the pages that show what holds work; an open record just redraws itself
  if (cur === "home" || (first && HOLD_PAGES.has(cur))) route();
  else if (first && rid && !OWN_ROUTES.has(cur)) { const d = $("#drawer"); if (d && !d.hidden) drawer(rid); } });
const HOLD_PAGES = new Set(["schedule", "wbs", "calendar", "board"]);
FC.onChange(() => fmcFill($("#main")));   // every forecast line on the page follows its record
mountReceipts();   // each change says what it did to the forecasts
// a proposal's what-if, wherever proposals are shown (Changes waiting, a feature's ✳ Ask panel)
new MutationObserver(() => { clearTimeout(fillWhatIfs.t); fillWhatIfs.t = setTimeout(() => fillWhatIfs(document), 120); }).observe(document.body, { childList: true, subtree: true });
// the schedule's Gantt shows each activity's forecast finish: drawn again when a forecast settles (not mid-drag or mid-edit)
let pressed = false, ganttT = null; addEventListener("pointerdown", () => { pressed = true; }, true); addEventListener("pointerup", () => { pressed = false; }, true);
FC.onChange(pid => { const cur = location.hash.split("/")[1]; if (cur !== "schedule") return; const c = FC.cellOf(pid); if (!c || c.state !== "settled") return;
  clearTimeout(ganttT); ganttT = setTimeout(() => { if (!pressed && !document.activeElement.matches("input, textarea, select") && !document.querySelector(".modal")) { const y = scrollY; route(); scrollTo(0, y); } }, 500); });
// progress from PULSE on this device: taken in on opening and as it arrives
const progress = () => { const r = takeProgress(); if (r.n) toast(`${r.n} progress record${r.n === 1 ? "" : "s"} from PULSE taken in`); if (r.missed && !progress.told) { progress.told = true; toast(`${r.missed} progress record${r.missed === 1 ? "" : "s"} from PULSE matched no activity`); } };
progress(); addEventListener("storage", e => { if (e.key === "taskiap.progress.inbox" && e.newValue) progress(); });
// the search (Ctrl K) is also a command bar: what the buttons do, for keyboards, and for what basic mode keeps out of sight
const here = () => appById[location.hash.split("/")[1] || "home"] || appById.home;
paletteActions.push(
  { label: "Switch to expert mode", sub: "every app and every control", when: () => !expert(), run: () => setMode("expert") },
  { label: "Switch to basic mode", sub: "the apps most days need", when: () => expert(), run: () => setMode("basic") },
  { label: "Light or dark", sub: "switch the look", run: () => $("#theme").click() },
  { label: "New record here", sub: "in the list on screen", when: () => { const a = here(); return !!(a.data && a.fields && !a.special && !a.paste); }, run: () => edit(here()) },
  { label: "This page's code", sub: "in the source code viewer", run: () => { const l = document.querySelector(".pagecode"); window.open(l ? l.href : "../source/", "source"); } },
  { label: "How CORE works", sub: "the help", run: () => help() },
  { label: "The forecast", sub: "every project's finish and cost as a range", run: () => { location.hash = "#/forecast"; } },
  { label: "What waiting costs", sub: "the cost of not acting", run: () => { location.hash = "#/chase"; } },
  { label: "Show the welcome again", sub: "on Home", run: () => { delete prefs.welcomed; savePrefs(); location.hash = "#/home"; route(); } });
// SQLite in memory (no private file system, as in a private window): said on every page until dismissed for the session;
// why (from the store) only in its tooltip, on this screen
if (!Store.lasting && !(() => { try { return sessionStorage.getItem("taskiap.nopersist.seen"); } catch (e) { return null; } })()) {
  const n = document.createElement("div"); n.className = "demo nopersist"; n.setAttribute("role", "status"); n.title = `SQLite keeps CORE's records in memory here: ${Store.why}`;
  n.innerHTML = `<span>Your current browser setup lacks persistence and coordination between tabs. Ensure you save backups often. This may be caused by private browsing mode.</span><button class="btn small" type="button" data-backup>Save a backup</button><button class="linkish" type="button" data-x>Dismiss</button>`;
  n.onclick = e => { if (e.target.closest("[data-backup]")) import("./sqlapp.js").then(m => m.exportDb()); if (e.target.closest("[data-x]")) { n.remove(); try { sessionStorage.setItem("taskiap.nopersist.seen", "1"); } catch (x) {} } };
  $("header.top").after(n); }
// the forecast starts once the page has drawn, so the first screen isn't waiting on it
(window.requestIdleCallback || (f => setTimeout(f, 200)))(() => FC.start(), { timeout: 1500 });
// a part of CORE that fails to load says so, once, and the rest carries on
// Only a CORE script that failed counts; the browser's harmless ResizeObserver notice (Safari reports it against the page) doesn't
addEventListener("error", e => { if (!e.filename || !/workspace\/[^#?]*\.js(\?|$)/.test(e.filename) || /ResizeObserver/.test(e.message || "") || document.querySelector(".coreerr")) return; const n = document.createElement("div"); n.className = "coreerr"; n.setAttribute("role", "alert");
  n.innerHTML = `<b>Part of CORE didn't load</b> (${esc(String(e.filename).split("/").pop())}): ${esc(String(e.message || "an error").replace(/\.+$/, ""))}. The rest still works; reloading may fix it. <button class="linkish" type="button">Dismiss</button>`; n.querySelector("button").onclick = () => n.remove(); document.body.appendChild(n); });
addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); commandBar(); return; }
  if (e.key === "Escape") { const m = document.querySelector(".modal"); if (m) { m.remove(); return; } const d = $("#drawer"); if (d && !d.hidden) closeDrawer(); }
  if (e.key === "Enter" && e.target.matches("tr[data-id], .card[data-id]")) e.target.click();
  if (e.key === "?" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !document.querySelector(".modal")) { e.preventDefault(); help(); return; }
  if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { const s = document.querySelector(".toolbar input[type=search]"); if (s) { e.preventDefault(); s.focus(); } }
});
// Plan it: the project in view (or the site offices) goes to TaskIAP Interactive Planning, straight from TaskIAP's schedule
document.addEventListener("click", async e => { const b = e.target.closest("[data-planit]"); if (!b) return; e.preventDefault(); e.stopPropagation();
  const kind = b.dataset.kind || "schedule", has = kind === "awp" ? id => db.wbs.some(w => w.type === "CWA" && w.id && (w.parent || "").startsWith(id + ".")) : id => db.activities.some(a => a.project === id);
  const want = b.dataset.planit || (db.projects.some(p => p.id === ctx.project) && has(ctx.project) ? ctx.project : "riverside-tower-site-offices");
  if (!(await openRoom(want, kind))) toast(kind === "awp" ? "That project has no work areas to plan yet" : "That project has no activities to plan yet"); }, true);
// the schedule's changes made in Xtrůd or TaskIAP Interactive Planning, taken in on opening and as they happen
{ const n = takeScheduleChanges(); if (n) setTimeout(() => toast(`${n} schedule change${n === 1 ? "" : "s"} from Xtrůd or TaskIAP Interactive Planning taken in`), 300); }
addEventListener("storage", e => { if (e.key === "taskiap.schedule.edits" && e.newValue) { const n = takeScheduleChanges(); if (n) { route(); toast(`${n} schedule change${n === 1 ? "" : "s"} from Xtrůd or TaskIAP Interactive Planning taken in`); } } });
// what Xtrůd's model says now: on opening, and whenever it changes in another tab
{ const n = fromXtrud(); route(); if (n) toast(`${n} change${n === 1 ? "" : "s"} from Xtrůd's model brought in`); }
addEventListener("storage", e => { if (e.key === "taskiap.fromXtrud") { const n = fromXtrud(); if (n) { route(); toast(`${n} change${n === 1 ? "" : "s"} from Xtrůd's model brought in`); } } });
