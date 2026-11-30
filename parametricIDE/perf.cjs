// Xtrůd's performance check. Run it before each push (serve the repository root on port 8890 first):
//   NODE_PATH=/opt/node22/lib/node_modules node parametricIDE/perf.cjs
// It times the page and the heavy work, adds the run to perf/history.json, and compares it with the median of the last
// five runs: anything more than 25% (and 30 ms) slower is called out. The numbers come from headless Chromium drawing
// in software, so they are for comparing runs here with each other, not for what a phone or a desktop will feel.
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path"), { execSync } = require("child_process");
const BASE = process.env.PIDE_URL || "http://localhost:8890/parametricIDE/";
const HISTORY = path.join(__dirname, "perf", "history.json");
const MODELS = ["tysbyke", "house", "fourplex", "rack", "arm", "turbine", "gearbox", "hinge", "bracket", "pulley", "piston", "blank"];
const median = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };

(async () => {
  const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-precise-memory-info", "--js-flags=--expose-gc"] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => { try { localStorage.setItem("pide.seen.new", JSON.stringify("2026-11-30b")); if (!localStorage.getItem("pide.look")) localStorage.setItem("pide.look", JSON.stringify({ finish: "cad", light: "studio", backdrop: "studio", shadow: false })); } catch (e) {} });   // the What's-new card would sit over the controls
  const errors = []; page.on("pageerror", e => errors.push(e.message));
  const m = {};

  // load: from navigation to the bike built and drawn
  let t0 = Date.now();
  await page.goto(BASE + "#tysbyke");
  await page.waitForFunction(() => window.PIDE && PIDE.ready && PIDE.model && PIDE.model.parts.length > 5, null, { timeout: 120000 });
  m["load to bike ready"] = Date.now() - t0;
  await page.evaluate(() => localStorage.clear());

  // rebuilds: each model, the median of three
  for (const id of MODELS) {
    m[`rebuild ${id}`] = await page.evaluate(async id => {
      PIDE.openDoc(id); await new Promise(r => setTimeout(r, 300));
      const times = [];
      for (let i = 0; i < 3; i++) { const t = performance.now(); PIDE.rebuild(); times.push(performance.now() - t); await new Promise(r => setTimeout(r, 50)); }
      return times.sort((a, b) => a - b)[1];
    }, id);
  }

  // one number changed on the bike (the chainring's teeth): only the cranks are built again, the other parts are kept
  m["edit one number (bike)"] = await page.evaluate(async () => {
    PIDE.openDoc("tysbyke"); await new Promise(r => setTimeout(r, 300)); const code = PIDE.code, times = [];
    for (const n of [40, 36, 42]) { const t = performance.now(); PIDE.setCode(code.replace("teeth : 38", "teeth : " + n)); times.push(performance.now() - t); await new Promise(r => setTimeout(r, 50)); }
    PIDE.setCode(code); localStorage.removeItem("pide.code.tysbyke"); return times.sort((a, b) => a - b)[1];
  });
  // drawing the bike: a frame of the viewport, a drawing sheet, a still, a short clip
  await page.evaluate(async () => { PIDE.openDoc("tysbyke"); await new Promise(r => setTimeout(r, 300)); });
  // a frame: drawing is queued, so each one reads back a pixel to wait for it to finish
  m["frame (bike)"] = await page.evaluate(() => {
    const v = PIDE.view, gl = v.renderer.getContext(), px = new Uint8Array(4), frame = () => { v.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
    frame(); const t = performance.now(); for (let i = 0; i < 20; i++) frame(); return (performance.now() - t) / 20;
  });
  m["drawing sheet (bike)"] = await page.evaluate(async () => {
    const { buildDrawing } = await import("./drawing.js"), t = performance.now();
    await buildDrawing(PIDE.view, PIDE.model, { title: "Perf", file: "perf.sp", date: "", dwgNo: "P", colorOf: () => "#888" });
    return performance.now() - t;
  });
  m["still 640×360, 8 passes"] = await page.evaluate(async () => { const t = performance.now(); await PIDE.view.still({ w: 640, h: 360, samples: 8 }); return performance.now() - t; });
  m["clip 1 s 320×180 mp4"] = await page.evaluate(async () => { const t = performance.now(); await PIDE.view.clip({ w: 320, h: 180, seconds: 1, fps: 30, format: "mp4" }); return performance.now() - t; });
  // memory after a collection, so the number is what is held and not what happens to be waiting to be freed
  m["js heap MB"] = await page.evaluate(async () => { if (window.gc) { gc(); await new Promise(r => setTimeout(r, 200)); gc(); } return performance.memory ? performance.memory.usedJSHeapSize / 1048576 : NaN; });
  await browser.close();

  // ---- the record and the comparison
  for (const k in m) m[k] = Math.round(m[k] * 10) / 10;
  let commit = ""; try { commit = execSync("git rev-parse --short HEAD", { cwd: __dirname }).toString().trim(); } catch (e) {}
  const history = fs.existsSync(HISTORY) ? JSON.parse(fs.readFileSync(HISTORY, "utf8")) : [];
  const recent = history.slice(-5);
  const rows = [], slower = [];
  for (const [k, v] of Object.entries(m)) {
    const before = median(recent.map(r => r.metrics[k]).filter(x => typeof x === "number"));
    const change = isFinite(before) && before > 0 ? (v - before) / before : null;
    const flag = change !== null && change > 0.25 && v - before > 30 && k !== "js heap MB" ? "  SLOWER" : change !== null && change < -0.2 ? "  faster" : "";
    if (flag === "  SLOWER") slower.push(k);
    rows.push(`${k.padEnd(26)} ${String(v).padStart(9)}${isFinite(before) ? "   was " + String(before).padStart(9) + "   " + (change >= 0 ? "+" : "") + Math.round(change * 100) + "%" : ""}${flag}`);
  }
  console.log(`Xtrůd performance, ${new Date().toISOString().slice(0, 16)}, ${commit || "uncommitted"} (ms unless noted; compared with the median of the last ${recent.length} run${recent.length === 1 ? "" : "s"})`);
  console.log(rows.join("\n"));
  if (errors.length) console.log("page errors:", errors);
  console.log(slower.length ? `\n${slower.length} slower than usual: ${slower.join(", ")}` : "\nnothing slower than usual");
  history.push({ date: new Date().toISOString(), commit, env: "headless Chromium, software GL", metrics: m });
  fs.mkdirSync(path.dirname(HISTORY), { recursive: true });
  fs.writeFileSync(HISTORY, JSON.stringify(history.slice(-200), null, 1) + "\n");
})().catch(e => { console.error(e); process.exit(1); });
