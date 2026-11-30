// The workspace shell: the navigation (apps in groups, each with what needs attention in it), the project switcher,
// search, and the router. #/rfi is the RFI register; #/rfi/RFI-002 the same with that record open.
import { $, esc, db, ctx, register, drawer, closeDrawer, palette, resetDemo, edited, inProject, late, statusOf, APPS, appById, GROUPS, DISCLAIMER } from "./core.js";
import { home, metrics, portfolio, wbsView, model, scopeFigure } from "./views.js";

const SPECIAL = { home, metrics, portfolio, wbs: wbsView, model };
// what needs attention in each app: the count beside its name in the navigation
const badge = a => { if (!a.data || !db[a.data]) return 0; const rs = db[a.data].filter(inProject);
  if (a.id === "requirements") return rs.filter(r => r.status === "Not met" && !/^N-/.test(r.id)).length;
  if (a.id === "risks") return rs.filter(r => r.status !== "Closed" && r.p * r.i >= 15).length;
  return rs.filter(r => late({ ...r, due: r[a.due || "due"] })).length; };
function nav() {
  const cur = (location.hash.split("/")[1] || "home");
  $("#nav").innerHTML = GROUPS.map(g => { const as = APPS.filter(a => a.group === g); return as.length ? `<div class="ng"><h4>${esc(g)}</h4>${as.map(a => { const n = badge(a); return `<a href="#/${a.id}" class="${cur === a.id ? "on" : ""}"${cur === a.id ? ' aria-current="page"' : ""}><i aria-hidden="true">${a.icon}</i><span>${esc(a.name)}</span>${n ? `<b title="${n} need attention">${n}</b>` : ""}</a>`; }).join("")}</div>` : ""; }).join("") +
    `<div class="ng"><h4>The tools</h4><a href="../parametricIDE/#compound" target="xtrud"><i>◆</i><span>Xtrůd: the model</span></a><a href="../parametricIDE/plan.html#site-offices" target="room"><i>▦</i><span>Planning room</span></a></div>`;
  $("#sidescope").innerHTML = cur === "home" || cur === "model" ? "" : scopeFigure();   // the scope stays in view; once is enough
}
function route() {
  const [, id = "home", rec] = location.hash.split("/").map(decodeURIComponent), app = appById[id] || appById.home, host = $("#main");
  document.title = `${app.name} · TaskIAP workspace (demo)`;
  nav(); $("#side").classList.remove("open");
  if (SPECIAL[app.id]) SPECIAL[app.id](host, rec); else register(app, host, rec);
  if (rec) drawer(rec); else closeDrawer();
  if (!rec) $("#main").focus({ preventScroll: true }), window.scrollTo(0, 0);
}
// the project in view: one project, or the whole portfolio
$("#project").innerHTML = `<option value="ALL">All projects</option>` + db.projects.map(p => `<option value="${p.id}">${esc(p.id)} · ${esc(p.title)}</option>`).join("");
$("#project").value = ctx.project; $("#project").onchange = e => { ctx.project = e.target.value; try { localStorage.setItem("taskiap.workspace.project", ctx.project); } catch (er) {} route(); };
$("#search").onclick = palette; $("#menu").onclick = () => $("#side").classList.toggle("open");
$("#reset").onclick = () => { if (confirm("Put the demo back as it was? Your changes in this browser go.")) resetDemo(); };
$("#reset").hidden = !edited();
$("#theme").onclick = () => { const d = document.documentElement, dark = d.dataset.theme === "dark" || (!d.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches); d.dataset.theme = dark ? "light" : "dark"; try { localStorage.setItem("taskiap.workspace.theme", d.dataset.theme); } catch (e) {} };
try { const t = localStorage.getItem("taskiap.workspace.theme"); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
$("#foot").textContent = DISCLAIMER;
addEventListener("hashchange", route);
addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette(); return; }
  if (e.key === "Escape") { const m = document.querySelector(".modal"); if (m) { m.remove(); return; } const d = $("#drawer"); if (d && !d.hidden) closeDrawer(); }
  if (e.key === "Enter" && e.target.matches("tr[data-id], .card[data-id]")) e.target.click();
  if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { const s = document.querySelector(".toolbar input[type=search]"); if (s) { e.preventDefault(); s.focus(); } }
});
route();
