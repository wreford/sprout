// 3D charts, in 2.0 (1.0's workspace/#/charts3d): numbers from what's in view as bars in 3D, one block for each value,
// its height its value, on a base plate; the table under it is the exact data. The tables are 1.0's (DATASETS in
// workspace/chart3d.js, copied: that file loads 1.0's core) worked out from 1.0's own records in the shared store, and
// the bars are laid out as its chartBoxes lays them out. 1.0 has Xtrůd build and render them; 2.0 runs no Xtrůd language,
// so three.js (parametricIDE/vendor, MIT) draws the same blocks here, and they turn with a drag.
// Read-only, as 1.0's is. Plain JavaScript: no Sprout runs here.
import * as St from "../../engine/store.js";
import * as THREE from "../../parametricIDE/vendor/three.min.js";
import { seedRows, past } from "../../workspace/demo.js";
import { headcount, headcountMonths } from "../../workspace/data.js";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const money = v => (v < 0 ? "−$" : "$") + Math.abs(Math.round(v)).toLocaleString("en-CA");
const short$ = v => v >= 1e9 ? "$" + (v / 1e9).toFixed(2) + "B" : v >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : v >= 1e3 ? "$" + Math.round(v / 1e3) + "k" : money(v);
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"], fmonth = m => MON[+m.slice(5, 7) - 1] + m.slice(0, 4);

// ---- the records, and what's in view (1.0's core.js viewIds and chart3d.js inView, on the same records)
const db = { projects: [], portfolios: [], risks: [], requirements: [] }, KINDS = Object.keys(db);
let scope = ""; try { scope = localStorage.getItem("taskiap.workspace.project") || ""; } catch (e) {}
let set = "people"; try { set = new URLSearchParams(location.search).get("set") || set; } catch (e) {}
const isPortfolio = id => db.portfolios.some(p => p.id === id);
const viewIds = () => { const c = scope, ps = c === "ALL" ? db.projects : isPortfolio(c) ? db.projects.filter(p => p.portfolio === c) : db.projects.filter(p => p.id === c); return new Set(ps.flatMap(p => [p.id, ...db.projects.filter(q => q.host === p.id).map(q => q.id)])); };
const inView = () => { const ids = viewIds(); return db.projects.filter(p => ids.has(p.id) && (scope === "ALL" || isPortfolio(scope) || p.id === scope || p.host === scope)); };
const scopeName = () => scope === "ALL" ? "every project" : (db.projects.find(p => p.id === scope) || db.portfolios.find(p => p.id === scope) || {}).title || scope;

// (workspace/chart3d.js's COLOURS and DATASETS, as they are there)
const COLOURS = ["#5b6cff", "#0891b2", "#d97706", "#db2777", "#65a30d", "#7c3aed", "#0d9488", "#e11d48", "#475569", "#a16207", "#9333ea"];
const DATASETS = {
  people: { label: "People on site, by project and month", make() {
    const ps = inView().filter(p => (headcount[p.id] || []).some(v => v > 0));
    return { title: "People on site", unit: "people", money: false, cols: headcountMonths.map(fmonth), rows: ps.map((p, i) => ({ label: p.title, colour: COLOURS[i % COLOURS.length], values: headcount[p.id] })) }; } },
  money: { label: "Budget and forecast, by project", make() {
    const ps = inView();
    return { title: "Budget and forecast", unit: "dollars", money: true, cols: ps.map(p => p.title), rows: [{ label: "Budget", colour: "#94a3b8", values: ps.map(p => p.budget) }, { label: "Forecast", colour: "#0891b2", values: ps.map(p => p.forecast) }] }; } },
  risk: { label: "Open risk exposure, by project", make() {
    const ps = inView(), ex = p => db.risks.filter(r => r.project === p.id && r.status !== "Closed").reduce((t, r) => t + r.cost * r.p / 5, 0), keep = ps.filter(p => ex(p) > 0);
    return { title: "Open risk exposure (cost × likelihood)", unit: "dollars", money: true, cols: keep.map(p => p.title), rows: [{ label: "Exposure", colour: "#db2777", values: keep.map(ex) }] }; } },
  reqs: { label: "Requirements by project: met, open, not met", make() {
    const ps = inView().filter(p => db.requirements.some(r => r.project === p.id)), n = (p, s) => db.requirements.filter(r => r.project === p.id && r.status === s && !/^need-/.test(r.id)).length;
    return { title: "Requirements by status", unit: "requirements", money: false, cols: ps.map(p => p.title), rows: [{ label: "Met", colour: "#16a34a", values: ps.map(p => n(p, "Met")) }, { label: "Open", colour: "#d97706", values: ps.map(p => n(p, "Open")) }, { label: "Not met", colour: "#dc2626", values: ps.map(p => n(p, "Not met")) }] }; } },
};
// (workspace/chart3d.js's chartBoxes: a table as blocks, in millimetres, y up; the first is the base plate)
function chartBoxes(t) {
  const max = Math.max(1, ...t.rows.flatMap(r => r.values)), R = t.rows.length, C = t.cols.length, pitch = 1500, bar = 900, unit = 6000 / max, out = [{ x: -700, y: -120, z: -700, w: (C - 1) * pitch + bar + 1400, h: 120, d: (R - 1) * pitch + bar + 1400, colour: "#e3e6ea" }];
  t.rows.forEach((r, i) => r.values.forEach((v, j) => { if (v > 0) out.push({ x: j * pitch, y: 0, z: (R - 1 - i) * pitch, w: bar, h: v * unit, d: bar, colour: r.colour, row: i, col: j, v }); }));
  return out;
}

// ---- the picture: three.js, the blocks lit from above, turned with a drag (or the arrow keys)
let view = null;
const css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
function label(text, colour, size) {   // a word floating in the scene, always facing the camera
  const c = document.createElement("canvas"), g = c.getContext("2d"), px = 64; g.font = `600 ${px}px system-ui, sans-serif`;
  c.width = Math.ceil(g.measureText(text).width) + 16; c.height = px + 20; g.font = `600 ${px}px system-ui, sans-serif`; g.fillStyle = colour; g.textBaseline = "middle"; g.fillText(text, 8, c.height / 2);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true })); s.scale.set(size * c.width / c.height, size, 1); s.renderOrder = 2; return s;
}
function picture(t, host) {
  if (view) { view.dispose(); view = null; }
  const boxes = chartBoxes(t), R = t.rows.length, C = t.cols.length, pitch = 1.5, bar = 0.9, fg = css("--fg") || "#1d1c1a";
  let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { host.innerHTML = `<p class="c-mut">This browser can't draw in 3D (no WebGL). The table below has every value.</p>`; return; }
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.innerHTML = ""; host.appendChild(renderer.domElement); renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute("role", "img"); renderer.domElement.setAttribute("aria-label", `3D bar chart of ${t.title.toLowerCase()}: ${t.rows.map(r => r.label).join(", ")} across ${t.cols.join(", ")}. Drag or use the arrow keys to turn it. The exact values are in the table below.`);
  const scene = new THREE.Scene(), geo = new THREE.BoxGeometry(1, 1, 1);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 1.6)); const sun = new THREE.DirectionalLight(0xffffff, 1.8); sun.position.set(-4, 10, 6); scene.add(sun);
  for (const b of boxes) { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: new THREE.Color(b.row == null ? css("--soft") || b.colour : b.colour) }));   // the plate takes the theme, so the words on it read
    m.scale.set(b.w / 1000, Math.max(b.h, 1) / 1000, b.d / 1000); m.position.set((b.x + b.w / 2) / 1000, (b.y + b.h / 2) / 1000, (b.z + b.d / 2) / 1000); scene.add(m);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.15 })); m.add(e); }
  // the words, as 1.0's model has them: each column's name in front of the first row, each row's name at its end
  const short = s => String(s).length > 22 ? String(s).slice(0, 21) + "…" : String(s);
  t.cols.forEach((c, j) => { const s = label(short(c), fg, C > 8 ? 0.5 : 0.6); s.center.set(1, 0.5); s.position.set(j * pitch + bar / 2, 0.05, (R - 1) * pitch + bar + 0.4); scene.add(s); });
  t.rows.forEach((r, i) => { const s = label(short(r.label), r.colour, 0.55); s.center.set(0, 0.5); s.position.set((C - 1) * pitch + bar + 0.4, 0.05, (R - 1 - i) * pitch + bar / 2); scene.add(s); });
  const centre = new THREE.Vector3(((C - 1) * pitch + bar) / 2, 1.6, ((R - 1) * pitch + bar) / 2), span = Math.max((C - 1) * pitch + bar, (R - 1) * pitch + bar, 6);
  const cam = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 500); let yaw = -0.62, tilt = 0.5;
  const draw = () => { const r = span * (cam.aspect < 1.5 ? 1.9 : 2.3); cam.position.set(centre.x + r * Math.sin(yaw) * Math.cos(tilt), centre.y + r * Math.sin(tilt), centre.z + r * Math.cos(yaw) * Math.cos(tilt)); cam.lookAt(centre); renderer.render(scene, cam); };
  const fit = () => { const w = host.clientWidth || 600, h = Math.round(Math.min(w * (w < 600 ? 0.8 : 9 / 16), innerHeight * 0.62)); renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); draw(); };
  const ro = new ResizeObserver(fit); ro.observe(host); fit();
  let drag = null; const el = renderer.domElement; el.style.touchAction = "none";
  el.onpointerdown = e => { drag = [e.clientX, e.clientY, yaw, tilt]; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => { if (!drag) return; yaw = drag[2] - (e.clientX - drag[0]) / 180; tilt = Math.min(1.45, Math.max(0.05, drag[3] + (e.clientY - drag[1]) / 180)); draw(); };
  el.onpointerup = el.onpointercancel = () => { drag = null; };
  el.onkeydown = e => { const k = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[e.key]; if (!k) return; e.preventDefault(); yaw += k[0]; tilt = Math.min(1.45, Math.max(0.05, tilt + k[1])); draw(); };
  view = { save: () => { draw(); return el.toDataURL("image/png"); }, dispose: () => { ro.disconnect(); scene.traverse(o => { if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); geo.dispose(); renderer.dispose(); } };
}

function draw() {
  const t = DATASETS[set].make(), fmt = v => t.money ? short$(v) : String(v), empty = !t.rows.length || !t.cols.length;
  const opts = `<option value="ALL"${scope === "ALL" ? " selected" : ""}>Every portfolio</option>` + db.portfolios.map(pf => `<optgroup label="${esc(pf.title)}"><option value="${esc(pf.id)}"${scope === pf.id ? " selected" : ""}>${esc(pf.title)}: the whole portfolio</option>${db.projects.filter(p => p.portfolio === pf.id).map(p => `<option value="${esc(p.id)}"${scope === p.id ? " selected" : ""}>${esc(p.title)}</option>`).join("")}</optgroup>`).join("");
  $("#app").innerHTML = `<h1>3D charts</h1>
    <p class="c-lede">Numbers from what's in view as bars in 3D, one for each value, its height its value. Drag to turn it. The table under it is the exact data; the picture is for looking, not for reading values off.</p>
    <div class="c-find"><label><span>For</span> <select name="scope">${opts}</select></label><select name="set" aria-label="Numbers to chart">${Object.entries(DATASETS).map(([k, d]) => `<option value="${k}"${k === set ? " selected" : ""}>${esc(d.label)}</option>`).join("")}</select></div>
    ${empty ? `<p class="c-mut">Nothing to chart for ${esc(scopeName())}.</p>` : `<figure class="c-fig"><div class="c-view"></div>
      <figcaption><b>${esc(t.title)}</b>, ${esc(scopeName())} · ${t.cols.length > 1 ? `columns from ${esc(t.cols[0])} on the left to ${esc(t.cols[t.cols.length - 1])} on the right` : esc(t.cols[0])} · ${t.rows.length > 1 ? "rows, nearest first:" : ""} ${t.rows.map(r => `<span class="c-key"><i style="background:${r.colour}"></i>${esc(r.label)}</span>`).join(" ")}</figcaption></figure>
      <p><button class="v-button" data-save>Save the picture</button> <a class="v-button" href="/workspace/#/charts3d">Build it in Xtrůd, in 1.0</a></p>
      <div class="c-tablewrap"><table class="c-table"><thead><tr><th></th>${t.cols.map(c => `<th class="n">${esc(c)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r => `<tr><td><span class="c-key"><i style="background:${r.colour}"></i>${esc(r.label)}</span></td>${r.values.map(v => `<td class="n">${fmt(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`}`;
  $("#app").dataset.figures = `set=${set};rows=${t.rows.length};cols=${t.cols.length};bars=${t.rows.reduce((n, r) => n + r.values.filter(v => v > 0).length, 0)}`;
  if (view) { view.dispose(); view = null; }
  if (!empty) picture(t, $(".c-view"));
}

$("#app").addEventListener("change", e => { const n = e.target.name;
  if (n === "scope") { scope = e.target.value; try { localStorage.setItem("taskiap.workspace.project", scope); } catch (er) {} draw(); }
  if (n === "set") { set = e.target.value; draw(); } });
$("#app").addEventListener("click", e => { if (!e.target.closest("[data-save]") || !view) return; const a = document.createElement("a"); a.href = view.save(); a.download = `taskiap-3d-${set}.png`; a.click(); });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => draw());   // the words take the theme's colour

// 1.0's records, read from the shared store (the demonstration seeded once, as 2.0's host does, where nothing is kept yet)
async function read() {
  if (!(await St.query("select 1 from records where kind = 'meta' limit 1")).length) { const rows = seedRows({}); St.seed(rows, past(rows)); await St.idle(); }
  const rows = await St.query(`select kind, data from records where kind in (${KINDS.map(k => `'${k}'`).join(", ")})`);
  for (const k of KINDS) db[k] = []; for (const r of rows) db[r.kind].push(JSON.parse(r.data));
  if (!DATASETS[set]) set = "people";
  if (!(scope === "ALL" || isPortfolio(scope) || db.projects.some(p => p.id === scope))) scope = "ALL";
}
St.heard(kinds => { if (kinds.some(k => KINDS.includes(k))) read().then(draw); });   // a record changed in another tab
read().then(draw, e => { $("#app").innerHTML = `<h1>3D charts</h1><p class="c-bad">The store didn't open: ${esc(e.message || e)}</p>`; });
