// Xtrůd, set out your way: which buttons sit in the top bar (the rest wait in ⋯), which screens show and in what order,
// which tools the viewport's toolbar has, when the CAD ribbon shows, and the design tree and status bar. Presets for a
// simple start, the standard set, and everything. Kept in this browser (pide.ui).
export const TOP = [["bNew", "New"], ["bPlan", "Plan together"], ["bShare", "Share"], ["bExport", "Export"], ["bTour", "Walkthrough"], ["bDraw", "Drawing"], ["bImport", "Import"], ["bRebuild", "Rebuild"], ["bRevert", "Revert"], ["bHelp", "Help"]];
export const SCREEN_IDS = ["work", "schedule", "cost", "site", "reqs", "owners"];
const hudKey = b => b.id || "view-" + b.dataset.view;
const hudLabel = b => (b.title || b.textContent || hudKey(b)).replace(/\s*\(.*?\)\s*/g, " ").split(":")[0].trim();
export const hudButtons = () => [...document.querySelectorAll("#hud > button")].filter(b => !b.classList.contains("phone")).map(b => [hudKey(b), hudLabel(b)]);

export const PRESETS = {
  simple: { label: "Simple", note: "a few buttons, three screens, the main view tools", top: ["bNew", "bPlan", "bShare"], screens: ["work", "schedule", "cost"], hudOff: ["view-front", "view-top", "view-right", "vLook", "vSite", "vPlay"], ribbon: "design", tree: false, status: true },
  standard: { label: "Standard", note: "as it comes", top: ["bNew", "bPlan", "bShare", "bExport"], screens: SCREEN_IDS, hudOff: [], ribbon: "design", tree: true, status: true },
  everything: { label: "Everything", note: "every button out, the ribbon on every screen", top: TOP.map(t => t[0]), screens: SCREEN_IDS, hudOff: [], ribbon: "always", tree: true, status: true },
};
export function normalize(u) {
  const s = PRESETS.standard, o = { ...s, ...(u && typeof u === "object" ? u : {}) };
  o.top = (Array.isArray(o.top) ? o.top : s.top).filter((k, i, a) => TOP.some(t => t[0] === k) && a.indexOf(k) === i);
  o.screens = (Array.isArray(o.screens) ? o.screens : s.screens).filter((k, i, a) => SCREEN_IDS.includes(k) && a.indexOf(k) === i); if (!o.screens.includes("work")) o.screens.unshift("work");   // Design is always there
  o.hudOff = (Array.isArray(o.hudOff) ? o.hudOff : []).filter(k => k !== "vFit");   // zoom to fit stays
  o.ribbon = ["design", "always", "off"].includes(o.ribbon) ? o.ribbon : "design"; o.tree = o.tree !== false; o.status = o.status !== false;
  const same = (a, b, sort) => JSON.stringify(sort ? [...a].sort() : a) === JSON.stringify(sort ? [...b].sort() : b);
  o.preset = Object.keys(PRESETS).find(k => { const p = PRESETS[k]; return same(p.top, o.top) && same(p.screens, o.screens) && same(p.hudOff, o.hudOff, true) && p.ribbon === o.ribbon && p.tree === o.tree && p.status === o.status; }) || "custom";
  delete o.label; delete o.note; return o;
}

// put the page as the settings say
export function apply(u) {
  const tools = document.querySelector("#top .tools"), more = tools && tools.querySelector(".more"), btnMore = document.getElementById("bMore");
  if (tools && more && btnMore) {
    for (const k of u.top) { const b = document.getElementById(k); if (b) tools.insertBefore(b, btnMore); }
    for (const [k] of TOP) if (!u.top.includes(k)) { const b = document.getElementById(k); if (b && b.parentElement !== more) more.appendChild(b); }
    for (const b of document.querySelectorAll("#moreMenu [data-for]")) b.classList.toggle("inbar", u.top.includes(b.dataset.for));
  }
  const off = new Set(u.hudOff); for (const b of document.querySelectorAll("#hud > button")) b.classList.toggle("uioff", off.has(hudKey(b)));
  const body = document.body; body.classList.toggle("ribbon-always", u.ribbon === "always"); body.classList.toggle("ribbon-off", u.ribbon === "off");
  body.classList.toggle("tree-off", !u.tree); body.classList.toggle("status-off", !u.status);
}

// the panel
export function sheetHTML(u, esc) {
  const row = (label, body) => `<div class="cu-row"><b>${label}</b><div>${body}</div></div>`, chk = (attr, on, text, title = "") => `<label class="cu-chk"${title ? ` title="${esc(title)}"` : ""}><input type="checkbox" ${attr}${on ? " checked" : ""}> ${esc(text)}</label>`;
  const scr = { work: "Design", schedule: "Schedule", cost: "Cost", site: "Site", reqs: "Requirements", owners: "Owners" }, order = [...u.screens, ...SCREEN_IDS.filter(k => !u.screens.includes(k))];
  return `<div class="cu-head"><h2>Customize Xtrůd</h2><button class="cu-x" data-cu="close" aria-label="Close">✕</button></div>
    <p class="cu-presets">${Object.entries(PRESETS).map(([k, p]) => `<button class="${u.preset === k ? "on" : ""}" aria-pressed="${u.preset === k}" data-cu-preset="${k}" title="${esc(p.note)}">${p.label}</button>`).join("")}${u.preset === "custom" ? `<span class="cu-own">Your own</span>` : ""}</p>
    ${row("Top bar", TOP.map(([k, t]) => chk(`data-cu-top="${k}"`, u.top.includes(k), t)).join("") + `<small>The rest are in ⋯.</small>`)}
    ${row("Screens", order.map(k => `<span class="cu-scr">${chk(`data-cu-scr="${k}"`, u.screens.includes(k), scr[k])}${u.screens.includes(k) && k !== u.screens[0] ? `<button data-cu-up="${k}" title="Move left">←</button>` : ""}</span>`).join("") + `<small>Design is always there; a hidden screen still opens from Find (Ctrl+K).</small>`)}
    ${row("Viewport tools", hudButtons().map(([k, t]) => chk(`data-cu-hud="${k}"`, !u.hudOff.includes(k), t)).join(""))}
    ${row("CAD ribbon", ["design", "always", "off"].map(v => `<label class="cu-chk"><input type="radio" name="cu-ribbon" value="${v}"${u.ribbon === v ? " checked" : ""}> ${{ design: "on Design", always: "on every screen", off: "hidden (Find still has every command)" }[v]}</label>`).join(""))}
    ${row("Panels", chk("data-cu-tree", u.tree, "the design tree") + chk("data-cu-status", u.status, "the status bar"))}`;
}
// what a change in the panel does to the settings
export function change(u, el) {
  u = JSON.parse(JSON.stringify(u));
  if (el.dataset.cuTop) { const k = el.dataset.cuTop; u.top = TOP.map(t => t[0]).filter(x => x === k ? el.checked : u.top.includes(x)); }
  else if (el.dataset.cuScr) { const k = el.dataset.cuScr; u.screens = el.checked ? [...u.screens.filter(x => x !== k), k] : u.screens.filter(x => x !== k); }
  else if (el.dataset.cuHud) { const k = el.dataset.cuHud; u.hudOff = el.checked ? u.hudOff.filter(x => x !== k) : [...u.hudOff, k]; }
  else if (el.name === "cu-ribbon") u.ribbon = el.value;
  else if (el.hasAttribute("data-cu-tree")) u.tree = el.checked; else if (el.hasAttribute("data-cu-status")) u.status = el.checked;
  return normalize(u);
}
export function moveScreenUp(u, k) { u = JSON.parse(JSON.stringify(u)); const i = u.screens.indexOf(k); if (i > 0) [u.screens[i - 1], u.screens[i]] = [u.screens[i], u.screens[i - 1]]; return normalize(u); }
