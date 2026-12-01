// Experimental: 3D charts made in Xtrůd. A table of numbers from the workspace becomes Sprout code, one part for each
// bar, its height its value; Xtrůd builds that model in a hidden frame on this same site and renders a picture of it.
// The picture is generated each time from the data in view; the model can be opened in Xtrůd and changed like any other.
import * as D from "./data.js";
import { db, esc, short$, ctx, inProject, isPortfolio, viewIds, fmonth } from "./core.js";

const COLOURS = ["#5b6cff", "#0891b2", "#d97706", "#db2777", "#65a30d", "#7c3aed", "#0d9488", "#e11d48", "#475569", "#a16207", "#9333ea"];
const inView = () => { const ids = viewIds(); return db.projects.filter(p => ids.has(p.id) && (ctx.project === "ALL" || isPortfolio(ctx.project) || p.id === ctx.project || p.host === ctx.project)); };
const monthName = m => fmonth(m);

// the tables a chart can be made from, each worked out from what's in view now
export const DATASETS = {
  people: { label: "People on site, by project and month", make() {
    const ps = inView().filter(p => (D.headcount[p.id] || []).some(v => v > 0)), months = D.headcountMonths;
    return { title: "People on site", unit: "people", money: false, cols: months.map(monthName), rows: ps.map((p, i) => ({ label: p.title, colour: COLOURS[i % COLOURS.length], values: D.headcount[p.id] })) }; } },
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

// the table as Sprout: values as numbers you can drag, one part per bar, set out on a grid on a base plate.
// Money is charted in thousands or millions so the numbers stay readable in the code.
export function sprout(t) {
  const max = Math.max(1, ...t.rows.flatMap(r => r.values)), div = t.money ? (max >= 5e6 ? 1e6 : 1e3) : 1, per = t.money ? (div === 1e6 ? "$ million" : "$ thousand") : t.unit.replace(/s$/, "");
  const top = max / div, unit = +(6000 / top).toPrecision(2), R = t.rows.length, C = t.cols.length, q = s => String(s).replace(/"/g, "'");
  const L = [`-- Experimental: a 3D chart made in Xtrůd from the TaskIAP workspace (fictional demo data).`, `-- ${t.title}. Each bar is a part; its height is its value times unit. Drag a value and its bar follows.`,
    `-- Columns, left to right: ${t.cols.join(", ")}.`, `-- Rows, front to back: ${t.rows.map(r => r.label).join(", ")}.`,
    `unit : ${unit}${" ".repeat(Math.max(1, 18 - String(unit).length))}-- millimetres of bar for each ${per}`, `bar-size : 900`, `pitch : 1500               -- from one bar to the next`];
  t.rows.forEach((r, i) => r.values.forEach((v, j) => { if (v > 0) L.push(`v-${i + 1}-${j + 1} : ${+(v / div).toFixed(2)}${" ".repeat(8)}-- ${q(r.label)}, ${q(t.cols[j])}`); }));
  L.push(`plate : part "Base"`, `  colour : #e3e6ea`, `  body : block [[-700, -120, -700], [${C - 1} * pitch + bar-size + 700, 0, ${R - 1} * pitch + bar-size + 700]]`);
  t.rows.forEach((r, i) => r.values.forEach((v, j) => { if (v > 0) L.push(`bar-${i + 1}-${j + 1} : part "${q(r.label)}, ${q(t.cols[j])}: ${t.money ? short$(v) : v + " " + t.unit}"`, `  colour : ${r.colour}`, `  body : block [[0, 0, 0], [bar-size, v-${i + 1}-${j + 1} * unit, bar-size]]`); }));
  L.push("", `chart : assembly "${q(t.title)}"`, `  base : add plate`, `  grounded : fixed base`);
  t.rows.forEach((r, i) => r.values.forEach((v, j) => { if (v > 0) L.push(`  b-${i + 1}-${j + 1} : add bar-${i + 1}-${j + 1}`, `  b-${i + 1}-${j + 1}-at : set-out [b-${i + 1}-${j + 1}, [${j} * pitch, 0, ${R - 1 - i} * pitch]]`); }));
  // floating words: the title over the back, each column's name in front of the first row, each row's name at its end
  const short = s => q(String(s).length > 22 ? String(s).slice(0, 21) + "…" : s);
  L.push(`  title : label ["${q(t.title)}", [${(C - 1) / 2} * pitch + (bar-size / 2), 6800, 0], size : 520, anchor : "bottom"]`);
  t.cols.forEach((c, j) => L.push(`  column-${j + 1} : label ["${short(c)}", [${j} * pitch + (bar-size / 2), 0, ${R - 1} * pitch + bar-size + 500], size : ${C > 8 ? 240 : 300}, anchor : "top"]`));
  t.rows.forEach((r, i) => L.push(`  row-${i + 1} : label ["${short(r.label)}", [${C - 1} * pitch + bar-size + 400, 0, ${R - 1 - i} * pitch + (bar-size / 2)], size : 260, colour : ${r.colour}, anchor : "left"]`));
  return L.join("\n") + "\n";
}

// the picture: Xtrůd, in a hidden frame, builds the code and renders it. The frame is kept for the next chart.
let frame = null;
const cache = new Map(), sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(test, ms = 60000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (test()) return true; } catch (e) {} await sleep(150); } throw new Error("Xtrůd took too long"); }
// ---- the picture drawn here, without Xtrůd: the same blocks in an isometric view on a plain canvas. A phone gets this
// one (a phone's browser may not let a hidden Xtrůd render at all), and so does any browser where Xtrůd is too slow.
// boxes: [{ x, y, z, w, h, d, colour }] in millimetres, y up; labels: [{ text, x, y, z, size }]
export async function drawn(boxes, { dark = false, labels = [], w = 1600, h = 900 } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), cs = Math.cos(Math.PI / 6), sn = Math.sin(Math.PI / 6);
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, dark ? "#1b1e24" : "#ffffff"); bg.addColorStop(1, dark ? "#2a2f38" : "#eef1f4"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (!boxes.length) return new Promise(r => c.toBlob(b => r(URL.createObjectURL(b))));
  const P = (x, y, z) => [(x - z) * cs, (x + z) * sn - y], pts = boxes.flatMap(b => [P(b.x, b.y, b.z), P(b.x + b.w, b.y, b.z), P(b.x, b.y, b.z + b.d), P(b.x + b.w, b.y + b.h, b.z + b.d), P(b.x, b.y + b.h, b.z), P(b.x + b.w, b.y + b.h, b.z)]);
  const x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1])), s = Math.min(w * 0.84 / (x1 - x0), h * 0.78 / (y1 - y0));
  const S = (x, y, z) => { const [a, b] = P(x, y, z); return [w / 2 + (a - (x0 + x1) / 2) * s, h * 0.53 + (b - (y0 + y1) / 2) * s]; };
  const shade = (hex, k) => { const n = parseInt(String(hex || "#9aa5b1").replace("#", "").padEnd(6, "0").slice(0, 6), 16); return `rgb(${Math.round(((n >> 16) & 255) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round((n & 255) * k)})`; };
  const flat = b => b.y <= 0 && b.h <= 400 && b.w * b.d > 5e7;
  const order = boxes.slice().sort((a, b) => flat(b) - flat(a) || (a.x + a.w / 2 + a.z + a.d / 2) - (b.x + b.w / 2 + b.z + b.d / 2) || a.y - b.y);
  const face = (q, col) => { g.fillStyle = col; g.beginPath(); q.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.fill(); g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = 1; g.stroke(); };
  for (const b of order) { const { x, y, z } = b, X = x + b.w, Y = y + b.h, Z = z + b.d;
    face([S(X, y, z), S(X, y, Z), S(X, Y, Z), S(X, Y, z)], shade(b.colour, 0.78)); face([S(x, y, Z), S(X, y, Z), S(X, Y, Z), S(x, Y, Z)], shade(b.colour, 0.62)); face([S(x, Y, z), S(X, Y, z), S(X, Y, Z), S(x, Y, Z)], shade(b.colour, 1)); }
  g.textAlign = "center"; g.fillStyle = dark ? "#eef0f3" : "#1c1f24";
  for (const l of labels) { const [lx, ly] = S(l.x, l.y, l.z); g.font = `600 ${Math.max(12, Math.min(34, (l.size || 400) * s))}px Helvetica, Arial, sans-serif`; g.fillText(l.text, lx, ly); }
  return new Promise(r => c.toBlob(b => r(URL.createObjectURL(b)), "image/png"));
}
// a table as blocks, laid out as sprout() lays it out
export function chartBoxes(t) {
  const max = Math.max(1, ...t.rows.flatMap(r => r.values)), R = t.rows.length, C = t.cols.length, pitch = 1500, bar = 900, unit = 6000 / max, out = [{ x: -700, y: -120, z: -700, w: (C - 1) * pitch + bar + 1400, h: 120, d: (R - 1) * pitch + bar + 1400, colour: "#e3e6ea" }];
  t.rows.forEach((r, i) => r.values.forEach((v, j) => { if (v > 0) out.push({ x: j * pitch, y: 0, z: (R - 1 - i) * pitch, w: bar, h: v * unit, d: bar, colour: r.colour }); }));
  return { boxes: out, labels: [{ text: t.title, x: (C - 1) * pitch / 2 + bar / 2, y: 6900, z: 0, size: 520 }] };
}
const onPhone = () => matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 700;
export async function picture(code, { dark = false, said = () => {}, boxes = null, labels = [] } = {}) {
  const key = (dark ? "d" : "l") + code; if (cache.has(key)) return cache.get(key);
  if (boxes && onPhone()) { const url = await drawn(boxes, { dark, labels, w: 1200, h: 675 }); cache.set(key, url); return url; }
  if (!boxes) return viaXtrud(code, { dark, said, key });
  try { return await Promise.race([viaXtrud(code, { dark, said, key }), sleep(25000).then(() => { throw new Error("slow"); })]); }
  catch (e) { said(""); const url = await drawn(boxes, { dark, labels }); cache.set(key, url); return url; }
}
async function viaXtrud(code, { dark, said, key }) {
  try { localStorage.setItem("pide.chart", JSON.stringify({ code, at: Date.now() })); } catch (e) {}
  if (!frame) { said("Starting Xtrůd…"); frame = document.createElement("iframe"); frame.src = "../parametricIDE/?render#chart"; frame.title = "Xtrůd, building the chart"; frame.setAttribute("aria-hidden", "true"); frame.tabIndex = -1;
    // in the viewport but unseen: a browser that pauses frames out of sight (an iPhone does) still runs this one
    frame.style.cssText = "position:fixed;left:0;top:0;width:600px;height:400px;border:0;opacity:0;pointer-events:none;z-index:-1"; document.body.appendChild(frame); }
  const W = () => frame.contentWindow, P = () => W().PIDE;
  await until(() => P() && P().ready && P().model);
  said("Xtrůd is building the model…");
  if (P().code !== code) await P().setCode(code);
  await until(() => P().built && P().model && P().code === code);
  if (P().broken) throw new Error("The chart's code didn't build: " + (P().broken.message || P().broken));
  said("Rendering the picture…"); P().view.view("iso"); await sleep(900);
  // a phone gets a smaller picture with fewer samples: the same image, within its memory, in seconds rather than minutes
  const phone = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 700;
  const blob = await Promise.race([P().view.still({ w: phone ? 1200 : 1600, h: phone ? 675 : 900, samples: phone ? 8 : 16, backdrop: dark ? "dark" : "white", vignette: false }),
    sleep(90000).then(() => { throw new Error("The picture took too long in this browser. Open it in Xtrůd instead."); })]);
  const url = URL.createObjectURL(blob); cache.set(key, url); return url;
}
// the model itself, opened in Xtrůd to change
export function openInXtrud(code) { try { localStorage.setItem("pide.chart", JSON.stringify({ code, at: Date.now() })); } catch (e) {} open("../parametricIDE/#chart", "xtrud"); }
