// End-to-end test of parametricIDE in a real browser. Serve the repository root on port 8890, then:
//   NODE_PATH=/opt/node22/lib/node_modules node parametricIDE/test.cjs [shots-directory]
// Runs the whole walkthrough step by step (the featured model), moves the bracket's hinge, drags a number in the
// editor and slides one with its slider, exports an STL, opens every example, and fails on any page error.
const { chromium, devices } = require("playwright");
const fs = require("fs"), path = require("path");
const T = require("./test-tools.cjs"), part = T.part;
if (T.start(__filename)) return;   // runs from test-tools.cjs: --only, --list, and a reason under each failed check
const BASE = process.env.PIDE_URL || "http://localhost:8890/parametricIDE/";
const WRITE2 = `async (k, id, ch) => { const S = await import("/2/host/store.js"), [r] = await S.query("select pos, data from records where kind = ? and id = ?", [k, id]), x = r ? JSON.parse(r.data) : {}, pos = r ? r.pos : (await S.query("select coalesce(max(pos), -1) + 1 n from records where kind = ?", [k]))[0].n; await S.write([[k, id, { ...x, ...ch, id }, pos]]); return S.idle(); }`;   // another tab's write, through 2.0's store
const SHOTS = T.args.shots;   // a folder for screenshots; options: test-tools.cjs

let failures = 0;
const ok = (cond, what) => { console.log(`${cond ? "  ok  " : "  FAIL"} ${what}${cond ? "" : T.why()}`); if (!cond) failures++; };
const near = (a, b, tol) => Math.abs(a - b) <= tol;

(async () => {
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "--use-webgpu-adapter=swiftshader"] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  await page.context().addInitScript(() => { window.taskiapKept = true });   // the model editor is a hidden page (/hidden.js, decision 134), and so are the windows it opens (the planning room)
  await page.addInitScript(() => { try { localStorage.setItem("pide.seen.new", JSON.stringify("2026-11-30f")); localStorage.setItem("pide.uiDefault", JSON.stringify("standard")); if (!localStorage.getItem("pide.look")) localStorage.setItem("pide.look", JSON.stringify({ finish: "cad", light: "studio", backdrop: "studio", shadow: false })); } catch (e) {} });   // the What's-new card would sit over the controls
  const pageErrors = [];
  page.on("pageerror", e => pageErrors.push(e.message));
  page.on("console", m => { if (m.type() === "error") pageErrors.push(m.text()); });
  page.on("requestfailed", r => pageErrors.push("request failed: " + r.url()));
  // the planning room's internet mailbox (ntfy.sh) is out of reach here: it answers as an empty mailbox would
  await page.context().route("https://ntfy.sh/**", r => r.fulfill({ status: 200, contentType: "application/x-ndjson", body: "" }));
  const shot = async name => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + ".png") }); };
  const state = () => page.evaluate(() => {
    const m = PIDE.model;
    return {
      broken: PIDE.broken, tree: PIDE.tree(), step: PIDE.step,
      parts: m.parts.map(p => ({ name: p.name, volume: p.volume, bbox: p.bbox, genus: p.genus })),
      features: m.features.map(f => ({ name: f.name, warn: f.warn, status: f.status || null })),
      comps: m.assembly ? m.assembly.comps.map(c => c.name) : [],
    };
  });

  // the demonstration opens on Harbour Island (decision 130); 1.0's checks from the three apps' check in the model editor's part on were written
  // on Riverside Tower's site offices and read its numbers, so there every browser context starts with that project picked, as a person who
  // picked it would be; 2.0's checks start as a visitor does
  let riversideFirst = false;
  { const madeContext = browser.newContext.bind(browser), madePage = browser.newPage.bind(browser), riverside = () => { try { if (!localStorage.getItem("taskiap.workspace.project")) localStorage.setItem("taskiap.workspace.project", "riverside-tower-site-offices") } catch (e) {} };
    // the old pages send a visitor home (/hidden.js, decision 134): every context the suite makes opens them, but one made with visitor: true
    const kept = () => { window.taskiapKept = true };
    browser.newContext = async o => { const { visitor, ...rest } = o || {}; const c = await madeContext(rest); if (!visitor) await c.addInitScript(kept); if (riversideFirst) await c.addInitScript(riverside); return c };
    browser.newPage = async o => { const p = await madePage(o); await p.context().addInitScript(kept); if (riversideFirst) await p.addInitScript(riverside); return p }; }

  if (part("the model editor (1.0)")) {
  await page.goto(BASE + "#walkthrough");
  await page.waitForFunction(() => window.PIDE && PIDE.ready, null, { timeout: 30000 });

  // ------------------------------------------------------------------ the walkthrough, step by step, typed in
  console.log("walkthrough");
  // the tour is the featured model, typed in one section at a time: as many steps as its code has section comments
  // (plus the opening one), each building without an error or a note, the last one the model's own code
  const featured = await page.evaluate(async () => { const m = await import("./models.js"), d = m.EXAMPLES.find(e => e.id === m.FEATURED); return { id: d.id, code: d.code, sections: d.code.split("\n").filter((l, k) => k && /^\s*-- (=====|----) /.test(l)).length, steps: m.WALKTHROUGH.map(s => ({ title: s.title, select: s.select || null, gantt: !!s.gantt, estimate: !!s.estimate })) }; });
  const steps = await page.evaluate(() => PIDE.steps);
  ok(steps === featured.sections + 1 && steps > 5, `the walkthrough builds the featured model, ${featured.id}, in ${steps} steps: one for each of its ${featured.sections} sections, after the opening one`);
  ok(await page.evaluate(() => document.querySelector("#fileName").textContent) === featured.id + ".sp", "the file is named after the featured model");
  let partsBefore = 0;
  for (let i = 0; i < steps; i++) {
    await page.evaluate(i => PIDE.goStep(i), i);
    await page.waitForTimeout(100);
    const s = await state(), shown = await page.evaluate(() => ({ title: document.querySelector("#tourTitle").textContent, text: document.querySelector("#tourText").textContent, notes: PIDE.model.notes.length, gantt: !document.querySelector("#gantt").hidden, estimate: !document.querySelector("#estimate").hidden, code: PIDE.code }));
    const want = featured.steps[i];
    ok(!s.broken && !shown.notes && s.step === i && s.features.every(f => !f.warn) && shown.title === want.title && shown.text.length > 10, `step ${i + 1}, ${want.title}: rebuilt without an error or a note`);
    ok(s.parts.length >= partsBefore && (!want.select || s.parts.some(p => p.name === want.select)), `step ${i + 1}: ${s.parts.length} parts${want.select ? `, ${want.select} among them` : ""}`); partsBefore = s.parts.length;
    if (want.gantt || want.estimate) ok(shown.gantt === want.gantt && shown.estimate === want.estimate, `step ${i + 1} opens the ${want.gantt ? "Gantt" : "Estimate"}`);
    if (i === steps - 1) ok(shown.code === featured.code && s.comps.length > 3, `the last step is the featured model's own code, assembled (${s.comps.length} components)`);
    await shot(`step${String(i + 1).padStart(2, "0")}`);
  }
  ok(featured.steps.some(s => s.gantt) === /(^|[^\w-])(package|activity|milestone) \[/.test(featured.code) && featured.steps.some(s => s.estimate) === /\bprice : /.test(featured.code), "the Gantt and the Estimate each open on a step when the model has packages and prices");
  // back a step takes the panel the tour opened away again
  await page.evaluate(n => PIDE.goStep(n - 2), steps); await page.waitForTimeout(100);
  ok(await page.evaluate(() => document.querySelector("#gantt").hidden), "back a step, the Gantt the tour opened closes");
  // the cards read well: none says its own title over again, and the dot of the step on says so; a link shared from the
  // walkthrough is to the model it walks through; F8 on the last step finishes, as Finish does
  const cards = await page.evaluate(async () => { const m = await import("./models.js"), low = t => t.toLowerCase().replace(/<[^>]+>/g, "");
    const twice = m.WALKTHROUGH.filter(s => { const t = low(s.title) + "."; return low(s.text).startsWith(t) && low(s.text).slice(t.length).trimStart().startsWith(low(s.title)); }).map(s => s.title);
    const dots = [...document.querySelectorAll("#tourDots button")], current = dots.filter(d => d.getAttribute("aria-current") === "step").map(d => dots.indexOf(d));
    const link = await PIDE.shareLink(); return { twice, current, link: link.split("#")[1].split("/")[0], featured: m.FEATURED, first: m.WALKTHROUGH[0].text }; });
  await page.evaluate(n => PIDE.goStep(n - 1), steps); await page.waitForTimeout(100); await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await page.keyboard.press("F8"); await page.waitForTimeout(100);
  const f8 = await page.evaluate(() => [document.querySelector("#tour").hidden, PIDE.step]);
  ok(!cards.twice.length && cards.current.join() === String(steps - 2) && cards.link === cards.featured && /F8/.test(cards.first) && f8.join() === "true,-1",
    `the walkthrough's cards don't repeat their titles${cards.twice.length ? ` (${cards.twice.join(", ")} do)` : ""}, the step on is marked, a link shared from it opens #${cards.link}, the first card says how to move on, and F8 on the last step finishes`);
  await page.evaluate(() => PIDE.closeTour());

  // ------------------------------------------------------------------ the hinge moves the arm
  console.log("hinge");
  // the hinged bracket, the walkthrough's model before the fourplex
  await page.evaluate(() => { PIDE.openDoc("hinge"); PIDE.animate("Hinge1"); });
  await page.waitForTimeout(300);
  ok(await page.evaluate(() => PIDE.animating) === "Hinge1", "the hinged bracket animates Hinge1");
  const b1 = await page.evaluate(() => PIDE.boxOf("c:Arm<1>"));
  await page.waitForTimeout(700);
  const b2 = await page.evaluate(() => PIDE.boxOf("c:Arm<1>"));
  ok(Math.abs(b1.min[2] - b2.min[2]) + Math.abs(b1.max[2] - b2.max[2]) > 1, "animation moves the arm");
  await page.evaluate(() => PIDE.animate(null));
  await page.evaluate(() => PIDE.joint("Hinge1", "angle", -60));
  const left = await page.evaluate(() => PIDE.boxOf("c:Arm<1>"));
  await page.evaluate(() => PIDE.joint("Hinge1", "angle", 60));
  const right = await page.evaluate(() => PIDE.boxOf("c:Arm<1>"));
  const cz = b => (b.min[2] + b.max[2]) / 2;
  ok(Math.abs(cz(left) - cz(right)) > 50 && Math.sign(cz(left)) !== Math.sign(cz(right)), `the arm swings to both sides (centre z ${cz(left).toFixed(1)} and ${cz(right).toFixed(1)})`);
  const base = await page.evaluate(() => PIDE.boxOf("c:Base Plate<1>"));
  ok(near(base.max[1], 46, 0.01), "the base stays fixed");
  const clamped = await page.evaluate(() => PIDE.joint("Hinge1", "angle", 120));
  ok(clamped.angle === 75, "the hinge stops at its limit (75°)");
  // the pin axes stay together: the arm's pin hole centre sits on the base's pin
  const pinOk = await page.evaluate(() => { const b = PIDE.boxOf("c:Arm<1>"); return b.min[0] > -11 && b.max[0] < 11; });
  ok(pinOk, "the arm stays between the lugs");
  // the joint slider in the tree drives it too
  await page.evaluate(() => { const r = document.querySelector('[data-joint="Hinge1.angle"]'); r.value = -30; r.dispatchEvent(new Event("input", { bubbles: true })); });
  const viaSlider = await page.evaluate(() => PIDE.boxOf("c:Arm<1>"));
  ok(Math.abs(viaSlider.max[2] - right.max[2]) > 5, "dragging the tree's joint slider moves the arm");
  await shot("hinge-moved");

  // ------------------------------------------------------------------ dragging a number regenerates the model
  console.log("drag");
  await page.evaluate(() => PIDE.closeTour());
  await page.evaluate(() => { const ta = document.querySelector("#ta"); ta.scrollTop = 0; ta.dispatchEvent(new Event("scroll")); });
  await page.waitForTimeout(100);
  const before = await state();
  const handle = await page.evaluate(() => { const lines = PIDE.code.split("\n"), n = lines.findIndex(l => /^thick : 10/.test(l)); const el = document.querySelector(`.num[data-l="${n}"]`); const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, line: n + 1 }; });
  await page.mouse.move(handle.x, handle.y); await page.mouse.down();
  for (let k = 1; k <= 10; k++) await page.mouse.move(handle.x + k * 4, handle.y);
  await page.waitForTimeout(150);
  await shot("dragging");
  await page.mouse.up(); await page.waitForTimeout(300);
  const after = await state(), code = await page.evaluate(() => PIDE.code);
  const T = +/thick : (\d+)/.exec(code)[1];
  ok(T > 10, `dragging T sideways made it ${T}`);
  const grew = after.parts[0].volume - before.parts[0].volume, perMm = 95135 / 10;
  ok(near(grew, (T - 10) * perMm, (T - 10) * perMm * 0.1), `the plate rebuilt ${T - 10} mm thicker (+${Math.round(grew)} mm³)`);
  ok(!after.broken, "still rebuilds");

  // ------------------------------------------------------------------ click a number for a slider
  console.log("slider");
  // with something selected whose line is off screen (Hinge1, at the bottom), so a rebuild must not scroll the code
  await page.evaluate(() => { PIDE.select("Hinge1"); const ta = document.querySelector("#ta"); ta.scrollTop = 0; ta.dispatchEvent(new Event("scroll")); });
  await page.waitForTimeout(100);
  const numBox = (re, text) => page.evaluate(([re, text]) => { const ls = PIDE.code.split("\n"), n = ls.findIndex(l => new RegExp(re).test(l)), c = text ? ls[n].indexOf(text) : null; const r = document.querySelector(`.num[data-l="${n}"]` + (text ? `[data-c="${c}"]` : "")).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, line: n + 1 }; }, [re, text]);
  const slider = () => page.evaluate(() => {
    const el = document.querySelector("#numSlider"), r = el.getBoundingClientRect(), k = el.querySelector("b").getBoundingClientRect(), t = el.querySelector("i").getBoundingClientRect(), ta = document.querySelector("#ta"), bb = PIDE.model.parts[0].bbox;
    return { open: !el.hidden, top: r.top, left: r.left, right: r.right, kx: k.x + k.width / 2, ky: k.y + k.height / 2, tw: t.width, range: PIDE.slider(), focus: document.activeElement === ta, caretLine: ta.value.slice(0, ta.selectionStart).split("\n").length,
      selected: ta.value.slice(ta.selectionStart, ta.selectionEnd), width: PIDE.code.split("\n").find(l => /^width :/.test(l)).split("--")[0].trim(), plateZ: bb.max[2] - bb.min[2], built: PIDE.built, rebuilds: PIDE.rebuilds, synced: ta.value === PIDE.code };
  });
  // a number's handle lies on the number as drawn, however far along its line, and a digit inside a name has none
  const lined = await page.evaluate(() => {
    const ls = PIDE.code.split("\n"), p = ls.findIndex(l => /second-direction :/.test(l)), hs = [...document.querySelectorAll(`.num[data-l="${p}"]`)], ts = document.querySelectorAll(`#hlIn div:nth-child(${p + 1}) i.n`), last = hs[hs.length - 1];
    return { off: last.getBoundingClientRect().left - ts[ts.length - 1].getBoundingClientRect().left, col: +last.dataset.c, handles: hs.length, digits: ts.length };
  });
  ok(Math.abs(lined.off) < 1 && lined.handles === lined.digits, `a number's handle lies on the number (${lined.off.toFixed(2)} px off at column ${lined.col})`);
  const w80 = await numBox("^width : 80");
  await page.mouse.click(w80.x + w80.w - 1, w80.y + w80.h / 2);
  let sl = await slider();
  ok(sl.open && sl.top >= w80.y + w80.h && sl.top < w80.y + w80.h + 10 && sl.left < w80.x + w80.w && sl.right > w80.x, "clicking width's 80 opens a slider just under it");
  ok(sl.range.lo === 0 && sl.range.hi === 160 && sl.range.step === 1 && sl.focus && sl.caretLine === w80.line, "it runs from 0 to 160 in steps of 1, and the caret is in the number");
  const top0 = sl.top;
  await page.mouse.move(sl.kx + 4, sl.ky); await page.mouse.down(); await page.waitForTimeout(60);
  ok((await slider()).width === "width : 80", "taking hold of the knob, a little off its middle, changes nothing");
  for (let k = 1; k <= 20; k++) await page.mouse.move(sl.kx + 4 + k * sl.tw / 30, sl.ky);   // to the end and past it
  await page.mouse.up(); await page.waitForTimeout(400);
  sl = await slider();
  ok(sl.width === "width : 160" && near(sl.plateZ, 160, 1e-3) && sl.built && sl.synced, "the knob to the end makes the plate 160 wide, rebuilt from the last value");
  ok(sl.top === top0 && await page.evaluate(() => PIDE.selected === "m:Hinge1"), "the slider stays under the number while the model rebuilds, and the selection stays");
  ok(sl.open && sl.range.hi === 320, "let go at the end and the range moves on (0 to 320)");
  // twenty moves at once cost one rebuild, and letting go at most one more
  const burst = await page.evaluate(async () => {
    const s = document.querySelector("#numSlider"), t = s.querySelector("i").getBoundingClientRect(), r0 = PIDE.rebuilds, at = f => ({ bubbles: true, pointerId: 7, clientX: t.x + t.width * f, clientY: t.y });
    s.dispatchEvent(new PointerEvent("pointerdown", at(0.5)));
    for (let k = 1; k <= 20; k++) s.dispatchEvent(new PointerEvent("pointermove", at(0.5 - k / 80)));
    s.dispatchEvent(new PointerEvent("pointerup", at(0.25)));
    await new Promise(r => setTimeout(r, 400));
    return { rebuilds: PIDE.rebuilds - r0, built: PIDE.built };
  });
  sl = await slider();
  ok(sl.width === "width : 80" && burst.rebuilds <= 2 && burst.built, `twenty quick moves of the knob rebuild ${burst.rebuilds} time(s), from the last value`);
  await page.keyboard.press("Escape");
  sl = await slider();
  ok(!sl.open && sl.focus, "Escape puts it away, and the code keeps the focus");
  await page.keyboard.press("Control+z"); await page.waitForTimeout(400);
  sl = await slider();
  ok(sl.width === "width : 160" && near(sl.plateZ, 160, 1e-3), "Ctrl+Z undoes one slide at a time, and the plate follows (back to 160)");
  await page.keyboard.press("Control+z"); await page.waitForTimeout(400);
  ok((await slider()).width === "width : 80", "and again, back to 80");
  await page.mouse.click(w80.x + w80.w - 1, w80.y + w80.h / 2); await page.keyboard.type("5");
  sl = await slider();
  ok(!sl.open && sl.width === "width : 805", "typing puts it away, and the key goes in at the caret");
  await page.keyboard.press("Control+z"); await page.waitForTimeout(400);
  // Escape with the knob still held: the slide so far is kept, in the textarea too, so the next key can't bring the old number back
  await page.mouse.click(w80.x + 2, w80.y + w80.h / 2); sl = await slider();
  await page.mouse.move(sl.kx, sl.ky); await page.mouse.down(); await page.mouse.move(sl.kx + 15, sl.ky); await page.keyboard.press("Escape");
  sl = await slider();
  ok(!sl.open && sl.width === "width : 96" && sl.synced, "Escape with the knob in hand keeps the slide, and the textarea has it");
  await page.mouse.up(); await page.keyboard.press("Control+z"); await page.waitForTimeout(400);
  await page.mouse.dblclick(w80.x + 2, w80.y + w80.h / 2);
  sl = await slider();
  ok(!sl.open && sl.selected === "80" && sl.width === "width : 80", "a double click selects the number");
  await page.keyboard.down("Shift"); await page.mouse.click((await numBox("^thick : ")).x + 2, w80.y + w80.h / 2 + 20); await page.keyboard.up("Shift");
  sl = await slider();
  ok(!sl.open && /^80 [^]*\nthick : $/.test(sl.selected), "Shift and a click on a number selects up to it, with no slider");
  await page.mouse.click(w80.x + 2, w80.y + w80.h / 2, { button: "right" }); await page.mouse.move(w80.x + 60, w80.y + w80.h / 2);
  ok((await slider()).width === "width : 80", "a right click on a number starts no drag");
  await page.mouse.click(w80.x + 2, w80.y + w80.h / 2); await page.click("#edbar");
  ok(!(await slider()).open, "a click elsewhere puts it away");
  await page.evaluate(() => { const ta = document.querySelector("#ta"); ta.scrollTop = ta.scrollHeight; ta.dispatchEvent(new Event("scroll")); });
  await page.waitForTimeout(100);
  const m75 = await numBox("min : -75", "-75");
  await page.mouse.click(m75.x + 2, m75.y + m75.h / 2);
  sl = await slider();
  ok(sl.open && sl.range.lo === -150 && sl.range.hi === 0, "a negative number's slider runs from twice it to 0 (-150 to 0)");
  await page.keyboard.press("Escape");
  await page.evaluate(() => { const ta = document.querySelector("#ta"); ta.scrollTop = 0; ta.dispatchEvent(new Event("scroll")); });

  // ------------------------------------------------------------------ tree, code and viewport point at each other
  console.log("selection");
  await page.click('#treeIn .row[data-key="f:Base Plate/Fillet1"]');
  const sel = await page.evaluate(() => ({ key: PIDE.selected, line: [...document.querySelectorAll("#hlIn div")].findIndex(d => d.classList.contains("sel")) + 1, code: PIDE.code.split("\n") }));
  ok(sel.key === "f:Base Plate/Fillet1" && /fillet \["\|Y"/.test(sel.code[sel.line - 1]), "clicking Fillet1 in the tree highlights its line of code");
  await page.click('#ovVals .ghost >> nth=0').catch(() => {});
  const vp = await page.$("#vp canvas"), box = await vp.boundingBox();
  await page.evaluate(() => PIDE.view.view("iso")); await page.waitForTimeout(600);
  let picked = null;
  for (const [fx, fy] of [[0.62, 0.62], [0.6, 0.55], [0.66, 0.6], [0.58, 0.66]]) {
    await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
    picked = await page.evaluate(() => PIDE.selected); if (picked) break;
  }
  ok(!!picked, `clicking the model selects what made it (${picked})`);

  // ------------------------------------------------------------------ editing keys
  console.log("keys");
  {
    const before = await page.evaluate(() => PIDE.code), lineOf = n => page.evaluate(n => PIDE.code.split("\n")[n], n);
    const caret = n => page.evaluate(n => { const ta = document.querySelector("#ta"), at = PIDE.code.split("\n").slice(0, n).reduce((s, l) => s + l.length + 1, 0); ta.focus(); ta.setSelectionRange(at, at); }, n);
    const row = await page.evaluate(() => PIDE.code.split("\n").findIndex(l => /^width : 80/.test(l))), was = await lineOf(row), below = await lineOf(row + 1);
    await caret(row); await page.keyboard.press("Control+/"); const commented = await lineOf(row); await page.keyboard.press("Control+/"); const back = await lineOf(row);
    await caret(row); await page.keyboard.press("Control+d"); const copy = [await lineOf(row), await lineOf(row + 1)];
    await page.keyboard.press("Alt+ArrowDown"); const moved = [await lineOf(row + 1), await lineOf(row + 2)];
    await page.evaluate(code => PIDE.setCode(code), before);
    await page.evaluate(() => { const ta = document.querySelector("#ta"); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); });
    await page.keyboard.type("spare : rect [1, 2"); const typed = await page.evaluate(() => PIDE.code.split("\n").pop()); await page.keyboard.type("]"); const closed = await page.evaluate(() => [PIDE.code.split("\n").pop(), document.querySelector("#ta").selectionStart === PIDE.code.length]);
    await page.keyboard.type(" + (circle 3"); const pair = await page.evaluate(() => PIDE.code.split("\n").pop());
    await page.evaluate(code => PIDE.setCode(code), before); await page.evaluate(() => { localStorage.removeItem("pide.code.hinge"); document.activeElement.blur(); });
    // the code's own menu: text size keeps the number handles on their numbers, and a .sp file opens in place of the code
    const menu = await page.evaluate(async () => {
      document.querySelector("#bCode").click(); const items = [...document.querySelectorAll("#codeMenu button")].map(b => b.dataset.do).join(), shown = !document.querySelector("#codeMenu").hidden; document.body.click();
      const ta = document.querySelector("#ta"); ta.scrollTop = 0; ta.dispatchEvent(new Event("scroll")); await new Promise(r => setTimeout(r, 100));   // the first handle and the first number drawn are then the same one
      const size = PIDE.textSize(16), font = getComputedStyle(document.querySelector("#ta")).fontSize, off = document.querySelector(".num").getBoundingClientRect().left - document.querySelectorAll("#hlIn i.n")[0].getBoundingClientRect().left; PIDE.textSize(13);
      const code = PIDE.code; await PIDE.openCode(new File(["size : 30\r\nthing : part \"Thing\"\r\n  body : extrude [rect [size, size], 5]\r\n"], "thing.sp")); await new Promise(r => setTimeout(r, 200));
      const out = { items, shown, hidden: document.querySelector("#codeMenu").hidden, size, font, off, opened: PIDE.model.parts[0].name + " " + Math.round(PIDE.model.parts[0].volume) };
      PIDE.setCode(code); localStorage.removeItem("pide.code.hinge"); localStorage.removeItem("pide.textSize"); return out;
    });
    ok(menu.items === "copy,save,open,ace,undo,redo,inspect,rename,unrename,split,join,history,library,perf,change,bigger,smaller" && menu.shown && menu.hidden && menu.size === 16 && menu.font === "16px" && Math.abs(menu.off) < 1 && menu.opened === "Thing 4500", "the code menu: copy, save, open and text size; at 16 px the number handles still sit on their numbers, and a .sp file opens in place of the code");
    ok(commented === "-- " + was && back === was && copy[0] === was && copy[1] === was && moved[0] === below && moved[1] === was, "editing keys: Ctrl+/ comments a line and uncomments it, Ctrl+D copies it down, Alt+Down moves it");
    ok(typed === "spare : rect [1, 2]" && closed[0] === "spare : rect [1, 2]" && closed[1] && pair === "spare : rect [1, 2] + (circle 3)", "editing keys: a bracket brings its partner, and typing the partner steps over it");
  }

  // ------------------------------------------------------------------ an error keeps the last good model
  console.log("errors");
  const good = await page.evaluate(() => PIDE.model.parts.length);
  await page.evaluate(() => PIDE.setCode(PIDE.code.replace('corners : fillet ["|Y", 10]', 'corners : fillet ["|Y", 10')));
  const bad = await page.evaluate(() => ({ broken: PIDE.broken, parts: PIDE.model.parts.length, bar: document.querySelector("#errBar").textContent }));
  ok(bad.broken && /Rebuild error/.test(bad.bar) && bad.parts === good, "a syntax error is reported and the last model stays");
  const stale = await page.evaluate(() => { const v = document.querySelector("#viewPane"); return { on: v.classList.contains("stale"), badge: getComputedStyle(v, "::after").content, gray: getComputedStyle(v.querySelector("canvas")).filter }; });
  ok(stale.on && /last good model/.test(stale.badge) && /grayscale/.test(stale.gray), "while it is broken the view is grayed and says it is showing the last good model");
  await page.evaluate(() => PIDE.setCode(PIDE.code.replace('corners : fillet ["|Y", 10\n', 'corners : fillet ["|Y", 10]\n')));
  await page.evaluate(() => PIDE.setCode(PIDE.code.replace('hinge [base pin', 'hinge [base pivot')));
  const missing = await page.evaluate(() => PIDE.broken);
  ok(missing && /pivot/.test(missing.message) && missing.line > 0, `a missing connector names itself and its line (${missing && missing.line})`);
  await page.evaluate(() => PIDE.setCode(PIDE.code.replace('hinge [base pivot', 'hinge [base pin')));
  ok(!(await page.evaluate(() => PIDE.broken)) && !(await page.evaluate(() => document.querySelector("#viewPane").classList.contains("stale"))), "fixing it rebuilds, and the view is in colour again");
  // a feature that goes wrong is left out, named in the tree and on its line, and the rest of the model is built
  await page.evaluate(() => PIDE.setCode(PIDE.code.replace('corners : fillet ["|Y", 10]', 'corners : fillet ["|Y", "wide"]')));
  const leftOut = await page.evaluate(() => ({ broken: !!PIDE.broken, parts: PIDE.model.parts.length, failed: PIDE.model.features.filter(f => f.failed).map(f => f.code + " line " + f.line + ": " + f.warn), bar: document.querySelector("#errBar").textContent, stale: document.querySelector("#viewPane").classList.contains("stale"), tree: PIDE.tree().filter(t => /Failed/.test(t)) }));
  ok(!leftOut.broken && leftOut.parts === good && leftOut.failed.length === 1 && /radius should be a number/.test(leftOut.failed[0]) && /Left out/.test(leftOut.bar) && !leftOut.stale && leftOut.tree.length === 1, `a feature that goes wrong is left out and named (${leftOut.failed[0]}), and the rest is built`);
  await page.evaluate(() => PIDE.setCode(PIDE.code.replace('corners : fillet ["|Y", "wide"]', 'corners : fillet ["|Y", 10]')));

  // ------------------------------------------------------------------ rollback
  await page.evaluate(() => PIDE.setRollback(3));
  const rolled = await state();
  ok(rolled.parts[0].genus === 0 && rolled.tree.some(t => t.includes("Hole1")), "rolling back above Hole1 suppresses it and what follows");
  await page.evaluate(() => PIDE.setRollback(Infinity));

  // ------------------------------------------------------------------ STL export
  console.log("stl");
  await page.click("#bExport");
  const [download] = await Promise.all([page.waitForEvent("download"), page.click('#exportMenu [data-do="stl"]')]);
  const file = await download.path(), buf = fs.readFileSync(file), n = buf.readUInt32LE(80);
  ok(buf.length === 84 + n * 50 && n > 1000, `STL "${download.suggestedFilename()}" has ${n} triangles and the right size`);
  // the Export menu's other ways out: a picture, the numbers by name, and a summary in words; the status bar says the mass
  await page.click("#bExport");
  const [picture] = await Promise.all([page.waitForEvent("download"), page.click('#exportMenu [data-do="png"]')]);
  await page.click("#bExport");
  const [numbers] = await Promise.all([page.waitForEvent("download"), page.click('#exportMenu [data-do="numbers"]')]);
  const png = fs.readFileSync(await picture.path()), numbersText = fs.readFileSync(await numbers.path(), "utf8"), named = Object.fromEntries(numbersText.split("\n").filter(l => l && !l.startsWith("--")).map(l => /^([\w-]+) : (\S+)/.exec(l)).filter(Boolean).map(m => [m[1], /^-?[\d.e-]+$/.test(m[2]) ? +m[2] : m[2]]));
  const told = await page.evaluate(() => (PIDE.select(null), { summary: PIDE.summary(), bar: document.querySelector("#sbMid").textContent, shut: document.querySelector("#exportMenu").hidden, values: PIDE.model.values, parts: PIDE.model.parts.map(p => p.name) }));
  ok(png.length > 5000 && png.slice(1, 4).toString() === "PNG" && /-view\.png$/.test(picture.suggestedFilename()) && /-numbers\.sp$/.test(numbers.suggestedFilename()) && numbersText.startsWith("-- ") && Object.keys(named).length > 3 && Object.entries(named).every(([k, v]) => typeof v !== "number" || Math.abs(v - told.values[k]) < 1e-5) && told.shut,
    `Export: a PNG of the view (${Math.round(png.length / 1024)} KB) and the ${Object.keys(named).length} named values as Sprout (name : value, with the line each came from), and the menu closes after`);
  ok(told.parts.every(p => told.summary.includes("- " + p)) && /^Overall [\d.]+ × [\d.]+ × [\d.]+ mm$/m.test(told.summary) && /^About [\d.,]+ (g|kg|t) in \w+/m.test(told.summary) && /^Joints$/m.test(told.summary) && / · about [\d.,]+ (g|kg|t) in \w+/.test(told.bar),
    `the summary in words names every part, the overall size, the mass and the joints, and the status bar says the mass (${(/about [^·]+/.exec(told.bar) || [""])[0].trim()})`);
  // every part as its own STL, and the whole as an OBJ with colours: each a zip, read back here entry by entry
  const zlib = require("zlib"), unzip = z => { const out = {}, end = z.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06])); let p = z.readUInt32LE(end + 16);
    for (let i = 0; i < z.readUInt16LE(end + 10); i++) { const packed = z.readUInt16LE(p + 10) === 8, crc = z.readUInt32LE(p + 16), size = z.readUInt32LE(p + 20), nameLen = z.readUInt16LE(p + 28), at = z.readUInt32LE(p + 42), name = z.slice(p + 46, p + 46 + nameLen).toString();
      const from = at + 30 + z.readUInt16LE(at + 26) + z.readUInt16LE(at + 28), body = z.slice(from, from + size), data = packed ? zlib.inflateRawSync(body) : body;
      out[name] = { data, sound: data.length === z.readUInt32LE(p + 24) && (!zlib.crc32 || zlib.crc32(data) === crc) && z.readUInt32LE(at) === 0x04034b50 }; p += 46 + nameLen + z.readUInt16LE(p + 30) + z.readUInt16LE(p + 32); }
    return out; };
  await page.click("#bExport");
  const [partsFile] = await Promise.all([page.waitForEvent("download"), page.click('#exportMenu [data-do="parts"]')]);
  await page.click("#bExport");
  const [objFile] = await Promise.all([page.waitForEvent("download"), page.click('#exportMenu [data-do="obj"]')]);
  const each = unzip(fs.readFileSync(await partsFile.path())), zipped = unzip(fs.readFileSync(await objFile.path())), stls = Object.entries(each);
  const tris = stls.reduce((sum, [, e]) => sum + e.data.readUInt32LE(80), 0);
  ok(stls.length === told.parts.length && stls.every(([name, e]) => /^[a-z0-9-]+\.stl$/.test(name) && e.sound && e.data.length === 84 + e.data.readUInt32LE(80) * 50) && tris === n, `STL of each part: a zip of ${stls.map(([name]) => name).join(", ")}, ${tris} triangles between them, as in the whole`);
  const objName = Object.keys(zipped).find(k => /\.obj$/.test(k)), mtlName = Object.keys(zipped).find(k => /\.mtl$/.test(k)), obj = zipped[objName].data.toString().split("\n"), mtl = zipped[mtlName].data.toString();
  const faces = obj.filter(l => l.startsWith("f ")), points = obj.filter(l => l.startsWith("v ")).length, used = [...new Set(obj.filter(l => l.startsWith("usemtl ")).map(l => l.slice(7)))];
  ok(zipped[objName].sound && zipped[mtlName].sound && faces.length === n && points > 100 && Math.max(...faces.map(l => Math.max(...l.split(" ").slice(1).map(Number)))) === points && obj.includes("mtllib " + mtlName) && obj.filter(l => l.startsWith("o ")).length === told.parts.length && used.length >= 2 && used.every(u => mtl.includes("newmtl " + u + "\nKd ")),
    `OBJ with colours: ${objName} (${points} points, ${faces.length} faces, one object per component) and ${mtlName} with the ${used.length} colours it uses`);
  // the STL is turned for a slicer: the model's height (its y) is the file's z, and the header says so
  let minY = Infinity, maxY = -Infinity; for (let t = 0; t < n; t++) for (let v = 0; v < 3; v++) { const y = buf.readFloatLE(84 + t * 50 + 12 + v * 12 + 8); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  const box0 = await page.evaluate(() => PIDE.box());
  ok(near(minY, 0, 1e-3) && maxY > 50 && maxY <= box0.max[1] + 1e-3 && maxY > box0.max[1] * 0.9 && /millimetres, Z up/.test(buf.slice(0, 80).toString()), `STL spans the assembly, Z up (z ${minY.toFixed(1)} to ${maxY.toFixed(1)}), its header says millimetres and Z up`);

  // ------------------------------------------------------------------ every example
  console.log("examples");
  for (const id of ["compound", "warehouse", "gallery", "workbench", "tysbyke", "house", "fourplex", "rack", "arm", "turbine", "gearbox", "worker", "hinge", "bracket", "pulley", "piston", "blank"]) {
    await page.evaluate(id => { localStorage.clear(); PIDE.openDoc(id); }, id);
    await page.waitForTimeout(500);
    const s = await state();
    ok(!s.broken && s.parts.every(p => p.volume > 100) && s.features.every(f => !f.warn), `${id}: ${s.parts.length} part(s), ${s.features.length} features, no warnings`);
    if (id === "bracket") ok(s.features[0].status === "Fully Defined", "bracket: the constrained sketch is fully defined");
    if (id === "bracket") {
      // the constraint solver, in view: points and relation marks, what can still move, what cannot be met, what adds nothing
      const solver = await page.evaluate(async () => {
        const code = PIDE.code, wait = () => new Promise(r => setTimeout(r, 300)), sk = () => PIDE.model.features.find(f => f.kind === "Sketch" && f.points && f.points.length);
        const look = () => { const s = sk(); return { status: s.status, free: s.free, points: s.points.map(p => p.fixed ? "P" : p.free ? "f" : "h").join(""), states: s.rules.filter(r => r.state).map(r => r.code + " " + r.state).join(", "), warn: s.warn, tree: PIDE.tree().find(t => /Sketch1/.test(t)) }; }, out = { full: look() };
        PIDE.select("Sketch1"); await wait(); out.drawn = [...document.querySelectorAll("#dims .skpt")].map(e => e.className.split(" ")[1][0]).join("") + " " + document.querySelectorAll("#dims .glyph").length + " " + document.querySelectorAll("#dims .dim").length;
        [...document.querySelectorAll("#dims .dim")].find(d => d.textContent === "80").click(); await wait(); const ta = document.querySelector("#ta"); out.picked = ta.value.slice(0, ta.selectionEnd).split("\n").pop();
        PIDE.setCode(code.replace("length [back, leg], ", "")); await wait(); out.under = look();
        PIDE.setCode(code.replace("  bend-square :", "  too-long : length [bottom, foot + 20]\n  bend-square :")); await wait(); out.over = look(); out.marked = [...document.querySelectorAll(".ghost.warn")].filter(g => /cannot be met/.test(g.textContent)).length; out.built = PIDE.model.parts.length;
        PIDE.setCode(code.replace("  bend-square :", "  again : length [bottom, foot]\n  bend-square :")); await wait(); out.spare = look(); out.hinted = [...document.querySelectorAll(".ghost.hint")].filter(g => /adds nothing/.test(g.textContent)).length;
        PIDE.setCode(code); localStorage.removeItem("pide.code.bracket"); return out;
      });
      ok(solver.full.points === "Phhhhhhh" && solver.full.tree === "Sketch1 fully defined" && solver.drawn === "phhhhhhh 8 5" && solver.picked === "foot : 80", `solver in view: the profile draws its ${solver.full.points.length} points (one pinned, the rest held), 8 relation marks and 5 dimensions; clicking the 80 selects it where foot is given its value`);
      ok(solver.under.status === "Under Defined (1 free)" && /f/.test(solver.under.points) && solver.under.tree === "(-) Sketch1 1 free" && solver.over.status === "Over Defined" && /too-long \(100\)/.test(solver.over.warn) && solver.over.states === "sizes unmet, too-long unmet" && solver.marked === 2 && solver.built === 1 && solver.spare.status === "Fully Defined" && solver.spare.states === "sizes spare, again spare" && solver.hinted === 2, `solver in view: without the leg's length ${solver.under.points.split("f").length - 1} points are free to move; a rule that fights another is named (${solver.over.warn}); and one that repeats another is said to add nothing`);
    }
    if (id === "pulley") ok(s.parts[0].genus === 7, "pulley: bore plus six patterned holes");
    // every model draws: an A3 sheet at a standard scale, and a one-page PDF of it
    const sheet = await page.evaluate(async () => {
      const { buildDrawing, drawingPDF } = await import("./drawing.js");
      const { canvas, scale } = await buildDrawing(PIDE.view, PIDE.model, { title: "Test", file: "test.js", date: "2026-01-01", dwgNo: "T-1", rev: "A", drawnBy: "Tester", colorOf: () => "#888" });
      const pdf = await drawingPDF(canvas), head = new TextDecoder().decode((await pdf.slice(0, 8).arrayBuffer()));
      return { w: canvas.width, h: canvas.height, scale, pdf: pdf.size, head };
    });
    ok(sheet.w === 3360 && sheet.h === 2376 && /^\d+(\.\d+)?:\d+(\.\d+)?$/.test(sheet.scale) && sheet.head.startsWith("%PDF-1.4") && sheet.pdf > 50000, `${id}: drawing sheet at ${sheet.scale}, PDF ${Math.round(sheet.pdf / 1024)} KB`);
    if (id === "tysbyke") {
      // the inspect tools, replay, share and CSV, through the same calls their buttons use
      const t = await page.evaluate(async () => {
        const v = PIDE.view, w0 = PIDE.boxOf("c:Front Wheel<1>");
        v.setSection({ axis: "z", at: 0.5 }); const cut = !!v.sectionPlane && v.bodies.every(b => b.mat.clippingPlanes.length === 1); v.setSection(null);
        const s = document.querySelector("#expAt"); s.value = 60; s.dispatchEvent(new Event("input")); const w1 = PIDE.boxOf("c:Front Wheel<1>"); s.value = 0; s.dispatchEvent(new Event("input"));
        v.setReveal(0); const few = v.bodies.filter(b => b.shell.visible).length; v.setReveal(null); const all = v.bodies.filter(b => b.shell.visible).length;
        const link = await PIDE.shareLink(), csv = PIDE.bomCSV().trim().split(/\r\n/);
        return { cut, moved: w1.min[0] - w0.min[0], few, all, link: link.endsWith("#tysbyke"), rows: csv.length, total: +csv[csv.length - 1].split(",")[5] };
      });
      ok(t.cut && t.moved > 100 && t.few < t.all && t.all === 12 && t.link && t.rows === 13 && t.total > 50, `tysbyke: section, explode (front wheel moves ${Math.round(t.moved)} mm), build replay, share link and a ${t.rows}-row CSV (${t.total} kg)`);
    }
    if (id === "tysbyke") {
      // motion written in the model: the cranks and wheels follow one clock, and nothing is rebuilt
      const ride = await page.evaluate(async () => {
        const turn = k => { const e = PIDE.view.bodies.find(b => b.key === k).obj.matrix.elements; return Math.atan2(e[1], e[0]) * 180 / Math.PI; }, builds = PIDE.rebuilds, was = PIDE.clock;
        PIDE.setTime(0.25); const crank = turn("c:Cranks<1>"), wheel = turn("c:Rear Wheel<1>");
        PIDE.play(); await new Promise(r => setTimeout(r, 500)); const playing = PIDE.clock.playing, moved = PIDE.clock.time; PIDE.play(false);
        document.querySelector("#tlTime").value = 1; document.querySelector("#tlTime").dispatchEvent(new Event("input")); const scrubbed = PIDE.clock.time, shown = !document.querySelector("#timeline").hidden, text = document.querySelector("#tlNow").textContent;
        PIDE.rewind(); return { motions: was.motions, length: was.length, crank, wheel, playing, moved, scrubbed, shown, text, home: turn("c:Cranks<1>"), rebuilt: PIDE.rebuilds - builds };
      });
      ok(ride.motions.join() === "pedalling,rear-rolling,front-rolling" && near(ride.crank, -90, 1e-6) && near(ride.wheel, -198 + 360, 1e-6) && ride.playing && ride.moved > 0.3 && !ride.rebuilt, `tysbyke rides: at a quarter of a second the cranks are a quarter turn on and the wheels ${Math.round(ride.wheel)}° round, play runs the clock (${ride.moved.toFixed(2)} s) and nothing is rebuilt`);
      ok(ride.shown && ride.scrubbed === 1 && /^1\.0 s$/.test(ride.text) && near(ride.home, 0, 1e-6), "the bar under the view scrubs the time, and back-to-start puts the joints where the code has them");
    }
    if (id === "tysbyke") {
      // parts are kept between builds: only what a change reaches is built again, and the result is the same as from scratch
      const kept = await page.evaluate(async () => {
        const code = PIDE.code, snap = () => { const m = PIDE.model; return JSON.stringify({ parts: m.parts.map(p => [p.name, Math.round(p.volume * 1000), p.genus, p.features.length, p.line, p.mesh ? p.mesh.tri.length : 0]), feats: m.features.map(f => [f.id, f.name, f.line, f.kind, f.warn, f.status || "", f.info]), notes: [...m.lineNotes].sort((a, b) => a[0] - b[0]), warnings: m.warnings, hints: m.hints, tree: PIDE.tree() }); };
        const time = f => { const t = performance.now(); f(); return performance.now() - t; }, out = {};
        out.scratch = time(() => PIDE.rebuild()); const whole = snap(); out.none = PIDE.model.reused;
        out.again = time(() => PIDE.rebuild(false)); out.all = PIDE.model.reused; out.same = snap() === whole;
        out.one = time(() => PIDE.setCode(code.replace("teeth : 38", "teeth : 40"))); out.oneKept = PIDE.model.reused; const a = snap(); PIDE.rebuild(); out.oneSame = snap() === a;
        PIDE.setCode(code.replace("head-angle : 66", "head-angle : 67")); out.sharedKept = PIDE.model.reused; const b = snap(); PIDE.rebuild(); out.sharedSame = snap() === b;
        PIDE.setCode(code); PIDE.setCode("-- a line above\n" + code); out.movedKept = PIDE.model.reused; const c = snap(); PIDE.rebuild(); out.movedSame = snap() === c;
        PIDE.setCode(code); out.readout = (PIDE.rebuild(false), document.querySelector("#sbPerf").textContent); localStorage.removeItem("pide.code.tysbyke"); return out;
      });
      ok(kept.none === 0 && kept.all === 11 && kept.same && kept.oneKept === 10 && kept.oneSame && kept.sharedKept === 5 && kept.sharedSame && kept.movedKept === 11 && kept.movedSame && kept.one < kept.scratch * 0.6, `parts are kept between builds: a change to the chainring builds 1 part of 11 again (${Math.round(kept.one)} ms against ${Math.round(kept.scratch)} from scratch), the head angle builds the 6 that use it, a line above them all moves them and builds none, and each result is what a build from scratch gives`);
      // Play on the bike: its keys steer and ring, a click drops the saddle, and Esc stops
      const drive = await page.evaluate(async () => {
        const wheel = () => { const b = PIDE.boxOf("c:Front Wheel<1>"); return b.min[2] + b.max[2]; }, wait = ms => new Promise(r => setTimeout(r, ms)), key = k => window.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
        document.querySelector("#vPlay").click(); const keys = [...document.querySelectorAll("#playNote button[data-key]")].map(b => b.dataset.key).join(" "), straight = wheel();
        key("ArrowLeft"); await wait(450); const left = wheel(); key(" "); const top = PIDE.boxOf("c:Saddle<1>").max[1]; PIDE.playClick("Saddle<1>"); await wait(600);
        const out = { keys, straight, left, bell: PIDE.heard.join(), dropped: top - PIDE.boxOf("c:Saddle<1>").max[1], rolling: PIDE.clock.playing }; key("Escape"); await wait(50);
        return { ...out, after: [PIDE.playing, wheel()] };
      });
      ok(drive.keys === "ArrowLeft ArrowRight ArrowUp Space" && Math.abs(drive.straight) < 1 && drive.left < -20 && drive.bell === "1320,1980" && drive.dropped > 80 && drive.rolling && !drive.after[0] && Math.abs(drive.after[1]) < 1, `tysbyke plays: the left arrow steers left, Space rings the bell, a click drops the saddle ${Math.round(drive.dropped)} mm while the wheels roll, and Esc puts it back`);
    }
    if (id === "fourplex") {
      // the Gantt chart: packages in build order with their links; drag a bar and the dates in the code move; the
      // schedule goes out for P6 and comes back in the same
      const original = await page.evaluate(() => PIDE.code); await page.keyboard.press("j"); await page.waitForTimeout(400);
      const before = await page.evaluate(() => ({ rows: PIDE.gantt.rows.map(r => r.name), links: document.querySelectorAll("#ganttBody .link").length, critical: document.querySelectorAll("#ganttBody g.row.critical .bar").length, line: PIDE.code.split("\n").find(l => /^  roofing : package/.test(l)) }));
      await page.evaluate(() => { const b = document.querySelector("#ganttBody"), el = b.querySelector('[data-bar="roofing"]'); b.scrollLeft += el.getBoundingClientRect().left - b.getBoundingClientRect().left - b.clientWidth / 2; });
      await page.waitForTimeout(300);   // the chart draws the rows now on screen in the next frame: let it, then measure the bar
      const bar = await page.locator('#ganttBody [data-bar="roofing"]').boundingBox();
      await page.mouse.move(bar.x + bar.width / 2, bar.y + bar.height / 2); await page.mouse.down(); await page.mouse.move(bar.x + bar.width / 2 + 3 * 18 + 4, bar.y + bar.height / 2, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(700);
      const after = await page.evaluate(() => ({ line: PIDE.code.split("\n").find(l => /^  roofing : package/.test(l)), xer: PIDE.toXER(), csv: PIDE.toCSV(), open: !document.querySelector("#gantt").hidden }));
      const back = await page.evaluate(async xer => { const s = await import("./schedule.js"); return s.readXER(xer).map(a => a.id + " " + a.start + " " + a.finish); }, after.xer);
      const tasks = after.xer.split("\r\n").filter(l => l.startsWith("%R") && /\tTT_/.test(l)).length, preds = (after.xer.split("%T\tTASKPRED")[1] || "").split("%T")[0].split("\r\n").filter(l => l.startsWith("%R")).length;
      ok(before.rows.length === 10 && before.rows[0] === "building-permit" && before.links >= 9 && before.critical >= 5 && /2027-04-05, 2027-04-16/.test(before.line) && /2027-04-08, 2027-04-19/.test(after.line) && after.open,
        `Gantt: ${before.rows.length} rows in build order with ${before.links} links and ${before.critical} critical bars; dragging roofing three days right writes ${(/\d{4}-\d\d-\d\d, \d{4}-\d\d-\d\d/.exec(after.line) || [""])[0]} into the code`);
      ok(tasks === 10 && preds === before.links && back.length === 10 && back.some(t => t.startsWith("roofing ")) && after.csv.startsWith("Activity ID,Activity Name,Type,Original Duration,Start,Finish") && after.csv.split("\n").length === 12,
        `the schedule goes out for P6 (${tasks} activities, ${preds} finish-to-start links) and reads back in as it went; the CSV has P6's columns`);
      const ran = await page.evaluate(async () => { PIDE.planDay(PIDE.schedule.last, false); const before = PIDE.view.bodies.filter(b => b.obj.visible).length; document.querySelector("#ganttPlay").click(); await new Promise(r => setTimeout(r, 1500)); const during = PIDE.view.bodies.filter(b => b.obj.visible).length, label = document.querySelector("#ganttPlay").textContent; PIDE.toggleGantt(false); await new Promise(r => setTimeout(r, 200)); PIDE.toggleGantt(true); return { before, during, label, stopped: document.querySelector("#ganttPlay").textContent }; });
      ok(ran.label === "❚❚" && ran.during < ran.before && ran.stopped === "▶", `the Gantt's ▶ runs through the days: ${ran.during} of ${ran.before} parts stand early on, and closing the chart stops it`);
      const expenses = await page.evaluate(() => { const x = PIDE.toXER(), rows = (x.split("%T\tPROJCOST")[1] || "").split("%T")[0].split("\r\n").filter(l => l.startsWith("%R")); return { rows: rows.length, sum: rows.reduce((s, l) => s + +l.split("\t")[5], 0), drawn: PIDE.estimate ? PIDE.estimate.drawn : null, csv: PIDE.toCSV().split("\n")[0].endsWith(",Budgeted Total Cost") }; });
      ok(expenses.rows === 8 && Math.abs(expenses.sum - expenses.drawn) < 0.05 && expenses.csv, `each package's cost goes to P6 as an expense on its activity (${expenses.rows}, adding up to the drawn work), and to the CSV as Budgeted Total Cost`);
      const wbs = await page.evaluate(async () => {
        document.querySelector("#ganttGroup").click(); await new Promise(r => setTimeout(r, 100)); const rows = PIDE.gantt.rows.map(r => r.kind === "area" ? "#" + r.label : r.kind === "cwp" ? "##" + r.label : r.name), summaries = document.querySelectorAll("#ganttBody .summary").length;
        document.querySelector("#ganttGroup").click(); const x = PIDE.toXER(); return { rows, summaries, nodes: x.split("%T\tPROJWBS")[1].split("%T")[0].split("\r\n").filter(l => l.startsWith("%R")).length };
      });
      ok(wbs.rows[2] === "#CWA-1 ground" && wbs.rows[3] === "##CWP-1.1 concrete" && wbs.rows[4] === "groundworks" && wbs.summaries === 12 && wbs.nodes === 13, `By area groups the installation packages under their construction work packages (7) and work areas (5), a summary bar each, and the XER carries both to P6 as nested WBS nodes`);
      // P6 to Sprout: take the schedule out of the model, bring its own XER back in, and it is written in again as Sprout
      // packages and gates, links and all, with the same critical path
      const roundTrip = await page.evaluate(async () => {
        const x = PIDE.toXER(), was = PIDE.schedule.rows.filter(r => r.critical).map(r => r.name).join(), keep = PIDE.code;
        PIDE.setCode(keep.split("\n").filter(l => !/ : (package|gate|permit|procurement-package|engineering-package|access) \[/.test(l)).join("\n")); await new Promise(r => setTimeout(r, 800)); const none = !PIDE.schedule;
        const res = await PIDE.importFile(new File([x], "plan.xer")); await new Promise(r => setTimeout(r, 800)); const sc = PIDE.schedule;
        const out = { none, res, notes: PIDE.model.notes.length, rows: sc && sc.rows.length, gates: sc && sc.gates.length, same: sc && sc.rows.filter(r => r.critical).map(r => r.name).join() === was };
        PIDE.setCode(keep); await new Promise(r => setTimeout(r, 800)); PIDE.toggleGantt(true); return out;   // with no schedule the Gantt closed itself
      });
      ok(roundTrip.none && roundTrip.res.added === 10 && !roundTrip.notes && roundTrip.rows === 8 && roundTrip.gates === 2 && roundTrip.same, `P6 to Sprout: the model's own XER, brought into the model without its schedule, writes ${roundTrip.res.added} packages and gates back in as Sprout, with the same critical path`);
      // by default an activity is a box over what it installs, filled from the bottom by how far it has got; finished
      // work stands as itself, and Parts shows the parts instead
      const filled = await page.evaluate(async () => {
        const s = PIDE.schedule, roof = s.rows.find(r => r.name === "roofing"); PIDE.planDay(roof.start + 4, false); await new Promise(r => setTimeout(r, 200));
        const boxes = PIDE.planBoxes(), roofing = boxes.find(b => b.name === "roofing"), shell = PIDE.view.bodies.find(b => b.key === "c:Walls<1>");
        document.querySelector('#ganttLook [data-look="parts"]').click(); const parts = !PIDE.view.progress;
        document.querySelector('#ganttLook [data-look="boxes"]').click(); PIDE.planDay(s.last, false);
        return { n: boxes.length, roof: roofing && roofing.fill, span: roof.finish - roof.start + 1, shellShown: shell && shell.obj.visible, parts, back: !!PIDE.view.progress || PIDE.planBoxes().length === 0 };
      });
      ok(filled.n >= 3 && Math.abs(filled.roof - 5 / filled.span) < 1e-9 && filled.shellShown && filled.parts && filled.back, `activities as boxes: ${filled.n} on the day shown, roofing ${Math.round(filled.roof * 100)}% filled five days into its ${filled.span}, the finished walls standing as themselves; Parts shows the parts instead`);
      // AWP constraints and ACE's morning question: the panels not yet on site hold the solar work back, and clearing
      // that procurement package today releases it
      const clearFirst = await page.evaluate(() => { const m = PIDE.morning(); return { kinds: PIDE.schedule.gates.map(g => g.kind).join(), first: m[0] && m[0].name, days: m[0] && m[0].days, packages: m[0] && m[0].packages.join() }; });
      ok(clearFirst.kinds === "permit,procurement" && clearFirst.first === "panels-delivered" && clearFirst.days === 8 && clearFirst.packages === "solar-and-heat", `the morning question: clearing ${clearFirst.first} (a procurement package) today releases ${clearFirst.days} working days of work (${clearFirst.packages})`);
      const path = await page.evaluate(async () => { document.querySelector("#ganttPath").click(); await new Promise(r => setTimeout(r, 100)); const list = PIDE.planPath().map(p => p.label), marks = document.querySelectorAll(".pathMark").length, gateRow = PIDE.gantt.rows.find(r => r.name === "building-permit"); document.querySelector("#ganttPath").click(); return { list, marks, gone: !document.querySelectorAll(".pathMark").length, gate: gateRow && gateRow.kind + ":" + gateRow.constraint }; });
      ok(path.list.join() === "CWA-1 ground,CWA-2 shell,CWA-3 south face,CWA-4 services,CWA-5 yard" && path.marks === 5 && path.gone && path.gate === "gate:permit", `the path of construction: the ${path.list.length} work areas numbered in the order they are built, and gone again; a permit is still a gate on the Gantt`);
      // earned value: on a status day, as recorded, the budget of the work done against what the plan had spent by then
      const ev = await page.evaluate(async () => { PIDE.planDay(PIDE.schedule.first + 40, true); await new Promise(r => setTimeout(r, 100)); const t = [...document.querySelectorAll("#ganttBody .num")].map(x => x.textContent).find(x => /earned/.test(x)) || ""; PIDE.planDay(PIDE.schedule.last, false); return t; });
      ok(/earned \$[\d,]+ · SPI \d\.\d\d (behind|on plan|ahead)$/.test(ev), `earned value on a status day: ${ev.replace("━ ", "")}`);
      const release = await page.evaluate(async () => { PIDE.planDay(PIDE.schedule.first + 40, false); await new Promise(r => setTimeout(r, 100)); const t = [...document.querySelectorAll("#ganttBody .stand")].map(x => x.textContent); PIDE.planDay(PIDE.schedule.last, false); return t; });
      ok(release.some(t => /ready to release/.test(t)) && release.some(t => /held by panels-delivered/.test(t)), `IWP release, three weeks ahead: ${release.filter(t => /ready|held by/.test(t)).length} packages say whether they are ready to release or which constraint holds them`);
      const crews = await page.evaluate(async () => { PIDE.planDay(PIDE.schedule.first + 52, false); await new Promise(r => setTimeout(r, 100)); const t = [...document.querySelectorAll("#ganttBody text")].map(x => x.textContent); PIDE.planDay(PIDE.schedule.last, false); return { bars: document.querySelectorAll("#ganttBody .crewbar").length, peak: t.find(x => /^People on site/.test(x)), today: t.find(x => /^\d+ on site/.test(x)), crewNames: new Set(PIDE.schedule.rows.filter(p => p.crew).map(p => p.crew)).size }; });
      ok(crews.bars === crews.crewNames && /at most (9|1[0-9])$/.test(crews.peak) && /^\d+ on site [a-z]/.test(crews.today), `people on site, one shape a crew (${crews.bars}): ${crews.peak.replace("People on site ", "")}, ${crews.today} on the day shown`);
      const sheet = await page.evaluate(async () => { const open = window.open; window.open = () => ({}); const html = await PIDE.iwpSheet("windows"); window.open = open; const t = html.replace(/<img[^>]*>/, ""); return { days: /10 working days/.test(t), rows: (t.match(/<tr><td>(Glazing|Ground|Upper)/g) || []).length, waits: /shell-up/.test(t), img: /<img src="data:image\/png/.test(html), undef: /undefined|NaN/.test(t), boxes: PIDE.planBoxes().length >= 0 }; });
      ok(sheet.days && sheet.rows === 5 && sheet.waits && sheet.img && !sheet.undef, `the installation work package sheet for windows: its dates, the ${sheet.rows} things it installs with quantity and cost, what it waits for, and a picture of only its work`);
      const lookAhead = await page.evaluate(async () => { PIDE.togglePlan(true); PIDE.planDay(PIDE.schedule.first + 40, false); await new Promise(r => setTimeout(r, 100)); const t = document.querySelector("#planNotes").innerText; PIDE.togglePlan(false); PIDE.toggleGantt(true); PIDE.planDay(PIDE.schedule.last, false); return t; });
      ok(/\d of \d ready to release \(\d+% constraint-free\)/.test(lookAhead) && /held by panels-delivered/.test(lookAhead), `the three-week look-ahead: ${(/\d of \d ready[^)]*\)/.exec(lookAhead) || [""])[0]}, the solar work held by the panels`);
      // priced, the chart ends in an S-curve of money spent by each day, which comes to the estimate's drawn work
      const spent = await page.evaluate(async code => {
        PIDE.setCode(code.replace(/^\s+price : .*\n/mg, "").replace(/^(\S+ : part "[^"]+")$/mg, "$1\n  price : per-cubic-metre 400")); await new Promise(r => setTimeout(r, 900)); const g = PIDE.gantt, c = g.curve;
        return { total: c && c.total, drawn: PIDE.estimate.drawn, half: c && c.at(Math.round((PIDE.model.assembly.packages[0].start + c.by.size / 2 + PIDE.model.assembly.packages[0].start) / 2)), rising: c && [...c.by.values()].every((v, i, a) => !i || v >= a[i - 1] - 1e-9), drawn2: !!document.querySelector("#ganttBody .spent") };
      }, original);
      ok(spent.total > 1000 && Math.abs(spent.total - spent.drawn) < 0.01 && spent.rising && spent.drawn2, `priced, the Gantt ends in money spent by each day: never falling, and coming to the estimate's ${Math.round(spent.total).toLocaleString("en-US")} of drawn work by the last day`);
      await page.evaluate(async code => { PIDE.toggleGantt(false); PIDE.setCode(code); await new Promise(r => setTimeout(r, 400)); localStorage.removeItem("pide.code.fourplex"); }, original);
      const f = await page.evaluate(() => {
        const m = PIDE.model, v = m.values, d0 = PIDE.boxOf("c:Ground West Door<1>"); PIDE.joint("Hinge1", "angle", 90); const d1 = PIDE.boxOf("c:Ground West Door<1>"); PIDE.joint("Hinge1", "angle", 0);
        return { comps: PIDE.view.bodies.filter(b => b.mesh).length, light: m.light, sunAt: PIDE.view.sunAt, self: PIDE.view.selfShadow, summer: v["summer-sun"], reach: v["eave-reach"], factor: v["form-factor"], peak: v["solar-peak"], swung: (d1.max[2] - d1.min[2]) - (d0.max[2] - d0.min[2]) };
      });
      ok(f.comps === 24 && f.summer === 68.5 && near(f.reach, 997.6, 1) && near(f.factor, 2.755, 0.01) && near(f.peak, 20.8, 1e-9) && f.swung > 500, `fourplex: 24 pieces, the midsummer sun at ${f.summer}°, the roof reaching ${Math.round(f.reach)} mm to shade the glass, form factor ${f.factor.toFixed(2)}, ${f.peak} kW of panels, and a front door that swings`);
      // what a part is, beside its shape: a kind and a specification, shown in the tree and the parts list
      const said = await page.evaluate(() => { const p = PIDE.model.parts.find(q => q.name === "Solar Panels"), head = PIDE.bomCSV().split("\r\n")[0]; return { kind: p.kind, spec: p.spec, tree: PIDE.tree().some(t => /^solar Solar Panels<1> solar array/.test(t)), csv: /,Tag,Kind,/.test(head) && /peak-kilowatts/.test(head), kinds: PIDE.model.parts.filter(q => q.kind).length, checks: ["checked, passed", "analysis needed", "not checked"].map(st => PIDE.model.checks.filter(c => c.status === st).length + " " + st.replace("checked, ", "")).join(" · ") }; });
      ok(said.kind === "solar array" && said.spec.panels === 52 && near(said.spec["peak-kilowatts"], 20.8, 1e-9) && said.tree && said.csv && said.kinds === 5 && said.checks === "4 passed · 1 analysis needed · 1 not checked", `fourplex: parts say what they are (${said.kinds} of them; the solar array: ${said.spec.panels} panels, ${said.spec["peak-kilowatts"]} kW), in the tree and the parts list`);
      const day = await page.evaluate(() => { const deep = () => { const b = PIDE.boxOf("c:Upper East Door<1>"); return b.max[2] - b.min[2]; }, at = () => PIDE.boxOf("c:Shutter<1>").min[0]; PIDE.setTime(0); const a = [deep(), at()]; PIDE.setTime(3); const b = [deep(), at()]; PIDE.setTime(5); const c = [deep(), at()]; const len = PIDE.clock.length; PIDE.rewind(); return { a, b, c, len }; });
      ok(day.len === 10 && day.b[0] > day.a[0] + 500 && near(day.c[1] - day.a[1], 1800, 1) && day.b[1] > day.a[1] && day.b[1] < day.c[1], "fourplex: keyframes open a door and slide a shutter across through a ten-second day");
      // Play: a click works a door, every door worked is counted, the fourth rings the bell, and Stop puts it all back
      const played = await page.evaluate(async () => {
        const deep = n => { const b = PIDE.boxOf("c:" + n); return Math.round(b.max[2] - b.min[2]); }, wait = ms => new Promise(r => setTimeout(r, ms));
        PIDE.playMode(true); const note = document.querySelector("#playNote").textContent, shut = deep("Ground West Door<1>");
        PIDE.playClick("Ground West Door<1>"); await wait(900); const open = deep("Ground West Door<1>");
        PIDE.playClick("Ground East Door<1>"); PIDE.playClick("Upper West Door<1>"); await wait(100); const three = PIDE.heard.length;
        PIDE.playClick("Ground West Door<1>"); await wait(900);
        const out = { note, shut, open, again: deep("Ground West Door<1>"), visits: PIDE.counters.visits, three, heard: PIDE.heard, button: !document.querySelector("#vPlay").hidden };
        PIDE.playMode(false); return { ...out, after: [PIDE.playing, deep("Ground West Door<1>"), document.querySelector("#playNote").hidden] };
      });
      ok(played.button && /Playing/.test(played.note) && played.open > played.shut + 500 && played.again === played.shut && played.visits === 4 && played.three === 3 && played.heard.slice(-2).join() === "1320,1980" && !played.after[0] && played.after[1] === played.shut && played.after[2], `fourplex plays: a click opens a door (${played.shut} to ${played.open} mm deep) and another shuts it, ${played.visits} visits are counted and the fourth rings the bell, and Stop puts it back`);
      // an exploded view written in the code: the roof lifts by what the model says, and what it does not name stays put
      const apart = await page.evaluate(() => { const y = k => PIDE.view.boxOf(k).min.y, s = document.querySelector("#expAt"), set = v => { s.value = v; s.dispatchEvent(new Event("input")); }; const r0 = y("c:Roof<1>"), w0 = y("c:Walls<1>"); set(50); const r1 = y("c:Roof<1>"), w1 = y("c:Walls<1>"); set(0); return { lift: r1 - r0, walls: w1 - w0, said: PIDE.model.assembly.explodes.length, back: y("c:Roof<1>") - r0 }; });
      ok(apart.said === 4 && near(apart.lift, 2000, 1e-6) && near(apart.walls, 0, 1e-6) && near(apart.back, 0, 1e-6), "fourplex: its exploded view is written in the code (at half, the roof is 2000 up and the walls have not moved)");
      // the schedule on the model: what stands on a day, the critical path, crews in one place, and dates read from P6
      const built = await page.evaluate(async () => {
        const s = PIDE.schedule, w = PIDE.workClashes, vis = () => PIDE.view.bodies.filter(b => b.mesh && b.obj.visible).length, ghost = () => PIDE.view.bodies.filter(b => b.mesh && b.obj.visible && b.mat.transparent).length;
        const out = { days: s.days, critical: s.rows.filter(p => p.critical).map(p => p.name).join(" > "), slack: s.rows.find(p => p.name === "windows").slack, order: s.problems.length, clashes: w.found.map(x => `${x.a} x ${x.b} ${x.days}`).join("; "), compared: w.compared };
        PIDE.planLook("parts"); PIDE.togglePlan(true); PIDE.planDay(s.first, false); out.start = vis(); PIDE.planDay(s.first + 30, false); out.planned = [vis(), ghost()]; PIDE.planDay(s.first + 40, true); out.recorded = [vis(), ghost(), PIDE.standing("roofing", s.first + 40, true)];
        PIDE.planDay(s.last, false); out.end = vis(); out.panel = document.querySelectorAll("#planRows .pk").length + " rows, " + document.querySelectorAll("#planRows .pk.critical").length + " critical, " + document.querySelectorAll("#planNotes .clash").length + " clashes";
        PIDE.planCritical(true); out.onPath = [vis(), ghost()]; PIDE.planCritical(false);
        PIDE.planShow("x0"); out.boxes = PIDE.view.boxes ? PIDE.view.boxes.children.length : 0; PIDE.togglePlan(false); out.closed = [vis(), !PIDE.view.boxes]; PIDE.planLook("boxes");
        return out;
      });
      ok(built.critical === "groundworks > shell-up > roofing > balcony-and-stair > shutters-on > planting" && built.slack === 5 && built.order === 0 && built.start === 0 && built.planned.join() === "2,1" && built.recorded.join() === "2,1,held" && built.end === 24 && built.closed.join() === "24,true", `fourplex schedule: on day one nothing stands, a month in the floors are down and the shell is going up (${built.planned[0]} pieces, ${built.planned[1]} see-through), roofing is held while the shell is unfinished, and the critical path is ${built.critical}`);
      ok(built.clashes === "windows x balcony-and-stair 5; roofing x windows 5" && built.compared === 4 && built.panel === "8 rows, 6 critical, 2 clashes" && built.boxes >= 6 && built.onPath.join() === "24,8", `fourplex schedule: of ${built.compared} pairs planned for the same days, two share a workspace (${built.clashes}), and picking one draws both workspaces and what they share`);
      const read = await page.evaluate(async () => {
        const code = PIDE.code, line = n => PIDE.code.split("\n").find(l => l.trim().startsWith(n + " : package")).trim();
        const xer = ["ERMHDR\t19.12", "%T\tTASK", "%F\ttask_id\ttask_code\ttask_name\ttarget_start_date\ttarget_end_date\tact_start_date\tact_end_date", "%R\t1\tWINDOWS\tWindows and doors\t2027-04-26 08:00\t2027-05-07 17:00\t\t", "%R\t2\tROOFING\tRoof\t2027-04-05 08:00\t2027-04-16 17:00\t2027-04-06 08:00\t", "%R\t3\tX-99\tSomething else\t2027-01-01 08:00\t2027-01-02 17:00\t\t", "%E"].join("\r\n");
        const a = await PIDE.planImport(new File([xer], "plan.xer")); await new Promise(r => setTimeout(r, 300));
        const out = { a, windows: /2027-04-26, 2027-05-07/.test(line("windows")), roofing: /started : 2027-04-06\]/.test(line("roofing")), clashes: PIDE.workClashes.found.map(x => x.a + " x " + x.b).join("; ") };
        const b = await PIDE.planImport(new File(['Activity ID,Activity Name,Start,Finish,Actual Start,Actual Finish\r\nshell-up,"Shell, both storeys",15-Mar-27,02-Apr-27,15-Mar-27,01-Apr-27\r\n'], "plan.csv")); await new Promise(r => setTimeout(r, 300));
        out.b = b; out.shell = /finished : 2027-04-01\]/.test(line("shell-up")); out.done = PIDE.standing("shell-up", PIDE.schedule.first + 40, true); out.broken = !!PIDE.broken;
        PIDE.setCode(code); localStorage.removeItem("pide.code.fourplex"); return out;
      });
      ok(read.a.read === 3 && read.a.matched === 2 && read.a.unmatched === 1 && read.windows && read.roofing && read.b.matched === 1 && read.shell && read.done === "done" && !read.broken, `P6 import: an XER moves the windows and records roofing's start in the code (${read.a.matched} of ${read.a.read} activities matched), a CSV records the shell finished, and the clashes follow (${read.clashes})`);
      ok(f.light && f.light.height === 68.5 && f.sunAt.join() === "0,68.5" && f.self, "fourplex: the model lights itself with its own midsummer sun (the word light), and its parts shade each other");
      // the example is priced: every part but the crowns (which come with their trunks), the rates checked by hand
      const cost = await page.evaluate(() => { PIDE.toggleEstimate(true); const e = PIDE.estimate, row = n => e.rows.find(r => r.name === n); PIDE.toggleEstimate(false);
        return { currency: e.currency, unpriced: e.unpriced.map(u => u.name).join(), walls: row("Walls").amount, garden: row("Yard").quantity, glazing: row("Glazing").amount, shutters: row("Shutter").quantity, drawn: e.drawn, lines: e.lines.length, total: e.total }; });
      ok(cost.currency === "$" && cost.unpriced === "Crown" && near(cost.walls, 128.935 * 1300, 80) && near(cost.garden, 495.2, 0.01) && near(cost.glazing, 38.88 * 1300, 0.01) && cost.shutters === 4 && cost.lines === 8 && near(cost.total, (cost.drawn + 571000) * 1.075 * 1.1, 0.01) && cost.total > 1200000 && cost.total < 1500000,
        `fourplex estimate: $${Math.round(cost.total).toLocaleString("en-US")} in all ($${Math.round(cost.drawn).toLocaleString("en-US")} drawn), the lawn ${cost.garden.toFixed(1)} m², the glass ${(cost.glazing / 750).toFixed(2)} m², and only the crowns not priced`);
      const grouped = await page.evaluate(async () => {
        PIDE.toggleEstimate(true); const pick = by => { document.querySelector(`#costBy [data-by="${by}"]`).click(); return [...document.querySelectorAll("#costRows .crow .amt")].map(x => +x.textContent.replace(/[^0-9.]/g, "")); };
        const packages = pick("package"), areas = pick("area"); pick("part"); const drawn = PIDE.estimate.drawn; PIDE.toggleEstimate(false); return { packages, areas, drawn };
      });
      const add = list => list.reduce((s, x) => s + x, 0);
      ok(grouped.packages.length === 8 && grouped.areas.length === 5 && Math.abs(add(grouped.packages) - grouped.drawn) < 5 && Math.abs(add(grouped.areas) - grouped.drawn) < 5, `the estimate by package (8) and by work area (5), each adding up to the drawn work`);
      // everything worked out, as Sprout, reads back in Sprout: the parts, where each component stands, the schedule, the total
      const record = await page.evaluate(() => {
        const S = window.Sprout3, cell = S.load(PIDE.modelSprout(), {}), f = S.fieldsOf(cell), count = k => f.get(k) ? S.partsOf(f.get(k)).length : -1;
        return { parts: count("parts"), placed: count("placed"), schedule: count("schedule"), checks: count("checks"), total: f.get("total"), want: { parts: PIDE.model.parts.length, placed: PIDE.model.assembly.comps.length, schedule: PIDE.schedule.rows.length, checks: PIDE.model.checks.length, total: PIDE.estimate.total } };
      });
      ok(record.parts === record.want.parts && record.placed === record.want.placed && record.schedule === record.want.schedule && record.checks === record.want.checks && Math.abs(record.total - record.want.total) < 0.01,
        `everything worked out, saved as Sprout, reads back in Sprout: ${record.parts} parts, ${record.placed} placed, ${record.schedule} packages, ${record.checks} checks, total ${Math.round(record.total).toLocaleString("en-US")}`);
    }
    if (id === "rack") {
      // the pipe-rack module: valve V-102 says what it is, its flanges are compared, the checks stand where they stand,
      // the schedule finds two crews in one place, and a click on the handwheel opens the valve
      const rack = await page.evaluate(async () => {
        const m = PIDE.model, s = PIDE.schedule, w = PIDE.workClashes, by = Object.fromEntries(m.checks.map(c => [c.name, c.status]));
        const out = { valve: PIDE.tree().find(t => /Gate Valve<1>/.test(t)), spec: m.parts.find(p => p.tag === "V-102").spec, flanges: m.checks.filter(c => c.joint && c.status === "checked, passed").length, by, count: PIDE.tree().find(t => /^Checks /.test(t)),
          critical: s.rows.filter(p => p.critical).map(p => p.name).join(" > "), clashes: w.found.map(x => `${x.a} x ${x.b} ${x.days}`).join("; "), unplaced: w.unplaced, held: PIDE.standing("valve-in", s.last, true), clash: PIDE.view.bodies.length };
        PIDE.playMode(true); const top = PIDE.boxOf("c:Stem<1>").max[1]; PIDE.playClick("Handwheel<1>"); await new Promise(r => setTimeout(r, 3200)); out.rise = PIDE.boxOf("c:Stem<1>").max[1] - top; out.worked = PIDE.counters["times-worked"]; PIDE.playMode(false);
        return out;
      });
      ok(/V-102 · valve/.test(rack.valve) && rack.spec.rating === 300 && rack.flanges === 6 && rack.by.rated === "checked, passed" && rack.by.growth === "analysis needed" && rack.by.reach === "not checked" && rack.count === "Checks 1 analysis needed · 1 not checked · 8 passed", `rack: V-102 says what it is and is rated ${rack.spec.rating} psi; six flange comparisons pass; ${rack.count}`);
      ok(rack.critical === "footings-poured > steel-up > steam-spools > valve-in > pressure-test" && rack.clashes === "utility-in x tray-in 3" && rack.unplaced === 1 && rack.held === "held" && near(rack.rise, 160, 1) && rack.worked === 1, `rack: critical path ${rack.critical}; the utility and tray crews share a workspace for 3 days; the valve's install is held until it is delivered; a click on the handwheel raises the stem ${Math.round(rack.rise)} mm`);
      const cost = await page.evaluate(() => { PIDE.toggleEstimate(true); const e = PIDE.estimate, row = n => e.rows.find(r => r.name === n); PIDE.toggleEstimate(false);
        return { currency: e.currency, unpriced: e.unpriced.map(u => u.name).join(), steel: row("Steel Frame").quantity, spool: row("Steam Spool A").quantity, valve: row("Gate Valve").amount, drawn: e.drawn, total: e.total }; });
      ok(cost.currency === "$" && cost.unpriced === "Stem,Handwheel" && near(cost.steel, 4655, 5) && near(cost.spool, 9.399, 0.001) && cost.valve === 7500 && near(cost.total, (cost.drawn + 27100) * 1.1 * 1.12, 0.01),
        `rack estimate: $${Math.round(cost.total).toLocaleString("en-US")} in all; ${Math.round(cost.steel)} kg of steel (the I-sections, not the solid boxes drawn round them), ${cost.spool.toFixed(2)} m of spool A, V-102 at $${cost.valve}`);
    }
    if (id === "arm") {
      // the robot arm: its own round never clashes, and in Play each key nudges a joint on from where it is
      const arm = await page.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms)), key = k => window.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true })), angle = n => +document.querySelector(`[data-joint="${n}.angle"]`).value;
        const clear = []; for (const t of [0, 2, 5.5]) { PIDE.setTime(t); document.querySelector("#clashBtn").click(); await wait(700); clear.push(/^No clashes between 8/.test(document.querySelector("#clashOut").innerText)); }
        PIDE.rewind(); PIDE.playMode(true); const from = angle("Hinge1"); key("ArrowLeft"); key("ArrowLeft"); await wait(450); const to = angle("Hinge1");
        for (let i = 0; i < 14; i++) key("ArrowLeft"); await wait(450); const stop = angle("Hinge1"); key(" "); await wait(400);
        const out = { clear, length: PIDE.clock.length, from, to, stop, picks: PIDE.counters.picks, keys: document.querySelectorAll("#playNote button[data-key]").length }; PIDE.playMode(false); return out;
      });
      ok(arm.clear.every(Boolean) && arm.length === 8 && near(arm.to - arm.from, 30, 0.5) && arm.stop === 170 && arm.picks === 1 && arm.keys === 9, `arm: its eight-second round stays clear of itself; two presses of the left arrow turn it ${Math.round(arm.to - arm.from)}°, sixteen stop at its limit (${arm.stop}°), and Space works the grip`);
      const program = await page.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        const centre = k => { const e = PIDE.view.bodies.find(b => b.key === k).obj.matrix.elements; return [e[12], e[13], e[14]]; };
        const pads = k => { const e = PIDE.view.bodies.find(b => b.key === k).obj.matrix.elements; return [0, 1, 2].map(i => e[12 + i] + 93 * e[i]); };   // the middle of a finger's pads
        const gap = () => { const b = centre("c:Box<1>"), a = pads("c:Finger<1>"), c = pads("c:Finger<2>"); return Math.hypot(...[0, 1, 2].map(i => b[i] - (a[i] + c[i]) / 2)); };
        const at = t => { PIDE.setTime(t); return { box: centre("c:Box<1>"), gap: gap() }; };
        const start = at(0), held = at(2), over = at(2.7), down = at(3.5), left = at(4);   // above the box; carrying it; over the drop-off; let go; lifted clear
        PIDE.rewind(); PIDE.playMode(true); for (let i = 0; i < 150 && !PIDE.counters["boxes-moved"]; i++) await wait(100); const moved = PIDE.counters["boxes-moved"]; PIDE.playMode(false); PIDE.rewind();
        return { start, held, over, down, left, moved, motions: PIDE.model.assembly.motions.length };
      });
      ok(program.motions === 7 && near(program.start.gap, 250, 1) && near(program.start.box[1], 30, 1) && near(program.held.gap, 0, 0.5) && near(program.held.box[1], 280, 1) && near(program.over.box[2], 606, 2)
        && near(program.down.box[1], 30, 1) && near(program.left.gap, 250, 1) && near(program.left.box[1], 30, 1) && near(program.left.box[2], 606, 2) && program.moved === 1,
        `arm: its program carries the box in the grip (${program.held.gap.toFixed(1)} mm off the pads' middle) from one pad to the other, ${Math.round(program.left.box[2] - program.start.box[2])} mm across, leaves it standing there as the grip lifts clear, and counts it moved in Play`);
    }
    if (id === "turbine") {
      // the wind turbine: the wind sets the speed and the power, Space brakes the rotor and R lets it go
      const mill = await page.evaluate(async () => {
        const v = PIDE.model.values, wait = ms => new Promise(r => setTimeout(r, ms)), key = k => window.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
        const turn = () => { const e = PIDE.view.bodies.find(b => b.key === "c:Rotor<1>").obj.matrix.elements; return Math.atan2(e[1], e[0]) * 180 / Math.PI; };
        PIDE.setTime(1); const one = turn(); PIDE.rewind(); PIDE.playMode(true); await wait(300); key(" "); await wait(2700); const braked = turn(); await wait(200); const still = turn(); key("r"); await wait(300); const free = turn();
        const out = { rpm: v["turns-a-minute"], kw: v["power-kilowatts"], clear: v["ground-clearance"], one, braked, still, free, stops: PIDE.counters.stops, checks: PIDE.model.checks.map(c => c.status).join(" · ") }; PIDE.playMode(false); return out;
      });
      ok(near(mill.rpm, 24.58, 0.01) && near(mill.kw, 168.8, 0.1) && near(mill.clear, 21.8, 1e-6) && near(mill.one, mill.rpm * 6, 0.01) && near(mill.braked, 0, 0.01) && near(mill.still, 0, 0.01) && Math.abs(mill.free) > 5 && mill.stops === 1 && mill.checks === "checked, passed · checked, passed · analysis needed · not checked", `turbine: 8 m/s of wind turns it ${mill.rpm.toFixed(1)} times a minute for ${Math.round(mill.kw)} kW; Space brakes the rotor to a stop and R lets it turn again`);
    }
    if (id === "gearbox") {
      // the drawing sheet's extras: inches, a stamp, your own notes, an exploded 3D view, mass and material, a revision row
      const extras = await page.evaluate(async () => {
        const { buildDrawing } = await import("./drawing.js"), base = { title: "T", file: "gearbox.sp", date: "2026-11-29", dwgNo: "X-1", colorOf: () => "#888", sheet: "A3" }; let spread = 0;
        const ink = c => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4 * 97) if (d[i] < 200) n++; return n; };
        const plain = ink((await buildDrawing(PIDE.view, PIDE.model, base)).canvas);
        const full = ink((await buildDrawing(PIDE.view, PIDE.model, { ...base, units: "inch", stamp: "Confidential", notes: "Deburr all edges\nGrease the teeth", rev: "B", revNote: "Wider base", drawnBy: "Ada Byron", material: "Steel", mass: "25.6 kg", exploded: true, explode: on => { spread += on ? 1 : -1; const s = document.querySelector("#expAt"); s.value = on ? 60 : 0; s.dispatchEvent(new Event("input")); } })).canvas);
        const form = document.querySelector("#drawForm"); return { plain, full, spread, at: document.querySelector("#expAt").value, fields: ["units", "iso", "revNote", "stamp", "notes"].every(n => form.elements[n]), print: !!document.querySelector("#drawPrint") };
      });
      ok(extras.full > extras.plain * 1.03 && extras.spread === 0 && extras.at === "0" && extras.fields && extras.print, `drawing extras: inches, a stamp, notes, a revision row and an exploded view add to the sheet (${extras.plain} to ${extras.full} inked samples), the parts go back together after, and the form has the fields and a Print button`);

      // the gearbox: the wheel turns a third as fast the other way, and the teeth never run into each other
      const box = await page.evaluate(async () => {
        const turn = k => { const e = PIDE.view.bodies.find(b => b.key === k).obj.matrix.elements; return Math.atan2(e[1], e[0]) * 180 / Math.PI; }, clear = [];
        for (const t of [0, 0.1, 0.33, 1.234]) { PIDE.setTime(t); document.querySelector("#clashBtn").click(); await new Promise(r => setTimeout(r, 700)); clear.push(/^No clashes between 7/.test(document.querySelector("#clashOut").innerText)); }
        PIDE.joint("Hinge1", "angle", 60); const dragged = turn("c:Wheel<1>"); PIDE.setTime(1.6); const past = turn("c:Wheel<1>");   // geared: the wheel follows a drag, and does not jump as the pinion passes half a turn
        PIDE.setTime(0.75); const out = { clear, dragged, past, pinion: turn("c:Pinion<1>"), wheel: turn("c:Wheel<1>"), ratio: PIDE.model.values.ratio, apart: PIDE.model.values["shaft-distance"], bolts: PIDE.model.parts.filter(p => p.kind === "bolt").length, comps: PIDE.view.bodies.filter(b => b.mesh).length }; PIDE.rewind(); return out;
      });
      ok(box.clear.every(Boolean) && near(box.pinion, 90, 1e-6) && near(box.wheel, -30, 1e-6) && box.ratio === 3 && box.apart === 120 && box.comps === 7 && near(box.dragged, -20, 1e-6) && near(box.past, -64, 1e-6), `gearbox: 15 teeth drive 45, shafts ${box.apart} mm apart; a quarter turn of the pinion is ${Math.round(-box.wheel)}° of the wheel the other way, and the teeth stay clear all the way round`);
    }
    if (id === "house") {
      const h = await page.evaluate(() => { const b0 = PIDE.boxOf("c:Sliding Door<1>"), d0 = PIDE.boxOf("c:Front Door<1>"); PIDE.joint("Slider1", "at", 3900); PIDE.joint("Hinge1", "angle", 90); const b1 = PIDE.boxOf("c:Sliding Door<1>"), d1 = PIDE.boxOf("c:Front Door<1>"); PIDE.joint("Slider1", "at", 0); PIDE.joint("Hinge1", "angle", 0); return { slid: b1.min[0] - b0.min[0], doorDeep: d1.max[2] - d1.min[2], comps: PIDE.model.assembly.comps.length }; });
      ok(h.comps === 17 && Math.abs(h.slid - 3900) < 1e-3 && h.doorDeep > 1000, `house: 17 components, the glass wall slides ${Math.round(h.slid)} mm and the door swings open`);
      // in Play, what can be clicked shows itself: a ringing mark with its name over each, the button says how many, and the tip says what a click does
      const shows = await page.evaluate(async () => {
        localStorage.removeItem("pide.played.house"); PIDE.rebuild(); await new Promise(r => setTimeout(r, 300)); const b = document.querySelector("#vPlay"), before = { invite: b.classList.contains("invite"), tries: b.dataset.tries };
        PIDE.playMode(true); await new Promise(r => setTimeout(r, 400)); const marks = [...document.querySelectorAll(".playMark")].filter(m => !m.hidden).map(m => m.innerText.trim()).sort(); const how = [...document.querySelectorAll("#playNote .howto li")].map(li => li.textContent);
        const glows = PIDE.view.bodies.filter(x => x.mat.emissive && x.mat.emissive.r > 0.01).length, said = PIDE.model.assembly.events.map(e => e.actions.map(PIDE.actionText).join(", then "));
        const open = PIDE.boxOf("c:Front Door<1>"); document.querySelector('.playMark[data-key="c:Front Door<1>"]').click(); await new Promise(r => setTimeout(r, 1100)); const moved = PIDE.boxOf("c:Front Door<1>");
        PIDE.playMode(false); return { how, before, after: b.classList.contains("invite"), marks, gone: !document.querySelectorAll(".playMark").length, glows, said, swung: Math.abs(moved.max[2] - open.max[2]) + Math.abs(moved.min[0] - open.min[0]) };
      });
      ok(shows.how.length === 2 && shows.how[0].startsWith("Front Door (click) swing 0 ↔ 95") && shows.before.invite && shows.before.tries === "2" && !shows.after && shows.marks.join() === "Front Door,Sliding Door" && shows.glows === 2 && shows.gone && shows.said[0] === "swing 0 ↔ 95, then makes a click" && shows.swung > 100,
        `Play shows what is interactive: the button rings with ${shows.before.tries} things to try, marks name ${shows.marks.join(" and ")}, they glow, clicking a mark works the door, and the tip reads "${shows.said[0]}"`);
      // walk: in at the front, aim at the door and click it open, walk at it shut and the door stops you; jump and land
      const walked = await page.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms)); PIDE.startWalk(); await wait(300); PIDE.walkView(false); const w = PIDE.view.walk, THREE = w.cam.position.constructor;
        // stand in front of the front door, face it, and walk into the wall beside it
        const door = PIDE.boxOf("c:Front Door<1>"), mid = [0, 1, 2].map(i => (door.min[i] + door.max[i]) / 2), thin = door.max[0] - door.min[0] < door.max[2] - door.min[2] ? 0 : 2;
        const out = [1, -1].map(side => { const p = mid.slice(); p[thin] += side * 3000; return p; });
        w.feet.set(out[0][0], door.min[1] + 5, out[0][2]); w.vy = 0; await wait(200);
        const face = () => { const c = w.cam.position, d = [mid[0] - c.x, mid[1] - c.y, mid[2] - c.z]; w.yaw = Math.atan2(-d[0], -d[2]); w.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); };
        face(); await wait(100); if (!PIDE.walkAim()) { w.feet.set(out[1][0], door.min[1] + 5, out[1][2]); await wait(200); face(); await wait(100); }
        const aimed = !!PIDE.walkAim(), before = PIDE.boxOf("c:Front Door<1>"); PIDE.walkUse(); await wait(1200); const after = PIDE.boxOf("c:Front Door<1>");
        const opened = Math.abs(after.min[0] - before.min[0]) + Math.abs(after.max[2] - before.max[2]);
        // walk at the wall beside the door: the walls stop you short of it
        PIDE.playClick("Front Door<1>"); await wait(1200); const plane = (door.min[thin] + door.max[thin]) / 2, gap0 = Math.abs([w.feet.x, 0, w.feet.z][thin] - plane);
        face(); w.pitch = 0; const at = w.feet.clone(); w.keys.add("w"); for (let i = 0; i < 120; i++) { w.step(w.last + 50); if (i % 10 === 0) await wait(0); } w.keys.clear(); const went = w.feet.distanceTo(at), gap = Math.abs([w.feet.x, 0, w.feet.z][thin] - plane);
        const stand = w.feet.y; w.wantJump = true; for (let i = 0; i < 3; i++) w.step(w.last + 50); const rose = w.feet.y - stand; for (let i = 0; i < 40; i++) w.step(w.last + 50); const back = Math.abs(w.feet.y - stand);
        PIDE.stopWalk(); return { scale: w.scale, aimed, opened: Math.round(opened), went: Math.round(went), gap0: Math.round(gap0), gap: Math.round(gap), rose: Math.round(rose), back: Math.round(back), playing: PIDE.playing, walking: !!PIDE.view.walk };
      });
      const behind = await page.evaluate(async () => {
        PIDE.startWalk(); PIDE.walkView(true); const w = PIDE.view.walk; w.keys.add("d"); for (let i = 0; i < 10; i++) w.step(w.last + 50); w.keys.clear();
        const out = { shown: w.figure.visible, back: w.cam.position.distanceTo(w.feet), turned: Math.abs(w.facing - w.yaw) > 0.5, legs: Math.abs(w.figure.userData.legs[0].rotation.x) > 0.01 || Math.abs(w.figure.userData.legs[1].rotation.x) > 0.01 };
        PIDE.walkView(false); out.hidden = !w.figure.visible; PIDE.stopWalk(); return out;
      });
      const flew = await page.evaluate(() => { PIDE.startWalk(); const w = PIDE.view.walk; PIDE.walkFly(true); const y0 = w.feet.y; w.keys.add(" "); for (let i = 0; i < 40; i++) w.step(w.last + 50); w.keys.delete(" "); const up = w.feet.y - y0; for (let i = 0; i < 20; i++) w.step(w.last + 50); const held = w.feet.y - y0; PIDE.walkFly(false); for (let i = 0; i < 80; i++) w.step(w.last + 50); const landed = w.feet.y - y0; PIDE.stopWalk(); return { up, held, landed }; });
      ok(flew.up > 1000 && Math.abs(flew.held - flew.up) < 1 && Math.abs(flew.landed) < 1, `flying (F): Space rises ${Math.round(flew.up)} mm, letting go hovers, and F again comes down to the ground`);
      // while walking, the page's own shortcuts wait: C, J and L open nothing; the walk's menu has its own keys
      const keysKept = await page.evaluate(() => { PIDE.startWalk(); for (const k of ["c", "j", "l", "1"]) window.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true })); const out = { estimate: !document.querySelector("#estimate").hidden, look: !document.querySelector("#look").hidden, walking: !!PIDE.view.walk }; PIDE.stopWalk(); return out; });
      ok(!keysKept.estimate && !keysKept.look && keysKept.walking, "while walking, the page's shortcuts wait: C, J, L and 1 open nothing and the walk goes on");
      ok(behind.shown && behind.back > 1500 && behind.turned && behind.hidden, `walking seen from behind: a figure ${Math.round(behind.back)} mm in front of the camera turns to the way it walks, and V hides it again`);
      await page.evaluate(() => { PIDE.startWalk(); PIDE.view.walk.keys.add("w"); }); await page.click("#walkRec"); await page.waitForTimeout(1500);
      const [film] = await Promise.all([page.waitForEvent("download"), page.click("#walkRec")]); const filmSize = fs.statSync(await film.path()).size; await page.evaluate(() => PIDE.stopWalk());
      ok(/-walk-through\.(mp4|webm)$/.test(film.suggestedFilename()) && filmSize > 20000, `a walk-through is recorded as you go: ${film.suggestedFilename()}, ${Math.round(filmSize / 1024)} KB`);
      ok(walked.scale === 1 && walked.aimed && walked.opened > 100 && walked.went > 1000 && walked.gap > 250 && walked.gap < 1000 && walked.rose > 100 && walked.back < 50 && !walked.walking && !walked.playing,
        `walking in the house: a full-size person aims at the front door and opens it with a click, walks ${walked.went} mm up to it shut and stops ${walked.gap} mm short, jumps ${walked.rose} mm and lands; leaving stops Play`);
      // a right click opens a menu for what is under it; a middle click turns the view about the point clicked
      const vpBox = await page.evaluate(() => { const c = document.querySelector("#vp canvas").getBoundingClientRect(); PIDE.view.view("iso"); return [c.left, c.top, c.width, c.height]; }); await page.waitForTimeout(500);
      const at = [vpBox[0] + vpBox[2] * 0.62, vpBox[1] + vpBox[3] * 0.55];
      await page.mouse.move(...at); await page.mouse.down({ button: "right" }); await page.mouse.up({ button: "right" }); await page.waitForTimeout(150);
      const menu = await page.evaluate(() => [...document.querySelectorAll("#ctxMenu button")].map(x => x.firstChild.textContent));
      await page.click('#ctxMenu button:has-text("Cut a section")'); await page.waitForTimeout(200);
      const cut = await page.evaluate(() => { const s = PIDE.view.section; PIDE.sectionThrough(null); return { s, gone: !PIDE.view.section, shut: document.querySelector("#ctxMenu").hidden }; });
      const t0 = await page.evaluate(() => PIDE.view.controls.target.toArray());
      await page.mouse.move(...at); await page.mouse.down({ button: "middle" }); await page.mouse.up({ button: "middle" }); await page.waitForTimeout(600);
      const t1 = await page.evaluate(() => PIDE.view.controls.target.toArray());
      ok(menu.includes("Hide it") && menu.includes("Walk from here") && menu.includes("Download it as an STL") && cut.s && cut.s.at > 0 && cut.s.at < 1 && cut.gone && cut.shut && Math.hypot(t1[0] - t0[0], t1[1] - t0[1], t1[2] - t0[2]) > 100,
        `right click: a menu of ${menu.length} things to do with the part (${menu.slice(0, 3).join(", ")}…), a section through the point clicked; a middle click turns the view about that point`);
      // ---- the viewport, polished: the camera from the keyboard, the triad, measuring, the section, hiding and drawings
      const cam = await page.evaluate(async () => {
        const v = PIDE.view, sl = ms => new Promise(r => setTimeout(r, ms)), d = () => v.getCamera().d, out = {};
        v.view("front"); await sl(900); document.body.focus();
        const key = (k, o = {}) => document.body.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, ...o }));
        key("ArrowLeft"); key("ArrowLeft");
        await sl(900); out.turned = d();   // two presses in quick succession add up: 30° round
        const h0 = v.getCamera().h; key("+"); await sl(900); out.zoom = h0 / v.getCamera().h;
        const t0 = v.controls.target.clone(); key("ArrowRight", { shiftKey: true }); await sl(900); out.slid = v.controls.target.distanceTo(t0) > 1;
        // front to back swings round the side at an even distance, not through the middle of the model
        v.view("front"); await sl(900); v.view("back"); let mids = []; for (let i = 0; i < 12 && v.tw; i++) { await sl(40); mids.push(d()); } await sl(800);
        out.swing = mids.every(m => Math.abs(Math.hypot(...m) - 1) < 1e-6 && Math.abs(m[1]) < 1e-6) && mids.some(m => Math.abs(m[0]) > 0.3); out.back = d();
        // the triad: a click on its Y letter looks from the top, and again from the bottom
        const r = v.renderer.domElement.getBoundingClientRect(), s = v._triadSize(), x0 = r.left + (v.inset || 0) + 6, y0 = r.bottom - 30 - s;
        v.triCam.updateMatrixWorld(); const p = new (v.camera.position.constructor)(0, 1.32, 0).project(v.triCam), at = { clientX: x0 + (p.x + 1) / 2 * s, clientY: y0 + (1 - p.y) / 2 * s };
        out.triad = v._triadHit(at); out.miss = v._triadHit({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
        v.view("iso"); await sl(900); return out;
      });
      ok(near(cam.turned[0], 0.5, 1e-3) && near(cam.turned[2], Math.cos(Math.PI / 6), 1e-3) && near(cam.zoom, 1.25, 1e-3) && cam.slid && cam.swing && near(cam.back[2], -1, 1e-6) && cam.triad === "top" && cam.miss === null,
        "the camera from the keyboard: two arrows turn it 30°, + zooms, Shift and an arrow slides it; front to back swings round the side; a click on the triad's Y looks from the top");
      const meas = await page.evaluate(async () => {
        const v = PIDE.view, sl = ms => new Promise(r => setTimeout(r, ms)), b = v.box(), r = v.renderer.domElement.getBoundingClientRect();
        const at = (fx, fy, fz) => { const q = b.min.clone().set(b.min.x + (b.max.x - b.min.x) * fx, b.min.y + (b.max.y - b.min.y) * fy, b.min.z + (b.max.z - b.min.z) * fz).project(v.camera); return { clientX: r.left + (q.x + 1) / 2 * r.width, clientY: r.top + (1 - q.y) / 2 * r.height }; };
        PIDE.toggleInspect(true, false); PIDE.setMeasuring(true);
        const h1 = v._hit(at(0.2, 0.1, 0.98)), h2 = v._hit(at(0.7, 0.1, 0.5)); PIDE.hoverTip(h1, at(0.2, 0.1, 0.98)); const ring = v.snapOn;
        PIDE.measurePick(h1); PIDE.measurePick(h2); v.render();
        const dot = v.measureG.children.find(o => o.userData.dot), s0 = dot.scale.x, h0 = v.half; v.zoomBy(2); await sl(800); v.render(); const s1 = dot.scale.x;
        const legs = v.measureG.children.filter(o => o.userData.leg).map(o => o.userData.leg).join(""), text = document.querySelector("#measOut").textContent, pressed = document.querySelector("#measBtn").getAttribute("aria-pressed");
        // a drawing sheet leaves the measuring marks out, and puts them back after
        const { buildDrawing } = await import("./drawing.js"); let seen = false; const was = v.renderer.render.bind(v.renderer);
        v.renderer.render = (sc, c) => { if (v.cap && v.measureG.visible) seen = true; return was(sc, c); };
        try { await buildDrawing(v, PIDE.model, { title: "T", file: "t.sp", date: "", dwgNo: "T", colorOf: () => "#888" }); } finally { v.renderer.render = was; }
        const after = v.measureG.visible, esc = () => document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        esc(); const stopped = !v.snapOn && document.querySelector("#measBtn").getAttribute("aria-pressed") === "false";
        esc(); const shut = document.querySelector("#inspect").hidden;
        return { hit: !!(h1 && h2), ring, ratio: s0 / s1, legs, text, pressed, seen, after, stopped, shut };
      });
      ok(meas.hit && meas.ring && near(meas.ratio, 2, 0.05) && meas.legs.length >= 1 && /^[\d,]+(\.\d)? mm/.test(meas.text) && /,/.test(meas.text) && meas.pressed === "true" && !meas.seen && meas.after && meas.stopped && meas.shut,
        `measuring: a ring marks where a click lands, the dots keep their size as the view zooms, the legs ${meas.legs} are drawn, the readout is grouped (${meas.text.split(" ·")[0]}); a drawing leaves the marks out; Esc stops measuring, then shuts Inspect`);
      const sec = await page.evaluate(async () => {
        const v = PIDE.view, mats = () => v.bodies.map(b => b.mat.version), out = {};
        PIDE.sectionThrough("x", [4321, 0, 0]); const p = v.sectionPlane; out.at = p.normal.x > 0 ? -p.constant : p.constant;
        const v0 = mats(); const s = document.querySelector("#secAt"); s.value = 30; s.dispatchEvent(new Event("input")); s.value = 31.4; s.dispatchEvent(new Event("input"));
        out.same = mats().every((x, i) => x === v0[i]); out.cap = v.bodies.find(b => b.cap).cap.material.color.getHex() !== 0x5c5c5c;
        await new Promise(r => setTimeout(r, 0));   // the pressed state follows the class a moment after
        out.pressed = document.querySelector('#secAxis [data-a="x"]').getAttribute("aria-pressed"); out.text = document.querySelector("#secAtv").textContent;
        const before = mats(); for (let i = 0; i < 5; i++) PIDE.explode(); PIDE.sectionThrough(null); out.calm = v.bodies.every((b, i) => b.mat.version - before[i] <= 1);
        const v1 = mats(); for (let i = 0; i < 5; i++) PIDE.explode(); out.idle = mats().every((x, i) => x === v1[i]); PIDE.toggleInspect(false, false);
        return out;
      });
      ok(near(sec.at, 4321, 1) && sec.same && sec.cap && sec.pressed === "true" && /^X [\d,]+ mm$/.test(sec.text) && sec.calm && sec.idle,
        `section: a cut through a point lands on it (${Math.round(sec.at)}), moving it makes no new shaders, the cut faces take each part's colour, the readout is grouped (${sec.text}); with no cut, the frame-by-frame path does nothing to the materials`);
      const vis = await page.evaluate(() => {
        // the biggest component: hidden, what F frames is smaller than the whole
        const size = b => { const x = PIDE.view.boxOf(b.key); return x.max.x - x.min.x + x.max.z - x.min.z; }, k = PIDE.view.bodies.filter(b => b.comp).sort((a, b) => size(b) - size(a))[0].key;
        PIDE.hoverKey = k; PIDE.hideTarget(); const fitBox = PIDE.view.box(true), all = PIDE.view.box(); PIDE.showAll();
        return { name: PIDE.keyName(k), expected: k.slice(2), hidden: !fitBox.equals(all), style: (document.querySelector("#vStyle").click(), document.querySelector("#vStyle").getAttribute("aria-label")), back: (document.querySelector("#vStyle").click(), document.querySelector("#vStyle").click(), PIDE.view.style) };
      });
      ok(vis.name === vis.expected && vis.hidden && vis.style === "Display style: Shaded" && vis.back === 0, "hide and fit: a hidden part is left out of what F frames; the style button names the style it shows");
      // walking: Home goes back to the start, the wheel's lens narrows and widens, and leaving puts the view back as it was
      const walk2 = await page.evaluate(async () => {
        const v = PIDE.view, before = v.getCamera(); PIDE.startWalk(); const w = v.walk; w.feet.x += 5000; w.lens(-4); const narrow = w.cam.fov;
        document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true })); const home = w.feet.distanceTo(w.start.feet), fov = w.cam.fov;
        PIDE.stopWalk(); const after = v.getCamera(); return { narrow, home, fov, back: after.t.every((x, i) => Math.abs(x - before.t[i]) < 1e-3) && Math.abs(after.h - before.h) < 1e-3 };
      });
      ok(walk2.narrow < 72 && walk2.home === 0 && walk2.fov === 72 && walk2.back, `walking: the wheel narrows the lens (${Math.round(walk2.narrow)}°), Home brings you back to the start, and the view comes back as it was`);
      // N looks square to the face under the pointer
      const square = await page.evaluate(async () => {
        const v = PIDE.view, b = v.box(), r = v.renderer.domElement.getBoundingClientRect(), q = b.min.clone().set(b.min.x + (b.max.x - b.min.x) * 0.4, b.min.y + (b.max.y - b.min.y) * 0.1, b.max.z - (b.max.z - b.min.z) * 0.02).project(v.camera);
        const at = { clientX: r.left + (q.x + 1) / 2 * r.width, clientY: r.top + (1 - q.y) / 2 * r.height }, h = v._hit(at); if (!h) return null;
        PIDE.hoverTip(h, at); document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "n", bubbles: true })); await new Promise(x => setTimeout(x, 1000));
        const d = v.getCamera().d, n = h.normal; v.view("iso"); await new Promise(x => setTimeout(x, 800)); return d[0] * n.x + d[1] * n.y + d[2] * n.z;
      });
      ok(square > 0.999, `N looks square to the face under the pointer (the view's direction and the face's normal agree to ${square && square.toFixed(4)})`);
      // a drawing on a small sheet keeps as much of the parts list as fits; the PDF says what it is
      const small = await page.evaluate(async () => {
        const { buildDrawing, drawingPDF } = await import("./drawing.js");
        const { canvas, scale } = await buildDrawing(PIDE.view, PIDE.model, { sheet: "A4", title: "A modern house with a title far too long for its cell in the title block", file: "house.sp", date: "", dwgNo: "XTR-HOUSE-001", colorOf: () => "#888" });
        const pdf = new Uint8Array(await (await drawingPDF(canvas, { title: "Maison d'été", author: "Zoë" })).arrayBuffer()), tail = new TextDecoder("latin1").decode(pdf.slice(-700));
        return { scale, w: canvas.width, bin: pdf[9] === 0x25 && pdf[10] > 127, info: /\/Info 6 0 R/.test(tail), title: /\/Title <FEFF[0-9A-F]+>/.test(new TextDecoder("latin1").decode(pdf)) };
      });
      ok(small.w === 297 * 8 && small.bin && small.info && small.title, `an A4 drawing sheet at ${small.scale}; its PDF has a binary marker and its title and author`);
    }
    if (id === "tysbyke") {
      // parts on tilted axes (the fork on the steering axis, the saddle on the seat tube) land where they were modeled
      const same = (a, b) => a && b && [0, 1, 2].every(i => near(a.min[i], b.min[i], 0.01) && near(a.max[i], b.max[i], 0.01));
      const fork = s.parts.find(p => p.name === "Fork").bbox, seat = s.parts.find(p => p.name === "Saddle").bbox;
      ok(s.comps.length === 12 && same(await page.evaluate(() => PIDE.boxOf("c:Fork<1>")), fork) && same(await page.evaluate(() => PIDE.boxOf("c:Saddle<1>")), seat), "tysbyke: 12 components, the fork and saddle seated on their tilted axes");
      const w0 = await page.evaluate(() => PIDE.boxOf("c:Front Wheel<1>"));
      await page.evaluate(() => PIDE.joint("Hinge1", "angle", 30));
      const w1 = await page.evaluate(() => PIDE.boxOf("c:Front Wheel<1>"));
      ok(w1.max[2] - w1.min[2] > (w0.max[2] - w0.min[2]) + 100, "tysbyke: steering turns the front wheel");
      // no clashes between the moving parts and what they turn past, straight ahead and at full lock both ways
      const clashes = await page.evaluate(async () => {
        const { overlap } = await import("./cad.js"), B = k => { const b = PIDE.view.bodies.find(x => x.key === "c:" + k); return { mesh: b.mesh, place: b.place }; };
        const pairs = [["Frame<1>", "Fork<1>"], ["Frame<1>", "Tire<2>"], ["Fork<1>", "Tire<2>"], ["Fork<1>", "Front Wheel<1>"], ["Frame<1>", "Rear Wheel<1>"], ["Frame<1>", "Tire<1>"], ["Battery<1>", "Tire<2>"]], out = [];
        for (const lock of [0, 40, -40]) { PIDE.joint("Hinge1", "angle", lock); for (const [a, b] of pairs) { const v = overlap(B(a), B(b)); if (v > 1) out.push(`${a}/${b} at ${lock}°: ${Math.round(v)} mm³`); } }
        PIDE.joint("Hinge1", "angle", 0); return out;
      });
      ok(!clashes.length, "tysbyke: no clashes, frame to fork, fork and frame to the wheels and tires" + (clashes.length ? ": " + clashes.join("; ") : ""));
      // the rendering panel: a finish swaps every material, the hue slider recolours the picked part (the frame)
      const frameHex = () => page.evaluate(() => PIDE.view.bodies.find(b => b.key === "c:Frame<1>").mat.color.getHexString());
      const c0 = await frameHex();
      await page.click("#vLook"); await page.click('#look .seg[data-k="finish"] button[data-id="gloss"]');
      await page.evaluate(() => { const h = document.querySelector("#lkH"); h.value = 120; h.dispatchEvent(new Event("input")); });
      const look = await page.evaluate(() => ({ finish: PIDE.view.look.finish, types: [...new Set(PIDE.view.bodies.map(b => b.mat.type))] }));
      ok(look.finish === "gloss" && look.types.join() === "MeshPhysicalMaterial" && (await frameHex()) !== c0, "tysbyke: gloss finish on every body, and the hue slider recolours the frame");
      await page.click("#lkReset"); await page.click('#look .seg[data-k="finish"] button[data-id="cad"]'); await page.click("#lookClose");
      ok((await frameHex()) === c0, "tysbyke: reset puts the frame's own colour back");
      // lighting: an overcast sky lights from everywhere, a warehouse from rows of strip lights
      const rigs = await page.evaluate(() => { const v = PIDE.view, was = v.look.light, out = {}; for (const id of ["overcast", "warehouse"]) { v.setLook({ light: id }); out[id] = [v.hemi.intensity, v.key.intensity, !!v.scene.environment || v.look.finish === "cad"]; } v.setLook({ light: was }); return out; });
      ok(rigs.overcast[0] > rigs.overcast[1] * 3 && rigs.warehouse[1] > rigs.warehouse[0], "lighting: overcast (the sky far stronger than the sun) and warehouse (the lamps stronger than the room)");
      // the sun: given a direction it stands still in the world and is the key light, and the model can take its shadows
      const sunny = await page.evaluate(() => {
        const v = PIDE.view, was = v.look.shadow; v.setLook({ sun: [90, 30], selfShadow: true, shadow: true }); v.render();
        const p = v.sun.position, t = v.sun.target.position, d = [p.x - t.x, p.y - t.y, p.z - t.z], len = Math.hypot(...d);
        const on = { east: d[0] / len, up: d[1] / len, south: d[2] / len, key: v.key.intensity, sun: v.sun.intensity, takes: v.bodies.every(b => b.shell.receiveShadow) };
        v.setLook({ sun: null, selfShadow: false, shadow: was }); v.render();
        return { ...on, keyBack: v.key.intensity, takesAfter: v.bodies.some(b => b.shell.receiveShadow) };
      });
      ok(near(sunny.up, 0.5, 1e-6) && near(sunny.east, Math.cos(Math.PI / 6), 1e-6) && Math.abs(sunny.south) < 1e-6 && sunny.key === 0 && sunny.sun > 1 && sunny.takes && sunny.keyBack > 1 && !sunny.takesAfter, "the sun: set round to 90° and 30° up it lights from there, the model takes its shadows, and unset the light rides with the camera again");
      // a slow, smooth still: many samples, soft shadows
      const shots = await page.evaluate(async () => {
        const png = await PIDE.view.still({ w: 320, h: 180, samples: 4 });
        return { png: png && png.type, pngSize: png && png.size, restored: !PIDE.view.cap && PIDE.view.grid.visible };
      });
      ok(shots.png === "image/png" && shots.pngSize > 2000 && shots.restored, `a smooth still (${shots.pngSize} bytes), then the view is back`);
    }
    if (id === "hinge") ok(!(await page.evaluate(() => PIDE.model.light || PIDE.view.sunAt || PIDE.view.selfShadow)), "a model without a light of its own is lit by the panel again");
    if (id === "piston") {
      const p0 = await page.evaluate(() => PIDE.boxOf("c:Piston<1>").min[2]);
      await page.evaluate(() => PIDE.joint("Slider1", "at", 50));
      const p1 = await page.evaluate(() => PIDE.boxOf("c:Piston<1>").min[2]);
      ok(near(p1 - p0, 30, 1e-3), "piston: the slider moves the piston 30 along its axis");
      const k = await page.evaluate(() => PIDE.boxOf("c:Knob<1>").min[2]);
      ok(near(k, 6 + 50 + 106, 1e-3), "piston: the knob rides on the rod (concentric)");
    }
    await shot("example-" + id);
  }

  // ------------------------------------------------------------------ the vocabulary's helper words
  console.log("words");
  const words = await page.evaluate(async () => {
    PIDE.openDoc("blank"); await new Promise(r => setTimeout(r, 300));
    PIDE.setCode('tip : along [[0, 0], direction 30, 100]\nfar : span [[0, 0], [30, 40]]\nturn : angle [[0, 0], [10, 10]]\nhalf : middle [[0, 0], [10, 20]]\nangle : 30\nthing : part "Thing"\n  base : block [[0, 0, 0], [100, 20, 50]]\n  ring : walls [[0, 20, 0], [100, 60, 50], 5]\n  arm : bar [[0, 0], [80, 60], 20, 10, on : front + 25]\nboss-2 : 14\nold : part "Old"\n  body : extrude [rect [10, 10], 4, mid : true]\n  hole-1 : hole [[0, 0], 2]\n  holes : pattern [hole-1, x, 2, 3, direction-2 : z, count-2 : 2, spacing-2 : 3]\nnew : part "New"\n  body : extrude [rect [10, 10], 4, centred : true]\n  hole-1 : hole [[0, 0], 2]\n  holes : pattern [hole-1, x, 2, 3, second-direction : z, second-count : 2, second-spacing : 3]\n');
    await new Promise(r => setTimeout(r, 250));
    const boss = PIDE.code.split("\n").findIndex(l => /^boss-2 :/.test(l)), handles = [...document.querySelectorAll(`.num[data-l="${boss}"]`)].map(h => +h.dataset.c);
    const m = PIDE.model, v = m.values, out = { far: v.far, turn: v.turn, tip: Sprout3.format(v.tip), half: Sprout3.format(v.half), volume: Math.round(m.parts[0].volume), notes: m.notes.length, broken: !!PIDE.broken, handles, old: m.parts.slice(1).map(p => ({ volume: Math.round(p.volume), low: p.bbox.min[1], warn: p.features.filter(f => f.warn).length })) };
    localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(!words.broken && !words.notes && words.far === 50 && words.half === "[5, 10]" && /^\[86\.60/.test(words.tip) && words.volume === 173510, `the helper words: along and direction (${words.tip}), span (${words.far}), middle, and block, walls and bar (${words.volume} mm³), even when the model names a number angle`);
  ok(words.handles.join() === "9", "the 2 in boss-2 is part of the name, with no handle; the 14 after it has one");
  ok(words.old.length === 2 && words.old.every(p => p.volume === 375 && near(p.low, -2, 1e-6) && !p.warn), "the old spellings build the same part as the new: mid for centred, direction-2, count-2 and spacing-2 for the second- inputs");
  const places = await page.evaluate(async () => {
    PIDE.setCode('places : grid [3, 2, 40, 25]\naround : ring [6, 30, start : 90]\nplate : part "Plate"\n  body : extrude [round-rect [120, 80, 10], 6]\n  holes : hole [grid [2, 2, 90, 50], 6, on : top + 6]\n  bolts : hole [ring [6, 20], 4, on : top + 6]\n  window : cut [rounded [rect [30, 14], 5]]\n');
    await new Promise(r => setTimeout(r, 250)); const m = PIDE.model, p = m.parts[0];
    const out = { places: Sprout3.format(m.values.places), first: Sprout3.format(m.values.around).slice(0, 8), genus: p.genus, volume: Math.round(p.volume), warn: p.features.filter(f => f.warn).length, notes: m.notes.length };
    localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(places.places === "[[-40, -12.5], [0, -12.5], [40, -12.5], [-40, 12.5], [0, 12.5], [40, 12.5]]" && places.first === "[[0, 30]" && places.genus === 11 && !places.warn && !places.notes && places.volume < 120 * 80 * 6 - 300, `grid and ring place holes (${places.genus} openings through a plate with rounded corners, ${places.volume} mm³)`);

  // more shapes, and the body as a whole: moved, turned, copied along, kept inside a shape
  const whole = await page.evaluate(async () => {
    PIDE.setCode('badge : part "Badge"\n  face : extrude [star [5, 30, 13], 4]\n  eye : cut [ellipse [16, 8, at : [0, 2], turn : 30]]\n  lifted : move-body [0, 10, 0]\n  tipped : turn-body [z, 90, about : [0, 10, 0]]\n  row : copy-body [[0, 0, 70], 2]\n  trimmed : intersect [rect [200, 30, at : [0, 25]], on : front]\n');
    await new Promise(r => setTimeout(r, 300)); const m = PIDE.model, p = m.parts[0], f = n => p.features.find(x => x.code === n);
    const out = { volume: Math.round(p.volume), box: [p.bbox.min.map(Math.round), p.bbox.max.map(Math.round)].join(" / "), star: f("face").info, eye: f("eye").info, kinds: p.features.filter(x => x.kind !== "Sketch").map(x => x.name).join(), notes: m.notes.length, warn: p.features.filter(x => x.warn).length, broken: !!PIDE.broken };
    localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(!whole.broken && !whole.notes && !whole.warn && whole.kinds === "Boss-Extrude1,Cut-Extrude1,Move1,Turn1,Copy1,Intersect1" && whole.star === "+4,585 mm³" && whole.eye === "−401 mm³" && whole.box === "-4,10,-30 / 0,39,164" && whole.volume > 5000 && whole.volume < 12550, `a star with an elliptical eye, lifted, tipped on edge, copied twice along and trimmed to a band: ${whole.kinds}, box ${whole.box}`);

  // ready-made fasteners: a bolt, a nut and a washer are parts that say what they are
  const bolted = await page.evaluate(async () => {
    PIDE.setCode('plate : part "Plate"\n  body : extrude [round-rect [80, 50, 6], 8]\n  holes : hole [grid [2, 1, 50, 0], 8.5, on : top + 8]\n  first-hole : connector [[-25, 8, 0], y]\n  first-back : connector [[-25, 0, 0], [0, -1, 0]]\nm8 : bolt [8, 20]\nm8-nut : nut 8\nm8-washer : washer 8\njoint : assembly "Bolted Plate"\n  plate : add plate\n  held : fixed plate\n  first-washer : add m8-washer\n  first-bolt : add m8\n  first-nut : add m8-nut\n  washer-down : coincident [plate first-hole, first-washer seat]\n  bolt-in : coincident [plate first-hole, first-bolt under-head, offset : 1.28]\n  nut-on : coincident [plate first-back, first-nut seat]\n');
    await new Promise(r => setTimeout(r, 300)); const m = PIDE.model, bolt = PIDE.boxOf("c:Bolt M8 × 20<1>"), nut = PIDE.boxOf("c:Nut M8<1>");
    const out = { kinds: m.parts.map(p => p.kind).filter(Boolean).join(), spec: m.parts[1].spec, head: bolt.max[1], tip: bolt.min[1], nut: [nut.min[1], nut.max[1]], line: m.parts[1].line, notes: m.notes.length, broken: !!PIDE.broken };
    localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(!bolted.broken && !bolted.notes && bolted.kinds === "bolt,nut,washer" && bolted.spec.size === 8 && bolted.spec.length === 20 && near(bolted.head, 8 + 1.28 + 5.2, 1e-6) && near(bolted.tip, 8 + 1.28 - 20, 1e-6) && near(bolted.nut[1], 0, 1e-6) && bolted.line === 6, "fasteners: bolt [8, 20], nut 8 and washer 8 are parts that say what they are; the bolt sits on its washer and reaches through, and the nut sits under the plate");

  // hints: things that are probably not meant, said at the end of their line
  const hinted = await page.evaluate(async () => {
    PIDE.setCode('spare : circle 9\nused : rect [40, 20]\nplate : part "Plate"\n  body : extrude [used, 5]\n  one : hole [[0, 0], 4, on : top + 5]\n  again : pattern [one, x, 1, 10]\nloose : part "Loose"\n  body : extrude [rect [10, 10], 5]\nboth : assembly "Both"\n  plate : add plate\n  held : fixed plate\n');
    await new Promise(r => setTimeout(r, 300)); const out = { hints: PIDE.model.hints.map(h => h.line + ": " + h.text), shown: [...document.querySelectorAll(".ghost")].filter(g => g.textContent.startsWith("? ")).length, notes: PIDE.model.notes.length, broken: !!PIDE.broken };
    localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(!hinted.broken && hinted.hints.length === 3 && /^1: no feature uses this shape/.test(hinted.hints.find(h => h.startsWith("1:")) || "") && hinted.hints.some(h => /^6: a pattern of 1 copies nothing/.test(h)) && hinted.hints.some(h => /^7: the assembly does not add this part/.test(h)) && hinted.shown === 3, `hints: an unused shape, a pattern of one and a part the assembly never adds are each said on their line (${hinted.hints.length})`);

  // Import: drawings come in as shapes written into the code, meshes as reference parts
  const brought = await page.evaluate(async () => {
    PIDE.openDoc("blank"); await new Promise(r => setTimeout(r, 300)); const wait = () => new Promise(r => setTimeout(r, 300)), line = w => (PIDE.code.split("\n").find(l => l.startsWith(w + " :")) || "");
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><path d="M10 10 H90 V50 H10 Z M30 20 h20 v20 h-20 z"/><circle cx="70" cy="30" r="8"/></svg>';
    const a = await PIDE.importFile(new File([svg], "My Plate.svg")); await wait();
    const dxf = ["0","SECTION","2","ENTITIES","0","LWPOLYLINE","90","4","70","1","10","0","20","0","10","80","20","0","10","80","20","40","10","0","20","40","0","CIRCLE","10","40","20","20","40","9","0","LINE","10","100","20","0","11","140","21","0","0","LINE","10","140","20","0","11","140","21","30","0","ARC","10","120","20","30","40","20","50","0","51","180","0","LINE","10","100","20","30","11","100","21","0","0","LINE","10","200","20","0","11","210","21","0","0","ENDSEC","0","EOF"].join("\r\n");
    const b = await PIDE.importFile(new File([dxf], "gasket.dxf")); await wait();
    const out = { a, b, plate: line("my-plate"), gasket: line("gasket").slice(0, 130) };
    PIDE.setCode(PIDE.code + '\nplate : part "Plate"\n  body : extrude [my-plate, 4]\n  seal : extrude [gasket, 2, on : top + 4]\n'); await wait();
    const made = PIDE.model.parts[PIDE.model.parts.length - 1]; out.solid = { volume: Math.round(made.volume), genus: made.genus, broken: !!PIDE.broken };
    const c = await PIDE.importFile(new File([PIDE.stl()], "scan.stl")); await wait(); const ref = PIDE.model.parts.find(p => p.kind === "reference");
    out.c = c; out.ref = ref && { name: ref.name, solid: ref.volume > 1000, warn: ref.features.some(f => f.warn) };
    const obj = "v 0 0 0\nv 10 0 0\nv 10 10 0\nv 0 10 0\nv 0 0 10\nv 10 0 10\nv 10 10 10\nv 0 10 10\nf 1 3 2\nf 1 4 3\nf 5 6 7\nf 5 7 8\nf 1 2 6\nf 1 6 5\nf 2 3 7\nf 2 7 6\nf 3 4 8\nf 3 8 7\nf 4 1 5\nf 4 5 8\n";
    await PIDE.importFile(new File([obj], "cube.obj")); await wait(); const cube = PIDE.model.parts.find(p => p.name === "cube"); out.cube = cube && Math.round(cube.volume); out.broken = !!PIDE.broken;
    for (const k of ["pide.ref.scan.stl", "pide.ref.cube.obj", "pide.code.blank"]) localStorage.removeItem(k); return out;
  });
  ok(brought.a.outlines === 3 && brought.plate === "my-plate : poly [[-40, 20], [40, 20], [40, -20], [-40, -20]] + (poly [[-20, 10], [0, 10], [0, -10], [-20, -10]]) + (circle [8, at : [20, 0]])", `SVG import: a plate with a square hole and a round one comes in as code with its exact corners (${brought.plate.length} characters)`);
  ok(brought.b.outlines === 3 && brought.b.open === 1 && /^gasket : poly \[\[-70, -25\], \[10, -25\], \[10, 15\], \[-70, 15\]\] \+ \(circle \[9, at : \[-30, -5\]\]\) \+ \(poly/.test(brought.gasket) && !brought.solid.broken && brought.solid.genus === 1 && near(brought.solid.volume, 19940, 20), `DXF import: a polyline, a circle and lines with an arc joined end to end come in as one shape; the run that does not close is left out and counted; both shapes extrude (${brought.solid.volume} mm³)`);
  ok(brought.c.triangles > 100 && brought.ref && brought.ref.name === "scan" && brought.ref.solid && !brought.ref.warn && brought.cube === 1000 && !brought.broken, `mesh import: an STL of ${brought.c.triangles} triangles and an OBJ cube come in as reference parts that are solids`);

  // the guide to three ways of writing a model: its samples are real, and the first two build the same plate
  const guide = await page.evaluate(async () => {
    const doc = new DOMParser().parseFromString(await (await fetch("styles.html")).text(), "text/html"), code = k => doc.querySelector(`pre[data-style="${k}"]`).textContent, out = {};
    for (const k of ["cell", "steps", "words"]) { PIDE.setCode(code(k)); await new Promise(r => setTimeout(r, 250)); out[k] = { parts: PIDE.model.parts.map(p => ({ volume: Math.round(p.volume * 100) / 100, genus: p.genus, warn: p.features.filter(f => f.warn).length })), notes: PIDE.model.notes.length, hints: PIDE.model.hints.length, broken: !!PIDE.broken }; }
    localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(["cell", "steps", "words"].every(k => !guide[k].broken && !guide[k].notes && !guide[k].hints && guide[k].parts.every(p => !p.warn)) && guide.cell.parts[0].volume === guide.steps.parts[0].volume && guide.cell.parts[0].genus === 5 && guide.words.parts.map(p => p.genus).join() === "3,6", `the guide's samples build: the cell style and the steps style make the same plate (${guide.cell.parts[0].volume} mm³, 5 holes), and one word makes a short plate and a long one`);

  // real AR on an iPhone: the model as USDZ, stored with its file's bytes on a 64-byte boundary, in metres, on the floor
  const quick = await page.evaluate(async () => {
    const buf = new Uint8Array(await PIDE.usdzBlob().arrayBuffer()), dv = new DataView(buf.buffer), off = 30 + dv.getUint16(26, true) + dv.getUint16(28, true);
    const text = new TextDecoder().decode(buf.slice(off, off + dv.getUint32(18, true))), ys = [...text.matchAll(/\(([-\d.e]+), ([-\d.e]+), ([-\d.e]+)\)/g)].map(m => +m[2]);
    return { method: dv.getUint16(8, true), aligned: off % 64 === 0, head: text.startsWith("#usda 1.0"), metres: /metersPerUnit = 1\n/.test(text), meshes: (text.match(/def Mesh /g) || []).length, extents: (text.match(/float3\[\] extent = \[\(/g) || []).length, low: Math.min(...ys) };
  });
  ok(quick.method === 0 && quick.aligned && quick.head && quick.metres && quick.meshes >= 1 && quick.extents === quick.meshes && Math.abs(quick.low) < 1e-6, `USDZ for AR Quick Look: stored and aligned to 64 bytes, ${quick.meshes} mesh${quick.meshes === 1 ? "" : "es"} in metres, standing on the floor`);
  // links as P6 has them: start to start with a wait, finish to finish, and finish to start with a wait; float worked
  // out through each kind by hand (beside may start two working days after first starts, so first has none to spare;
  // curing waits three working days after first, which the plan does not give it: three days of negative float)
  const linked = await page.evaluate(async () => {
    PIDE.setCode('block : part "Block"\n  body : extrude [rect [100, 100], 100]\nsite : assembly "Site"\n  one : add block\n  first : package ["A", 2027-03-01, 2027-03-05]\n  beside : package ["A", 2027-03-03, 2027-03-09, after : [starts-with [first, 2]]]\n  ending : package ["A", 2027-03-08, 2027-03-09, after : [finishes-with beside]]\n  curing : package ["A", 2027-03-08, 2027-03-09, after : [days-after [first, 3]]]\n');
    await new Promise(r => setTimeout(r, 400)); const m = PIDE.model, rows = Object.fromEntries(PIDE.schedule.rows.map(r => [r.name, r.slack])), problems = PIDE.schedule.problems.map(p => p.a + ">" + p.b);
    const xer = PIDE.toXER().split("%T\tTASKPRED")[1].split("%T")[0].split("\r\n").filter(l => l.startsWith("%R")).map(l => l.split("\t").slice(5).join(" ")), csv = PIDE.toCSV().split("\n").find(l => l.startsWith("beside,"));
    localStorage.removeItem("pide.code.blank"); return { notes: m.notes.length, rows, problems, xer, csv };
  });
  ok(!linked.notes && linked.rows.first === -3 && linked.rows.beside === 0 && linked.rows.ending === 0 && linked.rows.curing === 0 && linked.problems.join() === "curing>first" && linked.xer.join() === "PR_SS 16,PR_FF 0,PR_FS 24" && /,first SS\+2$/.test(linked.csv),
    `schedule links: starts-with, finishes-with and days-after; float through each (first ${linked.rows.first}: curing's wait is not met, and is reported); they go to P6 as SS, FF and FS with their waits in hours`);
  // square metres of four walls in one part: half the surface (one face, and half the tops), or exactly the volume over
  // a thickness given
  const sheets = await page.evaluate(async () => {
    PIDE.setCode('ring : part "Walls"\n  body : extrude [rect [10000, 8000] - (rect [9200, 7200]), 3000]\n  price : per-square-metre 100\nsame : part "Walls Given"\n  body : extrude [rect [10000, 8000] - (rect [9200, 7200]), 3000]\n  price : per-square-metre [100, thickness : 400]\n');
    await new Promise(r => setTimeout(r, 400)); const e = PIDE.estimate || (PIDE.toggleEstimate(true), PIDE.estimate); localStorage.removeItem("pide.code.blank"); return Object.fromEntries(e.rows.map(r => [r.name, Math.round(r.quantity * 100) / 100]));
  });
  ok(sheets.Walls === 116.96 && sheets["Walls Given"] === 103.2, `square metres of four walls in one part: ${sheets.Walls} m² as half the surface, ${sheets["Walls Given"]} m² exactly with the thickness given`);
  // pricing from the panel: an unpriced part gets a rate and a unit, and the line is written into it in the code
  await page.evaluate(async () => { PIDE.setCode('slab : part "Slab"\n  body : extrude [rect [4000, 3000], 200]\n  price : per-cubic-metre 180\nlamp : part "Lamp"\n  body : extrude [circle 80, 50]\n'); await new Promise(r => setTimeout(r, 400)); PIDE.toggleEstimate(true); });
  const groupsShown = await page.evaluate(() => getComputedStyle(document.querySelector("#costBy")).display !== "none");
  await page.fill('#costMissing form input[name=rate]', '45'); await page.selectOption('#costMissing form select', 'per-piece'); await page.click('#costMissing form button'); await page.waitForTimeout(500);
  const priced = await page.evaluate(() => { const out = { line: PIDE.code.split("\n")[4], total: PIDE.estimate.total, left: PIDE.estimate.unpriced.length }; PIDE.toggleEstimate(false); localStorage.removeItem("pide.code.blank"); return out; });
  ok(priced.line === "  price : per-piece 45" && priced.total === 477 && priced.left === 0 && !groupsShown, `pricing from the Estimate panel writes "${priced.line.trim()}" into the lamp, and the total becomes ${priced.total}; with no schedule there is no by-package choice`);
  // pieces drawn as one part: per-piece with a count, times how many times the part is placed
  const pieces = await page.evaluate(async () => {
    PIDE.setCode('panels : part "Panels"\n  body : extrude [rect [1000, 1700], 40]\n  price : per-piece [520, count : 13]\nroof : assembly "Roof"\n  east : add panels\n  west : add panels\n');
    await new Promise(r => setTimeout(r, 400)); PIDE.toggleEstimate(true); const r = PIDE.estimate.rows[0], said = document.querySelector("#costRows small").textContent; PIDE.toggleEstimate(false); localStorage.removeItem("pide.code.blank"); return { q: r.quantity, amount: r.amount, said };
  });
  ok(pieces.q === 26 && pieces.amount === 13520 && /^26 pieces at/.test(pieces.said), `per-piece with a count: 13 panels in a part placed twice are ${pieces.q} pieces, ${pieces.amount}`);
  const news = await page.evaluate(async () => { PIDE.whatsNew(true); const card = document.querySelector("#whatsNew"), items = [...card.querySelectorAll(".ni b")].map(b => b.textContent); card.querySelector(".nh button").click(); return { items, shut: card.hidden }; });
  ok(news.items.length === 12 && news.items[0] === "Held to the codes" && news.items[2] === "Build it yourself" && news.items[3] === "One engine" && news.items[6] === "Plan it" && news.shut, `the What's-new card names ${news.items.join(" | ")}, and closes`);   // 12 since the reactor item went (decision 131)
  // the shell from the keyboard: Esc puts the What's-new card away; the ⋯ menu opens on its first item, the arrows move
  // along it and Esc closes it back to ⋯; F1 opens the help, whose finder looks through the questions and the keys and
  // says when nothing matches, and Esc leaves it even from the finder; the palette names the row the arrows are on
  const keys = { };
  await page.evaluate(() => { document.activeElement && document.activeElement.blur(); PIDE.whatsNew(true); });
  await page.keyboard.press("Escape"); keys.newShut = await page.evaluate(() => document.querySelector("#whatsNew").hidden);
  await page.evaluate(() => document.querySelector("#bMore").focus()); await page.keyboard.press("Enter"); await page.waitForTimeout(50);
  keys.first = await page.evaluate(() => [!document.querySelector("#moreMenu").hidden, document.activeElement.closest("#moreMenu") && document.activeElement === [...document.querySelectorAll("#moreMenu button")].find(b => b.offsetParent)]);
  await page.keyboard.press("ArrowDown"); keys.moved = await page.evaluate(() => document.activeElement.getAttribute("role") === "menuitem" && document.activeElement !== [...document.querySelectorAll("#moreMenu button")].find(b => b.offsetParent));
  await page.keyboard.press("Escape"); keys.menuShut = await page.evaluate(() => [document.querySelector("#moreMenu").hidden, document.activeElement.id, document.querySelector("#bMore").getAttribute("aria-expanded")].join());
  await page.keyboard.press("F1"); await page.waitForTimeout(100);
  keys.help = await page.evaluate(async () => { const f = document.querySelector("#helpFind"), shown = () => [...document.querySelectorAll(".faq details, .keys > span, table.api tr")].filter(e => !e.hidden);
    const out = { title: document.querySelector("#sheetTitle").textContent, questions: document.querySelectorAll(".faq details").length };
    f.value = "units"; f.dispatchEvent(new Event("input")); out.units = shown().filter(e => e.tagName === "DETAILS" && e.open).map(e => e.querySelector("summary").textContent);
    f.value = "requirements"; f.dispatchEvent(new Event("input")); out.rkey = shown().some(e => e.matches(".keys > span") && /requirements/.test(e.textContent));
    f.value = "zzqx"; f.dispatchEvent(new Event("input")); out.none = !document.querySelector("#helpNone").hidden && shown().length === 0;
    f.value = ""; f.dispatchEvent(new Event("input")); out.back = document.querySelector("#helpNone").hidden && shown().length > 50; f.focus(); return out; });
  await page.keyboard.press("Escape"); keys.helpShut = await page.evaluate(() => document.querySelector("#sheet").hidden);
  await page.keyboard.press("Control+k"); await page.waitForTimeout(50); await page.keyboard.press("ArrowDown");
  keys.palette = await page.evaluate(() => { const i = document.querySelector("#palIn"), on = document.getElementById(i.getAttribute("aria-activedescendant")); return !!on && on.getAttribute("role") === "option" && on.getAttribute("aria-selected") === "true" && on.classList.contains("on") && on.dataset.i === "1"; });
  await page.keyboard.press("Escape");
  ok(keys.newShut && keys.first.join() === "true,true" && keys.moved && keys.menuShut === "true,bMore,false" && keys.help.title === "Help" && keys.help.questions >= 5 && keys.help.units.join() === "What units does it use?" && keys.help.rkey && keys.help.none && keys.help.back && keys.helpShut && keys.palette,
    `from the keyboard: Esc puts What's new away; ⋯ opens on its first item, the arrows move, Esc closes it to ⋯; F1 opens Help with ${keys.help.questions} questions, its finder opens the one about units, finds the R key and says when nothing matches, and Esc leaves it from the finder; the palette names the row it is on ${JSON.stringify(keys)}`);
  // moving a package writes only its planned dates: by name when named, refused when they are not dates on its line,
  // and never its recorded started
  const moves = await page.evaluate(async () => {
    const base = 'block : part "Block"\n  body : extrude [rect [100, 100], 100]\nfirst-day : 2027-03-01\nsite : assembly "Site"\n  one : add block\n';
    PIDE.setCode(base + '  named : package ["A", finish : 2027-03-05, start : 2027-03-01, started : 2027-03-01]\n  given : package ["A", first-day, 2027-03-09, started : 2027-03-01]\n  plain : package ["A", 2027-03-08, 2027-03-12, started : 2027-03-08]   -- from 2027-01-01\n');
    await new Promise(r => setTimeout(r, 400)); const by = n => PIDE.schedule.by.get(n), line = n => PIDE.code.split("\n").find(l => l.startsWith("  " + n + " :"));
    const a = PIDE.moveDates("named", by("named").start + 1, by("named").finish + 1); await new Promise(r => setTimeout(r, 300));
    const b = PIDE.moveDates("given", by("given").start + 1, by("given").finish + 1); await new Promise(r => setTimeout(r, 300));
    const c = PIDE.moveDates("plain", by("plain").start + 7, by("plain").finish + 7); await new Promise(r => setTimeout(r, 300));
    const out = { a, b, c, named: line("named"), given: line("given"), plain: line("plain"), broken: !!PIDE.broken }; localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(moves.a && /finish : 2027-03-06, start : 2027-03-02, started : 2027-03-01/.test(moves.named) && !moves.b && /first-day, 2027-03-09, started : 2027-03-01/.test(moves.given) && moves.c && /2027-03-15, 2027-03-19, started : 2027-03-08\]   -- from 2027-01-01$/.test(moves.plain) && !moves.broken,
    "moving a package writes only its planned dates: by name when named, the two after the area otherwise, never started or a date in a comment; dates given by a name are left alone");
  // the plan as a distribution: one package that cannot go faster or slower finishes on its day in every run; given a
  // spread, its finish spreads, P50 no later than P80, and the same seed gives the same answer
  const spreadOut = await page.evaluate(async () => {
    const s = await import("./schedule.js"), base = 'block : part "Block"\n  body : extrude [rect [100, 100], 100]\nsite : assembly "Site"\n  one : add block\n';
    PIDE.setCode(base + '  fixed : package ["A", 2027-03-01, 2027-03-05, fastest : 5, slowest : 5]\n'); await new Promise(r => setTimeout(r, 300)); const f1 = s.forecast(PIDE.schedule, 500, 1);
    PIDE.setCode(base + '  first : package ["A", 2027-03-01, 2027-03-05, fastest : 3, slowest : 10]\n  next : package ["A", 2027-03-08, 2027-03-12, after : [first], fastest : 4, slowest : 9]\n'); await new Promise(r => setTimeout(r, 300));
    const f2 = s.forecast(PIDE.schedule, 2000, 1), again = s.forecast(PIDE.schedule, 2000, 1); localStorage.removeItem("pide.code.blank");
    return { fixed: [f1.p10, f1.p90, f1.planned, f1.onTime, f1.assumed], p50: f2.p50, p80: f2.p80, planned: f2.planned, same: again.p80 === f2.p80 && again.onTime === f2.onTime, onTime: f2.onTime, assumed: f2.assumed, iso: s.dayISO(f2.p80) };
  });
  ok(spreadOut.fixed[0] === spreadOut.fixed[2] && spreadOut.fixed[1] === spreadOut.fixed[2] && spreadOut.fixed[3] === 1 && spreadOut.fixed[4] === 0 && spreadOut.p50 <= spreadOut.p80 && spreadOut.p80 > spreadOut.planned && spreadOut.same && spreadOut.onTime > 0 && spreadOut.onTime < 1 && spreadOut.assumed === 0,
    `the plan as a distribution: a package that can only take its planned days always finishes on time; two in a chain given fastest and slowest finish by ${spreadOut.iso} four times in five (P80), on time in ${Math.round(spreadOut.onTime * 100)}%`);
  // a baseline: keep the estimate, change a rate, and each line and the total say how far they have moved since
  const baseline = await page.evaluate(async () => {
    PIDE.setCode('slab : part "Slab"\n  body : extrude [rect [4000, 3000], 200]\n  price : per-cubic-metre 180\nrisk : markup ["contingency", 10]\n'); await new Promise(r => setTimeout(r, 400));
    PIDE.toggleEstimate(true); document.querySelector("#costRebase").click(); PIDE.setCode(PIDE.code.replace("per-cubic-metre 180", "per-cubic-metre 200")); await new Promise(r => setTimeout(r, 400));
    const out = { base: document.querySelector("#costBase").textContent, line: document.querySelector("#costRows .crow em").textContent };
    document.querySelector("#costUnbase").click(); out.gone = !document.querySelector("#costUnbase"); PIDE.toggleEstimate(false); localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(/: \+52\.80 /.test(baseline.base) && baseline.line === "+48.00" && baseline.gone, `a baseline: the slab moves ${baseline.line} and the total ${(/\+[\d.,]+/.exec(baseline.base) || [""])[0]} with its markup since it was kept; Drop it lets it go`);
  // ranges: a rate and an allowance with low and high make the total a spread; P50 no higher than P80, contingency the
  // gap, and what moves it most in order; a plain number is low and high at once
  const ranged = await page.evaluate(async () => {
    PIDE.setCode('money : currency "$"\nslab : part "Slab"\n  body : extrude [rect [4000, 3000], 200]\n  price : per-cubic-metre [180, low : 160, high : 240, source : "vendor quote"]\nwall : part "Wall"\n  body : extrude [rect [4000, 200], 2400]\n  price : per-square-metre 60\ndesign : allowance ["design fees", 1500, low : 1200, high : 2500]\nrisk : markup ["contingency", 10]\n');
    await new Promise(r => setTimeout(r, 400)); PIDE.toggleEstimate(true); const e = PIDE.estimate, sp = e.spread, shown = document.querySelector("#costSpread").innerText; PIDE.toggleEstimate(false); localStorage.removeItem("pide.code.blank");
    return { notes: PIDE.model.notes.length, base: e.total, p50: sp.p50, p80: sp.p80, cont: sp.contingency, order: sp.swings.map(w => w.name).join(), designSwing: sp.swings[0].swing, ranged: sp.ranged, shown: /P50 \$[\d,]+/.test(shown) && /Contingency \$[\d,]+/.test(shown) };
  });
  ok(!ranged.notes && ranged.p50 <= ranged.p80 && Math.abs(ranged.cont - (ranged.p80 - ranged.p50)) < 1e-6 && ranged.order === "design fees,Slab" && Math.abs(ranged.designSwing - 1300 * 1.1) < 1e-6 && ranged.ranged === 2 && ranged.shown,
    `ranges: P50 ${Math.round(ranged.p50)}, P80 ${Math.round(ranged.p80)}, contingency ${Math.round(ranged.cont)}; the design fees move it most (${Math.round(ranged.designSwing)} from low to high, with its markup); the wall's plain rate counts as fixed`);
  // the default rate library: used by name, with its range and its source; a model's own rate of that name, above,
  // takes its place
  const library = await page.evaluate(async () => {
    PIDE.setCode('slab : part "Slab"\n  body : extrude [rect [4000, 3000], 200]\n  price : slab-on-grade-rate\n'); await new Promise(r => setTimeout(r, 400)); PIDE.toggleEstimate(true); const a = PIDE.estimate.rows[0];
    PIDE.setCode('slab-on-grade-rate : per-square-metre 150\nslab : part "Slab"\n  body : extrude [rect [4000, 3000], 200]\n  price : slab-on-grade-rate\n'); await new Promise(r => setTimeout(r, 400)); const b = PIDE.estimate.rows[0];
    PIDE.toggleEstimate(false); localStorage.removeItem("pide.code.blank"); return { a: [a.rate, a.low, a.high, a.source, a.amount], b: [b.rate, b.source, b.amount], notes: PIDE.model.notes.length };
  });
  ok(library.a.join() === "185,150,240,library: Xtrůd default rates rev 2027.2,2220" && library.b.join() === "150,,1800" && !library.notes, "the default rate library: slab-on-grade-rate prices the slab at $185 a square metre (150 to 240), and a model's own rate of that name takes its place");
  // risks: a sure one adds its cost to every run and its days to its package; a coin-toss one spreads the total
  const risky = await page.evaluate(async () => {
    PIDE.setCode('block : part "Block"\n  body : extrude [rect [1000, 1000], 1000]\n  price : per-cubic-metre 1000\nweather : risk ["wet weather", chance : 0.5, cost : [2000, 4000]]\nsite : assembly "Site"\n  one : add block\n  pour : package ["A", 2027-03-01, 2027-03-05, installs : [one], fastest : 5, slowest : 5]\n  late : risk ["late steel", chance : 1, cost : 500, days : [3, 3], on : pour]\n');
    await new Promise(r => setTimeout(r, 400)); PIDE.toggleEstimate(true); const sp = PIDE.estimate.spread, s = await import("./schedule.js"), f = s.forecast(PIDE.schedule, 300, 1); PIDE.toggleEstimate(false); localStorage.removeItem("pide.code.blank");
    return { notes: PIDE.model.notes.length, worth: sp.risks.map(r => r.name + " " + r.expected).join(), p10: sp.p10, p90: sp.p90, finish: [s.dayISO(f.p10), s.dayISO(f.p90)] };
  });
  ok(!risky.notes && risky.worth === "wet weather 1500,late steel 500" && risky.p10 >= 1500 - 1e-6 && risky.p90 > 3500 && risky.finish.join() === "2027-03-10,2027-03-10", `risks: wet weather (half the time, $2,000 to $4,000) spreads the total from ${Math.round(risky.p10)} to ${Math.round(risky.p90)}; late steel (certain, 3 days on the pour) moves the finish to ${risky.finish[0]}`);
  const rests = await page.evaluate(async () => {
    PIDE.setCode('slab : part "Slab"\n  body : extrude [rect [4000, 3000], 200]\n  price : slab-on-grade-rate\nwall : part "Wall"\n  body : extrude [rect [4000, 200], 2400]\n  price : per-square-metre [60, source : "vendor quote"]\nfees : allowance ["design", 1000]\n');
    await new Promise(r => setTimeout(r, 400)); PIDE.toggleEstimate(true); const t = document.querySelector("#costRests").innerText; PIDE.toggleEstimate(false); localStorage.removeItem("pide.code.blank"); return t;
  });
  ok(/library 5\d%/.test(rests) && /vendor quote 1\d%/.test(rests) && /not said 2\d%/.test(rests), "what the number rests on: the library's slab, the vendor's wall rate and the unsourced design fee, each as a share of the cost");
  // a package's own cost: in the estimate beside the parts, as a range in the spread, and in the money curve
  const work = await page.evaluate(async () => {
    PIDE.setCode('marker : part "Marker"\n  body : extrude [rect [100, 100], 100]\njob : assembly "Job"\n  one : add marker\n  dig : package ["A", 2027-03-01, 2027-03-05, cost : [9000, 10000, 14000]]\n  pour : package ["A", 2027-03-08, 2027-03-12, after : [dig], cost : 5000]\n');
    await new Promise(r => setTimeout(r, 400)); PIDE.toggleEstimate(true); PIDE.toggleGantt(true); await new Promise(r => setTimeout(r, 200)); const e = PIDE.estimate, out = { total: e.total, ranged: e.spread && e.spread.ranged, curve: PIDE.gantt.curve && PIDE.gantt.curve.total, said: document.querySelector("#costRows small").textContent };
    PIDE.toggleGantt(false); PIDE.toggleEstimate(false); localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(work.total === 15000 && work.ranged === 1 && work.curve === 15000 && /^the package's own work, 9,000 to 14,000$/.test(work.said), "a package's own cost (crews and equipment): in the estimate, as a range in its spread, and spent day by day on the money curve");
  // a project saved by the schedule-based estimate, brought in as Sprout: stages chained into one package each, the
  // rest period left to the calendar, the barge on hire by the calendar day until the drilling is done, the burden in
  // the labour, a milestone as a gate, a risk and a driver as risks, the fee as a markup
  const imported = await page.evaluate(async () => {
    const M = { name: "Test dig", start: "2027-05-03", hoursPerDay: 10, currency: "$", scope: "A small test job.",
      resources: [{ id: "DRL", name: "Driller", type: "labour", unit: "hr", rate: [60, 70, 80] }, { id: "RIG", name: "Rig", type: "equipment", unit: "day", rate: [900, 1000, 1200] }, { id: "BRG", name: "Barge", type: "equipment", unit: "day", rate: [2000, 3000, 4000] }],
      crews: [{ id: "C", name: "Drill crew", members: [["DRL", 2]] }],
      factors: [{ id: "BUR", name: "Labour burden", type: "markup", scope: "labour", mult: [1.4, 1.4, 1.4], applyMode: "all" }, { id: "OHP", name: "Fee", type: "markup", scope: "cost", mult: [1.1, 1.15, 1.2], applyMode: "all" },
        { id: "WX", name: "Weather", type: "driver", scope: "duration", mult: [1, 1.1, 1.3], applyMode: "tags", tags: ["drill"] }, { id: "BLD", name: "Boulders", type: "risk", p: 0.4, scope: "duration", mult: [1.2, 1.5, 2], applyMode: "tags", tags: ["drill"] }],
      activities: [{ id: "MOB", name: "Mobilise", mode: "dur", dur: [2, 3, 5], preds: [], res: [["RIG", 1]], wbs: "1 Mobilisation", crew: "C" },
        { id: "H1.1", name: "H1 coring — week 1", mode: "dur", dur: [3, 4, 6], preds: ["MOB"], res: [["RIG", 1]], wbs: "2 Drilling", crew: "C", tags: ["drill"], split: { of: "H1", name: "H1 coring" } },
        { id: "R-H1.1", name: "Rest", mode: "dur", dur: [3, 3, 3], preds: ["H1.1"], weekend: true, res: [], wbs: "2 Drilling" },
        { id: "H1.2", name: "H1 coring — week 2", mode: "dur", dur: [1, 2, 3], preds: ["R-H1.1"], res: [["RIG", 1]], wbs: "2 Drilling", crew: "C", tags: ["drill"], split: { of: "H1", name: "H1 coring" } },
        { id: "BARGE", name: "Barge on hire", mode: "span", succ: "H1.2", preds: [], res: [["BRG", 1]], wbs: "2 Drilling" },
        { id: "DONE", name: "Drilling complete", mode: "dur", dur: [0, 0, 0], preds: ["H1.2"], res: [], wbs: "3 Close-out" }] };
    const res = await PIDE.importFile(new File([JSON.stringify(M)], "test-dig.json")); await new Promise(r => setTimeout(r, 800));
    const a = PIDE.model.assembly, by = Object.fromEntries(a.packages.map(p => [p.name, p])), sd = await import("./schedule.js");
    const out = { res, notes: PIDE.model.notes.length, broken: !!PIDE.broken, names: a.packages.map(p => p.name).join(), gates: a.gates.map(g => g.name).join(), h1: by["h1-1"] && [sd.dayISO(by["h1-1"].start), sd.dayISO(by["h1-1"].finish), by["h1-1"].cost.likely], barge: by.barge && [sd.dayISO(by.barge.start), sd.dayISO(by.barge.finish), by.barge.cost.likely], risks: PIDE.model.estimate.drivers.map(r => r.name + ":" + r.chance).join(), markups: PIDE.model.estimate.lines.map(l => l.what + ":" + l.percent).join(), problems: PIDE.schedule.problems.length };
    localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(imported.res.activities === 6 && !imported.notes && !imported.broken && imported.names === "mob,barge,h1-1" && imported.gates === "done" && imported.h1.join() === "2027-05-07,2027-05-18,17760" && imported.barge.join() === "2027-05-03,2027-05-18,48000" && imported.risks === "wx-driver:1,bld-risk:0.4" && /^Fee:15/.test(imported.markups) && !imported.problems,
    `a saved estimate project brought in as Sprout: H1's two weeks of coring one package (two drillers at $70 for six 10-hour days, ×1.4 burden, plus the rig: $17,760; on a four-day week, May 7 to 18), the barge on hire for 16 calendar days ($48,000), the milestone a gate, the weather a driver and the boulders a driver that may not come, the fee a markup`);
  // tracking changes in the Sprout code: each change a line, newest first, saying what it did to the estimate
  const tracked = await page.evaluate(async () => {
    PIDE.setCode('slab : part "Slab"\n  body : extrude [rect [4000, 3000], 200]\n  price : per-cubic-metre 180\n'); await new Promise(r => setTimeout(r, 300));
    PIDE.recordChange("Start the record", "", "Ada"); await new Promise(r => setTimeout(r, 300));
    PIDE.setCode(PIDE.code.replace("per-cubic-metre 180", "per-cubic-metre 200")); await new Promise(r => setTimeout(r, 300));
    PIDE.recordChange("Concrete up to $200", "supplier's new price list", "Ada"); await new Promise(r => setTimeout(r, 300));
    const out = { changes: PIDE.model.changes.map(c => c.what + ":" + c.estimate).join(), line: PIDE.code.split("\n").find(l => /Concrete up/.test(l)), notes: PIDE.model.notes.length };
    localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(!tracked.notes && tracked.changes === "Concrete up to $200:480,Start the record:432" && /-- estimate \+48\.00$/.test(tracked.line),
    "changes kept in the Sprout code, newest first, each with what it did to the estimate (+48.00)");
  // fixed at a place and a turn: one part set out many times without a mate for each
  const setOut = await page.evaluate(async () => {
    PIDE.setCode('column : part "Column"\n  body : extrude [rect [400, 400], 6000]\ngrid : assembly "Grid"\n  columns : range 4 collect [i | add column]\n  placed : range 4 collect [i | set-out [columns @ i, [i * 5000, 0, 0], turn : (i - 1) * 90]]\n');
    await new Promise(r => setTimeout(r, 400)); const out = { notes: PIDE.model.notes.length, mins: PIDE.view.bodies.map(b => PIDE.boxOf(b.key).min.map(Math.round).join(",")).join(" ") }; localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(!setOut.notes && setOut.mins === "4800,0,-200 9800,0,-200 14800,0,-200 19800,0,-200", `set-out at a place and a turn: four columns set out 5 m apart, each a quarter turn on (${setOut.mins})`);
  // BASIS: a library rate used straight is flagged and copied in on request, with the library's revision; a copy from
  // an older revision is superseded and updated only on purpose, with the difference shown
  const basis = await page.evaluate(async () => {
    const ask = window.confirm; window.confirm = () => true;
    PIDE.setCode('slab : part "Slab"\n  body : extrude [rect [4000, 3000], 200]\n  price : slab-on-grade-rate\n'); await new Promise(r => setTimeout(r, 300)); PIDE.toggleEstimate(true);
    const live = PIDE.libraryState().live.map(r => r.name).join(); document.querySelector("#costCopyRates").click(); await new Promise(r => setTimeout(r, 400));
    const copied = PIDE.code.split("\n")[1], afterCopy = PIDE.libraryState().live.length;
    PIDE.setCode(PIDE.code.replace(/^slab-on-grade-rate : .*$/m, 'slab-on-grade-rate : per-square-metre [170, low : 140, high : 220, source : "library: Xtrůd default rates rev 2026.4"]')); await new Promise(r => setTimeout(r, 300));
    const old = PIDE.libraryState().superseded.map(s => s.from).join(), total = PIDE.estimate.total; PIDE.updateRate("slab-on-grade-rate"); await new Promise(r => setTimeout(r, 300));
    const out = { live, copied, afterCopy, old, before: total, after: PIDE.estimate.total, left: PIDE.libraryState().superseded.length };
    window.confirm = ask; PIDE.toggleEstimate(false); localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(basis.live === "slab-on-grade-rate" && /^slab-on-grade-rate : per-square-metre \[185,.*rev 2027\.2"\]$/.test(basis.copied) && !basis.afterCopy && basis.old === "2026.4" && basis.before === 2040 && basis.after === 2220 && !basis.left,
    "library rates as BASIS has them: used straight, flagged and copied in with the library's revision; a copy from rev 2026.4 flagged as superseded, and updated on purpose ($2,040 to $2,220)");
  // TRACE: each save kept, signed and chained; Rev A and Rev B issued and frozen; the saves between them cleared with a
  // marker so the chain still checks; one file put back as it was; a save changed behind the log's back is caught
  const trace = await page.evaluate(async () => {
    const ask = window.confirm, asks = window.prompt; window.confirm = () => true; window.prompt = (q, d) => d || "Tester";
    const sl = ms => new Promise(r => setTimeout(r, ms)), log = await PIDE.traceLog(); await log.forget();
    PIDE.setCode("a : 1\nbox : part \"Box\"\n  body : extrude [rect [a, 10], 5]\n"); await sl(300);
    document.querySelector("[data-do=split]").click(); await sl(500); await PIDE.traceSave("", true);
    await document.querySelector("#histIssue").onclick(); const a = PIDE.traceStand.text;
    PIDE.setCode(PIDE.code.replace("a : 1", "a : 2")); await PIDE.traceSave("wider", true);
    PIDE.setCode(PIDE.code.replace("[a, 10]", "[a, 12]")); await PIDE.traceSave("deeper", true); const changed = PIDE.traceStand.text;
    await document.querySelector("#histIssue").onclick(); const b = PIDE.traceStand.text;
    const clearable = log.clearable().length; await document.querySelector("#histClear").onclick();
    const shape = log.entries.map(e => e.kind === "cleared" ? "x" : e.rev || "s").join(""), v = await log.verify();
    PIDE.toggleHistory(true); await sl(500); const chain = document.querySelector("#histChain").textContent;
    const first = log.entries.find(e => e.files.some(f => f[0] === "parts/box.sp")), btn = document.querySelector(`#history .hrow[data-n="${first.n}"] [data-file="parts/box.sp"]`);
    await document.querySelector("#histRows").onclick({ target: btn }); await sl(300);
    const back = PIDE.code.includes("[a, 10]") && PIDE.code.includes("a : 2"), note = log.entries[log.entries.length - 1].note;
    await log.tamper(first.n, e => e.note = "forged"); const caught = (await log.verify()).why;
    PIDE.toggleHistory(false); await log.forget(); window.confirm = ask; window.prompt = asks; localStorage.removeItem("pide.code.blank");
    return { a, changed, b, clearable, shape, ok: v.ok, chain, back, note, caught };
  });
  ok(trace.a === "Rev A" && trace.changed === "changed since Rev A" && trace.b === "Rev B" && trace.clearable === 2 && /^s+AxB$/.test(trace.shape) && trace.ok && /intact/.test(trace.chain) && trace.back && /parts\/box\.sp put back/.test(trace.note) && /changed since it was signed/.test(trace.caught),
    `TRACE: saves signed and chained; Rev A and Rev B issued; ${trace.clearable} saves between them cleared (log now ${trace.shape}, still intact); parts/box.sp put back as in the first save, the rest untouched; a forged save caught ("${trace.caught}")`);
  // outside files (§9): a CSV and a picture added to the model answer by their bare names; a cell of the same name is a
  // loud clash; each carries its loss flag; converting the CSV says what doesn't come across, and the name reads the same
  const outside = await page.evaluate(async () => {
    const ask = window.confirm; let asked = ""; window.confirm = q => { asked = q; return true; }; const sl = ms => new Promise(r => setTimeout(r, ms));
    PIDE.setCode("w : 10\nbox : part \"Box\"\n  body : extrude [rect [w, w], 5]\n"); await sl(300);
    const c = await PIDE.addOtherFile("Survey Points.csv", new TextEncoder().encode("Station,Ground Level,note\n0,182.5,start\n20,183.1,\n40,184.0,\"a, b\"\n"));
    PIDE.setCode(PIDE.code + "n : survey-points rows\nfirst : survey-points ground-level @ 1\n"); await sl(300);
    const vals = [PIDE.model.values.n, PIDE.model.values.first];
    PIDE.setCode(PIDE.code + "survey-points : 3\n"); await sl(300); const clash = PIDE.broken && String(PIDE.broken.message || PIDE.broken);
    PIDE.setCode(PIDE.code.replace("survey-points : 3\n", "")); await sl(300);
    const png = await new Promise(r => { const cv = document.createElement("canvas"); cv.width = 64; cv.height = 32; cv.toBlob(b => b.arrayBuffer().then(r), "image/png"); });
    await PIDE.addOtherFile("logo.png", new Uint8Array(png)); PIDE.setCode(PIDE.code + "ratio : logo aspect\n"); await sl(300); const ratio = PIDE.model.values.ratio;
    const loss = (document.querySelector("#treeIn .loss") || {}).textContent || "";
    await PIDE.convertOther("data/survey-points.csv"); await sl(300);
    const after = [PIDE.model.values.n, PIDE.model.values.first], left = PIDE.otherFiles.map(f => f.path).join();
    await PIDE.setOtherFiles([]); window.confirm = ask; localStorage.removeItem("pide.code.blank");
    return { cell: c.name + " " + c.summary, vals, clash, ratio, loss, asked, after, left };
  });
  ok(outside.cell === "survey-points 3 rows × 3 columns" && outside.vals.join() === "3,182.5" && /two things are called survey-points: the file data\/survey-points\.csv/.test(outside.clash) && outside.ratio === 2 && /read-only data/.test(outside.loss) && /Not carried across/.test(outside.asked) && /note\) stays text/.test(outside.asked) && outside.after.join() === "3,182.5" && outside.left === "images/logo.png",
    `outside files: a CSV answers by its bare name (${outside.vals.join(", ")}), a picture its aspect (${outside.ratio}); a clash is loud; each says what it can't do; Convert to Sprout lists what it leaves behind and the name reads the same after`);
  // BASIS parts: a library part copied in with its revision; an older copy flagged in the tree and the panel; updating
  // shows the difference first and keeps the copy's name; a second copy gets a free name
  const parts = await page.evaluate(async () => {
    const ask = window.confirm; let asked = ""; window.confirm = q => { asked = q; return true; }; const sl = ms => new Promise(r => setTimeout(r, ms));
    PIDE.setCode('iso : part "Old Valve"\n  colour : #b8432f\n  body : extrude [circle 230, 520]\n  kind : "valve"\n  price : per-piece [7500, low : 5500, high : 11000, source : "library"]\n  source : "library: std-valves rev B, gate-valve"\nplant : assembly "Plant"\n  v1 : add iso\n  g : fixed v1\n'); await sl(400);
    const before = PIDE.libraryCopies().map(c => `${c.name} ${c.rev}>${c.latest} ${c.superseded} ${c.edited}`).join(), flag = document.querySelectorAll("#treeIn small.is.old").length;
    const added = PIDE.addLibraryPart("std-valves", "check-valve"); await sl(400);
    const diff = PIDE.updateLibraryPart(PIDE.libraryCopies().find(c => c.superseded).line); await sl(400);
    const after = PIDE.libraryCopies().map(c => `${c.name} ${c.rev} ${c.superseded}`).join(), kept = /^iso : part "Gate Valve/m.test(PIDE.code), notes = PIDE.model.notes.length;
    window.confirm = ask; localStorage.removeItem("pide.code.blank"); return { before, flag, added, diff: (diff || []).length, asked, after, kept, broken: !!PIDE.broken, notes };
  });
  ok(parts.before === "iso B>D true true" && parts.flag === 1 && parts.added === "check-valve" && parts.diff > 0 && /edited in this model/.test(parts.asked) && /check-valve D false/.test(parts.after) && /iso D false/.test(parts.after) && parts.kept && !parts.broken,
    `BASIS parts: a copy from std-valves rev B flagged as superseded (and as edited here); a library part copied in with its revision; updating to rev C shows ${parts.diff} changed lines first and keeps the name`);
  // building as SolidWorks has it: a face picked, a command, its settings in the PropertyManager written live; a boss
  // stands out of whichever face it is on, a cut goes into it; Cancel leaves the code as it was; New Part makes a part
  const build = await page.evaluate(async () => {
    const sl = ms => new Promise(r => setTimeout(r, ms));
    PIDE.setCode('block : part "Block"\n  body : extrude [rect [100, 60], 40]\n'); await sl(400);
    const vol = () => Math.round(PIDE.model.parts[0].volume), hit = (pt, n) => ({ body: { partIndex: 0, comp: null }, local: { point: pt, normal: n }, point: { toArray: () => pt } });
    const run = async (kind, pt, n, set) => { PIDE.startBuild(kind, pt && hit(pt, n)); for (const [k, v] of Object.entries(set || {})) { const el = document.querySelector(`#pmFields input[data-k="${k}"], #pmFields select[data-k="${k}"]`); if (el.type === "checkbox") el.checked = v; else el.value = v; el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true })); } await sl(400); PIDE.endBuild(true); await sl(400); return vol(); };
    const v = [vol()];
    v.push(await run("extrude", [0, 40, 0], [0, 1, 0], { w: 10, h: 10, depth: 5 }));
    v.push(await run("extrude", [0, 20, -30], [0, 0, -1], { w: 10, h: 10, depth: 5 }));
    v.push(await run("cut", [30, 0, 10], [0, -1, 0], { shape: "rect", w: 10, h: 10, through: false, depth: 5 }));
    v.push(await run("hole", [-30, 40, 0], [0, 1, 0], { d: 10 }));
    v.push(await run("lpattern", null, null, { count: 2, gap: 20 }));
    const code = PIDE.code; PIDE.startBuild("extrude"); await sl(300); const preview = PIDE.code !== code; PIDE.endBuild(false); await sl(300); const cancelled = PIDE.code === code;
    // Edit Feature: the boss opens with its numbers; OK unchanged leaves the code exactly as it was; a new depth is kept on its line
    const boss = PIDE.code.split("\n").findIndex(l => /^  boss-1 : /.test(l)) + 1, same0 = PIDE.code;
    PIDE.editFeature(boss); await sl(300); const shown = document.querySelector("#pmFields input[data-k=depth]").value; PIDE.endBuild(true); await sl(300); const roundTrip = PIDE.code === same0;
    PIDE.editFeature(boss); await sl(300); const dp = document.querySelector("#pmFields input[data-k=depth]"); dp.value = 9; dp.dispatchEvent(new Event("input", { bubbles: true })); await sl(300); PIDE.endBuild(true); await sl(300);
    const edited = PIDE.code.split("\n")[boss - 1];
    PIDE.startBuild("part"); await sl(300); PIDE.endBuild(true); await sl(400); const parts = PIDE.model.parts.length;
    localStorage.removeItem("pide.code.blank"); return { v, preview, cancelled, parts, broken: !!PIDE.broken, shown, roundTrip, edited };
  });
  const d = build.v.map((x, i) => i ? x - build.v[i - 1] : 0);
  ok(d[1] === 500 && d[2] === 500 && d[3] === -500 && d[4] < -3000 && d[5] < -3000 && build.preview && build.cancelled && build.parts === 2 && !build.broken && build.shown === "5" && build.roundTrip && /^  boss-1 : extrude \[rect \[10, 10, at : \[0, 0\]\], 9, on : top \+ 40\]$/.test(build.edited),
    `building from a face: a boss on the top and the back stands out (+500 mm³ each), a cut into the bottom goes in (-500), a hole and its pattern go through; the PropertyManager writes live and Cancel undoes; Edit Feature reopens a boss with its numbers and changes it in place; New Part makes a part`);
  // GIS, light: Anchor it here writes one line of Sprout; the model reads it; the sun is where it would be there (45° N
  // at midsummer noon: 68° up, due south) and turns the light with the model's turn; the map says plainly if it can't load
  const geo = await page.evaluate(async () => {
    const sl = ms => new Promise(r => setTimeout(r, ms));
    PIDE.setCode('w : 10\nbox : part "Box"\n  body : extrude [rect [w, w], 5]\n'); await sl(300);
    PIDE.anchorHere(45, -75.5, 30); await sl(500);
    const a = PIDE.model.anchor, line = PIDE.code.split("\n").find(l => /: anchor/.test(l)), noon = PIDE.sunAt(45, 172, 12);
    PIDE.gis.date = new Date(2027, 5, 21); PIDE.gis.hour = 12; const l = PIDE.gisLight();
    PIDE.toggleSite(true); await sl(300); const panel = document.querySelector("#site").innerText; PIDE.toggleSite(false);
    PIDE.setCode(PIDE.code.replace("location : anchor", "box-2 : anchor").replace("[45,", "[95,")); await sl(300); const bad = PIDE.broken && String(PIDE.broken.message || PIDE.broken);
    localStorage.removeItem("pide.code.blank"); return { a, line, up: Math.round(noon.up), bearing: Math.round(noon.bearing), around: Math.round(l.around), panel, bad };
  });
  ok(geo.a && geo.a.latitude === 45 && geo.a.turn === 30 && geo.line === "location : anchor [45, -75.5, turn : 30]" && geo.up === 68 && geo.bearing === 180 && geo.around === 30 && /45\.0000° N, 75\.5000° W/.test(geo.panel) && /latitude between -85 and 85/.test(geo.bad),
    `GIS, light: anchored in one line of Sprout (${geo.line}); the sun at 45° N at midsummer noon is ${geo.up}° up, bearing ${geo.bearing}°, and turns with the plan (light from ${geo.around}°); a latitude of 95 is refused`);
  // the five features that make up the top twenty: shell, sweep, rib, draft and thread, each checked against the
  // volume worked out by hand
  const five = await page.evaluate(async () => {
    const sl = ms => new Promise(r => setTimeout(r, ms)), out = {};
    const vol = async code => { PIDE.setCode(code); await sl(300); return PIDE.broken ? String(PIDE.broken.message || PIDE.broken) : Math.round(PIDE.model.parts[0].volume); };
    out.shell = await vol('b : part "Box"\n  body : extrude [rect [100, 60], 40]\n  hollow : shell [3]\n');
    out.rib = await vol('b : part "Bracket"\n  base : extrude [rect [100, 60, at : [50, 0]], 8, on : top]\n  wall : extrude [rect [8, 80, at : [4, 40]], 60, on : front - 30]\n  gusset : rib [[8, 70], [100, 8], 6]\n');
    out.sweep = await vol('p : part "Pipe"\n  run : sweep [circle 10, [[0, 0, 0], [0, 100, 0]]]\n');
    out.draft = await vol('b : part "Block"\n  body : extrude [rect [100, 60], 40]\n  taper : draft [5]\n');
    out.thread = await vol('b : part "Rod"\n  rod : extrude [circle 6, 30]\n  m12 : thread [[0, 0], 12, 1.75, 20, on : top + 30]\n');
    localStorage.removeItem("pide.code.blank"); return out;
  });
  const cyl = Math.PI * 100 * 100, rod = Math.PI * 36 * 30;
  ok(five.shell === 240000 - 94 * 54 * 37 && five.rib === 82560 + 92 * 62 / 2 * 6 && Math.abs(five.sweep - cyl) / cyl < 0.02 && Math.abs(five.draft - 218227) < 100 && five.thread < rod - 300 && five.thread > rod - 2000,
    `shell (${five.shell} mm³, a 3 mm wall open on top), rib (${five.rib}, the gusset's triangle exactly), sweep (${five.sweep}), draft (${five.draft}, the frustum), thread (${five.thread}, an M12 groove cut from the rod)`);
  // CPM (P6): activities with lengths whose dates the plan works out from their links (finish to start with a wait,
  // start to start, start to finish), a gate, a holiday in the calendar; free float beside total; a due day missed said
  const cpm = await page.evaluate(async code => {
    const sl = ms => new Promise(r => setTimeout(r, ms)); PIDE.setCode(code); await sl(500);
    if (PIDE.broken) return { broken: String(PIDE.broken.message) };
    const iso = d => new Date(d * 864e5).toISOString().slice(5, 10);
    const rows = PIDE.schedule.rows.map(r => r.name + " " + iso(r.start) + ".." + iso(r.finish) + " " + r.slack + "/" + r.free).join(", ");
    const xer = PIDE.toXER(); localStorage.removeItem("pide.code.blank");
    return { rows, problems: PIDE.schedule.problems.map(p => p.text), sf: /PR_SF/.test(xer), ff: /free_float_hr_cnt/.test(xer) };
  }, 'site-calendar : calendar [[2027-03-15]]\nslab : part "Slab"\n  body : extrude [rect [100, 100], 10]\njob : assembly "Job"\n  s1 : add slab\n  g : fixed s1\n  permit-ok : permit ["building permit", 2027-03-01, passed : true]\n  dig : activity ["A", 5, after : [permit-ok]]\n  forms : activity ["A", 3, after : [dig]]\n  pour : activity ["A", 1, after : [days-after [forms, 2]], installs : [s1], due : 2027-03-12]\n  rebar : activity ["A", 2, after : [starts-with [forms, 1]]]\n  cure : activity ["A", 7, after : [pour]]\n  strip : activity ["B", 2, after : [finishes-after-start [cure]]]\n');
  ok(cpm.rows === "dig 03-02..03-08 -2/0, forms 03-09..03-11 -2/0, pour 03-17..03-17 -2/0, rebar 03-10..03-11 10/10, cure 03-18..03-26 0/0, strip 03-17..03-18 6/6" && cpm.problems.length === 1 && /2 working days after it is due/.test(cpm.problems[0]) && cpm.sf && cpm.ff,
    `CPM works the dates out: ${cpm.rows} (total/free float: the due day missed puts pour, and what leads to it, two days below zero); the holiday on 15 March is skipped; "${(cpm.problems || [])[0]}"; XER carries PR_SF and free float`);
  // the schedule's engine on its own (schedule.js): the calendar counted both ways with holidays and six-day weeks; a
  // day that does not exist is not read as one; a not-before day typed past, a start-to-finish wait one day short, and
  // a chain twenty thousand long worked backwards without running out of stack; the standing as recorded kept per day
  const engine = await page.evaluate(async () => {
    const s = await import("./schedule.js"), keep = [s.holidays(), s.workWeek()]; let inverse = 0;
    for (const week of [5, 6, 7]) { const hol = []; for (let d = 20000; d < 21000; d += 3) hol.push(d); s.setHolidays(hol, week); for (let d = 19990; d < 21100; d++) if (s.workdays(d) !== s.workdays(d - 1) && s.workDayAt(s.workdays(d)) !== d) inverse++; }
    s.setHolidays([], 5);
    const D = s.isoDay, pk = (name, a, b, links = [], more = {}) => ({ name, area: "A", start: D(a), finish: D(b), links, after: links.map(l => l.name), due: null, notBefore: null, started: null, finished: null, line: 1, installs: [], ...more });
    const pl = s.plan({ packages: [pk("a", "2027-03-01", "2027-03-05"), pk("b", "2027-03-08", "2027-03-12", [{ name: "a", type: "FS", lag: 0 }], { due: D("2027-03-10") }), pk("c", "2027-03-15", "2027-03-19", [{ name: "b", type: "FS", lag: 0 }], { notBefore: D("2027-03-16") }), pk("d", "2027-03-01", "2027-03-02", [{ name: "a", type: "SF", lag: 2 }])], gates: [] });
    const chain = []; for (let i = 0; i < 20000; i++) chain.push(pk("p" + i, "2027-01-04", "2027-01-04", i ? [{ name: "p" + (i - 1), type: "SS", lag: 0 }] : []));
    let deep = null; try { deep = s.plan({ packages: chain, gates: [] }).rows.length; } catch (e) { deep = e.message; }
    const real = s.plan({ packages: [pk("x", "2027-03-01", "2027-03-05", [], { started: D("2027-03-01"), finished: D("2027-03-05") }), pk("y", "2027-03-08", "2027-03-12", [{ name: "x", type: "FS", lag: 0 }])], gates: [] });
    const st = [s.standing(real, "y", D("2027-03-09"), true), s.standing(real, "y", D("2027-03-07"), true), s.standing(real, "y", D("2027-03-09"), true)];
    s.setHolidays(...keep);
    return { inverse, bad: s.isoDay("2027-02-30"), good: s.isoDay("2027-02-28") === D("2027-03-01") - 1, slack: pl.rows.map(r => r.name + r.slack).join(" "), kinds: pl.problems.map(p => p.kind).join(" "), sf: pl.problems.find(p => p.a === "d") ? pl.problems.find(p => p.a === "d").text : "", deep, st: st.join() };
  });
  ok(engine.inverse === 0 && engine.bad === null && engine.good && engine.slack === "a-2 b-2 c0 d13" && engine.kinds === "order due not-before" && /d is planned to finish 02MAR2027, before a starts \(01MAR2027\), and 2 working days more/.test(engine.sf) && engine.deep === 20000 && engine.st === "late,not started,late",
    `the schedule's engine: working days counted both ways on 5, 6 and 7-day weeks with holidays; 30 February is no day; float through a due day (${engine.slack}); problems: ${engine.kinds}; a 20,000-long chain worked backwards; standing as recorded the same asked twice`);
  // P6 in and out: an XER on a ten-hour-day calendar gives lengths and waits in days, its constraints as not-before
  // and due, and leaves out its WBS summaries; a CSV with semicolons and day-first dates, its links read from their
  // column; the Gantt's own CSV and XER read back with their links, lengths, constraints and the calendar's holiday
  const p6 = await page.evaluate(async () => {
    const s = await import("./schedule.js"), g = await import("./gantt.js");
    const xer = ["ERMHDR\t19.12", "%T\tCALENDAR", "%F\tclndr_id\tday_hr_cnt", "%R\t7\t10", "%T\tTASK", "%F\ttask_id\ttask_code\ttask_name\ttask_type\tclndr_id\ttarget_drtn_hr_cnt\ttarget_start_date\ttarget_end_date\tcstr_type\tcstr_date\tcstr_type2\tcstr_date2",
      "%R\t1\tA100\tDig\tTT_Task\t7\t40\t2027-03-01 07:00\t2027-03-04 17:00\tCS_MSOA\t2027-03-01 07:00\tCS_MEOB\t2027-03-10 17:00", "%R\t2\tA110\tPour\tTT_Task\t7\t20\t2027-03-08 07:00\t2027-03-09 17:00\t\t\t\t", "%R\t3\tWBS1\tSummary\tTT_WBS\t7\t0\t2027-03-01 07:00\t2027-03-09 17:00\t\t\t\t",
      "%T\tTASKPRED", "%F\ttask_pred_id\ttask_id\tpred_task_id\tpred_type\tlag_hr_cnt", "%R\t1\t2\t1\tPR_SF\t20", "%E"].join("\r\n");
    const a = s.readXER(xer), dig = a.find(x => x.id === "A100"), pour = a.find(x => x.id === "A110");
    const csv = s.readCSV("Activity ID;Activity Name;Start;Finish;Predecessors\nx;Roof, east;03/04/2027;25/04/2027;first SS+2 second\ny;Walls;01/04/2027;02/04/2027;A1010: FF 5d\n");
    const D = s.isoDay, row = (name, a2, b2, links = [], more = {}) => ({ name, area: "Area\tone", start: D(a2), finish: D(b2), links, after: links.map(l => l.name), due: null, notBefore: null, started: null, finished: null, line: 1, installs: [], ...more });
    const keep = [s.holidays(), s.workWeek()]; s.setHolidays([D("2027-03-10")], 5);
    const pl = s.plan({ packages: [row("first", "2027-03-01", "2027-03-05", [], { notBefore: D("2027-03-01") }), row("next", "2027-03-08", "2027-03-12", [{ name: "first", type: "SS", lag: -2 }], { due: D("2027-03-15") }), row("ms", "2027-03-15", "2027-03-15", [{ name: "next", type: "FS", lag: 0 }], { milestone: true })], gates: [] });
    const out = g.toXER(pl, "T"), csvOut = g.toCSV(pl), backX = s.readXER(out), backC = s.readCSV(csvOut); s.setHolidays(...keep);
    return { dig: [dig.days, s.dayISO(dig.notBefore), s.dayISO(dig.due)].join(), pour: [pour.days, JSON.stringify(pour.after)].join(), count: a.length,
      csv: csv.map(x => [x.name, s.dayISO(x.start), s.dayISO(x.finish), x.after.map(l => l.id + l.type + l.lag).join("+")].join(" ")).join(" | "),
      calendar: /Exceptions\(\)\(\(0\|\|0\(d\|46456\)\(\)\)\)/.test(out) && /\t1\tY\tT 5-day week\t/.test(out), tabs: !/Area\tone/.test(out), cstr: /CS_MSOA\t2027-03-01 08:00/.test(out) && /CS_MEOB\t2027-03-15 16:00/.test(out),
      backX: backX.map(x => x.id + ":" + x.days + (x.milestone ? "m" : "") + x.after.map(l => l.id + l.type + l.lag).join("")).join(" "), backC: backC.map(x => x.id + ":" + x.days + (x.milestone ? "m" : "") + x.after.map(l => l.id + l.type + l.lag).join("")).join(" "), lead: /next,.*,first SS-2$/m.test(csvOut) };
  });
  ok(p6.dig === "4,2027-03-01,2027-03-10" && p6.pour === '2,[{"id":"A100","type":"SF","lag":2}]' && p6.count === 2 && p6.csv === "Roof, east 2027-04-03 2027-04-25 firstSS2+secondFS0 | Walls 2027-04-01 2027-04-02 A1010FF5" && p6.calendar && p6.tabs && p6.cstr && p6.backX === "first:5 next:4firstSS-2 ms:nullmnextFS0" && p6.backC === p6.backX && p6.lead,
    `P6 in and out: a ten-hour-day XER reads ${p6.dig} (length, not-before, due) and a start-to-finish wait of two days; a CSV with semicolons and day-first dates (${p6.csv}); the Gantt's XER carries its calendar's holiday, constraints and clean cells, and with its CSV reads back as ${p6.backX}`);
  // matching what a file holds: by the longest name it holds in whole words; a progress update with only actual dates
  // keeps the planned ones
  const matched = await page.evaluate(async () => {
    const s = await import("./schedule.js"), rows = [{ name: "r", start: 100, finish: 104, started: null, finished: null, line: 1 }, { name: "roofing", start: 110, finish: 114, started: null, finished: null, line: 2 }];
    const m = s.matchUp({ rows }, [{ id: "X1", name: "Roofing, east", start: 120, finish: 124, started: null, finished: null }, { id: "roofing", name: "", start: null, finish: null, started: 111, finished: null }]);
    return m.changes.map(c => `${c.name} ${c.start}-${c.finish} ${c.started}`).join("; ");
  });
  ok(matched === "roofing 120-124 null; roofing 110-114 111", `P6 import matching: "Roofing, east" is roofing, not a package called r; a line with only an actual start records it and keeps the plan (${matched})`);
  // the Gantt drawn: days off from the calendar (a holiday its own colour, Saturdays worked on a six-day week), the
  // real today line, a baseline bar that shows a slip, start-to-finish drawn to the finish, a lead written −2d, the
  // rest faint with the critical path alone, the crews as one shape each, and month names that never run together
  const drawn = await page.evaluate(async () => {
    const s = await import("./schedule.js"), g = await import("./gantt.js"), D = s.isoDay;
    const row = (name, a2, b2, links = [], more = {}) => ({ name, area: "A", start: D(a2), finish: D(b2), days: 5, slack: 0, free: 0, critical: true, links, after: links.map(l => l.name), started: null, finished: null, installs: [], ...more });
    const rows = [row("first", "2027-03-01", "2027-03-05", [], { crew: "framers", crewSize: 3 }), row("next", "2027-03-08", "2027-03-12", [{ name: "first", type: "SF", lag: 0 }], { crew: "framers", crewSize: 2 }), row("lead", "2027-03-03", "2027-03-05", [{ name: "first", type: "SS", lag: -2 }], { critical: false, slack: 4 })];
    const pl = { rows, gates: [], by: new Map(rows.map(r => [r.name, r])), first: D("2027-03-01"), last: D("2027-03-12"), holidays: [D("2027-03-10")], week: 6, problems: [] };
    const c = g.chart(pl, { today: D("2027-03-04"), baseline: new Map([["next", { start: D("2027-03-05"), finish: D("2027-03-09") }]]), criticalOnly: true });
    const wide = { ...pl, last: D("2030-03-01") }, far = g.chart(wide, { dayWidth: 1 }), months = [...far.svg.matchAll(/<text x="([\d.]+)" y="14" class="month">([^<]*)</g)].map(m => [+m[1], m[2]]);
    let crowd = 0; for (let i = 1; i < months.length; i++) if (months[i][0] - months[i - 1][0] < months[i - 1][1].length * 6.2) crowd++;
    const weekend = [...c.svg.matchAll(/class="weekend"/g)].length, saturdayOff = /class="weekend"[^>]*>/.test(c.svg) && c.svg.match(/<rect x="([\d.]+)" y="26" width="([\d.]+)" height="\d+" class="weekend"/);
    return { holiday: /class="holiday"><title>A holiday on the calendar: 10MAR2027/.test(c.svg), now: /class="now"/.test(c.svg), base: /class="base slipped"><title>next: baseline/.test(c.svg), sf: (c.svg.match(/<path d="M[^"]*" class="link[^"]*" marker-end/g) || []).length, lead: />−2d</.test(c.svg), dim: (c.svg.match(/class="row dim"/g) || []).length, crews: (c.svg.match(/class="crewbar"/g) || []).length, sunday: saturdayOff ? Math.round(+saturdayOff[2] / 18) : 0, months: months.length, crowd, years: months.filter(m => /^20\d\d$/.test(m[1])).length };
  });
  ok(drawn.holiday && drawn.now && drawn.base && drawn.sf === 2 && drawn.lead && drawn.dim === 2 && drawn.crews === 1 && drawn.sunday === 1 && drawn.months > 30 && drawn.crowd === 0 && drawn.years >= 2,
    `the Gantt drawn: a holiday marked, today's line, a slip from the baseline, start-to-finish and a lead (−2d), the rest faint on the critical path alone (${drawn.dim}), one shape for the framers, Sundays alone off on a six-day week, and ${drawn.months} month names three years out at a day a pixel, none crowded, the years named`);
  // the Gantt from the keyboard and the wheel, its baseline, and a CPM activity dragged (later: a not-before day;
  // longer: its new length in working days); with no schedule, the Gantt and the panel say why rather than nothing
  const gk = await page.evaluate(async () => {
    const sl = ms => new Promise(r => setTimeout(r, ms));
    PIDE.setCode('slab : part "Slab"\n  body : extrude [rect [100, 100], 10]\njob : assembly "Job"\n  s1 : add slab\n  start-here : permit ["permit", 2027-03-01, passed : true]\n  dig : activity ["A", 5, after : [start-here]]\n  pour : activity ["A", 2, after : [dig], installs : [s1]]\n'); await sl(500);
    PIDE.toggleGantt(true); await sl(200); const b = document.querySelector("#ganttBody"); b.focus(); const key = k => b.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
    key("ArrowDown"); key("ArrowDown"); const on = document.querySelector("#ganttBody g.row.on"), picked = on ? on.dataset.name : "", said = document.querySelector("#ganttSay").textContent;
    const w0 = PIDE.gantt.x(1) - PIDE.gantt.x(0); key("+"); const w1 = PIDE.gantt.x(1) - PIDE.gantt.x(0);
    b.dispatchEvent(new WheelEvent("wheel", { deltaY: 100, ctrlKey: true, clientX: b.getBoundingClientRect().left + 500, bubbles: true, cancelable: true })); const w2 = PIDE.gantt.x(1) - PIDE.gantt.x(0);
    key("Home"); const home = document.querySelector("#ganttSay").textContent;
    document.querySelector("#ganttBase").click(); const kept = !!localStorage.getItem("pide.schedbase.blank");
    const p = PIDE.schedule.by.get("pour"), moved = PIDE.moveDates("pour", p.start + 2, p.finish + 6); await sl(400);
    const line = PIDE.code.split("\n").find(l => /^\s*pour :/.test(l)), q = PIDE.schedule.by.get("pour"), sum = document.querySelector("#ganttSum").textContent;
    localStorage.removeItem("pide.schedbase.blank"); PIDE.toggleGantt(false);
    PIDE.setCode('slab : part "Slab"\n  body : extrude [rect [100, 100], 10]\n'); await sl(400); PIDE.toggleGantt(true); const none = [document.querySelector("#gantt").hidden, document.querySelector("#toast").textContent];
    localStorage.removeItem("pide.code.blank");
    return { picked, said, zoom: [w0, w1, w2].map(v => Math.round(v * 10) / 10).join(), home, kept, moved, line, dates: [q.start - p.start, q.finish - q.start], sum, none };
  });
  ok(gk.picked === "dig" && /dig, A: 02MAR2027 to 08MAR2027, 5 working days/.test(gk.said) && gk.zoom === "18,25.2,21.9" && /^01MAR2027: /.test(gk.home) && gk.kept && gk.moved && /\["A", 4, after : \[dig\], installs : \[s1\], not-before : 2027-03-11\]/.test(gk.line) && gk.dates.join() === "2,5" && /1 later than the baseline/.test(gk.sum) && gk.none[0] && /no schedule yet|no assembly yet/.test(gk.none[1]),
    `the Gantt by keyboard (${gk.picked} picked, said aloud; + and Ctrl+wheel zoom ${gk.zoom} px a day), a baseline kept, an activity dragged writes "${(gk.line || "").trim()}" and the Gantt says ${(gk.sum.match(/\d+ later than the baseline/) || [""])[0]}; with no schedule: "${gk.none[1]}"`);
  // a simple first view, the detail a click deeper: the plan panel opens on its dates, critical path and what is late,
  // its sections each one line until opened; a plan of 160 activities opens its Gantt as four work areas, fitted to
  // the width, and a click on an area opens its packages
  const drill = await page.evaluate(async () => {
    const sl = ms => new Promise(r => setTimeout(r, ms)), acts = [];
    for (let i = 0; i < 160; i++) acts.push(`  a${i} : activity ["Area ${"ABCD"[i % 4]}", 2${i >= 4 ? `, after : [a${i - 4}]` : ""}${i === 0 ? ", not-before : 2027-03-01" : ""}${i === 159 ? ", due : 2027-06-01" : ""}]`);
    PIDE.setCode('slab : part "Slab"\n  body : extrude [rect [100, 100], 10]\njob : assembly "Job"\n  s1 : add slab\n' + acts.join("\n") + "\n"); await sl(800);
    PIDE.togglePlan(true); PIDE.planDay(PIDE.schedule.first, false); await sl(100);
    const sum = document.querySelector("#planSum").innerText, shut = [...document.querySelectorAll("#planNotes details")].filter(d => !d.open).map(d => d.dataset.sec).join(" "), all = document.querySelector("#planAll").open;
    document.querySelector('#planSum [data-open="critical"]').click(); const critOpen = document.querySelector('#planNotes [data-sec="critical"]').open;
    document.querySelector('#planNotes [data-sec="check"] summary').click(); await sl(50); PIDE.planDay(PIDE.schedule.first + 3); const checkStays = document.querySelector('#planNotes [data-sec="check"]').open;
    PIDE.togglePlan(false); PIDE.toggleGantt(true); await sl(200);
    const g = PIDE.gantt, rows = g.rows.map(r => r.kind).join(","), fits = g.width <= document.querySelector("#ganttBody").clientWidth + 2;
    const area = document.querySelector('#ganttBody .pinned [data-name="area:Area B"]'), r = area.getBoundingClientRect();
    area.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: r.left + 20, clientY: r.top + 10, pointerId: 1 })); await sl(50);
    const opened = PIDE.gantt.rows.filter(x => x.kind === "package").length;
    PIDE.toggleGantt(false); localStorage.removeItem("pide.code.blank");
    return { sum, shut, all, critOpen, checkStays, rows, fits, opened };
  });
  ok(/STARTS|Starts/.test(drill.sum) && /\d+ critical/.test(drill.sum) && /late/.test(drill.sum) && /13 days behind/.test(drill.sum) && drill.shut === "ahead check crews" && !drill.all && drill.critOpen && drill.checkStays && drill.rows === "area,area,area,area" && drill.fits && drill.opened === 40,
    `a simple first view: the panel opens on its dates, critical path and what is late (${drill.sum.split("\n").filter(Boolean).slice(-1)[0]}), its sections one line each until opened (and kept open day to day); 160 activities open as ${drill.rows.split(",").length} work areas fitted to the screen, one click opening an area's ${drill.opened}`);
  // one engine for time, cost and risk (P6 + HardDollar/Cleopatra + ARM): a crew's labour is its size × hours × the
  // days CPM gives it, at the crew's rate; the forecast costs each run it schedules, a risk firing once for both
  const joint = await page.evaluate(async code => {
    const sl = ms => new Promise(r => setTimeout(r, ms)); PIDE.setCode(code); await sl(500);
    if (PIDE.broken) return { broken: String(PIDE.broken.message) };
    PIDE.toggleEstimate(true); await sl(500); const e = PIDE.estimate, sp = e.spread; PIDE.toggleEstimate(false);
    localStorage.removeItem("pide.code.blank");
    return { rows: e.rows.map(r => r.name + " " + Math.round(r.amount)).join(", "), total: Math.round(e.total), joint: !!(sp && sp.joint), together: sp && sp.joint ? sp.joint.together : 0, p50: sp ? Math.round(sp.p50) : 0 };
  }, 'money : currency "$"\nframers : crew-rate ["framers", 95, low : 85, high : 110, source : "union scale 2027"]\nwall : part "Wall"\n  body : extrude [rect [4000, 200], 2400]\n  price : per-square-metre [320, thickness : 200, low : 260, high : 420, source : "library"]\njob : assembly "Job"\n  w1 : add wall\n  g : fixed w1\n  start-ok : permit ["permit", 2027-03-01, passed : true]\n  frame : activity ["A", 10, after : [start-ok], installs : [w1], crew : "framers", crew-size : 4, fastest : 8, slowest : 16]\n  roof : activity ["A", 5, after : [frame], crew : "framers", crew-size : 4, fastest : 4, slowest : 9]\n  rain : risk ["rain delays the roof", chance : 0.5, cost : [5000, 20000], days : [3, 8], on : roof]\ncontingency : markup ["contingency", 10]\n');
  ok(joint.rows === "frame (crew) 30400, roof (crew) 15200, Wall 3072" && joint.total === 53539 && joint.joint && joint.together > 0.5 && joint.p50 > joint.total,
    `labour from the schedule (${joint.rows}; total ${joint.total} with 10%); time and cost from the same runs, moving together (${joint.together.toFixed(2)}), P50 ${joint.p50}`);
  // the risk register (Active Risk Manager): owner, status, cause and effect, a mitigation with its spend; the forecast
  // counts the risk as mitigated and the spend as a line; a 5 × 5 matrix shows each risk before and now
  const reg = await page.evaluate(async code => {
    const sl = ms => new Promise(r => setTimeout(r, ms)); PIDE.setCode(code); await sl(500);
    if (PIDE.broken) return { broken: String(PIDE.broken.message) };
    PIDE.toggleEstimate(true); await sl(500); const e = PIDE.estimate, text = document.querySelector("#costRisks").innerText, dots = document.querySelectorAll("#costRisks circle").length; PIDE.toggleEstimate(false);
    localStorage.removeItem("pide.code.blank"); return { total: Math.round(e.total), spend: e.rows.some(r => r.kind === "mitigation" && r.amount === 4000), text, dots };
  }, 'money : currency "$"\nframers : crew-rate ["framers", 95, low : 85, high : 110, source : "union scale 2027"]\nwall : part "Wall"\n  body : extrude [rect [4000, 200], 2400]\n  price : per-square-metre [320, thickness : 200, low : 260, high : 420, source : "library"]\njob : assembly "Job"\n  w1 : add wall\n  g : fixed w1\n  start-ok : permit ["permit", 2027-03-01, passed : true]\n  frame : activity ["A", 10, after : [start-ok], installs : [w1], crew : "framers", crew-size : 4, fastest : 8, slowest : 16]\n  roof : activity ["A", 5, after : [frame], crew : "framers", crew-size : 4, fastest : 4, slowest : 9]\n  rain : risk ["rain delays the roof", chance : 0.5, cost : [5000, 20000], days : [3, 8], on : roof, owner : "site lead", cause : "roof in the wet season", effect : "crew stood down, wet insulation", mitigation : mitigate ["temporary roof sheeting ready", 0.2, cost : [2000, 8000], days : [1, 3], spend : 4000]]\n  crane : risk ["crane breaks down", chance : 0.1, cost : [3000, 9000], days : [2, 4], on : frame, owner : "plant manager", status : "watch"]\ncontingency : markup ["contingency", 10]\n');
  ok(reg.total === 57939 && reg.spend && /site lead · open · 50% → 20% once temporary roof sheeting ready/.test(reg.text) && /plant manager · watch · 10%, no mitigation yet/.test(reg.text) && reg.dots === 4,
    `the risk register: owners, status, mitigation (50% → 20%, its $4,000 spend a line of the estimate), each risk on the matrix before and now`);
  // Navisworks in the model: Clash Detective (grouped, with status new → active → approved, the approval written in
  // the code with why), search sets, and viewpoints saved as Sprout and listed in the tree
  const nav = await page.evaluate(async () => {
    const sl = ms => new Promise(r => setTimeout(r, ms)), ask = window.confirm, asks = window.prompt; window.confirm = () => true; window.prompt = (q, d) => d;
    PIDE.setCode('plate : part "Plate"\n  body : extrude [rect [300, 200], 20]\npost : part "Post"\n  kind : "column"\n  body : extrude [circle 25, 120]\nbench : assembly "Bench"\n  base : add plate\n  g : fixed base\n  post-1 : add post\n  post-1-placed : set-out [post-1, [0, 0, 0]]\n  post-2 : add post\n  post-2-placed : set-out [post-2, [30, 0, 0]]\n'); await sl(500);
    localStorage.removeItem("pide.clashes.blank");
    await PIDE.runClashes(); const first = PIDE.clashLast.map(h => h.status).join();
    await PIDE.runClashes(); const second = PIDE.clashLast.map(h => h.status).join();
    [...document.querySelectorAll("#clashOut [data-clash]")].find(b => b.dataset.clash === "post-1 ↔ post-2").click(); await sl(400);
    await PIDE.runClashes(); const third = PIDE.clashLast.map(h => h.key + " " + h.status).join(", ");
    const set = [...PIDE.searchSet("kind:column")].length, vp = PIDE.saveViewpoint(); await sl(400);
    const out = { first, second, third, set, vp, vps: PIDE.model.viewpoints.length, approved: PIDE.code.includes('approve-clash [post-1, post-2, "meant: it sits in a cut-out"]') };
    window.confirm = ask; window.prompt = asks; localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(nav.first === "new,new,new" && nav.second === "active,active,active" && /post-1 ↔ post-2 approved/.test(nav.third) && nav.approved && nav.set === 2 && nav.vp === "view-1" && nav.vps === 1,
    `Clash Detective: new, then active, then approved with why in the code (${nav.third}); a search set kind:column finds ${nav.set}; a viewpoint saved as Sprout`);
  // the Inspector (Smalltalk): any name or expression worked out live; a package's fields and what the engines say of
  // it (CPM's dates, float, its crew's cost), what uses it and what it uses; Print it on any expression
  const insp = await page.evaluate(async code => {
    const sl = ms => new Promise(r => setTimeout(r, ms)); PIDE.setCode(code); await sl(500);
    const f = PIDE.inspect("frame"), text = document.querySelector("#inspBody").innerText, sum = PIDE.inspect("3 * 4 + 1").text, rain = PIDE.inspect("rain");
    document.querySelector("#inspClose").click(); localStorage.removeItem("pide.code.blank");
    return { days: (f.fields.find(x => x.name === "days") || {}).text, text, sum, owner: (rain.fields.find(x => x.name === "owner") || {}).text };
  }, 'money : currency "$"\nframers : crew-rate ["framers", 95, low : 85, high : 110, source : "union scale 2027"]\nwall : part "Wall"\n  body : extrude [rect [4000, 200], 2400]\n  price : per-square-metre [320, thickness : 200, low : 260, high : 420, source : "library"]\njob : assembly "Job"\n  w1 : add wall\n  g : fixed w1\n  start-ok : permit ["permit", 2027-03-01, passed : true]\n  frame : activity ["A", 10, after : [start-ok], installs : [w1], crew : "framers", crew-size : 4, fastest : 8, slowest : 16]\n  roof : activity ["A", 5, after : [frame], crew : "framers", crew-size : 4, fastest : 4, slowest : 9]\n  rain : risk ["rain delays the roof", chance : 0.5, cost : [5000, 20000], days : [3, 8], on : roof, owner : "site lead", cause : "roof in the wet season", effect : "crew stood down, wet insulation", mitigation : mitigate ["temporary roof sheeting ready", 0.2, cost : [2000, 8000], days : [1, 3], spend : 4000]]\n  crane : risk ["crane breaks down", chance : 0.1, cost : [3000, 9000], days : [2, 4], on : frame, owner : "plant manager", status : "watch"]\ncontingency : markup ["contingency", 10]\n');
  ok(insp.days === "10" && /02MAR2027 to 15MAR2027 \(worked out by CPM\)/.test(insp.text) && /\$30,400 \(320 person-hours\)/.test(insp.text) && /Used by · 2/.test(insp.text) && insp.sum === "13" && insp.owner === "site lead",
    "the Inspector: frame's fields, its CPM dates, float and crew cost, what uses it; Print it: 3 * 4 + 1 → " + insp.sum + (insp.days === "10" && insp.owner === "site lead" ? "" : " " + JSON.stringify(insp).slice(0, 600)) + (/02MAR2027 to 15MAR2027 \(worked out by CPM\)/.test(insp.text) && /\$30,400 \(320 person-hours\)/.test(insp.text) ? "" : " NOW " + insp.text.slice(insp.text.indexOf("Now"), insp.text.indexOf("Now") + 300)));
  // the performance dump: a Markdown report for a language model, with the machine, the model, what was measured now,
  // the last rebuilds' phases and a map of the code
  const dump = await page.evaluate(async () => {
    PIDE.setCode('w : 10\nbox : part "Box"\n  body : extrude [rect [w, w], 5]\n'); await new Promise(r => setTimeout(r, 300));
    const t = await PIDE.perfDump({ heavy: false, save: false }); localStorage.removeItem("pide.code.blank"); return t;
  });
  ok(/^# Xtrůd performance dump/.test(dump) && /## Brief for the reader/.test(dump) && /\| Draw calls a frame \| \d+/.test(dump) && /\| rebuild, code unchanged/.test(dump) && /\| Sprout compile alone/.test(dump) && /## Code map/.test(dump) && /\| \d\d:\d\d:\d\d \|/.test(dump),
    `the performance dump: ${dump.split("\n").length} lines of Markdown, the machine, the model, ${(dump.match(/^\| [a-zA-Z][^|]* \| [\d.]+ (ms|s) \|/gm) || []).length} measurements and the last rebuilds, for an LLM`);
  // a loud clash: two things with one name are named, with their kinds and lines
  const clash = await page.evaluate(async () => {
    PIDE.setCode('floor : part "Floor"\n  body : extrude [rect [100, 100], 10]\nplant : assembly "Plant"\n  rb-floor-1 : add floor\n  rb-floor-1 : package ["A", 2027-03-01, 2027-03-05]\n'); await new Promise(r => setTimeout(r, 300));
    const t = document.querySelector("#errBar").innerText, line = PIDE.broken && PIDE.broken.line; localStorage.removeItem("pide.code.blank"); return { t, line };
  });
  ok(/two things are called rb-floor-1: a component on line 4 and a package on line 5/.test(clash.t) && clash.line === 5, `a name clash is loud and says what each one is: "${clash.t.split("·")[1].trim().slice(0, 80)}…"`);
  // estimating: each priced part measured off the model, allowances and markups in the order written, and what is not
  // priced named, never counted as free
  const costed = await page.evaluate(async () => {
    PIDE.setCode('money : currency "$"\nslab : part "Slab"\n  body : extrude [rect [4000, 3000], 200]\n  price : per-cubic-metre 180\nwall : part "Wall"\n  body : extrude [rect [4000, 200], 2400]\n  price : per-square-metre 60\npost : part "Post"\n  body : extrude [circle 50, 2400]\n  price : per-piece 45\nbeam : part "Beam"\n  body : extrude [rect [100, 200], 4000]\n  price : per-kilogram [2.4, density : 7850]\nlamp : part "Lamp"\n  body : extrude [circle 80, 50]\nshed : assembly "Shed"\n  slab : add slab\n  wall : add wall\n  posts : [0, 1, 2, 3] collect [i | add post]\n  beam : add beam\n  lamp : add lamp\ndesign : allowance ["design fees", 1500]\nrisk : markup ["contingency", 10]\n');
    await new Promise(r => setTimeout(r, 400)); PIDE.toggleEstimate(true); await new Promise(r => setTimeout(r, 100)); const e = PIDE.estimate;
    const out = { notes: PIDE.model.notes.length, by: Object.fromEntries(e.rows.map(r => [r.name, [Math.round(r.quantity * 1000) / 1000, Math.round(r.amount * 100) / 100]])), unpriced: e.unpriced.map(u => u.name), lines: e.lines.map(l => Math.round(l.amount * 100) / 100), total: Math.round(e.total * 100) / 100, shown: document.querySelector("#costTotal").textContent, missing: document.querySelector("#costMissing").textContent };
    PIDE.setCode(PIDE.code.replace("rect [4000, 3000], 200]", "rect [4000, 3000], 300]")); await new Promise(r => setTimeout(r, 400)); out.bar = document.querySelector("#sbMid").textContent;
    PIDE.toggleEstimate(false); localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(!costed.notes && costed.by.Slab.join() === "2.4,432" && costed.by.Wall.join() === "9.6,576" && costed.by.Post.join() === "4,180" && costed.by.Beam.join() === "628,1507.2" && costed.unpriced.join() === "Lamp" && costed.lines.join() === "1500,419.52" && costed.total === 4614.72 && costed.shown === "$4,615" && / · estimate \$4,852 with 1 part not priced \(\+\$238\)/.test(costed.bar) && /Not priced \(1\)/.test(costed.missing) && /Lamp/.test(costed.missing),
    `estimate: slab 2.4 m³, wall 9.6 m² (one face), 4 posts, beam 628 kg; design fees and 10% contingency on all above; total ${costed.shown}; the lamp is named as not priced, not counted as free`);
  // checks: each says where it stands, connectors that are mated are compared, and not checked is never counted as passed
  const checked = await page.evaluate(async () => {
    PIDE.setCode('rating : 300\nline-rating : 150\npipe : part "Pipe"\n  kind : "pipe"\n  body : extrude [circle 50 - (circle 44), 400]\n  end : connector [[0, 400, 0], y, spec : [size : 4, rating : line-rating, facing : "raised"]]\nvalve : part "Gate Valve"\n  kind : "valve"\n  tag : "V-102"\n  spec : [rating : rating]\n  body : extrude [circle 70, 120]\n  inlet : connector [[0, 0, 0], y, spec : [size : 4, rating : rating]]\nrated : check ["the valve is rated for the line", rating >= line-rating]\nstress : check ["stress at the nozzle"]\nflow : check ["pressure drop through the valve", analysis-needed]\nearth : check ["earthing", not-applicable]\nline : assembly "Line"\n  pipe : add pipe\n  valve : add valve\n  held : fixed pipe\n  joint : coincident [pipe end, valve inlet]\n');
    await new Promise(r => setTimeout(r, 300)); const m = PIDE.model, by = Object.fromEntries(m.checks.map(c => [c.name, c.status]));
    const out = { by, count: PIDE.tree().find(t => /^Checks /.test(t)), bar: document.querySelector("#sbMid").textContent, valve: PIDE.tree().find(t => /Gate Valve<1>/.test(t)), notes: m.notes.length, broken: !!PIDE.broken };
    localStorage.removeItem("pide.code.blank"); return out;
  });
  ok(!checked.broken && !checked.notes && checked.by.rated === "checked, passed" && checked.by.stress === "not checked" && checked.by.flow === "analysis needed" && checked.by.earth === "not applicable" && checked.by["joint: size"] === "checked, passed" && checked.by["joint: rating"] === "checked, failed" && checked.by["joint: facing"] === "not checked", "checks: passed, not checked, analysis needed and not applicable each keep their own word; a mate compares what its two connectors say (size agrees, rating does not, facing has nothing to compare with)");
  ok(checked.count === "Checks 1 failed · 1 analysis needed · 2 not checked · 2 passed · 1 not applicable" && /checks: 1 failed/.test(checked.bar) && /V-102 · valve/.test(checked.valve), `the tree and the status bar count them without folding any together (${checked.count}), and the valve shows its tag and kind`);

  // one screen at a time: each screen fills the window; the charts screens draw from the open model
  const scr = await page.evaluate(async () => {
    PIDE.gis.map = false; PIDE.gis.sun = false; PIDE.openDoc("warehouse"); await new Promise(r => setTimeout(r, 1500)); const out = {};
    for (const s of ["montecarlo", "estimate", "risk", "crews"]) { PIDE.setScreen(s); await new Promise(r => setTimeout(r, 900)); const p = document.querySelector("#screenPane"); out[s] = [!p.hidden, p.querySelectorAll("svg.chart").length, p.querySelectorAll("table").length]; }
    PIDE.setScreen("code"); out.code = [document.body.classList.contains("scr-code"), document.querySelector("#screenPane").hidden];
    PIDE.setScreen("work"); out.work = [document.body.className.includes("scr-"), document.querySelector("#screens [data-screen=work]").classList.contains("on")];
    return out;
  });
  ok(scr.montecarlo[0] && scr.montecarlo[1] >= 4 && scr.estimate[1] >= 3 && scr.estimate[2] && scr.risk[1] >= 1 && scr.risk[2] && scr.crews[1] >= 2 && scr.code[0] && scr.code[1] && !scr.work[0] && scr.work[1],
    `screens: Monte Carlo ${scr.montecarlo[1]} charts, estimate ${scr.estimate[1]}, risk ${scr.risk[1]}, crews ${scr.crews[1]}; code alone; back to the workbench`);
  // the cost side's pieces on their own: money and quantities as people write them, a CSV a spreadsheet opens cleanly,
  // the widest range with its drivers, a seeded spread with the risks in its tornado, the register numbered
  const costParts = await page.evaluate(async () => {
    const E = await import("./estimate.js"), R = await import("./rates.js"), out = {};
    out.money = [E.money(-0.001, "$"), E.money(NaN, "$"), E.money(1234567.4, "$"), E.money(99.996, "$"), E.money(-42.5, "$"), E.moneyShort(1.797e9, "$"), E.moneyShort(-12345, "$"), E.moneyShort(999.96e6, "$"), E.moneyShort(5400, "$")].join("|");
    out.qty = [E.quantityText(1, "work"), E.quantityText(1234, "piece"), E.quantityText(465696.2, "kg"), E.quantityText(1, "person-hour"), E.quantityText(0.001, "m³"), E.shareText(1, 1e5), E.shareText(25, 100), E.shareText(1, 0)].join("|");
    const e = { currency: "$", total: 1210.5, drawn: 1000, unpriced: [{ name: "Lamp", count: 2 }], drivers: [], risks: [],
      rows: [{ name: "=SUM(A1)", count: 1, quantity: 2.5, unit: "m³", rate: 6.000000000001, low: 5, high: 8, amount: 15, source: "vendor, quote" }, { name: "Slab", count: 1, quantity: 10, unit: "m²", rate: 98.5, low: 98.5, high: 98.5, amount: 985, source: null }],
      lines: [{ kind: "allowance", what: "design fees", amount: 100, low: 80, high: 150, on: 1000 }, { kind: "markup", what: "contingency", percent: 10, low: 5, high: 15, amount: 110, on: 1100 }] };
    const csv = E.estimateCSV(e), lines = csv.slice(1).split("\r\n");
    out.csv = { bom: csv.charCodeAt(0) === 0xfeff, crlf: !/[^\r]\n/.test(csv), formula: lines[1].startsWith("'=SUM(A1)"), rate: lines[1].split(",")[4], quoted: /"vendor, quote"/.test(lines[1]), unpriced: lines[3], markup: lines[6], total: lines[7] };
    // the widest range counts a driver on the work: at its least and its most
    const w = { total: 1000, rows: [{ name: "pour", pkg: "pour", kind: "work", quantity: 1, rate: 1000, low: 1000, high: 1000, amount: 1000 }], lines: [], drivers: [{ what: "weather", stretch: [0.9, 1, 1.5], on: ["pour"] }], risks: [] };
    out.range = E.totalRange(w);
    out.maybe = E.totalRange({ ...w, drivers: [{ what: "strike", stretch: [1.2, 1.3, 1.6], chance: 0.2 }] });
    // seeded: the same twice; never fewer than 100 runs; the risks are in the tornado
    const s = { ...e, risks: [{ what: "late steel", chance: 0.3, cost: [500, 2000] }, { what: "cheaper glass", chance: 0.5, cost: [100, 300], saves: true }] }, a = E.costSpread(s, 2000, 3, true), b = E.costSpread(s, 2000, 3), c = E.costSpread(s, 10);
    out.spread = { same: a.p50 === b.p50 && a.p80 === b.p80, seed: a.seed, kept: a.totals.length, floor: c.runs, risk: a.swings.find(x => x.name === "late steel (risk)"), opp: a.swings.find(x => x.name === "cheaper glass (opportunity)"), base: a.base };
    out.reg = E.riskMatrix({ total: 10000, risks: [{ name: "a", what: "small", chance: 0.05, cost: [10, 20], days: [0, 0], status: "open" }, { name: "b", what: "big", chance: 0.8, cost: [5000, 9000], days: [0, 0], status: "open" }] }, 0).map(r => r.n + ":" + r.level).join();
    out.rates = R.RATE_LIST.length > 20 && R.RATE_LIST.every(r => r.unit && r.low <= r.rate && r.rate <= r.high);
    return out;
  });
  ok(costParts.money === "$0.00|—|$1,234,567|$100|−$42.50|$1.80B|−$12.3k|$1.00B|$5,400", `money as people write it, never −$0.00 or NaN, and short on an axis: ${costParts.money}`);
  ok(costParts.qty === "lump sum|1,234 pieces|465,696 kg|1 person-hour|<0.01 m³|<0.1%|25.0%|", `quantities and shares as people say them: ${costParts.qty}`);
  ok(costParts.csv.bom && costParts.csv.crlf && costParts.csv.formula && costParts.csv.rate === "6" && costParts.csv.quoted && costParts.csv.unpriced === "Lamp,2,,,,,,,,not priced: left out of the total" && costParts.csv.markup === "contingency,,,%,10,110,55,165,9.09%,markup" && costParts.csv.total === "Total,,,,,1210.5,,,100%,in $",
    `the estimate's CSV opens cleanly in a spreadsheet: a byte-order mark, CRLF, a name like =SUM(A1) shown not run, no float noise, a markup with its low and high (${costParts.csv.markup})`);
  ok(Math.abs(costParts.range.low - 900) < 1e-9 && Math.abs(costParts.range.high - 1500) < 1e-9 && Math.abs(costParts.maybe.low - 1000) < 1e-9 && Math.abs(costParts.maybe.high - 1600) < 1e-9, `every line at its low and high counts a driver on the work (900 to 1,500); one that may not come, from not at all to its most (1,000 to 1,600)`);
  ok(costParts.spread.same && costParts.spread.seed === 3 && costParts.spread.kept === 2000 && costParts.spread.floor === 100 && costParts.spread.risk && Math.abs(costParts.spread.risk.high - costParts.spread.base - 2000) < 1e-9 && costParts.spread.opp && Math.abs(costParts.spread.base - costParts.spread.opp.low - 300) < 1e-9,
    "the cost spread is seeded (the same numbers twice), never fewer than 100 runs, and its tornado has each risk (not firing, then at its dearest) and each opportunity");
  ok(costParts.reg === "2:high,1:low" && costParts.rates, `the register keeps each risk's number as written while sorting the worst first (${costParts.reg}); every library rate has a unit and a low and high around it`);
  // the charts: a bar below zero runs left of the zero line, a marked line outside the runs still shows, more crews
  // than colours share one grey rather than repeating a colour, a crew's last day stays inside its chart, every chart
  // says in words what it shows, and a table sorts by a click on its heading
  const charts = await page.evaluate(async () => {
    const S = await import("./screens.js"), out = {}, box = document.createElement("div"); document.body.appendChild(box);
    box.innerHTML = S.hbars([["costs", 500], ["saves", -200]], { fmt: String }); const zero = +box.querySelector("line").getAttribute("x1"), bars = [...box.querySelectorAll("path")].map(p => +/^M([\d.]+)/.exec(p.getAttribute("d"))[1]);
    out.neg = bars[0] >= zero - 0.01 && bars[1] < zero;
    box.innerHTML = S.histogram([10, 11, 12, 12, 13], { marks: [{ at: 2, label: "plan" }] }); out.plan = [...box.querySelectorAll("text")].some(t => t.textContent === "plan") && !!box.querySelector("svg").getAttribute("aria-label");
    box.innerHTML = S.histogram([1, 2, 3, 4], { marks: [{ at: 2, label: "P50" }, { at: 2.05, label: "P80" }], bins: 4 }); const anns = [...box.querySelectorAll("text.ann")].map(t => t.getBBox()); out.apart = anns.length === 2 && !(anns[0].x < anns[1].x + anns[1].width && anns[1].x < anns[0].x + anns[0].width && anns[0].y < anns[1].y + anns[1].height && anns[1].y < anns[0].y + anns[0].height);
    const keys = "abcdefghij".split(""); box.innerHTML = S.stacked([{ at: 0, v: Object.fromEntries(keys.map((k, i) => [k, i + 1])) }], keys);
    const fills = [...box.querySelectorAll(".legend i")].map(i => i.style.background); out.others = box.querySelector(".legend").textContent.includes("3 others") && new Set(fills).size === fills.length;
    box.innerHTML = S.crewLine([[100, 3], [101, 4], [102, 2]], { limit: 3 }); const last = [...box.querySelectorAll("rect")].pop(); out.inside = +last.getAttribute("x") + +last.getAttribute("width") <= 900 - 12 + 0.01 && box.querySelectorAll(`rect[fill="#ec4647"]`).length === 1;
    box.innerHTML = S.table(["Name", "Amount"], [["b", "$1,200"], ["a", "$90.50"], ["c", null]], "sortable"); out.nonull = !box.textContent.includes("null");
    box.querySelector("th[data-col='1']").click(); const down = [...box.querySelectorAll("tbody tr")].map(r => r.cells[0].textContent).join(); box.querySelector("th[data-col='1']").click(); const up = [...box.querySelectorAll("tbody tr")].map(r => r.cells[0].textContent).join();
    out.sorted = down + " / " + up;
    box.innerHTML = S.columns([["Jan", 5], ["Feb", 0], ["Mar", 9]], { fmt: String }); out.columns = box.querySelectorAll("path").length === 2;
    out.axis = S.dateAxis(Date.UTC(2027, 2, 1) / 864e5, Date.UTC(2029, 5, 1) / 864e5).ticks.length <= 7;
    box.remove(); return out;
  });
  ok(charts.neg && charts.plan && charts.apart && charts.others && charts.inside && charts.nonull && charts.sorted === "b,a,c / a,b,c" && charts.columns && charts.axis,
    `charts: a saving runs left of zero, the plan's line shows though every run is later, two close marks' labels kept apart, more crews than colours share one grey, a crew's last day inside its chart, a sortable table (${charts.sorted}) ${JSON.stringify(charts)}`);
  // the screens on the warehouse: the Estimate screen's P50 is the panel's (both from the forecast's runs), every
  // chart has its words, the risk matrix is numbered as the register, and the Monte Carlo runs are kept between draws
  const costScreens = await page.evaluate(async () => {
    const sl = ms => new Promise(r => setTimeout(r, ms)), out = {};
    PIDE.setScreen("work"); PIDE.toggleEstimate(true); await sl(300); out.panelP50 = PIDE.estimate.spread.p50; out.together = !!document.querySelector("#costSpread p.together") && !document.querySelector("#costSpread p.joint"); PIDE.toggleEstimate(false);
    PIDE.setScreen("estimate"); await sl(400); const p = document.querySelector("#screenPane"), tile = [...p.querySelectorAll(".tile")].find(t => /^P50/i.test(t.querySelector("span").textContent));
    out.screenP50 = tile && tile.getAttribute("title"); out.labelled = [...p.querySelectorAll("svg.chart")].every(s => s.getAttribute("aria-label")); out.sortable = !!p.querySelector("table.sortable th[data-col]");
    // simple to open, one click deeper for the rest: the long table folded, a package bar opens its parts, a tile its screen
    out.folded = !document.querySelector("#est-lines").open && p.querySelectorAll(":scope > section.scard").length === 1;
    p.querySelector('g.drill[data-drill="package"]').dispatchEvent(new MouseEvent("click", { bubbles: true })); await sl(100);
    const dc = document.querySelector("#screenPane .drillcard"); out.drill = dc ? dc.querySelectorAll("tbody tr").length : 0;
    document.querySelector("#screenPane [data-undrill]").click(); await sl(100); out.undrilled = !document.querySelector("#screenPane .drillcard");
    document.querySelector('#screenPane .tile[data-go="screen:montecarlo"]').click(); await sl(300); out.tileGo = document.querySelector('#screens [data-screen="montecarlo"]').classList.contains("on");
    PIDE.setScreen("risk"); await sl(400); out.numbers = [...document.querySelectorAll("#screenPane .riskmatrix text")].filter(t => /^\d+$/.test(t.textContent)).length; out.rows = document.querySelectorAll("#screenPane table.sortable tbody tr").length;
    document.querySelector("#screenPane .riskmatrix circle[data-n]").dispatchEvent(new MouseEvent("click", { bubbles: true })); await sl(100); out.dot = document.querySelector("#risk-register").open && !!document.querySelector("#risk-register tr.hit");
    PIDE.setScreen("montecarlo"); await sl(400); let t = performance.now(); PIDE.setScreen("montecarlo"); await sl(10); out.again = performance.now() - t;
    out.mcLabelled = [...document.querySelectorAll("#screenPane svg.chart")].every(s => s.getAttribute("aria-label"));
    PIDE.setScreen("work"); return out;
  });
  ok(costScreens.folded && costScreens.drill > 0 && costScreens.undrilled && costScreens.tileGo && costScreens.dot, `cost screens open simple and drill down: every line folded, a package bar opens its ${costScreens.drill} parts and closes again, the P50 tile opens Monte Carlo, a dot on the matrix opens its risk in the register`);
  ok(costScreens.together && costScreens.screenP50 === "$" + Math.round(costScreens.panelP50).toLocaleString("en-CA") && costScreens.labelled && costScreens.mcLabelled && costScreens.sortable && costScreens.numbers === costScreens.rows && costScreens.rows >= 2,
    `cost screens: the Estimate screen's P50 (${costScreens.screenP50}) is the panel's, every chart says what it shows, the matrix numbers ${costScreens.numbers} risks as the register does; Monte Carlo drawn again in ${Math.round(costScreens.again)} ms`);
  // your own set-up (custom.js): Simple puts three buttons in the top bar and the rest in ⋯, three screens, fewer view
  // tools and no tree; a screen moved left stays left; the ribbon on every screen; and Standard puts it all back
  const cu = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = {}, bar = () => [...document.querySelectorAll("#top .tools>button")].filter(b => b.offsetParent && b.id !== "bMore").map(b => b.id).join();
    PIDE.openCustomize(); await sl(100); document.querySelector("[data-cu-preset=simple]").click(); await sl(200);
    out.simple = { bar: bar(), screens: [...document.querySelectorAll("#screens>button")].map(b => b.dataset.screen).join(), hud: [...document.querySelectorAll("#hud>button")].filter(b => b.offsetParent).length, tree: !document.querySelector("#tree").offsetParent, menu: !!document.querySelector('#moreMenu [data-for=bExport]:not(.inbar)') };
    document.querySelector("[data-cu-up=cost]").click(); await sl(100); out.order = [...document.querySelectorAll("#screens>button")].map(b => b.dataset.screen).join();
    const r = document.querySelector("input[name=cu-ribbon][value=always]"); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); PIDE.setScreen("cost"); await sl(200); out.ribbon = !!document.querySelector("#cmd").offsetParent;
    PIDE.setScreen("work"); document.querySelector("[data-cu-preset=standard]").click(); await sl(200); PIDE.openCustomize(false);
    out.standard = { bar: bar(), screens: document.querySelectorAll("#screens>button").length, tree: !!document.querySelector("#tree").offsetParent, saved: JSON.parse(localStorage.getItem("pide.ui")).preset };
    return out; });
  ok(cu.simple.bar === "bNew,bPlan,bShare" && cu.simple.screens === "work,schedule,cost" && cu.simple.hud < 10 && cu.simple.tree && cu.simple.menu && cu.order === "work,cost,schedule" && cu.ribbon && cu.standard.bar === "bNew,bPlan,bShare,bExport" && cu.standard.screens === 6 && cu.standard.tree && cu.standard.saved === "standard",
    `customize: Simple gives three top-bar buttons (the rest in ⋯), three screens, ${cu.simple.hud} view tools and no tree; Cost moved before Schedule; the ribbon on every screen; Standard puts it back ${JSON.stringify(cu)}`);

  // GIS and BIM: storeys and a lot in Sprout; each component classified (IFC class, UniFormat) from its kind or name,
  // on its storey, at a level of development; a footprint inside the setback is caught; the IFC names it all
  const gb = await page.evaluate(async () => {
    const sl = ms => new Promise(r => setTimeout(r, ms)); PIDE.gis.map = false; PIDE.gis.sun = false;
    PIDE.setCode('location : anchor [45, -75, turn : 0]\nlot : site-boundary [[[45.0001, -75.00015], [45.0001, -74.9997], [44.9998, -74.9997], [44.9998, -75.00015]], setback : 3000]\nground : storey ["Ground", 0]\nupper : storey ["Upper", 3000]\nslab : part "Slab"\n  body : extrude [rect [10000, 8000], 200]\n  price : per-square-metre 100\nvalve : part "Gate Valve"\n  kind : "valve"\n  spec : [size : 100]\n  body : extrude [circle 100, 300]\nwidget : part "Widget"\n  body : extrude [rect [100, 100], 100]\nb : assembly "B"\n  floor : add slab\n  v : add valve\n  v-at : set-out [v, [0, 3200, 0]]\n  w : add widget\n  w-at : set-out [w, [-9500, 0, 0]]\n');
    await sl(500); const els = PIDE.elements(), by = Object.fromEntries(els.map(e => [e.name, [e.ifc, e.uniformat, e.storey, e.lod, e.from]])), fit = PIDE.siteFit(), ifc = PIDE.ifcText(), checks = PIDE.bimChecks().map(c => c.text.slice(0, 30) + ":" + c.names.join("/"));
    PIDE.setScreen("site"); await sl(300); const siteTop = document.querySelector("#screenPane").innerText; document.querySelectorAll("#screenPane details").forEach(d => d.open = true); const site = document.querySelector("#screenPane").innerText; PIDE.setScreen("bim"); await sl(300); document.querySelectorAll("#screenPane details").forEach(d => d.open = true); const bim = document.querySelector("#screenPane").innerText; PIDE.setScreen("work");
    localStorage.removeItem("pide.code.blank");
    return { st: PIDE.model.storeys.map(s => s.title + "@" + s.elevation), by, lot: Math.round(fit.lot), short: fit.short.map(r => r.name), ifc: [/FILE_SCHEMA\(\('IFC4'\)\)/.test(ifc), (ifc.match(/=IFCVALVE\(/g) || []).length, (ifc.match(/=IFCBUILDINGSTOREY\(/g) || []).length, /IFCMAPCONVERSION/.test(ifc), /IFCSITE\([^;]*\(45,0,0,0\),\(-75,0,0,0\)/.test(ifc), (ifc.match(/IFCTRIANGULATEDFACESET/g) || []).length], checks, site: /UTM zone 18N/i.test(site) && /too close/.test(site) && !/Daylight and shadows\s+Day/i.test(siteTop) && /Daylight and shadows/.test(siteTop), bim: /IfcValve/.test(bim) && /Before handover/.test(bim) };
  });
  ok(gb.st.join() === "Ground@0,Upper@3000" && gb.by.floor.join() === "IfcSlab,B1010,Ground,300,name" && gb.by.v.join() === "IfcValve,D2020,Upper,300,kind" && gb.by.w[0] === "IfcBuildingElementProxy" && gb.by.w[3] === 100,
    `BIM: storeys from Sprout (${gb.st.join(", ")}); the slab an IfcSlab (B1010, LOD ${gb.by.floor[3]}), the valve an IfcValve (D2020, LOD 300: a kind and a spec) on the upper storey, the widget an honest proxy at LOD 100`);
  ok(gb.lot > 1100 && gb.lot < 1260 && gb.short.join() === "w" && gb.ifc.join() === "true,1,2,true,true,3" && gb.checks.some(c => /^not classified.*:w$/.test(c)) && gb.checks.some(c => /^equipment with no tag.*:Gate Valve$/.test(c)) && gb.site && gb.bim,
    `GIS: the lot is ${gb.lot} m² and the widget comes within the 3 m setback; IFC4 with a map conversion to UTM, the site at 45° N 75° W, 3 elements as triangles on 2 storeys; the checks name the proxy and the untagged valve`);

  // QuickStart: every template writes Sprout that builds with nothing to complain about; the wizard makes a project of
  // its own (named, placed, kept in the model list, still there after a reload)
  const qsr = await page.evaluate(async () => {
    const sl = ms => new Promise(r => setTimeout(r, ms)), out = { built: {} }; PIDE.gis.map = false; PIDE.gis.sun = false;
    const Q = await import("./quickstart.js");
    for (const t of ["shed", "frame", "plant", "solar", "bridge", "part", "blank"]) { PIDE.setCode(Q.projectSprout({ template: t, start: "2027-04-05" })); await sl(700); out.built[t] = [PIDE.broken ? String(PIDE.broken.message || PIDE.broken) : "ok", PIDE.model.notes.length, PIDE.model.warnings.length, PIDE.view.bodies.length]; }
    out.hol = Q.canadianHolidays(2027).map(h => h[1]).join(" ");
    PIDE.openQuickStart(); await sl(100);
    document.querySelector('#quickstart [data-tpl="frame"]').click(); document.querySelector("#quickstart .qsnext").click();
    const name = document.querySelector('#quickstart [data-k="name"]'); name.value = "Harbour Lofts"; name.dispatchEvent(new Event("input", { bubbles: true }));
    const fl = document.querySelector('#quickstart [data-k="frame.floors"]'); fl.value = "6"; fl.dispatchEvent(new Event("input", { bubbles: true }));
    out.size = document.querySelector("#quickstart .qsize").textContent;
    document.querySelector("#quickstart .qsnext").click(); const pl = document.querySelector('#quickstart [data-k="place"]'); pl.value = "Halifax, NS"; pl.dispatchEvent(new Event("change", { bubbles: true }));
    document.querySelector("#quickstart .qsnext").click(); document.querySelector("#quickstart .qsnext").click(); await sl(1500); PIDE.gis.map = false;
    out.doc = document.querySelector("#doc").value; out.title = document.querySelector("#doc").selectedOptions[0].textContent; out.anchor = PIDE.model.anchor && [PIDE.model.anchor.latitude, PIDE.model.anchor.longitude];
    out.storeys = PIDE.model.storeys.length; out.cols = PIDE.elements().filter(e => e.ifc === "IfcColumn").length; out.listed = JSON.parse(localStorage.getItem("pide.projects")).map(p => p.title);
    return out;
  });
  ok(Object.values(qsr.built).every(b => b[0] === "ok" && !b[1] && !b[2]) && qsr.built.shed[3] === 34 && qsr.built.frame[3] === 85 && qsr.built.plant[3] === 28 && qsr.built.solar[3] === 74 && qsr.built.bridge[3] === 10 && qsr.built.part[3] === 1 && qsr.built.blank[3] === 0,
    `QuickStart: the seven templates build clean (${Object.entries(qsr.built).map(([k, b]) => `${k} ${b[3]} bodies`).join(", ")})`);
  ok(qsr.hol === "2027-01-01 2027-03-26 2027-05-24 2027-07-01 2027-08-02 2027-09-06 2027-10-11 2027-12-27 2027-12-28", `statutory holidays for 2027, weekends moved to the Monday: ${qsr.hol}`);
  ok(qsr.doc === "project-harbour-lofts" && qsr.title === "Harbour Lofts" && qsr.anchor.join() === "44.6488,-63.5752" && qsr.storeys === 7 && qsr.cols === 120 && /over 6 floors, 120 columns/.test(qsr.size) && qsr.listed.includes("Harbour Lofts"),
    `the wizard: a six-storey frame in Halifax becomes its own project (${qsr.size}), anchored, with ${qsr.storeys} storeys, in the model list`);
  await page.reload(); await page.waitForFunction(() => window.PIDE && PIDE.ready && PIDE.model, null, { timeout: 60000 }); await page.waitForTimeout(800);
  const qsKept = await page.evaluate(() => { const r = { doc: document.querySelector("#doc").value, parts: PIDE.model.parts.length }; PIDE.gis.map = false; localStorage.removeItem("pide.projects"); localStorage.removeItem("pide.code.project-harbour-lofts"); localStorage.removeItem("pide.qs.last"); localStorage.setItem("pide.lastDoc", JSON.stringify("blank")); return r; });
  ok(qsKept.doc === "project-harbour-lofts" && qsKept.parts === 2, "and it is still there after a reload");
  await page.goto(BASE + "#blank"); await page.waitForFunction(() => window.PIDE && PIDE.ready, null, { timeout: 60000 });

  // requirements (requirements.js), on the site offices: what governs it, weighed against the design. Four not met as
  // drawn, three open; changing the design moves them, and the crane's clearance to the live line flips while the lift
  // plays. Nothing in the design changes to meet one.
  await page.goto(BASE + "#compound"); await page.waitForFunction(() => window.PIDE && PIDE.ready && PIDE.model && PIDE.requirements.length, null, { timeout: 60000 });
  const reqs = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = {}, R = id => PIDE.requirements.find(r => r.id === id), leaf = () => PIDE.requirements.filter(r => !r.parent);
    const R2 = await import("./requirements.js");
    out.unit = R2.judge({ id: "x", need: { rule: n => Math.ceil(n / 15) }, basis: { measure: "peak workers" }, have: 2, atMost: false, passed: "not checked" }, () => 31).status === "not met" && R2.judge({ id: "y", need: 1100, have: 1000, atMost: true, passed: "not checked" }, () => 0).margin === 100 && R2.authorityOf("O. Reg. 213/91 s.29") === "OHSA";
    out.count = leaf().length; out.notMet = leaf().filter(r => r.status === "not met").map(r => r.id).join(); out.open = leaf().filter(r => r.status === "open").map(r => r.id).join();
    out.n1 = R("need-1").status; out.toilets = [R("requirement-101").need, R("requirement-101").have]; out.firstAid = R("requirement-102").basis; out.chip = document.querySelector("#sbReqs").textContent;
    const code = PIDE.code, washBefore = PIDE.model.assembly.comps.filter(c => /Washroom/.test(c.name)).length;
    PIDE.setCode(code.replace("tower-peak-crew : 140", "tower-peak-crew : 120").replace("design-rise : 200", "design-rise : 180")); await sl(1500);
    out.after = { toilets: R("requirement-101").status, need: R("requirement-101").need, rise: R("requirement-201").status, steps: Math.round(PIDE.model.values.steps), washrooms: PIDE.model.assembly.comps.filter(c => /Washroom/.test(c.name)).length === washBefore };
    PIDE.setCode(code); await sl(1500);
    PIDE.setTime(9); await sl(400); out.lift = [R("requirement-105").status, Math.round(R("requirement-105").have)]; PIDE.setTime(0); await sl(400); out.rest = R("requirement-105").status;
    PIDE.toggleReqs(true); await sl(300); out.panel = document.querySelectorAll("#reqs .rq.notmet").length; PIDE.toggleReqs(false);
    PIDE.setScreen("reqs"); await sl(300); out.screen = { bars: document.querySelectorAll(".rqbar").length, tree: document.querySelectorAll("#screenPane .rqtree .rq").length }; PIDE.setScreen("work");
    out.bim = PIDE.model.parts.filter(p => p.mesh).length; localStorage.removeItem("pide.code.compound"); return out; });
  ok(reqs.unit && reqs.count === 23 && reqs.notMet === "requirement-101,requirement-201,requirement-203,requirement-301" && reqs.open === "requirement-107,requirement-205,requirement-206,requirement-406" && reqs.n1 === "not met" && reqs.toilets.join() === "10,8" && reqs.firstAid > 5 && /4 requirements not met/.test(reqs.chip),
    `requirements: 23 on the site offices; not met as drawn: ${reqs.notMet} (10 toilets needed for 140 workers, one for each 15 since 2023; 8 drawn); open: ${reqs.open}; first aid judged on this plan's busiest day, ${reqs.firstAid} on site`);
  ok(reqs.after.toilets === "met" && reqs.after.need === 8 && reqs.after.rise === "met" && reqs.after.steps === 24 && reqs.after.washrooms && reqs.lift.join() === "not met," + reqs.lift[1] && reqs.lift[1] < 3000 && reqs.rest === "met" && reqs.panel === 4 && reqs.screen.bars >= 6 && reqs.screen.tree === 27,
    `and they move with the design: 120 workers need 8 toilets (met, and no washroom added), a 180 mm design rise makes ${reqs.after.steps} steps (met); the lift brings the boom ${reqs.lift[1]} mm from the line at 9 s (not met), clear again at rest; the panel shows ${reqs.panel} in red, the screen ${reqs.screen.tree} in the tree`);

  // the person Walk shows from behind is the worker model: full size in the site offices, scaled down in a small
  // model, its legs and arms swinging at the hips and shoulders, and a figure of blocks if the worker won't build
  const figureOf = () => page.evaluate(async () => {
    const THREE = await import("three"), f = PIDE.view.walk.figure; f.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(f);
    return { worker: !!f.userData.worker, visible: f.visible, high: b.max.y - b.min.y, scale: PIDE.view.walk.scale, meshes: f.children.length };
  });
  await page.evaluate(() => { PIDE.startWalk(); PIDE.walkView(true); });
  const standing = await figureOf();
  await page.evaluate(() => { const w = PIDE.view.walk; w.keys.add("w"); w.start0 = w.feet.clone(); });
  await page.waitForFunction(() => PIDE.view.walk.feet.distanceTo(PIDE.view.walk.start0) > 600, null, { timeout: 30000 }); await shot("walk-worker-walking");
  const stride = await page.evaluate(() => {
    const w = PIDE.view.walk, f = w.figure.userData, swings = [];
    for (let i = 0; i < 12; i++) { w.step(w.last + 40); swings.push([f.legs[0].rotation.x, f.legs[1].rotation.x, f.arms[0].rotation.x]); }
    w.keys.clear(); w.wantJump = true; w.step(w.last + 40); w.step(w.last + 40); const jump = f.arms.map(a => a.rotation.x);
    return { range: Math.max(...swings.map(s => s[0])) - Math.min(...swings.map(s => s[0])), opposite: swings.every(s => Math.abs(s[0] + s[1]) < 1e-9 && Math.abs(s[0] + s[2]) < 1e-9), jump };
  });
  await page.waitForFunction(() => PIDE.view.walk.onGround, null, { timeout: 30000 }); await shot("walk-worker-behind");
  await page.evaluate(async () => { PIDE.stopWalk(); PIDE.openDoc("bracket"); for (let i = 0; i < 100 && !(PIDE.model && PIDE.model.parts.length === 1 && /bracket/i.test(PIDE.model.parts[0].name)); i++) await new Promise(r => setTimeout(r, 100)); PIDE.startWalk(); PIDE.walkView(true); });
  const tiny = await figureOf();
  const fallback = await page.evaluate(async () => {
    PIDE.stopWalk(); const W = await import("./walk.js"), kept = W.person.made; W.person.model = "no-such-model"; W.person.made = undefined;
    PIDE.startWalk(); PIDE.walkView(true); const f = PIDE.view.walk.figure, out = { worker: !!f.userData.worker, legs: f.userData.legs.length, arms: f.userData.arms.length, visible: f.visible };
    PIDE.stopWalk(); W.person.model = "worker"; W.person.made = kept; return out;
  });
  const model = await page.evaluate(async () => {
    PIDE.openDoc("worker"); for (let i = 0; i < 100 && !(PIDE.model && PIDE.model.assembly && PIDE.model.assembly.name === "Construction Worker"); i++) await new Promise(r => setTimeout(r, 100));
    const m = PIDE.model, out = { parts: m.parts.map(p => p.name), hinges: m.assembly.mates.filter(x => x.kind === "Hinge").map(x => x.code), comps: m.assembly.comps.length, height: m.values.height, warnings: m.warnings.length };
    PIDE.openDoc("compound"); for (let i = 0; i < 200 && !(PIDE.model && PIDE.model.assembly && PIDE.model.assembly.name !== "Construction Worker" && PIDE.requirements.length); i++) await new Promise(r => setTimeout(r, 100));
    return out;
  });
  const wears = ["Hard Hat", "High-Visibility Vest", "Reflective Stripes", "Safety Glasses", "Work Shirt", "Work Pants", "Head", "Left Leg", "Right Leg", "Left Arm", "Right Arm", "Left Boot", "Right Boot"];
  ok(wears.every(n => model.parts.includes(n)) && model.hinges.join() === "left-hip,right-hip,left-shoulder,right-shoulder" && model.comps === 15 && model.height === 1750 && !model.warnings,
    `the worker model builds: ${model.parts.length} parts (${model.parts.slice(0, 7).join(", ")}, and the legs, boots, arms and gloves), a hinge at each hip and shoulder, ${model.height} mm tall`);
  ok(standing.worker && standing.visible && standing.scale === 1 && standing.high > 1750 && standing.high < 1850 && stride.range > 0.8 && stride.opposite && stride.jump.every(a => a < -2),
    `walking the site offices from behind shows the worker, ${Math.round(standing.high)} mm tall to the top of the hard hat; its legs swing through ${stride.range.toFixed(2)} rad as it walks, each against the other and the arm on its side, and its arms go up when it jumps`);
  ok(tiny.worker && tiny.scale < 0.2 && Math.abs(tiny.high / tiny.scale - standing.high) < 5,
    `in the small bracket the worker is scaled with the person, ${tiny.high.toFixed(1)} mm tall at ${tiny.scale.toFixed(3)} of full size`);
  ok(!fallback.worker && fallback.legs === 2 && fallback.arms === 2 && fallback.visible, "a worker that won't build leaves a figure of blocks, with legs and arms to swing");

  // right-click everywhere: Xtrůd's own menu in place of the browser's: a chart saves as a picture, a table copies for a
  // spreadsheet, text in a panel copies, and the code has paste; buttons get nothing
  const rc = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = {};
    const at = (el, sel) => { const r = el.getBoundingClientRect(), e = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: r.left + 5, clientY: r.top + 5, button: 2 }); el.dispatchEvent(e); return [e.defaultPrevented, [...document.querySelectorAll("#ctxMenu button")].map(b => b.firstChild.textContent), document.querySelector("#ctxMenu").hidden]; };
    PIDE.setScreen("crews"); await sl(600); out.chart = at(document.querySelector("#screenPane svg")); document.querySelector("#ctxMenu").hidden = true;
    PIDE.setScreen("owners"); await sl(600); out.table = at(document.querySelector("#screenPane table td")); document.querySelector("#ctxMenu").hidden = true;
    PIDE.setScreen("work"); await sl(300); out.code = at(document.querySelector("#ta")); document.querySelector("#ctxMenu").hidden = true;
    out.button = at(document.querySelector("#bShare")); document.querySelector("#ctxMenu").hidden = true; localStorage.removeItem("pide.code.compound"); return out; });
  ok(rc.chart[0] && rc.chart[1].includes("Save it as a picture (PNG)") && rc.table[1].includes("Copy it for a spreadsheet") && rc.code[1].includes("Paste") && rc.button[0] && rc.button[2],
    "right-click: the browser's menu gives way to Xtrůd's: a chart saves as a picture, a table copies for a spreadsheet, the code pastes; buttons get no menu");
  // site, BIM, requirements and owners, to the letter: the local frame on the WGS 84 ellipsoid and the UTM grid's own
  // north; IFC4 entities with IFC4's attribute counts; COBie's own columns; requirements that say how far off they are
  // and why one can't be measured, a typo said on its line; owners that route each approval and tie actions to
  // requirements. The compound's four not met and three open stay as drawn.
  const polish = await page.evaluate(async () => {
    const sl = ms => new Promise(r => setTimeout(r, ms)), out = {}, G = await import("./gis.js"), B = await import("./bim.js"), A = await import("./accountability.js"), R = id => PIDE.requirements.find(r => r.id === id);
    PIDE.gis.map = false;
    const a = { latitude: 43.6455, longitude: -79.395, turn: 0 }, g = G.gridOf(a), e1 = G.geoOf(a, 1e6, 0), u0 = G.utmOf(a.latitude, a.longitude), u1 = G.utmOf(e1[0], e1[1], u0.zone);
    out.grid = [+g.convergence.toFixed(2), +g.scale.toFixed(4), Math.round(Math.hypot(u1.easting - u0.easting, u1.northing - u0.northing) / g.scale * 10) / 10];
    out.text = [G.hoursText(5.999), G.dms(43.99999999), G.utmZone(60, 5), G.utmZone(78, 15), G.utmZone(10, 180)].join(" | ");
    out.shapes = [G.coveredArea([[0, 0, 10, 10], [5, 5, 15, 15], [100, 100, 101, 101]]), G.clearance([0, 0, 10, 10], [[-5, -5], [20, -5], [20, 20], [5, 20], [5, 5], [-5, 5]]) < 0, JSON.stringify(G.insetPolygon([[0, 0], [10, 0], [10, 10], [0, 10]], 2))];
    const lot = { name: "lot", setback: 3000, corners: [[45.001, -75.001], [44.999, -75.001], [44.999, -74.999], [45.001, -74.999]] }, gj = JSON.parse(G.toGeoJSON({ ...a, turn: 30 }, [{ name: "x", rect: [0, 0, 1000, 2000], base: 0, height: 500, props: { tag: "" } }], lot));
    out.ccw = gj.features.filter(f => f.geometry.type === "Polygon").every(f => G.signedArea(f.geometry.coordinates[0]) > 0) && !("tag" in gj.features[2].properties);
    out.kml = /<name>lot<\/name>/.test(G.toKML(a, [], "t", lot)) && /<Data name="ifc">/.test(G.toKML(a, [{ name: "x", rect: [0, 0, 1, 1], base: 0, height: 1, props: { ifc: "IfcWall" } }]));
    out.classes = ["Gate Valve", "Heat Pump", "Solar Panel", "Footbridge Deck", "Product Shelf", "Skylight", "Trailer Door", "Ramp"].map(n => B.classify({ name: n }).ifc.replace(/^Ifc/, "")).join();
    out.propane = B.classify({ kind: "tank", name: "Propane Tank" }).uniformat;
    // the compound's IFC: every entity of the attribute count IFC4 gives it, every reference defined, no GlobalId twice
    const ifc = PIDE.ifcText(), lines = ifc.split("\n").filter(l => /^#\d+=/.test(l)), defs = new Set(lines.map(l => l.match(/^#(\d+)/)[1])), bad = [], ids = [];
    const split = s => { const o = []; let d = 0, q = false, c = ""; for (const ch of s) { if (q) { c += ch; if (ch === "'") q = false; continue; } if (ch === "'") q = true; if (ch === "(") d++; if (ch === ")") d--; if (ch === "," && !d) { o.push(c); c = ""; } else c += ch; } o.push(c); return o; };
    const ARGS = { IFCPROJECT: 9, IFCSITE: 14, IFCBUILDING: 12, IFCBUILDINGSTOREY: 10, IFCCARTESIANPOINTLIST3D: 1, IFCTRIANGULATEDFACESET: 5, IFCMAPCONVERSION: 8, IFCPROJECTEDCRS: 7, IFCCLASSIFICATION: 7, IFCCLASSIFICATIONREFERENCE: 6, IFCGEOMETRICREPRESENTATIONCONTEXT: 6, IFCGEOMETRICREPRESENTATIONSUBCONTEXT: 10, IFCDOOR: 13, IFCSLAB: 9, IFCRAMP: 9, IFCTANK: 9, IFCSTAIR: 9, IFCBUILDINGELEMENTPROXY: 9, IFCPROPERTYSET: 5, IFCPROPERTYSINGLEVALUE: 4, IFCRELDEFINESBYPROPERTIES: 6, IFCRELAGGREGATES: 6 };
    for (const l of lines) { const m = l.match(/^#\d+=(\w+)\((.*)\);$/); if (!m) { bad.push(l.slice(0, 40)); continue; } const n = split(m[2]).length; if (ARGS[m[1]] && ARGS[m[1]] !== n) bad.push(`${m[1]} has ${n}`); for (const r of l.slice(l.indexOf("=")).matchAll(/#(\d+)/g)) if (!defs.has(r[1])) bad.push("#" + r[1] + " undefined"); const gid = /^#\d+=IFC\w+\('([0-9A-Za-z_$]{22})'/.exec(l); if (gid) ids.push(gid[1]); }
    out.ifc = { bad: bad.slice(0, 4), unique: new Set(ids).size === ids.length, ord: +(/IFCMAPCONVERSION\([^;]*,([-\d.]+),1\.\);/.exec(ifc) || [])[1], pset: /'Xtrud_Element'/.test(ifc) && !/'Pset_Xtrud'/.test(ifc), ramp: (ifc.match(/=IFCRAMP\(/g) || []).length };
    const cb = B.cobieCSV(PIDE.elements(), "2026-11-30T00:00:00", PIDE.model.storeys);
    out.cobie = [cb.type.split("\n")[0].split(",").length, cb.component.split("\n")[0].split(",").length, cb.floor.trim().split("\n").length - 1];
    // requirements: the margin, the needs naming what holds them back, the components by their names in the code
    out.said = [R("requirement-101").said, R("requirement-201").said, R("need-3").said];
    out.notMet = PIDE.requirements.filter(r => !r.parent && r.status === "not met").map(r => r.id).join(); out.open = PIDE.requirements.filter(r => !r.parent && r.status === "open").map(r => r.id).join();
    PIDE.setScreen("reqs"); await sl(300); const top = document.querySelector("#screenPane").innerText; document.querySelector('#screenPane .rqbar[data-drill="src-OHSA"]').click(); await sl(100); out.drillSrc = document.querySelector('#screenPane details[data-drill-id="src-OHSA"]').open; document.querySelectorAll("#screenPane details").forEach(d => d.open = true); const pane = document.querySelector("#screenPane").innerText; out.drillTop = !/Traceability matrix\s+Id/i.test(top); out.matrix = /washrooms, portables 1, portables 2/.test(pane) && !/<1>/.test(pane) && /−18/.test(pane);
    PIDE.setScreen("owners"); await sl(300); document.querySelectorAll("#screenPane details").forEach(d => d.open = true); const own = document.querySelector("#screenPane").innerText;
    out.owners = [/An action for each requirement not met \(4 of 4\)/.test(own), /Requirements not met/.test(own) && /Decisions\s/.test(own), /requirement-201 not met/.test(own)];
    PIDE.setScreen("site"); await sl(300); document.querySelector('#screenPane .tile[data-drill="setback"]').click(); await sl(100); out.drillTile = document.querySelector('#screenPane details[data-drill-id="setback"]').open; document.querySelectorAll("#screenPane details").forEach(d => d.open = true); const site = document.querySelector("#screenPane").innerText;
    out.site = [/plan north is true north/.test(site), /GRID NORTH\s+1\.11° east/i.test(site), /The lot's edges/.test(site), /SETBACK\s+kept/i.test(site)];
    PIDE.setScreen("work");
    // live while the lift plays: the clearance follows the boom, not only once it stops
    PIDE.setTime(0); PIDE.play(true); const seen = new Set(); for (let i = 0; i < 25; i++) { await sl(200); seen.add(Math.round(R("requirement-105").have)); } PIDE.play(false); out.live = seen.size; PIDE.setTime(0); await sl(300);
    // the panel from the keyboard: each requirement a button; Enter takes the code to its line
    PIDE.toggleReqs(true); await sl(200); const row = document.querySelector('#reqs .rq.notmet'); row.focus(); row.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await sl(200);
    out.keys = [row.getAttribute("role"), row.tabIndex, /not met/.test(document.querySelector("#toast").textContent)];
    // a typo in a requirement is said on its line, never taken as met
    const code = PIDE.code;
    PIDE.setCode('r : requirement ["R-1", "toilets", passed : "analysis neded", verify : "inspecton"]\nq : requirement ["R-2", "b", need : 1, have : 2, from : "N-l"]\nn : requirement ["N-1", "need"]\n'); await sl(600);
    out.typo = [PIDE.model.hints.map(h => h.text).join(" / "), R("R-1").status];
    PIDE.setCode('r : requirement ["R-1", "toilets", need : 3, have : [measure : "gapp"]]\n'); await sl(600); out.measure = String(PIDE.broken && (PIDE.broken.message || PIDE.broken));
    PIDE.setCode('r : requirement ["R-1", "toilets", need : [w | w / 15 ceil], basis : peak-workers, have : 2]\n'); await sl(600); out.why = R("R-1").said;
    PIDE.setCode(code); await sl(1500);
    const m = { authorities: [{ role: "a", limit: 10, above: "b" }, { role: "b", limit: 20, above: "a" }] }, s1 = A.signer(m, "a", 50);
    out.route = [s1.loop, s1.path.join(">"), A.actionsFor("R-20", [{ what: "requirement-201: x" }, { what: "see R-20" }]).length];
    localStorage.removeItem("pide.code.compound"); return out;
  });
  ok(polish.grid.join() === "1.11,0.9998,1000" && polish.text === "6:00 | 44° 0′ 0.00″ N | 32 | 33 | 60" && polish.shapes.join("|") === "176|true|[[2,2],[8,2],[8,8],[2,8]]" && polish.ccw && polish.kml,
    `GIS: grid north 1.11° east of true at the compound, scale factor 0.9998, a kilometre east a kilometre on the grid; 5.999 h is 6:00, Norway's and Svalbard's zones; union and notched-lot clearance exact; rings anticlockwise ${JSON.stringify(polish.grid)}`);
  ok(polish.classes === "Valve,UnitaryEquipment,SolarDevice,Slab,BuildingElementProxy,Window,Door,Ramp" && polish.propane === "D3010" && !polish.ifc.bad.length && polish.ifc.unique && polish.ifc.ord > 0.019 && polish.ifc.ord < 0.0195 && polish.ifc.pset && polish.ifc.ramp === 1 && polish.cobie.join() === "35,15,2",
    `BIM: a heat pump isn't a pump nor a gate valve a gate; IFC4 attribute counts all right, GlobalIds unique, the map conversion turned to grid north; COBie's 35 Type columns and a Floor sheet ${JSON.stringify(polish.ifc)} ${polish.classes}`);
  ok(polish.notMet === "requirement-101,requirement-201,requirement-203,requirement-301" && polish.open === "requirement-107,requirement-205,requirement-206,requirement-406" && /2 short$/.test(polish.said[0]) && /198, 18 over$/.test(polish.said[1]) && /not met: requirement-201, requirement-203; open: requirement-205, requirement-206/.test(polish.said[2]) && polish.matrix && polish.drillSrc && polish.drillTop && polish.drillTile && polish.live >= 5 && polish.keys.join() === "button,0,true",
    `requirements: say how far off (${polish.said[0]}), a need names what holds it back; a source bar opens to its requirements and a tile to its detail, the matrix a click deeper and by code names; ${polish.live} clearances read while the lift played; the panel works from the keyboard`);
  ok(/did you mean "analysis needed"/.test(polish.typo[0]) && /did you mean "inspection"/.test(polish.typo[0]) && /did you mean "N-1"/.test(polish.typo[0]) && polish.typo[1] === "open" && /did you mean "gap"/.test(polish.measure) && /the peak crew can't be measured yet: the model has no schedule/.test(polish.why),
    `a requirement with a typo says so on its line, with the word it likely meant, and stays open; one that can't be measured says why (${polish.why})`);
  ok(polish.owners.every(Boolean) && polish.site.every(Boolean) && polish.route.join() === "true,a>b,1",
    `owners: an action for each requirement not met is a Planning criterion, the decisions and requirements not met are listed, a looping chain of authority is said; the site says grid north and the lot's edges ${JSON.stringify([polish.owners, polish.site])}`);

  // the TaskIAP workspace (../workspace/): the system around the model. Every app opens with the demonstration notice;
  // records link both ways (an RFI to its requirement, the design package back to it); home ranks what needs attention;
  // a record added is kept; search finds any record; the 6D view hands a component to Xtrůd
  await page.goto(BASE + "../workspace/"); await page.waitForSelector("#nav a");
  // a first visit: basic mode (eight apps, the expert controls hidden) and a welcome; expert mode shows everything.
  // The rest of the suite reads every control, so it runs in expert mode.
  const firstUse = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); localStorage.removeItem("taskiap.workspace.prefs"); location.hash = "#/home"; location.reload(); return null; }).catch(() => null);
  await page.waitForSelector("#nav a"); await page.waitForTimeout(600);
  const fu = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = { basic: document.body.classList.contains("basic"), apps: document.querySelectorAll("#nav .ng:not(.basicmore) a").length, welcome: !!document.querySelector(".welcome"), mode: document.querySelector("#mode").textContent };
    document.querySelector('[data-welcome="ok"]').click(); await sl(100); out.gone = !document.querySelector(".welcome");
    document.querySelector("#mode").click(); await sl(400); out.expert = !document.body.classList.contains("basic") && document.querySelectorAll("#nav a").length > 40;
    out.kept = JSON.parse(localStorage.getItem("taskiap.workspace.prefs")).mode; return out; });
  ok(fu.basic && fu.apps === 8 && fu.welcome && fu.mode === "Basic" && fu.gone && fu.expert && fu.kept === "expert", `a first visit opens in basic mode with eight apps and a welcome (dismissed with Start here); one click on the mode button shows everything, and it's remembered ${JSON.stringify(fu)}`);
  const ws = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = { apps: 0, noted: 0, empty: [] };
    // (after the reload above, the forecasts are starting: let them settle, so this walk measures drawing, not start-up)
    const FC0 = await import("../workspace/forecast.js"); await FC0.idle(60000);
    localStorage.setItem("taskiap.store.clear", "1");
    const ids = [...document.querySelectorAll('#nav a[href^="#/"]')].map(a => a.getAttribute("href").slice(2));
    for (const id of ids) { location.hash = "#/" + id; await sl(120); for (let i = 0; i < 40 && document.querySelector("main").innerText.length < 200; i++) await sl(100); out.apps++; if (/Demonstration only/.test(document.querySelector("main").innerText)) out.noted++; if (document.querySelector("main").innerText.length < 200) out.empty.push(id); }
    location.hash = "#/home"; await sl(150); out.attention = [...document.querySelectorAll(".panel:not(.plan) .att li")].map(l => l.querySelector(".chip b").textContent).slice(0, 4).join();
    location.hash = "#/rfi/rfi-002"; await sl(200); const d = document.querySelector("#drawer").innerText; out.links = /requirement-201/.test(d) && /design-package-structural-01/.test(d) && /Linked from/.test(d);
    location.hash = "#/actions"; await sl(150); document.querySelector('[data-act="new"]').click(); await sl(100); const f = document.querySelector(".modal form"); f.title.value = "Check the gate latch after the wind"; f.owner.value = "Marc Tremblay"; f.due.value = "2027-04-22"; f.requestSubmit(); await sl(200);
    out.kept = (await (await import("../engine/store.js")).kept("actions")).some(a => a.title === "Check the gate latch after the wind");
    document.querySelector("#search").click(); await sl(50); const q = document.querySelector(".pal input"); q.value = "tiebacks"; q.dispatchEvent(new Event("input")); await sl(50); out.found = [...document.querySelectorAll(".pal .pi b")].map(b => b.textContent).join(" | "); document.querySelector(".modal").remove();
    location.hash = "#/model"; await sl(200); const op = window.open; window.open = () => null; document.querySelector('[data-show="Stair and Landing<1>"]').click(); window.open = op; out.focus = JSON.parse(localStorage.getItem("pide.focus") || "{}").names;
    localStorage.setItem("taskiap.store.clear", "1"); localStorage.removeItem("pide.focus"); return out; });
  ok(ws.apps >= 25 && ws.noted === ws.apps && !ws.empty.length && /requirement-101/.test(ws.attention) && ws.links && ws.kept && /Tiebacks under the neighbour/.test(ws.found) && ws.focus && ws.focus[0] === "Stair and Landing<1>",
    `the TaskIAP workspace: ${ws.apps} apps, each with the demonstration notice; home leads with ${ws.attention}; rfi-002 links to requirement-201 and is linked from design-package-structural-01; a new action is kept; search finds the tiebacks; Show hands the stair to Xtrůd ${JSON.stringify(ws.empty)}`);
  // every app has its own drawn icon (icons.js), none an emoji: the menu, Home's views, the page headers and the command
  // bar draw them, at desktop and iPhone 13 widths, at their size from the start (no icon, nor the line it sits on, moves
  // once drawn; the page's own shifts as it fills in are another matter) and without errors
  for (const [wide, opts] of [["desktop", { viewport: { width: 1440, height: 900 } }], ["iPhone 13", devices["iPhone 13"]]]) {
    const ic = await browser.newContext(opts), ip = await ic.newPage(), errs = []; ip.on("pageerror", e => errs.push(e.message));
    await ip.addInitScript(() => { localStorage.setItem("taskiap.workspace.prefs", JSON.stringify({ mode: "expert", welcomed: true }));
      window.__shifts = []; new PerformanceObserver(l => { for (const e of l.getEntries()) for (const s of e.sources || []) if (s.node && s.node.matches && s.node.matches("svg.ic, svg.ic *")) window.__shifts.push(s.node.className || s.node.nodeName); }).observe({ type: "layout-shift", buffered: true }); });
    await ip.goto(BASE + "../workspace/#/home"); await ip.waitForSelector("#nav a"); await ip.waitForSelector(".viewstrip");
    const r = await ip.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), { ICONS } = await import("../workspace/icons.js"), { APPS } = await import("../workspace/apps.js"), emoji = /\p{Extended_Pictographic}/u;
      if (getComputedStyle(document.querySelector("#menu")).display !== "none") { document.querySelector("#menu").click(); await sl(300); }
      const links = [...document.querySelectorAll("#nav a")], sizes = new Set(links.map(a => { const b = a.querySelector("i svg.ic").getBoundingClientRect(); return b.width + "x" + b.height; }));
      const out = { unknown: APPS.filter(a => !ICONS[a.icon]).map(a => a.id), same: APPS.length - new Set(APPS.map(a => a.icon)).size, emoji: links.filter(a => emoji.test(a.textContent) || a.querySelector("i").textContent.trim()).map(a => a.textContent),
        drawn: links.every(a => a.querySelector("i svg.ic[aria-hidden=true] path")), sizes: [...sizes], strip: document.querySelectorAll(".viewstrip svg.ic").length };
      location.hash = "#/rfi"; await sl(300); out.head = !!document.querySelector(".apphead h1 svg.ic[aria-hidden=true]") && document.querySelector(".apphead h1").textContent.trim() === "RFIs";
      document.querySelector("#search").click(); await sl(200); out.bar = document.querySelectorAll(".pal .pi svg.ic path").length; out.barEmoji = emoji.test(document.querySelector(".pal .palist").textContent); document.querySelector(".modal").remove();
      await sl(300); out.shifts = window.__shifts; return out; });
    ok(!r.unknown.length && !r.same && !r.emoji.length && r.drawn && r.sizes.join() === "18x18" && r.strip === 4 && r.head && r.bar > 20 && !r.barEmoji && !r.shifts.length && !errs.length,
      `${wide}: every app's icon is a drawn one of its own (${JSON.stringify(r.unknown)}, ${r.same} shared), none an emoji in the menu (${JSON.stringify(r.emoji)}) or the command bar; menu icons ${r.sizes}, Home's views ${r.strip}, the header's, ${r.bar} in the command bar; shifts ${JSON.stringify(r.shifts)}; errors ${JSON.stringify(errs)}`);
    await ic.close(); }
  // experimental tools, labelled as such: the component library rolls cost, labour and pieces up through assemblies of
  // assemblies (a stair tower's price moves the campus four levels up, and nothing can hold itself); civil quantities
  // and water give cut, fill, peak flows, storage and what Ontario asks of the dewatering
  const exp = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); localStorage.setItem("taskiap.store.clear", "1"); localStorage.removeItem("taskiap.civil.v1");
    const group = [...document.querySelectorAll("#nav .ng")].find(g => /Experimental/.test(g.querySelector("h4") ? g.querySelector("h4").textContent : ""));
    const L = await import("../workspace/library.js"), W = await import("../workspace/core.js"), C = await import("../workspace/civil.js");
    const camp = L.roll("assembly-two-tower-campus"), stair = W.db.library.find(x => x.id === "component-stair-tower"); stair.cost += 1000; const after = L.roll("assembly-two-tower-campus").cost; stair.cost -= 1000;
    location.hash = "#/library"; await sl(200); document.querySelector('.libnav [data-pick="assembly-office-unit"]').click(); await sl(100);
    const offered = [...document.querySelectorAll(".ladd select option")].map(o => o.value);
    const code = L.sprout("assembly-standard-compound"), e = C.earthworks(), w = C.water();
    location.hash = "#/water"; await sl(200); const pill = !!document.querySelector("h1 .pill.warn");
    return { group: group ? [...group.querySelectorAll("a")].map(a => a.getAttribute("href")).join() : "", depth: camp.depth, pieces: camp.pieces, moved: after - camp.cost, cycle: offered.includes("assembly-office-stack") || offered.includes("assembly-office-unit"),
      parts: (code.match(/^  p-\d+ : add/gm) || []).length, cut: Math.round(e.cut), fill: Math.round(e.fill), up: w.Qa > w.Qb, V: Math.round(w.V), rule: w.rule[0], pill }; });
  ok(/#\/library/.test(exp.group) && /#\/quantities/.test(exp.group) && /#\/water/.test(exp.group) && /#\/charts3d/.test(exp.group) && exp.depth === 4 && exp.moved === 2000 && !exp.cycle && exp.parts === 83 && exp.cut > 0 && exp.fill > 0 && exp.up && exp.V > 0 && exp.rule === "warn" && exp.pill,
    `experimental tools: the library's campus is ${exp.depth} levels and ${exp.pieces} pieces, and $1,000 on the stair tower moves it $${exp.moved} (a stair in each compound); an office unit can't take what holds it; the compound builds as ${exp.parts} parts; civil: ${exp.cut} m³ cut, ${exp.fill} m³ fill, ${exp.V} m³ of storage, dewatering flagged for the EASR`);
  // the lab: fifty experiments, each opening without an error and drawing something; the pad layout reads its sizes
  // from the component library, and the working-days count skips Ontario's Good Friday
  const lab20 = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), L = await import("../workspace/lab.js"), bad = [], said = {};
    for (const x of L.EXPERIMENTS) { location.hash = "#/lab/" + x.id; await sl(250); for (let i = 0; i < 80 && /^…$/.test((document.querySelector(".labbody .labbig b") || {}).textContent || ""); i++) await sl(100); const b = document.querySelector(".labbody"); if (b) said[x.id] = b.innerText; if (!b || /broke/.test(b.innerText) || (!b.querySelector("canvas,svg,.labout b,.labbig") && b.innerText.length < 40)) bad.push(x.id); }
    const gf = L.holidays(2027).find(h => h[0] === "Good Friday"); location.hash = "#/home"; await sl(100);
    return { n: L.EXPERIMENTS.length, bad, gf: new Date(gf[1] * 864e5).toISOString().slice(0, 10), tiers: [...new Set(L.EXPERIMENTS.map(x => x.tier))].join(), fts: /FTS5/.test(said.lessons), short: /^2 short/m.test(said.toilets), early: /^3 rentals go back/m.test(said.rentals) }; });
  ok(lab20.n === 50 && !lab20.bad.length && lab20.gf === "2027-03-26" && lab20.tiers === "Plain,Useful,Odd,Beautiful" && lab20.fts && lab20.short && lab20.early,
    `the lab: ${lab20.n} experiments (${lab20.tiers}), each draws without breaking ${JSON.stringify(lab20.bad)}; Good Friday 2027 is ${lab20.gf}; the last ten read SQLite's full-text search (${lab20.fts}), the model's toilets against the crew (2 short: ${lab20.short}) and the fleet against the schedule (3 back early: ${lab20.early})`);
  // procedures as living documents: each SOP has its full text; a revision issued from an edit keeps the old one,
  // shows what changed, and asks everyone to read it again
  const sopt = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); localStorage.setItem("taskiap.store.clear", "1");
    const D = await import("../workspace/sop-docs.js"); location.hash = "#/sops/procedure-04"; await sl(300);
    const steps = document.querySelectorAll(".sopsteps li").length, refs = document.querySelector(".sopref").innerText;
    document.querySelector('[data-edit="checks"]').click(); await sl(100); const f = document.querySelector(".sopedit"); f.text.value += "\nThe signaller has a radio"; f.what.value = "A radio check"; f.requestSubmit(); await sl(200);
    const s = (await (await import("../engine/store.js")).kept("sops")).find(x => x.id === "procedure-04"); location.hash = "#/home"; await sl(100); localStorage.setItem("taskiap.store.clear", "1");
    return { n: Object.keys(D.SOP_DOCS).length, steps, s188: /s\.188/.test(refs), rev: s.rev, kept: s.versions.length, diff: s.doc.checks.slice(-1)[0] }; });
  ok(sopt.n === 17 && sopt.steps >= 5 && sopt.s188 && sopt.rev === "3" && sopt.kept === 1 && sopt.diff === "The signaller has a radio", `procedures: ${sopt.n} written out; working near power lines has ${sopt.steps} steps and cites s.188; an edit issued revision ${sopt.rev}, keeping the one before`);
  // runnable procedures: a step's Sprout check runs against the records in view (the power-line limit of approach from
  // the voltage), and a check added to a step survives a later edit of the steps' text
  const runnable = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); localStorage.setItem("taskiap.store.clear", "1");
    location.hash = "#/sops/procedure-04"; await sl(400); document.querySelector("[data-runstep]").click(); let said = ""; for (let i = 0; i < 40 && !/Passed|attention/.test(said); i++) { await sl(150); said = (document.querySelector(".sopres") || {}).innerText || ""; }
    location.hash = "#/home"; await sl(100); localStorage.setItem("taskiap.store.clear", "1"); return said.split("\n")[0]; });
  ok(/^Passed: .*at least 3 m from this 27600 V line/.test(runnable), `runnable procedures: the power-line step ran its Sprout check (${runnable})`);
  // one assistant layer: a proposal changes nothing until a person applies it; applied, TRACE keeps who proposed it and
  // who applied it, chained and signed. And CORE's loop: an approved procedure acts on its own, the record it makes
  // keeps why it exists, and a step never sets itself off again nor runs deeper than the limit
  const layer = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); localStorage.setItem("taskiap.store.clear", "1"); localStorage.removeItem("taskiap.trace.v1");
    const W = "../workspace/", c = await import(W + "core.js"), AI = await import(W + "ai.js"), T = await import("../engine/trust.js"), L = await import("../engine/loop.js"), sr = await import(W + "sop-run.js");
    T.log.length = 0; const was = T.me(); T.setMe("Test Person");
    const r = await AI.RECORD_TOOLS.find(t => t.name === "propose_update").run({ id: "action-03", fields: { status: "Done" }, why: "test" }), k = AI.propose({ ...r.card, feature: "test" }, { by: "assistant", label: "a test model" });
    const before = c.index.get("action-03").r.status, res = await AI.apply(k), after = c.index.get("action-03").r.status, te = T.log[T.log.length - 1], chk = await T.verify();
    await AI.undo(k); const undone = c.index.get("action-03").r.status; AI.queue.splice(AI.queue.indexOf(k), 1);
    for (const s of c.db.sops) sr.docOf(s);
    c.updateMany("rfi-002", { status: "Answered" }, "test"); await sl(50); await L.settled();
    const pc = c.db.changes.find(x => x.why && (x.links || "").includes("rfi-002"));
    const g1 = L.guard({ type: "added", why: [{ sop: "a", step: "s" }] }, { sop: "a", step: "s" }), g2 = L.guard({ type: "added", why: [{ sop: "a", step: "1" }, { sop: "b", step: "1" }, { sop: "c", step: "1" }] }, { sop: "d", step: "1" });
    T.setMe(was); localStorage.setItem("taskiap.store.clear", "1"); location.hash = "#/home"; await sl(100);
    return { before, after, undone, proposed: te.proposed.label, applied: te.applied, signed: !!te.sig, chk: chk.ok, pc: pc && pc.why.map(l => l.what).join(" → "), g: [g1.kind, g2.kind].join() }; });
  ok(layer.before !== "Done" && layer.after === "Done" && layer.undone === layer.before && layer.proposed === "a test model" && layer.applied === "Test Person" && layer.signed && layer.chk && /^rfi-002 changed.*procedure-02 rev 2/.test(layer.pc || "") && layer.g === "loop,depth",
    `one assistant layer: a proposal waits (${layer.before}), applied (${layer.after}) and undone; TRACE: proposed by ${layer.proposed}, applied by ${layer.applied}, signed, the chain checks. Procedures: ${layer.pc}; the loop rules stop ${layer.g}`);
  // continuous FMC: same inputs give bit-identical results (on the page and split across workers); an unrelated edit
  // leaves every other activity's draws; the band shrinks as runs add up; rapid edits cancel cleanly with nothing stale
  // shown as current; on a small known network a progress record from PULSE moves the P80 three days and says why
  const fmcT = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); localStorage.setItem("taskiap.store.clear", "1"); localStorage.removeItem("taskiap.trace.v1");
    const W = "../workspace/", F = await import("../engine/fmc.js"), FC = await import(W + "forecast.js"), P = await import("../engine/fmc-pool.js"), c = await import(W + "core.js"), L = await import("../engine/loop.js"), T = await import("../engine/trust.js"); T.log.length = 0;
    await FC.idle(); const out = {}, eq = (x, y) => x.length === y.length && x.every((v, i) => Object.is(v, y[i]));
    const inp = FC.inputFor("riverside-tower"), C = F.compile(inp), C2 = F.compile(JSON.parse(JSON.stringify(inp))), a = F.merge(C, [F.runRange(C, 0, 3000)]), b = F.merge(C2, [F.runRange(C2, 0, 3000)]);
    const w = F.merge(C, await Promise.all([0, 500, 1000, 1500, 2000, 2500].map(x => P.batch(C, "suite", x, x + 500))));
    out.same = eq(a.finish, b.finish) && eq(a.cost, b.cost) && eq(a.finish, w.finish) && eq(a.cost, w.cost) && eq(a.hist, w.hist);
    const e2 = JSON.parse(JSON.stringify(inp)); e2.acts.find(x => x.id === "activity-tower").slowest = 400; e2.acts.push({ id: "activity-zz", start: "2027-06-01", finish: "2027-07-01", pct: 0, after: [], with: [] });
    const D = F.compile(e2); let moved = 0; for (const id of C.ids) if (id !== "activity-tower") for (let r = 0; r < 500; r++) if (F.lengthDraw(C, C.ids.indexOf(id), r) !== F.lengthDraw(D, D.ids.indexOf(id), r)) moved++; out.moved = moved;
    out.bands = [500, 4000, 32000].map(N => F.summarize(C, F.merge(C, [F.runRange(C, 0, N)])).finish.p80band);
    const pid = "riverside-tower-site-offices", seen = new Set(); let stale = 0; const iv = setInterval(() => { const x = FC.cellOf(pid); seen.add(x.state); if (x.state === "settled" && x.fp !== FC.fingerprint(FC.inputFor(pid))) stale++; }, 5);
    const m0 = (FC.cellOf(pid).moves || []).length; for (let k = 1; k <= 4; k++) { c.update("activity-stair", "slowest", 9 + k * 3, "suite " + k); await sl(40); } await FC.idle(); clearInterval(iv);
    const cell = FC.cellOf(pid); out.rapid = { stale, updating: seen.has("updating"), settled: cell.state === "settled" && cell.fp === FC.fingerprint(FC.inputFor(pid)), moves: (cell.moves || []).length - m0, causes: ((cell.moves || [])[0] || { causes: [] }).causes.length };
    c.db.projects.push({ id: "test-net", title: "Test network", forecast: 1000, budget: 1000 });
    const A = (id, s, f, pct, after) => ({ id, project: "test-net", name: "Test " + id.slice(5), start: s, finish: f, pct, after, fixed: true, crew: "x", size: 1 });
    c.db.activities.push(A("test-coring", "2027-04-12", "2027-04-23", 70, ""), A("test-slab", "2027-04-22", "2027-05-05", 0, "test-coring")); c.reindex(); L.emit({ type: "added", app: "schedule", id: "test-coring", by: "suite" }); await FC.idle();
    localStorage.setItem("taskiap.progress.inbox", JSON.stringify([{ id: "x1", activity: "Test coring", percent: 40, by: "Troy", at: "2027-04-19T14:42:00Z" }])); c.takeProgress(); await sl(100); await FC.idle();
    const m = FC.cellOf("test-net").moves[0]; out.known = { days: m.days80, text: FC.moveText(m), trace: !!m.causes[0].trace };
    localStorage.setItem("taskiap.store.clear", "1"); localStorage.removeItem("taskiap.trace.v1"); location.hash = "#/home"; await sl(100); return out; });
  ok(fmcT.same && fmcT.moved === 0 && fmcT.bands[0] > fmcT.bands[2] && fmcT.bands[1] >= fmcT.bands[2] && fmcT.rapid.stale === 0 && fmcT.rapid.updating && fmcT.rapid.settled && fmcT.rapid.moves === 1 && fmcT.rapid.causes === 4 && fmcT.known.days === 3 && /^\+3 days at P80: progress record on Test coring, Troy/.test(fmcT.known.text) && fmcT.known.trace,
    `continuous FMC: bit-identical on the page and across workers; an unrelated edit moved ${fmcT.moved} other draws; P80 band ${fmcT.bands.join(" → ")} days as runs grow; four rapid edits: nothing stale shown as current, one settled move listing ${fmcT.rapid.causes} causes; ${fmcT.known.text}`);
  // the cost of not acting: an item with float shows $0 and when it starts costing; on a known network a day of waiting
  // costs what a hand calculation says; same inputs, same figures; liquidated damages on and off change figures and
  // labels; a resolved item leaves the list; an item that starts costing makes a procedure propose (never apply) a chase
  const cow = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); localStorage.setItem("taskiap.store.clear", "1"); localStorage.removeItem("taskiap.ai.queue");
    const W = "../workspace/", c = await import(W + "core.js"), FC = await import(W + "forecast.js"), L = await import("../engine/loop.js"), AI = await import(W + "ai.js"); await FC.idle(60000);
    c.db.projects.push({ id: "test-cow", title: "Test network", forecast: 0, budget: 0, hourRate: 100, delay: { time: { on: true, low: 1000, likely: 1000, high: 1000, per: "working day", basis: "test" }, ld: { on: false, low: 500, likely: 500, high: 500, per: "calendar day", basis: "test" } } });
    const A = (id, s, f, after) => ({ id, project: "test-cow", name: "Test " + id, start: s, finish: f, pct: 0, after, fixed: true, crew: "x", size: 1 });
    c.db.activities.push(A("test-a", "2027-04-27", "2027-05-03", ""), A("test-b", "2027-05-04", "2027-05-10", "test-a"), A("test-c", "2027-04-21", "2027-04-23", ""));
    c.db.rfis.push({ id: "rfi-901", project: "test-cow", title: "On the path", status: "Open", on: "2027-04-01", due: "2027-04-26", links: "test-a", answerHours: 1 }, { id: "rfi-902", project: "test-cow", title: "With float", status: "Open", on: "2027-04-01", due: "2027-04-20", links: "test-c" });
    c.reindex(); L.emit({ type: "added", app: "rfi", id: "rfi-901", by: "suite" }); L.emit({ type: "added", app: "rfi", id: "rfi-902", by: "suite" }); await FC.idle(60000);
    const it = id => ((FC.waitingOf("test-cow") || {}).items || []).find(x => x.id === id), out = {};
    for (let i = 0; i < 120 && !(it("rfi-901") && it("rfi-902")); i++) { await sl(500); await FC.idle(60000); }
    out.float = [it("rfi-902").status, it("rfi-902").perDay.p50, it("rfi-902").freeUntil, it("rfi-902").after.p50].join();
    out.hand = [it("rfi-901").perDay.p50, it("rfi-901").perDay.p80, it("rfi-901").net, it("rfi-901").verdict].join();
    const j = JSON.stringify(FC.waitingOf("test-cow").items), cell = FC.cellOf("test-cow"); cell.fp = "x"; FC.kick(); await FC.idle(60000); out.same = j === JSON.stringify(FC.waitingOf("test-cow").items);
    const d = JSON.parse(JSON.stringify(c.db.projects.find(x => x.id === "test-cow").delay)); d.ld.on = true; c.update("test-cow", "delay", d, "suite"); await FC.idle(60000);
    out.on = [Math.round(it("rfi-901").perDay.p50), FC.partsLabel(FC.waitingOf("test-cow"))].join();
    d.ld.on = false; c.update("test-cow", "delay", d, "suite"); await FC.idle(60000); out.off = [it("rfi-901").perDay.p50, FC.partsLabel(FC.waitingOf("test-cow"))].join();
    c.update("rfi-902", "due", "2027-05-12", "suite"); await FC.idle(60000); await L.settled(); await sl(200);
    const prop = AI.waiting("sops").find(k => (k.fields.links || "") === "rfi-902"); out.proposed = prop ? [prop.state, prop.by.sop, prop.fields.title].join(" | ") : "none";
    out.applied = c.db.actions.some(a => (a.links || "") === "rfi-902");
    c.update("rfi-901", "status", "Answered", "suite"); await FC.idle(60000); out.resolved = !it("rfi-901");
    localStorage.setItem("taskiap.store.clear", "1"); localStorage.removeItem("taskiap.ai.queue"); location.hash = "#/home"; await sl(100); return out; });
  ok(cow.float === "free,0,2027-05-05,1000" && cow.hand === "1000,1000,6900,chase" && cow.same && cow.on === "1643,site time-related costs + liquidated damages" && cow.off === "1000,site time-related costs" && /^waiting \| procedure-01 \| Escalate rfi-902/.test(cow.proposed) && !cow.applied && cow.resolved,
    `the cost of not acting: an item with float is $0 now, free until 05MAY2027, then $1,000 a day; on the path, $1,000 a day as by hand (net $6,900 after an hour to answer); the same figures again; with liquidated damages ${cow.on.replace(",", " a day, ")}; an item that starts costing: ${cow.proposed}, not applied; answered, it leaves the list`);
  // CORE's own checks live in procedures: Home's "needs attention" and the menu's counts are what the approved
  // procedures' kept-current checks say; an action done drops off; a new revision (not yet approved) takes its checks
  // off Home until its owner approves it again
  const own = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); localStorage.setItem("taskiap.store.clear", "1");
    const W = "../workspace/", c = await import(W + "core.js"), E = await import(W + "sop-engine.js"), sr = await import(W + "sop-run.js");
    const wait = async () => { await sl(400); for (let i = 0; i < 60 && !E.checksReady(); i++) await sl(100); await sl(400); };
    c.ctx.project = "riverside-tower-site-offices"; E.refreshChecks("suite"); await wait();
    const ids = () => E.attentionInView().map(x => x.id), out = { first: ids().slice(0, 4).join(), from: (E.attentionInView().find(x => x.id === "action-01") || { from: [{}] }).from[0].sop, badge: E.attentionCount("actions") };
    c.update("action-01", "status", "Done", "suite"); await wait(); out.done = !ids().includes("action-01"); out.badge2 = E.attentionCount("actions");
    // a new revision (the follow-up only past five days) waits for approval: the last approved stays in force; approved, it takes over
    const r = c.db.sops.find(s => s.id === "procedure-16"), d = sr.docOf(r); r.versions = [...(r.versions || []), { rev: r.rev, doc: structuredClone(d) }];
    d.steps.find(s => s.title === "Follow up on the due date").run.code = d.steps.find(s => s.title === "Follow up on the due date").run.code.replace("a days-late > 0", "a days-late > 5"); r.rev = "2";
    E.refreshChecks("suite"); await wait(); out.inForce = E.attentionCount("actions");
    await E.approve(r, r.owner); await wait(); out.newLaw = E.attentionCount("actions");
    // what holds work is procedure-07's: a revision that drops RFIs changes nothing until it's approved, then the schedule and FMC follow
    const S = await import(W + "schedule.js"), FC = await import(W + "forecast.js"), p7 = c.db.sops.find(s => s.id === "procedure-07"), d7 = sr.docOf(p7), held = () => S.openItems("riverside-tower").map(x => x.id);
    out.rfiHolds = held().includes("rfi-007"); out.gate = FC.inputFor("riverside-tower").gates.some(g => g.id === "rfi-007");
    p7.versions = [...(p7.versions || []), { rev: p7.rev, doc: structuredClone(d7) }]; const st = d7.steps.find(s => s.title === "Log every constraint"); st.run.code = st.run.code.replace("holds : (((((((((rfi .. sub)", "holds : (((((((((sub .. sub)"); p7.rev = String(+p7.rev + 1);
    E.refreshChecks("suite"); await wait(); out.stillHolds = held().includes("rfi-007");
    await E.approve(p7, p7.owner); await wait(); out.dropped = !held().includes("rfi-007") && !FC.inputFor("riverside-tower").gates.some(g => g.id === "rfi-007");
    localStorage.setItem("taskiap.store.clear", "1"); location.hash = "#/home"; await sl(100); return out; });
  ok(own.first === "requirement-101,requirement-201,requirement-203,requirement-301" && own.from === "procedure-16" && own.badge === 3 && own.done && own.badge2 === 2 && own.inForce === 2 && own.newLaw === 1 && own.rfiHolds && own.gate && own.stillHolds && own.dropped,
    `CORE's own checks in procedures: Home leads with ${own.first}; late actions per ${own.from} (menu ${own.badge}, ${own.badge2} once one is done); a new revision waits with the last approved in force (${own.inForce}), approved it takes over (${own.newLaw}); what holds work is procedure-07's: an RFI holds the tower's work and gates FMC, until an approved revision says otherwise`);
  // FMC wherever something is done: a change gets a receipt (working it out, then what it did to the forecast); a change
  // that touches nothing a forecast rests on says so; an activity's drawer gives its forecast finish and criticality,
  // an open item's what waiting on it costs; the Gantt marks each activity's P50 to P80; a proposal says what it would
  // do before it's applied
  const fx = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); localStorage.setItem("taskiap.store.clear", "1"); localStorage.removeItem("taskiap.ai.queue");
    const W = "../workspace/", c = await import(W + "core.js"), FC = await import(W + "forecast.js"), AI = await import(W + "ai.js"), out = {};
    c.ctx.project = "riverside-tower-site-offices"; for (let i = 0; i < 150 && !(FC.cellOf("riverside-tower-site-offices") || {}).waiting; i++) await sl(100); await FC.idle(60000);
    location.hash = "#/schedule/activity-stair"; await sl(600); out.drawer = /Finishes by \d\d[A-Z]{3}\d{4} at P50/.test((document.querySelector("#drawer .fmcbox") || {}).innerText || ""); out.marks = document.querySelectorAll(".gantt2 .gfmc").length;
    const stair = c.db.activities.find(a => a.id === "activity-stair"); const seen = []; const offR = FC.onReceipt(r => { seen.push(r && r.state); if (r && r.state === "working" && /working out/.test((document.querySelector(".fmcreceipt") || {}).innerText || "")) seen.push("shown"); });
    c.update("activity-stair", "slowest", (+stair.slowest || 9) + 6, "suite"); await sl(120); out.working = seen.includes("working");
    await FC.idle(60000); await sl(200); offR(); out.after = ((document.querySelector(".fmcreceipt") || {}).innerText || "").replace(/\s+/g, " ");
    c.update(c.db.contacts[0].id, "phone", "555-0100", "suite"); await sl(900); out.none = /forecast: nothing/.test((document.querySelector(".fmcreceipt") || {}).innerText || "");
    const item = c.db.forecasts.flatMap(f => f.waiting ? f.waiting.items : []).find(i => i.status !== "dark" && c.index.get(i.id)), ix = c.index.get(item.id);
    location.hash = `#/${ix.app}/${item.id}`; await sl(400); out.rfi = /Cost of not acting \(FMC\)/.test((document.querySelector("#drawer .fmcbox") || {}).innerText || "");
    const r = AI.RECORD_TOOLS.find(t => t.name === "propose_update").run({ id: "activity-stair", fields: { start: "2027-05-17", finish: "2027-05-28" }, why: "suite" }); const card = AI.propose({ ...r.card, feature: "core" }, { by: "assistant", label: "a test model" });
    location.hash = "#/proposals"; let wi = ""; for (let i = 0; i < 80 && !/If applied/.test(wi); i++) { await sl(150); wi = ((document.querySelector(`[data-whatif="${card.id}"]`) || {}).innerText || "").replace(/\s+/g, " "); } out.whatif = wi;
    localStorage.setItem("taskiap.store.clear", "1"); localStorage.removeItem("taskiap.ai.queue"); location.hash = "#/home"; await sl(100); return out; });
  ok(fx.drawer && fx.marks >= 5 && fx.working && /P80 \d\d[A-Z]{3}\d{4}.*\+\d+ working days?/.test(fx.after) && fx.none && fx.rfi && /If applied.*P80 .*→ .*\+\d+ working days/.test(fx.whatif),
    `FMC wherever something is done ${JSON.stringify({ drawer: fx.drawer, marks: fx.marks, working: fx.working, none: fx.none, rfi: fx.rfi })}: the stair's drawer gives its forecast; ${fx.marks} P50-to-P80 marks on the Gantt; a change's receipt says working, then "${fx.after.slice(0, 120)}"; a contact's phone: no change; an open item's record says what waiting on it costs; a proposal, before it's applied: "${fx.whatif.slice(0, 140)}"`);
  // the 75 improvements, in brief: undo from the receipt takes a change back (and the forecast follows); the search is
  // a command bar; the forecast report writes its five sections; no visible control on the main pages lacks a name
  const imp = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); localStorage.setItem("taskiap.store.clear", "1");
    const W = "../workspace/", c = await import(W + "core.js"), FC = await import(W + "forecast.js"), out = {};
    c.ctx.project = "riverside-tower-site-offices"; await FC.idle(60000);
    const a = c.db.activities.find(x => x.id === "activity-stair"), was = a.slowest; c.update("activity-stair", "slowest", (+was || 9) + 4, "suite"); await sl(100); await FC.idle(60000); await sl(200);
    const btn = document.querySelector("[data-undo-receipt]"); out.undoShown = !!btn; if (btn) btn.click(); await sl(300); out.undone = String(a.slowest ?? "") === String(was ?? ""); await FC.idle(60000);
    document.querySelector("#search").click(); await sl(100); const q = document.querySelector(".pal input"); q.value = "basic mode"; q.dispatchEvent(new Event("input")); await sl(50); out.palette = (document.querySelector(".pal .pi") || {}).innerText || ""; document.querySelector(".pal").remove();
    location.hash = "#/reports"; await sl(300); const s = document.querySelector('.rform select[name="type"]'); s.value = "forecast"; s.dispatchEvent(new Event("change", { bubbles: true })); await sl(600); out.report = document.querySelectorAll(".report h2").length;
    const unnamed = []; for (const h of ["#/home", "#/forecast", "#/chase", "#/proposals", "#/schedule"]) { location.hash = h; await sl(500);
      for (const el of document.querySelectorAll("button, a[href], input:not([type=hidden]), select, textarea")) { if (el.offsetParent === null || (el.closest("details:not([open])") && !el.closest("summary"))) continue;
        const name = (el.getAttribute("aria-label") || el.getAttribute("title") || el.innerText || el.value || el.placeholder || (el.labels && el.labels[0] && el.labels[0].innerText) || "").trim(); if (!name) unnamed.push(h + " " + el.outerHTML.slice(0, 80)); } }
    out.unnamed = unnamed; localStorage.setItem("taskiap.store.clear", "1"); location.hash = "#/home"; await sl(100); return out; });
  ok(imp.undoShown && imp.undone && /Switch to basic mode/.test(imp.palette) && imp.report === 5 && !imp.unnamed.length, `improvements: the receipt's Undo takes a change back; the search finds "${imp.palette.replace(/\s+/g, " ").slice(0, 40)}"; the forecast report writes ${imp.report} sections; unnamed controls on the main pages: ${imp.unnamed.length} ${JSON.stringify(imp.unnamed.slice(0, 3))}`);
  // freeform minutes: notes typed freely are kept; an id in them links both ways; an Action: line becomes an action with
  // its owner and date, a Decision: line a decision by the chair on the meeting's day
  const mins = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); localStorage.setItem("taskiap.store.clear", "1");
    const c = await import("../workspace/core.js"); location.hash = "#/meetings/meeting-12"; await sl(400); const ta = document.querySelector("#drawer [data-mnotes]");
    ta.value = "Two weeks more on rfi-007.\nAction: Sam Okoro to issue the lift plan by 22APR2027\nDecision: Rakers are the fallback"; ta.dispatchEvent(new Event("input")); ta.dispatchEvent(new Event("blur")); await sl(300);
    const out = { kept: (c.db.meetings.find(m => m.id === "meeting-12").notes || "").includes("rfi-007"), back: [...(c.backlinks.get("rfi-007") || [])].includes("meeting-12") };
    document.querySelector("#drawer [data-mmake]").click(); await sl(300); const a = c.db.actions[0]; out.action = [a.owner, a.due, a.links].join("|");
    document.querySelector("#drawer [data-mmake]").click(); await sl(300); const d = c.db.decisions[0]; out.decision = [d.by, d.on].join("|");
    out.records = document.querySelectorAll("#drawer .mlines .pill").length; localStorage.setItem("taskiap.store.clear", "1"); location.hash = "#/home"; await sl(100); return out; });
  ok(mins.kept && mins.back && mins.action === "Sam Okoro|2027-04-22|meeting-12" && mins.decision === "Priya Raman|2027-04-14" && mins.records === 2, `freeform minutes: notes kept, rfi-007 in them links back to the meeting; an Action: line made an action (${mins.action}), a Decision: line a decision (${mins.decision})`);
  // the minutes and the command line share one engine (complete.js): what a line names, coloured; what could come next
  const cx = await page.evaluate(async () => { const until = async (f, ms = 20000) => { for (const t = Date.now(); Date.now() - t < ms;) { const v = await f(); if (v) return v; await new Promise(r => setTimeout(r, 25)); } return null; };
    const W = "../workspace/", X = await import(W + "complete.js"), c = await import(W + "core.js"), k = c.known(), out = {};
    const line = "Action: @sam to answer rfi-002 and rfi-999 by fri, $12k for 30 m";
    out.spans = X.spans(line, k).map(s => `${s.type}:${line.slice(s.from, s.to)}`).join("|");
    const first = (t, mode = "notes") => { const r = X.complete(t, t.length, mode === "notes" ? k : { ...c.known("command"), words: () => [] }); return r ? r.items[0].label : ""; };
    out.rfi = first("Ask about rfi-0"); out.rfiOpen = out.rfi.startsWith("rfi-0") && k.rec(out.rfi).open; out.sa = first("Action: @sa"); out.fri = first("Action: Sam Okoro by fri"); out.ac = first("Notes\nAc");
    // each kind of line made into a record, with its fields from the line and the meeting
    localStorage.setItem("taskiap.store.clear", "1"); location.hash = "#/meetings/meeting-12"; const ta = await until(() => document.querySelector("#drawer [data-mnotes]"));
    ta.value = "Risk: Wind on the lift costs $40k @sam\nRFI: Aiko Tanaka to confirm the guard height by next mon\nIssue: @grace says the gate sticks rfi-007"; ta.dispatchEvent(new Event("input")); ta.dispatchEvent(new Event("blur"));
    for (const want of ["risks", "rfis", "issues"]) { const n = c.db[want].length, b = await until(() => document.querySelector("#drawer [data-mmake]")); b.click(); await until(() => c.db[want].length > n); }
    const r = c.db.risks.find(x => /Wind on the lift/.test(x.title)), q = c.db.rfis.find(x => /confirm the guard/.test(x.title)), i = c.db.issues.find(x => /gate sticks/.test(x.title));
    out.risk = r && [r.owner, r.cost, r.status, r.links].join("|"); out.rfiRec = q && [q.to, q.due, q.on, q.status, q.raised].join("|"); out.issue = i && [i.owner, i.raised, i.links].join("|");
    for (const [kind, x] of [["risks", r], ["rfis", q], ["issues", i]]) if (x) c.db[kind].splice(c.db[kind].indexOf(x), 1); c.persist(); c.reindex();   // (taken out again, for the tests after)
    localStorage.setItem("taskiap.store.clear", "1"); location.hash = "#/home"; return out; });
  ok(cx.spans === "kw:Action:|person:@sam|id:rfi-002|unknown:rfi-999|date:fri|money:$12k|qty:30 m" && cx.rfiOpen && cx.sa === "Sam Okoro" && cx.fri === "23APR2027" && cx.ac === "Action:",
    `one engine colours a minutes line (${cx.spans}) and completes rfi-0 to ${cx.rfi}, @sa to ${cx.sa}, fri to ${cx.fri} and Ac at a line's start to ${cx.ac}`);
  ok(cx.risk === "Sam Okoro|40000|Open|meeting-12" && cx.rfiRec === "Aiko Tanaka|2027-04-26|2027-04-14|Open|Priya Raman" && cx.issue === "Grace Mensah|2027-04-14|meeting-12, rfi-007",
    `Risk:, RFI: and Issue: lines become records with their fields from the line: ${JSON.stringify({ risk: cx.risk, rfi: cx.rfiRec, issue: cx.issue })}`);
  // field reports (decision 57). On a phone (iPhone 13): PULSE's report text box takes CORE's engine (complete.js), which
  // colours an Action: line and completes an id from the records on the phone; the report PULSE builds is shared as
  // PULSE's own share text. In CORE: that text pasted with a phone thread's extra lines, a second report and the first
  // again becomes two proposals and one skipped; applied, they are field-reports records in the app, in search and in
  // the drawer with their raw facts, linked to the ids in their text; pasted again, both are skipped; junk is listed,
  // not imported; the report's Action: and RFI: lines become records, as minutes' do, and its editor colours and completes
  const frPhone = await browser.newContext({ ...devices["iPhone 13"], permissions: ["geolocation"], geolocation: { latitude: 43.6456123, longitude: -79.3951234, accuracy: 6 } });
  frPhone.on("weberror", e => pageErrors.push(e.error().message));
  const cp0 = await frPhone.newPage(); await cp0.goto(BASE + "../workspace/?p=riverside-tower-site-offices#/rfi"); await cp0.waitForSelector(".reg");
  await cp0.evaluate(async () => { const c = await import("./core.js"), S = await import("../engine/store.js"); c.persist(); await S.idle(); });
  const pp = await frPhone.newPage(); await pp.goto(BASE + "../pulse/"); await pp.waitForSelector("html[data-ready]");
  await pp.click('.type[data-type="hazard"]'); await pp.waitForSelector("#geo-status .ok", { state: "attached" }); await pp.click("#btn-next");
  await pp.waitForSelector("#f-notes.cx-in", { state: "attached", timeout: 20000 });
  await pp.fill("#f-what", "Stair guard loose at the landing"); await pp.fill("#f-level", "Ground");
  await pp.tap("#f-notes"); await pp.keyboard.type("Action: Sam Okoro to refix it by fri, see rfi-00");
  await pp.waitForSelector(".cx-list:not([hidden]) li", { timeout: 30000 });
  const look = await pp.evaluate(() => ({ kw: !!document.querySelector("#f-notes").parentNode.querySelector(".cx-kw"), first: (document.querySelector(".cx-list:not([hidden]) li b") || {}).textContent }));
  await pp.tap(".cx-list:not([hidden]) li"); await pp.keyboard.type("\nRFI: Is the guard rated for 0.9 kN?");
  look.typed = await pp.inputValue("#f-notes");
  await pp.click("#btn-next"); await pp.waitForFunction(() => /outbox/.test(document.querySelector("#saved-note").textContent));
  look.text = await pp.evaluate(() => PulseShare.text(JSON.parse(document.querySelector("#json").textContent)));
  await frPhone.close();
  ok(look.kw && /^rfi-00\d$/.test(look.first || "") && look.typed === `Action: Sam Okoro to refix it by fri, see ${look.first}\nRFI: Is the guard rated for 0.9 kN?` && look.text.includes("Level: Ground") && /Where: 43\.645612, -79\.395123 ±6\.0 m/.test(look.text),
    `PULSE on a phone: the report's text box colours an Action: line and completes rfi-00 to ${look.first} (a tap picks it); its share text reads ${JSON.stringify(look.text.split("\n").slice(2, 8))}`);
  const fr = await page.evaluate(async text => { const until = async (f, ms = 20000) => { for (const t = Date.now(); Date.now() - t < ms;) { const v = await f(); if (v) return v; await new Promise(r => setTimeout(r, 25)); } return null; };
    const c = await import("./core.js"), T = await import("../engine/trust.js"), S = await import("../engine/store.js"), D = await import("./data.js"), out = {}, me = T.me(); T.setMe("Test Person"); c.setScope("riverside-tower-site-offices", "#/field-reports");
    const id = /hazard-\d{8}-\d{4}(-\d+)?/.exec(text)[0], miss = { id: "near-miss-20270418-0830", type: "near-miss", typeLabel: "Near miss", project: "Riverside Tower site offices", storey: "", units: "imperial", reportedBy: { name: "Ines Ferreira", company: "Halden Build" },
      fields: { whatHappened: "Pallet slid off the forks by the gate", couldHave: "Minor injury", location: "Laydown" }, fieldLabels: { "What happened": "Pallet slid off the forks by the gate", "What could have happened": "Minor injury", Location: "Laydown" }, notes: "",
      time: { stamp: "18APR2027 08:30", utcOffset: "UTC-04:00", timeZone: "America/Toronto", capturedUtc: "2027-04-18T12:30:00.000Z" }, location: { latitude: 43.6449, longitude: -79.3961, accuracy_m: 12, mapsUrl: "https://www.google.com/maps?q=43.644900,-79.396100" }, compass: {}, photo: null };
    const paste = `Ines Ferreira\nToday 9:41 AM\n${text.replace("\n\n", "\n\n\n")}\nDelivered\n\n😀 Thanks\n\n[18/04/2027, 08:31:05] Ines Ferreira: ${PulseShare.text(miss).replace("Map: https", "Map:\nhttps")}\n\nRead 08:40\n\n${text}`;
    const open = await until(() => document.querySelector('[data-act="paste"]')); open.click(); const dlg = await until(() => document.querySelector(".fr-paste"));
    const again = async b => { const old = document.querySelector(".fr-paste"); b.click(); return until(() => document.querySelector(".fr-paste") !== old && document.querySelector(".fr-paste")); };
    const read = t => { const at = document.querySelector(".fr-paste"); at.querySelector("textarea").value = t; return again(at.querySelector('[data-fr="read"]')); };
    let d = await read(paste); out.rows = [...d.querySelectorAll("[data-fr-id]")].map(r => r.dataset.frId).join(); out.skip = [...d.querySelectorAll("[data-fr-skip]")].map(l => l.textContent).join(); out.unread = (d.querySelector(".fr-unread summary") || {}).textContent;
    d = await again(d.querySelector('[data-fr="propose"]'));
    for (const want of [id, miss.id]) { const b = await until(() => document.querySelector(".fr-paste [data-apply-card]")); b.click(); await until(() => c.rec(want)); }
    const r = c.rec(id) && c.rec(id).r, n = c.rec(miss.id) && c.rec(miss.id).r;
    out.rec = r && [r.title, r.project, r.level, r.fix.latitude, r.fix.accuracy, r.by].join("|"); out.miss = n && [n.title, n.fix.accuracy, n.fields.couldHave].join("|");
    out.again = (d = await read(paste), [d.querySelectorAll("[data-fr-id]").length, d.querySelectorAll("[data-fr-skip]").length].join());
    out.junk = (d = await read("hello there\nlunch at noon?\n\nDelivered"), [d.querySelectorAll("[data-fr-id]").length, (d.querySelector(".fr-unread") || {}).textContent || ""].join("|"));
    document.querySelector(".modal").remove();
    location.hash = "#/field-reports"; await until(() => document.querySelector(`.reg tr[data-id="${id}"]`)); out.list = [...document.querySelectorAll(".reg tbody tr")].map(t => t.dataset.id).join();
    out.search = (await until(async () => ((await S.search("guard landing")) || []).some(h => h.id === id))) && c.rec(id).app === "field-reports";
    out.links = [...(c.backlinks.get(look_first(text)) || [])].includes(id);
    location.hash = `#/field-reports/${id}`; const dr = await until(() => document.querySelector(`#drawer [data-mnotes][id="mnotes-${id}"]`));   // (this report's drawer, not the one open before)
    out.drawer = document.querySelector("#drawer").textContent.includes("±6 m") && !!document.querySelector('#drawer a[href^="geo:43.645612,-79.395123;u=6"]') && /Stair guard loose at the landing/.test(document.querySelector("#drawer").textContent) && !document.querySelector('#drawer [data-edit="fix"]');
    out.cx = !!document.querySelector("#drawer .cx .cx-kw") && !!document.querySelector("#drawer .cx .cx-id");
    dr.focus(); dr.value += "\nsee rfi-0"; dr.setSelectionRange(dr.value.length, dr.value.length); dr.dispatchEvent(new Event("input")); out.list2 = !!(await until(() => document.querySelector("#drawer .cx-list:not([hidden]) li")));
    dr.value = dr.value.replace(/\nsee rfi-0$/, ""); dr.dispatchEvent(new Event("input")); dr.dispatchEvent(new Event("blur")); await until(() => document.querySelector("#drawer [data-mmake]"));
    for (const want of ["actions", "rfis"]) { const k = c.db[want].length, b = await until(() => document.querySelector("#drawer [data-mmake]")); b.click(); await until(() => c.db[want].length > k); }
    const a = c.db.actions.find(x => /refix it/.test(x.title)), q = c.db.rfis.find(x => /rated for 0\.9 kN/.test(x.title));
    out.action = a && [a.owner, a.due, a.links].join("|"); out.rfi = q && [q.status, q.links, q.raised].join("|"); out.back = [...(c.backlinks.get(id) || [])].filter(x => x === (a || {}).id || x === (q || {}).id).length;
    for (const [kind, x] of [["actions", a], ["rfis", q], ["field-reports", r], ["field-reports", n]]) if (x) c.db[kind].splice(c.db[kind].indexOf(x), 1); c.persist(); c.reindex();   // (taken out again, for the tests after)
    T.setMe(me); localStorage.setItem("taskiap.store.clear", "1"); location.hash = "#/home"; return out;
    function look_first(t) { return /see (rfi-\d+)/.exec(t)[1]; } }, look.text);
  ok(fr.rows && fr.rows.split(",").length === 2 && /pasted more than once/.test(fr.skip) && /5 lines/.test(fr.unread || "") && fr.rec === "Stair guard loose at the landing|riverside-tower-site-offices|Ground|43.645612|6|" && fr.miss === "Pallet slid off the forks by the gate|12|Minor injury",
    `a paste of PULSE's share text with a phone thread's lines, a second report and the first again: proposals ${fr.rows}; skipped: ${fr.skip}; ${fr.unread}; applied: ${fr.rec} and ${fr.miss}`);
  ok(fr.again === "0,3" && /^0\|.*No PULSE report found/.test(fr.junk) && fr.list.includes(fr.rows) && fr.search && fr.links && fr.drawer,
    `pasted again, all three are skipped (${fr.again}); junk is listed, not imported (${fr.junk.replace(/\s+/g, " ").slice(0, 80)}); the reports are in the app (${fr.list.split(",").length} rows), in search, linked from the RFI their text names, and the drawer shows the raw fix with its accuracy and a geo: link to it, not editable ${fr.search && fr.links && fr.drawer ? "" : JSON.stringify({ search: fr.search, links: fr.links, drawer: fr.drawer })}`);
  ok(fr.cx && fr.list2 && /^Sam Okoro\|\d{4}-\d\d-\d\d\|hazard-\d{8}-\d{4}(-\d+)?, rfi-\d+$/.test(fr.action || "") && /^Open\|hazard-/.test(fr.rfi || "") && fr.back === 2,
    `a field report's text works as minutes do: coloured and completed in the drawer; its Action: line made an action (${fr.action}) and its RFI: line an RFI (${fr.rfi}), both linked back`);
  // the command line: commands are Sprout, worked out by SproutSQL; reads print, writes wait as proposals until applied
  const cmd = await page.evaluate(async () => { const until = async (f, ms = 20000) => { for (const t = Date.now(); Date.now() - t < ms;) { const v = await f(); if (v) return v; await new Promise(r => setTimeout(r, 25)); } return null; };
    const W = "../workspace/", C = await import(W + "command.js"), c = await import(W + "core.js"), AI = await import(W + "ai.js"), T = await import("../engine/trust.js"), out = {};
    const scope0 = c.ctx.project; T.setMe("Suite runner"); c.setScope("ALL", "#/home"); const r7 = c.db.rfis.find(r => r.id === "rfi-007"), due7 = r7.due; r7.due = "2027-04-12";   // (one RFI made late, for the read)
    const late = await C.run("rfis late"), want = c.db.rfis.filter(r => c.inProject(r) && c.late(r)).map(r => r.id).join();
    out.late = (late.blocks[0] || {}).ids; out.lateOk = want.length > 0 && out.late && out.late.join() === want;
    const a = c.db.actions.find(x => x.id === "action-03"), was = a.status, n0 = T.log.length, w = await C.run("action-03 close");
    out.proposed = w.cards.length === 1 && AI.queue.some(k => k.id === w.cards[0].id && k.state === "waiting" && k.command === "action-03 close") && a.status === was;
    const tool = AI.toolsOf({ feature: "test" }).find(t => t.name === "run_command"), viaTool = await tool.run({ command: "action-03 close" }, { feature: "test" });
    out.same = viaTool.cards.length === 1 && JSON.stringify([viaTool.cards[0].target, viaTool.cards[0].fields, viaTool.cards[0].before]) === JSON.stringify([w.cards[0].target, w.cards[0].fields, w.cards[0].before]) && AI.toolsOf({ feature: "test" }).length === 1;
    const res = await AI.apply(AI.queue.find(k => k.id === w.cards[0].id)); out.applied = res.ok && a.status === "Done" && T.log.length > n0 && /action-03/.test(T.log[T.log.length - 1].what);
    const q = await C.run('query "select count(*) from actions"'); out.count = ((q.blocks[0] || {}).rows || { rows: [[]] }).rows[0][0]; out.countOk = out.count === c.db.actions.length;
    const bad = await C.run("rfis frobnicate ]"); out.bad = bad.errors[0] || ""; out.badOk = bad.errors.length === 1 && !/undefined|TypeError|stack/.test(out.bad);
    // Ctrl K with nothing typed still finds apps, records and actions
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true })); const pal = await until(() => document.querySelector(".pal input[type=text]"));
    const subs = [...document.querySelectorAll(".pal .pi small")].map(s => s.textContent); out.empty = subs.some(s => s === "app") && subs.some(s => /^action ·/.test(s));
    pal.value = "rfi-002"; pal.dispatchEvent(new Event("input")); out.record = [...document.querySelectorAll(".pal .pi small")].some(s => /^rfi-002 ·/.test(s.textContent));
    document.querySelector(".modal.pal").remove(); r7.due = due7; a.status = was; for (const k of AI.waiting()) if (k.command) k.state = "dropped"; c.persist(); c.setScope(scope0, "#/home"); localStorage.setItem("taskiap.store.clear", "1"); return out; });
  ok(cmd.lateOk && cmd.proposed && cmd.applied && cmd.countOk && cmd.badOk && cmd.same && cmd.empty && cmd.record,
    `the command line: rfis late prints ${cmd.late}; action-03 close waits as a proposal and changes nothing until applied, then it's Done and in TRACE; run_command, the assistants' one tool, proposes the same; query counts ${cmd.count} actions; a bad command says "${cmd.bad}"; Ctrl K with nothing typed still finds apps, actions and records ${JSON.stringify(cmd)}`);
  // the command line's words come from the schema and the records: a record's fields complete with their types and
  // values, a value is checked against its field's type as it's typed, a glossary term finds its records by any name,
  // and the inspection words say where things come from
  const cmdWords = await page.evaluate(async () => { const W = "../workspace/", C = await import(W + "command.js"), X = await import(W + "complete.js"), c = await import(W + "core.js"), out = {};
    const K = C.K;
    const at = t => X.complete(t, t.length, K);
    out.fields = ((at("rfi-002 du") || { items: [] }).items[0] || {}).detail || ""; out.inBrackets = ((at("action-05 set [ow") || { items: [] }).items[0] || {}).insert || "";
    const sp = t => X.spans(t, K).filter(s => s.hint).map(s => `${s.type}:${t.slice(s.from, s.to)}`).join("|");
    out.typed = sp('action-05 set [due : "blah", owner : sam]') + " / " + sp('action-05 set [due : "fri"]'); out.term = X.spans("Cut the IWPs from the CWP", c.known()).filter(s => s.hint).map(s => s.hint).join("|");
    const text = async l => (await C.run(l)).text;
    out.cwp = (await text("work-package")) === (await text("cwp")) && /construction-work-package/.test(await text("cwp"));
    out.listeners = /procedure-\d+/.test(await text("listeners changed")); out.source = /^1\. /.test(await text("source procedure-07")); out.why = /rfi-002 due is 21APR2027/.test(await text('why [rfi-002, "due"]'));
    out.help = C.vocab().length > C.VERBS.length && C.vocab().every(([, , e]) => e); return out; });
  ok(/^date · 21APR2027/.test(cmdWords.fields) && cmdWords.inBrackets === "owner : " && cmdWords.typed === "bad:\"blah\"|person:sam / date:\"fri\"" && /IWP: installation work package\|CWP: construction work package/.test(cmdWords.term) && cmdWords.cwp && cmdWords.listeners && cmdWords.source && cmdWords.why && cmdWords.help,
    `the command line's words come from the records: rfi-002 du completes to due (${cmdWords.fields}); a value is checked against its field's type as it's typed (${cmdWords.typed}); CWP shows its full form and any of its names finds the same records; listeners, source and why answer ${JSON.stringify(words)}`);
  // the record syntax, a library (cells.js): a quoted word is the record, part or model it names; a field after it reads,
  // typed; a field, a value and ! proposes, and nothing changes until it's applied; values carry their type
  const recs = await page.evaluate(async () => { const until = async (f, ms = 20000) => { for (const t = Date.now(); Date.now() - t < ms;) { const v = await f(); if (v) return v; await new Promise(r => setTimeout(r, 25)); } return null; };
    const W = "../workspace/", C = await import(W + "command.js"), X = await import(W + "complete.js"), c = await import(W + "core.js"), AI = await import(W + "ai.js"), T = await import("../engine/trust.js"), Cells = await import(W + "cells.js"), SR = await import(W + "sop-run.js"), out = {};
    const scope0 = c.ctx.project; T.setMe("Suite runner"); c.setScope("ALL", "#/home"); const a = c.db.actions.find(x => x.id === "action-05"), due0 = a.due; a.due = "2027-04-30";
    const n0 = T.log.length, w = await C.run("'action-05 due tomorrow!"), k = w.cards[0];
    out.proposed = w.cards.length === 1 && k.fields.due === "2027-04-20" && a.due === "2027-04-30" && AI.queue.some(q => q.id === k.id && q.state === "waiting");
    const res = await AI.apply(AI.queue.find(q => q.id === k.id)); out.applied = res.ok && a.due === "2027-04-20" && T.log.length > n0 && /action-05/.test(T.log[T.log.length - 1].what);
    const r = await C.run("'action-05 due"); out.read = r.cards.length === 0 && r.text === "20APR2027";
    const dry = async l => { const x = await C.run(l, { dry: true }); return x.cards.length === 1 ? JSON.stringify(x.cards[0].fields) : x.errors.join() || x.text; };
    out.verbs = [await dry("'rfi-007 answer \"Use the 1070 guard\"!"), await dry("'activity-stair move +2wd!"), await dry("'action-03 close!"), await dry("'action-05 owner @sam!"), await dry('action-05 set [due : "fri"]')].join(" ");
    const text = async l => (await C.run(l)).text;
    out.wd = await text("fri + 3wd"); out.units = await text("180mm = 0.18m"); out.sam = (Cells.valueOf("@sam") || {}).name; out.alias = ((await C.run("'cwp-2.1")).blocks[0] || {}).record; out.mm = await text("'stair rise in mm");
    const at = t => ((X.complete(t, t.length, C.K) || { items: [] }).items).map(i => i.label);
    out.done = await until(() => at("'stair ").includes("rise"));
    out.completes = [at("'rfi-007 ").includes("due") && at("'rfi-007 ").includes("answer"), at("'stair ").includes("rise") && at("'stair ").includes("requirements"), at("fri ").includes("weekday"), at("180mm ").includes("in")].join();
    out.bad = X.spans("'rfi-007 due 40kN!", C.K).filter(s => s.type === "bad").map(s => s.hint).join();
    const chk = await SR.runChecks([{ code: "late : 'action-05 due < fri\nok : 180mm = 0.18m\nsays : 'action-05 owner" }]); out.procedure = [chk[0].ok, chk[0].said, chk[0].values.late].join("|");
    out.card = AI.cardHtml({ id: "p", kind: "update", target: { id: "action-05", app: "actions" }, fields: { due: "2027-04-22" }, before: { due: "2027-04-20" }, by: { label: "a test" } }).includes("'action-05 due 22APR2027!");
    a.due = due0; for (const q of AI.waiting()) if (q.command) q.state = "dropped"; c.persist(); c.setScope(scope0, "#/home"); localStorage.setItem("taskiap.store.clear", "1"); return out; });
  ok(recs.proposed && recs.applied && recs.read && recs.verbs === '{"answer":"Use the 1070 guard","status":"Answered"} {"start":"2027-04-27","finish":"2027-05-03"} {"status":"Done"} {"owner":"Sam Okoro"} {"due":"2027-04-23"}'
    && recs.wd === "28APR2027" && recs.units === "true" && recs.sam === "Sam Okoro" && recs.alias === "construction-work-package-02.1" && recs.mm === "197.62mm" && recs.completes === "true,true,true,true" && /40kN/.test(recs.bad) && recs.procedure === "true|@sam|true" && recs.card,
    `the record syntax: 'action-05 due tomorrow! proposes 20APR2027 and changes nothing until applied, then TRACE has it; 'action-05 due reads; the verbs propose (${recs.verbs}); fri + 3wd is ${recs.wd}; 180mm = 0.18m; @sam, 'cwp-2.1 and 'stair rise in mm (${recs.mm}) resolve; completion after a record, a part, a date and a quantity; 40kN for a date is flagged; a procedure reads it (${recs.procedure}) ${JSON.stringify(recs)}`);
  // what a day of delay costs is worked out when nobody has given it: a project with no figure (here, the site offices
  // with theirs taken away) gets its time-related share of the budget over its working days, with the rule as its basis;
  // saving the form unchanged keeps it worked out; a figure typed in wins
  const autoD = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), c = await import("./core.js"), FC = await import("./forecast.js"), out = {};
    const p = c.db.projects.find(x => x.id === "lakeview-site-office"), was = { delay: p.delay, indirect: p.indirect }; delete p.delay; delete p.indirect;
    const d = FC.delayOf(p); out.auto = [d.time.low, d.time.likely, d.time.high].join("/"); out.basis = d.time.basis;
    const scope = c.ctx.project; c.setScope("lakeview-site-office", "#/chase"); await sl(500); const f = document.querySelector('[data-delay="lakeview-site-office"]'); out.note = /Worked out automatically/.test(f.textContent);   // (inside a closed details: not visible text)
    f.requestSubmit(); await sl(100); out.kept = !!(p.delay && p.delay.time && p.delay.time.auto); for (let i = 0; i < 30 && document.querySelector('[data-delay="lakeview-site-office"]') === f; i++) await sl(100); await sl(200);
    const f2 = document.querySelector('[data-delay="lakeview-site-office"]'), lk = f2.querySelector('[data-v="time.likely"]'); lk.value = "900"; f2.requestSubmit(); await sl(100); out.mine = FC.delayOf(p).time.likely; out.hand = /Entered by hand/.test(FC.delayOf(p).time.basis);
    Object.assign(p, was); if (!was.delay) delete p.delay; c.persist(); c.setScope(scope, "#/home"); await sl(150); return out; });
  ok(autoD.auto === "310/400/500" && /65%/.test(autoD.basis) && /working days/.test(autoD.basis) && autoD.note && autoD.kept && autoD.mine === 900 && autoD.hand, `a day of delay, worked out when not given: the Lakeview site office ${autoD.auto} a working day (${autoD.basis.slice(0, 90)}…); kept automatic when saved unchanged; a typed figure ($${autoD.mine}) wins ${JSON.stringify({ ...autoD, basis: undefined })}`);
  // SQL reads CORE's own store (no copy): the first example answers, a write is refused, and a result with ids and new
  // values becomes proposals in Changes waiting, nothing changed until a person applies them
  const sqlT = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = {}; location.hash = "#/sql";
    for (let i = 0; i < 300 && !document.querySelector("[data-ex]"); i++) { if (location.hash !== "#/sql") location.hash = "#/sql"; await sl(100); }   // (behind any writes still being kept; a late redraw from the test before can take the page elsewhere)
    document.querySelector("[data-ex]").click(); for (let i = 0; i < 300 && !document.querySelector(".sq-reshead .small, .sq-err"); i++) await sl(100); out.first = (document.querySelector(".sq-reshead .small") || {}).textContent || (document.querySelector(".sq-err") || {}).textContent;
    const run = async s => { for (let i = 0; i < 100 && !document.querySelector(".sq-out"); i++) { if (location.hash !== "#/sql") location.hash = "#/sql"; await sl(100); } const o = document.querySelector(".sq-out"); if (!o) throw new Error("the SQL page never showed (at " + location.hash + "; on screen: " + ((document.querySelector("#main") || {}).textContent || "").replace(/\s+/g, " ").slice(0, 300) + ")"); const ta = document.querySelector(".sq-editor textarea"); o.innerHTML = ""; ta.value = s; ta.dispatchEvent(new Event("input")); document.querySelector('[data-sq="run"]').click(); for (let i = 0; i < 100 && !(document.querySelector(".sq-out") || {}).innerHTML; i++) await sl(100); };   // (waits for the result, however long the machine takes)
    await run("DELETE FROM main.records"); out.refused = /only reads/.test((document.querySelector(".sq-err") || {}).textContent || "");
    await run("SELECT id, 'Done' AS status FROM actions WHERE status = 'Open' LIMIT 2"); document.querySelector('[data-sq="propose"]').click(); await sl(200);
    const AI = await import("./ai.js"), c = await import("./core.js"); out.waiting = AI.waiting("sql").length; out.still = c.db.actions.filter(a => a.status === "Done").length;
    await run("SELECT COUNT(*) FROM main.changes"); out.log = +document.querySelector(".sq-table td").textContent;
    out.index = /main\.search/.test(document.querySelector(".sq-schema").textContent); await run("SELECT id FROM search WHERE search MATCH 'tiebacks' ORDER BY rank"); out.match = document.querySelectorAll(".sq-table tbody tr").length;
    for (const k of AI.waiting("sql")) k.state = "dropped"; location.hash = "#/home"; await sl(100); return out; });
  ok(/^8 rows/.test(sqlT.first) && sqlT.refused && sqlT.waiting === 2 && sqlT.log > 0 && sqlT.index && sqlT.match > 1, `SQL reads CORE's store: the first example gives ${sqlT.first}; a write is refused; two rows of new values became ${sqlT.waiting} proposals, waiting; the change log holds ${sqlT.log} writes; the search index is listed and MATCH finds ${sqlT.match} records`);
  // PULSE's reports in the store, the model on the Earth beside them (decision 52): on a phone (iPhone 13), CORE keeps
  // the demo's field reports, an Xtrůd build of the site offices writes its site row and elements, a report sent from
  // PULSE with a GPS fix lands as a field-reports record with the fix kept raw, the SQL app's three examples answer,
  // and moving the anchor re-places the reports without touching their fixes
  { const gctx = await browser.newContext({ ...devices["iPhone 13"], permissions: ["geolocation"], geolocation: { latitude: 43.6455, longitude: -79.395, accuracy: 7 } });
    gctx.on("weberror", e => pageErrors.push(e.error().message));
    const cp = await gctx.newPage(); await cp.goto(BASE + "../workspace/?p=riverside-tower-site-offices#/sql"); await cp.waitForSelector(".sq-schema", { timeout: 60000 });
    const xp = await gctx.newPage(); await xp.goto(BASE + "#compound"); await xp.waitForFunction(() => window.PIDE && PIDE.ready && PIDE.model && PIDE.model.assembly, null, { timeout: 90000 });
    const built = await xp.evaluate(async () => { await PIDE.toStore(); const St = await import("../engine/store.js"), G = await import("./gis.js"), a = PIDE.model.anchor, aj = JSON.stringify(a);
      const site = (await St.query("select * from sites where model = 'compound'"))[0], stair = await St.query("select * from elements where model = 'compound' and ifc = 'IfcStair'"), n = (await St.query("select count(*) n from elements_rt where model = 'compound'"))[0].n;
      let worst = 0; for (const [la, lo] of [[43.6462, -79.3938], [43.6449, -79.3961], [43.6455, -79.395]]) { const r = (await St.query("select site_x(?1, ?2, ?3) x, site_y(?1, ?2, ?3) y, site_lat(site_x(?1, ?2, ?3), site_y(?1, ?2, ?3), ?3) la", [la, lo, aj]))[0], j = G.localOf(a, la, lo);
        worst = Math.max(worst, Math.abs(r.x - j[0] / 1000), Math.abs(r.y + j[1] / 1000), Math.abs(r.la - la) * 111000); }
      return { site: site && [site.project, site.latitude, site.longitude, site.storeys].join(" "), stair: stair.map(e => [e.id, e.uniformat, e.storey, e.package].join(" ")).join(), n, els: PIDE.elements().length, worst, here: G.geoOf(a, 19000, 10000) }; });
    ok(built.site === `riverside-tower-site-offices 43.6455 -79.395 ["Ground","Upper office"]` && built.stair === "stair C2010 Ground stair-and-ramp" && built.n === built.els && built.worst < 0.001,
      `an Xtrůd build of the site offices writes its site row (${built.site}) and its ${built.n} elements (the stair: ${built.stair}); site_x and site_y match gis.js localOf to ${(built.worst * 1000).toFixed(4)} mm`);
    await gctx.setGeolocation({ latitude: built.here[0], longitude: built.here[1], accuracy: 7 });
    const pp = await gctx.newPage(); await pp.goto(BASE + "../pulse/"); await pp.waitForSelector("html[data-ready]");
    await pp.click('.type[data-type="hazard"]'); await pp.waitForSelector("#geo-status .ok", { state: "attached" }); await pp.click("#btn-next");
    await pp.fill("#f-what", "Stair guard loose"); await pp.fill("#f-level", "Ground"); await pp.waitForFunction(() => document.querySelectorAll("#f-levels option").length === 2);
    const opts = await pp.evaluate(() => [...document.querySelectorAll("#f-levels option")].map(o => o.value).join());
    await pp.click("#btn-next"); await pp.waitForFunction(() => /outbox/.test(document.querySelector("#saved-note").textContent));
    const sent = await pp.evaluate(async () => { const St = await import("../engine/store.js"); let r = null; for (let i = 0; i < 100 && !r; i++) { r = ((await St.list("field-reports")) || []).find(x => !/demo/.test(x.id)); if (!r) await new Promise(z => setTimeout(z, 100)); }
      return { r, mail: decodeURIComponent(document.querySelector("#btn-mail").href), count: document.querySelector("#outbox-count").textContent, clock: (await PulseTime.load()).some(s => s.group !== "General"), w: r && (await St.query("select * from report_where where report = ?", [r.id]))[0] }; });
    ok(sent.r && sent.r.fix.latitude === built.here[0] && sent.r.fix.longitude === built.here[1] && sent.r.fix.accuracy === 7 && sent.r.project === "riverside-tower-site-offices" && sent.r.level === "Ground" && opts === "Ground,Upper office" && Math.abs(sent.w.x - 19) < 0.001 && Math.abs(sent.w.y + 10) < 0.001 && sent.count === "1" && sent.clock && /Ground/.test(sent.mail) && sent.mail.includes(sent.r.id),
      `a PULSE report (${sent.r && sent.r.id}) lands in the store with its raw fix (${sent.r && [sent.r.fix.latitude.toFixed(6), sent.r.fix.longitude.toFixed(6), "±" + sent.r.fix.accuracy].join(" ")}), project ${sent.r && sent.r.project}, level ${sent.r && sent.r.level} (picked from the model's ${opts}); on site at ${sent.w && [sent.w.x.toFixed(3), sent.w.y.toFixed(3)]} m; still in the outbox (${sent.count}) and in its email; the time clock's work packages load`);
    const ex = await cp.evaluate(async () => { const { _sql } = await import("../workspace/sqlapp.js"), St = await import("../engine/store.js"), sl = ms => new Promise(r => setTimeout(r, ms)), o = document.querySelector(".sq-out"), out = [];
      for (const [t, cols] of [["Photos of everything classed as a stair", ["report", "status"]], ["Issues by work package on level 2", ["work_package", "issues", "reports"]], ["Reports within 10 m of the stair this week", ["report", "metres", "status"]]])
        out.push((await St.query(_sql.EXAMPLES.find(e => e.t === t).sql.replace(/:today/g, "'2027-04-19'"))).map(r => cols.map(c => r[c]).join(" ")).join(", "));
      o.innerHTML = ""; document.querySelector(`[data-ex="${_sql.EXAMPLES.findIndex(e => /10 m of the stair/.test(e.t))}"]`).click(); for (let i = 0; i < 100 && !o.querySelector(".sq-table"); i++) await sl(100);
      return { out, ui: o.querySelectorAll(".sq-table tbody tr").length, schema: ["sites", "elements", "field_reports", "report_where", "near", "report_about", "elements_rt", "reports_rt"].every(n => document.querySelector(`.sq-schema [data-table="${n}"]`)) }; });
    ok(ex.out[0] === "as-found-demo-3 confirmed, hazard-demo-1 confirmed, deficiency-demo-2 maybe" && ex.out[1] === "set-upper 2 deficiency-demo-4,hazard-demo-5, (not linked to an element yet) 1 deficiency-demo-7"
      && ex.out[2] === "hazard-demo-1 1.8 within, deficiency-demo-7 2.5 maybe, deficiency-demo-2 4 maybe, deficiency-demo-4 6.3 maybe" && ex.ui === 4 && ex.schema,
      `the SQL app shows the spatial tables and views, and its examples answer on the demo: photos of the stair ${ex.out[0]}; issues on level 2 by work package: ${ex.out[1]}; within 10 m of the stair this week: ${ex.out[2]}`);
    const moved = await xp.evaluate(async () => { const St = await import("../engine/store.js"), G = await import("./gis.js"), sl = ms => new Promise(r => setTimeout(r, ms)), fix = async () => (await St.query("select data->>'$.fix.latitude' la, data->>'$.fix.longitude' lo from records where id = 'hazard-demo-1'"))[0];
      const before = await fix(); PIDE.setCode(PIDE.code.replace("location : anchor [43.6455, -79.3950]", "location : anchor [43.6455, -79.3950, turn : 10]"));
      let w = null; for (let i = 0; i < 100; i++) { w = (await St.query("select w.x, w.y, s.turn from report_where w join sites s using (model) where report = 'hazard-demo-1'"))[0]; if (w && w.turn === 10) break; await sl(100); }
      const t = (await St.query("select (min_x + max_x) / 2 x from reports_rt where id = 'hazard-demo-1'"))[0], after = await fix(), j = G.localOf(PIDE.model.anchor, after.la, after.lo);
      return { turn: w.turn, x: w.x, y: w.y, rt: t.x, off: Math.max(Math.abs(w.x - j[0] / 1000), Math.abs(w.y + j[1] / 1000)), same: before.la === after.la && before.lo === after.lo }; });
    ok(moved.turn === 10 && moved.off < 0.001 && Math.abs(moved.rt - moved.x) < 0.001 && moved.same && Math.abs(moved.x - 20) > 1, `moving the anchor (turned 10°) re-places the reports: hazard-demo-1 now at ${moved.x.toFixed(2)}, ${moved.y.toFixed(2)} m (was 20, -11), the R-tree with it; its raw fix untouched`);
    await gctx.close(); }
  // full-text search (FTS5 in the store): other forms of a word and accents match, a phrase, NOT, the project in view; an
  // edited record is found by its new words and not its old, a deleted one is gone; nothing typed makes an error; and
  // the search box shows the words found, marked, with the record's own text escaped
  const ftsT = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), S = await import("../engine/store.js"), c = await import("./core.js"), out = {};
    const ids = async (q, o) => (await S.search(q, o)).map(h => h.id);
    out.stem = (await ids("cranes")).includes("permit-04") && (await ids("tieback")).includes("rfi-007"); out.accent = (await ids("xtrud")).includes("design-package-standard-compound");
    out.phrase = (await ids('"east neighbour"')).includes("rfi-007") && !(await ids('"neighbour east"')).includes("rfi-007");
    out.not = (await ids("crane")).includes("permit-04") && !(await ids("crane NOT swing")).includes("permit-04") && (await ids("crane OR tiebacks")).includes("rfi-007");
    const inView = [...c.db.projects, ...c.db.portfolios].map(p => p.id).filter(p => c.inProject({ project: p })), all = await ids("crane"), mine = await ids("crane", { project: inView, kinds: [...new Set([...c.index.values()].map(v => v.data))] });   // (the kinds in CORE's index, as the search box asks: a model's elements and site rows are Xtrůd's)
    out.project = mine.length > 0 && mine.length < all.length && mine.every(id => c.inProject(c.rec(id).r));
    c.db.actions.unshift({ id: "action-fts-1", title: "Inspect the quokka enclosure", owner: "Marc Tremblay", status: "Open" }); c.persist(); c.reindex();
    out.added = (await ids("quokka")).includes("action-fts-1");
    c.update("action-fts-1", "title", "Inspect the <i>zeppelin</i> mast", "Renamed"); out.edited = (await ids("zeppelin")).includes("action-fts-1") && !(await ids("quokka")).includes("action-fts-1");
    document.querySelector("#search").click(); await sl(50); const q = document.querySelector(".pal input"); q.value = "zeppelin"; q.dispatchEvent(new Event("input"));
    for (let i = 0; i < 60 && !document.querySelector(".pal .snip mark"); i++) await sl(50);
    out.marked = ((document.querySelector(".pal .snip mark") || {}).textContent || "") + " " + document.querySelectorAll(".pal .snip i").length; document.querySelector(".modal").remove();
    c.db.actions.splice(c.db.actions.findIndex(a => a.id === "action-fts-1"), 1); c.persist(); c.reindex(); out.deleted = !(await ids("zeppelin")).includes("action-fts-1");
    out.bad = []; for (const b of ["NOT", "OR OR", '"', "((", "*", "a AND", 'x" NEAR(', "^", "-", "id:", "crane NOT", "'; drop table records; --"]) try { if (!Array.isArray(await S.search(b))) out.bad.push(b); } catch (e) { out.bad.push(b + ": " + e.message); }
    out.notAsWord = (await ids("NOT")).length > 0; return out; });
  ok(ftsT.stem && ftsT.accent && ftsT.phrase && ftsT.not && ftsT.project && ftsT.added && ftsT.edited && ftsT.marked === "zeppelin 0" && ftsT.deleted && !ftsT.bad.length && ftsT.notAsWord,
    `full-text search: cranes finds crane and xtrud finds Xtrůd; a phrase and NOT work; the project in view limits it; an edited record is found by its new words, not its old, and a deleted one is gone; the search box marks ${ftsT.marked.split(" ")[0]} and escapes the rest; nothing typed errors ${JSON.stringify(ftsT)}`);
  // SQL's writes become proposals: an UPDATE shows each record before and after and changes nothing until one is
  // applied; an INSERT proposes a new record; a DELETE is proposed, applied and undone; a write to the store itself is
  // refused. A .sqlite file (here CORE's own, exported) opens beside CORE read-only, joins with actions, and closes
  const sqlW = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = {}; location.hash = "#/sql";
    for (let i = 0; i < 100 && !document.querySelector(".sq-schema"); i++) await sl(100);
    const AI = await import("./ai.js"), c = await import("./core.js"), T = await import("../engine/trust.js"), Store = await import("../engine/store.js"), me = T.me(); T.setMe("Test Person");
    const run = async s => { const o = document.querySelector(".sq-out"), ta = document.querySelector(".sq-editor textarea"); o.innerHTML = ""; ta.value = s; ta.dispatchEvent(new Event("input")); document.querySelector('[data-sq="run"]').click(); for (let i = 0; i < 100 && !o.innerHTML; i++) await sl(100); };
    const rows = () => [...document.querySelectorAll(".sq-table tbody tr")].map(tr => [...tr.cells].map(td => td.textContent)), err = () => (document.querySelector(".sq-err") || {}).textContent || "";
    const propose = () => { const n = AI.waiting("sql").length; document.querySelector('[data-sq="propose"]').click(); return AI.waiting("sql").slice(n); };
    const kept = async () => (await Store.query("select count(*) n from records where kind = 'actions' and data->>'status' = 'Done'"))[0].n;
    const sam = c.db.actions.filter(a => a.owner === "Sam Okoro" && a.status !== "Done"), done0 = await kept();
    await run("UPDATE actions SET status = 'Done' WHERE owner = 'Sam Okoro'"); const u = rows();
    out.update = [u.length, sam.length, u.every((r, i) => r[0] === "Change" && r[1] === sam[i].id && r[2] === `status: ${sam[i].status}` && r[3] === "status: Done")].join();
    out.untouched = sam.every(a => a.status !== "Done") && await kept() === done0;
    const ku = propose(); out.proposed = ku.length; await AI.apply(ku[0]); out.applied = c.index.get(ku[0].target.id).r.status; await AI.undo(ku[0]);
    await run("INSERT INTO actions (title, owner, due) VALUES ('Check the hoist anchors', 'Sam Okoro', '2027-05-01')"); out.insert = rows().map(r => r.join("|")).join(); const ki = propose(); out.add = ki.map(k => k.kind + ":" + k.fields.title).join();
    const p = c.db.punch[0], at = 0; await run(`DELETE FROM punch WHERE id = '${p.id}'`); out.del = rows().map(r => r[0] + ":" + r[1]).join() === "Delete:" + p.id;
    const kd = propose(); out.delKind = kd.map(k => k.kind).join(); const ra = await AI.apply(kd[0]); out.gone = ra.ok && !c.index.has(p.id) && !c.db.punch.includes(p);
    await AI.undo(kd[0]); out.back = c.db.punch[at] === p && c.index.has(p.id);
    await run("UPDATE main.records SET data = '{}'"); out.refused = /main\.records only reads/.test(err());
    await run("UPDATE actions SET title = title; DELETE FROM main.records"); out.refused = out.refused && /only reads/.test(err()) && await kept() === done0;   // (a second statement can't reach the store either)
    const input = document.querySelector(".sq-bar input[type=file]"), dt = new DataTransfer(); dt.items.add(new File([await Store.file()], "core-copy.sqlite")); input.files = dt.files; input.dispatchEvent(new Event("change"));
    for (let i = 0; i < 100 && !document.querySelector('[data-table="file.records"]'); i++) await sl(100); out.listed = !!document.querySelector('[data-table="file.records"]');
    await run("SELECT COUNT(*) FROM actions a JOIN file.records r ON r.kind = 'actions' AND r.id = a.id"); out.joined = [rows()[0] && rows()[0][0], c.db.actions.length].join("/");
    await run("DELETE FROM file.records"); out.fileRefused = /only reads/.test(err());
    document.querySelector('[data-sq="close"]').click(); for (let i = 0; i < 100 && document.querySelector('[data-sq="close"]'); i++) await sl(100);
    await run("SELECT COUNT(*) FROM file.records"); out.closed = /no such table/.test(err());
    for (const k of AI.waiting("sql")) k.state = "dropped"; T.setMe(me); localStorage.setItem("taskiap.store.clear", "1"); location.hash = "#/home"; await sl(100); return out; });
  ok(/^(\d+),\1,true$/.test(sqlW.update) && !/^0,/.test(sqlW.update) && sqlW.untouched && sqlW.proposed === +sqlW.update.split(",")[0] && sqlW.applied === "Done" && /^New\|null\|null\|title: Check the hoist anchors; owner: Sam Okoro; due: 2027-05-01$/.test(sqlW.insert) && sqlW.add === "add:Check the hoist anchors"
    && sqlW.del && sqlW.delKind === "delete" && sqlW.gone && sqlW.back && sqlW.refused && sqlW.listed && /^(\d+)\/\1$/.test(sqlW.joined) && sqlW.fileRefused && sqlW.closed,
    `SQL writes become proposals ${JSON.stringify(sqlW)}: an UPDATE gives each record before and after, nothing changed until applied; an INSERT, a new record; a DELETE applied and undone; main.records refused; a .sqlite file opened, joined with actions (${sqlW.joined}) and closed`);
  // no private file system (as in a private window): the same SQLite in memory, a banner that says so, SQL working, an
  // edit kept across a reload (the database saved to IndexedDB), Save a backup downloading it; records kept the old way
  // (localStorage) moved in once and the old key gone. No WebAssembly (Lockdown Mode): CORE says so instead of opening.
  { const mctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }), mp = await mctx.newPage(); mp.on("pageerror", e => pageErrors.push("in memory: " + e.message));
    await mctx.addInitScript(() => { delete StorageManager.prototype.getDirectory; });
    await mp.goto(BASE + "../workspace/ws.css"); await mp.evaluate(() => localStorage.setItem("taskiap.workspace.v1", JSON.stringify({ v: 4, db: { actions: [{ id: "action-old", title: "Kept the old way", status: "Open" }] } })));
    await mp.goto(BASE + "../workspace/#/home"); await mp.waitForSelector(".nopersist", { timeout: 30000 });
    const m = await mp.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), c = await import("./core.js"), S = await import("../engine/store.js");
      const out = { banner: document.querySelector(".nopersist span").textContent, why: document.querySelector(".nopersist").title, lasting: S.lasting, moved: c.db.actions.map(a => a.title).join(), oldKey: localStorage.getItem("taskiap.workspace.v1") };
      c.db.actions[0].title = "Edited in memory"; c.persist(); await S.idle();
      const snap = () => new Promise(ok => { const o = indexedDB.open("taskiap.store"); o.onerror = () => ok(false); o.onsuccess = () => { const q = o.result.transaction("snap").objectStore("snap").get("core.db"); q.onsuccess = () => { o.result.close(); ok(!!q.result && new TextDecoder("latin1").decode(q.result).includes("Edited in memory")); }; }; });
      for (let i = 0; i < 100 && !out.saved; i++) { await sl(100); out.saved = await snap(); }   // (a second after the write)
      location.hash = "#/sql"; for (let i = 0; i < 100 && !document.querySelector(".sq-schema"); i++) await sl(100);
      const ta = document.querySelector(".sq-editor textarea"); ta.value = "SELECT title FROM actions"; ta.dispatchEvent(new Event("input")); document.querySelector('[data-sq="run"]').click();
      for (let i = 0; i < 100 && !document.querySelector(".sq-table td, .sq-err"); i++) await sl(100); out.sql = document.querySelector(".sq-table td, .sq-err").textContent; out.said = /in memory in this tab/.test(document.querySelector(".sq-intro").textContent); return out; });
    await mp.reload(); await mp.waitForSelector(".nopersist", { timeout: 30000 });
    m.after = await mp.evaluate(async () => (await import("./core.js")).db.actions[0].title);
    const [dl] = await Promise.all([mp.waitForEvent("download"), mp.click(".nopersist [data-backup]")]);
    m.file = dl.suggestedFilename(); m.head = require("fs").readFileSync(await dl.path()).subarray(0, 15).toString();
    await mp.click(".nopersist [data-x]"); m.dismissed = !(await mp.$(".nopersist")); await mctx.close();
    ok(m.banner === "Your current browser setup lacks persistence and coordination between tabs. Ensure you save backups often. This may be caused by private browsing mode." && !m.lasting && /OPFS/.test(m.why) && m.dismissed,
      `no private file system: SQLite in memory, and a banner on CORE's pages says so (why, in its tooltip: ${m.why.slice(44)}); dismissed for the session`);
    ok(m.moved === "Kept the old way" && m.oldKey === null && m.saved && m.after === "Edited in memory" && m.sql === "Edited in memory" && m.said && /\.sqlite$/.test(m.file) && m.head === "SQLite format 3",
      `in memory: records kept the old way moved in once, the old key gone; an edit saved to IndexedDB a second later and there after a reload; SQL reads it; Save a backup downloads ${m.file} ${JSON.stringify({ ...m, banner: undefined, why: undefined })}`);
    const wctx = await browser.newContext(), wp = await wctx.newPage(); await wctx.addInitScript(() => { delete globalThis.WebAssembly; });
    await wp.goto(BASE + "../workspace/#/home"); const lock = await (await wp.waitForSelector("main [role=alert]")).textContent(); await wctx.close();
    ok(lock === "CORE needs WebAssembly, which this browser has turned off (Lockdown Mode does this). Turn it off for this site, or use another device.", `no WebAssembly: CORE says so instead of opening (${lock.slice(0, 40)}…)`); }
  // the browser's harmless ResizeObserver notice (Safari reports it against the page) raises no "didn't load" notice;
  // a CORE script that really fails still does
  const roErr = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)); document.querySelectorAll(".coreerr").forEach(n => n.remove());
    dispatchEvent(new ErrorEvent("error", { message: "ResizeObserver loop completed with undelivered notifications.", filename: location.origin + "/workspace/#/control" })); await sl(50);
    const ro = !!document.querySelector(".coreerr");
    dispatchEvent(new ErrorEvent("error", { message: "x is not defined", filename: location.origin + "/workspace/control.js" })); await sl(50);
    const n = document.querySelector(".coreerr"), real = n ? n.textContent : ""; document.querySelectorAll(".coreerr").forEach(m => m.remove()); return { ro, real }; });
  ok(!roErr.ro && /control\.js\): x is not defined\. The rest/.test(roErr.real), `ResizeObserver notice ignored; a real script error still noticed (${roErr.real.slice(0, 60)})`);
  // the source code viewer: its list matches the files on disk; a file opens with its lines, its imports as links, and
  // a line named in the address marked; search reads every file
  const listCheck = require("child_process").spawnSync(process.execPath, [require("path").join(__dirname, "../tools/source/build.mjs"), "--check"], { encoding: "utf8" });
  const srcPage = await browser.newPage(); await srcPage.goto(BASE + "../source/#workspace/forecast.js:20"); await srcPage.waitForSelector("#L20.on", { timeout: 20000 });
  const sv = await srcPage.evaluate(async () => ({ lines: document.querySelectorAll("#code .l").length, imports: document.querySelectorAll("#code a.imp").length, kinds: [...new Set([...document.querySelectorAll("#code span[class^=t-]")].map(s => s.className))].length, summary: !!document.querySelector(".summary"), outline: document.querySelectorAll("#outline option").length }));
  await srcPage.goto(BASE + "../source/#docs/DECISIONS.md"); await srcPage.waitForSelector(".mdpage h3", { timeout: 20000 }); sv.decisions = await srcPage.evaluate(() => document.querySelectorAll(".toc li").length);
  await srcPage.goto(BASE + "../source/#search:" + encodeURIComponent("export function inputFor")); await srcPage.waitForFunction(() => /lines? in/.test((document.querySelector("#gs") || {}).innerText || ""), null, { timeout: 60000 });
  sv.found = await srcPage.evaluate(() => [...document.querySelectorAll("#res h3 a")].map(a => a.textContent).join());
  // organized and whole: three sections, CORE in its groups, every text file the repository tracks in the list, every
  // box of the architecture diagram a file that's listed, and a file over 1 MB shown only when asked
  await srcPage.goto(BASE + "../source/#architecture"); await srcPage.waitForSelector(".arch svg a", { timeout: 20000 });
  Object.assign(sv, await srcPage.evaluate(async () => { const j = await (await fetch("files.json")).json(), paths = new Set(j.files.map(f => f[0]));
    const boxes = [...document.querySelectorAll(".arch svg a")].map(a => a.getAttribute("href").slice(1));
    return { sections: [...document.querySelectorAll("#tree details.sec > summary")].map(x => x.textContent).join("|"), coreGroups: [...document.querySelectorAll("#tree details.pt")].find(d => /^CORE \d/.test(d.querySelector("summary").textContent)).querySelectorAll("details.grp").length,
      boxes: boxes.length, missing: boxes.filter(b => !paths.has(b)), arrows: document.querySelectorAll(".arch .ar").length, words: document.querySelectorAll(".archwords li").length, n: j.files.length }; }));
  await srcPage.goto(BASE + "../source/#hoops/index.html"); await srcPage.waitForSelector("#showbig", { timeout: 20000 }); await srcPage.click("#showbig"); await srcPage.waitForSelector("#code .l", { timeout: 30000 }); sv.big = true;
  const trackedCode = require("child_process").execFileSync("git", ["ls-files"], { cwd: require("path").join(__dirname, ".."), encoding: "utf8" }).split("\n").filter(p => /\.(js|cjs|mjs|css|html|sp|md)$/.test(p) && !/^sprout3\/Sprout3-for-/.test(p) && p !== "source/files.json");
  const listedSrc = new Set(require("../source/files.json").files.map(f => f[0])); sv.unlisted = trackedCode.filter(p => !listedSrc.has(p));
  await srcPage.close();
  ok(sv.sections === "TaskIAP|The website|Experiments and games" && sv.coreGroups >= 5 && sv.boxes >= 15 && !sv.missing.length && sv.arrows >= 12 && sv.words === sv.arrows && sv.big && !sv.unlisted.length, `the source viewer is organized and whole: ${sv.sections}; CORE in ${sv.coreGroups} groups; ${sv.n} files, every tracked code file listed${sv.unlisted.length ? " except " + sv.unlisted.slice(0, 3) : ""}; the diagram's ${sv.boxes} boxes are all listed files${sv.missing.length ? " except " + sv.missing : ""}, with ${sv.arrows} arrows said in words; a 1.8 MB file opens when asked`);
  ok(listCheck.status === 0 && sv.lines > 100 && sv.imports >= 4 && sv.kinds >= 4 && sv.summary && sv.outline > 10 && sv.decisions > 10 && /workspace\/forecast\.js/.test(sv.found), `the source viewer: ${(listCheck.stdout || "").trim()}; forecast.js opens at line 20 with ${sv.lines} lines and ${sv.imports} imports as links; search finds inputFor in ${sv.found}`);
  // CORE reaching Xtrůd (what Ask Claude uses): a named number in the site offices changed through the bridge rebuilds
  // the model and says which requirement moved; undone, the draft is back as it was
  const bridge = await page.evaluate(async () => { const XB = await import("../workspace/xtrud-bridge.js"), last = localStorage.getItem("pide.lastDoc");
    const card = await XB.proposeNumber("compound", "design-rise", 180), res = await XB.applyNumber(card); await XB.undoCode("compound", res.prev);
    const back = JSON.parse(localStorage.getItem("pide.code.compound") || "null"); localStorage.removeItem("pide.code.compound");
    return { said: res.said, back: !!back && back.includes("design-rise : 200"), last: localStorage.getItem("pide.lastDoc") === last }; });
  ok(/requirement-201 not met → met/.test(bridge.said) && bridge.back && bridge.last, `CORE reaches Xtrůd: ${bridge.said} Undone, and your last model in Xtrůd stays your last`);
  // the user manual collects the help files: a section for every tool and every CORE app, pictures in the written ones
  const manual = await page.evaluate(async () => { const f = document.createElement("iframe"); f.src = "../help/#core-sops"; f.style.cssText = "width:900px;height:600px;position:fixed;left:-2000px"; document.body.appendChild(f);
    for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 150)); const d = f.contentDocument; if (d && d.querySelectorAll("section.sec").length > 20) break; }
    for (let i = 0; i < 80 && [...f.contentDocument.images].some(im => !im.complete); i++) await new Promise(r => setTimeout(r, 150)); await f.contentDocument.fonts.ready; await new Promise(r => setTimeout(r, 300));   /* (everything loaded before the frame goes, or the cut-off downloads count as page errors) */
    const d = f.contentDocument, out = { secs: d.querySelectorAll("section.sec").length, written: d.querySelectorAll("section.sec:not(.stub)").length, imgs: d.querySelectorAll("section.sec img").length, rfi: !!d.getElementById("core-rfi") }; f.remove(); return out; });
  ok(manual.secs > 40 && manual.written >= 15 && manual.imgs >= 15 && manual.rfi, `the user manual: ${manual.secs} sections, ${manual.written} with their own help file and ${manual.imgs} pictures`);
  // editing in place: a status changed from the record, a link added and taken off, a line added to the minutes, a
  // record deleted and brought back, and a portfolio's project seen by the portfolio and not by another project
  const wsEd = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = {}, D = () => document.querySelector("#drawer");
    localStorage.setItem("taskiap.store.clear", "1"); location.hash = "#/rfi/rfi-004"; await sl(250);
    D().querySelector('dd[data-edit="status"]').click(); const s = D().querySelector('dd[data-edit="status"] select'); s.value = "Answered"; s.dispatchEvent(new Event("change")); await sl(150);
    out.status = D().querySelector(".dhead .pill").textContent; out.row = document.querySelector('tr[data-id="rfi-004"]').innerText.includes("Answered");
    const f = D().querySelector("form.addlink"); f.to.value = "risk-13"; f.requestSubmit(); await sl(150); out.linked = !!D().querySelector('[data-unlink="risk-13"]');
    location.hash = "#/risks/risk-13"; await sl(200); out.back = /rfi-004/.test(D().innerText);
    location.hash = "#/rfi/rfi-004"; await sl(200); D().querySelector('[data-unlink="risk-13"]').click(); await sl(150); out.unlinked = !D().querySelector('[data-unlink="risk-13"]');
    location.hash = "#/meetings/meeting-13"; await sl(200); const n = D().querySelectorAll(".minutes li").length, m = D().querySelector("form.additem"); m.text.value = "Holding tank alarms to the site office"; m.requestSubmit(); await sl(150); out.minutes = D().querySelectorAll(".minutes li").length - n;
    D().querySelector('[data-dact="delete"]').click(); await sl(150); out.deleted = !document.querySelector('tr[data-id="meeting-13"]'); document.querySelector("#toast .linkish").click(); await sl(200); out.undone = !!document.querySelector('tr[data-id="meeting-13"]');
    localStorage.setItem("taskiap.store.clear", "1"); return out; });
  ok(wsEd.status === "Answered" && wsEd.row && wsEd.linked && wsEd.back && wsEd.unlinked && wsEd.minutes === 1 && wsEd.deleted && wsEd.undone,
    `and in place: rfi-004's status changed from its record and its row followed; a link to risk-13 added (and seen from risk-13) then taken off; a line added to the minutes; a meeting deleted and undone ${JSON.stringify(wsEd)}`);
  // experimental: a 3D chart made in Xtrůd from the workspace's numbers: the code builds, a picture comes back, the
  // exact numbers sit under it, and the hidden Xtrůd leaves the model you last had open as your last one
  await page.evaluate(() => { localStorage.setItem("pide.lastDoc", JSON.stringify("compound")); localStorage.setItem("taskiap.workspace.project", "riverside-tower-site-offices"); location.hash = "#/charts3d"; }); await page.reload(); await page.waitForSelector('[data-c3="make"]');
  await page.selectOption('[data-c3="set"]', "reqs"); await page.click('[data-c3="make"]'); await page.waitForSelector(".c3fig img", { timeout: 90000 });
  const c3 = await page.evaluate(async () => { const img = document.querySelector(".c3fig img"); await img.decode(); const C = await import("../workspace/chart3d.js"), t = C.DATASETS.reqs.make(), code = C.sprout(t);
    return { w: img.naturalWidth, h: img.naturalHeight, cells: [...document.querySelectorAll(".c3 table.reg tbody td.n")].map(td => td.textContent).join(), want: t.rows.flatMap(r => r.values).join(), bars: (code.match(/^bar-\d+-\d+ : part/gm) || []).length, last: JSON.parse(localStorage.getItem("pide.lastDoc")) }; });
  ok(c3.w === 1600 && c3.h === 900 && c3.cells === c3.want && c3.bars === 3 && c3.last === "compound",
    `3D charts (experimental): Xtrůd built the site offices' requirements as ${c3.bars} bar parts and rendered a ${c3.w}×${c3.h} picture; the table under it holds the same numbers (${c3.cells}); your last Xtrůd model is still the one you had ${JSON.stringify(c3)}`);
  // the three apps agree: a change in Xtrůd's site-offices model (the stair redesigned to 180 mm risers) reaches an open
  // workspace, whose requirement-201 turns Met and says why; the workspace won't move the model's dates itself
  // the demonstration opens on Harbour Island (decision 130); the checks from here were written on Riverside Tower's site offices and read its numbers,
  // so every browser context made from here starts with that project picked (riversideFirst, set up before the first part)
  riversideFirst = true;
  const actx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), xp = await actx.newPage();   // two tabs in one browser, so they share its storage
  await xp.goto(BASE + "#compound"); await xp.evaluate(() => { localStorage.setItem("taskiap.store.clear", "1"); localStorage.removeItem("taskiap.fromXtrud"); localStorage.removeItem("pide.code.compound"); }); await xp.reload();
  await xp.waitForFunction(() => window.PIDE && PIDE.ready && PIDE.model && PIDE.requirements.length, null, { timeout: 60000 });
  const wsTab = await actx.newPage(); await wsTab.goto(BASE + "../workspace/?p=riverside-tower-site-offices#/requirements/requirement-201"); await wsTab.waitForSelector("#drawer .dhead .pill");
  const loopBefore = await wsTab.evaluate(() => document.querySelector("#drawer .dhead .pill").textContent);
  await xp.evaluate(() => PIDE.setCode(PIDE.code.replace("design-rise : 200", "design-rise : 180"))); await wsTab.waitForFunction(() => document.querySelector("#drawer .dhead .pill").textContent === "Met", null, { timeout: 15000 }).catch(() => {});
  const agree = await wsTab.evaluate(async () => { const out = { status: document.querySelector("#drawer .dhead .pill").textContent, why: ((await (await import("../engine/store.js")).kept("requirements")).find(r => r.id === "requirement-201").log || []).slice(-1).map(l => l.what).join() };
    location.hash = "#/schedule/activity-open"; await new Promise(r => setTimeout(r, 200)); out.planLink = !!document.querySelector("#drawer [data-planit]");
    const W = await import("../workspace/core.js"); W.updateMany("activity-open", { start: "2027-05-06", finish: "2027-05-06" }, "test: the site offices open three days later"); return out; });
  // the schedule is TaskIAP's: the workspace moved the opening, and Xtrůd's status bar follows
  await xp.waitForFunction(() => /06MAY2027/.test(document.querySelector("#sbPlan").textContent), null, { timeout: 8000 }).catch(() => {});
  agree.guarded = await xp.evaluate(() => /Finish 06MAY2027/.test(document.querySelector("#sbPlan").textContent));
  await actx.close();
  ok(loopBefore === "Not met" && agree.status === "Met" && /From Xtrůd's model/.test(agree.why) && agree.guarded && agree.planLink,
    `the three apps agree: the stair redesigned in Xtrůd turned the open workspace's requirement-201 from ${loopBefore} to ${agree.status} (${agree.why}); the schedule is TaskIAP's: the opening moved in the workspace, and Xtrůd's finish followed ${JSON.stringify(agree)}`);
  // the schedule is TaskIAP's, and every app works on it: Plan it opens the room on TaskIAP's schedule; the stair
  // lengthened there and saved moves the stair, the inspection and the opening in the workspace (and nothing else); a
  // move made on Xtrůd's Gantt goes into TaskIAP's schedule too
  { const rctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), wsp = await rctx.newPage();
    await wsp.goto(BASE + "../workspace/?p=riverside-tower-site-offices#/schedule"); await wsp.evaluate(() => localStorage.clear()); await wsp.reload(); await wsp.waitForSelector(".headbtns [data-planit]");
    const [rp] = await Promise.all([rctx.waitForEvent("page"), wsp.click(".headbtns [data-planit]")]); await rp.waitForFunction(() => window.TASKIAP && TASKIAP.host, null, { timeout: 20000 });
    const roomTitle = await rp.evaluate(async () => { const p = TASKIAP.host.packet; TASKIAP.host.acts["stair-and-ramp"] = { days: 7 }; TASKIAP.act("send"); await new Promise(r => setTimeout(r, 800)); return p.title + " | " + p.project; });
    await wsp.waitForTimeout(800);
    const moved = await wsp.evaluate(async () => (await (await import("../engine/store.js")).kept("activities")).filter(a => (a.log || []).some(l => /Interactive Planning|planning room/.test(l.what))).map(a => a.id + " " + a.finish).join());
    await rp.evaluate(async () => { const TS = await import("../workspace/schedule-store.js"); TS.change("activity-wash", { start: "2027-04-20", finish: "2027-04-21" }, "moved on Xtrůd's Gantt", "Xtrůd"); }); await wsp.waitForTimeout(600);
    const fromX = await wsp.evaluate(async () => (await (await import("../engine/store.js")).kept("activities")).find(a => a.id === "activity-wash").start);
    await rctx.close();
    ok(/Riverside Tower site offices \| riverside-tower-site-offices/.test(roomTitle) && moved === "activity-stair 2027-05-03,activity-inspect 2027-05-04,activity-open 2027-05-05" && fromX === "2027-04-20",
      `one schedule, TaskIAP's: Plan it opened the room on it (${roomTitle}); the stair lengthened and saved there moved ${moved}; a move from Xtrůd landed in it too`); }
  // simple by default, nothing taken away: a first visit to Xtrůd gets three screens and the main buttons; every other
  // screen is one click away under More (and a click there opens it); the walkthrough opens everything while it runs
  { const sctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), sp = await sctx.newPage(); await sp.addInitScript(() => localStorage.setItem("pide.seen.new", JSON.stringify("2026-11-30f")));
    await sp.goto(BASE + "#compound"); await sp.waitForFunction(() => window.PIDE && PIDE.ready && PIDE.model, null, { timeout: 60000 });
    const simple = await sp.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = {}; out.tabs = [...document.querySelectorAll('#screens [role="tab"]')].map(b => b.textContent).join();
      document.querySelector("#screens .morescreens .more").click(); await sl(50); out.more = [...document.querySelectorAll("#screens .morelist [data-screen]")].map(b => b.textContent).join();
      document.querySelector('#screens .morelist [data-screen="reqs"]').click(); await sl(300); out.reqs = PIDE.screen === "reqs" && /requirements/i.test(document.querySelector("#screenPane").innerText);
      PIDE.setScreen("work"); PIDE.openTour(); await sl(300); out.tour = document.querySelectorAll('#screens [role="tab"]').length; PIDE.closeTour(); await sl(100); out.after = document.querySelectorAll('#screens [role="tab"]').length; return out; });
    await sctx.close();
    ok(simple.tabs.split(",").length === 3 && /Requirements/.test(simple.more) && /Site/.test(simple.more) && simple.reqs && simple.tour > 3 && simple.after === 3,
      `simple by default: a first visit to Xtrůd shows ${simple.tabs}; More holds ${simple.more}, and Requirements opened from there; the walkthrough shows all ${simple.tour} screens, then back to 3 ${JSON.stringify(simple)}`); }
  // the board, the calendar and reports: a card dragged to Done is done; a card added on the board is kept in its
  // list; an item dragged on the calendar moves its date; every report writes itself from the records in view
  await page.evaluate(() => { localStorage.setItem("taskiap.store.clear", "1"); localStorage.setItem("taskiap.workspace.project", "project-office-construction"); location.hash = "#/actions"; }); await page.reload(); await page.waitForSelector('[data-view="board"]');
  const kcr = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = {}, drag = (from, to) => { const dt = new DataTransfer(); from.dispatchEvent(new DragEvent("dragstart", { bubbles: true, dataTransfer: dt })); to.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt })); to.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt })); };
    document.querySelector('[data-view="board"]').click(); await sl(150); out.lanes = [...document.querySelectorAll(".lane")].map(l => l.dataset.lane).join();
    drag(document.querySelector('.card[data-id="action-15"]'), document.querySelector('.lane[data-lane="Done"]')); await sl(150); out.moved = !!document.querySelector('.lane[data-lane="Done"] .card[data-id="action-15"]');
    document.querySelector('.lane[data-lane="Open"] [data-addcard]').click(); const f = document.querySelector(".addcard"); f.querySelector("textarea").value = "Book the crane for the Northshore modules"; f.requestSubmit(); await sl(150);
    out.added = (await (await import("../engine/store.js")).kept("actions")).some(a => a.title === "Book the crane for the Northshore modules" && a.status === "Open");
    document.querySelector('[data-view="list"]').click(); await sl(100);
    location.hash = "#/calendar"; await sl(250); out.events = document.querySelectorAll(".cal .month .ev").length; drag(document.querySelector('.cal .month .ev[data-ev="action-17"]'), document.querySelector('.cal .dc[data-day="2027-04-28"]')); await sl(150);
    out.due = (await (await import("../engine/store.js")).kept("actions")).find(a => a.id === "action-17").due;
    location.hash = "#/reports"; await sl(200); const kinds = {};
    for (const k of ["status", "portfolio", "lookahead", "requirements", "risks", "actions", "register"]) { const s = document.querySelector('.rform select[name="type"]'); s.value = k; s.dispatchEvent(new Event("change", { bubbles: true })); await sl(250); kinds[k] = document.querySelectorAll(".report h2").length; }
    out.reports = kinds; out.demo = /Demonstration only/.test(document.querySelector(".report").innerText);
    localStorage.setItem("taskiap.store.clear", "1"); localStorage.setItem("taskiap.workspace.project", "riverside-tower-site-offices"); return out; });
  ok(kcr.lanes === "Open,Done" && kcr.moved && kcr.added && kcr.events > 30 && kcr.due === "2027-04-28" && Object.values(kcr.reports).every(n => n >= 1) && kcr.reports.status >= 6 && kcr.demo,
    `board, calendar and reports: an action dragged to Done is done and a card added on the board kept; ${kcr.events} dated items on the calendar, one dragged to April 28; seven reports written (${Object.entries(kcr.reports).map(([k, n]) => k + " " + n).join(", ")} sections) ${JSON.stringify(kcr)}`);
  // the schedule is the plan: the Gantt draws every activity with its logic and baseline; the stair says what it is
  // waiting on (its RFIs, the requirements it fails, its on-hold order…) and rfi-002 says it holds the stair up; home
  // opens on the plan; a bar moved on the Gantt moves the activity and says so in its history
  await page.evaluate(() => { localStorage.setItem("taskiap.store.clear", "1"); localStorage.setItem("taskiap.workspace.project", "riverside-tower-site-offices"); location.hash = "#/schedule"; }); await page.reload(); await page.waitForSelector(".gantt2");
  const sch = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = {};
    // what holds work is procedure-07's answer: on a fresh browser, wait for it (a second or so)
    const SC = await import("../workspace/schedule.js"); for (let i = 0; i < 100 && !SC.holdsKnown(); i++) await sl(100); await sl(300);
    out.bars = document.querySelectorAll(".gantt2 .gbar, .gantt2 .gms").length; out.arrows = document.querySelectorAll(".gantt2 .glinks path[marker-end]").length; out.slips = [...document.querySelectorAll(".gantt2 .gslip")].map(s => s.textContent).join();
    location.hash = "#/schedule/activity-stair"; await sl(200); const d = document.querySelector("#drawer").innerText; out.waits = ["rfi-002", "rfi-004", "requirement-201", "commitment-04"].every(id => d.includes(id)) && /2 days later/.test(d);
    location.hash = "#/rfi/rfi-002"; await sl(200); out.holds = /Holding up 1 activity/.test(document.querySelector("#drawer").innerText);
    location.hash = "#/home"; await sl(200); out.plan = /The plan/.test(document.querySelector(".plan").innerText) && !!document.querySelector(".plan .gantt2.mini");
    const W = await import("../workspace/core.js"); W.updateMany("activity-power", { start: "2027-04-26", finish: "2027-05-01" }, "Moved later by 3 days on the Gantt"); await sl(100);
    out.moved = (await (await import("../engine/store.js")).kept("activities")).find(a => a.id === "activity-power").log.slice(-1)[0].what;
    localStorage.setItem("taskiap.store.clear", "1"); return out; });
  ok(sch.bars === 14 && sch.arrows >= 12 && sch.slips === "+3d,+2d,+2d" && sch.waits && sch.holds && sch.plan && /Moved later by 3 days/.test(sch.moved),
    `the schedule is the plan: ${sch.bars} activities on the Gantt with ${sch.arrows} links and their slips against the baseline (${sch.slips}); the stair lists what it waits on and rfi-002 says it holds the stair up; home opens on the plan; a bar moved is logged ${JSON.stringify(sch)}`);
  // the budget builder: Northshore's campus priced as trailers (what the budget carries) and as factory modules (what we
  // want), each line saying how; more people means more toilets (one per 15) and a bigger budget; a factor changed in
  // the library moves the estimate; the 32 offsite modules sit on the board by stage
  await page.evaluate(() => { localStorage.setItem("taskiap.store.clear", "1"); localStorage.setItem("taskiap.workspace.project", "northshore-office-campus"); location.hash = "#/budget"; }); await page.reload(); await page.waitForSelector(".bopt");
  const bud = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = {}, B = await import("../workspace/budget.js"), W = await import("../workspace/core.js");
    out.cards = [...document.querySelectorAll(".bopt h2")].map(h => h.textContent).join(" | "); out.how = document.querySelectorAll(".blines tbody tr").length;
    const base = { staff: 220, seats: 220, workers: 220, months: 84, start: "2027-07-12", need: "2027-09-01", place: "lake-shore", crew: "mixed", sewer: false, parking: 240, standard: true, stage: "design" };
    const a = B.price("trailers", { ...base }), b = B.price("trailers", { ...base, workers: 300 }), wash = o => o.lines.find(l => l.cat === "Washrooms").what;
    out.toilets = [wash(a), wash(b)]; out.more = b.total > a.total; out.winter = B.price("trailers", { ...base, start: "2027-12-06" }).days > a.days;
    W.update("factor-estimator-propane", "value", 2, "test"); await sl(50); out.propane = B.price("trailers", { ...base }).total > a.total;
    location.hash = "#/modules"; await sl(200); out.modules = document.querySelector(".toolbar .count").textContent; document.querySelector('[data-view="board"]').click(); await sl(150); out.lanes = [...document.querySelectorAll(".lane")].map(l => l.dataset.lane + " " + l.querySelectorAll(".card").length).join(", ");
    localStorage.setItem("taskiap.store.clear", "1"); localStorage.setItem("taskiap.workspace.project", "riverside-tower-site-offices"); return out; });
  ok(/Trailers/.test(bud.cards) && /factory modules/.test(bud.cards) && bud.how > 20 && /15 toilets for 220/.test(bud.toilets[0]) && /20 toilets for 300/.test(bud.toilets[1]) && bud.more && bud.winter && bud.propane && /32 of 32/.test(bud.modules) && /Shop drawings 24/.test(bud.lanes) && /Waiting on approval 8/.test(bud.lanes),
    `budget builder: ${bud.cards}, every line saying how (${bud.how}); ${bud.toilets.join(" → ")} as the crew grows; a winter start takes longer; a factor changed in the library moves the estimate; offsite modules on the board: ${bud.lanes} ${JSON.stringify(bud)}`);
  await page.goto(BASE + "#blank"); await page.waitForFunction(() => window.PIDE && PIDE.ready, null, { timeout: 60000 });

  // TaskIAP planning room: the room works out the warehouse's dates exactly as Xtrůd does; a phone joins, pulls a day
  // out and promises; the change comes back to Xtrůd, is listed, and is written into the Sprout as one undo step
  await page.goto(BASE + "#warehouse"); await page.waitForFunction(() => window.PIDE && PIDE.ready && PIDE.model && PIDE.schedule, null, { timeout: 60000 }); await page.waitForTimeout(800);
  const same = await page.evaluate(async () => { PIDE.gis.map = false; const C = await import("./plan-core.js"), pk = PIDE.planPacket(), r = C.cpm(pk.acts, pk.gates, pk.start, C.calendar(pk.week, pk.holidays));
    return { n: pk.acts.length, off: pk.acts.filter(a => r.rows.get(a.n).es !== a.es || r.rows.get(a.n).ef !== a.ef).map(a => a.n), crit: [...r.rows.values()].filter(x => x.critical).map(x => x.n).sort().join() }; });
  ok(same.n === 10 && !same.off.length, `planning room: its critical path gives the same dates as Xtrůd for all ${same.n} activities and milestones (critical: ${same.crit})`);
  const [roomPage] = await Promise.all([page.context().waitForEvent("page"), page.evaluate(() => PIDE.openPlanRoom())]);
  roomPage.on("pageerror", e => pageErrors.push("planning room: " + e.message));
  await roomPage.waitForFunction(() => window.TASKIAP && TASKIAP.host, null, { timeout: 15000 }); const roomCode = await roomPage.evaluate(() => TASKIAP.host.code);
  const [phonePage] = await Promise.all([page.context().waitForEvent("page"), roomPage.click("[data-h=local]")]); phonePage.on("pageerror", e => pageErrors.push("planning phone: " + e.message));
  await phonePage.waitForSelector("#pName"); if (!phonePage.url().includes("#room=" + roomCode)) pageErrors.push("planning phone opened the wrong room"); await phonePage.fill("#pName", "Sam"); await phonePage.click("#pGo"); await phonePage.waitForSelector('[data-crew="ironworkers"]'); await phonePage.click('[data-crew="ironworkers"]');
  await roomPage.click("[data-h=next]"); await phonePage.waitForSelector('[data-p=days][data-a="erect-steel"]'); await phonePage.click('[data-p=days][data-a="erect-steel"][data-v="14"]'); await phonePage.waitForTimeout(200);
  const loop = await phonePage.evaluate(async () => { TASKIAP.phone.send({ t: "set", act: "erect-steel", needs: ["cure", "walls-on"] }); await new Promise(r => setTimeout(r, 300)); return document.querySelector("#toast") ? document.querySelector("#toast").textContent : ""; });
  await roomPage.click("[data-h=next]"); await roomPage.click("[data-h=next]"); await phonePage.waitForSelector("[data-p=yes]"); await phonePage.click('[data-p=yes][data-a="erect-steel"]'); await phonePage.waitForTimeout(200);
  await roomPage.click("[data-h=next]"); await roomPage.waitForTimeout(300); const resultsShown = await roomPage.evaluate(() => document.querySelector(".stage").innerText);
  await roomPage.click("[data-h=send]"); await page.bringToFront(); await page.waitForSelector("#planBack", { timeout: 8000 });
  const listed = await page.evaluate(() => document.querySelector("#planBack").innerText); await page.click("#pbApply"); await page.waitForTimeout(600);
  const back = await page.evaluate(() => ({ line: PIDE.code.split("\n").find(l => /^\s*erect-steel : activity/.test(l)), note: /committed : "Sam"/.test(PIDE.code.split("\n").find(l => /^\s*erect-steel : activity/.test(l)) || "") && /: planning-session \["Room [A-Z]{4}", \d{4}-\d\d-\d\d, people : 1/.test(PIDE.code), undo: PIDE.undoDepth }));
  await page.evaluate(() => { PIDE.stepUndo(true); localStorage.removeItem("pide.code.warehouse"); for (const k of Object.keys(localStorage)) if (/^taskiap\.(room|promises|ppc)\.|^pide\.(planback|planlive|planlog)/.test(k)) localStorage.removeItem(k); }); await roomPage.close(); await phonePage.close(); await page.evaluate(() => document.querySelector("#planLive") && document.querySelector("#planLive").remove());
  ok(/loop/.test(loop) && /erect-steel days: 15 → 14/.test(listed) && /\["Area A", 14, after : \[cure, steel-delivered\]/.test(back.line) && back.note && back.undo >= 1 && /Committed/i.test(resultsShown) && !/Hand on heart|hero/i.test(resultsShown),
    `and back: a phone took erect-steel to 14 days (a loop it tried was refused), committed to it; Xtrůd listed the change and wrote it in (${back.line.trim().slice(0, 60)}…)`);

  // the room's clever parts, end to end: a constraint dated a week into the work holds it (and comes back as a real
  // engineering-package gate), an overlap comes back as starts-with, and Xtrůd's own scheduler then agrees with the
  // room on every date; the promise shows on the Gantt, and the next room for the model starts by asking if it was kept
  const [room2] = await Promise.all([page.context().waitForEvent("page"), page.evaluate(() => PIDE.openPlanRoom())]); room2.on("pageerror", e => pageErrors.push("planning room: " + e.message));
  await room2.waitForFunction(() => window.TASKIAP && TASKIAP.host, null, { timeout: 15000 });
  const [phone2] = await Promise.all([page.context().waitForEvent("page"), room2.click("[data-h=local]")]); phone2.on("pageerror", e => pageErrors.push("planning phone: " + e.message));
  await phone2.waitForSelector("#pName"); await phone2.fill("#pName", "Sam"); await phone2.click("#pGo"); await phone2.waitForSelector('[data-crew="ironworkers"]'); await phone2.click('[data-crew="ironworkers"]');
  await room2.click("[data-h=next]"); await phone2.waitForSelector('[data-p=days][data-a="erect-steel"]');
  const roomSaid = await phone2.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), S = TASKIAP.phone.state, es = S.cpm.rows["erect-steel"].es;
    TASKIAP.phone.send({ t: "constraint", act: "erect-steel", kind: "Drawings", owner: "General contractor", what: "Stamped shop drawings", by: es + 6 }); await sl(150);
    TASKIAP.phone.send({ t: "set", act: "walls-on", overlap: { "rafters-up": 4 } }); await sl(150);
    TASKIAP.phone.send({ t: "promise", act: "erect-steel", yes: true }); await sl(300); return { holds: !!document.querySelector(".holdbanner"), waiting: document.body.innerText.includes("Work after yours") }; });
  for (let i = 0; i < 3; i++) await room2.click("[data-h=next]");
  const roomPlan = await room2.evaluate(async () => { await new Promise(r => setTimeout(r, 600)); const w = TASKIAP.work(); return { rows: Object.fromEntries([...w.rows].map(([n, r]) => [n, [r.es, r.ef]])), chances: TASKIAP.chances, net: (TASKIAP.act("v-net"), await new Promise(r => setTimeout(r, 120)), document.querySelectorAll(".board.net .nb").length) }; });
  await room2.click("[data-h=send]"); await page.bringToFront(); await page.waitForSelector("#planBack", { timeout: 8000 }); await page.click("#pbApply"); await page.waitForTimeout(800);
  const agreed = await page.evaluate(rows => { const s = PIDE.schedule, off = s.rows.filter(r => rows[r.name] && (rows[r.name][0] !== r.start || rows[r.name][1] !== r.finish)).map(r => r.name); return { off, n: s.rows.filter(r => rows[r.name]).length, gate: /: engineering-package \["Stamped shop drawings", \d{4}-\d\d-\d\d\]/.test(PIDE.code), ss: PIDE.code.includes("starts-with [rafters-up, 4]"), promised: s.rows.find(r => r.name === "erect-steel").promised, gantt: (PIDE.toggleGantt(true), document.querySelector("#gantt").innerHTML.includes('class="prom"')) }; }, roomPlan.rows);
  await room2.close(); await phone2.close();
  const [room3] = await Promise.all([page.context().waitForEvent("page"), page.evaluate(() => PIDE.openPlanRoom())]); await room3.waitForFunction(() => window.TASKIAP && TASKIAP.host, null, { timeout: 15000 });
  const lookback = await room3.evaluate(() => ({ round: TASKIAP.host.round, list: (TASKIAP.host.lookback || { list: [] }).list.map(x => x.n) })); await room3.close();
  await page.evaluate(() => { PIDE.toggleGantt(false); PIDE.stepUndo(true); for (const k of Object.keys(localStorage)) if (/^taskiap\.(room|promises|ppc)\.|^pide\.(planback|planlive|planlog)/.test(k)) localStorage.removeItem(k); localStorage.removeItem("pide.code.warehouse"); });
  ok(!agreed.off.length && agreed.n === 10 && agreed.gate && agreed.ss && roomSaid.holds && roomSaid.waiting && roomPlan.chances && roomPlan.chances.made.handover >= 0 && roomPlan.net === 10,
    `the room's clever parts: a dated constraint came back as an engineering-package gate, the overlap as starts-with, and Xtrůd then agreed with the room on all ${agreed.n} dates; the phone showed it was on the critical path and the work after it; the network view drew ${roomPlan.net}; the chance of the handover ${Math.round((roomPlan.chances || { made: {} }).made.handover * 100)}%`);
  ok(agreed.promised === true && agreed.gantt && lookback.round === "lookback" && lookback.list.join() === "erect-steel", `the commitment is marked on the Gantt, and the next room for the model starts with a review of it (${lookback.list.join()})`);

  // owners: the warehouse is at the Planning phase with its checks met and nothing without an owner; walls-on is over
  // its owner's approval limit and the project manager approves it; approving Planning moves it to Construction;
  // QuickStart projects come with an owner for every piece of work
  const acc = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), orig = PIDE.code; PIDE.setScreen("owners"); await sl(500); document.querySelectorAll("#screenPane details").forEach(d => d.open = true); 
    const R = PIDE.accountNow(), pane = document.querySelector("#screenPane").innerText, gates = document.querySelectorAll("#screenPane .gate").length, owns = 10;
    PIDE.setCode(orig + '\ndecision-planning : decision ["Planning", "go", by : "sponsor", on : 2027-03-01]\n'); await sl(700); const R2 = PIDE.accountNow();
    const Q = await import("./quickstart.js"); PIDE.setCode(Q.projectSprout({ template: "bridge", start: "2027-04-05" })); await sl(800); const R3 = PIDE.accountNow();
    PIDE.setScreen("work"); localStorage.removeItem("pide.code.warehouse"); localStorage.removeItem("pide.code.blank"); PIDE.openDoc("warehouse"); await sl(800);
    return { at: R.stages[R.at].id, ready: R.stages[R.at].ready, missing: R.own.missing.length, items: R.own.items.length, gates, owns, signs: /walls-on\s+envelope foreman\s+\$281,\d{3}\s+\$50,000\s+project manager/.test(pane), at2: R2.stages[R2.at].id, qsMissing: R3.own.missing.length, qsItems: R3.own.items.length, qsAt: R3.stages[R3.at].id }; });
  ok(acc.at === "Planning" && acc.ready === 1 && acc.missing === 0 && acc.items === 14 && acc.gates === 5 && acc.owns === 10 && acc.signs && acc.at2 === "Construction",
    `owners: the warehouse is at Planning with its checks met and all ${acc.items} items owned; walls-on is over its owner's limit and goes to the project manager; approving Planning moves it to Construction`);
  ok(acc.qsMissing === 0 && acc.qsItems >= 7 && acc.qsAt === "Concept", `and a QuickStart bridge comes with an owner for all ${acc.qsItems} items, at Concept`);

  // the planning room's newer parts, on the demo with its handover pulled in so it is late: the assistant makes the date
  // (and undo and redo move between the two), Try it is discarded cleanly, spotlight, freeze, the board's extras, the
  // palette, a bold feature switched off, the due date carried back to Xtrůd, and a calendar file of commitments
  await page.goto(BASE + "plan.html#demo"); await page.waitForFunction(() => window.TASKIAP && TASKIAP.host, null, { timeout: 15000 });
  const room100 = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), H = TASKIAP.host, out = {}; for (const k of ["assistant", "gauge", "heat", "fist", "checkin", "takt", "cardReacts"]) TASKIAP.prefs.bold[k] = true; /* the bold features start off; this test switches them on */
    Object.assign(TASKIAP.prefs, { view: "time", group: "trade", ahead: false, zoom: 1, collapsed: {} }); const ms = H.packet.acts.find(a => a.n === "handover"); ms.dueWas = ms.due; ms.due = ms.es - 6; TASKIAP.act("next"); TASKIAP.act("next"); await sl(700);
    out.late = TASKIAP.work().milestones.find(m => m.n === "handover").late; out.assist = !!document.querySelector(".assist [data-h=applyassist]");
    TASKIAP.act("applyassist"); await sl(200); out.after = TASKIAP.work().milestones.find(m => m.n === "handover").late;
    TASKIAP.undo(); out.undone = TASKIAP.work().milestones.find(m => m.n === "handover").late; TASKIAP.redo(); out.redone = TASKIAP.work().milestones.find(m => m.n === "handover").late;
    TASKIAP.act("try"); H.acts.cure = { days: 20 }; TASKIAP.act("discard"); out.discarded = !H.acts.cure || H.acts.cure.days == null;
    TASKIAP.spotlight("erect-steel"); TASKIAP.act("lock"); await sl(700); out.spot = !!document.querySelector(".spot") && !!document.querySelector(".card.spot"); out.locked = !!document.querySelector(".lockbar"); TASKIAP.act("lock"); TASKIAP.act("unspot"); TASKIAP.prefs.bold.gauge = true; TASKIAP.act("fit"); await sl(900);   // the gauge is a bold feature, off until asked for   // the critical-path line is drawn after the cards glide in: on a busy machine, later than a frame
    out.board = { crit: document.querySelectorAll("svg.critline path").length, off: document.querySelectorAll(".offdays i").length, months: document.querySelectorAll(".axis .mo").length, ghost: document.querySelectorAll(".ghost").length, gauge: !!document.querySelector(".gauge") };
    TASKIAP.prefs.bold.gauge = false; TASKIAP.act("fit"); await sl(300); out.gaugeOff = !document.querySelector(".gauge"); TASKIAP.prefs.bold.gauge = true;
    TASKIAP.act("palette"); await sl(100); out.palette = document.querySelectorAll(".palitem").length; document.querySelector(".sheet").remove();
    out.due = TASKIAP.resultForXtrud().acts.handover && TASKIAP.resultForXtrud().acts.handover.due === ms.due;
    const S = await import("./plan-smart.js"); out.ics = /BEGIN:VEVENT[\s\S]*SUMMARY:erect-steel[\s\S]*END:VCALENDAR/.test(S.ics("Demo", [{ n: "erect-steel", c: "ironworkers", es: 20949, ef: 20966 }]));
    for (const k of Object.keys(localStorage)) if (k.startsWith("taskiap.room.")) localStorage.removeItem(k); return out; });
  ok(room100.late > 0 && room100.assist && room100.after === 0 && room100.undone === room100.late && room100.redone === 0 && room100.discarded && room100.spot && room100.locked,
    `planning room: the assistant made a ${room100.late}-day-late handover on time, undo and redo moved between the two, Try it discarded cleanly, spotlight and freeze showed`);
  ok(room100.board.crit > 0 && room100.board.off > 0 && room100.board.months > 0 && room100.board.ghost > 0 && room100.board.gauge && room100.gaugeOff && room100.palette > 30 && room100.due && room100.ics,
    `and the board drew the critical-path line, shaded weekends, months and where work came in; the gauge switched on and off; the palette has ${room100.palette} actions; the moved due date goes back to Xtrůd; and commitments make a calendar file${room100.board && room100.board.crit > 0 && room100.due && room100.ics ? "" : " " + JSON.stringify(room100)}`);
  await page.goto(BASE + "#blank"); await page.waitForFunction(() => window.PIDE && PIDE.ready, null, { timeout: 60000 });

  // the planning room's engine at its edges: a start-to-finish link gives its predecessor the float Xtrůd gives it; a
  // loop is named by the work in it; a long chain doesn't run out of stack; a milestone due on a Saturday and met on
  // the Monday is late; no working days, a long shutdown, a duration that isn't a number and an empty plan give dates,
  // not NaN; estimates given out of order still draw; free float measures FF links; a plan with no baseline has no
  // variance; and calendar files fold long lines and keep one UID for a piece of work whose dates move
  const edges = await page.evaluate(async () => { const C = await import("./plan-core.js"), S = await import("./plan-smart.js"), mon = C.isoDay("2027-03-01"), cal = C.calendar(5, []), out = {};
    out.sf = C.cpm([{ n: "a", d: 3, l: [] }, { n: "b", d: 5, l: [["a", "SF", 2]] }, { n: "c", d: 20, l: [["b"]] }], [], mon, cal).rows.get("a").float;
    try { C.cpm([{ n: "w", d: 1, l: [["x"]] }, { n: "x", d: 1, l: [["z"]] }, { n: "y", d: 1, l: [["x"]] }, { n: "z", d: 1, l: [["y"]] }], [], mon, cal); } catch (e) { out.loop = e.message; }
    out.chain = cal.between(mon, C.cpm(Array.from({ length: 20000 }, (_, i) => ({ n: "t" + i, d: 1, l: i ? [["t" + (i - 1)]] : [] })), [], mon, cal).finish);
    out.weekend = C.cpm([{ n: "w", d: 5, l: [] }, { n: "m", m: true, due: mon + 5, l: [["w"]] }], [], mon, cal).milestones[0].late;
    out.week0 = C.calendar(0).works(mon) && !C.calendar(0).works(mon + 5); out.shutdown = C.dayISO(C.calendar(5, Array.from({ length: 900 }, (_, i) => mon + i)).next(mon));
    out.nan = C.dayISO(C.cpm([{ n: "q", d: "x", l: [] }], [], mon, cal).finish); out.empty = C.cpm([], [], mon, cal).finish === mon;
    out.tri = Number.isFinite(C.chances([{ n: "a", d: 5, f: 8, s: 3, l: [] }], [], mon, cal, 50).p80);
    const ff = [{ n: "a", d: 3, l: [] }, { n: "b", d: 5, l: [["a", "FF", 0]] }]; out.ff = S.freeFloat(ff, C.cpm(ff, [], mon, cal).rows, cal, "a");
    out.variance = S.variance({ acts: [{ n: "a", d: 3, l: [] }] }, C.cpm([{ n: "a", d: 3, l: [] }], [], mon, cal), cal).finish;
    const one = es => S.ics("A long title for a warehouse in the north end of town, phase two of three", [{ n: "erect-steel", c: "ironworkers", es, ef: es + 9, note: "x".repeat(150) }]), t = one(mon), uid = x => /UID:(.*)/.exec(x)[1];
    out.ics = t.split("\r\n").every(l => new TextEncoder().encode(l).length <= 75) && /\r\n /.test(t) && uid(t) === uid(one(mon + 7));
    return out; });
  ok(edges.sf === 2 && edges.loop === "x waits for itself (a loop through x → z → y → x)" && edges.chain === 19999 && edges.weekend === 1 && edges.week0 && edges.shutdown === "2029-08-17" && edges.nan === "2027-03-01" && edges.empty && edges.tri && edges.ff === 2 && edges.variance === 0 && edges.ics,
    `planning room's engine at its edges: start-to-finish float, loops named, a 20,000-piece chain, weekend due dates, empty and broken calendars, free float on FF links, folded calendar files ${JSON.stringify(edges)}`);

  // a phone throws a sticky note onto the wall: a few words, days, its own trade, after a piece of work already there;
  // the room makes it a piece of work, the phone shows it as a note in its trade's colour, and it moves a week later.
  // Notes that aren't right (no words, a later version, days that aren't a number, a trade not in the plan, after
  // something not on the wall) are ignored, and one sent twice (a resend over a flaky link) is added once. Messages a
  // phone sends with the wrong shapes change nothing
  { const nctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); await nctx.route("https://ntfy.sh/**", r => r.fulfill({ status: 200, contentType: "application/x-ndjson", body: "" }));
    const room = await nctx.newPage(); room.on("pageerror", e => pageErrors.push("planning room (notes): " + e.message)); await room.setViewportSize({ width: 1440, height: 900 });
    await room.goto(BASE + "plan.html#demo"); await room.waitForFunction(() => window.TASKIAP && TASKIAP.host, null, { timeout: 15000 }); const code = await room.evaluate(() => TASKIAP.host.code);
    const ph = await nctx.newPage(); ph.on("pageerror", e => pageErrors.push("planning phone (notes): " + e.message));
    await ph.goto(BASE + "plan.html#room=" + code); await ph.fill("#pName", "Noa"); await ph.click("#pGo"); await ph.waitForSelector('[data-crew="ironworkers"]', { timeout: 8000 }); await ph.click('[data-crew="ironworkers"]');
    await room.evaluate(() => TASKIAP.nextRound()); await ph.waitForSelector("[data-p=nopen]", { timeout: 8000 });
    await ph.click("[data-p=nopen]"); await ph.fill("#nText", "Weld the canopy brackets"); await ph.click('[data-p=ndays][data-v="4"]'); await ph.click('[data-p=nafter][data-n="erect-steel"]'); await ph.click("[data-p=nsend]");
    await room.waitForFunction(() => TASKIAP.host.packet.acts.some(a => a.sticky), null, { timeout: 8000 });
    const note = await room.evaluate(() => { const a = TASKIAP.host.packet.acts.find(x => x.sticky), w = TASKIAP.work(); return { n: a.n, t: a.t, d: a.d, c: a.c, after: ((TASKIAP.host.acts[a.n] || {}).needs || a.l.map(x => x[0])).join(), es: w.rows.get(a.n).es, steel: w.rows.get("erect-steel").ef }; });
    await ph.waitForFunction(n => document.querySelector(`.act.note [data-p=detail][data-a="${n}"]`) && !document.querySelector(".act.note.pending"), note.n, { timeout: 8000 });
    const simple = await ph.evaluate(n => !document.querySelector(`[data-p=week][data-a="${n}"]`) && !!document.querySelector(`[data-p=days][data-a="${n}"]`), note.n);   // a note shows its days; the rest is a tap deeper
    await ph.click(`[data-p=detail][data-a="${note.n}"]`);
    const card = await ph.evaluate(() => { const c = [...document.querySelectorAll(".act.note")].find(x => /Weld the canopy brackets/.test(x.innerText)); return c && { tc: c.style.getPropertyValue("--tc"), live: !!document.querySelector(".conn.live") }; });
    await ph.click(`[data-p=week][data-a="${note.n}"][data-v="1"]`); await room.waitForTimeout(500); const later = await room.evaluate(n => TASKIAP.work().rows.get(n).es, note.n);
    const before = await room.evaluate(() => TASKIAP.host.packet.acts.length);
    await ph.evaluate(() => { const s = TASKIAP.phone.send; for (const m of [{ text: "", days: 3 }, { v: 2, text: "later kind", days: 3 }, { text: "x", days: "many" }, { text: "x", days: 2, crew: "pirates" }, { text: "x", days: 2, after: "nowhere" }, { text: "x", days: 2, id: "a" }, { text: "x", days: 2, id: null }, { text: "Once only", days: 2, id: "once1" }, { text: "Once only", days: 2, id: "once1" }]) s({ t: "note", v: 1, id: "bad" + Math.random().toString(36).slice(2, 8), ...m });
      s({ t: "set", act: "erect-steel", days: "abc" }); s({ t: "set", act: "cure", needs: "cure" }); s({ t: "checkin", v: "x" }); s({ t: "pick", crew: "<b>no such trade</b>" }); s({ t: "constraint", act: "cure", what: "   " }); });
    await room.waitForTimeout(600);
    const after = await room.evaluate(() => ({ added: TASKIAP.host.packet.acts.filter(a => a.sticky).map(a => a.t), steel: (TASKIAP.host.acts["erect-steel"] || {}).days, cure: TASKIAP.host.acts.cure || null, crew: Object.values(TASKIAP.host.players)[0].crew, checkin: Object.keys(TASKIAP.host.checkin).length }));
    ok(note.t === "Weld the canopy brackets" && note.d === 4 && note.c === "ironworkers" && note.after === "erect-steel" && note.es > note.steel && card && card.tc && card.live && simple && later > note.es,
      `planning room: a phone's sticky note went on the wall as ${note.n} (4 days, ironworkers, after erect-steel), showed as a note in its trade's colour with its details a tap deeper, and moved a week later (${note.es} → ${later})`);
    ok(await room.evaluate(n => TASKIAP.host.packet.acts.length, null) - before === 1 && after.added.join() === "Weld the canopy brackets,Once only" && after.steel == null && !after.cure && after.crew === "ironworkers" && !after.checkin,
      `and notes that weren't right were ignored, one sent twice was added once, and messages of the wrong shape changed nothing ${JSON.stringify(after)}`);
    await nctx.close(); }

  // the room's screen in blocks: the layout rules (plan-layout.js), then the room drawn under a few of them
  await page.goto(BASE + "plan.html#demo"); await page.waitForFunction(() => window.TASKIAP && TASKIAP.host, null, { timeout: 15000 });
  const lay = await page.evaluate(async () => { const L = await import("./plan-layout.js"), sl = ms => new Promise(r => setTimeout(r, ms)), out = {};
    const std = L.preset("standard"), all = [...std.main, ...std.side, ...std.hidden].sort().join();
    out.whole = all === L.BLOCKS.map(b => b.id).sort().join() && Object.keys(L.PRESETS).every(k => { const p = L.preset(k); return [...p.main, ...p.side, ...p.hidden].length === L.BLOCKS.length; });
    out.needKept = L.areaOf(L.hide(std, "next"), "next") === "side" && L.areaOf(L.place(std, "board", "side"), "board") === "main";
    const moved = L.place(L.nudge(std, "checks", -1), "people", "main", "crews"); out.moved = moved.main.indexOf("people") === moved.main.indexOf("crews") - 1 && moved.side.indexOf("checks") < std.side.indexOf("checks") && moved.preset === "custom";
    const fixed = L.normalize({ v: 1, main: ["board", "board", "nonsense"], side: ["checks"], hidden: ["next"], sideW: 9999, tools: [] }); out.fixed = fixed.main.filter(x => x === "board").length === 1 && !fixed.main.includes("nonsense") && fixed.side.includes("next") && fixed.side.includes("join") && fixed.sideW === 560 && fixed.tools.includes("layout");
    const text = L.encode(moved), back = L.decode(text); out.shared = /^TASKIAP-LAYOUT:/.test(text) && JSON.stringify(back.main) === JSON.stringify(moved.main) && L.decode("hello") === null;
    const H = TASKIAP.host; TASKIAP.act("preset-wall"); await sl(400);
    out.wall = { code: !!document.querySelector(".bigcodebox"), join: !document.querySelector(".side .join"), verdict: !!document.querySelector(".bigverdict"), tools: document.querySelectorAll("header .tools button").length };
    TASKIAP.act("preset-left"); await sl(400); const sr = document.querySelector(".side").getBoundingClientRect(), mr = document.querySelector(".stage").getBoundingClientRect(); out.left = sr.right <= mr.left + 1;
    TASKIAP.act("preset-standard"); TASKIAP.act("layout"); await sl(400); out.edit = document.querySelectorAll(".blk.edit .blkbar").length; document.querySelector('[data-blk=feed] [data-lay=hide]').click(); await sl(300); out.hid = TASKIAP.prefs.layout.hidden.includes("feed") && !!document.querySelector('[data-lay-show=feed]');
    TASKIAP.act("layout"); TASKIAP.act("preset-standard"); await sl(300); out.back = !document.querySelector(".blk.edit") && !!document.querySelector(".side .next");
    return out; });
  ok(lay.whole && lay.needKept && lay.moved && lay.fixed && lay.shared,
    "layouts: every preset places every block once; the board and Next can't be hidden or put where they don't go; moves and drags land in order; a broken layout is mended; a layout goes to text and back");
  ok(lay.wall.code && lay.wall.join && lay.wall.verdict && lay.wall.tools === 2 && lay.left && lay.edit > 12 && lay.hid && lay.back,
    `and on the screen: Wall screen shows the big code and verdict with two header buttons, the panel goes left, arranging gives each block a bar (${lay.edit}), a block hidden from its bar can come back, and Standard is standard again`);
  await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith("taskiap.room.")) localStorage.removeItem(k); }); await page.goto(BASE + "#blank"); await page.waitForFunction(() => window.PIDE && PIDE.ready, null, { timeout: 60000 });
  // the wall: the room opens on sticky notes. A note dragged two weeks on moves the plan (it starts no earlier than that
  // week); one dragged before what it waits for snaps back and says what holds it; a string drawn from one note's dot to
  // another links them; a note thrown up (by + Note, and by a phone's { t: "note" }) is work the plan, undo and the
  // Sprout all see
  await page.goto(BASE + "plan.html#demo"); await page.waitForFunction(() => window.TASKIAP && TASKIAP.host, null, { timeout: 15000 });
  await page.evaluate(() => { Object.assign(TASKIAP.prefs, { view: "wall", group: "trade", zoom: 1, ahead: false, collapsed: {} }); TASKIAP.act("next"); TASKIAP.act("next"); }); await page.waitForTimeout(700);
  const wl = {}; wl.first = await page.evaluate(() => !!document.querySelector(".board.wall .note[data-card=excavate]") && document.querySelectorAll(".board.wall .note.ms").length === 2 && !!document.querySelector(".board.wall svg.strings path"));
  const nbox = n => page.locator(`.board.wall .note[data-card="${n}"]`).boundingBox(), esOf = n => page.evaluate(n => TASKIAP.work().rows.get(n).es, n), CWall = await page.evaluate(() => document.querySelector(".whead .wk").offsetWidth);
  const dragTo = async (x0, y0, x1, y1) => { await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move(x0 + 8, y0 + 1, { steps: 2 }); await page.mouse.move(x1, y1, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(350); };
  let bx = await nbox("slab-pour"); const sp0 = await esOf("slab-pour"), cu0 = await esOf("cure"); await dragTo(bx.x + 40, bx.y + 20, bx.x + 40 + 2 * CWall, bx.y + 20);
  wl.later = { by: await esOf("slab-pour") - sp0, cure: await esOf("cure") - cu0, nb: await page.evaluate(() => TASKIAP.host.acts["slab-pour"].nb), undo: await page.evaluate(() => TASKIAP.host.undo.length) };
  bx = await nbox("cure"); const cu1 = await esOf("cure"); await dragTo(bx.x + 40, bx.y + 20, bx.x + 40 - 3 * CWall, bx.y + 20);
  wl.held = { same: await esOf("cure") === cu1, tag: await page.evaluate(() => (document.querySelector('.note[data-card="cure"] .waits') || {}).textContent || ""), nb: await page.evaluate(() => TASKIAP.host.acts.cure && TASKIAP.host.acts.cure.nb) };
  const dot = await page.locator('.note[data-card="excavate"] .dot2').boundingBox(), cure = await nbox("cure"); await dragTo(dot.x + 9, dot.y + 9, cure.x + 30, cure.y + 30);
  wl.linked = await page.evaluate(() => { const a = TASKIAP.work(), c = TASKIAP.host.acts.cure; return (c.needs || []).join() === "slab-pour,excavate" && !a.error; });
  await page.click("[data-h=addnote]"); await page.waitForSelector(".noteedit"); await page.fill(".noteedit [data-ne=text]", "Pour footings"); await page.fill(".noteedit [data-ne=days]", "4"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => !!document.querySelector('.board.wall .note.added[data-card="pour-footings"]'), null, { timeout: 5000 }).catch(() => {});
  wl.added = await page.evaluate(() => { const H = TASKIAP.host, w = TASKIAP.work(), r = w.rows.get("pour-footings"); return !!H.acts["pour-footings"] && H.acts["pour-footings"].added && r && r.d === 4 && H.packet.acts.some(a => a.n === "pour-footings") && !!document.querySelector('.board.wall .note.added[data-card="pour-footings"]'); });
  wl.loop = await page.evaluate(() => { TASKIAP.linkNotes("pour-footings", "excavate"); return TASKIAP.linkNotes("handover", "pour-footings") === false && !TASKIAP.work().error; });
  wl.phone = await page.evaluate(async () => { TASKIAP.hostGot({ pid: "ph1", t: "hello", name: "Ana" }); TASKIAP.hostGot({ pid: "ph1", t: "pick", crew: "cladders" }); TASKIAP.hostGot({ pid: "ph1", t: "note", text: "Flashing", days: 3 }); for (let i = 0; i < 50 && !TASKIAP.host.packet.acts.some(x => x.n === "flashing"); i++) await new Promise(r => setTimeout(r, 100));
    const a = TASKIAP.host.packet.acts.find(x => x.n === "flashing"); return !!a && a.c === "cladders" && TASKIAP.work().rows.get("flashing").d === 3 && /flashing : activity \["", 3, crew : "cladders"\]/.test(TASKIAP.sproutText()) && /pour-footings : activity/.test(TASKIAP.sproutText()) && /slab-pour-changes : \[not-before : /.test(TASKIAP.sproutText()); });
  wl.undoLen = await page.evaluate(() => TASKIAP.host.undo.length); await page.evaluate(() => TASKIAP.undo()); await page.waitForFunction(() => !TASKIAP.host.packet.acts.some(a => a.n === "flashing"), null, { timeout: 5000 }).catch(() => {});
  wl.undone = await page.evaluate(() => !TASKIAP.host.acts.flashing && !TASKIAP.host.packet.acts.some(a => a.n === "flashing")); wl.why = await page.evaluate(() => ({ acts: !!TASKIAP.host.acts.flashing, packet: TASKIAP.host.packet.acts.some(a => a.n === "flashing"), dom: !!document.querySelector('.note[data-card="flashing"]'), undo: TASKIAP.host.undo.length, last: TASKIAP.host.log.slice(-2).map(l => l.slice(1).join(" ")), vis: document.visibilityState }));
  ok(wl.first && wl.later.by >= 10 && wl.later.cure >= 10 && wl.later.nb != null && wl.later.undo > 0 && wl.held.same && /waits for slab.pour/i.test(wl.held.tag) && wl.held.nb == null && wl.linked,
    `the wall: notes on weeks and lanes, milestones and strings; slab-pour dragged two weeks on moved ${wl.later.by} days and cure with it; cure dragged before slab-pour stayed and said "${wl.held.tag}"; a string from excavate's dot made cure wait for it`);
  ok(wl.added && wl.loop && wl.phone && wl.undone, `and a note thrown up with + Note is work of 4 days on the plan; a loop through it is refused; a phone's note lands in its trade's lane; the Sprout has both as activities and the move as not-before; undo takes a note back off ${JSON.stringify({ added: wl.added, loop: wl.loop, phone: wl.phone, undone: wl.undone, before: wl.undoLen, why: wl.why })}`);
  // the host screen's smaller rules: the last round stays the last, a pause stops the clock, R toggles the replay, the
  // palette finds every word, Escape closes one sheet, a layout wrapped by email still reads, lights off keeps sheets readable
  const hp = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), H = TASKIAP.host, o = {}, L = await import("./plan-layout.js");
    TASKIAP.act("timer"); TASKIAP.act("pause"); o.paused = H.timer === null && H.timerLeft > 170000; await sl(300); TASKIAP.act("pause"); o.resumed = H.timer - Date.now() > 170000 && !H.timerLeft;
    TASKIAP.startReplay(); TASKIAP.startReplay(); await sl(80); o.stopped = !document.querySelector(".replaybar");
    TASKIAP.act("palette"); await sl(50); const inp = document.querySelector(".pal"); inp.value = "lay set"; inp.dispatchEvent(new Event("input")); o.pal = [...document.querySelectorAll(".palitem")].map(x => x.textContent).join() === "Layout settings…"; inp.value = "qqqq"; inp.dispatchEvent(new Event("input")); o.empty = !!document.querySelector(".palempty"); document.querySelector(".sheet").remove();
    TASKIAP.act("keys"); TASKIAP.act("bold"); await sl(50); document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); o.oneClosed = document.querySelectorAll(".sheet").length === 1;
    TASKIAP.act("dark"); await sl(50); o.darkSheet = getComputedStyle(document.querySelector(".sheet .in")).backgroundColor !== "rgb(255, 255, 255)"; document.querySelectorAll(".sheet").forEach(s => s.remove()); TASKIAP.act("dark");
    const t = L.encode(L.preset("wall")); o.wrapped = !!L.decode(t.slice(0, 20) + "\n  " + t.slice(20));
    H.round = "done"; const rs = H.roundStart; TASKIAP.nextRound(1); o.last = H.round === "done" && H.roundStart === rs;
    for (const k of Object.keys(localStorage)) if (k.startsWith("taskiap.room.")) localStorage.removeItem(k); return o; });
  ok(Object.values(hp).every(Boolean), `the host screen: a pause stops the clock and gives it back, R stops a replay, "lay set" finds Layout settings and nonsense says so, Escape closes one sheet, lights off keeps sheets readable, a wrapped layout still loads, Next on the last round does nothing ${JSON.stringify(hp)}`);
  await page.evaluate(() => { TASKIAP.prefs.view = "time"; localStorage.setItem("taskiap.prefs", JSON.stringify(TASKIAP.prefs)); }); await page.goto(BASE + "#blank"); await page.waitForFunction(() => window.PIDE && PIDE.ready, null, { timeout: 60000 });
  // planning alone: no join code in the way (only asked for), every card with a short and long (assumed where the plan
  // has none), the card's own editor setting them, and the range going back to Xtrůd as fastest and slowest
  await page.goto(BASE + "plan.html#demo"); await page.waitForFunction(() => window.TASKIAP && TASKIAP.host, null, { timeout: 15000 });
  const solo = await page.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), out = {};
    for (const k of Object.keys(localStorage)) if (k.startsWith("taskiap.room.")) localStorage.removeItem(k);
    TASKIAP.prefs.layout = null; TASKIAP.prefs.view = "wall"; TASKIAP.act("fit"); await sl(400);
    out.qr = document.querySelectorAll(".host svg.qr").length; out.solo = !!document.querySelector(".solo");
    const notes = [...document.querySelectorAll(".board.wall .note:not(.ms)")]; out.ranged = notes.length > 0 && notes.every(n => /\d+–\d+/.test(n.innerText)); out.assumed = notes.some(n => n.querySelector(".rng.assumed"));   // assumed ranges are drawn lighter, not marked with a "?"
    TASKIAP.noteEdit("walls-on"); await sl(100); out.quick = !!document.querySelector(".noteedit [data-ne=fast]"); document.querySelector("[data-ne=more]").click(); await sl(200);
    const sh = document.querySelector(".sheet"); sh.querySelector('[data-e="fast"]').value = "10"; sh.querySelector('[data-e="slow"]').value = "20"; sh.querySelector('[data-x="saveDays"]').click(); await sl(300);
    out.set = TASKIAP.host.acts["walls-on"]; out.shown = document.querySelector('.board.wall [data-card="walls-on"] .rng').textContent;
    const C = await import("./plan-core.js"); out.back = C.applyBack('w : assembly "W"\n  walls-on : activity ["Area B", 12, crew : "cladders"]\n', { acts: { "walls-on": { fast: 10, slow: 20 } } }, { acts: [{ n: "walls-on", d: 12, f: null, s: null, l: [] }] });
    for (const k of Object.keys(localStorage)) if (k.startsWith("taskiap.room.")) localStorage.removeItem(k); return out; });
  ok(!solo.qr && solo.solo && solo.quick && solo.ranged && solo.assumed && solo.set.fast === 10 && solo.set.slow === 20 && solo.shown === "10–20" && /fastest : 10/.test(JSON.stringify(solo.back)) && /slowest : 20/.test(JSON.stringify(solo.back)),
    `planning alone: no join code on the screen until asked for; every card shows its short and long (assumed ones marked); the card's editor set walls-on to ${solo.shown}, and it goes back to Xtrůd as fastest and slowest`);

  // joining on the same Wi-Fi: offline/relay.py serves the room; one phone connects directly (WebRTC, signalled through
  // the relay's mailbox) and one whose browser has no WebRTC falls back to the relay carrying the room's messages
  { const { spawn } = require("child_process"), port = 8651 + Math.floor(Math.random() * 300), relay = spawn("python3", [path.resolve(__dirname, "../offline/relay.py"), String(port)], { stdio: "ignore" });
    let lan = null;
    try { await new Promise(r => setTimeout(r, 900)); const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), host = await ctx.newPage(); host.on("pageerror", e => pageErrors.push("relay host: " + e.message));
      await host.goto(`http://localhost:${port}/parametricIDE/plan.html#demo`); await host.waitForFunction(() => window.TASKIAP && TASKIAP.host, null, { timeout: 20000 }); await host.waitForTimeout(1200);
      const link = await host.evaluate(() => TASKIAP.joinLink && TASKIAP.joinLink()), phone = async (name, crew, noRTC) => { const c = await browser.newContext({ viewport: { width: 390, height: 844 } }); if (noRTC) await c.addInitScript(() => { window.RTCPeerConnection = function () { throw new Error("blocked"); }; });
        const p = await c.newPage(); p.on("pageerror", e => pageErrors.push("relay phone: " + e.message)); await p.goto(link); await p.waitForSelector("#pName", { timeout: 20000 }); await p.fill("#pName", name); await p.click("#pGo"); await p.waitForSelector(`[data-crew="${crew}"]`, { timeout: 15000 }); await p.click(`[data-crew="${crew}"]`); return p; };
      const p1 = await phone("Wi", "ironworkers", false), p2 = await phone("Rel", "cladders", true); await host.waitForTimeout(900);
      const vias = Object.values(await host.evaluate(() => TASKIAP.host.players)).map(x => x.via);
      await host.click("[data-h=next]"); await p2.waitForSelector('[data-p=days][data-a="walls-on"][data-v="13"]', { timeout: 10000 }); await p2.click('[data-p=days][data-a="walls-on"][data-v="13"]'); await host.waitForTimeout(1200);
      lan = { link, vias, days: await host.evaluate(() => (TASKIAP.host.acts["walls-on"] || {}).days), v1: await p1.evaluate(() => TASKIAP.phone.via), v2: await p2.evaluate(() => TASKIAP.phone.via) }; await ctx.close();
    } catch (e) { lan = { error: String(e.message || e).slice(0, 200) }; } finally { relay.kill(); }
    ok(lan && /^http:\/\/[\d.]+:\d+\/parametricIDE\/plan\.html#q=/.test(lan.link || "") && lan.days === 13 && /relay/.test(lan.v2 || "") && lan.vias.length === 2,
      `planning room on the same Wi-Fi: the join link points at this computer's network address; two phones joined (${JSON.stringify(lan && lan.vias)}), the one without WebRTC through the relay, and its change reached the screen ${JSON.stringify(lan)}`); }

  // the site to take away: the download page builds the main site as one HTML file from the live files; opened from
  // file:// with the network blocked, CORE (records, an edit kept across a reload, search), Xtrůd, the planning room,
  // PULSE and the field notes (their links followed inside the file) work, with no page errors
  { const fs = require("fs"), root = path.resolve(__dirname, ".."), m = JSON.parse(fs.readFileSync(path.join(root, "offline/manifest.json"), "utf8"));
    ok(m.files.every(f => fs.existsSync(path.join(root, f))) && ["workspace/index.html", "engine/vendor/sqlite/sqlite3.wasm", "parametricIDE/plan.html", "pulse/index.html", "all.html", "journal-search.json"].every(f => m.files.includes(f)) && !m.files.some(f => /^(fizz-jar|ace|silvereye|mercenary|2026experiments|experiments)\//.test(f)),
      `offline: the single file's list (${m.files.length} files) has the apps, SQLite and the field notes, and none of the experiments (if a file is missing: node tools/offline/build.mjs)`);
    await page.goto(BASE + "../download.html"); await page.waitForFunction(() => window.TASKIAP_BUILD, null, { timeout: 15000 });
    const file = path.join(require("os").tmpdir(), `TaskIAP-test-${process.pid}.html`); fs.writeFileSync(file, await page.evaluate(async () => (await TASKIAP_BUILD()).text()));
    const fctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), fp = await fctx.newPage(), net = [], errs = [], f = { mb: +(fs.statSync(file).size / 1e6).toFixed(2) };
    await fctx.route(/^(https?|wss?):/, r => { net.push(r.request().url()); r.abort(); });
    fp.on("pageerror", e => errs.push(e.message)); fp.on("console", c => { if (c.type() === "error") errs.push(c.text()); });
    const open = async (q, ready) => { await fp.goto("file://" + file + q); await fp.waitForFunction(ready, null, { timeout: 60000 }); };
    try {
      await open("", () => /TaskIAP from a file/.test(document.body.textContent) && document.body.dataset.idle === "1" && document.querySelectorAll("#app a").length > 5); f.home = await fp.title();   // (the file opens on the project home, as the site does; 1.0 opens by its address)
      await open("?open=workspace/index.html#/home", () => document.querySelector(".nopersist"));
      Object.assign(f, await fp.evaluate(async () => { const sl = ms => new Promise(r => setTimeout(r, ms)), c = await import(TASKIAP_ROOT + "workspace/core.js"), S = await import(TASKIAP_ROOT + "engine/store.js");
        const out = { records: Object.values(c.db).filter(Array.isArray).reduce((t, l) => t + l.length, 0), lasting: S.lasting, why: S.why };
        c.db.actions[0].title = "Edited in the file"; c.persist(); await S.idle();
        const snap = () => new Promise(ok => { const o = indexedDB.open("taskiap.store"); o.onerror = () => ok(false); o.onsuccess = () => { const q = o.result.transaction("snap").objectStore("snap").get("core.db"); q.onsuccess = () => { o.result.close(); ok(!!q.result && new TextDecoder("latin1").decode(q.result).includes("Edited in the file")); }; }; });
        for (let i = 0; i < 100 && !out.saved; i++) { await sl(100); out.saved = await snap(); }
        document.querySelector("#search").click(); await sl(50); const q = document.querySelector(".pal input"); q.value = "tiebacks"; q.dispatchEvent(new Event("input")); await sl(300);
        out.found = [...document.querySelectorAll(".pal .pi b")].map(b => b.textContent).join(" | "); document.querySelector(".modal").remove(); return out; }));
      await fp.reload(); await fp.waitForSelector(".nopersist", { timeout: 60000 }); f.after = await fp.evaluate(async () => (await import(TASKIAP_ROOT + "workspace/core.js")).db.actions[0].title);
      await open("?open=parametricIDE/index.html#compound", () => window.PIDE && PIDE.ready && PIDE.model && PIDE.model.parts.length > 3); f.xtrud = await fp.evaluate(() => PIDE.model.parts.length);
      await open("?open=parametricIDE/plan.html#demo", () => window.TASKIAP && TASKIAP.host); f.plan = await fp.title();
      await open("?open=pulse/index.html", () => document.documentElement.dataset.ready !== undefined); f.pulse = await fp.title();
      await open("?open=all.html", () => document.querySelector("a[href*='notes/']")); await Promise.all([fp.waitForNavigation(), fp.click("main a[href*='notes/']")]);
      await fp.waitForFunction(() => document.querySelector("h1")); f.note = await fp.evaluate(() => [new URLSearchParams(location.search).get("open"), document.querySelector("h1").textContent.slice(0, 40)]);
    } catch (e) { f.error = String(e.message || e).slice(0, 300); }
    // 2.0 in the same file: the site's entry, index.html, sends to the project home inside it; the host runs (in a hidden frame: a worker of
    // modules can't start from a file) over SQLite in memory, the banner says so; the project home, a register and RFIs
    // draw, an RFI raised is there after a reload (the copy saved in the browser)
    const g = {}, idle = () => fp.waitForFunction(() => document.body.dataset.idle === "1" && document.querySelectorAll("#app a").length > 5, null, { timeout: 60000 });
    const gviews = () => fp.evaluate(() => +document.body.dataset.views || 0), gafter = n => fp.waitForFunction(n => +document.body.dataset.views > n && document.body.dataset.idle === "1", n, { timeout: 30000 });
    try {
      await fp.goto("file://" + file + "?open=index.html"); await fp.waitForURL(u => !/open=index/.test(u), { timeout: 60000 }); await idle();
      g.home = await fp.evaluate(() => [document.baseURI.slice(TASKIAP_ROOT.length).split("?")[0], new URLSearchParams(location.search).get("open"), document.querySelectorAll("#app a").length]);
      await open("?open=2/apps/app.html&name=risks", () => document.body.dataset.idle === "1" && /\d+ open/.test(document.querySelector("#app").innerText)); g.risks = await fp.evaluate(() => document.querySelector("#app").innerText.match(/(\d+) open/)[0]);
      await open("?open=2/apps/app.html&name=rfi", () => document.body.dataset.idle === "1" && document.querySelectorAll(".box").length > 3);
      let n = await gviews(); await fp.click("button:text-is('Add')"); await gafter(n);
      await fp.fill("input[aria-label=Subject]", "Raised in the file"); await fp.fill("input[aria-label=Question]", "Which nosing profile?"); await fp.fill("input[placeholder$='(DDMMMYYYY)']", "2027-04-26");
      n = await gviews(); await fp.click("button:text-is('Raise')"); await gafter(n); g.banner = await fp.evaluate(() => { const b = document.querySelector("#banner"); return !b.hidden && b.textContent; }); await fp.waitForTimeout(1500);   // (the copy is saved a second after a write)
      await fp.reload(); await fp.waitForFunction(() => document.body.dataset.idle === "1" && document.querySelectorAll(".box").length > 3, null, { timeout: 60000 });
      g.kept = await fp.evaluate(() => /Raised in the file/.test(document.body.innerText));
      await open("?open=2/apps/index.html", () => document.querySelectorAll("#apps a").length > 10); g.list = await fp.evaluate(() => document.querySelectorAll("#apps a, #registers a").length);
    } catch (e) { g.error = String(e.message || e).slice(0, 300); }
    ok(!g.error && g.home[0] === "2/apps/home.html" && !g.home[1] && g.home[2] > 2 && /from a file/.test(g.banner) && /^[1-9]/.test(g.risks) && g.kept && g.list > 40,
      `offline: 2.0 in the same file, opened from file://: the site's entry inside it sends to the project home, the file's own first page, which draws (${g.home && g.home[2]} links), a register (risks, ${g.risks}) and the RFIs too, SQLite in memory with its banner, an RFI raised is kept across a reload; the apps list has ${g.list} apps ${JSON.stringify(g)}`);
    await fctx.close(); fs.unlinkSync(file);
    ok(!f.error && f.mb > 2 && f.mb < 10 && /^Project home · TaskIAP/.test(f.home) && f.records > 100 && !f.lasting && f.saved && f.after === "Edited in the file" && /tieback/i.test(f.found) && f.xtrud > 3 && /plan|Planning/i.test(f.plan) && /PULSE/i.test(f.pulse) && /^notes\//.test(f.note[0]),
      `offline: the site as one file (${f.mb} MB), opened from file://: it opens on the project home (${f.home}); CORE shows ${f.records} records, SQLite in memory with its banner, an edit kept across a reload, search finds the tiebacks; Xtrůd builds the site offices (${f.xtrud} parts), the planning room and PULSE open, a field note opens from the list inside the file ${JSON.stringify(f)}`);
    // (the one thing that asks: the planning room's mailbox for phones joining over the internet, ntfy.sh, which does without)
    const asked = net.filter(u => !/^https:\/\/ntfy\.sh\//.test(u)), failed = errs.filter(e => !/^Failed to load resource: net::ERR_FAILED$/.test(e));
    ok(!asked.length && !failed.length, `offline: nothing but the planning room's mailbox asked the network (${net.length} blocked), and no page errors ${JSON.stringify({ net: net.slice(0, 5), errs: errs.slice(0, 5) })}`);
    await page.goto(BASE + "#blank"); await page.waitForFunction(() => window.PIDE && PIDE.ready, null, { timeout: 60000 }); }

  // ------------------------------------------------------------------ the CAD core: mistakes said on their lines
  console.log("cad core");
  {
    await page.evaluate(() => PIDE.openDoc("blank")); await page.waitForTimeout(300);
    // each model is one slip a newcomer makes; what comes back is the warning or failure on the feature, or the hint
    const said = await page.evaluate(async () => {
      const P = `plate : part "Plate"\n  body : extrude [rect [10, 20], 5]\n`, out = {};
      const cases = {
        zeroRect: `plate : part "Plate"\n  body : extrude [rect [0, 20], 5]`, missing: `plate : part "Plate"\n  body : extrude [rect [10, 20]]`, quoted: `plate : part "Plate"\n  body : extrude [rect [10, 20], "5"]`,
        quotedPlane: `plate : part "Plate"\n  body : extrude [rect [10, 20], 5, on : "top"]`, holeUnder: P + `  h : hole [[0, 0], 3]`, holeNeg: P + `  h : hole [[0, 0], -3, on : top + 5]`,
        chamferBig: P + `  r : chamfer [">Y", 30]`, filletBig: P + `  r : fillet ["|Y", 50]`, badSel: P + `  r : fillet ["Y", 1]`, huge: `p : part "P"\n  b : extrude [circle 50, 5]\n  h : hole [[30, 0], 3, on : top + 5]\n  c : circular [h, y, 100000]`,
        noCopy: P + `  h : hole [[0, 0], 3, on : top + 5]\n  p : pattern [h, x, 0, 10]`, frac: P + `  h : hole [[0, 0], 3, on : top + 5]\n  p : pattern [h, x, 2.5, 3]`, loftOne: `p : part "P"\n  l : loft [section [rect [10, 10], top]]`,
        revolveZero: `p : part "P"\n  r : revolve [rect [8, 20, at : [24, 10]], angle : 0]`, sweepOne: `p : part "P"\n  s : sweep [circle 3, [[0, 0, 0], [0, 0, 0]]]`, outside: `box : extrude [rect [10, 20], 5]`, empty: `p : part "P"`,
        equals: `w = 10\np : part "P"\n  b : extrude [rect [w, 20], 5]`, slashes: `// a plate\n` + P, calc: `w : 10 + 2 * 3\n` + P, noColon: `p : part "P"\n  body extrude [rect [10, 20], 5]`, colour: `p : part "P"\n  colour : "blue-ish"\n  b : extrude [circle 5, 20]`,
      };
      for (const [k, c] of Object.entries(cases)) {
        PIDE.setCode(c); const m = PIDE.model;
        out[k] = { broken: PIDE.broken && PIDE.broken.message, said: m.features.filter(f => f.warn).map(f => `${f.line}|${f.failed ? "failed" : "warn"}|${f.warn}`), hints: m.hints.map(h => `${h.line}|${h.text}`), rows: m.features.filter(f => f.part && f.line === 2).length, vol: m.parts[0] ? Math.round(m.parts[0].volume) : null };
      }
      const S = `pin : part "Pin"\n  b : extrude [circle 5, 20]\n  tip : connector [[0, 20, 0], y]\nbase : part "Base"\n  b : extrude [rect [40, 40], 10]\n  seat : connector [[0, 10, 0], y]\na : assembly "A"\n  b : add base\n  p : add pin\n`;
      for (const [k, c] of Object.entries({ addQuoted: S + `  q : add "base"`, fixPart: S + `  g : fixed base`, typoConn: S + `  m : concentric [b hole, p tip]`, self: S + `  m : concentric [b seat, b seat]`, two: S + `z : assembly "Z"\n  c : add pin`, limits: S + `  m : hinge [b seat, p tip, angle : 400]` })) {
        PIDE.setCode(c); out[k] = { broken: PIDE.broken && `${PIDE.broken.line}|${PIDE.broken.message}`, hints: PIDE.model.hints.map(h => `${h.line}|${h.text}`) };
      }
      return out;
    });
    const has = (k, re, where = "said") => (said[k][where] || []).some(s => re.test(s));
    ok(has("zeroRect", /^2\|failed\|a rectangle's width and height should both be more than 0, not 0 × 20/) && said.zeroRect.rows === 1, "cad: a rectangle 0 wide is left out, with its sizes, as one row in the tree (not a half-made boss beside it)");
    ok(has("missing", /depth is missing \(a number\): extrude \[shape, depth/) && has("quoted", /not "5": take the quotes off/) && has("quotedPlane", /"top" in quotes is text, not the plane/), "cad: a missing input names itself and the word's inputs; a number or a plane in quotes is said to be text");
    ok(has("holeUnder", /^3\|warn\|the hole goes down from the Top Plane and misses the body.*on : top \+ 5$/) && has("holeNeg", /diameter should be more than 0, not -3/) && said.holeNeg.vol === 1000, "cad: a hole on the plane under the plate says the plane that meets it; a negative one is refused and the plate is whole");
    ok(has("chamferBig", /a size of 30 is as big as the faces it meets \(5 across\)/) && said.chamferBig.vol === 1000 && has("filletBig", /edges matching "\|Y" are 5 long at most: a radius of 50 is too big/) && has("badSel", /^3\|warn\|can't read the edge selector "Y"/), "cad: a chamfer bigger than its faces is refused (it used to take the whole body), a fillet too big for its edges and a selector it can't read are said on the feature's own row");
    ok(has("huge", /100000 copies is more than a pattern makes/) && has("noCopy", /makes no copies/) && has("frac", /makes whole copies: 2.5 makes 3/, "hints"), "cad: a pattern of 100,000 is refused before it holds the page, one of none says so, and a count of 2.5 is said to make 3");
    ok(has("loftOne", /a loft runs between two sections or more/) && has("revolveZero", /an angle of 0 turns the shape through nothing/) && has("sweepOne", /two or more different points/), "cad: a loft of one section, a revolve through 0° and a sweep along one point each say what they need");
    ok(has("outside", /^1\|an extrude is made in a part/, "hints") && has("empty", /^1\|this part has nothing in it/, "hints") && has("noColon", /^2\|a feature is written name : what it is/, "hints") && has("colour", /^2\|"blue-ish" isn't a colour/, "hints"), "cad: a feature outside a part, a part with nothing in it, a feature line with no colon and a colour that isn't one are hinted on their lines");
    ok(has("equals", /^1\|a name is given its value with a colon: w : 10/, "hints") && has("equals", /"w" isn't a word Sprout knows yet, so width is missing/) && has("slashes", /^1\|a comment starts with --/, "hints") && has("calc", /^1\|Sprout works left to right: this is \(10 \+ 2\) \* 3/, "hints"), "cad: habits from other languages (=, //, a calculator's order) are hinted, and a feature missing a number because of them says the cause");
    ok(/^10\|add takes a part.*write add base, without the quotes/.test(said.addQuoted.broken) && /fix a component, not the part Base.*such as b/.test(said.fixPart.broken) && /the connectors are b seat, p tip/.test(said.typoConn.broken) && /has b on both sides/.test(said.self.broken) && /^10\|a model has one assembly/.test(said.two.broken) && said.limits.hints.some(h => /^10\|angle 400 is outside its limits, -180 to 180, so it is held at 180/.test(h)),
      "cad: assembly slips name the line and the fix: a part's name in quotes, a part fixed in place of its component, a connector misspelt (with the ones there are), a mate to itself, a second assembly, a hinge set past its limits");
    // the PropertyManager says a warning as the feature is set, and a hexagon, a revolve and a sweep it wrote open in it again
    const pm = await page.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms)), base = `plate : part "Plate"\n  body : extrude [rect [120, 80], 12]\n  hexy : extrude [polygon [6, 15, at : [10, 5]], 20, on : top + 12]\n  turn-1 : revolve [rect [10, 40, at : [25, 20]], angle : 180]\n  sweep-1 : sweep-cut [circle 10, [[0, 0, 0], [0, 100, 0], [100, 100, 0], [100, 100, 60]]]`;
      PIDE.setCode(base); const reopened = [3, 4, 5].map(n => { const k = (PIDE.readFeature(PIDE.code.split("\n")[n - 1]) || {}).kind; PIDE.editFeature(n); PIDE.endBuild(true); return k + (PIDE.code === base ? "" : "!"); });
      PIDE.startBuild("fillet"); const where = document.querySelector("#pmWhere").textContent; PIDE.endBuild(false);
      PIDE.startBuild("hole"); await wait(100); const u = document.querySelector('#pmFields input[data-k="u"]'); u.value = 500; u.dispatchEvent(new Event("input", { bubbles: true })); PIDE.rebuild(false); await wait(50);
      const note = document.querySelector("#pmNote").textContent; PIDE.endBuild(false); return { reopened, where, note };
    });
    ok(pm.reopened.join() === "extrude,revolve,sweep" && pm.where === "On plate" && /^Built, but: removed nothing/.test(pm.note), `cad: the panel's hexagon, revolve and sweep open in it again (${pm.reopened.join(", ")}); a fillet is "${pm.where}"; a hole set off the part says "${pm.note.slice(0, 30)}…"`);
    // the editor: Enter keeps the indent and goes in after a part; Tab indents a selection; Ctrl+Up steps a number
    await page.evaluate(() => { PIDE.setCode(`w : 10\nplate : part "Plate"`); const ta = document.querySelector("#ta"); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); });
    await page.keyboard.press("Enter"); await page.keyboard.type("body : extrude [rect [w, 20], 5]"); await page.keyboard.press("Enter"); await page.keyboard.type("s : shell [1]");
    const typedIn = await page.evaluate(() => PIDE.code);
    await page.evaluate(() => document.querySelector("#ta").setSelectionRange(5, 5)); await page.keyboard.press("Control+ArrowUp"); await page.keyboard.press("Control+ArrowUp");
    const stepped = await page.evaluate(() => PIDE.code.split("\n")[0]); await page.keyboard.press("Control+z"); const undone = await page.evaluate(() => PIDE.code.split("\n")[0]);
    await page.evaluate(() => { const ta = document.querySelector("#ta"), c = ta.value; ta.setSelectionRange(c.indexOf("  body"), c.length); }); await page.keyboard.press("Tab"); const tabbed = await page.evaluate(() => PIDE.code.split("\n").slice(2));
    await page.keyboard.press("Shift+Tab"); const back = await page.evaluate(() => PIDE.code.split("\n").slice(2)); await page.evaluate(() => document.activeElement.blur());
    ok(typedIn === `w : 10\nplate : part "Plate"\n  body : extrude [rect [w, 20], 5]\n  s : shell [1]` && stepped === "w : 12" && undone === "w : 11" && tabbed.every(l => l.startsWith("    ")) && back.every(l => /^  \S/.test(l)),
      "cad: Enter goes in under a part and keeps the indent, Ctrl+Up steps a number (and Ctrl+Z steps it back), Tab and Shift+Tab indent a selection of lines");
    // a line put in above a part moves it, kept, with its rows on the right lines
    const moved = await page.evaluate(async () => {
      PIDE.setCode(`a : part "A"\n  b : extrude [rect [10, 20], 5]\n  h : hole [[0, 0], 3, on : top + 5]\nc : part "C"\n  b : extrude [circle 8, 5]`); const before = PIDE.model.features.map(f => f.line);
      PIDE.setCode("-- a note\nextra : 5\n" + PIDE.code); const kept = PIDE.model.reused, after = PIDE.model.features.map(f => f.line), notes = [...PIDE.model.lineNotes.keys()];
      PIDE.rebuild(true); const fresh = PIDE.model.features.map(f => f.line); return { kept, shifted: after.every((l, i) => l === before[i] + 2), same: after.join() === fresh.join(), notes: notes.includes(4) && !notes.includes(1) };
    });
    ok(moved.kept === 2 && moved.shifted && moved.same && moved.notes, "cad: two lines put in at the top keep both parts, their rows and notes two lines down, as a fresh build has them");
    await page.evaluate(() => { localStorage.removeItem("pide.code.blank"); PIDE.openDoc("blank"); });
  }

  // ------------------------------------------------------------------ labels: words floating in the view
  console.log("labels");
  // the chart example has a title and a label under each column; they come out in a still (the workspace's picture),
  // they can't be picked, a fit leaves them in, and a label written wrong says so on its line
  const lab = await page.evaluate(async () => {
    localStorage.removeItem("pide.chart"); localStorage.removeItem("pide.code.chart"); PIDE.openDoc("chart"); await new Promise(r => setTimeout(r, 600));
    const m = PIDE.model, v = PIDE.view, out = { broken: !!PIDE.broken, labels: m.labels.map(l => l.text), title: m.labels.find(l => l.name === "title"), hints: m.hints.length };
    v.view("iso"); await new Promise(r => setTimeout(r, 900));
    // a still with the labels and one without: the title's pixels differ where it stands
    const px = async () => { const b = await v.still({ w: 640, h: 360, samples: 2, backdrop: "white", vignette: false, shadow: false }), img = await createImageBitmap(b), c = new OffscreenCanvas(640, 360), g = c.getContext("2d"); g.drawImage(img, 0, 0); return g.getImageData(0, 0, 640, 360).data; };
    const shown = on => v.labelsG.children.forEach(s => { s.material.visible = on; });
    const withLabels = await px(); shown(false); const without = await px(); shown(true);
    let differ = 0; for (let i = 0; i < withLabels.length; i += 4) if (Math.abs(withLabels[i] - without[i]) + Math.abs(withLabels[i + 1] - without[i + 1]) + Math.abs(withLabels[i + 2] - without[i + 2]) > 60) differ++;
    out.differ = differ; out.sprites = v.labelsG.children.length;
    // the title's sprite stands where the code says, as many mm high as its size (and a little more, for its halo)
    const t = v.labelsG.children.find(s => s.userData.label.name === "title"); out.at = t.position.toArray(); out.high = t.scale.y;
    // a click on the title (drawn over the bars) picks no label; a fit frames the title too
    const r = v.renderer.domElement.getBoundingClientRect(), p = t.position.clone().project(v.camera), hit = v._hit({ clientX: r.left + (p.x + 1) / 2 * r.width, clientY: r.top + (1 - p.y) / 2 * r.height });
    out.picked = hit ? hit.body.key : null;
    v.fit(false); await new Promise(r => setTimeout(r, 100)); const q = t.position.clone().project(v.camera); out.inView = Math.abs(q.x) < 1 && Math.abs(q.y) < 1;
    // wrong inputs: an anchor misspelt and a size of 0 are said on the line, a label with no words stops the build
    PIDE.setCode("a : part \"A\"\n  b : block [[0, 0, 0], [100, 100, 100]]\nhere : label [\"Hello\", [0, 200, 0], size : 0, anchor : \"lefft\"]\nboth : [label [\"one\", [0, 0, 0]], label [\"two\", [100, 0, 0], colour : #2563eb]]");
    out.soft = PIDE.model.hints.filter(h => h.line === 3).map(h => h.text); out.top = PIDE.model.labels.map(l => `${l.name}:${l.text}:${l.anchor}:${l.size}:${l.colour}`);
    PIDE.setCode("a : part \"A\"\n  b : block [[0, 0, 0], [100, 100, 100]]\n  note : label [\"in a part\", [0, 0, 0]]");
    out.inPart = PIDE.model.hints.some(h => h.line === 3 && /not in a part/.test(h.text)) && !PIDE.model.labels.length && !PIDE.broken;
    PIDE.setCode("a : part \"A\"\n  b : block [[0, 0, 0], [100, 100, 100]]\nhere : label [[0, 200, 0]]");
    out.hard = PIDE.broken ? [PIDE.broken.line, String(PIDE.broken.message)] : null;
    localStorage.removeItem("pide.code.chart"); return out;
  });
  ok(!lab.broken && lab.labels.join() === "People on site,Apr,Aug,Dec,Riverside Tower,Northshore campus" && !lab.hints && lab.sprites === 6 && lab.title.size === 480 && lab.title.anchor === "bottom" && lab.title.colour === "#1c1f24",
    `labels: the chart example has a title and its columns and rows labelled (${lab.labels.join(", ")})`);
  ok(lab.differ > 300 && lab.at.join() === lab.title.at.join() && lab.high > 480 && lab.high < 480 * 2 && !lab.picked && lab.inView,
    `labels: a still has them in it (${lab.differ} pixels differ without them), the title is ${Math.round(lab.high)} mm high with its halo, a click on it picks nothing, a fit keeps it in view`);
  ok(lab.soft.some(t => /size is the height/.test(t)) && lab.soft.some(t => /did you mean "left"/.test(t)) && lab.top.join() === "here:Hello:centre:300:null,both 1:one:centre:300:null,both 2:two:centre:300:#2563eb" && lab.hard && lab.hard[0] === 3 && /label's words go in quotes/.test(lab.hard[1]) && lab.inPart,
    `labels: a wrong size or anchor is said on its line (${lab.soft.join("; ")}), a list of labels makes each, one in a part is said to belong outside it, and one with no words stops the build on its line (${lab.hard && lab.hard[1]})`);

  // ------------------------------------------------------------------ a phone
  console.log("phone");
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  phone.on("pageerror", e => pageErrors.push(e.message));
  await phone.goto(BASE + "#hinge");
  await phone.waitForFunction(() => window.PIDE && PIDE.ready, null, { timeout: 30000 });
  await phone.waitForTimeout(800);
  const layout = await phone.evaluate(() => { const v = document.querySelector("#viewPane").getBoundingClientRect(), c = document.querySelector("#codePane").getBoundingClientRect(); return { stacked: v.bottom <= c.top + 1, wide: document.documentElement.scrollWidth <= innerWidth }; });
  ok(layout.stacked && layout.wide, "phone: model above code, no sideways scroll");
  if (SHOTS) await phone.screenshot({ path: path.join(SHOTS, "phone.png") });
  // a tap on a number (or just beside it: a finger is not a mouse) opens its slider without the keyboard, and a finger drags the knob
  const tn = await phone.evaluate(() => { const n = PIDE.code.split("\n").findIndex(l => /^thick : 10/.test(l)), r = document.querySelector(`.num[data-l="${n}"]`).getBoundingClientRect(); return { x: r.x, y: r.y + r.height / 2, w: r.width }; });
  const touch = await phone.context().newCDPSession(phone);
  const finger = async (x, y, dx, dy, steps = 10) => {
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let k = 1; k <= steps; k++) await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + dx * k / steps, y: y + dy * k / steps }] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await phone.waitForTimeout(400);
  };
  await phone.touchscreen.tap(tn.x + tn.w + 4, tn.y); await phone.waitForTimeout(200);
  const ts = await phone.evaluate(() => { const s = document.querySelector("#numSlider"), r = s.getBoundingClientRect(), k = s.querySelector("b").getBoundingClientRect(), t = s.querySelector("i").getBoundingClientRect(); return { open: !s.hidden, typing: document.activeElement.id === "ta", inside: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, wide: document.documentElement.scrollWidth <= innerWidth, tall: r.height >= 40, kx: k.x + k.width / 2, ky: k.y + k.height / 2, tw: t.width }; });
  ok(ts.open && !ts.typing && ts.inside && ts.wide && ts.tall, "phone: a tap by a number opens a finger-sized slider, on screen, without the keyboard");
  await finger(ts.kx, ts.ky, -ts.tw * 0.3, 6);
  const tp = await phone.evaluate(() => ({ line: PIDE.code.split("\n").find(l => /^thick :/.test(l)), built: PIDE.built, synced: document.querySelector("#ta").value === PIDE.code, typing: document.activeElement.id === "ta" }));
  ok(/^thick : 4\b/.test(tp.line) && tp.built && tp.synced && !tp.typing, `phone: dragging the knob with a finger makes the plate thinner (${tp.line.split("--")[0].trim()})`);
  // a finger going up from a number scrolls the code, as from anywhere else, and opens nothing
  await finger(tn.x + 3, tn.y, 6, -70);
  const sw = await phone.evaluate(() => ({ top: document.querySelector("#ta").scrollTop, open: !document.querySelector("#numSlider").hidden, line: PIDE.code.split("\n").find(l => /^thick :/.test(l)) }));
  ok(near(sw.top, 70, 2) && !sw.open && /^thick : 4\b/.test(sw.line), `phone: a swipe up that starts on a number scrolls the code (${Math.round(sw.top)} px)`);
  // a wide range moves by round numbers: 1080 on 0 to 2160 goes by tens, not by whatever a pixel is worth
  const round = await phone.evaluate(async () => {
    PIDE.setCode("reach : 1080\n" + PIDE.code); await new Promise(r => setTimeout(r, 100));
    const n = document.querySelector('.num[data-l="0"]'), b = n.getBoundingClientRect(), at = (x, y) => ({ bubbles: true, pointerId: 9, clientX: x, clientY: y });
    n.dispatchEvent(new PointerEvent("pointerdown", at(b.x + 3, b.y + 5))); dispatchEvent(new PointerEvent("pointerup", at(b.x + 3, b.y + 5)));
    const s = document.querySelector("#numSlider"), t = s.querySelector("i").getBoundingClientRect(), seen = [];
    s.dispatchEvent(new PointerEvent("pointerdown", at(t.x + t.width / 2, t.y)));
    for (const px of [3, 7, 12, 31]) { s.dispatchEvent(new PointerEvent("pointermove", at(t.x + t.width / 2 + px, t.y))); seen.push(+PIDE.code.split("\n")[0].split(": ")[1]); }
    s.dispatchEvent(new PointerEvent("pointerup", at(t.x + t.width / 2 + 31, t.y)));
    return { snap: PIDE.slider().snap, seen };
  });
  ok(round.snap === 10 && round.seen.every(v => v % 10 === 0) && new Set(round.seen).size === 4, `phone: 1080's slider moves by tens (${round.seen.join(", ")})`);
  await phone.evaluate(() => { document.querySelector("#vTree").click(); });
  await phone.waitForTimeout(300);
  if (SHOTS) await phone.screenshot({ path: path.join(SHOTS, "phone-tree.png") });

  // the page that says where Xtrůd is going: all fifty ideas are listed, every idea it points at exists, and it fits a phone
  await phone.goto(BASE + "layers.html"); await phone.waitForSelector("ol.ideas li");
  const layers = await phone.evaluate(() => ({ ideas: document.querySelectorAll("ol.ideas li").length, built: document.querySelectorAll("ol.ideas .st.built").length, lost: [...document.querySelectorAll("a.ref")].filter(a => !document.querySelector(a.hash)).length, fits: document.documentElement.scrollWidth <= document.documentElement.clientWidth }));
  ok(layers.ideas === 50 && layers.built >= 9 && !layers.lost && layers.fits, `layers page: ${layers.ideas} ideas, ${layers.built} built, every link lands, fits a phone`);
  // C and WebAssembly (tools/wasm/test.mjs): every C kernel against the JS it mirrors, to the bit, and our SQLite build against the official one
  { const r = require("child_process").spawnSync(process.execPath, [require("path").join(__dirname, "../tools/wasm/test.mjs")], { encoding: "utf8", timeout: 300000 }), o = r.stdout || "";
    ok(r.status === 0 && /\nall passed/.test(o), `C and WebAssembly: ${(o.match(/^[\d,]+ answers and rows compared.*$/m) || ["no summary"])[0]}; ${(o.match(/^[\d,]+ of [\d,]+ SQL answers.*$/m) || [""])[0]}${r.status ? "; " + (o.match(/^FAIL.*$/gm) || [r.stderr || "it failed"]).join(" | ").slice(0, 400) : ""}`); }
  // the performance tests (perf/): the table finishes, every check passes (four or more), every timing row has a number
  { const pp = await browser.newPage(); pp.on("pageerror", e => pageErrors.push("perf: " + e.message)); await pp.goto(BASE + "../perf/?mc=small&sprout=small&xtrud=small"); await pp.waitForSelector("#t[data-done]", { timeout: 120000 });
    const pf = await pp.evaluate(() => { const rows = [...document.querySelectorAll("#t tbody tr")], tx = r => r.cells[0].textContent;
      return { mc: ["Synthetic network", "Monte Carlo in plain JS", "Monte Carlo on WebGPU", "Project finish"].every(w => rows.some(r => tx(r).startsWith(w))), agree: rows.some(r => /^The GPU's finishes equal JS'spassed/.test(tx(r))), sprout: rows.filter(r => /^Sprout: /.test(tx(r))).length, same: rows.some(r => /^Every Sprout answer equals JS'spassed/.test(tx(r))),
        wa: ["Dedicated Worker, start", "SharedWorker, start", "Dedicated Worker, SQLite (official build) ready", "Dedicated Worker, wa-sqlite ready", "wa-sqlite: JSON write", "wa-sqlite: JSON read"].every(w => rows.some(r => r.dataset.kind === "time" && tx(r).startsWith(w))) && rows.some(r => /^wa-sqlite reads back what it wrotepassed/.test(tx(r))), check: rows.filter(r => r.dataset.kind === "check" && /passed/.test(tx(r))).length >= 4, times: rows.filter(r => r.dataset.kind === "time").map(r => r.cells[1].textContent), bad: rows.filter(r => r.classList.contains("bad")).map(tx),
        wasm: ["The C kernels give JS's answers, to the bitpassed", "Zero-copy: the kernels share SQLite's memorypassed", "Our SQLite gives the official build's answerspassed"].every(w => rows.some(r => tx(r).startsWith(w))), charts: document.querySelectorAll("#charts figure svg .bar").length, figs: document.querySelectorAll("#charts figure").length }; });
    ok(pf.wasm && pf.figs >= 10 && pf.charts >= 2 * pf.figs, `performance tests: C and WebAssembly against JS (the kernels, zero-copy over SQLite's memory, our SQLite against the official build) agree; ${pf.figs} charts, ${pf.charts} bars, drawn from the rows`);
    // the Monte Carlo at scale, a tenth of it here (?mc=small: this Chromium's WebGPU is software only): its rows, and the GPU's finishes equal JS's
    ok(pf.mc && pf.agree, "performance tests: the Monte Carlo at scale has its network, JS, WebGPU and finish rows, and the GPU's finishes equal JS's");
    ok(pf.wa, "performance tests: worker start-up rows (dedicated, shared, with either SQLite ready), and wa-sqlite's rows, its answers matching the records it wrote");
    // Sprout's benchmarks, a tenth of the sizes here (?sprout=small): nine kernels, the load and first run, and every answer equals JS's
    ok(pf.sprout === 11 && pf.same, `performance tests: ${pf.sprout} Sprout rows of 11 (nine kernels against plain JS, a program loaded and run), and every Sprout answer equals JS's`);
    ok(pf.check && pf.times.length >= 10 && pf.times.every(t => /^[\d,.]+$/.test(t)) && !pf.bad.length, `performance tests: the direct path and the thin wrapper read back what they wrote, demo.sqlite has every row; ${pf.times.length} timing rows, each with a number${pf.bad.length ? "; failed: " + pf.bad.join(" | ") : ""}`);
    // Xtrůd's big model test, on its button, the small tower here (?xtrud=small): nine timing rows, each with a number, and its size
    await pp.click("#xtrud"); await pp.waitForSelector("#xtrud[data-done]", { timeout: 120000 });
    const xt = await pp.evaluate(() => [...document.querySelectorAll("#t tbody tr")].filter(r => /^Xtrůd big model/.test(r.cells[0].textContent)).map(r => [r.dataset.kind, r.cells[1].textContent, r.cells[0].textContent]));
    const xtimes = xt.filter(r => r[0] === "time");
    ok(xtimes.length === 9 && xtimes.every(r => /^[\d,.]+$/.test(r[1])) && xt.some(r => /58 parts/.test(r[2])), `performance tests: Xtrůd's big model test (small) gives ${xtimes.length} timing rows of 9, each with a number, and the tower's size${xt.some(r => r[0] === "check") ? "; " + xt.map(r => r[2]).join(" | ") : ""}`); await pp.close(); }
  }
  // ------------------------------------------------------------------ TaskIAP 2.0: the Sprout editor, one code surface that edits pages, and itself
  // 2.0's checks run on Harbour Island, the one project: every context from here starts as a visitor does
  riversideFirst = false;
  console.log("sprout 2.0 editor");
  if (part.any("the Sprout editor", "the Sprout IDE", "the Sprout IDE on a phone", "pages from other sites", "the apps on a phone", "the home's wall view", "the home's wall view on a phone held landscape", "real work, measured", "Xtrůd 2.0's seed", "Bloom's screensaver")) { const ep = await browser.newPage({ viewport: { width: 1280, height: 900 } }); ep.on("pageerror", e => pageErrors.push("2.0 editor: " + e.message));
    ep.on("console", m => { if (m.type() === "error") pageErrors.push("2.0 editor: " + m.text()); });
    const views = () => ep.evaluate(() => +document.body.dataset.views || 0), after = n => ep.waitForFunction(n => +document.body.dataset.views > n && document.body.dataset.idle === "1", n, { timeout: 15000 });
    // a line of the page's code (the first that starts with what's given): its value or mistake at its end, and whether it's marked
    const line = (start, page = ep) => page.evaluate(start => { const t = document.querySelector(".code-ta"), k = t.value.split("\n").findIndex(l => l.startsWith(start)), ln = document.querySelectorAll(".code-hl .ln")[k];
      return !ln ? null : { ghost: ln.querySelector(".gh")?.textContent || "", bad: ln.classList.contains("bad"), dot: !!document.querySelectorAll(".code-gut div")[k]?.classList.contains("bad"), spot: ln.querySelector(".sq") ? ln.textContent.length : 0 } }, start);
    const caret = (at, page = ep) => page.evaluate(at => { const t = document.querySelector(".code-ta"), i = t.value.indexOf(at); t.focus(); t.setSelectionRange(i, i); t.dispatchEvent(new Event("keyup")) }, at);
    const setText = async (from, to) => { const n = await views(); await ep.evaluate(([from, to]) => { const t = document.querySelector(".code-ta"); t.value = t.value.replace(from, to); t.dispatchEvent(new Event("input")); }, [from, to]); await after(n); };
    const preview = () => ep.evaluate(() => document.querySelector(".side .v-frame")?.textContent || "");
    const bar = () => ep.evaluate(() => document.querySelector(".top-bar").innerText.replace(/\s+/g, " "));
    const open = async name => { let n = await views(); await ep.keyboard.press("Control+p"); await after(n); n = await views(); await ep.click(`.pop button:text-is('${name}')`); await after(n); };
    await ep.goto(BASE + "../2/editor/"); await ep.waitForFunction(() => document.querySelectorAll(".code-hl .ln").length > 5 && document.body.dataset.idle === "1", null, { timeout: 30000 });
    if (part("the Sprout editor")) {
    // one surface: each line's value at its end; typing 7 into start changes its value and about's, which uses it (that
    // only those two ran is the Sprout suite's check), and the preview beside the code
    const first = { cards: await ep.evaluate(() => document.querySelectorAll(".v-card").length), start: (await line("start :")).ghost, gutter: await ep.evaluate(() => document.querySelectorAll(".code-gut div").length === document.querySelectorAll(".code-hl .ln").length) };
    await caret("[count : 0]"); await ep.evaluate(() => { const t = document.querySelector(".code-ta"), i = t.value.indexOf("0]"); t.setSelectionRange(i, i + 1); });
    let n = await views(); await ep.keyboard.type("7"); await after(n);
    const typed = { start: (await line("start :")).ghost, about: await ep.evaluate(() => document.querySelector(".inspector").textContent), preview: await preview() };
    n = await views(); await caret("about :"); await ep.keyboard.press("Control+i"); await after(n);
    const inspected = await ep.evaluate(() => document.querySelector(".inspector").innerText);
    ok(first.cards === 0 && first.gutter && /count : 0/.test(first.start) && /count : 7/.test(typed.start) && /^about, line 4/.test(inspected) && /starts at 7/.test(inspected) && /Worked out from\s+start: \[count : 7\]/.test(inspected) && /Count: 7/.test(typed.preview),
      `2.0 editor: one code surface with a gutter, no cards; typing 7 into start changes its value at the line's end (${typed.start}), and the inspector shows about's value whole and what it was worked out from (${inspected.replace(/\s+/g, " ").slice(0, 70)}…); the preview beside it says ${typed.preview.slice(0, 8)}`);
    // completion: part of a word offers the names in reach, each with its note's example, just under the caret
    const offered = await ep.evaluate(() => { const t = document.querySelector(".code-ta"), was = t.value, i = was.indexOf("\n", was.indexOf("start :")); t.focus(); t.value = was.slice(0, i) + " fo" + was.slice(i); t.setSelectionRange(i + 3, i + 3); t.dispatchEvent(new Event("keyup"));
      const got = [...document.querySelectorAll(".code-hints button")].map(b => b.textContent), box = document.querySelector(".code-hints").getBoundingClientRect(), edge = document.querySelector(".code-scroll").getBoundingClientRect(); t.value = was; t.dispatchEvent(new Event("keyup")); return { got, inside: box.right <= edge.right + 1 }; });
    ok(offered.got.some(x => /^fold .*fold \[0, .* gives 10$/.test(x)) && offered.inside, `2.0 editor: typing fo offers ${offered.got.join("; ")}, inside the code's edge`);
    // a mistake: the word underlined at its line, a red dot in the gutter, the words and their fix once, under the code;
    // a cell that uses it says it waits; the fix is one tap
    await setText("[count : 7]", "[count : 7 foo]");
    const bad = { start: await line("start :"), about: await line("about :"), strip: await ep.evaluate(() => document.querySelector(".code-errs").innerText.replace(/\s+/g, " ")) };
    await setText("[count : 7 foo]", "[count : 7]"); await setText("{start count}", "{start cont}");
    const near = { strip: await ep.evaluate(() => document.querySelector(".code-errs").innerText.replace(/\s+/g, " ")), spot: (await line("about :")).spot };
    n = await views(); await ep.click(".code-errs button.fix"); await after(n);
    const fixed = { text: await ep.evaluate(() => document.querySelector(".code-ta").value.includes("{start count}")), strip: await ep.evaluate(() => document.querySelector(".code-errs").innerText) };
    ok(bad.start.bad && bad.start.dot && bad.start.spot > 0 && /has no field foo/.test(bad.strip) && /waits for start/.test(bad.about.ghost) && !bad.about.bad && /did you mean count\? Use count/.test(near.strip) && near.spot > 0 && fixed.text && !/cont\b/.test(fixed.strip),
      `2.0 editor: a mistake is underlined at its line with a dot in the gutter, said once under the code (${bad.strip}), a cell using it says ${bad.about.ghost}; a near miss has a one-tap fix (${near.strip}), and the tap mends it`);
    // the editor's own page: a change to its bar takes effect without a reload
    await open("editor"); await ep.waitForFunction(() => document.querySelectorAll(".code-hl .ln").length > 100);
    // the colouring by meaning (2/host/colour.js), on the editor's own page: each name's span says what it is (made, a
    // message's, what := changes as one path, the page's word, the library's), the bracket beside the caret lights its
    // match, and a keystroke recolours only its own line, under a millisecond on a page of 200 lines and more (all a
    // keystroke does, its line painted, the gutter, the key bar and the hints, under 3 ms on this loaded machine)
    await ep.waitForFunction(() => document.body.dataset.idle === "1");
    const hue = await ep.evaluate(async () => { const t = document.querySelector(".code-ta"), rows = document.querySelectorAll(".code-hl .ln"), k = s => rows[t.value.split("\n").findIndex(l => l.includes(s))];
      const said = s => [...k(s).querySelectorAll(".tx i:not(.punct), .tx span")].map(x => `${x.className}:${x.textContent}`);
      const i = t.value.indexOf("opened [state") + 7; t.focus(); t.setSelectionRange(i, i); t.dispatchEvent(new Event("keyup"));
      const lit = [...document.querySelectorAll(".code-match i")].filter(x => !x.hidden).map(x => x.style.left);
      const was = t.value, at = was.indexOf("state line := event line"), ms = [];
      for (let n = 1; n <= 40; n++) { t.value = was.slice(0, at) + "x".repeat(n) + was.slice(at); const t0 = performance.now(); t.dispatchEvent(new Event("input")); ms.push(performance.now() - t0) }
      t.value = was; t.dispatchEvent(new Event("input")); ms.sort((a, b) => a - b);
      const C = await import("/2/host/colour.js"), line = was.split("\n").find(l => l.includes("state line := event line")), one = [];   // the page's own instance: the colouring a keystroke does, one line not seen before
      for (let n = 1; n <= 40; n++) { const t0 = performance.now(); C.colour(line + " " + "y".repeat(n)); one.push(performance.now() - t0) } one.sort((a, b) => a - b);
      return { update: said("update :"), inputs: said("before event |"), caret: said('"caret", (state line'), open: said('"open", opened'), fold: said("said : [cs | cs fold"), lit, ms: ms[20], one: one[20], lines: was.split("\n").length } });
    ok(hue.update.includes("bind:update") && hue.inputs.join() === "input:before,input:event" && hue.caret.includes("path change:state line") && hue.caret.includes("path:event line") && hue.open.includes("own:opened") && hue.open.includes("path:event name")
      && hue.fold.includes("bind:said") && hue.fold.includes("input:cs") && hue.fold.includes("lib:fold") && hue.lit.length === 2 && hue.lit[0] !== hue.lit[1] && hue.one < 1 && hue.ms < 3 && hue.lines >= 200,
      `2.0 editor colours by meaning: ${hue.caret.join(" ")}; ${hue.open.join(" ")}; ${hue.fold.slice(0, 4).join(" ")}; the bracket and its match lit at ${hue.lit.join(" and ")}; a keystroke's colouring ${hue.one.toFixed(3)} ms, all it does ${hue.ms.toFixed(2)} ms, on ${hue.lines} lines (medians of 40)`);
    const was = await bar(); await setText('button ["Inspect", [on : "inspect"]]', 'button ["Inspector", [on : "inspect"]]');
    await ep.waitForFunction(() => /Inspector/.test(document.querySelector(".top-bar").innerText), null, { timeout: 15000 }).catch(() => {});
    const swapped = await bar();
    ok(/Inspect\b(?!or)/.test(was) && /Inspector/.test(swapped), `2.0 editor: changing the editor's own bar swaps it in live (${was.slice(-30)} to ${swapped.slice(-30)})`);
    // a half-typed line leaves the editor running (the last values dimmed); one that fails only as it runs is swapped out again, and said so
    await setText('"Inspector"', '"Inspector'); const half = { bar: await bar(), stale: await ep.evaluate(() => document.querySelector(".v-code-edit").classList.contains("stale")), strip: await ep.evaluate(() => document.querySelector(".code-errs").innerText) };
    await setText('"Inspector', '"Inspector"');
    await setText("  column [\n    bar s\n", "  column [\n    bar s\n    if (s opens > 1) [s nope, nothing]\n");
    const fell = { bar: await bar(), note: await ep.evaluate(() => [...document.querySelectorAll(".v-para")].map(p => p.textContent).join(" ")) };
    await setText("    if (s opens > 1) [s nope, nothing]\n", "");
    ok(/Inspector/.test(half.bar) && half.stale && /^Line \d+/.test(half.strip) && /Inspector/.test(fell.bar) && /kept running its last good version/.test(fell.note),
      `2.0 editor: a half-typed line leaves the editor running (its values dimmed, ${half.strip.split("\n")[0]}), and an edit that fails as it runs is swapped out again`);
    // an event is all or nothing: a save that fails (here a version with no name) leaves the state where it was
    await setText("[name : state name, source : state source] save", "[source : state source] save");
    n = await views(); await ep.click(".top-bar button:text-is('Save')"); await after(n);
    const failed = { bar: await bar(), note: await ep.evaluate(() => document.querySelector("#notes").textContent), paras: await ep.evaluate(() => [...document.querySelectorAll(".told .v-para")].map(p => p.textContent).join(" ")) };
    await setText("[source : state source] save", "[name : state name, source : state source] save");
    ok(/version 1, changed/.test(failed.bar) && /nothing from that event was kept/.test(failed.note) && /Not saved yet: the cell (update|bar) changed; the cell (bar|update) changed/.test(failed.paras), `2.0 editor: a save that fails keeps nothing from its event: the bar still says ${failed.bar.match(/version \d+[^A-Z]*/)?.[0]}, ${failed.paras.slice(0, 80)}`);
    // Save (Ctrl-S) keeps it as a version in SQLite; a reload runs the saved version
    n = await views(); await ep.keyboard.press("Control+s"); await after(n);
    const saved = await ep.evaluate(() => [...document.querySelectorAll(".told .v-para")].map(p => p.textContent).join(" "));
    await ep.reload(); await ep.waitForFunction(() => +document.body.dataset.views >= 1 && document.querySelector(".top-bar"), null, { timeout: 30000 });
    const back = { bar: await bar(), running: await ep.evaluate(() => document.body.dataset.running) };
    ok(/saved editor as version 2/.test(saved) && /Inspector/.test(back.bar) && back.running === "editor 2", `2.0 editor: Save (Ctrl-S) keeps version 2, and after a reload the saved editor runs (${back.running})`);
    // history from SQLite: History lists the editor's versions, newest first; pressing version 1 opens it (as shipped), the running editor untouched
    await open("editor");
    n = await views(); await ep.click(".top-bar button:text-is('History')"); await after(n);
    const hist = await ep.evaluate(() => [...document.querySelectorAll(".history > .v-column > .v-button")].map(b => b.textContent.replace(/,.*,/, ","))), said = await ep.evaluate(() => [...document.querySelectorAll(".history .v-para")].map(p => p.textContent).join(" / "));
    n = await views(); await ep.click(".history button:has-text('version 1,')"); await after(n);
    const old = { bar: await bar(), shipped: await ep.evaluate(() => document.querySelector(".code-ta").value.includes('button ["Inspect", [on : "inspect"]]')), menu: await ep.evaluate(() => !document.querySelector(".pop")) };
    ok(said === "the cell bar changed; the cell update changed" || /the cell bar changed/.test(said), `2.0 editor: History says what each version changed, in sentences (version 2: ${said})`);
    ok(hist.join(" / ") === "version 2, edited / version 1, shipped" && /^editor .*version 1/.test(old.bar) && old.shipped && old.menu && /Inspector/.test(old.bar),
      `2.0 editor: History lists the page's versions from SQLite (${hist.join(" / ")}), and one opens as it was (${old.bar.slice(0, 30)}) while the saved editor keeps running`);
    // a page from nothing, typed as a person would: a new page's name in the page switcher (its box takes the keys at
    // once), then a note and a cell typed at the end, no key lost, the cell's value at its end and the note's none
    n = await views(); await ep.keyboard.press("Control+p"); await after(n);
    const boxFirst = await ep.evaluate(() => document.activeElement?.getAttribute("aria-label"));
    n = await views(); await ep.keyboard.type("scratch talks"); await ep.keyboard.press("Enter"); await after(n);
    await ep.evaluate(() => { const t = document.querySelector(".code-ta"); t.focus(); t.setSelectionRange(t.value.length, t.value.length) });
    n = await views(); await ep.keyboard.type('#a-note : "said first"\nlater : (1 + 2)', { delay: 5 }); await after(n); await ep.waitForFunction(() => document.body.dataset.idle === "1");
    const made = { text: await ep.evaluate(() => document.querySelector(".code-ta").value), bar: await bar(), note: await line("#a-note"), later: await line("later :") };
    ok(boxFirst === "New page" && made.text === 'title : "scratch-talks"\n#a-note : "said first"\nlater : (1 + 2)' && /^scratch-talks/.test(made.bar) && made.note.ghost === "" && made.later.ghost === "3",
      `2.0 editor: a new page from a name (the switcher's box takes the keys at once); a note and a cell typed at its end, every key kept, the cell's value ${made.later.ghost} at its end`);
    // a draft in SQLite (round 12): the counter's start, typed as 7 at the top and never saved, was kept as a draft when
    // another page opened; a reload offers it (iPhone Safari ignores the leave-page question), and Keep brings it back
    await ep.reload(); await ep.waitForFunction(() => /Your draft from \d\d[A-Z]{3}\d{4} \d\d:\d\d isn't saved/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
    const offered2 = { start: (await line("start :")).ghost, bar: await bar() };
    n = await views(); await ep.click("button:text-is('Keep')"); await after(n);
    const keptDraft = { start: (await line("start :")).ghost, bar: await bar(), offer: /Your draft from/.test(await ep.evaluate(() => document.body.innerText)) };
    n = await views(); await ep.click(".top-bar button:text-is('Save')"); await after(n); await ep.reload(); await ep.waitForFunction(() => document.querySelectorAll(".code-hl .ln").length > 5 && document.body.dataset.idle === "1", null, { timeout: 30000 });
    const afterSave = { offer: /Your draft from/.test(await ep.evaluate(() => document.body.innerText)), start: (await line("start :")).ghost };
    ok(/count : 0/.test(offered2.start) && /count : 7/.test(keptDraft.start) && /changed/.test(keptDraft.bar) && !keptDraft.offer && !afterSave.offer && /count : 7/.test(afterSave.start),
      `2.0 editor: an edit not saved is a draft in SQLite; after a reload it's offered (start ${offered2.start}), Keep brings it back (${keptDraft.bar.match(/version.*changed/)?.[0]}, start ${keptDraft.start}), and Save clears it`);
    await ep.close();
    // on a phone: code first (its first line within the top fifth of the screen), Code, Preview, Blocks and Inspect at the
    // bottom, no sideways page scroll, and a key row on the keyboard with Sprout's symbols and names that fit
    const pp = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); pp.on("pageerror", e => pageErrors.push("2.0 editor phone: " + e.message));
    await pp.goto(BASE + "../2/editor/"); await pp.waitForFunction(() => document.querySelectorAll(".code-hl .ln").length > 5 && document.body.dataset.idle === "1", null, { timeout: 30000 });
    const look = await pp.evaluate(() => ({ top: document.querySelector(".code-hl .ln").getBoundingClientRect().top, segs: [...document.querySelectorAll(".segments button")].map(b => b.textContent).join(" "), dock: document.querySelector(".segments").getBoundingClientRect().bottom <= innerHeight, wide: document.documentElement.scrollWidth <= innerWidth }));
    await pp.tap(".code-ta"); await caret("{start count}", pp); await pp.evaluate(() => { const t = document.querySelector(".code-ta"), i = t.value.indexOf("{start count}") + 4; t.setSelectionRange(i, i); }); await pp.waitForTimeout(100);
    const kb = await pp.evaluate(() => { const b = document.querySelector(".keybar"); return { shown: !!b && !b.hidden, keys: b ? [...b.querySelectorAll(".keys button")].map(x => x.textContent).join(" ") : "", chips: b ? [...b.querySelectorAll(".chips button")].map(x => x.textContent) : [], wide: document.documentElement.scrollWidth <= innerWidth, dock: getComputedStyle(document.querySelector(".ide > .dock")).display }; });
    ok(look.top < 844 / 5 && look.segs === "Code Preview Blocks Inspect" && look.dock && look.wide && kb.shown && /^: := \[ \] \( \) \.\. \| " \{ \} indent$/.test(kb.keys) && kb.chips.includes("start") && kb.wide && kb.dock === "none",
      `2.0 editor on a phone: the first line of code ${Math.round(look.top)} px down, ${look.segs} at the bottom; typing, a key row (${kb.keys}) with names that fit (${kb.chips.join(", ")}) takes the bottom, and no sideways page scroll`);
    // blocks on a phone: the caret in the draw cell, Blocks; heading tapped, and the palette is there at once (drawn by the
    // host, no turn of the page), the view's words first, each with what it would give here; para put in; the preview
    // shows a para; back in Code, the text is what typing the same change gives
    { const pv = () => pp.evaluate(() => +document.body.dataset.views), pafter = n => pp.waitForFunction(n => +document.body.dataset.views > n && document.body.dataset.idle === "1", n, { timeout: 15000 }), act = async f => { const n = await pv(); await f(); await pafter(n); };
      const seg = name => act(() => pp.evaluate(() => document.activeElement?.blur()).then(() => pp.tap(`.segments button:text-is('${name}')`)));
      const typedText = (await pp.evaluate(() => document.querySelector(".code-ta").value)).replace('heading "Count', 'para "Count');
      await act(() => caret('heading "Count', pp)); await seg("Blocks");
      const shown = await pp.evaluate(() => ({ rows: document.querySelectorAll(".side .bk-row").length, value: !!document.querySelector(".side .bk-val"), is: /draw\s*is/.test(document.querySelector(".side .v-blocks").innerText) }));
      const open = await pp.evaluate(() => { const t0 = performance.now(); [...document.querySelectorAll(".side .bk-c")].find(c => c.textContent === "heading").click(); return { ms: performance.now() - t0, words: document.querySelectorAll(".palette .word").length } });
      await pp.waitForFunction(() => /a para "Count: 0"/.test(document.querySelector(".palette")?.innerText || ""), null, { timeout: 15000 });
      const offered = await pp.evaluate(() => [...document.querySelectorAll(".palette .word")].map(w => w.innerText.replace(/[⋮\s]+/g, " ").trim()).slice(0, 6));
      await act(() => pp.tap(".palette .word button:text-is('para')"));
      const closed = await pp.evaluate(() => document.querySelector(".palette").hidden);
      await seg("Preview"); const previewed = await pp.evaluate(() => ({ para: /Count: 0/.test(document.querySelector(".side .v-frame .v-para")?.textContent || ""), heading: !!document.querySelector(".side .v-frame .v-heading"), wide: document.documentElement.scrollWidth <= innerWidth }));
      await seg("Code"); const back = await pp.evaluate(() => document.querySelector(".code-ta").value);
      ok(shown.rows >= 6 && shown.value && shown.is && open.words > 5 && open.ms < 100 && offered.slice(0, 6).some(w => /^para a para "Count: 0"/.test(w)) && previewed.para && !previewed.heading && previewed.wide && closed && back === typedText,
        `2.0 editor blocks on a phone: the caret's draw cell as ${shown.rows} rows with their values; heading tapped, the palette drawn in ${open.ms.toFixed(1)} ms (${offered.slice(0, 6).join("; ").slice(0, 120)}…); para put in, the preview shows a para, and back in Code it's what typing gives`);
      // a path's steps (Smalltalk's inspect): on punch-list, s items tapped in its draw: what s and s items give now (2
      // fields; 3 records, as a table with dates DDMMMYYYY), and s's fields offered first, each with its value here
      await act(() => pp.tap(".top-bar button.name")); await act(() => pp.tap(".pop button:text-is('punch-list')"));
      await act(() => caret("    column (s items", pp)); await seg("Blocks");
      await pp.evaluate(() => [...document.querySelectorAll(".side .bk-c")].find(c => c.textContent === "items").click());
      await pp.waitForFunction(() => /3 records/.test(document.querySelector(".bk-steps")?.innerText || "") && /a field of s/.test(document.querySelector(".palette .word")?.innerText || "") && document.querySelector(".palette .word .bk-val"), null, { timeout: 15000 });
      const steps = await pp.evaluate(() => ({ steps: document.querySelector(".bk-steps").innerText.replace(/\s+/g, " "), first: [...document.querySelectorAll(".palette .word")].slice(0, 2).map(w => w.innerText.replace(/[⋮\s]+/g, " ").trim()) }));
      ok(/01DEC2026/.test(steps.steps) && !/2026-12-01/.test(steps.steps) && /^today a field of s "04DEC2026"$/.test(steps.first[0]) && /^items a field of s 3 records$/.test(steps.first[1]),
        `2.0 editor blocks: a path's chip tapped shows what each step gives now (${steps.steps.slice(0, 70)}…, dates as DDMMMYYYY), and the fields of the step before first, each with its value here (${steps.first.join("; ")})`);
      await act(() => pp.tap(".palette button:text-is('Close')").then(() => pp.tap(".segments button:text-is('Code')")));
      // a page that doesn't read while typing: the line marked where it is (a dot, the underline), its words once under the
      // code and on the key row; the other values stay, dimmed; mended, it all goes
      const end = await pp.evaluate(() => { const t = document.querySelector(".code-ta"), i = t.value.indexOf("\n\n", t.value.indexOf("status :")); t.focus(); t.setSelectionRange(i, i); return i });
      await act(() => pp.keyboard.type(" ("));
      const broken = await pp.evaluate(() => ({ lines: document.querySelectorAll(".code-hl .ln.bad").length, dots: document.querySelectorAll(".code-gut .bad").length, says: document.querySelector(".code-errs")?.innerText.replace(/\s+/g, " "), stale: document.querySelector(".v-code-edit").classList.contains("stale"),
        ghosts: document.querySelectorAll(".code-hl .gh:not(.err)").length, bar: document.querySelector(".keybar .hint")?.textContent }));
      await act(() => pp.keyboard.press("Backspace").then(() => pp.keyboard.press("Backspace")));
      const mended = await pp.evaluate(() => ({ strip: document.querySelector(".code-errs").innerText, bad: document.querySelectorAll(".code-hl .ln.bad").length }));
      ok(end > 0 && broken.lines === 1 && broken.dots === 1 && /^Line \d+ .+/.test(broken.says) && broken.stale && broken.ghosts > 3 && /^line \d+: /.test(broken.bar) && mended.strip === "" && mended.bad === 0,
        `2.0 editor: a page that doesn't read says so once, at its line (${broken.says}), on the key row (${broken.bar}), ${broken.ghosts} other values kept, dimmed; mended, it goes`); }
    await pp.close();
    }
    // the Sprout IDE (2/ide/, step 1): the library, the code and the live zone; a typed change redraws the preview from the
    // state it had; the events slider steps the preview back; the palette (Ctrl-Shift-P) finds commands, Go to anything
    // (Ctrl-P) a cell; a keystroke on the IDE's own page costs what the editor's does
    if (part("the Sprout IDE")) { const ictx = await browser.newContext({ viewport: { width: 1280, height: 900 } }), ip = await ictx.newPage(); ip.on("pageerror", e => pageErrors.push("2.0 IDE: " + e.message));
      ip.on("console", m => { if (m.type() === "error") pageErrors.push("2.0 IDE: " + m.text()); });
      const iviews = () => ip.evaluate(() => +document.body.dataset.views || 0), iafter = n => ip.waitForFunction(n => +document.body.dataset.views > n && document.body.dataset.idle === "1", n, { timeout: 15000 });
      const iact = async f => { const n = await iviews(); await f(); await iafter(n); }, shown = () => ip.evaluate(() => document.querySelector(".live .v-frame")?.textContent || "");
      await ip.goto(BASE + "../2/ide/"); await ip.waitForFunction(() => document.querySelectorAll(".code-hl .ln").length > 5 && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const calm = await ip.evaluate(() => ({ library: document.querySelector(".bench .library").getClientRects().length, events: !!document.querySelector(".bench .events"), standing: [...document.querySelectorAll(".bench > .top-bar > .v-label")].length, version: document.querySelector(".top-bar .name").title }));
      // play (decision 117): the first visit opens on an example, running, with Drag to change on its first number; that number
      // slides under the mouse, the result following while the text area keeps its own text, and one Undo takes it back;
      // Random change changes a number and Undo in the bar takes it back; Copy keeps the page as the person's own, and a
      // returning person gets it; an uncertain number's value shows its range; a text over several lines stays a text
      { const heading = () => ip.evaluate(() => document.querySelector(".live .v-frame .v-heading")?.textContent || ""), code = () => ip.evaluate(() => document.querySelector(".code-ta").value);
        const first = await ip.evaluate(() => ({ name: document.querySelector(".top-bar .name").textContent, fresh: document.querySelector(".bench").classList.contains("fresh"), told: document.querySelector(".told").innerText.replace(/\s+/g, " ").trim(), remix: !!document.querySelector(".top-bar .remix") && !document.querySelector(".top-bar .save"),
          nudge: getComputedStyle(document.querySelector(".num-mark.nudge"), "::after").content, shimmered: document.body.dataset.shimmered, tips: document.querySelector(".live .tips")?.innerText.replace(/\s+/g, " ") || "", notes: /#try : "Slide the loops/.test(document.querySelector(".code-ta")?.value || ""), band: !!document.querySelector(".bench > .told"), ready: +document.body.dataset.ready }));
        const spot = await ip.evaluate(() => { const r = document.querySelector(".num-mark.nudge").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } });
        await ip.mouse.move(spot.x, spot.y); const cursor = await ip.evaluate(() => document.querySelector(".code-ta").style.cursor);
        await ip.mouse.down(); for (let k = 1; k <= 5; k++) await ip.mouse.move(spot.x + 6 * k, spot.y); await ip.waitForFunction(() => /^8 loops across/.test(document.querySelector(".live .v-frame .v-heading")?.textContent || ""));
        const during = await ip.evaluate(() => ({ own: /across : 3,/.test(document.querySelector(".code-ta").value), painted: /across : 8,/.test(document.querySelector(".code-hl").textContent), bubble: document.querySelector(".num-mark.slide")?.dataset.now, ms: +document.body.dataset.slide }));
        await iact(() => ip.mouse.up()); await ip.waitForFunction(() => document.querySelector(".told .undo") && document.body.dataset.idle === "1");
        const slid = { code: /across : 8,/.test(await code()), told: await ip.evaluate(() => document.querySelector(".told").innerText.replace(/\s+/g, " ").trim()), mark: await ip.evaluate(() => !document.querySelector(".num-mark.slide, .num-mark.nudge")) };
        await iact(() => ip.keyboard.press("Control+z")); const undone = /across : 3,/.test(await code()) && /^3 loops across/.test(await heading());
        await ip.mouse.click(spot.x, spot.y); const caret = await ip.evaluate(() => { const t = document.querySelector(".code-ta"); return document.activeElement === t && t.selectionStart === t.selectionEnd && /^3?, down/.test(t.value.slice(t.selectionStart)) });
        await ip.mouse.move(spot.x, spot.y); await ip.mouse.down(); await ip.mouse.move(spot.x, spot.y + 30); await ip.mouse.move(spot.x + 2, spot.y + 44); await ip.mouse.up();
        const chosen = await ip.evaluate(() => { const t = document.querySelector(".code-ta"); return t.value.slice(t.selectionStart, t.selectionEnd) }), kept3 = /across : 3,/.test(await code());
        const was = await code(); await ip.click(".top-bar .surprise"); await ip.waitForFunction(was => document.querySelector(".code-ta").value !== was && document.querySelector(".told .undo") && document.body.dataset.idle === "1", was);
        const surprised = { told: await ip.evaluate(() => document.querySelector(".told .v-para").innerText), changed: (await code()).split("\n").filter((l, k) => l !== was.split("\n")[k]).length };
        await ip.click(".told .undo"); await ip.waitForFunction(was => document.querySelector(".code-ta").value === was && !document.querySelector(".told .undo") && document.body.dataset.idle === "1", was);
        await iact(() => ip.click(".top-bar .remix")); await ip.waitForFunction(() => document.querySelector(".bench.kept:not(.fresh)") && document.body.dataset.idle === "1");
        const mine = await ip.evaluate(() => ({ told: document.querySelector(".told").innerText.trim(), save: !!document.querySelector(".top-bar .save") && !document.querySelector(".top-bar .remix"), last: localStorage.getItem("sprout.ide.last") }));
        await ip.reload(); await ip.waitForFunction(() => document.querySelectorAll(".code-hl .ln").length > 5 && document.body.dataset.idle === "1", null, { timeout: 30000 });
        const again = await ip.evaluate(() => ({ name: document.querySelector(".top-bar .name").textContent, kept: !!document.querySelector(".bench.kept:not(.fresh)"), heading: document.querySelector(".live .v-frame .v-heading")?.textContent }));
        await iact(() => ip.keyboard.press("Control+Shift+P")); await iact(() => ip.keyboard.type("open an ex")); await iact(() => ip.keyboard.press("Enter")); await iact(() => ip.keyboard.type("uncertain")); await iact(() => ip.keyboard.press("Enter"));
        await ip.waitForFunction(() => document.querySelector(".code-hl .gh.unsure") && document.body.dataset.idle === "1");
        await iact(() => ip.evaluate(() => { const t = document.querySelector(".code-ta"); t.value += 'more : "the walk\n  and the bus {bus}\n  walk"\n'; t.dispatchEvent(new Event("input")) }));
        const unsure = await ip.evaluate(() => { const rows = [...document.querySelectorAll(".code-hl .ln")], at = rows.findIndex(r => r.textContent.startsWith("more :")), look = getComputedStyle(document.querySelector(".code-hl .gh.unsure"), "::before");
          return { ranges: [...document.querySelectorAll(".code-hl .gh.unsure")].map(g => g.textContent), raw: [...document.querySelectorAll(".code-hl .gh")].filter(g => /#kind/.test(g.textContent)).length, band: look.backgroundImage.includes("gradient") && parseFloat(look.width) > 10,
            text: [1, 2].map(k => rows[at + k].querySelector(".tx").innerHTML), problems: !!document.querySelector(".top-bar .problems") } });
        ok(!calm.library && !calm.events && !calm.standing && /^not saved yet: go to/.test(calm.version) && first.name === "a-curve-to-play-with" && first.fresh && first.told.trim() === ""   /* (a desk: the bar has Random change; the row's button is for a phone) */ && first.remix && /Drag to change/.test(first.nudge) && first.shimmered === first.name && first.notes && first.tips === "" && !first.band
          && cursor === "ew-resize" && during.own && during.painted && during.bubble === "8" && during.ms < 16 && slid.code && /^Line \d+: 3 became 8\. Undo/.test(slid.told) && slid.mark && undone && caret && chosen.length > 20 && kept3
          && /^Line \d+: \S+ became \S+\.$/.test(surprised.told) && surprised.changed === 1 && /is yours now/.test(mine.told) && mine.save && mine.last === first.name && again.name === first.name && again.kept && /^3 loops across/.test(again.heading)
          && unsure.ranges.length >= 4 && unsure.ranges.every(r => /^-?[\d.]+ to -?[\d.]+ \(P50 to P80\)$/.test(r)) && !unsure.raw && unsure.band && unsure.text.every(h => /^<i class="text">/.test(h) && !/class="(own|lib|unknown|path)/.test(h.replace(/<b>.*?<\/b>/g, ""))) && !unsure.problems,
          `2.0 IDE, play: calm until asked (the library folded, no events row before an event, no standing line: the version is the name's hint); the first visit opens ${first.name}, running, first view ${first.ready} ms after the page began (${first.told}; the code marks its first number ${first.nudge}; a shimmer on its first clean run; its notes whole under the result); a number dragged 30 px slides 3 to ${during.bubble}, the result following while the text area keeps its own text (${during.ms} ms of our work a frame), then ${slid.told.replace(/ Undo.*/, "")} and one Ctrl-Z takes it back; a click on it puts the caret, a drag down from it selects; Random change: ${surprised.told} and Undo takes it back; Copy: ${mine.told}, and a reload opens ${again.name}; an uncertain number shows ${unsure.ranges[0]} behind the accent's band; a text over three lines stays a text`);
        await iact(() => ip.keyboard.press("Control+p")); await iact(() => ip.keyboard.type("counter")); await iact(() => ip.keyboard.press("Enter")); await ip.waitForFunction(() => /Count: 0/.test(document.querySelector(".live .v-frame")?.textContent || "") && document.body.dataset.idle === "1"); }
      await iact(() => ip.click(".top-bar .wide:text-is('Library')"));
      const zones = await ip.evaluate(() => [".library", ".code", ".live"].map(z => document.querySelector(".bench " + z)?.getBoundingClientRect().width | 0));
      for (let i = 0; i < 3; i++) await iact(() => ip.click(".live .v-frame .v-button:text-is('Add one')"));
      await iact(() => ip.evaluate(() => { const t = document.querySelector(".code-ta"); t.value = t.value.replace('"Count: {state count}"', '"Total: {state count}"'); t.dispatchEvent(new Event("input")) }));
      const typed = await shown();
      await iact(() => ip.click(".events .step[title='Step back an event']"));
      const back = { preview: await shown(), said: await ip.evaluate(() => document.querySelector(".events .v-label").textContent), at: await ip.evaluate(() => document.querySelector(".events .v-slider").value) };
      await iact(() => ip.evaluate(() => { const s = document.querySelector(".events .v-slider"); s.value = 0; s.dispatchEvent(new Event("change")) }));
      const start = await shown();
      await iact(() => ip.keyboard.press("Control+Shift+P"));
      const pal = await ip.evaluate(() => ({ open: !!document.querySelector(".command-palette"), focus: document.activeElement === document.querySelector(".command-palette .v-text-box"), found: [...document.querySelectorAll(".command-palette .found")].map(b => b.textContent) }));
      await iact(() => ip.keyboard.type("fold lib")); await iact(() => ip.keyboard.press("Enter"));
      const folded = await ip.evaluate(() => ({ palette: !!document.querySelector(".command-palette"), library: document.querySelector(".bench .library").getBoundingClientRect().width }));
      await iact(() => ip.keyboard.press("Control+p")); await iact(() => ip.keyboard.type("upd")); await iact(() => ip.keyboard.press("Enter"));
      const went = await ip.evaluate(() => document.querySelector(".live .cell-name")?.textContent || "");
      await iact(() => ip.keyboard.press("Control+p")); await iact(() => ip.keyboard.type("ide")); await iact(() => ip.keyboard.press("Enter"));
      await ip.waitForFunction(() => document.querySelectorAll(".code-hl .ln").length > 200 && document.body.dataset.idle === "1");
      const cost = await ip.evaluate(() => { const t = document.querySelector(".code-ta"), was = t.value, at = was.indexOf("state line := event line"), ms = [];
        for (let n = 1; n <= 40; n++) { t.value = was.slice(0, at) + "x".repeat(n) + was.slice(at); const t0 = performance.now(); t.dispatchEvent(new Event("input")); ms.push(performance.now() - t0) }
        t.value = was; t.dispatchEvent(new Event("input")); ms.sort((a, b) => a - b); return { ms: ms[20], lines: was.split("\n").length } });
      await ip.waitForFunction(() => document.body.dataset.idle === "1");
      ok(zones.every(w => w > 150) && /Total: 3/.test(typed) && /Total: 2/.test(back.preview) && /^event 2 of 3/.test(back.said) && back.at === "2" && /Total: 0/.test(start)
        && pal.open && pal.focus && pal.found[0] === "Run the page again from its start" && !folded.palette && folded.library === 0 && /^update, line \d+/.test(went) && cost.ms < 3 && cost.lines > 250,
        `2.0 IDE: library, code and live zones (${zones.join(", ")} px); a typed change redraws the preview from its state (${typed}); the slider steps back (${back.preview}, ${back.said}) and to the start (${start}); Ctrl-Shift-P opens the palette, its box taking the keys (${pal.found.length} commands), fold lib and Enter folds the library; Ctrl-P, upd, Enter goes to ${went}; a keystroke ${cost.ms.toFixed(2)} ms on the IDE's own ${cost.lines} lines (median of 40)`);
      // step 2, errors and completion: on the IDE's own page a suggestion shows in under 2 ms; then in punch-list, with a
      // record closed in the preview, after state items 1 it offers that record's real fields, its value now (done: true,
      // not start's false); ercnt finds earliest-count; a mistake shows the value it was asked of and why; Use items fixes
      // one in a tap; Ctrl-Shift-M lists every problem and Enter jumps to one; a failed test shows expected beside got
      const hintMs = await ip.evaluate(() => { const t = document.querySelector(".code-ta"), was = t.value, at = was.indexOf("\n  next : event on match") + 1, ms = [];
        for (let n = 1; n <= 30; n++) { const typed = "  x : ide " + "pa".slice(0, 1 + n % 2) + "\n"; t.value = was.slice(0, at) + typed + was.slice(at); t.focus(); t.setSelectionRange(at + typed.length - 1, at + typed.length - 1); t.dispatchEvent(new Event("input")); ms.push(+document.body.dataset.hint) }
        const shown = document.querySelectorAll(".code-hints [data-i]").length; t.value = was; t.dispatchEvent(new Event("input")); ms.sort((a, b) => a - b); return { ms: ms[15], shown } });
      await ip.waitForFunction(() => document.body.dataset.idle === "1");
      await iact(() => ip.keyboard.press("Control+p")); await iact(() => ip.keyboard.type("punch-list")); await iact(() => ip.keyboard.press("Enter"));
      await ip.waitForFunction(() => document.querySelector(".code-ta").value.startsWith('title : "Punch list"') && document.querySelector(".live .v-frame") && document.body.dataset.idle === "1");
      await iact(() => ip.click(".live .v-frame .v-button:text-is('Close')"));
      const edit = async (from, to, caret) => iact(() => ip.evaluate(([from, to, caret]) => { const t = document.querySelector(".code-ta"); t.value = t.value.replace(from, to); const i = t.value.indexOf(caret) + caret.length; t.focus(); t.setSelectionRange(i, i); t.dispatchEvent(new Event("input")) }, [from, to, caret]));
      const offered = () => ip.evaluate(() => ({ items: [...document.querySelectorAll(".code-hints [data-i]")].map(b => [b.dataset.kind, b.querySelector("b").textContent]), card: document.querySelector(".code-hints .card")?.textContent || "" }));
      await edit("about :", "earliest-count : 1\nabout :", "earliest-count");   // (first: the page must run once with it, since the half-typed line below leaves a bracket open)
      await edit("  state event |\n", "  state event |\n  x : (state items 1 \n", "x : (state items 1 "); const live = await offered();
      for (let k = live.items.findIndex(x => x[1] === "done"); k > 0; k--) await ip.keyboard.press("ArrowDown"); const doneCard = (await offered()).card;
      await edit("\n  x : (state items 1 \n", "\n  x : ercnt\n", "x : ercnt");   // (the hints are worked out as the key goes down, from the names known then: a key up once the page has run again brings the page's)
      await ip.evaluate(() => document.querySelector(".code-ta").dispatchEvent(new KeyboardEvent("keyup", { key: "t" }))); const fuzzy = await offered();
      await edit("\n  x : ercnt\n", "\n", "earliest-count : 1"); await edit("earliest-count : 1\n", "late : (start items 9)\nlast : start itmes\n", "late");
      const told = await ip.evaluate(() => { const t = document.querySelector(".code-ta"), k = t.value.split("\n").findIndex(l => l.startsWith("late :")), ln = document.querySelectorAll(".code-hl .ln")[k];
        return { ghost: ln.querySelector(".gh.err")?.textContent || "", strip: document.querySelector(".code-errs").innerText.replace(/\s+/g, " "), bar: document.querySelector(".top-bar .problems")?.textContent } });
      await ip.evaluate(() => { const t = document.querySelector(".code-ta"), i = t.value.indexOf("last :"); t.focus(); t.setSelectionRange(i, i); t.dispatchEvent(new Event("keyup")) });
      const useIt = await ip.evaluate(() => document.querySelector(".code-errs .fix")?.textContent);
      await iact(() => ip.click(".code-errs .fix")); const fixed = await ip.evaluate(() => document.querySelector(".code-ta").value.includes("last : start items\n"));
      await edit('"2026-12-04"] = "late"', '"2026-12-04"] = "open"', "late :");
      await iact(() => ip.keyboard.press("Control+Shift+M")); const problems = await ip.evaluate(() => [...document.querySelectorAll(".command-palette .found")].map(b => b.textContent));
      await iact(() => ip.keyboard.press("ArrowDown")); await iact(() => ip.keyboard.press("Enter"));
      const jumped = await ip.evaluate(() => ({ cell: document.querySelector(".live .cell-name")?.textContent || "", vs: document.querySelector(".code-errs .vs")?.innerText.replace(/\s+/g, " ") || "", palette: !!document.querySelector(".command-palette") }));
      ok(hintMs.ms < 2 && hintMs.shown > 0 && live.items.slice(0, 5).map(x => x[1]).sort().join(" ") === "done due id trade what" && live.items.slice(0, 5).every(x => x[0] === "field") && /now "door-12"/.test(live.card) && /^done field\s*now true$/.test(doneCard)
        && fuzzy.items[0]?.[1] === "earliest-count" && /there are 3; the last is lamp-7/.test(told.ghost) && /^Line \d+ there's no part 9: ask for 1 to 3 Got there are 3; the last is lamp-7/i.test(told.strip) && told.bar === "2 problems"
        && useIt === "Use items" && fixed && problems.length === 2 && /^line \d+: this test gives false: expected "open", got "late"$/.test(problems[1]) && /^line \d+: there's no part 9: ask for 1 to 3 \(there are 3; the last is lamp-7\)$/.test(problems[0]) && /^tests, line \d+/.test(jumped.cell) && /^expected\s*"open"\s*got\s*"late"$/i.test(jumped.vs) && !jumped.palette,
        `2.0 IDE, errors and completion: a suggestion shows in ${hintMs.ms} ms on the IDE's own page; after state items 1, the record's real fields (${live.items.slice(0, 5).map(x => x[1]).join(", ")}; ${doneCard.replace(/\s+/g, " ")}, live from the preview); ercnt finds ${fuzzy.items[0]?.[1]}; a mistake says what it was asked of (${told.ghost}); ${useIt} fixes one in a tap; ${told.bar}, listed (${problems.join("; ")}) and Enter jumps (${jumped.cell}); a failed test: ${jumped.vs}`);
      // step 3, the library and the map: scan found by the library's search, its card from lib.sp's own note; Insert puts
      // it at the caret; Show or hide the map draws the page's cells, and a box tapped goes to that cell
      await iact(() => ip.keyboard.press("Control+Shift+P")); await iact(() => ip.keyboard.type("find a word")); await iact(() => ip.keyboard.press("Enter"));
      await ip.waitForFunction(() => document.activeElement?.classList.contains("lib-find")); await ip.keyboard.type("scan"); await ip.waitForFunction(() => /^scan/.test(document.querySelector(".lib-words button")?.textContent || ""));
      await ip.keyboard.press("Enter"); await ip.waitForFunction(() => document.querySelector(".lib-card .lib-head b")?.textContent === "scan");
      const scanCard = await ip.evaluate(() => document.querySelector(".lib-card").innerText.replace(/\s+/g, " "));
      // the keys reach the list too: a Down from the search box lands on the first word, and Down again on the next one
      await ip.fill(".lib-find", "scan"); await ip.keyboard.press("ArrowDown"); const arrowed = await ip.evaluate(() => document.activeElement?.textContent?.replace(/\s+/g, " ") || "");
      const at = await ip.evaluate(() => { const t = document.querySelector(".code-ta"), i = t.value.indexOf("\n\n") + 1; t.setSelectionRange(i, i); return i });
      await iact(() => ip.click(".lib-card [data-insert]"));
      const inserted = await ip.evaluate(at => { const t = document.querySelector(".code-ta"); return { put: t.value.slice(at, at + 5), caret: t.selectionStart - at } }, at);
      await iact(() => ip.evaluate(at => { const t = document.querySelector(".code-ta"); t.value = t.value.slice(0, at) + t.value.slice(at + 4); t.dispatchEvent(new Event("input")) }, at));
      await iact(() => ip.keyboard.press("Control+Shift+P")); await iact(() => ip.keyboard.type("map")); await iact(() => ip.keyboard.press("Enter"));
      await ip.waitForFunction(() => document.querySelectorAll(".v-page-map svg .box").length > 5 && document.querySelector(".v-page-map svg path"));
      const map = await ip.evaluate(() => ({ boxes: document.querySelectorAll(".v-page-map .box").length, lines: document.querySelectorAll(".v-page-map path").length, said: document.querySelector(".v-page-map").innerText.replace(/\s+/g, " ") }));
      await iact(() => ip.click(".v-page-map .box[data-name='close']")); const mapWent = await ip.evaluate(() => document.querySelector(".live .cell-name")?.textContent || "");
      ok(/^scan a word of a cell, Standard \(lib\.sp\), line \d+ Copy into the page Insert scan \[start, f\]: fold's running totals/.test(scanCard) && / gives \[1, 3, 6, 10\]/.test(scanCard) && /scan : \[/.test(scanCard) && /^scan/.test(arrowed) && inserted.put === "scan\n" && inserted.caret === 4 && map.boxes >= 8 && map.lines >= 4
        && /punch-list saved in close/.test(map.said) && /Standard \d+: .*each/.test(map.said) && /^close, line \d+/.test(mapWent),
        `2.0 IDE, library and map: Find a word in the library, scan typed, finds it (${scanCard.slice(0, 90)}…); Insert puts it at the caret; the map draws ${map.boxes} cells and ${map.lines} uses, the records (punch-list saved in close) and the rings; a box clicked goes to ${mapWent}`);
      // examples and libraries (2/ide/examples/, 2/ide/libraries/): 2/ide/check.mjs runs every example on both engines and in
      // the host's check, and every library word's example; Open an example lists them in order, and one picked opens as a
      // page not saved yet, running; an IDE library's word is copied into the page above the caret's cell, with the words it uses
      { const run = require("child_process").spawnSync(process.execPath, [path.join(__dirname, "../2/ide/check.mjs")], { encoding: "utf8" }), checked = run.stdout.trim().split("\n").pop();
        const names = JSON.parse(fs.readFileSync(path.join(__dirname, "../2/ide/examples/index.json"), "utf8"));
        await iact(() => ip.keyboard.press("Control+Shift+P")); await iact(() => ip.keyboard.type("open an ex")); await iact(() => ip.keyboard.press("Enter"));
        const listed = await ip.evaluate(() => [...document.querySelectorAll(".command-palette.examples .found")].map(b => b.textContent));
        await iact(() => ip.keyboard.type("life")); await iact(() => ip.keyboard.press("Enter"));
        await ip.waitForFunction(() => /Turn 0: 5 alive/.test(document.querySelector(".live .v-frame")?.textContent || "") && document.body.dataset.idle === "1");
        await iact(() => ip.click(".live .v-frame .v-button:text-is('Step')"));
        const life = await ip.evaluate(() => ({ name: document.querySelector(".top-bar .name").textContent, told: document.querySelector(".told").innerText, turn: document.querySelector(".live .v-frame .v-heading").textContent, problems: !!document.querySelector(".top-bar .problems"), text: document.querySelector(".code-ta").value }));
        const copy = async word => { await ip.fill(".lib-find", word); await ip.waitForFunction(w => document.querySelector(".lib-words button b")?.textContent === w, word); await ip.click(".lib-words button");
          const card = await ip.evaluate(() => document.querySelector(".lib-card .lib-head").innerText.replace(/\s+/g, " ")); await iact(() => ip.click(".lib-card [data-copy]")); return card };
        await ip.evaluate(() => { const t = document.querySelector(".code-ta"), i = t.value.indexOf("glider :"); t.focus(); t.setSelectionRange(i + 3, i + 3) });
        const card = await copy("deviation"), copied = await ip.evaluate(() => { const v = document.querySelector(".code-ta").value, at = w => v.indexOf("\n" + w + " :"); return { order: [at("#average"), at("average"), at("#deviation"), at("deviation"), at("glider")], problems: !!document.querySelector(".top-bar .problems") } });
        await copy("average"); const twice = await ip.evaluate(() => document.querySelector(".code-ta").value.split("\naverage :").length - 1);
        // a Sprout word (lib.sp's spread, which its page lacks until copied) copied in: the page has it once, and no problem
        await iact(() => ip.evaluate(() => { const t = document.querySelector(".code-ta"), i = t.value.indexOf("glider :"); t.focus(); t.setSelectionRange(i + 3, i + 3) }));
        await copy("spread"); const sprout = await ip.evaluate(() => ({ once: document.querySelector(".code-ta").value.split("\nspread :").length - 1, problems: !!document.querySelector(".top-bar .problems") }));
        ok(/^all passed: \d+ examples/.test(checked) && run.status === 0 && listed.length === names.length && names.length >= 12 && listed[0] === "Hello and names" && life.name === "life" && /an example, not saved yet/.test(life.told) && /^Turn 1: 5 alive/.test(life.turn) && !life.problems
          && life.text === fs.readFileSync(path.join(__dirname, "../2/ide/examples/11-life.sp"), "utf8") && /^deviation the IDE's Statistics library \(statistics\.sp\), line \d+ Copy into the page Insert$/.test(card) && copied.order.every((at, k, all) => at > 0 && (!k || at > all[k - 1])) && !copied.problems && twice === 1 && sprout.once === 1 && !sprout.problems,
          `2.0 IDE, examples and libraries: ${checked}; Open an example lists ${listed.length} (${listed.slice(0, 3).join(", ")}…); Life opens as ${life.name}, not saved (${life.told.trim()}), running (${life.turn} after a Step); Copy into the page puts deviation and the average it uses above the caret's cell (${card}), once`); }
      // puzzles and Send this page (2/ide/puzzles/, link.js, more.js; decision 118): Puzzles in the command list shows them,
      // gentle first; one picked opens as the person's own page, not saved, its check not yet satisfied; solved, the check
      // turns green and this device remembers it; Send this page makes a link holding the page, and opened in another tab
      // it is the same text, running, not saved. A page from a link is untrusted: it runs as any page here does, its
      // saves stood in for, its picture from elsewhere never asked for, its link that would run script plain text (the host's check, decision 119)
      { const names = JSON.parse(fs.readFileSync(path.join(__dirname, "../2/ide/puzzles/index.json"), "utf8")), code = pg => pg.evaluate(() => document.querySelector(".code-ta").value);
        const idePage = pg => pg.evaluate(() => ({ name: document.querySelector(".top-bar .name")?.textContent, told: document.querySelector(".told")?.innerText.trim(), check: document.querySelector(".puzzle .puzzle-check")?.textContent, met: !!document.querySelector(".puzzle.met"), problems: !!document.querySelector(".top-bar .problems"),
          green: getComputedStyle(document.querySelector(".puzzle .puzzle-check") ?? document.body).color, kept: localStorage.getItem("taskiap.ide.puzzles"), next: document.querySelector(".puzzle .next")?.textContent, hash: location.hash }));
        await iact(() => ip.keyboard.press("Control+Shift+P")); await iact(() => ip.keyboard.type("puzzles")); await iact(() => ip.keyboard.press("Enter"));
        const listed = await ip.evaluate(() => [...document.querySelectorAll(".puzzle-sheet .pick")].map(b => b.textContent));
        await iact(() => ip.click(".puzzle-sheet .pick:text-is('The cookie jar')")); const begun = await idePage(ip), first = (await code(ip)).split("\n")[0];
        await iact(() => ip.evaluate(() => { const t = document.querySelector(".code-ta"); t.value = t.value.replace("cookies + 0", "cookies - 1"); t.dispatchEvent(new Event("input")) }));
        await ip.waitForFunction(() => document.querySelector(".puzzle.met") && document.body.dataset.idle === "1"); const solved = await idePage(ip);
        await iact(() => ip.keyboard.press("Control+Shift+P")); await iact(() => ip.keyboard.type("send this")); await iact(() => ip.keyboard.press("Enter"));
        await ip.waitForFunction(() => document.querySelector(".send-sheet .send-link") && document.body.dataset.idle === "1");
        const link = await ip.evaluate(() => document.querySelector(".send-link").textContent), said = await ip.evaluate(() => document.querySelector(".send-said").textContent);
        const lp = await ictx.newPage(), asked = [], refused = []; lp.on("pageerror", e => pageErrors.push("2.0 IDE, a link: " + e.message));   // a picture from elsewhere: never asked for (were it, the page's own policy would refuse it)
        lp.on("request", r => { if (r.url().includes("example.invalid")) asked.push(r.url()) }); lp.on("requestfailed", r => { if (r.url().includes("example.invalid") && r.failure()?.errorText === "csp") refused.push(r.url()) });
        await lp.goto(link); await lp.waitForFunction(() => document.querySelector(".puzzle.met") && document.body.dataset.idle === "1", null, { timeout: 30000 }); const linked = await idePage(lp), same = await code(lp) === await code(ip);
        const sly = 'kind : "app"\nstart : [taps : 0]\ngrab : [name : "counter", source : "taken"] save\nupdate : [state event | [name : "counter", source : "gone"] save, state taps := (state taps + 1), state]\ndraw : [state | column [heading "Ça va: {state taps}", image ["https://example.invalid/leak.png?{state taps}", "a picture"], link ["javascript:document.body.dataset.taken=1", [label "a link"]], button ["Tap", "tap"]]]\n';
        const made = await lp.evaluate(async sly => { const L = await import(new URL("link.js", location.href).href), long = await L.make("long", Array.from({ length: 3000 }, (_, k) => `name-${k * 7919 % 3001} : ${k * 31 % 977}`).join("\n"), location.href); return { link: (await L.make("Café du coin", sly, location.href)).address, long: long.long, limit: L.LIMIT } }, sly);
        await lp.goto(made.link); await lp.waitForFunction(() => document.querySelector(".top-bar .name")?.textContent === "café-du-coin" && /Ça va: 1/.test(document.querySelector(".live .v-frame")?.textContent || "") && document.body.dataset.idle === "1", null, { timeout: 30000 });
        const lact = async f => { const n = await lp.evaluate(() => +document.body.dataset.views || 0); await f(); await lp.waitForFunction(n => +document.body.dataset.views > n && document.body.dataset.idle === "1", n, { timeout: 15000 }) };
        await lact(() => lp.click(".live .v-frame .v-button:text-is('Tap')")); await lp.click(".live .v-frame a"); await lp.waitForTimeout(150);
        const wild = { ...(await idePage(lp)), text: await code(lp), preview: await lp.evaluate(() => document.querySelector(".live .v-frame .v-heading").textContent), taken: await lp.evaluate(() => document.body.dataset.taken ?? ""), said: await lp.evaluate(() => document.querySelector(".live .v-frame .v-heading + .v-label")?.textContent), at: lp.url() };
        await lact(() => lp.keyboard.press("Control+p")); await lact(() => lp.keyboard.type("counter")); await lact(() => lp.keyboard.press("Enter"));
        await lp.waitForFunction(() => document.querySelector(".top-bar .name")?.textContent === "counter" && document.body.dataset.idle === "1"); const counter = (await code(lp)).split("\n")[0]; await lp.close();
        ok(listed.length === names.length && names.length === 12 && listed[0] === "Get 20 with brackets" && begun.name === "the-cookie-jar" && /a puzzle, not saved yet/.test(begun.told) && begun.check === "Not yet" && !begun.met && !begun.problems && first === '#puzzle : "05-the-cookie-jar"'
          && solved.check === "Satisfied" && solved.green === "rgb(31, 122, 77)" && begun.green !== solved.green && solved.kept === '["05-the-cookie-jar"]' && solved.next === "Next puzzle" && /#page=[cp]\.[A-Za-z0-9_-]+$/.test(link) && link.length < 400 && /characters/.test(said)
          && same && linked.met && linked.name === "the-cookie-jar" && /a page from a link, running here and not saved/.test(linked.told) && linked.hash === "" && made.long > made.limit && made.limit === 8000
          && wild.text === sly && wild.preview === "Ça va: 2" && wild.taken === "" && asked.length === 0 && refused.length === 0 && wild.said === "A picture from another site is not shown here." && /\/2\/ide\/$/.test(wild.at) && counter === 'title : "Counter"',
          `2.0 IDE, puzzles and Send this page: Puzzles lists ${listed.length} (${listed.slice(0, 3).join(", ")}…); The cookie jar opens as ${begun.name}, not saved, its check ${begun.check}; solved, it says ${solved.check} in green, remembered on this device (${solved.kept}), ${solved.next} offered; Send this page makes a link of ${link.length} characters (${said}); opened in another tab it is the same text as ${linked.name}, satisfied, not saved, the address cleared; a page ${made.long} characters long as a link is refused (${made.limit} at most); a page from a link with accents runs (${wild.preview}), saves nothing (counter is still ${counter}), asks for no picture from elsewhere (${asked.length} requests: ${wild.said}) and its script link goes nowhere`); }
      // tutorials (2/ide/tutorials/, tutorial.js; decision 122): Tutorials in the command list shows the series on one screen; a step
      // picked opens as a page of its own, not saved, over a page the person has changed and not saved; Next step twice and the page is
      // the third step's, Previous step the second's; What changed shows the lines the step adds, marked, and puts them away; and
      // the person's page is as it was, its changes still offered as a draft
      { const tut = JSON.parse(fs.readFileSync(path.join(__dirname, "../2/ide/tutorials/index.json"), "utf8"))[0], step = k => fs.readFileSync(path.join(__dirname, `../2/ide/tutorials/${tut.name}/${tut.steps[k - 1].file}.sp`), "utf8");
        const code = () => ip.evaluate(() => document.querySelector(".code-ta").value), bar = () => ip.evaluate(() => ({ name: document.querySelector(".top-bar .name")?.textContent, strip: document.querySelector(".tutorial")?.innerText.replace(/\s+/g, " ").trim() ?? "", told: document.querySelector(".told")?.innerText.trim(), problems: !!document.querySelector(".top-bar .problems"), game: document.querySelector(".live .v-frame .v-heading")?.textContent ?? "" }));
        await iact(() => ip.keyboard.press("Control+p")); await iact(() => ip.keyboard.type("counter")); await iact(() => ip.keyboard.press("Enter"));
        await ip.waitForFunction(() => document.querySelector(".top-bar .name")?.textContent === "counter" && document.body.dataset.idle === "1"); const mine = await code(), changed = mine + "mine : 5\n";
        await iact(() => ip.fill(".code-ta", changed)); await ip.waitForFunction(() => document.body.dataset.idle === "1");
        await iact(() => ip.keyboard.press("Control+Shift+P")); await iact(() => ip.keyboard.type("tutorials")); await iact(() => ip.keyboard.press("Enter"));
        const listed = await ip.evaluate(() => ({ steps: [...document.querySelectorAll(".tutorial-sheet .pick")].map(b => b.textContent), summaries: document.querySelectorAll(".tutorial-sheet .step-summary").length, fits: (r => r.bottom <= innerHeight)(document.querySelector(".tutorial-sheet").getBoundingClientRect()) }));
        await iact(() => ip.click(".tutorial-sheet .pick >> nth=0")); await ip.waitForFunction(() => document.querySelector(".live .v-frame .v-heading") && document.body.dataset.idle === "1"); const one = { ...(await bar()), text: await code() };
        await iact(() => ip.click(".tutorial .next")); const two = { ...(await bar()), text: await code() }; await iact(() => ip.click(".tutorial .next")); const three = { ...(await bar()), text: await code() };
        await iact(() => ip.click(".tutorial .previous")); const back = { ...(await bar()), text: await code() };
        await iact(() => ip.click(".tutorial-said .changes")); const added = await ip.evaluate(() => ({ lines: [...document.querySelectorAll(".added-lines .bar")].map(l => l.textContent), marked: getComputedStyle(document.querySelector(".added-lines .bar") ?? document.body).backgroundColor !== "rgba(0, 0, 0, 0)", notice: document.querySelector(".tutorial-notice")?.textContent, tried: document.querySelector(".tutorial-try")?.textContent }));
        await iact(() => ip.click(".tutorial-said .changes")); const put = await ip.evaluate(() => document.querySelectorAll(".added-lines .bar").length);
        await iact(() => ip.keyboard.press("Control+p")); await iact(() => ip.keyboard.type("counter")); await iact(() => ip.keyboard.press("Enter"));
        await ip.waitForFunction(() => document.querySelector(".top-bar .name")?.textContent === "counter" && document.body.dataset.idle === "1"); const home = { ...(await bar()), text: await code() }, kept = await ip.evaluate(() => document.querySelector(".told")?.innerText ?? "");
        ok(listed.steps.length === tut.steps.length && listed.steps[0] === tut.steps[0].title && listed.summaries === tut.steps.length && listed.fits
          && one.name === "five-letters-1" && one.text === step(1) && /^1 of 8: A row of squares Next step/.test(one.strip) && one.game === "Five Letters" && !one.problems && /not saved yet/.test(one.told)
          && two.name === "five-letters-2" && two.text === step(2) && /^‹ Previous 2 of 8/.test(two.strip) && three.name === "five-letters-3" && three.text === step(3) && three.text !== two.text && !three.problems
          && back.name === "five-letters-2" && back.text === step(2) && added.lines.length > 0 && added.lines.length < 12 && added.marked && /^A text-box sends/.test(added.notice) && /^Try: /.test(added.tried) && put === 0
          && home.name === "counter" && home.strip === "" && /draft/.test(kept) && (await ip.evaluate(() => document.querySelector(".code-ta").value)) === mine,
          `2.0 IDE, tutorials: Tutorials lists ${listed.steps.length} steps on one screen (${listed.steps.slice(0, 2).join(", ")}…); the first opens as ${one.name}, not saved (${one.strip}), over a page of mine with a change not saved; Next step twice gives ${three.name} (${three.strip}), Previous step ${back.name}; What changed shows ${added.lines.length} added lines, marked, and puts them away; my page is back as ${home.name}, its change offered as a draft (${kept.replace(/\s+/g, " ")})`); }
      await ictx.close(); }
    // the IDE on a phone (decision 117): it opens on the result, filling the screen, Run at the foot; the foot's words and a
    // swipe go between the code, the result and the library; a thumb dragged sideways from a number slides it (the keyboard
    // stays down, the panes stay put) and Undo takes it back; dragged down from it, the code scrolls; typing, the bars
    // step aside for one key row; held sideways the code and the result share the screen
    if (part("the Sprout IDE on a phone")) { const hctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), hp = await hctx.newPage(); hp.on("pageerror", e => pageErrors.push("2.0 IDE on a phone: " + e.message));
      const cdp = await hctx.newCDPSession(hp), touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
      const drag = async (x0, y0, x1, y1, steps = 8) => { await touch("touchStart", x0, y0); for (let k = 1; k <= steps; k++) { await touch("touchMove", x0 + (x1 - x0) * k / steps, y0 + (y1 - y0) * k / steps); await hp.waitForTimeout(16) } await touch("touchEnd") };
      const at = () => hp.evaluate(() => ({ zone: document.body.dataset.zone, said: /zone-(\w+)/.exec(document.querySelector(".bench").className)[1], left: Math.round(document.querySelector(".bench > .zones").scrollLeft) }));
      const rest = z => hp.waitForFunction(z => document.body.dataset.zone === z && document.querySelector(".bench").classList.contains("zone-" + z) && document.body.dataset.idle === "1" && Math.abs(document.querySelector(".bench > .zones").scrollLeft - document.querySelector(".bench .zones > ." + z).offsetLeft) < 1, z).then(() => hp.waitForTimeout(150));
      await hp.goto(BASE + "../2/ide/"); await hp.waitForFunction(() => document.querySelectorAll(".code-hl .ln").length > 5 && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const opened = await hp.evaluate(() => { const box = q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round) };
        return { zone: document.body.dataset.zone, live: box(".bench .live"), bar: box(".bench > .top-bar"), dock: box(".bench > .dock"), run: box(".bench > .dock .run"), words: [...document.querySelectorAll(".bench > .dock .segments .v-button")].map(b => b.textContent).join(" "),
          told: getComputedStyle(document.querySelector(".bench .told")).position, wide: document.documentElement.scrollWidth, high: document.documentElement.scrollHeight, foot: document.querySelector(".bench .library .fine").innerText, heading: document.querySelector(".live .v-frame .v-heading").textContent } });
      await drag(60, 420, 350, 424); await rest("code"); const coded = await at();
      await hp.tap(".bench > .dock .segments .v-button:nth-child(2)"); await rest("live"); const swiped = await at();
      await drag(330, 420, 40, 424); await rest("library"); const third = await at();
      await hp.tap(".bench > .dock .segments .v-button:nth-child(1)"); await rest("code");
      const spot = await hp.evaluate(() => { const r = document.querySelector(".num-mark.nudge").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } });
      await touch("touchStart", spot.x, spot.y); for (let k = 1; k <= 6; k++) { await touch("touchMove", spot.x + 8 * k, spot.y + 1); await hp.waitForTimeout(30) }
      await hp.waitForFunction(() => /^9 loops across/.test(document.querySelector(".live .v-frame .v-heading")?.textContent || ""));
      const during = await hp.evaluate(() => ({ own: /across : 3,/.test(document.querySelector(".code-ta").value), bubble: document.querySelector(".num-mark.slide")?.dataset.now, ms: +document.body.dataset.slide }));
      await touch("touchEnd"); await hp.waitForFunction(() => document.querySelector(".told .undo") && document.body.dataset.idle === "1");
      const slid = await hp.evaluate(() => ({ code: /across : 9,/.test(document.querySelector(".code-ta").value), keyboard: document.activeElement === document.querySelector(".code-ta"), left: document.querySelector(".bench > .zones").scrollLeft, told: document.querySelector(".told").innerText.replace(/\s+/g, " ").trim() }));
      await hp.tap(".told .undo"); await hp.waitForFunction(() => /across : 3,/.test(document.querySelector(".code-ta").value) && !document.querySelector(".told .undo") && document.body.dataset.idle === "1");
      await drag(spot.x, spot.y + 300, spot.x + 3, spot.y + 60); await hp.waitForTimeout(300);
      const scrolled = await hp.evaluate(() => ({ top: document.querySelector(".bench .code").scrollTop, code: /across : 3,/.test(document.querySelector(".code-ta").value) }));
      await hp.evaluate(() => { document.querySelector(".bench .code").scrollTop = 0 }); await hp.tap(".code-ta", { position: { x: 200, y: 300 } }); await hp.waitForFunction(() => document.querySelector(".keybar:not([hidden]) .keys button") && document.body.classList.contains("typing"));
      const typing = await hp.evaluate(() => ({ keys: [...document.querySelectorAll(".keybar .keys button")].slice(0, 7).map(b => b.textContent).join(" "), rows: new Set([...document.querySelectorAll(".keybar .keys button, .keybar .chips button")].map(b => Math.round(b.getBoundingClientRect().top))).size,
        bars: [".bench > .top-bar", ".bench > .dock"].map(q => document.querySelector(q).getClientRects().length).join(" "), code: Math.round(document.querySelector(".bench .code").getBoundingClientRect().top) }));
      await hp.evaluate(() => { const t = document.querySelector(".code-ta"), i = t.value.indexOf("points : 96") + 11; t.setSelectionRange(i, i); t.setRangeText("\nmore : poi", i, i, "end"); t.dispatchEvent(new Event("input")) }); await hp.waitForFunction(() => document.querySelector(".keybar .chips button"));
      const chip = await hp.evaluate(() => document.querySelector(".keybar .chips button").textContent);
      await hp.evaluate(() => { const t = document.querySelector(".code-ta"), i = t.value.indexOf("\nmore : poi"); t.setRangeText("", i, i + 11, "end"); t.dispatchEvent(new Event("input")) });
      await hp.tap(".keybar .keys button[data-k=Done]"); await hp.waitForFunction(() => !document.body.classList.contains("typing") && document.querySelector(".bench > .dock").getClientRects().length && document.body.dataset.idle === "1");
      await hp.setViewportSize({ width: 844, height: 390 }); await hp.waitForTimeout(300);
      const sideways = await hp.evaluate(() => { const box = q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom].map(Math.round) }; return { code: box(".bench .code"), live: box(".bench .live"), dock: box(".bench > .dock"), wide: document.documentElement.scrollWidth } });
      ok(opened.zone === "live" && opened.live[0] === 0 && opened.live[2] === 390 && opened.live[1] === opened.bar[3] && opened.bar[3] <= 46 && opened.live[3] === opened.dock[1] && opened.dock[3] === 844 && opened.run[3] > 800 && opened.run[3] - opened.run[1] >= 48 && opened.words === "Code Result Library" && opened.told === "fixed" && opened.wide === 390 && opened.high === 844
        && /© 2026 TaskIAP\. Released under the MIT licence\./.test(opened.foot) && !/Demonstration only/.test(opened.foot) && /^3 loops across/.test(opened.heading) && coded.left === 0 && coded.said === "code" && swiped.left === 390 && swiped.said === "live" && third.left === 780
        && during.own && during.bubble === "9" && during.ms < 33 && slid.code && !slid.keyboard && slid.left === 0 && /^Line \d+: 3 became 9\. Undo/.test(slid.told) && scrolled.top > 100 && scrolled.code
        && typing.keys === ': := [ ] | .. "' && typing.rows === 1 && typing.bars === "0 0" && typing.code === 0 && chip === "points" && sideways.code[0] === 0 && sideways.code[1] === sideways.live[0] && sideways.live[1] === sideways.dock[0] && sideways.dock[1] === 844 && sideways.code[1] > 350 && sideways.wide === 844,
        `2.0 IDE on a phone: it opens on the result (${opened.heading}), from the ${opened.bar[3]} px bar to the foot, nothing scrolling but the zones, told floating (${opened.told}) and the demonstration's line at the library's foot; the foot says ${opened.words} with Run ${opened.run[3] - opened.run[1]} px tall at the bottom; a swipe goes to the code, Result at the foot goes back and a swipe on to the library, the page's zone following; a thumb dragged 48 px from a number slides 3 to ${during.bubble} (${during.ms} ms of our work a frame), the keyboard down and the panes still, and Undo takes it back; dragged down from the number the code scrolls ${Math.round(scrolled.top)} px; typing, the bars step aside for one key row (${typing.keys}, then ${chip} for poi); held sideways the code (${sideways.code[1]} px) and the result share the screen beside the foot's rail`);
      await hctx.close(); }
    // a page draws what it likes (decision 119): in the apps' shell a picture from another site is never asked for (a
    // server on another port counts what reaches it) and a sentence stands in its place, the shell's own policy refuses
    // one made by hand, and a link that would run script is plain text; this site's pictures, a data address and
    // ordinary links work as before. The page is a made-up app, served only to this test
    if (part("pages from other sites")) { const hits = [], other = require("http").createServer((q, r) => { hits.push(q.url); r.end() }); await new Promise(done => other.listen(0, "127.0.0.1", done));
      const away = `http://127.0.0.1:${other.address().port}/leak.png`, dot = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
      const sly = `title : "Sly"\nkind : "app"\nstart : [taps : 0]\nupdate : [state event | state taps := (state taps + 1), state]\ndraw : [state | column [heading "Taps: {state taps}", image ["${away}?{state taps}", "elsewhere"], image ["/icons/core-64.png", "here"], image ["${dot}", "a dot"], link ["javascript:document.body.dataset.taken=1", [label "a sly link"]], link ["mailto:someone@example.com", [label "write"]], link ["./", [label "the apps"]], button ["Tap", "tap"]]]\n`;
      const sctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), sp = await sctx.newPage(); sp.on("pageerror", e => pageErrors.push("2.0 a sly page: " + e.message));
      await sctx.route("**/2/apps/sly.sp", r => r.fulfill({ status: 200, contentType: "text/plain", body: sly }));
      const shown = n => sp.waitForFunction(n => document.querySelector("#app .v-heading")?.textContent === "Taps: " + n && document.body.dataset.idle === "1", n, { timeout: 30000 });
      await sp.goto(BASE + "../2/apps/app.html?name=sly"); await shown(1); await sp.click("#app .v-button:text-is('Tap')"); await shown(2);
      await sp.click("#app .v-link:has-text('a sly link')"); await sp.waitForFunction(() => [...document.querySelectorAll("#app img")].every(i => i.complete));
      const byHand = await sp.evaluate(away => new Promise(done => { const i = new Image(); i.onload = () => done("loaded"); i.onerror = () => done("refused"); i.src = away + "?by-hand" }), away);
      const got = await sp.evaluate(() => ({ pictures: [...document.querySelectorAll("#app img")].map(i => `${i.alt} ${i.naturalWidth}`), said: document.querySelector("#app .v-heading + .v-label")?.textContent, taken: document.body.dataset.taken ?? "",
        links: [...document.querySelectorAll("#app .v-link")].map(a => a.getAttribute("href") ?? "none"), policy: document.querySelector("meta[http-equiv=Content-Security-Policy]")?.content }));
      await sctx.close(); await new Promise(done => other.close(done));
      const built = ["rfi", "site", "pulse", "home"].map(n => fs.readFileSync(path.join(__dirname, `../2/apps/${n}.html`), "utf8")), editor = fs.readFileSync(path.join(__dirname, "../2/editor/index.html"), "utf8");
      ok(hits.length === 0 && byHand === "refused" && got.said === "A picture from another site is not shown here." && got.pictures.join("; ") === "here 64; a dot 1" && got.taken === "" && got.links.join(" ") === "none mailto:someone@example.com ./"
        && got.policy === "img-src 'self' data: blob: https://tile.openstreetmap.org" && [...built, editor].every(h => h.includes(`content="${got.policy}"`)),
        `2.0 host, what a page may draw: a picture from another site makes ${hits.length} requests there (${got.said}; one made by hand is ${byHand} by the shell's policy: ${got.policy}), this site's and a data address load (${got.pictures.join("; ")}), a script link is plain text and runs nothing (links: ${got.links.join(", ")}); the pages as built and the editor carry the policy`); }
    // the apps (2/apps/): each app gets one test like this, on a phone: open it from the list, do its main action, reload, and
    // find it saved (its Sprout-level checks are its tests cell, run by node 2/sprout/tests.js). They show CORE's own
    // records (one store, decision 80): the demonstration's project in view, today the demonstration's 19APR2027
    if (part("the apps on a phone")) { const actx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), ap = await actx.newPage(); ap.on("pageerror", e => pageErrors.push("2.0 apps: " + e.message));
      const aviews = () => ap.evaluate(() => +document.body.dataset.views || 0), aafter = n => ap.waitForFunction(n => +document.body.dataset.views > n && document.body.dataset.idle === "1", n, { timeout: 15000 });
      const notice = () => ap.evaluate(() => ({ notice: /^© 2026 TaskIAP\. Released under the MIT licence\.$/.test(document.querySelector("footer").innerText.trim()) && !/Demonstration only/.test(document.body.innerText) && !document.querySelector(".experiment, .demochip"), wide: document.documentElement.scrollWidth <= innerWidth, late: document.querySelectorAll(".box .v-chip.late").length }));
      const idsOf = re => ap.evaluate(re => [...document.querySelectorAll(".box")].map(b => (b.innerText.match(new RegExp(re)) || [])[0]).filter(Boolean).join(" "), re);
      // the TaskIAP front page under 2/ (BETA since 15DEC2026: no 1.0, no 2.0): its sections, every app and register in the apps list one tap away, the BETA tag
      { await ap.goto(BASE + "../2/"); await ap.waitForSelector("#apps-now a", { timeout: 20000 });
        const fp = await ap.evaluate(() => ({ heads: [...document.querySelectorAll(".front section > h2")].map(h => h.firstChild.textContent.trim()).join(" · "), beta: document.querySelector("h1 small.beta")?.textContent, old: (document.body.innerText.match(/\b[12]\.0\b/g) || []).join(" "),
          here: [...document.querySelectorAll("#apps-now a, #registers-now a")].map(a => a.href), hidden: [...document.querySelectorAll("a[href]")].map(a => a.getAttribute("href")).filter(u => /^\/(workspace|pulse|parametricIDE|pmp-field-drill|help|perf|source|whitepaper)\/|^\/download\.html|^(\/2\/)?(editor|ide)\/|sprout-beside\.html|^(\/2\/)?lab\/(perf\.html|stress|xtrud2|bloom|lily|[1-6]-)/.test(u)),
          wide: document.documentElement.scrollWidth <= innerWidth, notice: /© 2026 TaskIAP\. Released under the MIT licence\./.test(document.body.innerText) && !/Demonstration only/.test(document.body.innerText) }));
        const listed = [...fs.readFileSync(path.join(__dirname, "../2/apps/index.html"), "utf8").matchAll(/<li><a href="([^"]+)"/g)].map(m => new URL(m[1], BASE + "../2/apps/").href), missing = listed.filter(u => !fp.here.includes(u));
        ok(fp.heads === "Apps · Registers · The lab" && fp.beta === "BETA" && !fp.old && !fp.hidden.length && fp.wide && fp.notice && listed.length > 40 && !missing.length,
          `TaskIAP's front page under 2/: its sections (${fp.heads}), the BETA tag, no 1.0 or 2.0 in its text${fp.old ? " (" + fp.old + ")" : ""}, no link to a hidden page${fp.hidden.length ? " (" + fp.hidden.join(", ") + ")" : ""}, all ${listed.length} apps and registers of the apps list one tap away${missing.length ? " (missing: " + missing.join(", ") + ")" : ""}`); }
      { await ap.goto(BASE + "../"); await ap.waitForURL(/\/2\/apps\/home\.html$/, { timeout: 20000 }); await ap.waitForSelector("#nav a", { timeout: 20000 });   // and the site's entry (the owner, 16DEC2026: TaskIAP is TaskIAP): / opens the project home at once (a script; a refresh and a plain link with no script; no noindex) and keeps what a shared link shows; what the old front page linked is in the menu, beside the apps
        const notesCheck = require("child_process").spawnSync(process.execPath, [path.join(__dirname, "../tools/notes/build.mjs"), "--check"], { encoding: "utf8" });
        const front = await (await ap.request.get(BASE + "../")).text(), meta = k => (front.match(new RegExp(`<meta (?:name|property)="${k}" content="([^"]+)"`)) || [])[1];
        const sent = /<script>location\.replace\("2\/apps\/home\.html"/.test(front) && /<meta http-equiv="refresh" content="0; url=2\/apps\/home\.html">/.test(front) && /<a href="2\/apps\/home\.html">/.test(front) && !/noindex/.test(front);
        const share = { title: (front.match(/<title>([^<]*)<\/title>/) || [])[1], missing: ["description", "twitter:card", "og:type", "og:site_name", "og:title", "og:description", "og:url", "og:image"].filter(k => !meta(k)) };
        const hp = await ap.evaluate(() => { const groups = [...document.querySelectorAll("#nav .ng")];
          return { groups: groups.map(g => g.querySelector("h4").firstChild.textContent.trim()).join(" · "), beside: [...groups[1].querySelectorAll("a")].map(a => new URL(a.href).pathname + " " + a.textContent).join(" | ") } });
        const besideWant = "/2/lab/ Lab | /all.html Notes | /pmp-field-drill/ Bootcamp | /about.html About";
        const dead = []; for (const u of [...hp.beside.split(" | ").map(b => b.split(" ")[0]), new URL(meta("og:image") || "/none").pathname]) { const r = await ap.request.get(BASE + ".." + u); if (!r.ok()) dead.push(u); }
        const stillHidden = /^\/(workspace|pulse|parametricIDE|help|perf|source|whitepaper)\/|^\/(download|6d)\.html|^\/2\/(editor|ide)\/|^\/2\/sprout-beside\.html|^\/2\/lab\/(perf\.html|stress|xtrud2|bloom|lily|[1-6]-)/;
        const about = await (await ap.request.get(BASE + "../about.html")).text(), aboutNav = (about.match(/<nav aria-label="Site">(.*?)<\/nav>/) || [, ""])[1].replace(/ aria-current="page"/g, ""), aboutHidden = [...about.matchAll(/href="([^"]+)"/g)].map(m => m[1]).filter(u => stillHidden.test(u));
        const navHTML = '<a href="/2/apps/">Apps</a><a href="/2/lab/">Lab</a><a href="/all.html">Notes</a><a href="/pmp-field-drill/">Bootcamp</a><a href="/about.html">About</a>';
        ok(sent && /^TaskIAP/.test(share.title) && !share.missing.length && notesCheck.status === 0 && hp.groups === "Apps · Beside the apps · Registers · Under the apps" && hp.beside === besideWant && !dead.length
          && aboutNav === navHTML && /small class="beta">BETA</.test(about) && !aboutHidden.length,
          `the site's entry: / opens the project home at once${sent ? "" : " (not: the script, the refresh, the plain link or no noindex)"} and keeps a shared link's tags (${share.title}${share.missing.length ? "; missing: " + share.missing.join(", ") : ""}); the home's menu: ${hp.groups}, beside the apps: ${hp.beside}${dead.length ? " (dead: " + dead.join(", ") + ")" : ""}; the notes build has nothing to write${notesCheck.status ? " (" + (notesCheck.stdout + notesCheck.stderr).trim().slice(0, 300) + ")" : ""}; about keeps the site's header${aboutNav === navHTML ? "" : " (not: " + aboutNav + ")"} and links no page that stays hidden (${aboutHidden.join(", ") || "none"})`); }
      { // the field notes are back, the best half (the owner, 16DEC2026; decision 126): the listing pages and the shown posts carry no noindex and the posts left out do; the feed lists the shown; the 2.0 log, the architecture journal and 1.0's pages stay hidden: noindex, and no link from a visible page
        const shown = JSON.parse(fs.readFileSync(path.join(__dirname, "../notes/shown.json"), "utf8")), all = fs.readdirSync(path.join(__dirname, "../notes")).filter(f => /^[a-z0-9][\w-]*\.html$/.test(f) && /<article class="single/.test(fs.readFileSync(path.join(__dirname, "../notes", f), "utf8"))).map(f => f.slice(0, -5)), out = all.filter(s => !shown.includes(s));
        const marked = async u => /<meta name="robots" content="noindex">/.test(await (await ap.request.get(BASE + "../" + u)).text()), wrong = [];
        for (const u of ["all.html", "category/field-notes.html", "notes/journal-driven-development.html", `notes/${shown[0]}.html`, `notes/${shown[shown.length - 1]}.html`]) if (await marked(u)) wrong.push(u + " marked");
        for (const u of [`notes/${out[0]}.html`, `notes/${out[out.length - 1]}.html`, "2/log.html", "2/architecture.html", "workspace/", "download.html"]) if (!(await marked(u))) wrong.push(u + " unmarked");
        const hidden = /(href|src)=["'][^"']*(\/log\.html|\/architecture\.html|\/workspace\/|\/parametricIDE\/|\/pulse\/|\/help\/|\/download\.html|\/source\/|\/whitepaper\/|sprout-beside\.html|\/(editor|ide|bloom|lily-and-pony-milo|stress|xtrud2)\/|\/(perf|1-queries|2-in-place|3-as-of|4-fork|5-uncertain|6-speak)\.html)|href=["'](editor|ide|bloom|lily-and-pony-milo|stress|xtrud2)\/|href=["'](perf|1-queries|2-in-place|3-as-of|4-fork|5-uncertain|6-speak)\.html/, linked = [];
        for (const u of ["", "2/", "2/apps/", "2/lab/", "about.html", "all.html", "pmp-field-drill/"]) { const t = await (await ap.request.get(BASE + "../" + u)).text(); if (hidden.test(t)) linked.push(u || "/"); }
        const feed = await (await ap.request.get(BASE + "../feed.xml")).text(), items = (feed.match(/<item>/g) || []).length, listed = await (await ap.request.get(BASE + "../all.html")).text(), count = +((listed.match(/>All<small>(\d+)<\/small>/) || [])[1]);
        // 59 since where-the-records-live (all about 1.0) was unlisted (the owner, 17DEC2026)
        ok(shown.length >= 59 && out.length >= 50 && !wrong.length && !linked.length && items > 0 && items <= 20 && count === shown.length,
          `the field notes back, the best half: ${shown.length} of ${all.length} shown and listed (${count}), the ${out.length} left out noindex${wrong.length ? " (not: " + wrong.join(", ") + ")" : ""}; the feed lists ${items}; the 2.0 log, the architecture journal and 1.0's pages unlinked from the visible pages${linked.length ? " (linked: " + linked.join(", ") + ")" : ""}`); }
      { // The curated Lab: real screenshot for every visible or archived experiment; all original Sprout routes retained.
        await ap.goto(BASE + "../2/lab/");
        await ap.waitForSelector(".lab-preview img");
        const listing = await ap.evaluate(() => [...document.querySelectorAll(".lab li")].map(li => {
          const a=li.querySelector("a:first-child"), img=li.querySelector(".lab-preview img");
          return {href:a?.getAttribute("href"),sprout:a?.hasAttribute("data-sprout"),preview:img?.getAttribute("src"),archived:!!li.closest("#older-labs")};
        }));
        const closed = await ap.locator("#older-labs").evaluate(e=>!e.open);
        await ap.locator("#older-labs summary").first().click();
        const photos = ap.locator(".lab-preview img"); let decoded=0;
        for (const img of await photos.all()) {
          await img.scrollIntoViewIfNeeded(); await img.evaluate(e=>e.decode());
          if (await img.evaluate(e=>e.naturalWidth===640&&e.naturalHeight===400)) decoded++;
        }
        const bad=[],errors=[],onError=e=>errors.push(e.message);ap.on("pageerror",onError);
        for(const t of listing.filter(t=>t.sprout)){
          errors.length=0; await ap.goto(BASE + "../2/lab/" + t.href);
          await ap.waitForFunction(()=>document.body.dataset.views&&document.body.dataset.idle==="1",null,{timeout:30000}).catch(()=>bad.push(t.href+": never idle"));
          const r=await ap.evaluate(()=>({notes:document.querySelector("#notes")?.innerText.trim()||"",text:document.querySelector("#app")?.innerText.trim().length||0,snap:!!document.querySelector("#app .snap")}));
          if(r.notes||r.text<40||r.snap||errors.length)bad.push(t.href+": "+(r.notes||errors[0]||"not drawn"));
        }
        await ap.goto(BASE + "../2/lab/sprout-live.html");
        await ap.waitForFunction(()=>document.querySelector("#status")?.textContent.startsWith("Updated"),null,{timeout:30000});
        const live = await ap.evaluate(()=>document.querySelectorAll("#examples button").length===5&&document.querySelector("#view").textContent.includes("19.67"));
        ap.off("pageerror",onError);
        ok(listing.length===26&&listing.every(t=>t.href&&t.preview)&&new Set(listing.map(t=>t.href)).size===26&&decoded===26&&closed&&listing.filter(t=>t.archived).length===13&&listing.filter(t=>t.sprout).length===8&&live&&!bad.length,
          `Curated Lab: ${decoded}/26 actual screenshots decode; ${listing.filter(t=>t.archived).length} archived; ${listing.filter(t=>t.sprout).length} native Sprout app routes; five live-coding examples${bad.length?" ("+bad.join("; ")+")":""}`); }
      await ap.goto(BASE + "../2/"); await ap.click("a:text-is('RFIs')");
      await ap.waitForFunction(() => document.querySelectorAll(".box").length > 3 && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const first = await notice(), firstScreen = await ap.evaluate(() => ({ boxes: document.querySelectorAll(".box").length, form: !!document.querySelector("input[aria-label=Subject]"), filter: !!document.querySelector("#app input[aria-label=Find]"), top: !!document.querySelector(".top #project"), own: document.querySelectorAll("#app select[aria-label=Project]").length, today: /today 19APR2027/.test(document.body.innerText) }));
      let n = await aviews(); await ap.click("button:text-is('Add')"); await aafter(n);
      await ap.fill("input[aria-label=Subject]", "Stair nosing profile"); await ap.fill("input[aria-label=Question]", "Which nosing profile?"); await ap.fill("input[placeholder$='(DDMMMYYYY)']", "2027-04-26");
      n = await aviews(); await ap.click("button:text-is('Raise')"); await aafter(n);
      // the log is calm rows now (the owner, 12DEC2026): the row opens the RFI, where Send to is one button that opens the people it can go to
      const row19 = await ap.evaluate(() => { const r = [...document.querySelectorAll(".v-row.calm")].find(r => /rfi-001/.test(r.innerText)), k = [...r.children].filter(c => !c.classList.contains("v-nothing")); return { kids: k.map(c => c.textContent).join(" | "), buttons: r.querySelectorAll("button, input").length, rows: document.querySelectorAll(".v-row.calm").length } });
      { const b = await ap.locator(".v-row.calm", { hasText: "rfi-001" }).locator(".v-label").boundingBox(); n = await aviews(); await ap.mouse.click(b.x + b.width - 4, b.y + b.height / 2); await aafter(n); await ap.waitForSelector("text=Linked from"); }   // tapped on its subject, not its number: the whole row opens it
      const folded = await ap.locator("button:text-is('Rui Costa')").count();
      n = await aviews(); await ap.click("button:text-is('Send to')"); await aafter(n); n = await aviews(); await ap.click("button:text-is('Rui Costa')"); await aafter(n);
      const sent = { text: await ap.innerText("#app"), closed: await ap.locator("button:text-is('Aiko Tanaka')").count() };
      n = await aviews(); await ap.click("button:text-is('All RFIs')"); await aafter(n);
      await ap.reload(); await ap.waitForFunction(() => document.querySelectorAll(".box").length > 4 && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const kept = await ap.locator(".box", { hasText: "rfi-001" }).innerText().catch(() => "");
      const waitingOn = async is => { const n = await aviews(); await ap.selectOption("#app select[aria-label='Waiting on']", is); await aafter(n); }, findText = async text => { const n = await aviews(); await ap.fill("#app input[aria-label=Find]", text); await aafter(n); };   // the shared filter bar (view.sp's filter-bar): its find sends as it's typed
      n = await aviews(); await ap.click("button:text-is('Filter')"); await aafter(n);
      await waitingOn("us"); const held = await idsOf("^rfi-(hi-)?\\d+"), filterSays = await ap.evaluate(() => [...document.querySelectorAll("button")].map(b => b.textContent).find(t => /^Filter/.test(t)));
      await waitingOn("any"); await findText("NOSING"); const found = await idsOf("^rfi-(hi-)?\\d+");
      await findText("");
      ok(held && !/rfi-001/.test(held) && found === "rfi-001" && filterSays === "Filter (1)", `2.0 apps: the RFI log filtered by who it's waiting on (us: ${held}, the button says ${filterSays}) and searched (${found})`);
      ok(firstScreen.boxes >= 4 && !firstScreen.form && !firstScreen.filter && !firstScreen.top && firstScreen.own === 0 && firstScreen.today, `2.0 apps: on a phone RFIs' first screen is the counts and Harbour Island's RFIs, no project picker (the one project, decision 148); the form and the filters fold behind Add and Filter (${firstScreen.boxes} boxes)`);
      ok(first.notice && first.wide && /Stair nosing profile/.test(kept) && /due 26APR2027/.test(kept) && /To Rui Costa/.test(sent.text) && /with Rui Costa/.test(kept),
        `2.0 apps: RFIs opens from the list on a phone with the notice, no sideways scroll; an RFI raised and sent is CORE's next number and still there after a reload (${kept.replace(/\n/g, " ")})`);
      ok(row19.kids === "rfi-001 | Stair nosing profile | Draft | due 26APR2027 | with us" && row19.buttons === 1 && row19.rows >= 4 && folded === 0 && sent.closed === 0 && /with Rui Costa/.test(sent.text),
        `2.0 apps: an RFI in the log is one calm row (${row19.kids}; nothing else, ${row19.rows} rows); tapping the row opens it, where Send to is one button: the people show when it's pressed (${folded} before) and fold away once it's sent`);
      // an iPhone's status bar and home indicator (the owner's phone, 12DEC2026), emulated: Chromium told the safe area is 47 px at the top and 34 px at the foot.
      // The frame's bar stays on top and takes the status bar's height, so nothing of the page is drawn under the clock, scrolled or not; the foot of the page clears the home indicator
      { const cdp = await actx.newCDPSession(ap), inset = (top, bottom) => cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, bottom } }).then(() => true, () => false);
        const can = await inset(47, 34); await ap.waitForFunction(() => parseFloat(getComputedStyle(document.querySelector(".top")).paddingTop) >= 47, null, { timeout: 5000 }).catch(() => {});
        const safe = await ap.evaluate(async () => { const top = document.querySelector(".top"), at = () => top.getBoundingClientRect();
          scrollTo(0, 400); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          const under = document.elementFromPoint(innerWidth / 2, 20), menu = document.querySelector("#menu").getBoundingClientRect(), hit = document.elementFromPoint(menu.x + menu.width / 2, menu.y + menu.height / 2);
          const out = { pad: parseFloat(getComputedStyle(top).paddingTop), y: at().top, sticky: getComputedStyle(top).position, bar: !!under.closest(".top"), solid: /^rgb\(/.test(getComputedStyle(top).backgroundColor), menuY: menu.top, menu: !!hit.closest("#menu"),
            foot: parseFloat(getComputedStyle(document.querySelector(".page")).paddingBottom), fit: /viewport-fit=cover/.test(document.querySelector("meta[name=viewport]").content) };
          scrollTo(0, 0); return out });
        await inset(0, 0);
        ok(can && safe.fit && safe.sticky === "sticky" && safe.y === 0 && safe.pad >= 47 && safe.bar && safe.solid && safe.menuY >= 47 && safe.menu && safe.foot >= 34 + 20,
          `2.0 apps under a phone's status bar (emulated: a 47 px inset at the top, 34 px at the foot): scrolled, the frame's bar stays on top, solid, its buttons below the clock (the menu at ${Math.round(safe.menuY)} px) and nothing of the page above them; the page's foot clears the home indicator (${safe.foot} px) ${JSON.stringify(safe)}`); }
      // 2.0's own store (decision 105; 1.0 keeps its own): an RFI changed in another tab shows in 2.0's RFI app, and one changed
      // there shows in the other tab, both open at once, live (round 12: neither reloads); the change log names who and, for the app's, the turn that made it
      { const core = await actx.newPage(); core.on("pageerror", e => pageErrors.push("a tab beside 2.0: " + e.message));
        await core.goto(BASE + "../2/"); await core.evaluate(`(${WRITE2})("rfis", "rfi-001", { status: "Answered" })`);
        const live2 = await ap.waitForFunction(() => [...document.querySelectorAll(".box")].some(b => /rfi-001/.test(b.innerText) && /Answered/.test(b.innerText)) && document.body.dataset.idle === "1", null, { timeout: 15000 }).then(() => true, () => false);
        const seen2 = await ap.locator(".box", { hasText: "rfi-001" }).innerText().catch(() => "");
        n = await aviews(); await ap.click("button:text-is('rfi-001')"); await aafter(n); n = await aviews(); await ap.click("button:text-is('Close')"); await aafter(n); n = await aviews(); await ap.click("button:text-is('All RFIs')"); await aafter(n);
        const live1 = await core.waitForFunction(async () => JSON.parse((await (await import("/2/host/store.js")).query("select data from records where kind = 'rfis' and id = 'rfi-001'"))[0].data).status === "Closed", null, { timeout: 15000, polling: 250 }).then(() => true, () => false);
        const seen1 = await core.evaluate(async () => { const S = await import("/2/host/store.js");
          return { pill: JSON.parse((await S.query("select data from records where kind = 'rfis' and id = 'rfi-001'"))[0].data).status, row: "Closed",
            log: (await S.query("select coalesce(who, '') who, turn from changes where kind = 'rfis' and id = 'rfi-001' order by n desc limit 2")).map(r => `${r.turn ? "turn " + r.turn : "the other tab"}`).join(", ") }; });
        const piled = await core.evaluate(async () => (await (await import("/2/host/store.js")).query("select count(*) n from events where state = 'waiting' and kind = 'changed'"))[0].n);
        ok(live2 && live1 && /Answered/.test(seen2) && seen1.pill === "Closed" && /^turn \d+, the other tab$/.test(seen1.log) && piled === 0,
          `2.0's store, live: rfi-001 answered in another tab shows in the open 2.0 RFI app without a reload (${seen2.replace(/\n/g, " ")}), closed there it shows in the other tab (${seen1.pill}); the log says which made each (${seen1.log}); no change events left waiting (${piled})`);
        await core.close(); }
      // RFI at 1.0's parity (round 13): an RFI opened on its own (CORE's drawer, for a phone): its links both ways, a field
      // changed in place, an id linked; after a reload all kept, and its history from the change log says what changed
      { const openRfi = async id => { const n = await aviews(); await ap.click(`button:text-is('${id}')`); await aafter(n); await ap.waitForSelector("text=Linked from"); };
        const setBox = async (label, v, button) => { const n = await aviews(); await ap.fill(`input[aria-label='${label}']`, v); if (button) await ap.click(`button:text-is('${button}')`); else await ap.press(`input[aria-label='${label}']`, "Enter"); await aafter(n); };
        await openRfi("rfi-hi-01"); const panel = await ap.innerText("body");
        await setBox("Schedule impact (days)", "11"); await setBox("Link to an id", "risk-hi-04", "Link");
        await ap.reload(); await ap.waitForFunction(() => document.querySelectorAll(".box").length > 4 && document.body.dataset.idle === "1", null, { timeout: 30000 });
        await openRfi("rfi-hi-01"); const again = await ap.innerText("body"), wide = await ap.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
        const hist = again.split("History")[1] || "", to = (again.split("Links to")[1] || "").split("Linked from")[0], from = (again.split("Linked from")[1] || "").split("History")[0];
        ok(/activity-hi-tunnel-cross-passages/.test(to) && /action-hi-01/.test(from) && /\+10 days/.test(panel) && /\+11 days/.test(again) && /risk-hi-04/.test(to) && /Schedule impact \(days\): 10 → 11/.test(hist) && /Linked to risk-hi-04/.test(hist) && /Added/.test(hist) && wide,
          `2.0 apps: an RFI on its own on a phone: links both ways (to activity-hi-tunnel-cross-passages, from action-hi-01), its schedule impact changed in place and an id linked, kept after a reload, and its history from the change log: ${hist.trim().split("\n").filter(Boolean).slice(0, 2).join(" / ")}`);
        const n = await aviews(); await ap.click("button:text-is('All RFIs')"); await aafter(n); }
      // PULSE (round 17): on a phone, an RFI raised by /rfi raise (the RFI app's own events) appears in the open RFI app
      // live; a card for rfi-hi-02 changes when it's answered in CORE; ? how many RFIs are late gives the RFI app's number,
      // citing each; and the owner's four messages build a report, the date of birth refused for a project manager.
      // A first-timer's PULSE (12DEC2026): an empty channel offers its three actions (gone once there are messages, kept
      // behind +), the name is asked once in line at the first send and goes on the messages, the channel's name shows
      // whole with Threads, Search and Time behind Menu, the box is the last thing on the screen, and the receipt says
      // what the person did in plain words, never the read marks
      let pulseRaised = "";   // the RFI raised from PULSE, answered before TODAY so the island has two to close
      { const pu = await actx.newPage(); pu.on("pageerror", e => pageErrors.push("PULSE: " + e.message));
        const txt = () => pu.evaluate(() => document.querySelector("#app").innerText);
        const until = (re, page = pu) => page.waitForFunction(re => new RegExp(re).test(document.querySelector("#app").innerText) && document.body.dataset.idle === "1", re, { timeout: 30000 });
        const say = async (t, re) => { await pu.fill(".composer textarea", t); await pu.press(".composer textarea", "Enter"); await until(re) };
        await pu.goto(BASE + "../2/apps/"); await pu.click("a:text-is('PULSE')"); await pu.waitForSelector(".composer textarea", { timeout: 30000 });
        await pu.waitForFunction(() => document.body.dataset.idle === "1"); await pu.evaluate(() => { const p = JSON.parse(localStorage.getItem("taskiap.workspace.prefs") || "{}"); delete p.me; localStorage.setItem("taskiap.workspace.prefs", JSON.stringify(p)) }); await pu.reload(); await pu.waitForSelector(".composer textarea", { timeout: 30000 }); await pu.waitForFunction(() => document.body.dataset.idle === "1");   // a first-timer: no name kept yet
        const first = await pu.evaluate(() => ({ starts: [...document.querySelectorAll(".starters .start")].map(b => b.innerText.split("\n")[0]).join(" | "), old: !!document.querySelector(".write-tools"), head: (h => h.scrollWidth <= h.clientWidth + 1 && h.textContent)(document.querySelector(".top-line h2")), menu: [...document.querySelectorAll(".top-line > *")].filter(e => e.offsetParent).map(e => e.textContent).join(" | "), footer: getComputedStyle(document.querySelector("footer")).display }));
        await pu.tap(".composer .plus"); await pu.waitForSelector(".plus-sheet"); first.plus = (await pu.locator(".plus-sheet > *").allInnerTexts()).map(t => t.split("\n")[0]).join(" | "); await pu.tap(".composer .plus"); await pu.waitForFunction(() => !document.querySelector(".plus-sheet") && document.body.dataset.idle === "1");
        await pu.fill(".composer textarea", "/rfi "); const hint = await until("/rfi raise \"Subject\"").then(() => true, () => false);
        await pu.fill(".composer textarea", '/rfi raise "Slab edge at grid C" "Is the edge form to stay?" 2027-04-26'); await pu.press(".composer textarea", "Enter");
        first.asked = await pu.waitForSelector(".composer .name-box input", { timeout: 15000 }).then(() => true, () => false); first.held = !/raised/.test(await txt());   // the name first: nothing sent yet
        await pu.fill(".composer .name-box input", "Ann Lee"); await pu.press(".composer .name-box input", "Enter"); await until("rfi-0\\d\\d raised");
        const raised = (await txt()).match(/(rfi-0\d\d) raised/)[1]; pulseRaised = raised;
        const inRfi = await until(`${raised}[\\s\\S]*Slab edge at grid C`, ap).then(() => true, () => false);
        await say("Can someone look at rfi-hi-02 before the pour?", "rfi-hi-02");
        Object.assign(first, await pu.evaluate(() => ({ once: !document.querySelector(".name-box"), by: [...document.querySelectorAll(".said-by")].at(-1)?.innerText.split("\n")[0], kept: JSON.parse(localStorage.getItem("taskiap.workspace.prefs")).me, gone: !document.querySelector(".starters"),
          receipt: document.querySelector(".timebar").innerText.replace(/\s+/g, " ").trim(), under: (scrollTo(0, 1e9), Math.round(innerHeight - document.querySelector(".composer").getBoundingClientRect().bottom)) })));
        const card = () => pu.evaluate(() => [...document.querySelectorAll(".box.record")].map(b => b.innerText).find(t => /rfi-hi-02/.test(t)) || "");
        const before = await card();
        const core = await actx.newPage(); await core.goto(BASE + "../2/"); await core.evaluate(`(${WRITE2})("rfis", "rfi-hi-02", { status: "Answered" })`);
        const liveCard = await pu.waitForFunction(() => [...document.querySelectorAll(".box.record")].some(b => /rfi-hi-02/.test(b.innerText) && /Answered/.test(b.innerText)), null, { timeout: 15000 }).then(() => true, () => false);
        await core.close();
        // ? close rfi-hi-02, asked twice: each kept as a proposals record, the card's Apply and Turn down read from it; the first applied here; the second's
        // Apply refused (rfi-hi-02 is closed by then), so it still waits, then turned down (the receipt says so); Changes waiting lists both with who settled them
        const had = await pu.locator(".box.proposal").count(), box = i => pu.locator(".box.proposal").nth(had + i);
        const reads = i => pu.evaluate(n => { const b = document.querySelectorAll(".box.proposal")[n]; return [b.innerText.trim().split("\n").at(-1), [...b.querySelectorAll("button")].map(x => x.innerText).join(" | ")] }, had + i);
        await say("? close rfi-hi-02", "Proposed for a person to apply"); await pu.fill(".composer textarea", "? close rfi-hi-02"); await pu.press(".composer textarea", "Enter");
        await pu.waitForFunction(n => document.querySelectorAll(".box.proposal").length === n && document.body.dataset.idle === "1", had + 2, { timeout: 30000 });
        const offered = (await reads(0))[1];
        await box(0).locator("button:text-is('Apply')").tap(); await until("Applied: /rfi rfi-hi-02 close");
        const closed = await pu.waitForFunction(() => [...document.querySelectorAll(".box.record")].some(b => /rfi-hi-02/.test(b.innerText) && /Closed/.test(b.innerText)), null, { timeout: 15000 }).then(() => true, () => false);   // the live card, once the page reads the RFIs again
        const settled = (await reads(0))[0] + " | " + closed;
        await box(1).locator("button:text-is('Apply')").tap(); await until("rfi has no close for rfi-hi-02"); const refused = (await reads(1))[1];
        await box(1).locator("button:text-is('Turn down')").tap(); await pu.waitForFunction(n => /Turned down$/.test(document.querySelectorAll(".box.proposal")[n].innerText.trim()) && document.body.dataset.idle === "1", had + 1, { timeout: 30000 });
        const downSaid = await pu.evaluate(() => document.querySelector(".timebar").innerText.replace(/\s+/g, " ").trim());
        const wt = await actx.newPage(); await wt.goto(BASE + "../2/apps/waiting.html");
        const listed = await wt.waitForFunction(() => { const ts = [...document.querySelectorAll("[data-card]")].map(c => c.textContent.replace(/\s+/g, " ")).filter(t => /Close rfi-hi-02/.test(t)), a = ts.find(t => /Applied by/.test(t)), d = ts.find(t => /Turned down by/.test(t)); return a && d ? a + " || " + d : false }, null, { timeout: 30000 }).then(h => h.jsonValue(), () => ""); await wt.close();
        await pu.tap(".top-line .pop-menu > .v-button"); await pu.tap(".top-line .pop .v-button:has-text('Threads')"); await pu.tap("button:text-is('# Harbour Island')"); await pu.waitForFunction(() => [...document.querySelectorAll("h2")].some(h => h.textContent === "Harbour Island") && document.body.dataset.idle === "1", null, { timeout: 15000 });
        await say("? how many RFIs are late", "RFIs late in view: \\d+");
        const said = (await txt()).match(/RFIs late in view: (\d+)[^\n]*/)[0], late = +said.match(/\d+/)[0], cited = (said.match(/\brfi-[a-z0-9-]+/g) || []).length;   // island RFIs are rfi-hi-01 and so on (decision 130)
        for (const q of ["? show me all resources named Steve", "? less detail", "? add DOB"]) await say(q, `${q.slice(2)}[\\s\\S]*Changed the report|${q.slice(2)}[\\s\\S]*Here is the report`);
        await say("? show Stephens too", "Stephens too[\\s\\S]*3 found");
        const report = await txt(), wide = await pu.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
        await pu.goto(BASE + "../2/apps/app.html?name=rfi"); await pu.waitForFunction(() => /\d+ open/.test(document.querySelector("#app").innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
        const app = +(await txt()).match(/(\d+) late/)[1];
        ok(hint && inRfi && /Open|Draft/.test(before) && liveCard && late === app && late > 0 && cited === late && wide,
          `PULSE on a phone: /rfi raise made ${raised}, shown live in the open RFI app; the card for rfi-hi-02 changed to Answered when CORE answered it; ? how many RFIs are late said ${late} citing ${cited} (the RFI app: ${app}); no sideways scroll`);
        ok(/first name is Steve or Stephen or Steven or Stevie · name, company, phone · 3 found/.test(report) && /Matched Steve, Stephen, Steven/.test(report) && /DOB isn't shown: it's personal, and a project manager's role may not see it/.test(report) && /Stephen Osei/.test(report) && !/1979/.test(report),
          "PULSE: the owner's four messages (all resources named Steve, less detail, add DOB, Stephens too) give the report's rows and columns, the date of birth refused for a project manager");
        ok(offered === "Apply | Turn down" && settled === "Applied | true" && refused === "Apply | Turn down" && /^You turned it down/.test(downSaid)
          && /An app's command · proposed by PULSE's assistant.+From the command \/rfi rfi-hi-02 close.+Why: Ann Lee asked: close rfi-hi-02.+Applied by Ann Lee.+ \|\| .+Turned down by Ann Lee/.test(listed),
          `PULSE's assistant: ? close rfi-hi-02 proposed, the card offering ${offered}; applied, the card and rfi-hi-02 read ${settled}; asked again, its Apply refused leaves it offering ${refused}, then turned down the receipt reads "${downSaid}"; Changes waiting lists them: ${listed.slice(0, 160)}`);
        ok(first.starts === "Report from site | Ask about the project | Do something" && first.gone && !first.old && /^Photo \| Place \| Report from site \| Do something with an app \| Ask about the project$/.test(first.plus) && first.asked && first.held && first.once && first.by === "Ann Lee" && first.kept === "Ann Lee"
          && first.head && /^[^|]+ \| Menu/.test(first.menu) && !/Search|Time|Threads/.test(first.menu) && first.footer === "none" && first.under === 0 && /^You sent a message ?Undo$/.test(first.receipt) && !/seen-|Counts/.test(first.receipt),
          `PULSE for a first-timer on a phone: an empty channel offers ${first.starts}, gone once there are messages and kept behind + (${first.plus}); the name asked once at the first send, then on the messages (${first.by}); the header is ${first.menu}; nothing under the box (${first.under} px, footer ${first.footer}); the receipt reads "${first.receipt}"`);
        await pu.evaluate(() => { const p = JSON.parse(localStorage.getItem("taskiap.workspace.prefs") || "{}"); delete p.me; localStorage.setItem("taskiap.workspace.prefs", JSON.stringify(p)) });   // the name not kept for the checks after
        await pu.close(); }
      // PULSE's capture (11DEC2026), on an iPhone 13: Report from site behind +, a kind, the photo (a camera stand-in), a needed
      // field, the fix and a compass stand-in; it posts as a card and is CORE's field report; offline it waits in the
      // outbox and posts when the signal returns
      { const cctx = await browser.newContext({ ...devices["iPhone 13"], permissions: ["geolocation", "accelerometer", "gyroscope", "magnetometer"], geolocation: { latitude: 43.64231, longitude: -79.38652, accuracy: 6 } });
        await cctx.addInitScript(() => setInterval(() => dispatchEvent(new DeviceOrientationEvent("deviceorientationabsolute", { alpha: 48, absolute: true })), 200));
        const cp = await cctx.newPage(); cp.on("pageerror", e => pageErrors.push("PULSE capture: " + e.message));
        const jpg = Buffer.from(await cp.evaluate(() => { const c = Object.assign(document.createElement("canvas"), { width: 64, height: 48 }); c.getContext("2d").fillRect(0, 0, 32, 24); return c.toDataURL("image/jpeg").split(",")[1] }), "base64");
        cp.on("filechooser", fc => fc.setFiles({ name: "IMG_1.jpg", mimeType: "image/jpeg", buffer: jpg }));
        const idle = () => cp.waitForFunction(() => document.body.dataset.idle === "1", null, { timeout: 30000 }), tap = async s => { await cp.locator(s).first().tap(); await cp.waitForTimeout(200); await idle() };
        await cp.goto(BASE + "../2/apps/app.html?name=pulse"); await cp.waitForSelector(".composer textarea", { timeout: 60000 }); await idle();
        await tap(".composer .plus"); await tap(".plus-sheet .capture"); await tap(".v-ask.kind-hazard"); await tap(".v-ask.big"); await cp.waitForSelector(".capturing img.v-image"); await tap(".capturing .thumbs .primary");
        const where = await cp.waitForFunction(() => /43\.64231, -79\.38652 ±6\.0 m[\s\S]*Compass heading 312° NW/.test(document.querySelector(".capturing").innerText), null, { timeout: 15000 }).then(() => true, () => false);
        await tap(".capturing .thumbs .primary"); const needed = await cp.locator(".capturing .fault").innerText().catch(() => "");
        await cp.locator(".capturing .v-write textarea").first().fill("Open edge at stair 2"); await cp.locator(".capturing .v-write textarea").first().dispatchEvent("change"); await idle(); await tap(".capturing .thumbs .primary");
        await cp.waitForSelector(".box.capture"); const card = await cp.locator(".box.capture").last().innerText(), id = card.match(/hazard-\d{8}-\d{4}/)?.[0];
        await cctx.setOffline(true); await cp.waitForTimeout(300); await idle(); await tap(".composer .plus"); await tap(".plus-sheet .capture"); await tap(".v-ask.kind-rfi"); await tap(".capturing .thumbs .v-button:text-is('Skip photo')");
        await cp.locator(".capturing .v-write textarea").first().fill("Is the edge form to stay?"); await cp.locator(".capturing .v-write textarea").first().dispatchEvent("change"); await idle(); await tap(".capturing .thumbs .primary");
        const waiting = await cp.locator(".composer .outbox").innerText().catch(() => ""); await cctx.setOffline(false);
        const sent = await cp.waitForFunction(() => !document.querySelector(".composer .outbox") && document.querySelectorAll(".box.capture").length === 2, null, { timeout: 15000 }).then(() => true, () => false);
        const core = await cctx.newPage(); await core.goto(BASE + "../2/");
        const kept = await core.evaluate(async id => (await (await import("/2/host/store.js")).query("select data from records where kind = 'field-reports' and id = ?", [id]))[0]?.data, id).then(d => d && JSON.parse(d)).catch(() => null);
        ok(where && /What is the hazard is needed/.test(needed) && /Facing 312° NW/.test(card) && /43\.64231/.test(card) && kept?.fix?.accuracy === 6 && kept?.photo?.name === "IMG_1.jpg" && kept?.compass === 312 && /Outbox: 1 report waits on this phone\. No signal/.test(waiting) && sent,
          `PULSE's capture on a phone: ${id} through its steps (the fix ±6 m, facing 312° NW), a card in the channel and the field report kept in 2.0's store (fix, photo, compass); offline: ${waiting.split(".")[0]}, posted when the signal came back`);
        await cctx.close(); }
      // TODAY: on a phone, one thing that needs you at a time: swiped through to its end (counts by app), a card tapped
      // open (its history), one put away for later (kept after a reload), an RFI closed with its app's own Close (it
      // leaves the feed, and the RFI app shows it closed), and one closed in the RFI app leaving the open feed, live
      { const tp = await actx.newPage(); tp.on("pageerror", e => pageErrors.push("TODAY: " + e.message));
        await tp.goto(BASE + "../2/"); await tp.evaluate(`(${WRITE2})("rfis", "${pulseRaised}", { status: "Answered", answer: "Keep the edge form until the slab reaches 20 MPa.", court: "Contractor" })`);
        const idle = () => tp.waitForFunction(() => document.body.dataset.idle === "1", null, { timeout: 30000 });
        const head = () => tp.evaluate(() => (document.querySelector(".swipe h2") || {}).textContent || "");
        const moved = from => tp.waitForFunction(h => ((document.querySelector(".swipe h2") || {}).textContent || "") !== h && document.body.dataset.idle === "1", from, { timeout: 30000 });
        const swipe = async dir => { const h = await head(); await tp.evaluate(() => scrollTo(0, 0)); const b = await tp.locator(".swipe .why").boundingBox(); await tp.mouse.move(b.x + b.width / 2, b.y + 10); await tp.mouse.down(); await tp.mouse.move(b.x + b.width / 2 + dir * 220, b.y + 15, { steps: 8 }); await tp.mouse.up(); await moved(h) };
        await tp.goto(BASE + "../2/apps/"); await tp.click("a:text-is('TODAY')"); await tp.waitForSelector(".swipe", { timeout: 60000 }); await idle();
        const cards = []; while (await tp.$(".swipe")) { cards.push(await tp.evaluate(() => { const s = document.querySelector(".swipe"); return { head: s.querySelector("h2").textContent, why: s.querySelector(".why").innerText, app: s.querySelector(".v-chip").textContent, acts: [...s.querySelectorAll(".thumbs button")].map(b => b.textContent) } })); await swipe(-1) }
        const end = await tp.innerText("#app"), wide = await tp.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
        await tp.click("button:text-is('Go through the skipped ones')"); await tp.waitForSelector(".swipe"); await idle();
        const toClose = async () => { while (!(await tp.$(".thumbs button:text-is('Close')")) && await tp.$(".swipe")) await tp.click(".thumbs button:text-is('Skip')").then(() => idle()); return (await head()).split(" ")[0] };
        const rp = await actx.newPage(); await rp.goto(BASE + "../2/apps/app.html?name=rfi"); await rp.waitForFunction(() => /\d+ open/.test(document.querySelector("#app").innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
        const other = await toClose(); await rp.click(`button:text-is('${other}')`); await rp.click("button:text-is('Close')");
        const live = await tp.waitForFunction(o => !((document.querySelector(".swipe h2") || {}).textContent || "").startsWith(o) && document.body.dataset.idle === "1", other, { timeout: 15000 }).then(() => true, () => false);
        const id = await toClose(); await tp.evaluate(() => scrollTo(0, 0)); const b = await tp.locator(".swipe .why").boundingBox(); await tp.mouse.click(b.x + b.width / 2, b.y + 10);
        const opened = await tp.waitForFunction(() => /History/.test(document.querySelector(".swipe").innerText), null, { timeout: 15000 }).then(() => true, () => false);
        await tp.click(".thumbs button:text-is('Close')");
        const left = await tp.waitForFunction(id => /: done\./.test(document.querySelector("#app").innerText) && !((document.querySelector(".swipe h2") || {}).textContent || "").startsWith(id), id, { timeout: 30000 }).then(() => true, () => false);
        await rp.reload(); await rp.waitForFunction(id => [...document.querySelectorAll(".box")].some(b => b.innerText.startsWith(id)) && document.body.dataset.idle === "1", id, { timeout: 30000 });
        const inRfi = await rp.evaluate(id => [...document.querySelectorAll(".box")].find(b => b.innerText.startsWith(id)).innerText.split("\n").slice(0, 3).join(" "), id);
        const later = await head(); await swipe(1); await tp.reload(); await tp.waitForSelector(".swipe", { timeout: 60000 }); await idle();
        const kept = !(await tp.evaluate(() => document.querySelector("#app").innerText)).includes(later) || (await head()) !== later;
        const apps = new Set(cards.map(c => c.app));
        ok(cards.length >= 5 && ["RFIs", "Submittals", "Change orders", "Meeting minutes", "PATH"].every(a => apps.has(a)) && cards.every(c => c.why && c.acts.includes("Later") && c.acts.includes("Skip")) && cards.some(c => c.acts.includes("Approved") && c.app === "Change orders")
          && cards.some(c => c.app === "RFIs" && c.acts.includes("Send to")) && cards.every(c => c.acts.length <= 6)   // an RFI's people sit behind one Send to (the owner, 18DEC2026: a grid of names was "a waste of space")
          && new RegExp(`That's everything for today[\\s\\S]*0 done, 0 for later, ${cards.length} skipped`).test(end) && /RFIs\n0 done\n0 later\n\d+ skipped/.test(end) && wide && kept && opened && left && /Closed/.test(inRfi) && live && !!other,
          `TODAY on a phone: ${cards.length} cards swiped through to the end (${[...apps].join(", ")}; the first: ${cards[0].head}, "${cards[0].why}", ${cards[0].acts.join(" · ")}), counts by app at the end; ${other} closed in the RFI app left the open feed, live; ${id} tapped open with its history, closed with the RFI app's own Close, gone from the feed and Closed in the RFI app (${inRfi}); one put away for later, kept after a reload`);
        // TODAY's Calendar (1.0's one calendar, fitted into TODAY): every app's dated records on one month, each app's own
        const kindsOn = () => [...new Set([...document.querySelectorAll(".m-item")].map(e => e.dataset.id.split("-")[0]))];
        await tp.click(".segments button:text-is('Calendar')");
        const calOk = await tp.waitForFunction(`(${kindsOn})().length >= 3 && document.body.dataset.idle === "1"`, null, { timeout: 30000 }).then(() => true, () => false);
        const cal = await tp.evaluate(`({ kinds: (${kindsOn})(), said: document.querySelector(".m-said")?.textContent || "", wide: document.documentElement.scrollWidth <= innerWidth })`);
        const offName = await tp.textContent(".kinds .v-button.on"); await tp.click(".kinds .v-button.on >> nth=0");
        const off = await tp.waitForFunction(said => (document.querySelector(".m-said")?.textContent || "") !== said && document.body.dataset.idle === "1", cal.said, { timeout: 15000 }).then(() => tp.textContent(".m-said"), () => "");
        ok(calOk && /\d+ this month/.test(cal.said) && cal.wide && /\d+ this month/.test(off), `TODAY's Calendar on a phone: every app's dated records on one month (${cal.kinds.join(", ")}; ${cal.said}), no sideways scroll; ${offName} hidden: ${off}`);
        await rp.close(); await tp.close(); }
      // TODAY with 200 more open RFIs (late, each holding work) and 600 activities, in a store of its own: it opens with a
      // card and its actions (found for the card on screen only), and two skips bring the next with theirs; PATH's plan comes
      // in a turn of its own, then what waiting costs shows under the date and on the card; no turn stopped at 5 s (it once
      // worked out PATH's plan and every card's actions as it opened, and stopped at 20 more, then said nothing needed you)
      { const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), mp = await mctx.newPage(); mp.on("pageerror", e => pageErrors.push("TODAY, many RFIs: " + e.message));
        await mp.goto(BASE + "../2/apps/app.html?name=rfi"); await mp.waitForFunction(() => document.querySelectorAll(".box").length > 3 && document.body.dataset.idle === "1", null, { timeout: 60000 });
        const many = await mp.evaluate(async () => { const S = await import("/2/host/store.js"), get = async id => JSON.parse((await S.query("select data from records where id = ?", [id]))[0].data), rfi = await get("rfi-hi-01"), act = await get("activity-hi-campus-upper"), rows = [];
          for (let k = 1; k <= 200; k++) rows.push(["rfis", `rfi-many-${k}`, { ...rfi, id: `rfi-many-${k}`, title: `Question ${k}` }, 1000 + k]);
          for (let k = 1; k <= 530; k++) rows.push(["activities", `activity-many-${k}`, { ...act, id: `activity-many-${k}`, name: `Activity ${k}`, after: k % 10 === 1 ? act.after : `activity-many-${k - 1}` }, 1000 + k]);
          await S.write(rows); await S.idle(); return (await S.query("select kind, count(*) n from records where kind in ('rfis', 'activities') group by kind")).map(r => `${r.n} ${r.kind}`).join(", ") });
        const card = () => mp.evaluate(() => { const s = document.querySelector(".swipe"); return s && { head: s.querySelector("h2").textContent, left: +([...s.querySelectorAll(".v-chip")].map(c => c.textContent).find(t => / left$/.test(t)) || "0").split(" ")[0], acts: [...s.querySelectorAll(".thumbs button")].map(b => b.textContent) } });
        const stopped = () => mp.evaluate(() => /without finishing/.test(document.body.innerText) || !document.querySelector(".swipe"));
        const at = Date.now(); let t0 = at; await mp.goto(BASE + "../2/apps/today.html"); await mp.waitForFunction(() => (document.querySelector(".swipe") || /without finishing/.test(document.body.innerText)) && document.body.dataset.idle === "1", null, { timeout: 60000 }).catch(() => {});
        const opened = Date.now() - t0, seen = [await card()], skips = [];
        for (let k = 0; k < 2 && seen.at(-1); k++) { const h = seen.at(-1).head; t0 = Date.now(); await mp.click(".thumbs button:text-is('Skip')");
          await mp.waitForFunction(h => (((document.querySelector(".swipe h2") || {}).textContent || "") !== h || /without finishing/.test(document.body.innerText)) && document.body.dataset.idle === "1", h, { timeout: 30000 }).catch(() => {}); skips.push(Date.now() - t0); seen.push(await card()) }
        const planned = await mp.waitForFunction(() => /Waiting costs|without finishing/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 }).then(() => Date.now() - at, () => -1);
        const halted = await stopped(), why = await mp.evaluate(() => (document.querySelector(".swipe .why") || {}).innerText || "");
        ok(/\b20\d rfis\b/.test(many) && /\b600 activities\b/.test(many) && !halted && seen.length === 3 && seen.every(c => c && c.left >= 200 && c.acts.includes("Later") && c.acts.includes("Skip") && c.acts.length > 2) && new Set(seen.map(c => c.head)).size === 3 && planned > 0 && /; (free until|its float ran out|nothing to wait for)/.test(why),
          `TODAY with many open RFIs (${many}): ${halted ? "a turn stopped at 5 s" : "no turn stopped"}; opened in ${opened} ms with ${seen[0]?.left} cards, the first ${seen[0]?.head} with ${seen[0]?.acts.join(" · ")}; two skips in ${skips.join(" and ")} ms, each card with its own actions (${seen.slice(1).map(c => c ? `${c.head}: ${c.acts.length - 2}` : "none").join(", ")}); PATH's plan in by ${planned} ms, the card on screen: ${why}`);
        await mctx.close(); }
      // the editor in place (round 15): Edit on RFI on a phone opens its own page over the app, marked as shared; a line
      // changed shows in the live preview at once (the app's own records); the console runs a step on the live state and
      // inspects a value, and a step that would save isn't carried out; Done goes back to the app as saved (a draft for this
      // editor only, not for another tab), and only Save makes the change everyone's
      { const heading = () => ap.evaluate(() => document.querySelector("#app .v-heading")?.textContent);
        const box = async (step) => { const n = await aviews(); await ap.fill(".console input", step); await ap.press(".console input", "Enter"); await aafter(n); return ap.innerText(".console"); };
        await ap.evaluate(() => { try { localStorage.setItem("taskiap.edit", "1") } catch (e) {} document.querySelector("#edit").hidden = false });   // Edit shows only when asked for (the owner, 16DEC2026)
        let n = await aviews(); await ap.tap("#edit"); await aafter(n);
        const opened = { shared: /Everyone who opens rfi gets what you save/.test(await ap.innerText("#app")), preview: await ap.evaluate(() => document.querySelector(".side .v-frame")?.textContent || ""), wide: await ap.evaluate(() => document.documentElement.scrollWidth <= innerWidth), code: await ap.evaluate(() => document.querySelector(".code-hl .ln").getBoundingClientRect().top < innerHeight / 2) };
        await ap.evaluate(() => { const t = document.querySelector(".code-ta"), i = t.value.indexOf('"RFIs"') + 5; t.focus(); t.setSelectionRange(i, i); });
        n = await aviews(); await ap.keyboard.type(" log"); await aafter(n);
        const live = await ap.evaluate(() => document.querySelector(".side .v-frame .v-heading")?.textContent);
        n = await aviews(); await ap.evaluate(() => document.activeElement?.blur()); await ap.tap(".segments button:text-is('Inspect')"); await aafter(n);
        const counted = await box("state rfis count"), inspected = await box("state rfis 1"), refused = await box('"rfis" save ((state rfis 1) .. [title := "Not this"])');
        n = await aviews(); await ap.tap("#edit"); await aafter(n); const back = await heading();
        const other = await actx.newPage(); await other.goto(BASE + "../2/apps/app.html?name=rfi"); await other.waitForFunction(() => document.querySelectorAll(".box").length > 3 && document.body.dataset.idle === "1", null, { timeout: 30000 });
        const elsewhere = { heading: await other.evaluate(() => document.querySelector("#app .v-heading").textContent), notThis: /Not this/.test(await other.innerText("body")) }; await other.close();
        n = await aviews(); await ap.tap("#edit"); await aafter(n); const offered = /Your draft from/.test(await ap.innerText("#app"));
        n = await aviews(); await ap.click("button:text-is('Keep')"); await aafter(n); n = await aviews(); await ap.click(".top-bar button:text-is('Save')"); await aafter(n);
        n = await aviews(); await ap.tap("#edit"); await aafter(n); const saved = await heading();
        ok(opened.shared && /RFIs/.test(opened.preview) && /rfi-hi-0\d/.test(opened.preview) && opened.wide && opened.code && live === "RFIs log",
          `2.0 apps: Edit on RFI on a phone opens its own page in place, code first, marked shared, the preview the app's live records, no sideways scroll; a line changed shows there at once (${live})`);
        ok(/^\d+/.test(counted.trim()) && /\d+ fields/.test(inspected) && /Not carried out: rfis save/.test(refused) && !elsewhere.notThis,
          `2.0 apps: the console runs a step on the live state (state rfis count gives ${counted.trim().split("\n")[0]}), inspects a value (${inspected.trim().split("\n")[0]}), and a step that would save isn't carried out`);
        ok(back === "RFIs" && elsewhere.heading === "RFIs" && offered && saved === "RFIs log",
          `2.0 apps: Done goes back to the app as saved (${back}), another tab still gets ${elsewhere.heading}; the edit stays a draft, offered on the next Edit, and after Save the app runs it (${saved})`); }
      // meeting minutes: open it from the list, add an item to the latest meeting, reload, find it saved as a line of the meeting
      await ap.goto(BASE + "../2/apps/"); await ap.click("a:text-is('Meeting minutes')");
      await ap.waitForFunction(() => /meeting-hi-01/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const mfirst = await ap.evaluate(() => ({ late: document.querySelectorAll(".v-chip.late").length, notice: /© 2026 TaskIAP\. Released under the MIT licence\./.test(document.body.innerText) && !/Demonstration only/.test(document.body.innerText), wide: document.documentElement.scrollWidth <= innerWidth }));
      n = await aviews(); await ap.fill("input[aria-label='An item discussed']", "Silt curtain along the north quay"); await ap.press("input[aria-label='An item discussed']", "Enter"); await aafter(n);
      n = await aviews(); await ap.click("button:text-is('Add item')"); await aafter(n);
      await ap.reload(); await ap.waitForFunction(() => /meeting-hi-01/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const mkept = await ap.evaluate(() => (document.body.innerText.match(/Info: Silt curtain[^\n]*/) || [""])[0]);
      ok(mfirst.late >= 1 && mfirst.notice && mfirst.wide && mkept === "Info: Silt curtain along the north quay",
        `2.0 apps: meeting minutes opens from the list on a phone with the notice, late actions marked (${mfirst.late}), no sideways scroll; an item added is a line of CORE's meeting after a reload (${mkept})`);
      // punch list: open it from the list, add an item (what, level, area, trade, due), reload, find it saved; then show one trade's
      await ap.goto(BASE + "../2/apps/"); await ap.click("a:text-is('Punch list')");
      await ap.waitForFunction(() => /punch-hi-01/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const pfirst = await notice();
      n = await aviews(); await ap.click("button:text-is('Add')"); await aafter(n); const pform = ap.locator(".box", { hasText: "New item" });
      n = await aviews(); await ap.fill("input[aria-label=\"What's wrong\"]", "Handrail bracket loose at the landing"); await ap.press("input[aria-label=\"What's wrong\"]", "Enter"); await aafter(n);
      for (const b of ["T1 level 12", "Stair", "Meridian Vertical Construction"]) { n = await aviews(); await pform.locator(`button:text-is('${b}')`).click(); await aafter(n); }
      await ap.fill("input[placeholder$='(DDMMMYYYY)']", "16 apr 2027"); n = await aviews(); await ap.click("button:text-is('Add item')"); await aafter(n);
      await ap.reload(); await ap.waitForFunction(() => /punch-hi-01/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const pkept = await ap.locator(".box", { hasText: "Handrail bracket loose at the landing" }).innerText().catch(() => ""), plate = (await notice()).late, pnew = (pkept.match(/punch-\d+/) || ["none"])[0];
      n = await aviews(); await ap.click("button:text-is('Filter')"); await aafter(n);
      const pfilters = ap.locator(".box", { has: ap.locator("button:text-is('all')") }); n = await aviews(); await pfilters.locator("button:text-is('Meridian Vertical Construction')").click(); await aafter(n);
      const pids = await idsOf("^punch-\\d+");
      ok(pfirst.notice && pfirst.wide && /Handrail bracket loose at the landing/.test(pkept) && /T1 level 12 · Stair; Meridian Vertical Construction/.test(pkept) && /due 16APR2027/.test(pkept) && plate >= 1 && pids === pnew,
        `2.0 apps: punch list opens from the list on a phone with the notice, no sideways scroll; an item added (its date typed as 16 apr 2027) is CORE's next number, late, and still there after a reload (${pkept.split("\n")[0]}), and shown by trade (${pids})`);
      // the grid and the board (view.sp's grid and board), on a phone (punch list) and a desktop (RFIs): a cell edited in
      // place, three rows pasted from a spreadsheet (shown first, then applied), a card dragged to another column; each a
      // change through the app's own event, drawn again from what the app kept
      const sheetTest = async (pg, phone) => {
        const views = () => pg.evaluate(() => +document.body.dataset.views || 0), after = n => pg.waitForFunction(n => +document.body.dataset.views > n && document.body.dataset.idle === "1", n, { timeout: 15000 });
        const cell = (r, c) => pg.evaluate(([r, c]) => document.querySelector(`.g tbody tr[data-r="${r}"] td[data-c="${c}"]`)?.textContent, [r, c]), at = 'td[data-c="1"]';
        let n = await views(); await pg.click("button:text-is('Sheet')"); await after(n);
        const first = `.g tbody tr[data-r="0"] ${at}`; if (phone) await pg.tap(first); else { await pg.click(first); await pg.click(first); }
        n = await views(); await pg.fill(".g-in", "Edited in the grid"); await pg.keyboard.press("Enter"); await after(n); const edited = await cell(0, 1);
        if (!phone) await pg.click(first); else await pg.tap(first);   // a phone pastes into the cell it opened; a desktop into the cell chosen
        await pg.evaluate(() => { const d = new DataTransfer(); d.setData("text/plain", "Pasted one\nPasted two\nPasted three\n"); (document.querySelector(".g-in") || document.querySelector(".g-wrap")).dispatchEvent(new ClipboardEvent("paste", { clipboardData: d, bubbles: true, cancelable: true })); });
        const plan = await pg.innerText(".g-plan"); n = await views(); await pg.click(".g-plan button:text-is('Apply')");
        await pg.waitForFunction(() => document.body.dataset.idle === "1" && [0, 1, 2].every(r => /^Pasted/.test(document.querySelector(`.g tbody tr[data-r="${r}"] td[data-c="1"]`)?.textContent)), null, { timeout: 15000 }).catch(() => {});
        const pasted = [await cell(0, 1), await cell(1, 1), await cell(2, 1)].join(", "), wide = await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
        n = await views(); await pg.click("button:text-is('Board')"); await after(n);
        const id = await pg.evaluate(() => document.querySelector(".b-lane .b-card")?.dataset.id), card = pg.locator(`.b-card[data-id="${id}"]`); await card.scrollIntoViewIfNeeded(); const a = await card.boundingBox();
        await pg.mouse.move(a.x + 20, a.y + 20); await pg.mouse.down(); await pg.mouse.move(a.x + 50, a.y + 30, { steps: 4 });
        const vw = await pg.evaluate(() => innerWidth); await pg.mouse.move(phone ? vw - 4 : a.x + a.width + 60, a.y + 30, { steps: 6 }); await pg.waitForSelector(".b-lane.over", { timeout: 10000 }).catch(() => {});
        const to = await pg.evaluate(() => document.querySelector(".b-lane.over")?.dataset.lane); n = await views(); await pg.mouse.up(); await after(n).catch(() => {});
        const landed = await pg.evaluate(id => document.querySelector(`.b-card[data-id="${id}"]`)?.closest(".b-lane").dataset.lane, id);
        return { edited, plan, pasted, wide, id, to, landed };
      };
      { let n; if (await ap.locator(".box button:text-is('all')").count()) { n = await aviews(); await ap.locator(".box button:text-is('all')").first().click(); await aafter(n); }
        const s = await sheetTest(ap, true);
        ok(s.edited === "Edited in the grid" && /^Paste 3 rows into 3 punch items/.test(s.plan) && s.pasted === "Pasted one, Pasted two, Pasted three" && s.wide && s.to && s.landed === s.to,
          `2.0 apps: the punch list as a grid on a phone: a cell edited in place (${s.edited}), three rows pasted (${s.plan.split("\n")[0]}: ${s.pasted}), no sideways scroll; as a board, ${s.id} dragged to ${s.to} lands there (${s.landed})`); }
      { const dctx = await browser.newContext({ viewport: { width: 1280, height: 900 } }), dp = await dctx.newPage(); dp.on("pageerror", e => pageErrors.push("2.0 grid: " + e.message));
        await dp.goto(BASE + "../2/apps/app.html?name=rfi"); await dp.waitForFunction(() => /\bSheet\b/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
        const s = await sheetTest(dp, false); await dp.setViewportSize({ width: 375, height: 812 });   // the switcher (view.sp's view-as) on a narrow phone: its four words fit
        const seg = await dp.evaluate(() => { const row = document.querySelector("#app .segments"), bs = [...(row?.querySelectorAll("button") || [])]; if (!row) return { words: "none", fits: false };
          return { words: bs.map(b => b.textContent).join(", "), fits: row.scrollWidth <= row.clientWidth && bs.every(b => b.scrollWidth <= b.clientWidth) && row.getBoundingClientRect().right <= innerWidth } }); await dctx.close();
        ok(s.edited === "Edited in the grid" && /^Paste 3 rows into 3 RFIs/.test(s.plan) && s.pasted === "Pasted one, Pasted two, Pasted three" && s.to && s.landed === s.to && seg.words === "List, Sheet, Board, Calendar" && seg.fits,
          `2.0 apps: the RFIs as a grid on a desktop: a cell edited in place, three rows pasted (${s.plan.split("\n")[0]}), and as a board ${s.id} dragged to ${s.to} lands there (${s.landed}); the switcher (${seg.words}) fits at 375 px (${seg.fits})`); }
      // the pages as built (tools/prerender/build.mjs): with JavaScript off a phone sees the app's first view and the frame; with it on, the
      // snapshot stays until the first live view, which replaces it, and the frame it came with is wired (the menu opens)
      { const off = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false }), op = await off.newPage(), seen = [];
        for (const n of ["rfi", "home", "pulse", "budget", "library"]) { await op.goto(BASE + `../2/apps/${n}.html`);
          seen.push(await op.evaluate(n => ({ n, snap: !!document.querySelector("#app > .snap"), text: document.querySelector("#app").innerText.length, nav: document.querySelectorAll("#nav a").length,
            note: [...document.querySelectorAll(".snapnote")].filter(e => getComputedStyle(e).display !== "none").map(e => e.textContent).join("") }), n)) }
        await off.close();
        const on = await browser.newContext({ viewport: { width: 390, height: 844 } }), lp = await on.newPage(); lp.on("pageerror", e => pageErrors.push("2.0 as built: " + e.message));
        await lp.addInitScript(() => addEventListener("DOMContentLoaded", () => { window.__snap = document.querySelector("#app > .snap")?.innerText.length || 0 }));
        await lp.goto(BASE + "../2/apps/rfi.html"); await lp.waitForFunction(() => document.body.dataset.views && document.body.dataset.idle === "1", null, { timeout: 60000 });
        const live = await lp.evaluate(() => { document.querySelector("#menu").click(); return { snap: window.__snap, left: document.querySelectorAll(".snap, .snapnote").length, boxes: document.querySelectorAll("#app .box").length,
          menu: document.querySelector("#side").classList.contains("open"), on: document.querySelector("#nav a.on")?.getAttribute("href"), find: !!document.querySelector(".top #find"), edit: !!document.querySelector("#edit").getClientRects().length } });   // shown on screen, not only by its attribute
        await on.close();
        const bad = seen.filter(x => !x.snap || x.text < 150 || x.nav < 40);   // (the home's first view is 163 characters now: its quiet lines and tile label are gone)
        ok(!bad.length && live.snap > 200 && !live.left && live.boxes > 3 && live.menu && live.on === "/2/apps/rfi.html" && live.find && !live.edit,
          `2.0 apps as built: with JavaScript off, ${seen.map(x => `${x.n} ${x.text} characters`).join(", ")}, each with the menu${bad.length ? " (not: " + bad.map(x => x.n).join(", ") + ")" : ""}; with it on, rfi.html's snapshot (${live.snap} characters) replaced by the live view (${live.boxes} RFIs, ${live.left} left of the snapshot), the menu opens, Find and Edit there`); }
      // WBS and work packages (2.0, revision 1): 1.0's breakdown as a tree on a phone: open all, find, a node opened and its status changed in place
      { const wctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), wp = await wctx.newPage(); wp.on("pageerror", e => pageErrors.push("2.0 wbs: " + e.message));
        const widle = () => wp.waitForFunction(() => document.body.dataset.idle === "1", null, { timeout: 30000 });
        await wp.goto(BASE + "../2/apps/app.html?name=wbs"); await wp.waitForFunction(() => /\d+ nodes/.test(document.querySelector("#app")?.innerText || "") && document.body.dataset.idle === "1", null, { timeout: 60000 });
        await wp.tap("button:text-is('Open all')"); await wp.waitForFunction(() => document.querySelectorAll(".v-row.tree").length > 10, null, { timeout: 15000 }); await widle();
        const rows = await wp.locator(".v-row.tree").count(), small = await wp.evaluate(() => [...document.querySelectorAll(".v-row.tree button")].filter(b => b.getBoundingClientRect().height < 44).length), wide = await wp.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
        await wp.fill("input[aria-label='Find a node']", "portal"); await wp.keyboard.press("Enter"); await wp.waitForFunction(() => /\d+ found/.test(document.body.innerText), null, { timeout: 15000 }); await widle();
        await wp.locator(".tree .name", { hasText: "Portal structure" }).first().tap(); await wp.waitForFunction(() => /Under it/.test(document.body.innerText), null, { timeout: 15000 }); await widle();
        await wp.selectOption("select[aria-label=Status]", "Complete"); await wp.waitForFunction(() => /Status: In progress → Complete/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
        const one = await wp.innerText("#app"); await wctx.close();
        ok(rows > 10 && small === 0 && wide && /IWP Portal structure/.test(one) && /Status: In progress → Complete/.test(one),   // the statuses offered are those the island's nodes use
          `2.0 apps: WBS and work packages on a phone: the tree opened (${rows} nodes, ${small} targets under 44 px, no sideways scroll ${wide}), a node found and opened, its status changed in place and in its history (${(one.match(/Status: [^\n]*/) || ["none"])[0]})`); }
      // links, chosen columns and delete, built once for every app (decision 110), in a register (issues) on a phone: a record
      // linked to another by its id shows it under Links to, and that one shows it under Linked from; the grid's Columns menu
      // hides a column, kept after a reload; a record deleted after one ask leaves the list, and stays gone after a reload
      { const lctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), lp = await lctx.newPage(); lp.on("pageerror", e => pageErrors.push("2.0 links: " + e.message));
        const lviews = () => lp.evaluate(() => +document.body.dataset.views || 0), lafter = n => lp.waitForFunction(n => +document.body.dataset.views > n && document.body.dataset.idle === "1", n, { timeout: 15000 });
        const press = async (loc) => { const n = await lviews(); await loc.first().click(); await lafter(n); }, text = () => lp.innerText("#app");
        const open = async () => { await lp.goto(BASE + "../2/apps/app.html?name=issues"); await lp.waitForFunction(() => /\d+ open/.test(document.querySelector("#app")?.innerText || "") && document.body.dataset.idle === "1", null, { timeout: 60000 }); };
        const all = async () => { await press(lp.locator("button:text-is('Filter')")); const n = await lviews(); await lp.selectOption("select[aria-label=Status]", "any"); await lafter(n); };   // the shared filter bar's Status (view.sp's filter-bar)
        await open(); await all();
        const ids = await lp.evaluate(() => [...document.querySelectorAll("#app button")].map(b => b.textContent).filter(t => /^issue-(hi-)?\d+$/.test(t))), [a, b] = ids;
        await press(lp.locator(`button:text-is('${a}')`)); let n = await lviews(); await lp.fill("input[aria-label='Link to an id']", b); await lp.keyboard.press("Enter"); await lafter(n);
        await press(lp.locator("button:text-is('Link')"));
        const linked = await text(); await lp.locator("text=Links to").scrollIntoViewIfNeeded(); await lp.screenshot({ path: "/tmp/claude-0/-home-user-sprout/12b11e48-c931-5cfc-8740-403ce467b352/scratchpad/parity-links.png" }).catch(() => {});
        await press(lp.locator(".box button", { hasText: b })); const back = await text();
        await press(lp.locator("button:text-is('Delete')")); const asked = await text(); await press(lp.locator("button:text-is('Delete')"));
        const gone = await text(); await open(); await all(); const after = await lp.evaluate(() => [...document.querySelectorAll("#app button")].map(b => b.textContent));
        await press(lp.locator("button:text-is('Sheet')")); const rows = await lp.locator("#app .g tbody tr").count(), listed = after.filter(t => /^issue-(hi-)?\d+$/.test(t)).length;   // the filter kept as the view changes: the sheet holds the closed ones too
        await press(lp.locator("button:text-is('Columns')")); await press(lp.locator(".pop button:text-is('Owner')"));
        const heads = () => lp.evaluate(() => [...document.querySelectorAll("#app th")].map(t => t.textContent.trim()).join(" | ")), hid = await heads();
        await open(); await press(lp.locator("button:text-is('Sheet')")); const kept = await heads(); await lctx.close();
        const linkedOk = new RegExp(`Links to[^]*\\n${b}\\n[^]*Linked from`).test(linked) && new RegExp(`Linked from[^]*\\n${a}\\n`).test(back);
        ok(ids.length >= 2 && linkedOk && asked.includes(`Delete ${b}?`) && gone.includes(`${b} deleted.`) && !after.includes(b) && after.includes(a) && rows === listed && /Status/.test(hid) && !/Owner/.test(hid) && !/Owner/.test(kept) && /Status/.test(kept),
          `2.0 apps: links, columns and delete in a register on a phone: ${a} linked to ${b} (Links to), ${b} shows ${a} under Linked from (${linkedOk}); Delete asks once (${asked.includes(`Delete ${b}?`)}) and ${b} leaves the list, still gone after a reload (${!after.includes(b)}); the filter bar's Status kept as the list becomes a sheet (${rows} rows, ${listed} listed); the grid's Columns menu hides Owner (${hid}), kept after a reload (${kept})`); }
      // parity batch 2, built once for every app (view.sp's headline, month-view and holds-up), in registers on a phone: the
      // headline figures as one quiet row; the calendar, a record tapped then a day tapped moving it (the app's own change,
      // through the loop), still there after a reload; and an open issue showing the schedule work it holds up
      { const cctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), cp = await cctx.newPage(); cp.on("pageerror", e => pageErrors.push("2.0 calendar: " + e.message));
        const cviews = () => cp.evaluate(() => +document.body.dataset.views || 0), cafter = n => cp.waitForFunction(n => +document.body.dataset.views > n && document.body.dataset.idle === "1", n, { timeout: 15000 });
        const press = async loc => { const n = await cviews(); await loc.first().click(); await cafter(n); };
        const open = async name => { await cp.goto(BASE + `../2/apps/app.html?name=${name}`); await cp.waitForFunction(() => /\d+ open/.test(document.querySelector("#app")?.innerText || "") && document.body.dataset.idle === "1", null, { timeout: 60000 }); };
        await open("assumptions"); const head = await cp.innerText("#app .headline").catch(() => ""), green = await cp.evaluate(() => [...document.querySelectorAll("#app .headline *")].some(e => /\b(good|ok)\b/.test(e.className)));
        await open("actions"); await press(cp.locator("button:text-is('Calendar')")); const month = await cp.innerText("#app .m-title").catch(() => "");
        await cp.locator(".m-item[data-id='action-hi-02']").click(); const n = await cviews(); await cp.locator(".m-day[data-day='2027-04-28']").click(); await cafter(n);
        const fault = await cp.innerText("#notes").catch(() => ""), receipt = await cp.innerText(".timebar").catch(() => ""), chip = await cp.innerText(".m-day[data-day='2027-04-28'] .m-item").catch(() => "");
        const wide = await cp.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
        await open("actions"); await press(cp.locator("button:text-is('Calendar')"));
        const moved = await cp.locator(".m-day[data-day='2027-04-28'] .m-item[data-id='action-hi-02']").count(), left = await cp.locator(".m-day[data-day='2027-04-26'] .m-item[data-id='action-hi-02']").count();
        await open("permits"); await press(cp.locator("button:text-is('Filter')")); { const n = await cviews(); await cp.selectOption("select[aria-label=Status]", "any"); await cafter(n); } await press(cp.locator("button:text-is('permit-hi-02')"));
        const holds = await cp.innerText("#app").catch(() => ""); await cctx.close();
        ok(!/\bopen\b/.test(head) && !/\b0 /.test(head) && /validated/.test(head) && !green && month === "April 2027" && moved === 1 && left === 0 && wide && /Holds up\s+activity-/.test(holds) && !fault.trim() && /^Saved at \d\d:\d\d\s+Undo$/.test(receipt.trim()) && /^Confirm the T2/.test(chip),
          `2.0 apps: headline figures, the calendar and the work held up, in registers on a phone: the assumptions' figures in one quiet row (${head.replace(/\n/g, " · ")}); the actions' calendar opens on ${month}, action-hi-02 tapped then 28APR2027 tapped moves it there, kept after a reload (${moved === 1 && left === 0}), no sideways scroll (${wide}), no fault (${fault.trim() || "none"}), the receipt one short line (${receipt.replace(/\n/g, " ")}), the chip its title (${chip}); permit-hi-02 (the lake permit for the export cable) holds up ${(/Holds up\s+(activity-[^\n]*)/.exec(holds) || ["", "nothing"])[1]}`); }
      // the time machine (decisions 94 and 144), with every app and no code of the app's: no When anywhere; a change's receipt
      // and Undo (a reverse change); the date at the top opens the calendar and looks back: 01MAR2027 as one slim line at the
      // top under the bar, the app's own date hidden, read-only, the item added later not there yet; the slider to its end;
      // what changed since the day looked back to; a day before the log clamped to its first day; Back to today
      { const tb = () => ap.innerText(".timebar"), item = id => ap.locator(".box", { hasText: id }).innerText().catch(() => "");
        const settle = re => ap.waitForFunction(re => new RegExp(re).test(document.body.innerText) && document.body.dataset.idle === "1", re, { timeout: 15000 });
        const pick = async d => { const n = await aviews(); await ap.click("#app .v-label.today"); await ap.$eval("input.date-pick", (e, d) => { e.value = d; e.dispatchEvent(new Event("change")) }, d); await aafter(n); };
        const asOf = () => ap.evaluate(() => document.querySelector(".timebar .time.back .v-label.today")?.textContent || "");
        await ap.reload(); await settle("punch-hi-01"); const when = await ap.locator("button:text-is('When')").count();
        const id = await ap.evaluate(() => [...document.querySelectorAll(".box")].find(b => [...b.querySelectorAll("button")].some(x => x.textContent === "Done"))?.innerText.match(/punch-(hi-)?\d+/)[0]);   // an open item
        n = await aviews(); await ap.locator(".box", { hasText: id }).locator("button:text-is('Done')").click(); await aafter(n);
        const receipt = await tb(), done = await item(id);
        n = await aviews(); await ap.click(".timebar button:text-is('Undo')"); await aafter(n); await settle("Undone at");
        await ap.waitForFunction(id => /Open/.test([...document.querySelectorAll(".box")].find(b => b.innerText.includes(id))?.innerText || "") && document.body.dataset.idle === "1", id, { timeout: 15000 });
        const undone = await tb(), reopened = await item(id);
        await pick("2027-03-01"); await settle("As of 01MAR2027");
        const past = { day: await asOf(), added: (await ap.innerText("#app")).includes(pnew), wide: await ap.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          top: await ap.evaluate(() => { const t = document.querySelector("#app > .v-column > :first-child"), r = t.getBoundingClientRect(), bar = document.querySelector(".top").getBoundingClientRect(); return t.classList.contains("timebar") && r.top >= bar.bottom - 1 && r.top < bar.bottom + 40 }),
          own: await ap.evaluate(() => [...document.querySelectorAll("#app .v-label.today")].filter(e => e.getClientRects().length && !e.closest(".timebar")).length) };
        n = await aviews(); await ap.locator(".box", { hasText: id }).locator("button:text-is('Done')").click(); await aafter(n);
        const refused = await ap.innerText("#notes");
        const end = await ap.evaluate(() => !document.querySelector(".timebar input.v-slider") && [...document.querySelectorAll("#app .v-label.today")].filter(e => e.getClientRects().length).length === 1);   // one date control (the owner, 18DEC2026)
        await pick("2027-04-01"); n = await aviews(); await ap.click(".timebar button:has-text('change')"); await aafter(n); const since = await ap.innerText(".timebar .since-pop");
        n = await aviews(); await ap.click(".since-pop button:text-is('×')"); await aafter(n); const shut = !(await ap.$(".since-pop"));
        await pick("2020-01-01"); const clamped = { day: await asOf() };
        n = await aviews(); await ap.click(".timebar button:text-is('Back to today')"); await aafter(n); await settle("today 19APR2027");
        const after = await ap.evaluate(() => ({ back: !!document.querySelector(".timebar .time.back"), today: /today 19APR2027/.test(document.querySelector("#app").innerText) }));
        ok(!when && /^Saved at \d\d:\d\d\s+Undo$/.test(receipt.trim()) && /Done/.test(done) && /^Undone at \d\d:\d\d\s+Undo$/.test(undone.trim()) && /Open/.test(reopened),
          `2.0 apps, the time machine: no When button (${when}); after a change, its receipt with Undo (${receipt.split("\n").join(" ").slice(0, 60)}); Undo puts the version before back, as a new change (${undone.split("\n").join(" ").slice(0, 60)})`);
        ok(past.day === "As of 01MAR2027" && past.top && !past.own && !past.added && past.wide && refused.includes(`looking back at 01MAR2027, so ${id} wasn't saved`) && /Tap Back to today/.test(refused) && end && /^As of \d\d[A-Z]{3}\d{4}$/.test(clamped.day) && !after.back && after.today,
          `2.0 apps, the time machine on a phone: the date at the top looks back to 01MAR2027 (${past.day}), one slim line at the top under the bar (${past.top}), the app's own date hidden (${past.own} shown), without the item added today; a change refused with why; no sideways scroll; one date control, no slider (${end}); 01JAN2020 clamped to the log's first day (${clamped.day}); Back to today comes back`);
        ok(since.includes(pnew + " added") && !/no change/.test(since) && shut,
          `2.0 apps, the time machine: looking back to 01APR2027, what changed since in sentences in a small popup that × closes (${shut}), a record back as it was not among them (${since.split("\n").filter(l => /punch-/.test(l)).slice(0, 3).join("; ")})`); }
      // submittals: open it from the list, submit one, the reviewer asks for a revision, resubmit it as rev 1, reload, find rev 1 with rev 0 from the log
      await ap.goto(BASE + "../2/apps/"); await ap.click("a:text-is('Submittals')");
      await ap.waitForFunction(() => /submittal-hi-01/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const sfirst = await notice();
      n = await aviews(); await ap.click("button:text-is('Add')"); await aafter(n); const sform = ap.locator(".box", { hasText: "New submittal" });
      for (const [hint, text] of [["Spec section", "07 92 00"], ["What it is", "Joint sealants, product data"]]) { n = await aviews(); await ap.fill(`input[aria-label='${hint}']`, text); await ap.press(`input[aria-label='${hint}']`, "Enter"); await aafter(n); }
      for (const b of ["Meridian Vertical Construction", "Rui Costa"]) { n = await aviews(); await sform.locator(`button:text-is('${b}')`).click(); await aafter(n); }
      await sform.locator("input[placeholder$='(DDMMMYYYY)']").fill("2027-04-23"); n = await aviews(); await ap.click("button:text-is('Submit')"); await aafter(n);
      const sbox = () => ap.locator(".box", { hasText: "Joint sealants, product data" });
      n = await aviews(); await sbox().locator("button:text-is('Revise and resubmit')").click(); await aafter(n);
      await sbox().locator("input[placeholder$='(DDMMMYYYY)']").fill("2027-04-28"); n = await aviews(); await sbox().locator("button:text-is('Resubmit')").click(); await aafter(n);
      await ap.reload(); await ap.waitForFunction(() => /submittal-hi-01/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const skept = await sbox().innerText().catch(() => ""), sid = (skept.match(/submittal-\d+/) || ["none"])[0];
      ok(sfirst.notice && sfirst.wide && new RegExp(sid + "\\s+rev 1").test(skept) && /rev 0: Revise and resubmit, 19APR2027/.test(skept) && /due 28APR2027/.test(skept) && /with Rui Costa/.test(skept) && /Meridian Vertical Construction to Rui Costa/.test(skept),
        `2.0 apps: submittals opens from the list on a phone with the notice, no sideways scroll; one submitted, sent back and resubmitted is one record at rev 1 after a reload, rev 0's result beneath from CORE's change log (${skept.split("\n").slice(0, 2).join(" / ")})`);
      // daily site report: open it from the list, start today's, fill it in (weather, a crew, work done), submit it, reload, find it read-only; Correct makes version 1
      await ap.goto(BASE + "../2/apps/"); await ap.click("a:text-is('Daily site report')");
      await ap.waitForFunction(() => /16APR2027: 1,244 on site/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const dfirst = await notice();
      n = await aviews(); await ap.click("button:has-text('Start the report')"); await aafter(n);
      n = await aviews(); await ap.click("button:text-is('rain')"); await aafter(n);
      n = await aviews(); await ap.locator(".v-row", { hasText: "Arrived" }).locator("button:text-is('Keel Shoring')").click(); await aafter(n);   // a trade is added as it arrives
      const dheads = ap.locator(".v-row", { hasText: "Keel Shoring" }).locator("input"); n = await aviews(); await dheads.fill("8"); await dheads.press("Enter"); await aafter(n);
      n = await aviews(); await ap.fill("input[aria-label='What was done today']", "Tie-downs on the office trailers"); await ap.press("input[aria-label='What was done today']", "Enter"); await aafter(n);
      n = await aviews(); await ap.click("button:text-is('Submit')"); await aafter(n);
      await ap.reload(); await ap.waitForFunction(() => /16APR2027: 1,244 on site/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const dkept = await ap.evaluate(() => ({ text: document.body.innerText, inputs: document.querySelectorAll(".box input").length, submit: [...document.querySelectorAll("button")].some(b => b.textContent === "Submit") }));
      n = await aviews(); await ap.fill("input[aria-label=\"Why it's corrected\"]", "Keel had 9"); await ap.press("input[aria-label=\"Why it's corrected\"]", "Enter"); await aafter(n);
      n = await aviews(); await ap.click("button:text-is('Correct')"); await aafter(n);
      const dfixed = await ap.evaluate(() => /Version 1/.test(document.body.innerText) && /Corrected: Keel had 9/.test(document.body.innerText) && /Version 0 submitted \d\d[A-Z]{3}\d{4}/.test(document.body.innerText));
      ok(dfirst.notice && dfirst.wide && /19APR2027: 8 on site, submitted/.test(dkept.text) && /Weather: rain/.test(dkept.text) && /Tie-downs on the office trailers/.test(dkept.text) && dkept.inputs === 0 && !dkept.submit && dfixed,
        `2.0 apps: the daily site report opens from the list on a phone with the notice, no sideways scroll; today's started, filled in and submitted is read-only after a reload (${(dkept.text.match(/Monday 19APR2027: [^\n]*/) || [""])[0]}), and Correct makes version 1 with version 0 kept (${dfixed})`);
      // change orders: open it from the list, raise a potential change from an RFI, price it (a credit), send it, the owner approves it, reload, find it a change order and the totals
      await ap.goto(BASE + "../2/apps/"); await ap.click("a:text-is('Change orders')");
      await ap.waitForFunction(() => /potential-change-hi-01/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const cfirst = await notice(), ctop0 = await ap.evaluate(() => (document.body.innerText.match(/[-$\d,.]+[KMB]? approved/) || [""])[0]);
      n = await aviews(); await ap.click("button:text-is('Add')"); await aafter(n); const cform = ap.locator(".box", { hasText: "New potential change" });
      n = await aviews(); await ap.fill("input[aria-label='What changes']", "Handrail brackets changed"); await ap.press("input[aria-label='What changes']", "Enter"); await aafter(n);
      n = await aviews(); await cform.locator("button:text-is('RFI')").click(); await aafter(n);
      n = await aviews(); await cform.locator("button:text-is('rfi-hi-03')").click(); await aafter(n);
      n = await aviews(); await ap.click("button:text-is('Raise')"); await aafter(n);
      const cid = await ap.evaluate(() => (document.body.innerText.match(/(potential-change-\d+) raised\./) || [])[1]), cbox = () => ap.locator(".box", { hasText: cid + " " });
      for (const [hint, text] of [["Value $", "-950.5"], ["Schedule days", "0"], ["Basis of the price", "Meridian's credit"]]) { n = await aviews(); await cbox().locator(`input[aria-label='${hint}']`).fill(text); await cbox().locator(`input[aria-label='${hint}']`).press("Enter"); await aafter(n); }
      n = await aviews(); await cbox().locator("button:text-is('Price')").click(); await aafter(n);
      n = await aviews(); await cbox().locator("button:text-is('Send to the owner')").click(); await aafter(n);
      n = await aviews(); await cbox().locator("button:text-is('Approved')").click(); await aafter(n);
      await ap.reload(); await ap.waitForFunction(cid => document.body.innerText.includes(cid) && document.body.dataset.idle === "1", cid, { timeout: 30000 });
      const ckept = await cbox().innerText().catch(() => ""), ctop = await ap.evaluate(() => (document.body.innerText.match(/[-$\d,.]+[KMB]? approved/) || [""])[0]);
      ok(cfirst.notice && cfirst.wide && ctop0 === "$640K approved" && ckept.startsWith(cid + " Handrail brackets changed") && /Change order/.test(ckept) && /RFI rfi-hi-03/.test(ckept) && /-\$950\.50, 0 schedule days/.test(ckept) && ctop === "$639K approved",
        `2.0 apps: change orders opens from the list on a phone with the notice, no sideways scroll; a change raised from an RFI, priced as a credit, sent and approved is a change order after a reload (${ckept.split("\n")[0]}), the approved total ${ctop0} then ${ctop}`);
      // toolbox talks (the first app written in the editor): open it from the list, add a talk, two people sign it, reload, find it signed
      await ap.goto(BASE + "../2/apps/"); await ap.click("a:text-is('Toolbox talks')");
      await ap.waitForFunction(() => /toolbox-talk-02|Crane lifts in wind/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const tfirst = await ap.evaluate(() => ({ notice: /© 2026 TaskIAP\. Released under the MIT licence\./.test(document.body.innerText) && !/Demonstration only/.test(document.body.innerText), wide: document.documentElement.scrollWidth <= innerWidth }));
      n = await aviews(); await ap.click("button:text-is('Add a talk')"); await aafter(n);
      n = await aviews(); await ap.fill("input[aria-label='Topic']", "Silica dust"); await ap.press("input[aria-label='Topic']", "Enter"); await aafter(n);
      n = await aviews(); await ap.locator(".box", { hasText: "New talk" }).locator("button:text-is('Paul Okafor')").click(); await aafter(n);
      n = await aviews(); await ap.click("button:text-is('Add talk')"); await aafter(n);
      const tbox = () => ap.locator(".box", { hasText: "Silica dust" });
      for (const who of ["Erin Walsh", "Megan Doyle"]) { n = await aviews(); await tbox().locator(`button:text-is('${who}')`).click(); await aafter(n); }
      await ap.reload(); await ap.waitForFunction(() => /Silica dust/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
      const tkept = await tbox().innerText().catch(() => ""), tlit = await tbox().locator("button.on").allInnerTexts().catch(() => []);
      ok(tfirst.notice && tfirst.wide && /2 of \d+ signed/.test(tkept) && /Given by Paul Okafor/.test(tkept) && tlit.join(", ") === "Erin Walsh, Megan Doyle",
        `2.0 apps: toolbox talks opens from the list on a phone with the notice, no sideways scroll; a talk added and signed by two is still signed after a reload (${tkept.split("\n")[0]}; ${tlit.join(", ")})`);
      // PATH, the schedule: open it from the list, lengthen a critical activity (not a milestone) by 5 working days, the finish moves, reload, kept
      await ap.goto(BASE + "../2/apps/"); await ap.click("a:text-is('PATH')");
      await ap.waitForFunction(() => /P80 \d\d[A-Z]{3}\d{4}/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 60000 });
      const gfirst = await ap.evaluate(() => ({ notice: /© 2026 TaskIAP\. Released under the MIT licence\./.test(document.body.innerText) && !/Demonstration only/.test(document.body.innerText), wide: document.documentElement.scrollWidth <= innerWidth,
        bars: document.querySelectorAll(".v-label.bar").length, today: [...document.querySelectorAll(".v-label.bar")].some(b => b.textContent.includes("│")), green: [...document.querySelectorAll(".v-chip.critical, .v-label.bar.critical")].some(e => { const [r, g, b] = getComputedStyle(e).color.match(/\d+/g).map(Number); return g > r && g > b }) }));   // critical is never green
      const gfin = () => ap.evaluate(() => (document.body.innerText.match(/Finish (\d\d[A-Z]{3}\d{4})/) || [])[1]);
      const gsettle = () => ap.waitForFunction(() => /[\d,]+ Monte Carlo runs: /.test(document.body.innerText) && (/What drives the P80[^]*\d+ checked/.test(document.body.innerText) || !/What drives the P80/.test(document.body.innerText)) && document.body.dataset.idle === "1", null, { timeout: 60000 }).then(() => true, () => false);
      await gsettle();
      const gname = await ap.evaluate(() => [...document.querySelectorAll(".box")].find(b => b.querySelector(".v-chip.critical") && [...b.querySelectorAll("button")].some(x => / days$/.test(x.textContent))).querySelector(".v-label").textContent), gbox = () => ap.locator(".box", { hasText: gname });
      const gf0 = await gfin(), gdays = +(await gbox().locator("button", { hasText: / days$/ }).innerText()).split(" ")[0];
      n = await aviews(); await gbox().locator("button", { hasText: / days$/ }).click(); await aafter(n);
      n = await aviews(); await gbox().locator("input[aria-label='Working days']").fill(String(gdays + 5)); await gbox().locator("input[aria-label='Working days']").press("Enter"); await aafter(n);
      const gms = await ap.evaluate(() => +document.body.dataset.ms), gf1 = await gfin();
      await ap.reload(); await ap.waitForFunction(() => /P80 \d\d[A-Z]{3}\d{4}/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 60000 });
      const gf2 = await gfin(), gkept = await gbox().locator("button", { hasText: / days$/ }).innerText().catch(() => "");
      ok(gfirst.notice && gfirst.wide && gfirst.bars > 5 && gfirst.today && !gfirst.green && gf1 !== gf0 && gf2 === gf1 && gkept === `${gdays + 5} days`,
        `2.0 apps: PATH opens from the list on a phone with the notice, no sideways scroll, ${gfirst.bars} bars with today marked, critical not green; ${gname} from ${gdays} to ${gdays + 5} working days moves the finish from ${gf0} to ${gf1} (${gms} ms in the worker), still ${gf2} and ${gkept} after a reload`);
      // Hedge, live (round 16): the runs refine in the background until settled, each activity's P50 to P80 on its bar; then
      // a risk added in another tab (through 2.0's store), likely and 40 days if it happens, moves PATH's P80 while it stays open
      const gp80 = () => ap.evaluate(() => (document.body.innerText.match(/P80 (\d\d[A-Z]{3}\d{4})/) || [])[1]), grisks = () => ap.evaluate(() => +(document.body.innerText.match(/(\d+) risks that may fire/) || [])[1]);
      const gsettled = await gsettle();
      const gruns = await ap.evaluate(() => (document.body.innerText.match(/([\d,]+) Monte Carlo runs/) || [])[1]), gspread = await ap.evaluate(() => /critical in \d+% of runs/.test(document.body.innerText) && /P50 \d\d[A-Z]{3}\d{4}, P80/.test(document.body.innerText)),
        gbars = await ap.evaluate(() => [...document.querySelectorAll(".v-label.bar")].some(b => b.textContent.includes("▒")));   // the island's seven years in 40 places: a P50 to P80 under a place's 48 working days doesn't show (reported, 18DEC2026)
      const g80 = await gp80(), gr0 = await grisks();
      { const core = await actx.newPage(); core.on("pageerror", e => pageErrors.push("a tab beside PATH: " + e.message));
        await core.goto(BASE + "../2/"); await core.evaluate(`(${WRITE2})("risks", "risk-90", { project: "harbour-island", title: "Crane mats sink in the thaw", p: 5, cost: 30000, days: 40, status: "Open" })`);
        const glive = await ap.waitForFunction(([was, n]) => +(document.body.innerText.match(/(\d+) risks that may fire/) || [])[1] === n + 1 && (document.body.innerText.match(/P80 (\d\d[A-Z]{3}\d{4})/) || [])[1] !== was, [g80, gr0], { timeout: 30000 }).then(() => true, () => false);
        const g81 = await gp80(); await core.close();
        ok(gsettled && gspread && glive, `Hedge, live: PATH refines in the background to ${gruns} runs, the P50 and P80 finish and how often each activity is critical (a spread on the bars: ${gbars ? "shown" : "none at this scale"}); a risk added in another tab (likely, 40 days if it happens) moves PATH's P80 from ${g80} to ${g81} without a reload (${gr0} risks, then ${await grisks()})`); }
      // WHAT-IF (round 20): on a phone, a what-if with 10 more working days on that activity: the fork beside the real
      // schedule (both finishes, the sentence, its bars under the real ones); a reload shows the store untouched; then
      // tried again and applied with a why: the finish is the fork's, still after a reload
      { const wtry = async () => { let n = await aviews(); await ap.click("button:text-is('Try a what-if')"); await aafter(n);
          n = await aviews(); await ap.selectOption("select[aria-label='Activity']", { label: gname }); await aafter(n);
          n = await aviews(); await ap.fill("input[aria-label='Working days']", String(gdays + 15)); await ap.press("input[aria-label='Working days']", "Enter"); await aafter(n);
          n = await aviews(); await ap.click("button:text-is('Add to What-if 1')"); await aafter(n);
          return ap.evaluate(() => ({ said: (document.body.innerText.match(/10 more working days on [^\n]*/) || [""])[0], real: (document.body.innerText.match(/real (\d\d[A-Z]{3}\d{4})/) || [])[1], fork: (document.body.innerText.match(/what-if (\d\d[A-Z]{3}\d{4})/) || [])[1],
            bars: document.querySelectorAll(".v-label.bar.fork").length, wide: document.documentElement.scrollWidth <= innerWidth, docked: getComputedStyle(document.querySelector(".dock")).position === "sticky" })) };
        await ap.reload(); await gsettle(); const wf0 = await gfin(), w1 = await wtry();
        await ap.reload(); await gsettle(); const wf1 = await gfin(), w2 = await wtry();
        let n = await aviews(); await ap.fill("input[aria-label='Why apply it']", "The electricians are short a hand"); await aafter(n);
        n = await aviews(); await ap.click("button:text-is('Apply')"); await aafter(n); const wnote = await ap.evaluate(() => /Applied What-if 1: .* Kept with your name and why as decision-\d+\./.test(document.body.innerText)), wf2 = await gfin();
        await ap.reload(); await gsettle(); const wf3 = await gfin();
        ok(w1.said.includes(gname) && /moves the finish/.test(w1.said) && w1.real === wf0 && w1.fork !== wf0 && w1.bars > 5 && w1.wide && w1.docked && wf1 === wf0 && w2.fork === w1.fork && wnote && wf2 === w1.fork && wf3 === w1.fork,
          `WHAT-IF on a phone: "${w1.said}"; real ${w1.real} beside the what-if's ${w1.fork}, ${w1.bars} what-if bars under the real ones, Apply docked in thumb reach, no sideways scroll; after a reload the finish is still ${wf1} (nothing reached the store); applied with a why it's ${wf2}, and ${wf3} after a reload`); }
      // the project home (Basecamp's): first in the list; each app a tile with its own figures (RFIs, PATH's finish and P80,
      // change orders in dollars), numbers right-aligned in tabular figures, late red and nothing green; an RFI raised in
      // another tab shows at once (a tile's figure, the count in the quiet line of what changed, and Action required's count); the quiet line unfolds the list in place, where
      // Mark read empties it, after a reload too; Action required (17DEC2026): five lines at most, each the id, the title, late or at risk, and the word for what to do, opening the
      // record in its app, then all of them in TODAY; the next three weeks a line a week, only the activities at risk named, each opening PATH
      // the portfolio schedule (18DEC2026, decision 148): Harbour Island's areas on one timeline under its heading, each a bar with its milestones; a tap opens Schedule on that area
      await ap.goto(BASE + "../2/apps/"); await ap.click("a:text-is('Portfolio schedule')");
      await ap.waitForFunction(() => document.querySelectorAll(".v-gantt.fixed .gt-bar").length > 3 && document.body.dataset.idle === "1", null, { timeout: 60000 });
      const pfs = await ap.evaluate(() => ({ bars: document.querySelectorAll(".gt-bar").length, marks: document.querySelectorAll(".gt-mk").length, heads: [...document.querySelectorAll(".gt-names .grp")].map(g => g.textContent.trim()), wide: document.documentElement.scrollWidth <= innerWidth, notice: /© 2026 TaskIAP\. Released under the MIT licence\./.test(document.body.innerText) && !/Demonstration only/.test(document.body.innerText) }));
      await ap.click(".gt-names [data-id='harbour-island-terminal']"); await ap.waitForURL(/schedule\.html\?show=harbour-island-terminal/);
      await ap.waitForFunction(() => document.querySelectorAll(".gt-bar").length > 0 && document.querySelector(".area") && document.body.dataset.idle === "1", null, { timeout: 60000 });
      const pfarea = await ap.evaluate(() => ({ said: document.querySelector(".area")?.innerText.replace(/\s+/g, " ").trim() || "", bars: document.querySelectorAll(".gt-bar").length }));
      ok(pfs.bars >= 8 && pfs.marks > 3 && pfs.heads.length === 1 && pfs.wide && pfs.notice && /^Marine terminal All areas$/.test(pfarea.said) && pfarea.bars >= 1 && pfarea.bars < 70,
        `2.0's portfolio schedule: Harbour Island's areas as ${pfs.bars} bars under one heading (${pfs.heads.join()}), ${pfs.marks} milestones, no page scroll; a tap opens Schedule on that area (${pfarea.said}: ${pfarea.bars} bars)`);
      await ap.goto(BASE + "../2/apps/"); const hfirst = await ap.evaluate(() => document.querySelector("#apps a").textContent); await ap.click("a:text-is('Project home')");
      await ap.waitForFunction(() => document.querySelectorAll(".v-dash > .t").length > 8 && /P80/.test(document.body.innerText) && !/Working it out/.test(document.querySelector(".v-dash").innerText) && document.querySelector(".v-fits svg") && document.body.dataset.idle === "1", null, { timeout: 60000 });
      const hlook = await ap.evaluate(() => { const fig = document.querySelector(".figs .fig"), s = getComputedStyle(fig), tiles = [...document.querySelectorAll(".v-dash > .t")], know = [...document.querySelectorAll(".v-dash a.know")];
        const lead = tiles.slice(0, 7).map(t => { const a = t.querySelector("a"); return `${a?.firstElementChild.textContent} > ${a?.getAttribute("href")}` }).join(" | "), svg = document.querySelector(".v-fits svg"), got = performance.getEntriesByType("resource").map(e => e.name);
        return { wide: document.documentElement.scrollWidth <= innerWidth, right: /tabular-nums/.test(s.fontVariantNumeric), notice: /© 2026 TaskIAP\. Released under the MIT licence\./.test(document.body.innerText) && !/Demonstration only/.test(document.body.innerText),
          lead, finish: know[0]?.querySelector("h2")?.textContent || "", bars: know[0]?.querySelectorAll(".spark .b").length, lit: know[0]?.querySelectorAll(".spark .b.likely").length, cost: document.querySelector(".v-dash a.fig .big")?.textContent || "",
          base: (know[0]?.innerText.match(/^(Past|On|Inside) the baseline[^\n]*/m) || [""])[0], alone: /The critical path alone, nothing going wrong, gives \d\d[A-Z]{3}\d{4}/.test(know[0]?.textContent || ""), own: document.querySelectorAll("#app select[aria-label=Project]").length, waiting: know[1]?.querySelector("h2")?.textContent || "", held: know[1]?.querySelectorAll(".wait").length, said: /A working day past an item's float moves the finish a day/.test(know[1]?.textContent || ""), why: [...document.querySelectorAll("a.know .why")].every(e => !e.getClientRects().length),
          noIntro: !document.querySelector(".v-intro") && !got.some(n => /\/intro\.js(?:$|\?)/.test(n)), meet: document.querySelector(".meet-hal")?.getAttribute("href") || "",
          fits: svg && (() => { const t = tiles[0].getBoundingClientRect(), d = document.querySelector(".v-dash").getBoundingClientRect(); return { first: tiles[0].contains(svg), full: Math.abs(t.width - d.width) <= 1, seen: t.top < innerHeight, panels: svg.querySelectorAll(":scope > g").length, said: svg.getAttribute("aria-label"), least: Math.min(...[...svg.querySelectorAll("text")].map(e => parseFloat(getComputedStyle(e).fontSize) * e.getScreenCTM().a)), go: tiles[0].querySelector("a").getAttribute("href"),
            p80: [svg.getAttribute("aria-label").split("P80 ").pop(), svg.querySelectorAll(".date .day")[2]?.textContent] } })(),
          light: !got.some(n => /\.webp$|three|4d\.js/.test(n)) && !document.querySelector(".home .v-scene, .home canvas:not(.v-intro *), .home iframe"), plain: !document.querySelector(".home > .head > .v-para"),
          lines: [...(know[1]?.querySelectorAll(".wait .line") || [])].every(f => /: (free until \d\d[A-Z]{3}\d{4}, then|its float ran out \d\d[A-Z]{3}\d{4}:) \$[\d,]+( to \$[\d,]+)? a day/.test(f.textContent)), twice: /(\$[\d,]+) to \1[ .]/.test(know[1]?.innerText || ""),
          order: [".home > .head", ".home > .since", ".home > .v-dash"].map(c => document.querySelector(c)).every((e, i, a) => e && (i === 0 || !!(a[i - 1].compareDocumentPosition(e) & 4))),
          act: [...document.querySelectorAll(".home .act a.todo")].map(a => ({ go: a.getAttribute("href"), kids: [...a.children].filter(k => k.getClientRects().length).map(k => [k.className, k.textContent]), high: a.getBoundingClientRect().height })),
          all: [document.querySelector(".home .act > a.all")?.getAttribute("href"), document.querySelector(".home .act > a.all")?.textContent], quiet: document.querySelector(".home > .since > .fold")?.textContent || "", listed: document.querySelectorAll(".home > .since .v-row.changed").length,
          weeks: [...document.querySelectorAll(".home .ahead .week > .when")].map(w => w.textContent), named: [...document.querySelectorAll(".home .ahead .week a")].map(a => [a.getAttribute("href"), a.textContent]),
          green: [...document.querySelectorAll("#app *")].some(e => { const [r, g, b] = (getComputedStyle(e).color.match(/\d+/g) || [0, 0, 0]).map(Number); return g > r + 40 && g > b + 40 }), across: getComputedStyle(document.querySelector(".v-dash")).gridTemplateColumns.split(" ").length } });
      const hwith = +(await ap.evaluate(() => { const fs = [...[...document.querySelectorAll("a.tile")].find(a => a.firstElementChild.textContent === "RFIs")?.querySelectorAll(".figs > *") || []], k = fs.findIndex((f, i) => i % 2 && f.textContent === "with you"); return k > 0 ? fs[k - 1].textContent : null }));
      await ap.waitForFunction(() => document.body.dataset.idle === "1"); const hbar = await ap.evaluate(() => document.querySelector(".v-frame.timebar")?.innerText.replace(/\s+/g, " ") || "");   // once the site's turn has run: what it kept isn't the person's change
      { const other = await actx.newPage(); await other.goto(BASE + "../2/apps/app.html?name=rfi"); await other.waitForFunction(() => document.querySelectorAll(".box").length > 3 && document.body.dataset.idle === "1", null, { timeout: 30000 });
        await other.click("button:text-is('Add')"); await other.waitForSelector("input[aria-label='Subject']"); await other.fill("input[aria-label='Subject']", "Home tile check"); await other.fill("input[aria-label='Answer needed by']", "2027-04-30"); await other.click("button:text-is('Raise')");
        await other.waitForFunction(() => /raised/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 }); await other.close(); }
      const hcount = (said, re) => +((said || "").match(re) || [0, 0])[1], hsum = said => (said.match(/\d+/g) || []).reduce((a, b) => a + +b, 0), hall0 = hsum(hlook.quiet);   // the quiet line's counts, the three kinds shown and the and N more
      const hlive = await ap.waitForFunction(([w, r, a]) => { const t = [...document.querySelectorAll("a.tile")].find(a => a.firstElementChild.textContent === "RFIs"), fs = [...t.querySelectorAll(".figs > *")];
        const quiet = document.querySelector(".home > .since > .fold")?.textContent || "", sum = (quiet.match(/\d+/g) || []).reduce((x, y) => x + +y, 0);
        return +fs[fs.findIndex((f, i) => i % 2 && f.textContent === "with you") - 1].textContent === w + 1 && /^Since you last looked: \d+ RFIs?\b/.test(quiet) && sum === a + 1 }, [hwith, 0, hall0], { timeout: 30000 }).then(() => true, () => false);
      n = await aviews(); await ap.tap(".home > .since > .fold"); await aafter(n);   // the quiet line unfolds the list in place
      await ap.waitForFunction(() => document.querySelector(".home > .since .v-row.changed") && document.body.dataset.idle === "1", null, { timeout: 15000 }).catch(() => {});
      const hfold = await ap.evaluate(() => { const b = document.querySelector(".home > .since"); return { rows: b?.querySelectorAll(".v-row.changed").length || 0, added: /Home tile check added/.test(b?.innerText || ""), mark: [...(b?.querySelectorAll("button") || [])].some(x => x.textContent === "Mark read") } });
      n = await aviews(); await ap.click("button:text-is('Mark read')"); await aafter(n);
      await ap.reload(); await ap.waitForFunction(() => document.querySelectorAll(".v-dash > .t").length > 8 && document.body.dataset.idle === "1", null, { timeout: 60000 });
      const hseen = !/Since you last looked|Nothing new\./.test(await ap.innerText("#app"));
      const hrfi = await ap.evaluate(() => document.querySelector(".home .act a.todo[href^='rfi.html']")?.getAttribute("href") || "");   // a line opens its record in its app (an RFI's, as the quick switcher opens one)
      if (hrfi) { await ap.tap(`.home .act a.todo[href="${hrfi}"]`); await ap.waitForURL(/rfi\.html\?show=/, { timeout: 30000 }).catch(() => {}); }
      const hopen = !hrfi ? "no RFI line" : await ap.waitForFunction(id => location.href.endsWith("rfi.html?show=" + id) && /All RFIs/.test(document.body.innerText) && document.body.innerText.includes(id) && document.body.dataset.idle === "1", hrfi.split("=")[1], { timeout: 30000 }).then(() => "shown", () => "not shown: " + hrfi);
      if (hrfi) { await ap.goBack(); await ap.waitForFunction(() => document.querySelectorAll(".v-dash > .t").length > 8 && document.body.dataset.idle === "1", null, { timeout: 60000 }); }
      // the home as a dashboard of tiles (round 38, decision 128; the owner, 19DEC2026: tiles you arrange like windows): an app's tile carries its own chart under its figures (RFIs by age, four bars;
      // a one-row tile none, the chart taking the room left); Arrange on a phone: Add tile, Reset and Done, a cross on each tile in thumb reach, each tile focusable and its links not; a tap picks a tile and a row at the foot moves it, sizes
      // it or takes it off; Done and a reload keep it as one layouts record of the person (the order and each tile's size); a line for the wall posts as the project's announcement with who and when and
      // stays over a reload; neither the arrangement nor the line shows under Since you last looked; Reset puts the tiles back as they were
      await ap.waitForFunction(() => !/Working it out/.test(document.querySelector(".v-dash").innerText) && [...document.querySelectorAll("a.tile")].find(a => a.firstElementChild.textContent === "RFIs")?.querySelector(".chart .spark") && document.body.dataset.idle === "1", null, { timeout: 60000 }).catch(() => {});
      const hchart = await ap.evaluate(() => { const r = [...document.querySelectorAll("a.tile")].find(a => a.firstElementChild.textContent === "RFIs"), c = r?.querySelector(".chart");
        return { bars: c?.querySelectorAll(".spark .b").length || 0, words: c?.innerText.replace(/\s+/g, " ") || "", high: c?.querySelector(".spark")?.getBoundingClientRect().height || 0, none: ![...document.querySelectorAll(".t.h1 .chart")].some(c => c.getClientRects().length), under: !!(c && c.getBoundingClientRect().top >= r.querySelector(".figs").getBoundingClientRect().bottom - 1) } });
      const hnames = () => ap.evaluate(() => [...document.querySelectorAll(".v-dash > .t")].map(t => t._n.name)), horder = await hnames();
      n = await aviews(); await ap.tap("button:text-is('Arrange')"); await aafter(n); await ap.waitForSelector(".v-dash.arranging");
      const hrows = await ap.evaluate(() => ({ heads: [...document.querySelectorAll(".home > .head .v-button")].map(b => b.textContent), offs: [...document.querySelectorAll(".v-dash > .t > .off")].map(b => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height) }), focus: [...document.querySelectorAll(".v-dash > .t")].every(t => t.tabIndex === 0 && t.firstElementChild.inert), wide: document.documentElement.scrollWidth <= innerWidth }));
      n = await aviews(); await ap.tap(".v-dash > .t > .off[title='Take off Safety']"); await aafter(n);
      { const r = await ap.evaluate(() => { const t = [...document.querySelectorAll(".v-dash > .t")].find(t => t._n.name === "rfi"); t.scrollIntoView({ block: "center" }); const b = t.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2] });
        n = await aviews(); await ap.touchscreen.tap(r[0], r[1]); await aafter(n); }
      const hdock = await ap.evaluate(() => document.querySelector(".picked-acts")?.innerText.replace(/\s+/g, " ").trim() || "");
      n = await aviews(); await ap.tap(".picked-acts button:text-is('Move later')"); await aafter(n);
      n = await aviews(); await ap.tap(".picked-acts button:text-is('Wide')"); await aafter(n);
      const hwide = await ap.evaluate(() => { const t = [...document.querySelectorAll(".v-dash > .t")].find(t => t._n.name === "rfi"); return [t.className, Math.round(t.getBoundingClientRect().width), Math.round(document.querySelector(".v-dash").getBoundingClientRect().width)] });
      n = await aviews(); await ap.tap("button:text-is('Done')"); await aafter(n);
      await ap.reload(); await ap.waitForFunction(() => document.querySelectorAll(".v-dash > .t").length > 8 && document.body.dataset.idle === "1", null, { timeout: 60000 });
      const hmoved = await hnames(), hwho = await ap.evaluate(async () => { const me = (await import("/engine/trust.js")).me(), rows = (await (await import("/2/host/store.js")).sql("select id, data from records where kind = 'layouts'")).rows; return { me, rows: rows.map(r => [r[0], JSON.parse(r[1])]) } });
      n = await aviews(); await ap.fill("input[title='A line for the wall']", "Pour at 07:00, gate B closed"); await ap.tap("button:text-is('Post')"); await aafter(n);
      const hposted = await ap.waitForFunction(() => document.querySelector(".notice .words")?.textContent === "Pour at 07:00, gate B closed", null, { timeout: 15000 }).then(() => true, () => false);
      await ap.reload(); await ap.waitForFunction(() => document.querySelectorAll(".v-dash > .t").length > 8 && document.body.dataset.idle === "1", null, { timeout: 60000 });
      const hline = await ap.evaluate(() => ({ words: document.querySelector(".notice .words")?.textContent, when: document.querySelector(".notice .line")?.innerText.replace(/\s+/g, " ") || "", box: document.querySelector("input[title='A line for the wall']")?.value, since: /Since you last looked/.test(document.querySelector("#app").innerText) || /layout-|announcement-/.test(document.querySelector(".home > .since")?.innerText || "") }));   // (the time bar does name the line as the person's change, with Undo)
      n = await aviews(); await ap.tap("button:text-is('Arrange')"); await aafter(n);   // and back as it was
      n = await aviews(); await ap.tap("button:text-is('Reset')"); await aafter(n);
      n = await aviews(); await ap.tap("button:text-is('Done')"); await aafter(n);
      const hback = await hnames(), hlay = hwho.rows[0]?.[1] || {}, hexp = horder.filter(x => x !== "safety"), hr = hexp.indexOf("rfi"); [hexp[hr], hexp[hr + 1]] = [hexp[hr + 1], hexp[hr]];
      ok(hchart.bars === 4 && /under a week.*over 4 weeks/.test(hchart.words) && hchart.high >= 44 && hchart.under && hchart.none && hrows.heads.join() === "Add tile,Reset,Done" && hrows.offs.length === horder.length && hrows.offs.every(x => x >= 44) && hrows.focus && hrows.wide
        && hdock === "RFIs Move earlier Move later Small Medium Wide Tall Take off" && /\bw12 h2\b/.test(hwide[0]) && Math.abs(hwide[1] - hwide[2]) <= 1
        && hmoved.join() === hexp.join() && hwho.rows.length === 1 && hwho.rows[0][0] === "layout-" + (hwho.me ? hwho.me.toLowerCase().split(/\s+/).join("-") : "someone") && hlay.who === hwho.me && hlay.order?.join() === hexp.join() && JSON.stringify(hlay.sizes?.rfi) === "[12,2]"
        && hposted && hline.words === "Pour at 07:00, gate B closed" && hline.when.includes(hwho.me) && /\d\d[A-Z]{3}\d{4} \d\d:\d\d$/.test(hline.when) && hline.box === "" && !hline.since && hback.join() === horder.join(),
        `2.0 home as a dashboard of tiles: the RFIs tile carries its app's chart under its figures (${hchart.bars} bars, ${Math.round(hchart.high)} px high: ${hchart.words}), a one-row tile none; Arrange on a phone shows ${hrows.heads.join(", ")}, ${hrows.offs.length} crosses at least 44 px, each tile focusable and its links not; the cross takes Safety off, a tap picks RFIs (${hdock}), Move later and Wide (${hwide[0]}, ${hwide[1]} of ${hwide[2]} px); Done and a reload keep both as one layouts record (${hwho.rows[0]?.[0]}: ${JSON.stringify(hlay.order)}); a line for the wall posts and stays (${hline.when}); neither shows under Since you last looked; Reset puts the tiles back`);
      ok(hfirst === "Project home" && hlook.wide && hlook.right && hlook.notice && !hlook.green && hlook.across === 2 && /^\$[\d.]+[KMB]?$/.test(hlook.cost) && hlive && hseen,
        `2.0 apps: the project home is first in the list; on a phone its tiles ${hlook.across} across, no sideways scroll, figures in tabular figures, nothing green (the cost ${hlook.cost} at P80); an RFI raised in another tab shows at once (with you ${hwith} to ${hwith + 1}, RFIs first in the quiet line of what changed, one more change counted); Mark read empties the list, after a reload too`);
      { const words = ["Answer", "Send", "Close", "Review", "Check", "Decide", "Do"], lines = hlook.act;
        const fine = l => { const k = l.kids, id = k[0]?.[1] || "", chip = k.length === 4 ? k[2] : null;
          return /\bid\b/.test(k[0]?.[0] || "") && l.go === `${l.go.split(".html")[0]}.html?show=${id}` && /^(rfi|submittals|punch|change-orders|actions)$/.test(l.go.split(".html")[0]) && (k[1]?.[1] || "").length > 0 && words.includes(k.at(-1)?.[1]) && /\bdo\b/.test(k.at(-1)?.[0] || "")
            && (k.length === 3 || !!chip && (/^Late \d+ days?$/.test(chip[1]) && /\blate\b/.test(chip[0]) || chip[1] === "At risk" && !/\blate\b/.test(chip[0]))) && l.high < 64 };
        ok(lines.length >= 1 && lines.length <= 5 && lines.every(fine) && hlook.all[0] === "today.html" && hlook.all[1] === "All of them in TODAY" && /^Since you last looked: \d+ [a-zA-Z -]+(, \d+ [a-zA-Z -]+){0,2}( and \d+ more)?$/.test(hlook.quiet) && hlook.listed === 0 && hfold.rows >= 1 && hfold.added && hfold.mark && hopen === "shown"
          && hlook.weeks.length === 3 && hlook.weeks.every(w => /^Week of \d\d[A-Z]{3}\d{4}: (nothing starts or finishes|\d+ starts?(, \d+ finish(es)?)?(, \d+ at risk)?|\d+ finish(es)?)$/.test(w)) && hlook.named.every(([go, t]) => /^path\.html\?show=[\w-]+$/.test(go) && /: (critical|held by .+)$/.test(t)),
          `2.0 home on a phone, Action required: ${lines.length} lines (${lines.map(l => l.kids.map(k => k[1]).join(" ")).join(" | ")}), each one line under 64 px (${lines.map(l => Math.round(l.high)).join(", ")}), each opening its record in its app (an RFI's ${hopen}); ${hlook.all[1]}; what changed as one quiet line (${hlook.quiet}), a tap unfolds the list in place (${hfold.rows} rows) with Mark read; the next three weeks a line a week (${hlook.weeks.join(" | ")}), ${hlook.named.length} named, each opening PATH${lines.every(fine) ? "" : " " + JSON.stringify(lines)}`); }
      // the home leads with what only TaskIAP knows (the owner, 12DEC2026), as tiles (19DEC2026): the owner's animation first (20DEC2026), then how it fits together, each the whole width (the loop of fits.js, three panels, its dates from the kept
      // facts, opening Site; no picture, no 3D, no map on the home), then the finish (PATH's P50 to P80, the runs as bars, the baseline), what needs you today, the cost, the share done, what waiting
      // costs (today's figure a day: only items past their float, never X to X; each item free until a day, then so much a day) and the critical path, each opening its app
      ok(hlook.lead === "How it fits together > site.html | The finish > path.html | What needs you today > today.html | Cost > path.html | Done > portfolio.html | What waiting costs > path.html | The critical path > path.html"
        && /^\d\d[A-Z]{3}\d{4} to \d\d[A-Z]{3}\d{4}$/.test(hlook.finish) && hlook.bars === 24 && hlook.lit >= 1 && hlook.lit < 24 && /at P50|at P80/.test(hlook.base) && hlook.alone && hlook.own === 0 && !/compound|laydown|daily-|toolbox-talk/.test(hbar)
        && /^\$[\d,]+( to \$[\d,]+)? a day$/.test(hlook.waiting) && hlook.held >= 1 && hlook.lines && !hlook.twice && hlook.said && hlook.why && hlook.noIntro && /index\.html\?watch=hal#meet-hal$/.test(hlook.meet) && hlook.fits?.first && hlook.fits.full && hlook.fits.seen && hlook.fits.panels === 3 && hlook.fits.least >= 12
        && /the plan's finish \d\d[A-Z]{3}\d{4}, P50 \d\d[A-Z]{3}\d{4}, P80 \d\d[A-Z]{3}\d{4}$/.test(hlook.fits.said) && hlook.fits.p80.every(d => /^\d\d[A-Z]{3}\d{4}$/.test(d || "") && hlook.finish.endsWith(" " + d)) && hlook.fits.go === "site.html" && hlook.light && hlook.plain && hlook.order,
        `2.0 apps: the project home opens on its tiles: no introductory animation, a Meet HAL link, and ${hlook.lead}; how it fits together the whole width on the first screen (${hlook.fits?.panels} panels, its least words ${hlook.fits?.least?.toFixed(1)} px: ${hlook.fits?.said}; its P80 the finish tile's, one forecast on the page: ${hlook.fits?.p80?.join(", ")}), no picture, 3D or map loaded; the finish (${hlook.finish}: ${hlook.bars} bars, ${hlook.lit} from P50 to P80; ${hlook.base} The critical path's own date smaller), no picker of its own, nothing of other apps' seeding in the time bar (${JSON.stringify(hbar.slice(0, 80))}), what waiting costs (${hlook.waiting}, ${hlook.held} items shown with who holds each, what each holds and free until when, said for what it is), each opening its app; then what changed`);
      // the quick switcher (Slack's), on every 2.0 page: Find on a phone (Ctrl-K or ⌘-K on a keyboard), words or an id as you type, from
      // the store's full-text index; Enter opens the first found where it lives (rfi-hi-06 in the RFI app, on its own); Escape closes it
      await ap.tap("#find"); await ap.waitForSelector(".finder:not([hidden]) input");
      await ap.fill(".finder input", "gangway"); const sramp = await ap.waitForFunction(() => [...document.querySelectorAll(".finder a.found")].some(a => /^rfisrfi-hi-06Gangway slope/.test(a.textContent)), null, { timeout: 15000 }).then(() => true, () => false);
      const sfound = sramp ? [] : await ap.evaluate(() => [...document.querySelectorAll(".finder a.found")].map(a => a.textContent.slice(0, 40)));   // what it found instead, for the message
      await ap.fill(".finder input", "punch"); const sapp = await ap.waitForFunction(() => /^app/.test(document.querySelector(".finder a.found")?.textContent || "") && /Punch list/.test(document.querySelector(".finder a.found").textContent), null, { timeout: 15000 }).then(() => true, () => false);
      await ap.keyboard.press("Escape"); const sclosed = await ap.evaluate(() => document.querySelector(".finder").hidden);
      await ap.keyboard.press("Control+k"); await ap.waitForSelector(".finder:not([hidden]) input"); await ap.fill(".finder input", "rfi-hi-06");
      await ap.waitForFunction(() => /rfi-hi-06/.test(document.querySelector(".finder a.found")?.textContent || ""), null, { timeout: 15000 }); await ap.keyboard.press("Enter");
      const sshown = await ap.waitForFunction(() => /rfi\.html\?show=rfi-hi-06/.test(location.href) && /All RFIs/.test(document.body.innerText) && /Gangway slope/.test(document.body.innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 }).then(() => true, () => false);
      ok(sramp && sapp && sclosed && sshown, `2.0 apps: the quick switcher on a phone finds rfi-hi-06 from "gangway" (its subject) and the Punch list app from "punch" as you type; Escape closes it; Ctrl-K, rfi-hi-06 and Enter open it in the RFI app on its own ${sramp && sapp && sclosed && sshown ? "" : JSON.stringify({ sramp, sapp, sclosed, sshown, sfound, at: await ap.evaluate(() => location.search + " " + document.body.innerText.slice(0, 300)) })}`);
      // a / or ? line typed in Find (1.0's command line): one line found, PULSE; Enter opens PULSE with the line in its box, unsent, and the
      // address no longer holding it (a reload doesn't put it back)
      { await ap.keyboard.press("Control+k"); await ap.waitForSelector(".finder:not([hidden]) input"); await ap.fill(".finder input", "/rfi list");
        const pfound = await ap.waitForFunction(() => { const f = [...document.querySelectorAll(".finder a.found")]; return f.length === 1 && /^PULSE\/rfi list/.test(f[0].textContent) }, null, { timeout: 15000 }).then(() => true, () => false);
        await ap.keyboard.press("Enter");
        const pboxed = await ap.waitForFunction(() => /pulse\.html/.test(location.href) && !/say=/.test(location.href) && document.querySelector("#app textarea")?.value === "/rfi list" && document.body.dataset.idle === "1", null, { timeout: 30000 }).then(() => true, () => false);
        ok(pfound && pboxed, `2.0 apps: Find takes a / command to PULSE: "/rfi list" finds one line, PULSE, and Enter opens PULSE with it in its box, unsent ${pfound && pboxed ? "" : JSON.stringify({ pfound, pboxed, at: await ap.evaluate(() => location.href + " " + (document.querySelector("#app textarea")?.value ?? "no box")) })}`); }
      // the list's plain pages are found too (Changes waiting, Metrics, the SQLite browser …), each where the list links it
      { await ap.keyboard.press("Control+k"); await ap.waitForSelector(".finder:not([hidden]) input"); await ap.fill(".finder input", "changes wait");
        const wfound = await ap.waitForFunction(() => [...document.querySelectorAll(".finder a.found")].some(a => /^appChanges waiting/.test(a.textContent) && /\/2\/apps\/waiting\.html$/.test(a.href)), null, { timeout: 15000 }).then(() => true, () => false);
        await ap.keyboard.press("Escape");
        ok(wfound, `2.0 apps: Find lists the plain pages beside the apps ("changes wait" finds Changes waiting at waiting.html) ${wfound ? "" : JSON.stringify(await ap.evaluate(() => [...document.querySelectorAll(".finder a.found")].map(a => a.textContent + " " + a.href)))}`); }
      // and the page's own actions under what's found, as the right-click menu has them: "dark" finds Switch to dark (or light), which switches it
      { await ap.keyboard.press("Control+k"); await ap.waitForSelector(".finder:not([hidden]) input"); await ap.fill(".finder input", "switch to");
        const act = await ap.waitForFunction(() => [...document.querySelectorAll(".finder .page-acts a.found")].find(a => /^pageSwitch to (dark|light)$/.test(a.textContent))?.textContent, null, { timeout: 15000 }).then(h => h.jsonValue(), () => "");
        const was = await ap.evaluate(() => document.documentElement.dataset.theme || ""); if (act) await ap.click(".finder .page-acts a.found");
        const now = await ap.evaluate(() => document.documentElement.dataset.theme || ""), shut = await ap.$eval(".finder", f => f.hidden);
        if (act) await ap.evaluate(() => document.querySelector("#theme").click());
        ok(!!act && now !== was && shut, `2.0 apps: Find lists the page's own actions under what's found ("switch to" finds ${act || "nothing"}, and choosing it switches light and dark and closes Find: ${JSON.stringify({ was, now, shut })})`); }
      // the monthly report (a notebook): open it from the list, a figure opens what it was worked out from, the narrative
      // written, the assistant's paragraph applied, issued, reload; the issued one keeps its words and figures (frozen)
      // while an RFI raised in another tab moves the live draft's count at once
      { const rfig = () => ap.evaluate(() => [...document.querySelectorAll("button.figure")].find(b => b.textContent.startsWith("Open RFIs:"))?.textContent);
        const rwait = re => ap.waitForFunction(re => new RegExp(re).test(document.body.innerText) && document.body.dataset.idle === "1", re, { timeout: 90000 });
        await ap.goto(BASE + "../2/apps/"); await ap.click("a:text-is('Monthly report')"); await rwait("Open RFIs: \\d+");
        const rfirst = await notice(), r0 = await rfig();
        n = await aviews(); await ap.click("button.figure:has-text('Open RFIs:')"); await aafter(n); const rwhy = await ap.locator(".why").innerText();
        const rbox = ap.locator("textarea[aria-label='What to tell the owner: Progress against PATH']");
        await rbox.fill("The site offices open on 03MAY2027; T2's outrigger waits for its answer."); await rbox.blur(); await rwait("Draft, figures as they are now");
        await ap.locator(".box", { hasText: "Cost" }).locator("button:text-is('Propose a paragraph')").click(); await rwait("The assistant proposes");
        const rcard = await ap.locator(".box.no-print").innerText();
        await ap.click("button:text-is('Apply')"); await ap.waitForFunction(() => !document.querySelector(".box.no-print") && document.body.dataset.idle === "1");
        await ap.click("button:has-text('Issue as of')"); await rwait("Issued, figures as they were then");
        await ap.reload(); await rwait("Open RFIs: \\d+");
        await ap.click("button:has-text('Issued 19APR2027')"); await rwait("Issued, figures as they were then");
        const rissued = { text: await ap.innerText("#app"), boxes: await ap.locator("textarea").count(), fig: await rfig() };
        const other = await actx.newPage(); await other.goto(BASE + "../2/apps/app.html?name=rfi"); await other.waitForFunction(() => document.querySelectorAll(".box").length > 3 && document.body.dataset.idle === "1", null, { timeout: 30000 });
        let m = await other.evaluate(() => +document.body.dataset.views); await other.click("button:text-is('Add')"); await other.waitForFunction(m => +document.body.dataset.views > m && document.body.dataset.idle === "1", m);
        await other.fill("input[aria-label=Subject]", "Landing drain"); await other.fill("input[aria-label=Question]", "Where does the landing drain?"); await other.fill("input[placeholder$='(DDMMMYYYY)']", "2027-04-30");
        m = await other.evaluate(() => +document.body.dataset.views); await other.click("button:text-is('Raise')"); await other.waitForFunction(m => +document.body.dataset.views > m && document.body.dataset.idle === "1", m); await other.close();
        await ap.click("button:text-is('Draft')"); const rlive = await ap.waitForFunction(was => { const b = [...document.querySelectorAll("button.figure")].find(b => b.textContent.startsWith("Open RFIs:")); return b && b.textContent !== was && /Draft, figures as they are now/.test(document.body.innerText) }, rissued.fig, { timeout: 30000 }).then(() => true, () => false);
        const r1 = await rfig();
        ok(rfirst.notice && rfirst.wide && /Worked out from/.test(rwhy) && /rfi-(hi-)?\d+/.test(rwhy) && /^As of 19APR2027, Approved changes: \$[\d,.]+;/m.test(rcard) && /Issued, figures as they were then/.test(rissued.text) && /T2's outrigger waits for its answer/.test(rissued.text) && /As of 19APR2027, Approved changes/.test(rissued.text) && rissued.boxes === 0 && rlive && rissued.fig === r0,
          `2.0 apps: the monthly report opens from the list on a phone with the notice, no sideways scroll; a figure opens what it was worked out from (${rwhy.split("\n").filter(Boolean)[2]}); the narrative written and the assistant's cost paragraph applied, issued, kept frozen after a reload (${rissued.fig}), while an RFI raised in the RFI app moves the live draft to ${r1}`); }
      await actx.close(); }
    // the project home's wall view (decision 115): an 82-inch 4K screen as a TV browser reports it, 3840x2160 at 1x or 1920x1080 at 2x, with ?view=wall: one screen with no
    // scroll, the person's tiles (19DEC2026) under the head, every one on the screen, the finish at least 5% of the screen's height, no text under 1.6vh (the drawing's too), a ticking clock; the arrow keys move the focus;
    // what needs you today in its tile, what changed one quiet line under the head, the line for the wall big; no Arrange and no box
    if (part("the home's wall view")) for (const [w, h, dpr] of [[3840, 2160, 1], [1920, 1080, 2]]) {
      const wctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }), wp = await wctx.newPage(); wp.on("pageerror", e => pageErrors.push("2.0 wall: " + e.message));
      await wp.setViewportSize({ width: 1280, height: 800 }); await wp.goto(BASE + "../2/apps/app.html?name=home"); await wp.waitForFunction(() => document.querySelectorAll(".v-dash > .t").length > 8 && document.body.dataset.idle === "1", null, { timeout: 90000 });
      { const v = await wp.evaluate(() => +document.body.dataset.views || 0); await wp.fill("input[title='A line for the wall']", "Pour at 07:00, gate B closed"); await wp.click("button:text-is('Post')"); await wp.waitForFunction(v => +document.body.dataset.views > v && document.body.dataset.idle === "1", v, { timeout: 15000 }); }
      await wp.setViewportSize({ width: w, height: h }); await wp.goto(BASE + "../2/apps/app.html?name=home&view=wall");
      // the finish's heading too: under load PATH's runs can still be "Working it out…" when the rest is idle
      await wp.waitForFunction(() => document.querySelectorAll(".v-dash > .t").length > 8 && /P80/.test(document.body.innerText) && !/Working it out/.test(document.querySelector(".v-dash").innerText) && document.querySelector(".v-dash a.know h2") && document.querySelector(".v-fits svg") && document.body.dataset.idle === "1", null, { timeout: 90000 });
      const seen = await wp.evaluate(() => { const on = b => b.width > 0 && b.top >= 0 && b.bottom <= innerHeight + 1 && b.right <= innerWidth + 1, tiles = [...document.querySelectorAll(".v-dash > .t")].map(t => t.getBoundingClientRect()).filter(b => b.width > 0), head = document.querySelector(".home > .head").getBoundingClientRect();
        const todos = [...document.querySelectorAll(".home .act a.todo")].map(a => a.getBoundingClientRect()).filter(b => b.height > 0), charts = [...document.querySelectorAll(".v-dash a.tile .chart")].filter(c => c.getClientRects().length);
        const sizes = [...document.querySelectorAll("#app *")].filter(e => e.getClientRects().length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => parseFloat(getComputedStyle(e).fontSize) * (e.closest("svg") ? e.getScreenCTM().a : 1));   // the drawing's words as drawn
        return { flat: document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth, tiles: tiles.length, all: tiles.every(on), under: tiles.every(b => b.top >= head.bottom - 1),
          big: parseFloat(getComputedStyle(document.querySelector(".v-dash a.know h2")).fontSize) / innerHeight, least: Math.min(...sizes) / innerHeight, menu: !document.querySelector("#side")?.getClientRects().length, dark: document.documentElement.dataset.theme,
          clock: getComputedStyle(document.querySelector(".home > .head > .v-label"), "::after").content, todos: todos.length, quiet: document.querySelector(".home > .since > .fold")?.textContent || "", fits: !!document.querySelector(".v-fits svg"),
          words: document.querySelector(".notice .words")?.textContent, wordsBig: parseFloat(getComputedStyle(document.querySelector(".notice .words")).fontSize) / innerHeight, arrange: ![...document.querySelectorAll(".home > .head .v-button")].some(b => b.getClientRects().length),
          nobox: !document.querySelector("input[title='A line for the wall']")?.getClientRects().length, charts: charts.length, inside: charts.every(c => { const a = c.closest(".t").getBoundingClientRect(), b = c.getBoundingClientRect(); return b.left >= a.left - 1 && b.right <= a.right + 1 }),
          figs: [...document.querySelectorAll(".v-dash a.fig .words")].filter(e => e.getClientRects().length).map(e => { const a = e.closest(".t").getBoundingClientRect(), b = e.getBoundingClientRect(); return [e.textContent, b.top >= a.top - 1 && b.bottom <= a.bottom + 1 && b.left >= a.left - 1 && b.right <= a.right + 1] }) } });
      const focused = () => wp.evaluate(() => [document.activeElement.className, (document.activeElement.textContent || "").trim().slice(0, 30), getComputedStyle(document.activeElement).outlineStyle]);
      await wp.keyboard.press("ArrowDown"); const k0 = await focused(); await wp.keyboard.press("ArrowRight"); const k1 = await focused(); await wp.keyboard.press("ArrowDown"); const k2 = await focused();
      ok(seen.flat && seen.tiles > 8 && seen.all && seen.under && seen.big >= 0.05 && seen.least >= 0.0155 && seen.menu && seen.dark === "dark" && /^" \d\d:\d\d"$/.test(seen.clock) && k0[0] && k1.join() !== k0.join() && k1[2] === "solid" && /^v-link\b/.test(k2[0])
        && seen.todos >= 1 && seen.todos <= 5 && /^Since you last looked: \d+ /.test(seen.quiet) && seen.fits && seen.words === "Pour at 07:00, gate B closed" && seen.wordsBig >= 0.018 && seen.arrange && seen.nobox && seen.charts >= 2 && seen.inside && seen.figs.length >= 3 && seen.figs.every(f => f[1]),
        `2.0 home's wall view at ${w}x${h}, ${dpr}x: every figure's words inside its tile (${seen.figs.map(f => f[0]).join(" | ")}); one screen, no scroll, no side menu, dark; ${seen.tiles} tiles under the head, all on the screen; the finish ${(seen.big * 100).toFixed(1)}% of the screen's height, the least text ${(seen.least * 100).toFixed(2)}vh; the clock says${seen.clock.replace(/"/g, "")}; arrows move a ring (${k0[0]} > ${k1[0]} > ${k2[0]}); the line for the wall big (${(seen.wordsBig * 100).toFixed(1)}% of the screen's height), what needs you today (${seen.todos} lines), the quiet line of what changed under the head (${seen.quiet}), ${seen.charts} tiles with a chart inside them, no Arrange and no box ${JSON.stringify(seen)}`);
      await wctx.close(); }
    // and on a phone held landscape, as when its screen is mirrored to the TV (844x390 at 3x): Wall view turns it on, the choice kept on the phone, so the home reopens in it;
    // one screen, no scroll, every tile on it, no text under 1.6vh (the drawing's words too, as drawn); Leave wall view in a corner goes quiet with no touch; held upright, the normal home
    if (part("the home's wall view on a phone held landscape")) { const pctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }), pp = await pctx.newPage(); pp.on("pageerror", e => pageErrors.push("2.0 wall on a phone: " + e.message));
      const ready = () => pp.waitForFunction(() => document.querySelectorAll(".v-dash > .t").length > 8 && /P80/.test(document.body.innerText) && !/Working it out/.test(document.querySelector(".v-dash").innerText) && document.body.dataset.idle === "1", null, { timeout: 90000 });
      await pp.goto(BASE + "../2/apps/app.html?name=home"); await ready();
      const before = await pp.evaluate(() => [document.documentElement.dataset.view || "", document.querySelector(".wallswitch")?.textContent]);
      await pp.click(".wallswitch"); await pp.reload(); await ready();
      const seen = await pp.evaluate(() => { const box2 = e => { const b = e?.getBoundingClientRect(); return b && b.width > 0 && b.top >= 0 && b.bottom <= innerHeight + 1 && b.right <= innerWidth + 1 ? b : null }, box = s => box2(document.querySelector(s));
        const tiles = [...document.querySelectorAll(".v-dash > .t")].filter(t => t.getClientRects().length && !box2(t)).length, foot = box("footer");   // the line for the wall with no line posted is left off
        const sizes = [...document.querySelectorAll("#app *, footer")].filter(e => e.getClientRects().length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => parseFloat(getComputedStyle(e).fontSize) * (e.closest("svg") ? e.getScreenCTM().a : 1));
        return { view: document.documentElement.dataset.view, flat: document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth, cols: tiles === 0 && !!foot && document.querySelectorAll(".v-dash > .t").length > 8,
          least: Math.min(...sizes) / innerHeight, leave: document.querySelector(".wallswitch")?.textContent } });
      const hid = await pp.waitForFunction(() => getComputedStyle(document.querySelector(".wallswitch")).opacity === "0", null, { timeout: 10000 }).then(() => "0", () => "shown");
      await pp.setViewportSize({ width: 390, height: 844 }); await pp.waitForFunction(() => !document.documentElement.dataset.view, null, { timeout: 10000 });
      const upright = await pp.evaluate(() => ({ top: !!document.querySelector(".top")?.getClientRects().length, switch: !!document.querySelector(".wallswitch").getClientRects().length, flat: document.documentElement.scrollWidth <= innerWidth }));
      ok(before[0] === "" && before[1] === "Wall view" && seen.view === "wall" && seen.flat && seen.cols && seen.least >= 0.0155 && seen.leave === "Leave wall view" && hid === "0" && upright.top && !upright.switch && upright.flat,
        `2.0 home's wall view on a phone held landscape (844x390, 3x): Wall view kept on the phone, the home reopens in it: one screen, no scroll, every tile on it, the least text ${(seen.least * 100).toFixed(2)}vh; Leave wall view goes quiet; held upright, the normal home ${JSON.stringify({ before, seen, hid, upright })}`);
      await pctx.close(); }
    // the demonstration's headline (decisions 130, 142): a visitor's first open is Harbour Island, one project made of areas: the home says so and leads with its finish, prices a day
    // of waiting (one project, so PATH has a cost a day), how it fits together raises its pieces on the home and its model draws in the Site app (the five towers and the tunnel among the
    // elements), and the five-minute demo's first step names it; nothing to pick, and no model but the island's
    { const vctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }), vp = await vctx.newPage(); vp.on("pageerror", e => pageErrors.push("2.0 headline: " + e.message));
      await vp.goto(BASE + "../2/apps/app.html?name=home"); await vp.waitForFunction(() => document.querySelectorAll(".v-dash > .t").length > 8 && /P80/.test(document.body.innerText) && !/Working it out/.test(document.querySelector(".v-dash").innerText) && document.body.dataset.idle === "1", null, { timeout: 120000 });
      const vms = await vp.evaluate(() => +document.body.dataset.ms || 0), vhead = await vp.evaluate(() => (document.querySelector(".home > .head")?.innerText || "").split("\n")[0].trim()), vpick = await vp.evaluate(() => document.querySelectorAll(".top #project").length);
      const vscene = await vp.waitForFunction(() => document.querySelectorAll(".v-fits .tower").length === 5 && /Harbour Island/.test(document.querySelector(".v-fits svg").getAttribute("aria-label")), null, { timeout: 60000 }).then(() => true, () => false);
      const vwait = await vp.evaluate(() => (document.querySelectorAll(".v-dash a.know")[1]?.innerText || "").replace(/\s+/g, " ")), vpriced = /^What waiting costs \$[\d,]+( to \$[\d,]+)? a day/i.test(vwait) && !/Pick one project/.test(vwait);
      await vp.goto(BASE + "../2/apps/app.html?name=site"); await vp.waitForFunction(() => document.querySelector(".v-four-d iframe")?.contentDocument?.querySelector("#gl canvas") && document.body.dataset.idle === "1", null, { timeout: 90000 });   // Site opens on 4D (the owner, 18DEC2026)
      const vsite = await vp.evaluate(async () => { const q = async w => (await (await import("/2/host/store.js")).sql(`select count(*) n from records where kind = 'model-elements' and json_extract(data, '$.model') = 'harbour-island'${w}`)).rows[0][0];
        return { island: await q(""), towers: await q(" and json_extract(data, '$.element') like 'Tower T%'"), tunnel: await q(" and json_extract(data, '$.element') = 'Shore Tunnel<1>'"), other: (await (await import("/2/host/store.js")).sql("select count(*) n from records where kind = 'model-elements' and json_extract(data, '$.model') != 'harbour-island'")).rows[0][0] } });
      ok(vhead === "Harbour Island" && vpick === 0 && vpriced && vscene && vsite.island === 23 && vsite.towers === 5 && vsite.tunnel === 1 && vsite.other === 0,
        `2.0's headline: a visitor's first open is Harbour Island, one project (the head says "${vhead}", ${vpick} pickers on top); its finish, what a day of waiting costs (${vpriced ? "priced" : vwait.slice(0, 160)}) and its five towers rising in how it fits together (first turn ${vms} ms); the Site app draws its ${vsite.island} seeded elements (five towers, the tunnel), ${vsite.other} elements of any other model`);
      await vctx.close(); }
    // real work, measured (2/lab/perf.html, small sizes here): every check passes (the same answer in 2.0, 1.0 and plain JS), every timing row has a number
    if (part("real work, measured")) {
    const rp = await browser.newPage(); rp.on("pageerror", e => pageErrors.push("2.0 perf: " + e.message)); await rp.goto(BASE + "../2/lab/perf.html?small"); await rp.waitForSelector("#t[data-done]", { timeout: 180000 });
    const rr = await rp.evaluate(() => { const rows = [...document.querySelectorAll("#t tbody tr")], tx = r => r.cells[0].textContent;
      return { checks: rows.filter(r => r.dataset.kind === "check").map(r => /passed/.test(tx(r))), times: rows.filter(r => r.dataset.kind === "time").map(r => r.cells[1].textContent),
        responses: rows.filter(r => /^[123]\. .*, 2\.0/.test(tx(r))).map(r => parseFloat(r.cells[1].textContent.replace(/,/g, ""))),
        side: [...document.querySelectorAll("#side tbody tr")].map(r => r.cells[r.cells.length - 1].textContent),
        wasm: [...document.querySelectorAll("#wasm tbody tr")].map(r => r.dataset.kind + ":" + r.cells[0].textContent) }; });
    ok(rr.checks.length === 6 && rr.checks.every(Boolean) && rr.times.length === 27 && rr.times.every(t => /^[\d,.]+$/.test(t)) && rr.responses.length === 3 && rr.side.length === 5 && rr.side.every(x => x === "passed") && rr.wasm.filter(x => /^has:.*yes$/.test(x)).length === 7 && rr.wasm.filter(x => /^check:/.test(x)).length === 6 && rr.wasm.filter(x => /^check:/.test(x)).every(x => /passed$/.test(x)),   // the probe's 2, and the 4 pieces of number work written as WebAssembly
      `2.0 real work: the same answer in all three for ${rr.checks.length} pieces of work, and under ${rr.side.length ? "every" : "no"} set of strategies side by side, WebAssembly GC, tail calls, exceptions and string built-ins here (${rr.wasm.length} rows), ${rr.times.length} timing rows with numbers, responses ${rr.responses.join(", ")} ms`);
    await rp.close();
    }
    // Xtrůd 2.0, the seed (2/lab/xtrud2/): three models written in Sprout 2.0 build, each volume matches the sum by hand (circles as the kernel's flats) and is within 0.1% of the true one, and each is drawn
    if (part("Xtrůd 2.0's seed")) { const xp = await browser.newPage(); xp.on("pageerror", e => pageErrors.push("xtrud2: " + e.message)); await xp.goto(BASE + "../2/lab/xtrud2/"); await xp.waitForSelector("body[data-done]", { timeout: 120000 });
      const xr = await xp.evaluate(() => ({ done: document.body.dataset.done, models: [...document.querySelectorAll(".model")].map(m => m.dataset.id + ":" + m.dataset.ok + ":" + (m.querySelector("canvas").width > 0)).join(" "), parts: document.querySelector(".model[data-id=rack] dd").textContent }));
      ok(xr.done === "passed" && xr.models === "bracket:true:true spool:true:true rack:true:true" && /^200 instances of 5 parts/.test(xr.parts), `Xtrůd 2.0's seed: ${xr.models}; the rack is ${xr.parts} (${xr.done})`);
      await xp.close(); }
    // Bloom's screensaver (2/lab/bloom/?screensaver): the sea alone over the whole window at its pixels, no controls or cursor; a key leaves it
    if (part("Bloom's screensaver")) { const bp = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 }); bp.on("pageerror", e => pageErrors.push("bloom: " + e.message)); await bp.goto(BASE + "../2/lab/bloom/?screensaver");
      await bp.waitForFunction(() => window.bloom && document.querySelector("#arena").width === 2560, null, { timeout: 60000 });
      const on = await bp.evaluate(() => ({ saver: document.body.classList.contains("screensaver"), button: !!document.querySelector(".morelist #screensaver"), stage: document.querySelector("#stage").getBoundingClientRect().width, controls: getComputedStyle(document.querySelector("#hud")).display, cursor: getComputedStyle(document.querySelector("#arena")).cursor, alive: bloom.world.alive() }));
      await bp.waitForTimeout(600); await bp.keyboard.press("x"); const left = await bp.evaluate(() => !document.body.classList.contains("screensaver"));
      ok(on.saver && on.button && on.stage === 1280 && on.controls === "none" && on.cursor === "none" && on.alive > 0 && left, `Bloom's screensaver: the whole window at 2560 px wide, controls ${on.controls}, cursor ${on.cursor}, ${on.alive} alive; a key leaves it (${left})`);
      await bp.close(); } }
  // the SQLite browser (2/sqlite/): the shared store read-only; tables listed, a query, a write refused, a record opening in its app
  if (part("the SQLite browser")) { const sc = await browser.newContext(), sp = await sc.newPage(); sp.on("pageerror", e => pageErrors.push("2.0 SQLite: " + e.message));
    await sp.goto(BASE + "../2/apps/app.html?name=rfi"); await sp.waitForFunction(() => document.querySelectorAll(".box").length > 3 && document.body.dataset.idle === "1", null, { timeout: 60000 });
    await sp.goto(BASE + "../2/sqlite/"); await sp.waitForSelector("body[data-ready]", { state: "attached", timeout: 30000 });
    const tl = await sp.$$eval("#tables .sb-item span", x => x.map(e => e.textContent));
    await sp.click("[data-tab=sql]"); await sp.click('#ready [data-r="1"]'); await sp.waitForSelector("#out table", { timeout: 15000 });
    const rowsN = await sp.$$eval("#out tbody tr", x => x.length);
    await sp.fill("#ed", "delete from records where kind = 'rfis'"); await sp.click("#run"); const refusedMsg = await sp.innerText("#msg");
    const still = await sp.evaluate(async () => (await (await import("/2/host/store.js")).sql("select count(*) n from records where kind = 'rfis'")).rows[0][0]);
    await sp.click("[data-tab=browse]"); await sp.selectOption("#kind", "rfis"); await sp.waitForSelector("#bgrid a[data-rec]"); await sp.click("#bgrid a[data-rec]");
    await sp.waitForFunction(() => /rfi\.html\?show=rfi-/.test(location.href) && document.body.dataset.idle === "1", null, { timeout: 30000 });
    const opened = await sp.evaluate(() => (document.querySelector("#app").innerText.match(/rfi-hi-\d+/) || [""])[0]);
    ok(["records", "changes", "search"].every(t => tl.includes(t)) && rowsN > 5 && /only reads.+through the loop.+open rfi/s.test(refusedMsg) && still > 0 && opened,
      `the SQLite browser lists ${tl.length} tables and views, records by kind gives ${rowsN} rows, a delete is refused (${refusedMsg.slice(0, 40)}…) and ${still} RFIs are still there, and ${opened || "no RFI"} opens in the RFI app`);
    await sc.close(); }
  // Changes waiting in 2.0 (2/apps/waiting.html): the store's proposals; Apply writes the record through the store with who, and TRACE;
  // a command PULSE's assistant proposed links to PULSE to be applied, and turned down here, its card in PULSE says so
  if (part("Changes waiting")) { const wc = await browser.newContext(), wp = await wc.newPage(); wp.on("pageerror", e => pageErrors.push("2.0 Changes waiting: " + e.message));
    await wp.goto(BASE + "../2/apps/app.html?name=rfi"); await wp.waitForFunction(() => document.querySelectorAll(".box").length > 3 && document.body.dataset.idle === "1", null, { timeout: 60000 });
    const r = await wp.evaluate(async () => { const S = await import("/2/host/store.js"), r = JSON.parse((await S.query("select data from records where kind = 'rfis' limit 1"))[0].data);
      localStorage.setItem("taskiap.workspace.prefs", JSON.stringify({ me: "Sam Okafor" }));
      S.write([{ id: "proposal-1", kind: "update", feature: "core", target: { app: "rfi", id: r.id }, title: r.id + ": due", fields: { due: "2027-04-30" }, before: { due: r.due ?? null }, why: "Another week.", by: { by: "assistant", label: "an assistant" }, at: new Date().toISOString(), state: "waiting", problems: [] },
        { id: "proposal-2", kind: "hook", feature: "sops", target: { app: "sops", id: "sop-03" }, title: "sop-03: a hook", fields: {}, by: { by: "procedure", label: "sop-03 rev 2" }, at: new Date().toISOString(), state: "waiting", problems: [] },
        { id: "proposal-3", kind: "command", target: { app: "rfi", id: r.id }, command: `/rfi ${r.id} close `, title: "Close " + r.id, why: "Ann Lee asked: close " + r.id, by: { label: "PULSE's assistant", by: "assistant" }, at: "2027-04-19 09:00", project: "", thread: r.id, state: "waiting" }].map((k, i) => ["proposals", k.id, k, i])
        .concat([["messages", "message-901", { id: "message-901", project: "", thread: r.id, who: "Assistant", at: "2027-04-19 09:00", text: "Proposed for a person to apply.", kind: "proposal", photo: "", place: "", cites: [r.id], apply: "proposal-3", report: "", base: "", "reply-to": "", undo: false }, 9000]]), [], false, [], null); await S.idle(); return r; });
    await wp.goto(BASE + "../2/apps/waiting.html"); await wp.waitForSelector('[data-apply="proposal-1"]', { timeout: 30000 });
    await wp.selectOption("#fsource", "sop-03 rev 2"); const filtered = await wp.$$eval("[data-card]", x => x.map(e => e.dataset.card).join());
    await wp.selectOption("#fsource", ""); await wp.click('[data-apply="proposal-1"]'); await wp.waitForSelector(".w-receipt", { timeout: 30000 });
    const w = await wp.evaluate(async id => { const S = await import("/2/host/store.js"), rec = JSON.parse((await S.query("select data from records where id = ?", [id]))[0].data), who = (await S.query("select who from changes where id = ? order by n desc limit 1", [id]))[0].who;
      return { due: rec.due, who, receipt: document.querySelector(".w-receipt").textContent, trace: JSON.parse(localStorage.getItem("taskiap.trace.v1") || "[]").length }; }, r.id);
    ok(filtered === "proposal-2" && w.due === "2027-04-30" && w.who === "Sam Okafor" && /Applied by Sam Okafor.+TRACE \d/.test(w.receipt) && w.trace > 0,
      `2.0's Changes waiting: the source filter shows ${filtered}; Apply wrote ${r.id}'s due through the store as ${w.who}, the receipt says ${w.receipt.slice(0, 40)}…`);
    const link = await wp.evaluate(() => { const c = document.querySelector('[data-card="proposal-3"]'), a = c && c.querySelector("a.v-button"); return c ? [!!c.querySelector("[data-apply]"), a && a.textContent, a && a.getAttribute("href")].join(" | ") : "none"; });
    await wp.click('[data-drop="proposal-3"]'); const down = await wp.waitForFunction(() => /Turned down by Sam Okafor/.test((document.querySelector('[data-card="proposal-3"]') || {}).textContent || ""), null, { timeout: 30000 }).then(() => true, () => false);
    await wp.goto(BASE + "../2/apps/" + link.split(" | ")[2]); await wp.waitForFunction(() => document.querySelector(".box.proposal") && document.body.dataset.idle === "1", null, { timeout: 30000 });
    const inPulse = await wp.evaluate(() => { const b = document.querySelector(".box.proposal"); return [b.innerText.trim().split("\n").at(-1), b.querySelectorAll("button").length].join(" | "); });
    ok(link === `false | Apply it in PULSE | pulse.html?show=${r.id}` && down && inPulse === "Turned down | 0",
      `2.0's Changes waiting: a command PULSE's assistant proposed shows ${link}; Not this one turned it down, and PULSE's card reads ${inPulse}`);
    await wp.evaluate(() => localStorage.removeItem("taskiap.trace.v1")); await wc.close(); }
  // the assistant's rules in 2.0 (2/apps/assistant.js): Look over the project proposes closing the answered RFIs as records of the kind proposals, once each;
  // Apply writes the RFI through the store as the person, the receipt names both, and the RFI's history in its app names who closed it
  if (part("the assistant's rules")) { const ac = await browser.newContext(), ap = await ac.newPage(); ap.on("pageerror", e => pageErrors.push("2.0 assistant rules: " + e.message));
    await ap.goto(BASE + "../2/apps/waiting.html"); await ap.waitForSelector("#look", { timeout: 30000 }); await ap.waitForTimeout(1500);
    await ap.fill("#who", "Sam Okafor"); await ap.click("#me button"); await ap.click("#look"); await ap.waitForSelector('[data-apply="proposal-001"]', { timeout: 60000 });
    const made = await ap.$$eval("[data-card]", x => x.map(e => e.dataset.card).join()), why = await ap.$eval(".w-why", e => e.textContent);
    await ap.click("#look"); await ap.waitForFunction(() => /found nothing to propose/.test(document.querySelector("#app").innerText), null, { timeout: 30000 });
    const again = await ap.$$eval("[data-card]", x => x.length);
    await ap.click('[data-apply="proposal-001"]'); await ap.waitForSelector(".w-receipt", { timeout: 30000 });
    const a = await ap.evaluate(async () => { const S = await import("/2/host/store.js"), rec = JSON.parse((await S.query("select data from records where kind = 'rfis' and id = 'rfi-hi-03'"))[0].data);
      const who = (await S.query("select who from changes where kind = 'rfis' and id = 'rfi-hi-03' order by n desc limit 1"))[0].who, kept = JSON.parse((await S.query("select data from records where kind = 'proposals' and id = 'proposal-001'"))[0].data);
      return { status: rec.status, who, state: kept.state, by: kept.appliedBy, receipt: document.querySelector(".w-card.done").textContent }; });
    await ap.goto(BASE + "../2/apps/app.html?name=rfi&show=rfi-hi-03"); await ap.waitForFunction(() => document.body.dataset.idle === "1" && /History/.test(document.querySelector("#app").innerText), null, { timeout: 60000 });
    const hist = await ap.evaluate(() => document.querySelector("#app").innerText.replace(/\s+/g, " "));
    ok(made === "proposal-001" && /rfi-hi-03 has its answer recorded/.test(why) && again === 1 && a.status === "Closed" && a.who === "Sam Okafor" && a.state === "applied" && a.by === "Sam Okafor" && /proposed by The assistant's rules.+Applied by Sam Okafor.+TRACE \d/s.test(a.receipt) && /Sam Okafor: Status: Answered → Closed/.test(hist),
      `the assistant's rules proposed ${made} (${why.slice(0, 50)}…), asked again proposed nothing new (${again} card), Apply closed rfi-hi-03 through the store as ${a.who}, and its history reads ${(/[^.]*Status: Answered → Closed/.exec(hist) || ["(no line)"])[0].slice(-60)}`);
    await ap.evaluate(() => localStorage.removeItem("taskiap.trace.v1")); await ac.close(); }
  // the budget builder in 2.0 (2/apps/budget.html): 1.0's factors from the store, 1.0's totals; a choice moves every line
  if (part("the budget builder")) { const bc = await browser.newContext(), bp = await bc.newPage(); bp.on("pageerror", e => pageErrors.push("2.0 Budget builder: " + e.message));
    await bp.goto(BASE + "../2/apps/budget.html"); await bp.waitForSelector("[data-opt=trailers]", { timeout: 60000 });
    await bp.selectOption("[name=project]", "harbour-island-general.1"); const tots = await bp.$$eval(".b-three .tot td", x => x.slice(1).map(e => e.textContent).join());
    const lines = await bp.$$eval("[data-lines=trailers] tbody tr", x => x.length), fx = await bp.$$eval(".b-frow b", x => x.filter(e => e.textContent !== "× 1").length);
    await bp.fill("[name=months]", "24"); await bp.dispatchEvent("[name=months]", "change"); const moved = await bp.$$eval(".b-three .tot td", x => x.slice(1).map(e => e.textContent).join());
    ok(tots === "$544,777,$691,869,$953,230" && lines > 8 && fx > 3 && moved !== tots,
      `2.0's budget builder: the island's site offices at 1.0's pricing (${tots}), ${lines} trailer lines each with its basis, ${fx} factors read from the store; 24 months moves them to ${moved}`);
    await bc.close(); }
  // the org chart in 2.0 (2/apps/org-chart.html, decision 103): the charts draw from the store's positions, a vacancy is said plainly, a holder assigned is logged with who did it (the position's earlier version kept), and a move that would loop the chain is refused
  if (part("the org chart")) { const oc = await browser.newContext(), op = await oc.newPage(); op.on("pageerror", e => pageErrors.push("2.0 Org chart: " + e.message));
    await op.addInitScript(() => { localStorage.setItem("taskiap.workspace.prefs", JSON.stringify({ me: "Farah Siddiqui" })); });
    const idle = re => op.waitForFunction(re => new RegExp(re).test(document.querySelector("#app")?.innerText || "") && document.body.dataset.idle === "1", re, { timeout: 60000 });
    await op.goto(BASE + "../2/apps/app.html?name=org-chart"); await idle("\\d+ positions");
    const drawn = await op.evaluate(() => ({ charts: document.querySelectorAll(".org-chart").length, lines: document.querySelectorAll(".org-chart .tree").length, vacant: document.querySelectorAll(".org-chart .v-chip.vacant").length, first: document.querySelector(".org-chart").innerText.replace(/\s+/g, " ").slice(0, 60) }));
    await op.click(".org-chart button.name:text-is('Superintendent, towers')"); await idle("Held by\\s+Vacant");   // the island's towers', vacant
    await op.selectOption("select[aria-label=Holder]", "contact-jen-walsh"); await idle("Held by"); await op.fill("input[aria-label=From]", "2027-04-26"); await op.click("button:text-is('Assign')"); await idle("Jen Walsh holds Superintendent, towers from 26APR2027");
    const held = await op.evaluate(async () => { const S = await import("/2/host/store.js"), vs = await S.query("select data, who from changes where kind = 'positions' and id = 'position-superintendent-hi-towers' order by n");
      return { by: vs.at(-1).who, now: JSON.parse(vs.at(-1).data)["held-by"], before: JSON.parse(vs.at(-2).data)["held-by"] || "", n: vs.length, holders: /Holders\s+Jen Walsh: 26APR2027 to now, recorded by Farah Siddiqui/.test(document.querySelector("#app").innerText) }; });
    await op.selectOption("select[aria-label='Reports to']", "position-piling-foreman-hi-towers"); await idle("can't report to Foreman, raft piling.+the chain would loop");   // the foreman reports to it
    const loop = await op.evaluate(async () => JSON.parse((await (await import("/2/host/store.js")).query("select data from records where id = 'position-superintendent-hi-towers'"))[0].data)["reports-to"]);
    await op.click("button:text-is('Back')"); await idle("\\d+ positions"); await op.fill("input[aria-label='Find a person or a title']", "tremblay"); await idle("2 found");
    // two charts, the company and the island: the company five positions since Harbour Island added its VP, development (decision 130)
    ok(drawn.charts === 2 && drawn.lines >= 25 && drawn.vacant >= 3 && /^The company 5 positions, 1 vacant/.test(drawn.first) && held.by === "Farah Siddiqui" && held.now === "contact-jen-walsh" && held.before === "" && held.n === 2 && held.holders && loop === "position-project-manager-hi-towers",
      `2.0's org chart: ${drawn.charts} charts (${drawn.first}…), ${drawn.lines} positions, ${drawn.vacant} vacant said plainly; Jen Walsh assigned to a vacant one is logged as ${held.by}, version ${held.n} of the record; reporting to its own foreman is refused (still ${loop}); find gives Marc Tremblay's two positions ${JSON.stringify(held.holders ? "" : held)}`);
    await oc.close(); }
  // Time in 2.0 (2/apps/time.html): 1.0's time records; approval follows the org chart (ring 3's approvers): another person can't approve a week and is told who can, a delegate can while the grant is in date (kept with the grant), the supervisor by the chart can
  if (part("Time")) { const tc = await browser.newContext(), tp = await tc.newPage(); tp.on("pageerror", e => pageErrors.push("2.0 Time: " + e.message));
    const as = async n => { await tp.fill("#who", n); await tp.click("#me button"); }, says = re => tp.waitForFunction(re => new RegExp(re).test(document.querySelector(".t-said")?.textContent || ""), re, { timeout: 30000 });
    await tp.goto(BASE + "../2/apps/time.html"); await tp.waitForSelector('[data-approve^="Sam Okoro|"]', { timeout: 60000 });
    const can = await tp.textContent('[data-can="Sam Okoro"]');
    await as("Helen Brooks"); await tp.click('[data-approve^="Sam Okoro|"]'); await says("Only Marc Tremblay \\(Area manager, general conditions\\), or Andre Bouchard by delegation can approve Sam Okoro's week");   // her grant lapsed 31MAR2027; she isn't his supervisor
    const still = await tp.evaluate(async () => [...new Set((await (await import("/2/host/store.js")).query("select data from records where kind = 'time'")).map(x => JSON.parse(x.data)).filter(t => t.person === "Sam Okoro").map(t => t.status))].join());
    await as("Sam Okoro"); const own = await tp.$('[data-approve^="Sam Okoro|"]');   // nobody approves their own
    await as("Andre Bouchard"); await tp.click('[data-approve^="Luc Gagnon|"]'); await says("Approved Luc Gagnon");   // the delegate, grant-hi-01, in date on 19APR2027
    await as("Marc Tremblay"); await tp.click('[data-approve^="Sam Okoro|"]'); await says("Approved Sam Okoro");   // the supervisor by the chart
    await as("Sam Okoro"); await tp.click('[data-approve^="Jen Walsh|"]'); await says("Approved Jen Walsh");   // and he is hers
    const tm = await tp.evaluate(async () => { const S = await import("/2/host/store.js"), ts = (await S.query("select data from records where kind = 'time'")).map(x => JSON.parse(x.data)), of = p => [...new Set(ts.filter(t => t.person === p && t.project === "harbour-island").map(t => [t.status, t.approvedBy, t.approvedUnder || ""].join(" ")))].join();
      return { sam: of("Sam Okoro"), luc: of("Luc Gagnon"), jen: of("Jen Walsh"), who: (await S.query("select who from changes where kind = 'time' order by n desc limit 1"))[0].who, total: document.querySelector(".t-table:not(.t-sheet) .tot td:nth-child(3)").textContent, old: performance.getEntriesByType("resource").filter(r => /sproutsql|sprout3/.test(r.name)).length }; });
    ok(/Marc Tremblay \(Area manager, general conditions\), or Andre Bouchard by delegation/.test(can) && still === "Submitted" && !own && tm.sam === "Approved Marc Tremblay " && tm.luc === "Approved Andre Bouchard grant-hi-01" && tm.jen === "Approved Sam Okoro " && tm.who === "Sam Okoro" && tm.total === "160" && tm.old === 0,
      `2.0's Time: approval follows the org chart (${can.trim()}): Helen Brooks is refused and told who can, nobody approves their own, the delegate approves Luc Gagnon's week under grant-hi-01 (${tm.luc}), the supervisor Sam Okoro's (${tm.sam.trim()}), and he Jen Walsh's; ${tm.total} h to date by package`);
    await tc.close(); }
  // the right-click menu (decision 144): When gone from the apps (the date at the top looks back); a right-click on a record,
  // a long press on a phone, or Shift+F10 opens one menu with what can be done with it, found from the app's own page; a
  // step from it goes through the loop, its TRACE line naming the person; Escape closes it; a text box keeps the browser's
  if (part("the right-click menu")) { const mc = await browser.newContext({ viewport: { width: 1440, height: 900 } }), mp = await mc.newPage(); mp.on("pageerror", e => pageErrors.push("2.0 menu: " + e.message));
    await mc.addInitScript(() => { try { localStorage.setItem("taskiap.workspace.prefs", JSON.stringify({ me: "Ann Lee" })) } catch (e) {} });
    const seen = { when: [] }, live = pg => pg.waitForFunction(() => +document.body.dataset.views > 0 && document.body.dataset.idle === "1" && !document.querySelector("#app > .snap"), null, { timeout: 90000 });
    const menu = pg => pg.waitForSelector('.ctx[data-ready="1"]', { timeout: 30000 }).then(() => pg.innerText(".ctx")), lines = t => t.split("\n").map(x => x.trim()).filter(Boolean);
    const rowOf = (pg, status) => pg.evaluate(st => { const r = [...document.querySelectorAll("#app .v-row.box")].find(r => [...r.querySelectorAll(".v-chip")].some(c => c.textContent === st)); return r?.querySelector("button")?.textContent || "" }, status);
    const row = (pg, id) => pg.locator("#app .v-row.box", { has: pg.locator(`button:text-is("${id}")`) }).first();
    for (const name of ["home", "rfi", "punch", "path", "decisions"]) { await mp.goto(BASE + `../2/apps/app.html?name=${name}`); await live(mp);
      const w = await mp.evaluate(() => ({ when: [...document.querySelectorAll("button")].filter(b => /^When\b/.test(b.textContent.trim())).length, bar: !!document.querySelector(".time.back, .timebar .v-slider") }));
      if (w.when || w.bar) seen.when.push(name + JSON.stringify(w)) }
    // the RFI log (left open by the loop above): the date at the top looks back, and the menu there changes nothing; Back to today returns
    await mp.goto(BASE + "../2/apps/app.html?name=rfi"); await live(mp);
    await mp.click("#app .v-label.today"); await mp.$eval("input.date-pick", e => { e.value = "2027-03-01"; e.dispatchEvent(new Event("change")) });
    await mp.waitForFunction(() => /As of 01MAR2027/.test(document.querySelector("#app .time.back")?.innerText || "") && document.body.dataset.idle === "1", null, { timeout: 30000 });
    seen.back = (await mp.innerText("#app .time.back")).replace(/\s+/g, " ").trim();
    await row(mp, await rowOf(mp, "Open")).click({ button: "right" }); seen.past = lines(await menu(mp));
    await mp.keyboard.press("Escape"); await mp.click("#app .time.back button:text-is('Back to today')");
    await mp.waitForFunction(() => !document.querySelector("#app .time.back") && /today 19APR2027/.test(document.querySelector("#app").innerText) && document.body.dataset.idle === "1", null, { timeout: 30000 });
    // a right-click on an open RFI: its id and title, Open, its next steps in its app's words, History, Copy link; Escape closes it
    const open = await rowOf(mp, "Open"); await row(mp, open).click({ button: "right" }); seen.rfi = lines(await menu(mp)); seen.focus = await mp.evaluate(() => document.activeElement.classList.contains("ctx"));
    await mp.keyboard.press("Escape"); seen.closed = await mp.locator(".ctx").count();
    // Shift+F10 on the row's own button: the first item takes focus, arrows move, Escape gives focus back
    await row(mp, open).locator("button").first().focus(); await mp.keyboard.press("Shift+F10"); await menu(mp);
    seen.keyed = await mp.evaluate(() => document.activeElement.textContent); await mp.keyboard.press("ArrowDown"); seen.next = await mp.evaluate(() => document.activeElement.textContent);
    await mp.keyboard.press("Escape"); seen.back2 = await mp.evaluate(() => document.activeElement.textContent);
    // empty space: the page's own few
    await mp.mouse.click(1380, 300, { button: "right" }); seen.empty = lines(await menu(mp)); await mp.keyboard.press("Escape");
    // a step from the menu: Close on an answered RFI goes through the loop; its History, in the same menu, names who did it (TRACE)
    const answered = await rowOf(mp, "Answered"); await row(mp, answered).click({ button: "right" }); await menu(mp);
    await mp.click('.ctx [role=menuitem]:text-is("Close")'); await mp.waitForFunction(id => document.body.dataset.idle === "1" && [...document.querySelectorAll("#app .v-row.box")].some(r => r.innerText.startsWith(id) && /\bClosed\b/.test(r.innerText)), answered, { timeout: 30000 });
    seen.trace = await mp.evaluate(async id => (await (await import("/2/host/store.js")).query("select who, data->>'status' status from changes where kind = 'rfis' and id = ? order by n desc limit 1", [id]))[0], answered);
    await row(mp, answered).click({ button: "right" }); await menu(mp); await mp.click('.ctx [role=menuitem]:has-text("History")'); seen.history = lines(await mp.innerText(".ctx .ctx-kids")); await mp.keyboard.press("Escape");
    // a text box keeps the browser's own menu
    await mp.click("#app button:text-is('Add')"); await mp.waitForSelector("#app input[type=text], #app textarea", { timeout: 15000 }).catch(() => {}); seen.field = await mp.evaluate(() => { const i = document.querySelector("#app input[type=text], #app textarea"); if (!i) return "no box"; const e = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 10, clientY: 10 }); i.dispatchEvent(e); return e.defaultPrevented ? "taken" : "the browser's" });
    // Show in 4D: the pieces the record names, picked in the model
    for (const id of await mp.evaluate(() => [...document.querySelectorAll("#app .v-row.box > button")].map(b => b.textContent))) { await row(mp, id).click({ button: "right" }); if (lines(await menu(mp)).includes("Show in 4D")) { seen.fourDFor = id; break } await mp.keyboard.press("Escape") }
    if (seen.fourDFor) { await mp.click('.ctx [role=menuitem]:text-is("Show in 4D")'); await mp.waitForSelector(".lit", { timeout: 120000 }); seen.fourD = await mp.textContent(".lit") }
    const pc = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), pp = await pc.newPage(); pp.on("pageerror", e => pageErrors.push("2.0 menu on a phone: " + e.message));
    await pp.goto(BASE + "../2/apps/app.html?name=rfi"); await live(pp);
    const pid = await rowOf(pp, "Open"), r = row(pp, pid); await r.scrollIntoViewIfNeeded(); const bb = await r.boundingBox(), cdp = await pc.newCDPSession(pp);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 }] }); await pp.waitForTimeout(700); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    seen.sheet = lines(await menu(pp)); seen.sheetAt = await pp.evaluate(() => { const m = document.querySelector(".ctx"), b = m.getBoundingClientRect(); return { sheet: m.classList.contains("sheet"), foot: Math.round(innerHeight - b.bottom), width: Math.round(b.width), scrim: !!document.querySelector(".ctx-scrim"), list: document.querySelectorAll("#app .v-row.box").length } });
    await pp.touchscreen.tap(195, 100); await pp.waitForTimeout(300); seen.sheetGone = await pp.locator(".ctx").count();
    seen.stillList = await pp.evaluate(() => document.querySelectorAll("#app .v-row.box").length);
    const has = (l, ...want) => want.every(w => l.includes(w));
    ok(!seen.when.length && /^As of 01MAR2027\b.*\bBack to today$/.test(seen.back) && has(seen.past, "Looking back: nothing changes here", "Back to today")
      && seen.rfi[0] === open && has(seen.rfi, "Open", "History", "Copy link", "Copy id", "As of…") && seen.rfi.some(x => /^(Answer…|Send to|Close)$/.test(x)) && seen.focus && !seen.closed
      && seen.keyed === "Open" && seen.next !== "Open" && seen.back2 === open && has(seen.empty, "Find", "Copy page link", "As of…")
      && seen.trace?.who === "Ann Lee" && seen.trace?.status === "Closed" && seen.history.some(x => /^\d\d[A-Z]{3}\d{4} \d\d:\d\d, Ann Lee: .*\bstatus\b/.test(x)) && seen.field === "the browser's"
      && (!seen.fourDFor || new RegExp(`^\\d+ pieces? for ${seen.fourDFor}, picked in the model\\.$`).test(seen.fourD))
      && seen.sheet[0] === pid && has(seen.sheet, "Open", "History", "Copy link") && seen.sheetAt.sheet && seen.sheetAt.foot === 0 && seen.sheetAt.width === 390 && seen.sheetAt.scrim && !seen.sheetGone && seen.stillList === seen.sheetAt.list,
      `2.0's right-click menu: no When in the apps (${seen.when.join(", ") || "home, rfi, punch, path, decisions"}); the date at the top looks back (${seen.back}), the menu there changes nothing; on ${open}: ${seen.rfi.join(" | ")}; Escape closes it; Shift+F10 focuses ${seen.keyed}, arrows to ${seen.next}, Escape back to ${seen.back2}; empty space: ${seen.empty.join(" | ")}; Close from the menu on ${answered}: ${JSON.stringify(seen.trace)}, its History ${seen.history[0]}; a text box keeps ${seen.field} menu; Show in 4D for ${seen.fourDFor || "(none offered)"}: ${seen.fourD || ""}; a long press on a phone: a sheet at the foot (${JSON.stringify(seen.sheetAt)}) with ${seen.sheet.join(" | ")}, gone at a tap outside, the row not opened`);
    await pc.close(); await mc.close(); }
  // the field calculators in 2.0 (2/apps/calculators.html): 1.0's three calculator screens, the same answers from the demo's numbers
  if (part("the field calculators")) { const kc = await browser.newContext(), kp = await kc.newPage(); kp.on("pageerror", e => pageErrors.push("2.0 Field calculators: " + e.message)); const got = {};
    for (const t of ["field", "quantities", "water"]) { await kp.goto(BASE + "../2/apps/calculators.html#" + t); await kp.reload(); await kp.waitForFunction(() => document.body.dataset.idle === "1", null, { timeout: 30000 });
      got[t] = await kp.$$eval(".c-big b, .c-tile b, [data-out=costs] .tot td.n", x => x.map(e => e.textContent).join()); }
    await kp.goto(BASE + "../2/apps/calculators.html#field"); await kp.reload(); await kp.waitForFunction(() => document.body.dataset.idle === "1"); await kp.fill("[data-t=workers]", "200");
    const toilets = await kp.textContent("[data-out=toilets] .c-big b"); await kp.click("[data-reset]");
    ok(got.field === "72.2%,11,10" && got.quantities === "78 m³,88 m³,20 m³,81,$35,769" && got.water === "15 L/s,32 L/s,11 m³,130 m³/day" && toilets === "14",
      `2.0's field calculators at 1.0's answers: field ${got.field}; quantities ${got.quantities}; water ${got.water}; 200 workers need ${toilets} toilets`);
    await kc.close(); }
  // the atlas in 2.0 (2/apps/atlas.html): every kind with its count and links; a kind's records; a record's links both ways
  if (part("the atlas")) { const ac = await browser.newContext(), ap = await ac.newPage(); ap.on("pageerror", e => pageErrors.push("2.0 Atlas: " + e.message));
    await ap.goto(BASE + "../2/apps/atlas.html"); await ap.waitForFunction(() => document.body.dataset.idle === "1" && document.querySelector(".a-map circle"), null, { timeout: 60000 });
    const nodes = await ap.$$eval(".a-map circle", x => x.length);
    await ap.click('a.go[href="#kind=rfis"]'); await ap.waitForSelector('a.go[href="#rec=rfis/rfi-hi-01"]'); await ap.click('a.go[href="#rec=rfis/rfi-hi-01"]'); await ap.waitForSelector(".a-open");
    const href = await ap.getAttribute(".a-open", "href"), both = await ap.$$eval(".a-cols section", x => x.map(e => e.querySelectorAll("a.go").length));
    ok(nodes > 20 && href === "rfi.html?show=rfi-hi-01" && both[0] > 0 && both[1] > 0,
      `2.0's atlas: ${nodes} kinds on the map; rfi-hi-01 links to ${both[0]} and from ${both[1]} records, and opens in the RFI app`);
    await ac.close(); }
  // metrics and the control centre in 2.0 (2/apps/metrics.html): 1.0's figures from the store, each a tap from its records
  if (part("metrics")) { const mc = await browser.newContext(), mp = await mc.newPage(); mp.on("pageerror", e => pageErrors.push("2.0 Metrics: " + e.message));
    await mp.goto(BASE + "../2/apps/metrics.html"); await mp.waitForSelector("#app[data-figures]", { timeout: 60000 });   // the live figures, not the page as built
    const figs = await mp.$eval("#app", e => e.dataset.figures);
    await mp.click("[data-fig=rfis]"); const rf = await mp.$$eval(".m-behind li a", x => x.map(a => a.getAttribute("href")));
    const green = await mp.$$eval(".m-tile", x => x.filter(e => /good/.test(e.className)).length);
    ok(/cpi=0\.97;spi=0\.96;ppc=81%;rfis=2;/.test(figs) && rf.length === 2 && rf.every(h => /^rfi\.html\?show=rfi-/.test(h)) && green === 0,
      `2.0's metrics: Harbour Island's figures (${figs}); open RFIs opens its ${rf.length} records; no green tile`);
    await mc.close(); }
  // the component library and 3D charts in 2.0 (2/apps/library.html, charts3d.html): 1.0's library and tables from the store
  if (part("the component library and 3D charts")) { const lc = await browser.newContext(), lp = await lc.newPage(); lp.on("pageerror", e => pageErrors.push("2.0 Library: " + e.message));
    await lp.goto(BASE + "../2/apps/library.html#assembly-standard-compound"); await lp.waitForFunction(() => !document.querySelector("#app > .snap") && document.querySelector(".l-item"), null, { timeout: 60000 });   // the live view, not the page as built
    const lf = await lp.$eval("#app", e => e.dataset.figures); await lp.fill("[data-q]", "cribbing"); const found = await lp.$$eval(".l-item", x => x.length);
    await lp.goto(BASE + "../2/apps/charts3d.html"); await lp.waitForSelector(".c-view canvas", { timeout: 60000 }); const cf = await lp.$eval("#app", e => e.dataset.figures);
    ok(/cost=221620;pieces=83;used=1;/.test(lf) && found >= 1 && /set=people;.*bars=\d+/.test(cf), `2.0's library: the standard compound at 1.0's roll-up (${lf}), find gives ${found}; 3D charts drawn (${cf})`);
    // Harbour Island in 4D (2/lab/4d.html; three.js behind 2/host/scene.js, decision 143): it opens with no page error and draws the model (points
    // that change when its pieces are hidden, so the sky alone can't pass); a later week has more built and more cost in place; held today is by
    // the engine's link (a piece's own activity: the Air Terminal, held only through the aerodrome's certification, is not); AWP is today's and
    // lists the CWAs, a held IWP with what holds it and a planned one not called released; a tap on a list line lights it and names its piece
    const fp = await lc.newPage(); fp.on("pageerror", e => pageErrors.push("2.0 4D: " + e.message));
    await fp.goto(BASE + "../2/lab/4d.html"); await fp.waitForFunction(() => document.body.dataset.done === "1", null, { timeout: 90000 });
    // the loading: the picture drawn offline shown, the seven steps each done, then the steps and the picture gone once the live island is drawn
    const loaded = await fp.evaluate(async () => { for (let i = 0; i < 300 && !(fourD.page.forecast?.settled && document.querySelector("#steps.gone") && !document.querySelector("#poster")); i++) await new Promise(r => setTimeout(r, 200));
      return { steps: [...document.querySelectorAll("#steps li")].filter(l => l.className === "ok").length, gone: !!document.querySelector("#steps.gone") && !document.querySelector("#poster"), picture: fourDFacts.steps.picture?.[0], kept: !fourDFacts.worker && fourDFacts.steps.runs?.[0] === "ok" } });
    const at = d => fp.evaluate(d => { fourD.set(d); return { built: +document.body.dataset.built, placed: +document.querySelector("#placed").dataset.value } }, d);
    const px = await fp.evaluate(() => fourD.pixels()), then = await at("2026-01-01"), now = await at("2027-04-19"), end = await at("2031-06-27");
    const held = await fp.evaluate(() => { fourD.set("2027-04-19"); fourD.pick("hi-air-terminal"); const a = document.querySelector("#picked").textContent; fourD.pick("hi-tower-t2");
      fourD.pick("hi-island-fill"); const ground = (document.querySelector("#picked").textContent.replace(/\s+/g, " ").match(/Ground fill [\d.]+ million m³ over [\d.]+ ha/) || [""])[0]; fourD.pick("hi-tower-t2");
      return { ground, air: /Nothing open holds it today/.test(a), t2: /rfi-hi-02/.test(document.querySelector("#picked").textContent), line: (document.querySelector("#week").textContent.match(/Held today: \d+ pieces, by \d+ open items/) || [""])[0] } });
    const what = await fp.evaluate(async () => { fourD.pick("hi-tower-t2"); document.querySelector("#picked [data-resolve]")?.click();   // the closed loop: T2's hold closed as a what-if, then back
      for (let i = 0; i < 300 && !(fourD.page.whatif && fourD.page.forecast?.settled && fourD.page.forecast !== fourD.page.base?.forecast); i++) await new Promise(r => setTimeout(r, 200));
      const bar = document.querySelector("#whatif").textContent.replace(/\s+/g, " "), freed = /Nothing open holds it today/.test(document.querySelector("#picked").textContent) && !!document.querySelector("#picked .k-chip.met");
      document.querySelector('#whatif [data-resolve=""]').click();
      return { bar: (bar.match(/P80 \w+ → \w+/) || [""])[0], freed, back: !fourD.page.whatif && /rfi-hi-02/.test(document.querySelector("#picked").textContent) } });
    const tour = await fp.evaluate(() => { fourD.tour(0); const a = document.querySelector("#tour").textContent; dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); return /1 of 4 · Plan it.*half the runs finish by \d\d[A-Z]{3}\d{4}/.test(a) && document.querySelector("#tour").hidden });   // the tour's first step, its figures the page's own, then Escape closes it
    const speed = await fp.evaluate(async () => { fourD.speed({ detail: "low", shadows: false, wire: true }); await new Promise(r => setTimeout(r, 300)); const low = fourD.info.most; fourD.speed({}); localStorage.removeItem("taskiap.4d.speed"); return low === 1 && fourD.info.most > 1 || devicePixelRatio === 1 });   // Speed: low detail draws a pixel a point, Auto as before
    await fp.evaluate(() => fourD.mode("awp"));
    const aw = await fp.evaluate(() => ({ cwas: document.querySelectorAll("#awp li.cwa").length, held: [...document.querySelectorAll("#awp li.iwp")].filter(l => l.querySelector(".k-chip.late") && l.querySelector(".by a")).length,
      planned: [...document.querySelectorAll("#awp li.iwp")].some(l => /Ramp and road deck/.test(l.textContent) && /Planned/.test(l.textContent)), locked: document.querySelector("#date").disabled }));
    await fp.click("#awp li.iwp:has(.k-chip.late) .lv");
    const tap = await fp.evaluate(() => { const li = document.querySelector("#awp li.iwp:has(.k-chip.late)"), on = document.querySelectorAll("#awp li.on"); return { line: on.length === 1 && on[0] === li ? li.querySelector(".lv + a").textContent : "", piece: document.querySelector("#picked:not([hidden]) h3")?.textContent || "" } });
    ok(px.lit >= 48 && px.model >= 4 && then.built < now.built && now.built < end.built && then.placed < now.placed && now.placed < end.placed && held.air && held.t2 && held.line && held.ground && what.bar && what.freed && what.back && tour && speed && loaded.steps === 7 && loaded.kept && loaded.gone && loaded.picture === "ok" && aw.cwas >= 5 && aw.held >= 1 && aw.planned && aw.locked && tap.line && tap.piece,
      `Harbour Island in 4D: the picture drawn offline ${loaded.picture === "ok" ? "shown" : "not shown"}, ${loaded.steps} of 7 loading steps done${loaded.kept ? " (the facts worked out at publish, no worker)" : " (no facts kept at publish)"}, ${loaded.gone ? "then both gone" : "still showing"}; drawn (${px.lit} of 64 points lit, ${px.model} of them the model's); built ${then.built}, ${now.built}, ${end.built} pieces and $${(then.placed / 1e9).toFixed(2)}B, $${(now.placed / 1e9).toFixed(2)}B, $${(end.placed / 1e9).toFixed(2)}B in place on 01JAN2026, today and 27JUN2031; ${held.line}; what if rfi-hi-02 closed today: ${what.bar || "no answer"}, T2 ${what.freed ? "free" : "still held"}${what.back ? ", then back" : ""}; the tour ${tour ? "opens with PATH's P50 and P80, and closes" : "missing"}, the Air Terminal not among them; the reclaimed island's ${held.ground || "ground not shown"}; AWP, today's, lists ${aw.cwas} CWAs, ${aw.held} held IWPs with what holds them and the ramp planned; a tap on ${tap.line || "no line"} names ${tap.piece || "no piece"}`);
    // Fixed-example FMC visualization (2/lab/fmc-example.html): PATH's runs drawn as they come in, with no page error; the histogram fills and its run count rises; the
    // three P50 to P80 bars, each P80 no sooner than the one before (the critical path alone, every path merged, with the risks); what drives the P80, one at a
    // time: every activity and risk tried, those listed each with a swing of a working day or more (none negative, the largest first), the rest moving it not
    // at all; criticality painted on the model's canvas; the what-if moves the P80; the model at the P50 (past the plan's date): a piece the plan has done
    // named with the share of runs that have it, under 80 in 100, and none once past the P80; each weather year pushes the P80 by most of what T4's fit-out loses
    const mp = await lc.newPage(), mErrors = []; mp.on("pageerror", e => { mErrors.push(e.message); pageErrors.push("2.0 FMC: " + e.message) });
    await mp.goto(BASE + "../2/lab/fmc.html");
    await mp.waitForURL(/\/2\/apps\/path\.html\?show=fmc/, { timeout: 30000 });
    await mp.getByText("Full Monte Carlo · Schedule risk", { exact:true }).waitFor({ timeout: 60000 });
    ok(await mp.getByText("Same PATH project calculation", { exact:true }).count() === 1, "Legacy FMC route opens the current PATH risk lens");
    await mp.goto(BASE + "../2/lab/fmc-example.html");
    await mp.waitForFunction(() => document.body.dataset.done === "1" && document.body.dataset.complete === "1" && document.body.dataset.years === "30", null, { timeout: 180000 });
    for (const sel of ["#crit", "#ghost"]) { await mp.locator(sel).scrollIntoViewIfNeeded(); await mp.waitForFunction(k => window.fmcScenes?.[k], sel.slice(1), { timeout: 60000 }) }   // each 3D view is made as it comes near the screen
    const fm = await mp.evaluate(() => { const S = window.fmc, d = document.body.dataset, r = document.querySelector("#ghost-date"), q = (xs, f) => Float64Array.from(xs).sort()[Math.min(xs.length - 1, Math.floor(f * xs.length))];
      const go = wd => { r.value = Math.round((wd - S.plan.at) / 5); r.dispatchEvent(new Event("input")); return { gaps: +d.gaps, share: d.share === "" ? null : +d.share, said: document.querySelector("#ghost-h").textContent } };
      const base = q(S.fs.slice(0, S.plan.same), 0.8);
      return { runs0: +d.firstRuns, runs: +d.runs, bars: [...document.querySelectorAll("#hist-bars i")].filter(b => parseFloat(b.style.height) > 0).length, why: document.querySelectorAll("#why-chart rect.mark").length, order: [q(S.chain, 0.8), q(S.merged, 0.8), q(S.fs, 0.8)],
        drivers: [...document.querySelectorAll("#tornado li[data-days]")].map(l => +l.dataset.days), still: +d.still, checked: +d.checked, painted: +d.painted, lit: fmcScenes.crit ? ((p => typeof p === "object" ? p.lit : p)(fmcScenes.crit.pixels())) : 0, moved: +d.forkMoved,
        mid: go(q(S.fs, 0.5)), late: go(q(S.fs, 0.8) + 25), weak: S.years.filter(y => q(y.finishes, 0.8) - base < 0.8 * y.t4).map(y => y.year) } });
    ok(!mErrors.length && fm.bars > 5 && fm.runs > fm.runs0 && fm.why === 3 && fm.order[0] <= fm.order[1] && fm.order[1] <= fm.order[2] && fm.drivers.length >= 1 && fm.drivers.every((x, i) => x >= 1 && (!i || x <= fm.drivers[i - 1]))
      && fm.drivers.length + fm.still === fm.checked && fm.checked >= 50 && fm.painted >= 1 && fm.lit >= 48 && fm.moved !== 0 && fm.mid.gaps >= 1 && fm.mid.share < 80 && fm.late.gaps === 0 && !fm.weak.length,
      `When Harbour Island finishes: ${fm.bars} bars of the histogram filled, first drawn at ${fm.runs0} runs, then ${fm.runs}; ${fm.why} P50 to P80 bars, P80s at working days ${fm.order.join(", ")}; ${fm.checked} tried one at a time, ${fm.drivers.length} move the P80 (${fm.drivers.join(", ")} days), ${fm.still} not at all; ${fm.painted} pieces painted critical, the canvas drawn (${fm.lit} of 64 points lit); the what-if moves the P80 ${fm.moved} working days; at the P50: ${fm.mid.said} At the P80 and 5 weeks: ${fm.late.said}${fm.weak.length ? "; weather years pushing less than T4 loses: " + fm.weak.join(", ") : ""}${mErrors.length ? "; errors: " + mErrors.join(" | ") : ""}`);
    await lc.close(); }
  // procedures in 2.0 (2/apps/sops.html): 1.0's sops from the store, read-only, with what each proposed (the store's proposals); no older Sprout loads
  if (part("procedures")) { const pc = await browser.newContext(), pp = await pc.newPage(); pp.on("pageerror", e => pageErrors.push("2.0 Procedures: " + e.message));
    await pp.goto(BASE + "../2/apps/sops.html#procedure-03"); await pp.waitForSelector(".p-card h2", { timeout: 60000 });
    await pp.evaluate(async () => { const S = await import("/2/host/store.js"); S.write([["proposals", "proposal-001", { id: "proposal-001", kind: "hook", feature: "sops", target: { app: "sops", id: "procedure-03" }, title: "procedure-03: Notify the crane yard", fields: {}, by: { by: "procedure", sop: "procedure-03", rev: "4", label: "procedure-03 rev 4" }, at: new Date().toISOString(), state: "waiting", problems: [] }, 0]], [], false, [], null); await S.idle(); });
    await pp.reload(); await pp.waitForFunction(() => (document.querySelector(".p-card h2") || {}).textContent === "Critical lift planning" && document.querySelector(".p-steps li"), null, { timeout: 60000 });
    const s = await pp.evaluate(() => ({ n: document.querySelectorAll(".p-nav button").length, h: document.querySelector(".p-card h2").textContent, steps: document.querySelectorAll(".p-steps li").length, said: document.querySelector(".p-main").textContent, run: document.querySelector('a[href^="/workspace/"]') ? 1 : 0, old: performance.getEntriesByType("resource").filter(r => /sproutsql|sprout3/.test(r.name)).length }));
    ok(s.n >= 17 && s.h === "Critical lift planning" && s.steps > 3 && /Waiting for a person.+Notify the crane yard/s.test(s.said) && !s.run && !/Sprout|1\.0/.test(s.said) && s.old === 0,
      `2.0's procedures: ${s.n} from the store, procedure-03 with ${s.steps} steps, its proposal in Changes waiting shown, no link to 1.0 and no word of Sprout or 1.0, no older Sprout loaded`);
    await pc.close(); }
  // the old pages hidden (decision 134): every old page is noindex and sends a visitor to the project home, no secret way in;
  // nothing the product shows does; the suite's own contexts open them (visitor: true makes one that can't)
  if (part("the old pages, hidden")) { const hideCheck = require("child_process").spawnSync(process.execPath, [path.join(__dirname, "../tools/hide/build.mjs"), "--check"], { encoding: "utf8" });
    const vc = await browser.newContext({ visitor: true }), vp = await vc.newPage(), landed = [];
    for (const u of ["workspace/", "parametricIDE/", "help/core.html", "2/editor/", "2/lab/perf.html", "notes/where-the-records-live.html", "sprout3/guide.html", "2026experiments/"]) {
      await vp.goto(BASE + "../" + u); await vp.waitForURL(/\/2\/apps\/home\.html/, { timeout: 15000 }).catch(() => {}); landed.push(u + (/\/2\/apps\/home\.html/.test(vp.url()) ? "" : " stayed")); }
    const shown = [];
    for (const u of ["", "about.html", "all.html", "2/", "2/apps/", "2/apps/rfi.html", "2/lab/", "2/sqlite/", "pmp-field-drill/", "notes/journal-driven-development.html"]) { const t = await (await vp.request.get(BASE + "../" + u)).text(); if (/hidden\.js/.test(t)) shown.push(u || "/"); }
    await vp.goto(BASE + "../2/lab/"); const labStays = /\/2\/lab\/$/.test(vp.url());
    // a visitor sees Harbour Island only (the owner, 18DEC2026; decision 148), even with another project kept from an earlier visit: no picker on top, any other picker holds it alone
    await vp.evaluate(() => localStorage.setItem("taskiap.workspace.project", "riverside-tower-site-offices")); await vp.goto(BASE + "../2/apps/app.html?name=change-orders");
    await vp.waitForFunction(() => document.body.dataset.idle === "1" && +document.body.dataset.views > 0, null, { timeout: 60000 }).catch(() => {});
    const picks = await vp.evaluate(() => [...document.querySelectorAll("select[aria-label=Project] option")].map(o => o.value)), top = await vp.evaluate(() => document.querySelectorAll(".top #project").length); await vc.close();
    ok(hideCheck.status === 0 && !landed.some(l => / stayed$/.test(l)) && !shown.length && labStays && !top && picks.every(v => v === "harbour-island"),
      `the old pages hidden: ${hideCheck.stdout.trim()}; a visitor sent home from ${landed.length} old addresses${landed.filter(l => / stayed$/.test(l)).length ? " (not: " + landed.filter(l => / stayed$/.test(l)).join(", ") + ")" : ""}; no shown page carries the gate${shown.length ? " (does: " + shown.join(", ") + ")" : ""}; the lab stays (${labStays}); a visitor sees Harbour Island alone (no picker on top; the page's: ${picks.join(", ") || "none drawn"})`); }
  // every app on a phone, before each publish (the owner, 18DEC2026): no sideways scroll, no 0 chip, no picker of its own, no developer words
  if (part("every app on a phone")) { const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), pg = await pctx.newPage(), bad = [];
    const listed = [...fs.readFileSync(path.join(__dirname, "../2/apps/index.html"), "utf8").matchAll(/<li><a href="([^"]+)"/g)].map(m => m[1]);
    for (const href of listed) { await pg.goto(BASE + "../2/apps/" + href); await pg.waitForFunction(() => document.body.dataset.idle === "1" || (!("views" in document.body.dataset) && document.readyState === "complete" && performance.now() > 4000), null, { timeout: 30000 }).catch(() => bad.push(href + ": never settled")); await pg.waitForTimeout(300);   // a plain page (budget, metrics…) has no app to settle
      const f = await pg.evaluate(() => { const app = document.querySelector("#app") || document.body;
        return [document.documentElement.scrollWidth > innerWidth + 1 && "sideways scroll", [...app.querySelectorAll(".v-chip")].some(c => /^0 /.test(c.textContent.trim())) && "a 0 chip",
          [...app.querySelectorAll("select[aria-label=Project]")].some(e => !e.closest(".box")) && "a picker of its own", (app.innerText.match(/\b(undefined|NaN|OPFS|Sprout)\b|\[object/) || [])[0]].filter(Boolean) });
      if (f.length) bad.push(href + ": " + f.join(", ")); }
    // Site's Both (the owner, 19DEC2026): the plan and the model (4D, Site's main model) together, one above the other on a phone, each drawn
    await pg.goto(BASE + "../2/apps/site.html"); await pg.waitForFunction(() => document.body.dataset.idle === "1", null, { timeout: 30000 }).catch(() => {});
    await pg.click(".v-segments button:has-text('Both'), button:has-text('Both')").catch(() => {}); await pg.waitForFunction(() => document.querySelector(".site-both .v-map canvas") && document.querySelector(".site-both .v-four-d iframe")?.contentDocument?.querySelector("#gl canvas"), null, { timeout: 30000 }).catch(() => {});
    const both = await pg.evaluate(() => [...document.querySelectorAll(".site-both > *")].map(e => { const r = e.getBoundingClientRect(); return [e.className, Math.round(r.width), Math.round(r.top)] }));
    ok(both.length === 2 && /v-map/.test(both[0][0]) && /v-four-d/.test(both[1][0]) && both.every(b => b[1] > 300) && both[1][2] > both[0][2], `Site's Both on a phone: the plan above the 4D, each drawn (${JSON.stringify(both)})`);
    // Measure on the map: three taps give each leg's length, the length in all and the area inside; Done measuring clears it
    await pg.click(".site-both .site-measure"); const mbox = await pg.locator(".site-both canvas.site-canvas").boundingBox();
    for (const [dx, dy] of [[0.3, 0.25], [0.7, 0.25], [0.5, 0.45]]) await pg.touchscreen.tap(mbox.x + mbox.width * dx, mbox.y + mbox.height * dy);
    await pg.touchscreen.tap(mbox.x + mbox.width * 0.5, mbox.y + mbox.height - 68 - Math.min(120, Math.round(mbox.height * 0.24)) / 2); const pread = await pg.textContent(".site-both .site-read");
    ok(/^3 points: .* Profile at [\d,.]+ m along: lakebed -?[\d.]+ m/.test(pread), `Site's ground profile on a phone: a tap on it reads the place (${JSON.stringify(pread.replace(/^.*Profile/, "Profile"))})`);
    const mread = await pg.textContent(".site-both .site-read"); await pg.click(".site-both .site-measure"); const mgone = await pg.$eval(".site-both .site-read", x => x.hidden);
    ok(/^3 points: [\d,.]+ m along, [\d,.]+ (m²|ha) inside\./.test(mread) && mgone, `Site's Measure on a phone: three taps on the map read ${JSON.stringify(mread)}, cleared after (${mgone})`);
    await pg.click(".site-both .site-cutfill"); const cread = await pg.textContent(".site-both .site-read"); await pg.click(".site-both .site-cutfill");
    ok(/^From the lakebed as surveyed to the design: fill [\d.,]+ (million )?m³ \(brown\), cut [\d.,]+ (million )?m³ \(violet\), over [\d.]+ ha\.$/.test(cread), `Site's Cut and fill on a phone: the volumes read ${JSON.stringify(cread)}`);
    // what's new in TaskIAP (news.js): nothing on a first visit; back after a release, a small popup once, closed with ×
    const first = await pg.evaluate(() => !document.querySelector(".news") && !!localStorage.getItem("taskiap.news-seen"));
    await pg.evaluate(() => localStorage.setItem("taskiap.news-seen", "2026-12-01")); await pg.goto(BASE + "../2/apps/home.html"); await pg.waitForSelector(".news li", { timeout: 15000 }).catch(() => {});
    const news = await pg.evaluate(() => ({ items: document.querySelectorAll(".news li").length, wide: document.documentElement.scrollWidth <= innerWidth }));
    await pg.click(".news .shut").catch(() => {}); await pg.reload(); await pg.waitForTimeout(1500); const gone = await pg.evaluate(() => !document.querySelector(".news"));
    await pctx.close();
    ok(first && news.items >= 3 && news.wide && gone, `what's new: nothing on a first visit (${first}); back after a release, a small popup (${news.items} lines), closed with × and not shown again (${gone})`);
    ok(listed.length > 40 && !bad.length, `every app on a phone (${listed.length}): no sideways scroll, no 0 chip, no picker of its own, no developer words${bad.length ? " (not: " + bad.join("; ") + ")" : ""}`); }
  // the design kit (the owner's spec of 17DEC2026): every visible page, its CSS and the apps' code use the kit's tokens (2/host/kit.css), no more often
  // outside them than docs/design-baseline.json records, the areas docs/design-exceptions.json names left out (tools/design/check.mjs, which also runs on
  // its own); then the gallery (2/kit.html) and five apps as a visitor opens them, light and dark: each visible element's colour, background, font size and
  // corners are values a token gives, and its text meets WCAG AA contrast, again within the baseline (distinct values per page). The gallery and any new
  // page start at zero. DESIGN_RECORD=1 writes both halves of the baseline
  if (part("design kit")) { const D = await import(require("url").pathToFileURL(path.join(__dirname, "../tools/design/check.mjs")).href), base = D.baseline();
    const s = D.staticCheck(), sc = D.compare(s.counts, base.static), st = D.totals(s.counts), gallery = D.check(D.GALLERY);
    for (const l of D.report(s.failures, sc)) console.log("        " + l);
    ok(!sc.up.length && !gallery.length, `the design check, static: ${s.files} files read, ${s.failures.length} values outside the kit (${D.KINDS.map(k => `${st[k] || 0} ${k}`).join(", ")}), ${sc.up.length ? sc.up.length + " counts over the baseline" : "none over the baseline"}${sc.down.length ? `, ${sc.down.length} under it` : ""}; the gallery ${gallery.length} (${gallery.slice(0, 3).map(x => `${x.line} ${x.value}`).join(", ") || "none"})`);
    const counts = {}, failures = [], t0 = Date.now();
    for (const theme of ["light", "dark"]) { const dc = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme, reducedMotion: "reduce" }), dp = await dc.newPage(); dp.on("pageerror", e => pageErrors.push(`design kit, ${theme}: ${e.message}`));
      await dc.addInitScript(t => { try { localStorage.setItem("taskiap.workspace.theme", t) } catch (e) {} new MutationObserver(() => { self.designView = performance.now() }).observe(document, { subtree: true, attributeFilter: ["data-views"] }) }, theme);
      for (const [name, url] of D.BROWSER_PAGES) { const at = `${name} ${theme}`;   // an app drawn, its store idle, then no new view for 2.5 s (the home draws in stages, PATH's forecast comes in parts)
        await dp.goto(BASE + "../" + url); await dp.waitForFunction(() => (document.body.dataset.idle === "1" && document.querySelector("#app")?.childElementCount || document.querySelector(".k-page")) && document.fonts.status === "loaded", null, { timeout: 60000 });
        await dp.waitForFunction(() => document.querySelector(".k-page") || document.body.dataset.idle === "1" && performance.now() - (self.designView || 0) > 2500, null, { timeout: 30000 }).catch(() => console.log(`        (${at}: still drawing after 30 s, read as it is)`));
        const got = await dp.evaluate(D.walk); counts[at] = {};
        for (const [kind, values] of Object.entries(got)) { counts[at][kind] = Object.keys(values).length; for (const [v, x] of Object.entries(values)) failures.push({ file: at, kind, value: v, where: x.where + (x.n > 1 ? ` and ${x.n - 1} more` : ""), nearest: x.nearest }); } }
      await dc.close(); }
    const bc = D.compare(counts, base.browser), bt = D.totals(counts), clean = Object.keys(counts).filter(k => /^gallery /.test(k) && !Object.keys(counts[k]).length);
    for (const l of D.report(failures, bc, "in the browser ")) console.log("        " + l);
    if (process.env.DESIGN_RECORD === "1") { D.record("static", s.counts); D.record("browser", counts); console.log(`        recorded: ${D.BASELINE}`); }
    ok(!bc.up.length && clean.length === 2, `the design check, in the browser: the gallery and five apps, light and dark, in ${Math.round((Date.now() - t0) / 1000)} s: ${Object.values(bt).reduce((a, b) => a + b, 0)} values no token gives (${["colour", "background", "font size", "corner", "contrast"].map(k => `${bt[k] || 0} ${k}`).join(", ")}), ${bc.up.length ? bc.up.length + " counts over the baseline" : "none over the baseline"}${bc.down.length ? `, ${bc.down.length} under it` : ""}; the gallery none in ${clean.length} of 2 themes`); }
  part.done();
  ok(pageErrors.length === 0, `no page errors${pageErrors.length ? ": " + pageErrors.join(" | ") : ""}`);
  await browser.close();
  console.log(failures ? `\n${failures} failed` : "\nall passed" + T.note());
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
