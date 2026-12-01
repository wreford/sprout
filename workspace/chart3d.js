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
export async function picture(code, { dark = false, said = () => {} } = {}) {
  const key = (dark ? "d" : "l") + code; if (cache.has(key)) return cache.get(key);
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
