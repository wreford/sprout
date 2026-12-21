// Xtrůd: Greenhouse's live-coding editor beside a parametric CAD viewport. Every edit rebuilds the model and
// keeps the view, the selection and the joint positions; numbers drag; each line shows the feature it made; the
// FeatureManager tree, the code and the geometry all point at each other.
import { fdate, fmonth, fmonthOnly, ftime, dayOf, isoOf, todayNum } from "../engine/time.js";
import * as Store from "../engine/store.js";
import { loadCurrent, referenceSource, currentSource } from "./current-sprout.js";
import { setOutside, evalSprout } from "./sprout-model.js";
import { loadKernel, run, solveAssembly, toSTL, toOBJ, fmt, mat, overlap, overlaps, references } from "./cad.js";
import { zip } from "./zip.js";
import { CUT_AXES,sectionModel,sliceModel,sectionView,sectionSVG,sectionDXF } from "./section2d.js";
import { planRename, renameSummary, usesOf, definedAt } from "./rename.js";
import { openLog, keyId, kvGet, kvPut, kvDel } from "./trace.js";
import { PART_LIBRARIES, libraryCopies, libraryPart, lineDiff, partBlock } from "./parts-library.js";
import { sunAt, sunLight, compass, dayOfYear, mapAround, geoOf, utmOf, dms, daylight, hoursText, sunPath, shadowOf, lotLocal, polygonArea, clearance, coveredArea, toGeoJSON, toKML, trueEN, metresBetween, gridOf, insetPolygon, localOf } from "./gis.js";
import { elementsOf, bimChecks, toIFC, cobieCSV, issuesJSON, EQUIPMENT } from "./bim.js";
import { readiness, authorityChecks, signer, actionsFor, decisionFlags } from "./accountability.js";
import { pack as packPlan, packetOf, applyBack as planApplyBack, hashOf, inflateCapped } from "./plan-core.js";
import { TEMPLATES, PLACES, DEFAULTS as QS_DEFAULTS, projectSprout, projectId, nextMonday, canadianHolidays } from "./quickstart.js";
import { histogram, cdf, scatter, hbars, tornado, stacked, crewLine, columns, dateAxis, lines as lineChart, plan as planSVG, table, tile, section as card, fold, SERIES } from "./screens.js";
import { readOutside, outsideSprout, kindOf, cellName, FOLDER, EXPORT_LOSSES } from "./outside.js";
import { joinFiles, splitText, isFolder, toAce, fromAce, splitModel, joinModel, fileClashes, FILE_LINE } from "./folder.js";
import { toUSDA, usdz } from "./usdz.js";
import { chart as ganttChart, toXER, toCSV, ROW as GANTT_ROW, HEAD as GANTT_HEAD } from "./gantt.js";
import { RATE_LIST, LIBRARY, REVISION, copiedFrom } from "./rates.js";
import { isEstimateProject, projectToSprout } from "./estimate-import.js";
import { estimateOf, workOf, riskMatrix, totalRange, restsOn, costSpread, byPackage, componentCost, quantityOf as quantityOfPart, money, moneyShort, shareText, quantityText, estimateCSV, estimateSprout } from "./estimate.js";
import { svgOutlines, dxfOutlines, outlinesToSprout, readMesh } from "./imports.js";
import { createEditor } from "./editor.js";
import { Viewport, FINISHES, LIGHTS, BACKDROPS, paintBackdrop } from "./view.js";
import { ICONS } from "./icons.js";
import { WALKTHROUGH, EXAMPLES, FEATURED } from "./models.js";
import * as CU from "./custom.js";
import { harbourLibrary } from "./harbour-parts.js";
import { evaluate as judgeRequirements, summary as reqSummary, authorityOf, fmt as reqFmt, marginText } from "./requirements.js";
import { buildDrawing, drawingPDF } from "./drawing.js";
import { VOCABULARY_WORDS, SIGNATURES, CHECK_STATUSES } from "./sprout-model.js";
import { crewLoad, levelCrews, plan, standing, clashes as workClashes, dayText, dayISO, readXER, readCSV, matchUp, morning, forecast, heldBy, workdays, workDayAt, forecastInput } from "./schedule.js";

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const icon = k => ICONS[k] || ICONS.part;
const phone = () => innerWidth <= 900;
const route = new URLSearchParams(location.search);
const harbour = !self.taskiapKept && !route.has("perf") && !route.has("render");
const TS = harbour ? null : await import("../workspace/schedule-store.js");
const harbourHome={id:"harbour-parts",title:"Harbour Island portfolio",code:"-- Harbour Island portfolio. Open Harbour parts to choose a recorded component.\n",reference:true};
let harbourDoc=null, harbourReference=null;
function safeRefName(row){return 'Harbour '+String(row.id).replace(/[^a-z0-9-]/gi,'-').slice(0,156)+'.obj'}
function openHarbourPart({r,source,mesh,geometryId,study=false}){
  if(harbourReference)references.delete(harbourReference);
  const id='harbour-'+(study?'study-':'')+r.kind+'-'+r.id;
  if(mesh){harbourReference=safeRefName(r);references.set(harbourReference,mesh)}else harbourReference=null;
  const text=source||(study?('-- Recorded SITE geometry reference. No parametric design intent.\n'+
    'recorded-shapes : reference '+JSON.stringify(harbourReference)+'\n'):referenceSource(harbourReference));
  harbourDoc={id,title:(r.part||r.element||r.name||r.id)+(study?" · Local study":""),code:text,reference:!source&&!study,r,geometryId};
  openDoc(id);toggleLibrary(false);setScreen("work");
  toast(study?"Local CAD study · the original SITE geometry is not changed":source?"Harbour part source · edits are a local draft only":"Harbour reference · shared SITE and CORE records unchanged");
}

// a Mac's keyboard says ⌘ where others say Ctrl
if (/Mac|iPhone|iPad/.test(navigator.platform || "")) for (const k of document.querySelectorAll(".kmod")) k.textContent = k.textContent.replace("Ctrl+", "⌘");

// ===================================================================== the state of the session
let doc = harbour ? harbourHome : EXAMPLES[1], model = null, broken = null, rollback = Infinity, onionT = 0;
let solved = null, jointValues = {}, jointDefaults = {}, selected = null, animating = null;
const closed = new Set(store.get("pide.closed", ["vars"]));
// folders and files in the tree start shut (a big model has hundreds of cells); these are the ones opened
const opened = new Set(store.get("pide.opened", ["files"]));
// and in a big assembly (over 40 components) each component starts shut too: its rows are built only once opened
const shutFirst = key => /^(files|dir:|file:|f:)/.test(key) || (/^c:/.test(key) && !!model && !!model.assembly && model.assembly.comps.length > 40);
const isOpen = key => shutFirst(key) ? opened.has(key) : !closed.has(key);
const errors = [];
addEventListener("error", e => errors.push(String(e.message)));

const editor = createEditor({
  onHoverLine: n => hoverCode(n),
  signature: w => SIGNATURES[w] !== undefined ? `${w} [${SIGNATURES[w]}]` : null,
  words: () => [...VOCABULARY_WORDS, "else", "with", "collect", "keep", "fold", "each", "times", "range", "match", "cond", "and", "or", "print", "sqrt", "sin", "cos", "atan2", "round", "abs", "max", "min", "pow", "sign", "length", "first", "last", "true", "false", "colour"],
  onChange: (code, how) => { if (tour.typing || harbour&&doc.reference) return; store.set("pide.code." + doc.id, doc.tour ? null : code === doc.code ? null : code); how.dragging ? rebuildLive() : rebuildSoon(220); },
  onCursor: line => markTreeLine(line),
  onGhost: line => selectLine(line),
  onDragStart: () => { clearTimeout(onionT); view.setOnion(true); },
  onDragEnd: () => { if (!tour.typing && editor.code !== builtCode) rebuildSoon(0); onionT = setTimeout(() => view.setOnion(false), 500); },
});
const view = new Viewport($("#vp"), { onHover: (hit, e) => hoverTip(hit, e), crosshair: () => measuring, onPick: hit => playing ? playClick(hit) : measuring ? measurePick(hit) : hit ? (pickFace(hit), selectRec(hit.rec, hit.body)) : (face = null, select(null)), onDim: (line, text) => dimClicked(line, text), onMenu: (hit, e) => openMenu(hit, e) });
view.onLighten = () => toast("This device was slow with this model, so I lightened the view: fewer pixels, shadows held still");

// ===================================================================== rebuilding
let timer = 0, frame = 0, builtCode = null, rest = 0, rebuilds = 0;
function rebuildSoon(ms) {
  clearTimeout(timer); cancelAnimationFrame(frame);
  if (ms === 0) frame = requestAnimationFrame(rebuild); else timer = setTimeout(rebuild, ms);
}
// while a number is dragged: one rebuild at a time, each after a rest half as long as the last one took (at most
// 250 ms), so a slow model rebuilds less often and the slider still moves; the rebuild reads the code as it is then
function rebuildLive() {
  if (timer || frame) return;
  const wait = rest - performance.now();
  if (wait > 8) timer = setTimeout(rebuild, wait); else frame = requestAnimationFrame(rebuild);
}
// fresh: build every part again, keeping nothing from the build before (the Rebuild button; typing and dragging keep
// the parts whose inputs did not change)
const perfLog = [], perfLast = {}, longTasks = [];
try { new PerformanceObserver(list => { for (const e of list.getEntries()) { longTasks.push({ at: Math.round(e.startTime), ms: Math.round(e.duration) }); if (longTasks.length > 200) longTasks.shift(); } }).observe({ type: "longtask", buffered: true }); } catch (e) {}
function rebuild(fresh = false) {
  clearTimeout(timer); cancelAnimationFrame(frame); timer = frame = 0; builtCode = editor.code; rebuilds++;
  const t0 = performance.now(), rested = () => { rest = performance.now() + Math.min(250, (performance.now() - t0) / 2); };
  let next; const loads0 = window.Sprout3.loads ? window.Sprout3.loads() : null;
  // a build that never comes back (code that loops for ever) leaves this mark behind; the next visit sees it and sets
  // the draft aside rather than hanging again (see hungLastTime)
  try { localStorage.setItem("pide.building", JSON.stringify(doc.id)); } catch (e) {}
  try { next = run(editor.code, { rollback, fresh: fresh === true }); }
  catch (e) { try { localStorage.removeItem("pide.building"); } catch (e2) {} fail(e); rested(); return false; }
  try { localStorage.removeItem("pide.building"); } catch (e) {}
  const first = !model; model = next; model.sproutRuntime=currentSource(editor.code)?"Sprout 2.0 compiler":"Legacy Sprout3 compatibility";
  $("#statusText").dataset.runtime=model.sproutRuntime;
  fail(null);
  // a joint the code now sets differently forgets where it was dragged to
  const defaults = {};
  if (model.assembly) for (const m of model.assembly.mates) for (const d of m.dofs) { const k = m.name + "." + d.key; defaults[k] = d.value; if (jointDefaults[k] !== undefined && jointDefaults[k] !== d.value && jointValues[m.name]) delete jointValues[m.name][d.key]; }
  jointDefaults = defaults;
  const tShow = performance.now(); show(); const showMs = performance.now() - tShow; if (pm) pmCheck(); if (screen !== "work" && !$("#screenPane").hidden) renderScreen();
  if (first) { const cam = !doc.tour && store.get("pide.camera." + doc.id, null); if (cam) view.setCamera(cam); else view.fit(false); }
  $("#statusText").dataset.ms = Math.round(performance.now() - t0); lastRebuildMs = performance.now() - t0; $("#bRebuild").title = `Rebuild from scratch (Ctrl+B or Ctrl+Enter). The last rebuild took ${Math.round(lastRebuildMs)} ms`; perfReadout(); rested();
  // each rebuild's phases, kept (the last 30) for the performance dump
  const loads1 = window.Sprout3.loads ? window.Sprout3.loads() : null;
  perfLog.push({ at: new Date().toISOString(), fresh: fresh === true, totalMs: lastRebuildMs, buildMs: model.buildMs || 0, showMs, treeMs: perfLast.tree || 0, scheduleMs: perfLast.schedule || 0, compiled: loads1 && loads0 ? loads1.compiled - loads0.compiled : null, compileMs: loads1 && loads0 && loads1.compiled > loads0.compiled ? loads1.lastCompileMs : 0, kept: model.reused || 0, lines: editor.code.split("\n").length });
  if (perfLog.length > 30) perfLog.shift();
  return true;
}
// a name given twice in one cell: say what each one is, on which line and in which file, rather than only that it
// happened (the whitepaper's loud clash lint)
function clashText(message) {
  const m = /"([\w-]+)" is bound twice in one cell/.exec(message); if (!m) return null;
  const name = m[1], lines = editor.code.split("\n"), found = []; let file = null;
  lines.forEach((l, i) => { const f = /^-- ===== file (\S+)/.exec(l); if (f) file = f[1]; const d = new RegExp(`^(\\s*)${name.replace(/[-]/g, "\\-")} : (\\S+)`).exec(l); if (d) found.push({ line: i + 1, what: KINDS[d[2]] || "a value", indent: d[1].length, file }); });
  if (found.length < 2) return null;
  const said = found.map(x => `${x.what} on line ${x.line}${x.file ? ` (${x.file})` : ""}`);
  return { line: found[1].line, message: `two things are called ${name}: ${said.join(" and ")}. Rename one of them; each name means one thing` };
}
const KINDS = { part: "a part", assembly: "an assembly", add: "a component", package: "a package", gate: "a gate", permit: "a permit", access: "an access constraint", "engineering-package": "an engineering package", "procurement-package": "a procurement package", risk: "a risk", opportunity: "an opportunity", driver: "a driver", allowance: "an allowance", markup: "a markup", check: "a check", "set-out": "a set-out", fixed: "a fixed mate", hinge: "a hinge", slider: "a slider", coincident: "a mate" };
function fail(e) {
  broken = e ? { line: e.line || 0, message: String(e.message || e) } : null; if (typeof pm !== "undefined" && pm) setTimeout(pmCheck);
  if (broken) { const c = clashText(broken.message); if (c) broken = c; }
  // an error stops the model; failing that, the first thing Sprout noted (a misspelt word gives false and goes on)
  const note = !broken && model && model.notes && model.notes.find(n => n.line);
  // a feature that went wrong is left out and the rest is built: its line is marked, and the bar says what is missing
  const left = !broken && model ? model.features.filter(f => f.failed) : [], out = left[0];
  editor.setError(broken ? broken.line : out ? out.line : note ? note.line : 0, broken ? String(broken.message || broken).replace(/^sprout: /, "") : out ? `${out.code}: ${out.warn}` : note ? note.text : "");
  const bar = $("#errBar"); bar.classList.toggle("on", !!broken || !!out);
  $("#viewPane").classList.toggle("stale", !!broken && !!model);   // the view grays and says it is showing the last good model
  bar.innerHTML = broken ? `<b>Rebuild error${broken.line ? " · line " + broken.line : ""}:</b> ${esc(broken.message)} <span>· showing the last model that rebuilt</span>`
    : out ? `<b>Left out${out.line ? " · line " + out.line : ""}:</b> ${esc(out.code + ": " + out.warn)} <span>· ${left.length > 1 ? `and ${left.length - 1} more; ` : ""}the rest of the model is built</span>` : "";
  status();
}
function status() {
  $("#doc").title = doc && doc.title || "";
  $("#emptyHint").hidden = !(model && !model.parts.length && !broken && !doc.tour);
  { const edited = !!doc && !doc.tour && typeof doc.code === "string" && editor.code !== doc.code; $("#bRevert").classList.toggle("edited", edited); $("#bMore").classList.toggle("edited", edited); const r = document.querySelector('#moreMenu [data-for="bRevert"]'); if (r) r.classList.toggle("edited", edited); }
  document.title = `${broken ? "✕ " : ""}${doc && doc.title ? doc.title.replace(/^Demo: /, "").replace(/\s*\(.*\)$/, "") + " · " : ""}Xtrůd`;
  const st = $("#status"); st.className = broken ? "bad" : rollback < Infinity ? "past" : "";
  $("#statusText").textContent = broken ? "rebuild error" : harbour && doc.reference ? (doc.r?"SITE reference":"Harbour portfolio") : rollback < Infinity ? "rolled back" : model ? "live" : "loading";
}

// what the viewport shows: an assembly's components where its mates put them, or the parts side by side
// checks: a mark for each place one can stand, and a count that never folds "not checked" into "passed"
const CHECK_MARK = { "checked, passed": "✓", "checked, failed": "✕", "not checked": "○", "not applicable": "–", "analysis needed": "?", "analysis done": "◆", "analysis inconclusive": "≈" };
const checkCount = () => model && model.checks.length ? CHECK_STATUSES.map(st => [st, model.checks.filter(c => c.status === st).length]).filter(([, n]) => n).map(([st, n]) => `${n} ${st.replace(/^checked, /, "")}`).join(" · ") : "";
// what a part says it is: "V-102 · valve", and its specification as "rating 300 · size 4"
const whatIs = p => [p.tag, p.kind].filter(Boolean).join(" · ");
const specOf = s => s ? Object.entries(s).map(([k, v]) => `${k} ${typeof v === "number" ? fmt(v, 2) : v}`).join(" · ") : "";
const turned = {};   // how far the model's motion has really turned each joint, before it is brought back between its limits
// joints geared to others take their driver's value times the ratio, counted from where each was written
function geared() {
  const asm = model.assembly; if (!asm || !asm.gearings || !asm.gearings.length) return jointValues;
  const first = n => asm.mates.find(m => m.name === n).dofs[0], now = n => { const d = first(n), v = jointValues[n] && jointValues[n][d.key]; return v === undefined ? d.value : v; };
  for (const g of asm.gearings) {
    // a driver free to turn all the way round is followed by how far it has really turned, not by where that lands between -180 and 180
    const d = first(g.follower), from = first(g.driver), shown = now(g.driver), far = turned[g.driver], real = far !== undefined && Math.abs((((far - shown) % 360) + 540) % 360 - 180) < 1e-6 ? far : shown;
    let v = d.value + (real - from.value) * g.ratio; if (d.unit === "°" && d.max - d.min >= 360) v = ((v - d.min) % 360 + 360) % 360 + d.min; (jointValues[g.follower] = jointValues[g.follower] || {})[d.key] = v;
  }
  return jointValues;
}
function bodies() {
  if (model.assembly) {
    solved = solveAssembly(model.assembly, geared());
    return model.assembly.comps.map(c => { const p = model.parts[model.partOf.get(c.part)]; return { key: "c:" + c.name, comp: c, partIndex: p.index, mesh: p.mesh, color: colorOf(p), place: solved.place.get(c) }; });
  }
  solved = null; let x = 0;
  return model.parts.map((p, i) => {
    const b = p.bbox, dx = i === 0 || !b ? 0 : x - b.min[0];
    if (b) x = (i === 0 ? b.max[0] : x + b.max[0] - b.min[0]) + 30;
    return { key: "p:" + i, partIndex: i, mesh: p.mesh, color: colorOf(p), place: mat.move([dx, 0, 0]) };
  });
}
const PALETTE = ["#b7c2cf", "#d6a25a", "#9fb4c8", "#c98a7a"];
// a part's colour: the one picked with the sliders for this model, else the one in its code, else the palette's
const pickedColors = () => store.get("pide.colors." + doc.id, {});
const colorOf = p => pickedColors()[p.name] || p.color || PALETTE[p.index % PALETTE.length];
let shown = [];
function show() {
  shown = bodies();
  view.setModelLight(gisLight() || model.light); view.setBodies(shown); view.setLabels(model.labels); gisAfterBuild(); explode(); massReadout(); applyVis();
  ghosts(); tree(); reselect(); statusBar(); status(); if (!$("#look").hidden) lookParts(); estimatePanel();
  if (motions().length && (clock.playing || clock.time > 0)) setTime(clock.time); else timeline();
  schedule(); checkRequirements();
  $("#vPlay").hidden = !(model.assembly && (events().length || motions().length));
  // a model with things to click or keys to press says so on its Play button, until Play has been tried once here
  const tries = events().length; $("#vPlay").classList.toggle("invite", !!tries && !playing && !store.get("pide.played." + doc.id, false)); $("#vPlay").dataset.tries = tries || "";
  $("#vPlay").title = tries ? `Play: ${tries} thing${tries === 1 ? "" : "s"} to click or press in this model (P; Esc stops)` : "Play: watch the model's own motion (P; Esc stops)"; if (playing && $("#vPlay").hidden) playMode(false); else if (playing) { playNote(); view.setPlayable(clickables(), playLabels()); }
}
function moveJoints() {
  if (!model || !model.assembly) return;
  solved = solveAssembly(model.assembly, geared());
  for (const b of shown) { b.place = solved.place.get(b.comp); view.place(b.key, b.place); }
  explode();
  for (const m of model.assembly.mates) for (const d of m.dofs) {
    const v = solved.values[m.name][d.key], el = document.querySelector(`[data-joint="${m.name}.${d.key}"]`);
    if (el) { if (+el.value !== v && document.activeElement !== el) el.value = v; const out = el.parentElement.querySelector("output"); if (out) out.textContent = fmt(v, 1) + d.unit.trim(); }
  }
  ghosts(); reqSoon();
  if (selected && selected.startsWith("m:")) reselect();
}

// ===================================================================== requirements (requirements.js)
// What the model must meet, from the acts, codes and standards that govern it, against the model's own numbers and
// what the built model measures: the peak crew from the schedule, counts, footprints, clear gaps (as the joints stand
// now) and heights. Nothing is changed to meet one; the ones not met are flagged, lit in the view, and said.
let reqRows = [], reqT = 0, reqKey = "";
function peakWorkers() {
  if (!sched) return { value: null, why: "the model has no schedule" }; const use = new Map();
  for (const p of sched.rows) if (p.crew && p.crewSize) for (let d = p.start; d <= p.finish; d++) { if (workdays(d) === workdays(d - 1)) continue; use.set(d, (use.get(d) || 0) + p.crewSize); }
  // a schedule with no crew sizes says nothing about the crowd: not the same as nobody on site
  return use.size ? Math.max(...use.values()) : { value: null, why: "no activity in the schedule has a crew-size" };
}
const reqBoxes = names => (names || []).map(n => view.boxOf("c:" + n)).filter(b => b && !b.isEmpty());
const NOT_BUILT = { value: null, why: "what it measures isn't built yet, or is left out" };
// the clear gap between two sets of components, as their boxes stand now (joints and all): a box is never smaller than
// what it holds, so the gap read is never more than the true one, and a requirement it meets is met
function measureFor(m) {
  if (m.measure === "peak workers") return peakWorkers();
  if (m.measure === "count") return (m.of || []).length;
  const bs = reqBoxes(m.of); if (!bs.length) return NOT_BUILT;
  if (m.measure === "plan area") return bs.reduce((t, b) => t + (b.max.x - b.min.x) * (b.max.z - b.min.z), 0) / 1e6;
  if (m.measure === "top") return Math.max(...bs.map(b => b.max.y));
  if (m.measure === "gap") { const to = reqBoxes(m.to); if (!to.length) return NOT_BUILT; let g = Infinity;
    for (const a of bs) for (const b of to) { const dx = Math.max(0, a.min.x - b.max.x, b.min.x - a.max.x), dy = Math.max(0, a.min.y - b.max.y, b.min.y - a.max.y), dz = Math.max(0, a.min.z - b.max.z, b.min.z - a.max.z); g = Math.min(g, Math.hypot(dx, dy, dz)); }
    return g; }
  return { value: null, why: `"${m.measure}" isn't a measure Xtrůd takes` };
}
// a component as the model's code names it (lower, portables 2), not the engine's own name for it (Lower Office<1>)
const reqCode = n => { const c = model && model.assembly && model.assembly.comps.find(x => x.name === n); return c ? c.code || c.name : n; };
// ---- the site offices are a TaskIAP project too: what the model says now (each activity's dates, each requirement's
// result) is handed to CORE, which brings its records into line. Only the site offices, never a hidden frame.
let toTaskiapT = 0, toTaskiapKey = "";
function toTaskiap() { clearTimeout(toTaskiapT); toTaskiapT = setTimeout(() => {
  if (doc.id !== "compound" || /[?&]render\b/.test(location.search) || broken) return;
  let p = null; try { p = planPacket(); } catch (e) {} if (!p) return;
  const iso = isoOf;
  const out = { doc: "compound", acts: [], reqs: reqRows.filter(r => !r.parent).map(r => ({ id: r.id, status: r.status, said: r.said || "" })) };
  const key = JSON.stringify(out); if (key === toTaskiapKey) return; toTaskiapKey = key;
  store.set("taskiap.fromXtrud", { ...out, at: Date.now() }); }, 900); }
function checkRequirements(rebuilt = true) {
  if (view.scene) view.scene.updateMatrixWorld();   // the joints as they stand now, even before the view has drawn them
  reqRows = model && model.requirements && model.requirements.length ? judgeRequirements(model.requirements, measureFor) : [];
  for (const r of reqRows) r.appliesTo = r.applies.map(reqCode);
  toTaskiap();
  const S = reqSummary(reqRows), chip = $("#sbReqs");
  $("#vReqs").hidden = !reqRows.length; if (!reqRows.length && !$("#reqs").hidden) toggleReqs(false);
  if (chip) { chip.hidden = !reqRows.length; chip.className = S.notMet ? "bad" : S.open ? "open" : "good"; chip.textContent = S.notMet ? `✕ ${S.notMet} requirement${S.notMet === 1 ? "" : "s"} not met` : S.open ? `◇ ${S.open} requirement${S.open === 1 ? "" : "s"} open` : `✓ ${S.total === 1 ? "the requirement" : `all ${S.total} requirements`} met`; chip.title = `${S.met} met, ${S.notMet} not met, ${S.open} open, of ${S.total}: open the Requirements (R)`; chip.setAttribute("aria-label", `Requirements: ${S.met} met, ${S.notMet} not met, ${S.open} open, of ${S.total}. Open the Requirements panel`); }
  // the panel and the screen are drawn again only when something in them has changed: while the lift plays, the
  // numbers move every frame but a status hardly ever does, and a list rebuilt under the pointer loses its place
  const key = reqRows.map(r => [r.id, r.status, r.said, r.line].join("|")).join("\n");
  if (key === reqKey) { if (rebuilt && !$("#reqs").hidden) reqTint(); return; }   // a rebuild drew the bodies afresh, untinted
  reqKey = key;
  if (!$("#reqs").hidden) reqPanel(); if (screen === "reqs") renderScreen();
}
// soon, but at most every 120 ms: a joint moving every frame (the lift playing) still updates the clearance as it goes,
// where putting it off until the motion stops would show the boom's gap only once it had stopped
function reqSoon() { if (!model || !model.requirements || !model.requirements.length || reqT) return; reqT = setTimeout(() => { reqT = 0; checkRequirements(false); }, 120); }
const REQ_MARK = { met: "✓", "not met": "✕", open: "◇" };
// the components a requirement is about, copies made in a loop said once with their count: portables (4), not portables 1, portables 2, ...
const aboutList = names => { const n = new Map(); for (const x of names) { const k = x.replace(/ \d+$/, ""); n.set(k, (n.get(k) || 0) + 1); } return [...n].map(([k, c]) => c > 1 ? `${k} (${c})` : names.includes(k) ? k : names.find(x => x.startsWith(k + " "))); };
function reqLine(r, wide) {
  return `<div class="rq ${r.status.replace(" ", "")}${r.parent ? " parent" : ""}" data-req="${esc(r.name)}" tabindex="0" role="button" aria-label="${esc(`${r.id} ${r.status}: ${r.what}. ${r.said}`)}" title="${esc(r.source || "no source given")}${r.note ? " · " + esc(r.note) : ""}"><span class="rqm" aria-hidden="true">${REQ_MARK[r.status]}</span><span class="rqid">${esc(r.id)}</span><span class="rqw"><b>${esc(r.what)}</b><small>${esc(r.said)}${r.source ? ` · <i>${esc(r.source)}</i>` : ""}</small>${r.appliesTo && r.appliesTo.length ? `<span class="rqon">about ${esc(aboutList(r.appliesTo).length > 6 ? aboutList(r.appliesTo).slice(0, 6).join(", ") + ` and ${aboutList(r.appliesTo).length - 6} more` : aboutList(r.appliesTo).join(", "))}</span>` : ""}</span>${wide ? `<span class="rqv">${esc(r.verify)}</span>` : ""}</div>`;
}
const reqOpen = new Set();   // the panel's all-met groups someone has opened, kept open as it is drawn again
$("#reqBody").addEventListener("toggle", e => { const g = e.target.dataset && e.target.dataset.group; if (g) { if (e.target.open) reqOpen.add(g); else reqOpen.delete(g); } }, true);
function reqPanel() {
  const S = reqSummary(reqRows), groups = new Map(), keep = $("#reqBody").scrollTop;
  for (const r of reqRows) { if (r.parent) continue; const a = authorityOf(r.source); if (!groups.has(a)) groups.set(a, []); groups.get(a).push(r); }
  const order = r => r.status === "not met" ? 0 : r.status === "open" ? 1 : 2;
  $("#reqBody").innerHTML = `<div class="rqtiles" role="group" aria-label="Requirements by status"><span class="bad"><b>${S.notMet}</b>not met</span><span class="open"><b>${S.open}</b>open</span><span class="good"><b>${S.met}</b>met</span></div>
    <p class="muted small">Flagged, not fixed: the design stays as drawn until someone changes it. Click one (or Enter) for its line and what it is about.${S.untraced ? ` ${S.untraced} name${S.untraced === 1 ? "s" : ""} no source: say where ${S.untraced === 1 ? "it comes" : "they come"} from with source.` : ""} <a href="${harbour ? "../2/apps/requirements.html?project=harbour-island" : "../workspace/#/requirements"}" target="taskiap">In the TaskIAP CORE →</a></p>` +
    [...groups].sort((a, b) => Math.min(...a[1].map(order)) - Math.min(...b[1].map(order))).map(([a, rs]) => `<details class="rqg" data-group="${esc(a)}"${rs.some(r => r.status !== "met") || reqOpen.has(a) ? " open" : ""}><summary><h5>${esc(a)} <small>${rs.filter(r => r.status === "met").length} of ${rs.length} met</small></h5></summary>${rs.slice().sort((x, y) => order(x) - order(y)).map(r => reqLine(r)).join("")}</details>`).join("");
  $("#reqBody").scrollTop = keep;
  reqTint();
}
// what the failing ones are about, lit red in the view while the panel is open, with the selection kept as it was
function reqTint() {
  highlight(); if ($("#reqs").hidden) { view.render && view.render(); return; }
  for (const r of reqRows) if (r.status === "not met") for (const n of r.applies) if ("c:" + n !== selected) view.tintBody("c:" + n, 0xe03a3a);
  view.render && view.render();
}
function toggleReqs(open = $("#reqs").hidden) {
  if (open && !reqRows.length) return;
  if (open) { toggleLook(false); toggleInspect(false, false); if (!$("#plan").hidden) togglePlan(false); if (!$("#estimate").hidden) toggleEstimate(false); $("#history").hidden = true; }
  $("#reqs").hidden = !open; $("#vReqs").setAttribute("aria-expanded", open); if (open) reqPanel(); else reqTint(); inset();
}
$("#vReqs").onclick = () => toggleReqs();
$("#reqClose").onclick = () => toggleReqs(false);
$("#sbReqs").onclick = () => toggleReqs(true);
$("#sbPlan").onclick = () => { if (screen === "schedule") return; if (groupOf(screen).id !== "work") setScreen("schedule"); else toggleGantt(true); };
function openReq(r) { const x = reqRows.find(q => q.name === r.dataset.req); if (!x) return;
  if (screen === "reqs") setScreen("model");
  if (x.line) editor.goLine(x.line, false);
  setTimeout(() => { view.clearHighlight(); const keys = x.applies.map(n => "c:" + n).filter(k => view.bodies.some(b => b.key === k)); for (const k of keys) view.tintBody(k, x.status === "not met" ? 0xe03a3a : 0x2f9e5a); if (keys.length) view.zoomToKeys && view.zoomToKeys(keys);
    toast(`${x.id} ${x.status}: ${x.said}${keys.length ? ` (${x.appliesTo.join(", ")})` : x.applies.length ? " (what it names isn't shown)" : " (it names no component)"}`); }, 60); }
document.addEventListener("click", e => { const r = e.target.closest("[data-req]"); if (r) openReq(r); });
// and from the keyboard: each requirement is a button
document.addEventListener("keydown", e => { if (e.key !== "Enter" && e.key !== " ") return; const r = e.target.closest && e.target.closest("[data-req]"); if (!r) return; e.preventDefault(); openReq(r); });
// the traceability matrix as CSV: one row for each requirement and each need, with where it comes from, what it traces
// to, how it is verified, the numbers and the margin, the components by their names in the code, and its line. UTF-8
// with a byte-order mark and CRLF lines, so a spreadsheet opens it with its dashes and accents whole; text that a
// spreadsheet would take as a formula is kept as text.
function reqCSV() {
  const num = v => typeof v === "number" ? String(Math.round(v * 1e4) / 1e4) : typeof v === "boolean" ? (v ? "yes" : "no") : v;
  const q = v => { let t = String(v == null ? "" : num(v)); if (/^[=+@\t\r]/.test(t) || /^-[^\d.]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
  const head = ["id", "requirement", "kind", "source", "authority", "verification", "status", "need", "have", "unit", "at most", "margin", "basis", "traces to", "applies to", "said", "note", "line"];
  return "﻿" + [head.join(","), ...reqRows.map(r => [r.id, r.what, r.parent ? "need" : "requirement", r.source, authorityOf(r.source), r.verify, r.status, r.need, r.have, r.unit, r.atMost ? "yes" : "", r.margin, r.basis, r.from, (r.appliesTo || r.applies).join("; "), r.said, r.note, r.line || ""].map(q).join(","))].join("\r\n") + "\r\n";
}
$("#reqCSV").onclick = () => { save(new Blob([reqCSV()], { type: "text/csv;charset=utf-8" }), `${fileBase()}-requirements.csv`); toast(`Requirements saved as CSV: the traceability matrix, ${reqRows.length} rows`); };
// the Requirements screen: the traceability matrix, by the body it comes from, and the tree from needs down
function reqsScreen() {
  if (!reqRows.length) return `<h2>Requirements</h2><p class="empty">This model states no requirements. Write one in the assembly, below what it is about: <code>toilets : requirement ["R-1", "toilets for the crew", source : "O. Reg. 213/91 s.29", need : 3, have : 2, applies : [johns]]</code>. Each is weighed against the design and flagged when it isn't met; nothing in the design changes to meet it.</p>`;
  const S = reqSummary(reqRows), by = new Map();
  for (const r of reqRows) { if (r.parent) continue; const a = authorityOf(r.source); by.set(a, [...(by.get(a) || []), r]); }
  const roots = reqRows.filter(r => !r.from || !reqRows.some(p => p.id === r.from)), kids = id => reqRows.filter(r => r.from === id && r.id !== id);
  const tree = (r, d = 0, seen = new Set()) => seen.has(r) ? "" : (seen.add(r), `<div style="margin-left:${d * 22}px">${reqLine(r, true)}</div>` + kids(r.id).map(c => tree(c, d + 1, seen)).join(""));
  const srcs = [...by].sort((a, b) => b[1].length - a[1].length), cell = t => ({ html: esc(t) }), id = t => ({ html: `<span style="white-space:nowrap">${esc(t)}</span>` }), amount = (v, r) => v == null ? "—" : reqFmt(v) + (r.unit ? " " + r.unit : "");
  return `<h2>Requirements</h2><p class="sub">${S.total} requirements from ${by.size} source${by.size === 1 ? "" : "s"} · ${S.notMet} not met · ${S.open} open · ${S.met} met${S.notApplicable ? ` (${S.notApplicable} not applicable)` : ""}. The design isn't changed to meet them; each one not met is flagged for a person to decide.</p>
    <div class="tiles">${drillTile("notmet", "Not met", String(S.notMet), S.failing.map(r => r.id).join(", ") || "none")}${drillTile("open", "Open", String(S.open), "analysis or inspection still to do")}${drillTile("tree", "Met", String(S.met), `of ${S.total}`)}</div>
    ${card("By source", `<div class="rqbars">${srcs.map(([a, rs]) => { const n = st => rs.filter(r => r.status === st).length, w = st => (n(st) / rs.length * 100).toFixed(2);
      return `<div class="rqbar" data-drill="src-${esc(a)}" role="button" tabindex="0" title="Its requirements"><span class="rqbl">${esc(a)}</span><span class="rqbt" role="img" aria-label="${esc(a)}: ${n("met")} met, ${n("open")} open, ${n("not met")} not met">${["not met", "open", "met"].filter(st => n(st)).map(st => `<i class="${st.replace(" ", "")}" style="width:${w(st)}%" title="${n(st)} ${st}"></i>`).join("")}</span><span class="rqbn">${n("met")} of ${rs.length} met${n("not met") ? ` · <b>${n("not met")} not met</b>` : ""}</span></div>`; }).join("")}<p class="rqkey"><i class="notmet"></i>not met <i class="open"></i>open <i class="met"></i>met</p></div>` +
      // a source opens to its requirements, and each requirement to what it is about (click one: the view goes there)
      srcs.map(([a, rs]) => drill("src-" + a, a, `${rs.length} requirement${rs.length === 1 ? "" : "s"}: ${["not met", "open", "met"].map(st => [st, rs.filter(r => r.status === st).length]).filter(([, k]) => k).map(([st, k]) => `${k} ${st}`).join(", ")}`, rs.map(r => reqLine(r, true)).join(""))).join(""), "Each act, code and standard, and where the design stands against it. Click one for its requirements, and a requirement to see what it is about.")}
    ${drill("notmet", "Not met", S.notMet ? S.failing.map(r => r.id).join(", ") : "none", S.notMet ? S.failing.map(r => reqLine(r, true)).join("") : "<p>Every requirement with numbers to meet is met.</p>")}
    ${drill("open", "Open", S.open ? reqRows.filter(r => !r.parent && r.status === "open").map(r => r.id).join(", ") : "none", reqRows.filter(r => !r.parent && r.status === "open").map(r => reqLine(r, true)).join("") || "<p>Nothing open.</p>")}
    ${drill("tree", "From needs to requirements", `${roots.length} need${roots.length === 1 ? "" : "s"} at the top`, `<div class="rqtree">${roots.map(r => tree(r)).join("")}</div>`, "Each requirement traces to the need it serves (from). A need is met only when everything beneath it is.")}
    ${drill("matrix", "Traceability matrix", `${S.total} rows: source, verification, need, have, margin, status and what each is about`, table(["Id", "Requirement", "Source", "Verified by", "Need", "Have", "Margin", "Status", "Applies to"], reqRows.filter(r => !r.parent).map(r => [id(r.id), cell(r.what), cell(r.source || "—"), r.verify, amount(r.need, r), amount(r.have, r), { html: `<span style="display:block;text-align:right;white-space:nowrap">${marginText(r)}</span>` }, { html: r.status === "not met" ? "<b>not met</b>" : esc(r.status) }, cell((r.appliesTo || r.applies).join(", ") || "—")])), "Margin: how far the design is past what is needed (+) or short of it (−), in the requirement's own unit. Save it all as CSV from the Requirements panel.")}`;
}
// ===================================================================== values at the ends of lines
// a worked-out value, short enough for a line end: points and short lists of numbers, rounded, and text; shapes and
// planes say what they are
function valueText(v) {
  const S = window.Sprout3; if (!S || v === undefined || v === null) return "";
  if (typeof v === "string") return JSON.stringify(v.length > 30 ? v.slice(0, 29) + "…" : v);
  if (typeof v === "boolean") return String(v);
  if (!S.isCell(v)) return "";
  const field = k => { try { const x = v.field(k); return x === S.UNSET ? undefined : x; } catch (e) { return undefined; } };
  if (field("pieces") !== undefined) { const n = S.partsOf(field("pieces")).length; return `a shape of ${n} outline${n === 1 ? "" : "s"}`; }
  if (field("plane") !== undefined) return `the ${field("plane") === "right" ? "side" : field("plane")} plane${field("offset") ? " + " + fmt(field("offset"), 1) : ""}`;
  const parts = S.partsOf(v);
  if (S.fieldsOf(v).size === 0 && parts.length && parts.length <= 4 && parts.every(x => typeof x === "number")) return "[" + parts.map(x => fmt(x, 1)).join(", ") + "]";
  if (S.fieldsOf(v).size === 0 && parts.length) return `a list of ${parts.length}`;
  return "";
}
function ghosts() {
  if (!model) return;
  const out = new Map();
  for (const [line, texts] of model.lineNotes) out.set(line, { text: texts.join(" · ") });
  for (const f of model.features) if (f.warn && f.line) out.set(f.line, { text: "⚠ " + f.name + ": " + f.warn, kind: "warn" });
  for (const f of model.features) if (f.rolled && f.line) out.set(f.line, { text: f.name + " · rolled back", kind: "rolled" });
  if (solved) for (const m of model.assembly.mates) if (m.dofs.length) out.set(m.line, { text: `${m.name} · ${m.dofs.map(d => fmt(solved.values[m.name][d.key], 1) + d.unit).join(", ")}`, kind: "live" });
  // a mate the others leave no room for (the status bar's Over Defined) is marked on its own line, so it can be found
  if (solved) for (const name of solved.clash) { const m = model.assembly.mates.find(x => x.name === name); if (m && m.line) out.set(m.line, { text: `✕ ${m.code || m.name}: can't be met, the mates above already place ${m.b.comp.name}`, kind: "warn" }); }
  for (const c of model.checks) if (c.line && !c.joint) out.set(c.line, { text: `${CHECK_MARK[c.status]} ${c.status}`, kind: c.status === "checked, failed" ? "warn" : undefined });
  for (const c of model.checks) if (c.line && c.joint && c.status === "checked, failed") out.set(c.line, { text: `✕ ${c.what}`, kind: "warn" });
  for (const n of model.names) {
    const v = model.values[n.name];
    if (out.has(n.line)) continue;
    if (typeof v === "number") out.set(n.line, { text: "= " + fmt(v, 3) });
    else { const shown = valueText(v); if (shown) out.set(n.line, { text: "= " + shown }); }
  }
  // a profile's rules: one that cannot be met is marked on its line, one that adds nothing is hinted
  for (const f of model.features) for (const r of f.rules || []) {
    if (r.state === "unmet") out.set(r.line, { text: `✕ ${r.code ? r.code + ": " : ""}${r.text} cannot be met with the others`, kind: "warn" });
    else if (r.state === "spare" && !(out.get(r.line) || {}).kind) out.set(r.line, { text: `? ${r.code ? r.code + ": " : ""}${r.text} adds nothing, the others already say it`, kind: "hint" });
  }
  // hints: things that are probably not meant (a part nobody adds, a pattern of one), said quietly at the line's end
  for (const h of model.hints) { const was = out.get(h.line); out.set(h.line, { text: "? " + h.text, kind: was && was.kind === "warn" ? "warn" : "hint" }); }
  for (const [, g] of out) if (g.text.length > 64) { g.full = g.text; g.text = g.text.slice(0, 63) + "…"; }   // the whole of it on hover
  editor.setGhosts(out);
}

// ===================================================================== the FeatureManager tree
let items = new Map();
function tree() { const t = performance.now(); try { treeNow(); } finally { perfLast.tree = performance.now() - t; } }
function treeNow() {
  items = new Map();
  const add = (key, item) => { items.set(key, item); return key; };
  const row = (key, ic, label, opts = {}) => {
    const it = items.get(key) || {}, cls = ["row", opts.cls || "", selected === key ? "sel" : "", it.rec && it.rec.rolled ? "rolled" : "", it.rec && it.rec.warn ? "warned" : ""].join(" ");
    const kids = opts.kids, open = kids && isOpen(key);
    return `<div class="node${open ? " open" : ""}" role="treeitem"${kids ? ` aria-expanded="${open}"` : ""}><div class="${cls}" data-key="${esc(key)}"${it.rec ? ` data-fid="${it.rec.id}"` : ""} title="${esc(opts.title || label.replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, " ").trim())}">` +
      `<span class="tw">${kids ? (open ? "▾" : "▸") : ""}</span><span class="ic ic-${ic}">${icon(ic)}</span><span class="lb">${label}</span>${it.rec && it.rec.warn ? `<span class="wi" title="${esc(it.rec.warn)}">${ICONS.warn}</span>` : ""}${opts.after || ""}</div>` +
      (kids ? `<div class="kids">${kids}</div>` : "") + `</div>`;
  };
  const featureCache = new Map(), featureRows = p => featureCache.has(p) ? featureCache.get(p) : featureCache.set(p, featureRowsOf(p)).get(p), featureRowsOf = p => p.features.filter(f => f.kind !== "Sketch" || !f.usedBy).map(f => {
    const key = add("f:" + p.name + "/" + f.name, { rec: f, part: p, line: f.line }), sk = f.sketchRec;
    let kids = "";
    if (sk) kids = row(add("f:" + p.name + "/" + sk.name, { rec: sk, part: p, line: sk.line }), "sketch", (sk.status && sk.status !== "Fully Defined" ? "(-) " : "") + esc(sk.name) + (sk.points && sk.points.length ? ` <small>${sk.status === "Over Defined" ? "over defined" : sk.free ? sk.free + " free" : "fully defined"}</small>` : ""));
    return row(key, f.icon, f.code ? `${esc(f.code)} <small>${esc(f.name)}</small>` : esc(f.name), { kids, title: f.info });
  }).join("") + Object.values(p.connectors).map(c => row(add("k:" + p.name + "/" + c.name, { conn: c, part: p, line: c.line }), "connector", esc(c.name), { cls: "conn" })).join("");
  const sketchesOutside = model.features.filter(f => f.kind === "Sketch" && !f.part && !f.usedBy).map(f => row(add("f:/" + f.name, { rec: f, line: f.line }), "sketch", esc(f.name))).join("");
  const nums = model.names.filter(n => typeof model.values[n.name] === "number");
  const vars = nums.map(n => row(add("v:" + n.name, { line: n.line }), "vars", `<span class="var">${esc(n.name)}</span> = ${fmt(model.values[n.name], 3)}`, { cls: "var" })).join("");
  const planes = ["Front", "Top", "Right"].map(n => row(add("pl:" + n, { plane: n }), "plane", n + " Plane")).join("") + row(add("origin", {}), "origin", "Origin");
  let body = "", rootLabel, rootIcon, rootNote = "";
  // library copies from an older revision, flagged where the part shows (BASIS: loud, never updated by itself)
  const oldLines = new Set(libraryCopies(editor.code).filter(c => c.superseded).map(c => c.line));
  const flag = p => p && oldLines.has(p.line) ? ` <small class="is old" title="A library copy from an older revision: Library parts… shows the difference">⚑ superseded</small>` : "";
  if (model.assembly) {
    const asm = model.assembly; rootLabel = asm.name; rootIcon = "assembly"; rootNote = `${asm.comps.length} component${asm.comps.length === 1 ? "" : "s"}`;
    body = asm.comps.map(c => {
      const p = model.parts[model.partOf.get(c.part)], how = solved && solved.how.get(c);
      const key = add("c:" + c.name, { comp: c, part: p, line: c.line });
      const fr = featureRows(p);   // built once a part (it registers the rows), drawn only under an open component
      return row(key, "part", `${how === "fixed" ? `<span title="Fixed: held where it is">(f)</span>` : how === "floating" ? `<span title="Floating: no mate holds it yet">(-)</span>` : ""} ${c.code ? `${esc(c.code)} <small>${esc(c.code ? c.name : "")}</small>` : esc(c.name)}${whatIs(p) ? ` <small class="is">${esc(whatIs(p))}</small>` : ""}${flag(p)}`, { kids: isOpen(key) ? fr || " " : " " });
    }).join("");
    const mates = asm.mates.map(m => {
      const key = add("m:" + m.name, { mate: m, line: m.line });
      const who = m.kind === "Fixed" ? m.a.name : `${m.a.comp.name}, ${m.b.comp.name}`;
      const sliders = m.dofs.map(d => jointSlider(m, d)).join("");
      const anim = m.dofs.length ? `<button class="play${animating === m.name ? " on" : ""}" data-animate="${m.name}" title="Animate ${m.name} between its limits">${animating === m.name ? "■" : "▶"}</button>` : "";
      return row(key, m.kind.toLowerCase(), `${esc(m.code || m.name)} <small>${m.code ? esc(m.name) + " · " : ""}(${esc(who)})</small>`, { after: anim, cls: m.dofs.length ? "mate moving" : "mate" }) + (sliders ? `<div class="joints">${sliders}</div>` : "");
    }).join("");
    body += row(add("mates", { line: asm.line }), "mates", "Mates", { kids: mates || `<div class="empty">no mates yet</div>` });
  } else {
    rootLabel = model.parts.length === 1 ? model.parts[0].name : model.parts.length ? "Parts" : "Model"; rootIcon = "part";
    body = model.parts.length === 1 ? featureRows(model.parts[0]) : model.parts.map(p => row(add("p:" + p.index, { part: p, line: p.line }), "part", esc(p.name) + (whatIs(p) ? ` <small class="is">${esc(whatIs(p))}</small>` : ""), { kids: featureRows(p) || " " })).join("");
  }
  // the checks, each with where it stands; the folder's own line counts them without folding any into "passed"
  if (model.checks.length) body += row(add("checks", { line: model.checks[0].line }), "check", `Checks <small>${esc(checkCount())}</small>`, { kids:
    model.checks.map((c, i) => row(add("q:" + i, { check: c, line: c.line }), "check", `<span class="mark">${CHECK_MARK[c.status]}</span> ${esc(c.name)} <small>${esc(c.what)} · ${esc(c.status)}</small>`, { cls: "check" + (c.status === "checked, failed" ? " failed" : ""), title: `${c.what}: ${c.status}` })).join("") });
  const vps = (model.viewpoints || []).map(v => row(add("vp:" + v.name, { line: v.line, viewpoint: v }), "camera", `${esc(v.title)}${v.note ? ` <small>${esc(v.note)}</small>` : ""}`, { cls: "vp", title: "Go to this viewpoint" })).join("");
  const html = row(add("root", { line: 1 }), rootIcon, `<b>${esc(rootLabel)}</b>${rootNote ? ` <small>${rootNote}</small>` : ""}`, { cls: "root", kids: fileRows(add, row) + (vps ? row(add("viewpoints", { line: model.viewpoints[0].line }), "camera", `Viewpoints <small>${model.viewpoints.length}</small>`, { kids: vps }) : "") +
    (vars ? row("vars", "vars", "Global Variables", { kids: vars }) : "") + planes + sketchesOutside + body });
  $("#treeIn").innerHTML = html;
  placeRollbar();
}
// The model's files, when it is a folder (§11: the tree is the file browser): folders by role, each file with its
// extension, and inside each file the cells it defines (cell glyph), so it is plain which things live on disk. Tapping a
// file or a cell goes to its line. Built from the text alone, so it is right even while the model doesn't build.
function modelOutline(code) {
  const lines = code.split("\n"), files = []; let f = null;
  lines.forEach((l, i) => {
    const m = FILE_LINE.exec(l); if (m) { f = { path: m[1], line: i + 1, cells: [] }; files.push(f); return; }
    const c = /^( {0,2})([\w-]+)\s*:\s*([\w-]+)?/.exec(l);
    if (c && !/^\s*--/.test(l)) (f ? f.cells : (files.orphan = files.orphan || [])).push({ name: c[2], kind: c[3] || "", line: i + 1, top: !c[1] });
  });
  return files;
}
const CELLS_SHOWN = 80;
function fileRows(add, row) {
  if (!isFolder(editor.code) && !otherFiles.length) return "";
  const files = modelOutline(editor.code), dirs = new Map();
  for (const f of files) { const d = f.path.includes("/") ? f.path.slice(0, f.path.lastIndexOf("/")) : ""; (dirs.get(d) || dirs.set(d, []).get(d)).push(f); }
  const fileRow = f => {
    const name = f.path.split("/").pop(), cells = f.cells.slice(0, CELLS_SHOWN).map(c => row(add("cell:" + f.path + "/" + c.name + ":" + c.line, { line: c.line }), "cell", `${esc(c.name)} <small>${esc(c.kind)}</small>`, { cls: "cell" })).join("") +
      (f.cells.length > CELLS_SHOWN ? `<div class="empty">and ${f.cells.length - CELLS_SHOWN} more: type a name above to go to it</div>` : "");
    return row(add("file:" + f.path, { line: f.line + 1 }), "file", `${esc(name.replace(/\.sp$/, ""))}<small class="ext">.sp</small> <small>${f.cells.length}</small>`, { cls: "file", kids: cells || `<div class="empty">no cells</div>`, title: f.path });
  };
  const others = otherFiles.map(o => {
    const c = outsideCells.find(x => x.path === o.path) || { name: cellName(o.path), loss: "", fields: [] };
    const kids = `<div class="loss" title="What this file can't do in Xtrůd">⚑ ${esc(c.loss)}</div>` +
      (c.fields.length ? `<div class="empty">${esc(c.name)} answers ${c.fields.slice(0, 8).map(esc).join(", ")}${c.fields.length > 8 ? "…" : ""}</div>` : "") +
      (c.convert ? `<button class="btn2 conv" data-convert="${esc(o.path)}">Convert to Sprout…</button>` : "");
    return row(add("file:" + o.path, {}), "file", `${esc(o.path.split("/").pop().replace(/\.[^.]+$/, ""))}<small class="ext">${esc((/\.[^.]+$/.exec(o.path) || [""])[0])}</small> <small>${esc(c.summary || "read-only")}</small>`, { cls: "file other", title: o.path, kids });
  });
  // outside files go in their folders beside the Sprout files
  for (const [i, o] of otherFiles.entries()) { const d = o.path.includes("/") ? o.path.slice(0, o.path.lastIndexOf("/")) : ""; (dirs.get(d) || dirs.set(d, []).get(d)).push({ other: others[i] }); }
  const one = f => f.other || fileRow(f), lineOf = fs => (fs.find(f => f.line) || {}).line;
  const body = [...dirs].map(([d, fs]) => d ? row(add("dir:" + d, lineOf(fs) ? { line: lineOf(fs) + 1 } : {}), "folder", `${esc(d)}/ <small>${fs.length}</small>`, { cls: "dir", kids: fs.map(one).join("") }) : fs.map(one).join("")).join("");
  const clash = fileClashes([...files.map(f => f.path), ...otherFiles.map(o => o.path)]);
  return row(add("files", { line: 1 }), "folder", `Files <small>${files.length + otherFiles.length}</small>`, { cls: "dir", kids: body }) +
    clash.map(c => `<div class="empty warn">${esc(c)}: a bare name could mean either</div>`).join("");
}
// type a name to jump to it: any name defined anywhere in the model, at any depth; a component is selected too
function jumpTo(name) {
  name = name.trim(); if (!name) return false;
  const lines = editor.code.split("\n"), re = new RegExp(`^\\s*${name.replace(/[^\w-]/g, "")}\\s*:`);
  const at = lines.findIndex(l => re.test(l)); if (at < 0) { toast(`Nothing called ${name} in this model`); return false; }
  const all = [...items].filter(([, it]) => it.line === at + 1), key = all.find(([k]) => !/^(cell|file|dir|files)/.test(k)) || all.find(([k]) => /^cell:/.test(k));
  if (key) select(key[0]); else editor.goLine(at + 1);
  return true;
}
$("#treeJump").addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.value.trim().startsWith(">")) {
    e.preventDefault(); const q = e.target.value.replace(/^>\s*/, "").toLowerCase(), c = COMMANDS().find(([n]) => n.toLowerCase() === q) || COMMANDS().find(([n]) => n.toLowerCase().includes(q));
    if (c) { e.target.value = ""; e.target.blur(); c[1](); } else toast(`No command called ${q}`); return;
  }
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); e.target.value = ""; e.target.blur(); view.clearHighlight(); reselect(); return; }
  if (e.key !== "Enter") return; e.preventDefault(); const q = e.target.value.trim();
  // a search set (kind:valve, tag:V-*, part:steel, area:CWA-1, or a name with *): every match lit up
  if (/[:*]/.test(q)) { const set = searchSet(q); if (!set || !set.size) { toast(`Nothing matches ${q}`); return; } view.clearHighlight(); for (const n of set) view.tintBody("c:" + n, 0x2b7de9); toast(`${set.size} component${set.size === 1 ? "" : "s"} match ${q}`); e.target.blur(); return; }
  if (jumpTo(q)) e.target.blur();
});
$("#treeJump").addEventListener("change", e => { if (e.target.value && /^[\w-]+$/.test(e.target.value)) jumpTo(e.target.value); });
// commands by name, for ">" in Go to a name (Ctrl+K): the panels and tools, as a palette
const COMMANDS = () => [
  ["Customize Xtrůd: buttons, screens, tools", () => openCustomize()], ["Set-up: simple", () => setUI(CU.PRESETS.simple, "Set-up: Simple")], ["Set-up: standard", () => setUI(CU.PRESETS.standard, "Set-up: Standard")], ["Set-up: everything", () => setUI(CU.PRESETS.everything, "Set-up: Everything")], ["Screen: design (code and model)", () => setScreen("work")], ["Screen: code only", () => setScreen("code")], ["Screen: model only", () => setScreen("model")], ["Screen: cost", () => setScreen("cost")], ["Screen: requirements", () => setScreen("reqs")], ["Requirements (R)", () => toggleReqs()], ["Screen: owners", () => setScreen("owners")], ["Screen: schedule", () => setScreen("schedule")], ["Screen: estimate", () => setScreen("estimate")], ["Screen: Monte Carlo", () => setScreen("montecarlo")], ["Screen: risk", () => setScreen("risk")], ["Screen: crews", () => setScreen("crews")], ["Screen: clashes", () => setScreen("clashes")], ["New project (QuickStart)", () => openQuickStart()], ["Plan it together (TaskIAP Interactive Planning)", () => openPlanRoom()], ["Open this project in TaskIAP (CORE)", () => window.open(harbour ? "../2/apps/atlas.html?project=harbour-island" : doc.id === "compound" ? "../workspace/?p=riverside-tower-site-offices#/home" : "../workspace/", "taskiap")], ["Remove this project from the list", () => removeProject()], ["Rename this project", () => renameProject()], ["Duplicate this project", () => duplicateProject()], ["Save this model's file (.sp)", () => saveSp()], ["planning sessions for this model", () => roomsFor()], ["Screen: site (GIS)", () => setScreen("site")], ["Screen: BIM", () => setScreen("bim")], ["Screen: owners", () => setScreen("owners")], ["Record a phase decision", () => recordDecision()], ["Export IFC4 (BIM)", () => bimExport.ifc()], ["Export GeoJSON footprints", () => bimExport.geojson()], ["Export KML for Google Earth", () => bimExport.kml()], ["Export COBie sheets", () => bimExport.cobie()],
  ["Estimate", () => toggleEstimate(true)], ["Gantt chart", () => toggleGantt(true)], ["Plan (build order on a day)", () => togglePlan(true)],
  ["Inspector", () => inspect(editor.wordAtCursor() || "3 * 4")], ["History", () => toggleHistory(true)], ["Library parts", () => toggleLibrary(true)], ["Site (map and sun)", () => toggleSite(true)],
  ["Performance report", () => perfDump()], ["Clash test", () => { toggleInspect(true); $("#clashBtn").onclick(); }], ["Walk in it", () => startWalk()],
  ["Drawing sheet", () => openDrawing()], ["Split into files", () => codeDo.split()], ["Join into one file", () => codeDo.join()], ["Rename a name", () => renameName()],
  ...Object.entries(MAKE).map(([k, c]) => [c.title, () => startBuild(k)]), ["Draw on a Face", () => drawMode(true)], ["Move Component", () => moveMode(true)], ["Help", () => help()],
];
$("#treeJump").addEventListener("input", e => {
  if (!e.target.value.startsWith(">")) return;
  $("#treeNames").innerHTML = COMMANDS().map(([n]) => `<option value="> ${esc(n)}">`).join("");
});
$("#treeJump").addEventListener("focus", () => {
  const names = [...new Set(editor.code.split("\n").map(l => (/^\s*([\w-]+)\s*:/.exec(l) || [])[1]).filter(Boolean))];
  $("#treeNames").innerHTML = names.slice(0, 3000).map(n => `<option value="${esc(n)}">`).join("");
});
// a joint's value as a slider under its mate in the tree
function jointSlider(m, d) {
  const v = solved ? solved.values[m.name][d.key] : d.value, step = d.unit === "°" ? 1 : 0.5;
  return `<label class="joint"><span>${d.key}</span>` +
    `<input type="range" min="${d.min}" max="${d.max}" step="${step}" value="${v}" data-joint="${m.name}.${d.key}" aria-label="${m.name} ${d.key}">` +
    `<output>${fmt(v, 1)}${d.unit.trim()}</output></label>`;
}
// the rollback bar: features below it are suppressed, as if the code stopped there
function placeRollbar() {
  const bar = document.createElement("div");
  bar.className = "rollbar"; bar.tabIndex = 0;
  bar.title = "Rollback bar: drag up to see the model as it was before the features below (arrow keys too)";
  const rows = [...$("#treeIn").querySelectorAll(".row[data-fid]")];
  const total = model.features.length, upto = Math.min(rollback, total);
  const after = rows.filter(r => +r.dataset.fid < upto).pop();
  if (after) after.parentElement.after(bar); else $("#treeIn").appendChild(bar);
  bar.addEventListener("pointerdown", e => {
    e.preventDefault(); bar.classList.add("drag"); addEventListener("pointermove", rollMove);
    addEventListener("pointerup", () => { removeEventListener("pointermove", rollMove); bar.classList.remove("drag"); }, { once: true });
  });
  // arrow keys move it one feature at a time
  bar.addEventListener("keydown", e => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const ids = rows.map(r => +r.dataset.fid).sort((a, b) => a - b), at = ids.filter(x => x < Math.min(rollback, total)).length;
    const next = e.key === "ArrowUp" ? Math.max(0, at - 1) : at + 1;
    setRollback(next >= ids.length ? Infinity : ids[next]);
    setTimeout(() => $(".rollbar") && $(".rollbar").focus());
  });
  bar.addEventListener("dblclick", () => setRollback(Infinity));
}
function rollMove(e) {
  const rows = [...$("#treeIn").querySelectorAll(".row[data-fid]")];
  let best = null; for (const r of rows) { const b = r.getBoundingClientRect(); if (e.clientY >= b.top - 2) best = [r, e.clientY > b.top + b.height / 2]; }
  if (!best) return;
  const id = +best[0].dataset.fid + (best[1] ? 1 : 0), last = Math.max(...rows.map(r => +r.dataset.fid));
  setRollback(id > last ? Infinity : id);
}
function setRollback(n) { if (n === rollback) return; rollback = n; rebuild(); }
$("#treeIn").addEventListener("click", e => {
  const conv = e.target.closest("[data-convert]"); if (conv) { convertOther(conv.dataset.convert); return; }
  const tw = e.target.closest(".tw"), r = e.target.closest(".row"), play = e.target.closest("[data-animate]");
  if (play) { animate(play.dataset.animate); return; }
  if (e.target.closest(".joints")) return;
  if (!r) return;
  if (tw && tw.textContent) { toggleOpen(r.dataset.key); return; }
  if (phone() && !r.querySelector(".tw").textContent) setTimeout(() => { document.body.classList.remove("treeOpen"); inset(); }, 250);
  const vpIt = items.get(r.dataset.key); if (vpIt && vpIt.viewpoint) { view.goViewpoint(vpIt.viewpoint); if (vpIt.viewpoint.note) toast(`${vpIt.viewpoint.title}: ${vpIt.viewpoint.note}`); }
  select(r.dataset.key);
});
$("#treeIn").addEventListener("mouseover", e => { const r = e.target.closest(".row"), it = r && items.get(r.dataset.key); if (it && it.comp && r.dataset.key !== treeHover) { treeHover = r.dataset.key; view.clearHighlight(); reselect(); view.tintBody(r.dataset.key, 0x5aa9e6); } });
$("#treeIn").addEventListener("mouseleave", () => { if (treeHover) { treeHover = null; view.clearHighlight(); reselect(); } });
let treeHover = null;
$("#treeIn").addEventListener("dblclick", e => { const r = e.target.closest(".row"); if (!r) return; const it = items.get(r.dataset.key); if (it && it.comp) { view.zoomTo(r.dataset.key); return; } if (it && it.rec && it.line && readFeature(editor.code.split("\n")[it.line - 1] || "")) { editFeature(it.line); return; } if (r.querySelector(".tw").textContent) toggleOpen(r.dataset.key); });
function toggleOpen(key) {
  if (shutFirst(key)) { opened.has(key) ? opened.delete(key) : opened.add(key); store.set("pide.opened", [...opened]); }
  else { closed.has(key) ? closed.delete(key) : closed.add(key); store.set("pide.closed", [...closed]); }
  tree();
}
$("#treeIn").addEventListener("input", e => {
  const j = e.target.dataset.joint; if (!j) return;
  const [name, key] = j.split("."); (jointValues[name] = jointValues[name] || {})[key] = +e.target.value;
  if (animating === name) animate(null);
  moveJoints();
});
// the tree from the keyboard (once a row is selected and the pointer is over the tree, or the tree has focus): up and
// down move between the rows in sight, left shuts a row (or goes to its parent), right opens it, Enter edits a feature
$("#treeIn").tabIndex = 0;
$("#treeIn").addEventListener("keydown", e => {
  if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", "Home", "End", "F2"].includes(e.key)) return;
  const rows = [...$("#treeIn").querySelectorAll(".row")].filter(r => r.offsetParent), at = rows.findIndex(r => r.dataset.key === selected); e.preventDefault();
  // Home and End go to the first and last rows; F2 renames what is selected, everywhere it is used (as in a file browser)
  if (e.key === "Home" || e.key === "End") { const r = rows[e.key === "Home" ? 0 : rows.length - 1]; if (r) select(r.dataset.key); return; }
  if (e.key === "F2") { const it = selected && items.get(selected), l = it && it.line && editor.code.split("\n")[it.line - 1], n = l && (/^\s*([\w-]+)\s*:/.exec(l) || [])[1]; if (n) renameName(n); else toast("Select a feature, a part or a component to rename"); return; }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { const r = rows[Math.max(0, Math.min(rows.length - 1, (at < 0 ? -1 : at) + (e.key === "ArrowDown" ? 1 : -1)))]; if (r) select(r.dataset.key); return; }
  const r = rows[at]; if (!r) return; const node = r.parentElement, twisty = r.querySelector(".tw").textContent;
  if (e.key === "ArrowRight" && twisty && !node.classList.contains("open")) toggleOpen(r.dataset.key);
  else if (e.key === "ArrowLeft") { if (twisty && node.classList.contains("open")) toggleOpen(r.dataset.key); else { const up = node.parentElement && node.parentElement.closest(".node"); if (up) select(up.firstElementChild.dataset.key); } }
  else if (e.key === "Enter") { const it = items.get(r.dataset.key); if (it && it.line && readFeature(editor.code.split("\n")[it.line - 1] || "")) editFeature(it.line); else if (it && it.comp) view.zoomTo(r.dataset.key); }
});
$("#treeCollapse").onclick = () => { for (const k of items.keys()) if (k !== "root") closed.add(k); opened.clear(); store.set("pide.closed", [...closed]); store.set("pide.opened", []); tree(); };
function markTreeLine(line) {
  for (const el of document.querySelectorAll("#treeIn .hit")) el.classList.remove("hit");
  for (const [k, it] of items) if (it.line === line) { const el = document.querySelector(`#treeIn .row[data-key="${CSS.escape(k)}"]`); if (el) el.classList.add("hit"); }
}

// ===================================================================== selection: one thing, in the tree, the code and the viewport
function select(key, quiet) {
  selected = key && items.has(key) ? key : null;
  for (const el of document.querySelectorAll("#treeIn .row.sel")) { el.classList.remove("sel"); el.parentElement.removeAttribute("aria-selected"); }
  let el = selected && document.querySelector(`#treeIn .row[data-key="${CSS.escape(selected)}"]`);
  if (selected && !el) {
    const it = items.get(selected), owner = it && it.part && [...items].find(([k, x]) => /^c:/.test(k) && x.part === it.part);
    if (owner) { opened.add(owner[0]); closed.delete(owner[0]); tree(); el = document.querySelector(`#treeIn .row[data-key="${CSS.escape(selected)}"]`); }
  }
  if (el) {
    el.classList.add("sel"); el.parentElement.setAttribute("aria-selected", "true");   // a screen reader hears which row is chosen
    // open every folder above it
    for (let p = el.parentElement; p && p.id !== "treeIn"; p = p.parentElement) if (p.classList.contains("node") && !p.classList.contains("open")) { const k = p.firstChild.dataset.key; closed.delete(k); if (shutFirst(k)) opened.add(k); p.classList.add("open"); }
    if (!quiet) { const joints = el.parentElement.nextElementSibling; (joints && joints.classList.contains("joints") ? joints : el).scrollIntoView({ block: "nearest" }); }
  }
  highlight();
  const it = selected && items.get(selected);
  editor.select(it && it.line ? it.line : 0, !quiet);
  statusBar();
}
// hovering a line of code: what that line made is outlined in the view (a feature's own geometry on every copy of its
// part, or a whole component), and the selection comes back when the pointer moves on
let codeHover = 0;
function hoverCode(n) {
  if (n === codeHover || !model) return; codeHover = n;
  view.clearHighlight(); reselect();
  if (!n) return;
  const f = model.features.find(x => x.line === n && x.toolMesh && x.kind !== "Sketch");
  if (f && f.part) { const p = model.parts[model.partOf.get(f.part)]; if (p) for (const b of bodiesOf(p)) view.showTool(f.toolMesh, b.place, f.op); return; }
  const c = model.assembly && model.assembly.comps.find(x => x.line === n); if (c) { view.tintBody("c:" + c.name); return; }
  const p = model.parts.find(x => x.line === n); if (p) for (const b of bodiesOf(p)) view.tintBody(b.key);
}
function reselect() { if (selected && !items.has(selected)) selected = null; select(selected, true); }
function selectRec(rec, body) {
  if (!rec) { if (body) select(body.comp ? "c:" + body.comp.name : model.parts.length > 1 ? "p:" + body.partIndex : "root"); return; }
  const key = [...items].find(([, it]) => it.rec === rec);
  select(key ? key[0] : null);
}
function selectLine(line) { const k = [...items].find(([, it]) => it.line === line && (it.rec || it.mate || it.comp || it.conn)) || [...items].find(([, it]) => it.line === line); if (k) select(k[0]); }
function selectByName(name) { const k = [...items].find(([key, it]) => (it.rec && it.rec.name === name) || (it.mate && it.mate.name === name) || (it.part && !it.rec && !it.conn && it.part.name === name) || key === name); select(k ? k[0] : null); return !!k; }
const bodiesOf = p => shown.filter(b => b.partIndex === p.index);
function highlight() {
  view.clearHighlight();
  const it = selected && items.get(selected); if (!it) { showFreeSketches(); return; }
  if (it.rec) {
    const r = it.rec, owners = it.part ? bodiesOf(it.part) : [{ place: mat.ident() }];
    for (const b of owners) {
      if (r.toolMesh) view.showTool(r.toolMesh, b.place, r.op);
      if (r.edges) view.showEdges(r.edges, b.place);
      const sk = r.kind === "Sketch" ? r : r.sketchRec ? r.sketchRec : null;
      if (sk && sk.wires) view.showSketch(sk, b.place, b === owners[0]);
      if (r.kind === "Sketch" && b === owners[0]) view.showPlane(planeAt(sk.planeFrame, b.place), planeSize());
    }
  } else if (it.comp) view.tintBody("c:" + it.comp.name);
  else if (it.part && it.conn) { for (const b of bodiesOf(it.part)) view.showAxis(mat.point(b.place, it.conn.at), mat.dir(b.place, it.conn.z)); }
  else if (it.part) for (const b of bodiesOf(it.part)) view.tintBody(b.key);
  else if (it.mate && solved) {
    const m = it.mate;
    if (m.kind === "Fixed") view.tintBody("c:" + m.a.name, 0x2f9b45);
    else { for (const side of [m.a, m.b]) { const p = solved.place.get(side.comp); view.showAxis(mat.point(p, side.c.at), mat.dir(p, side.c.z)); view.tintBody("c:" + side.comp.name); } }
  } else if (it.plane) { const p = { Front: { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, Top: { o: [0, 0, 0], u: [1, 0, 0], v: [0, 0, -1], n: [0, 1, 0] }, Right: { o: [0, 0, 0], u: [0, 0, -1], v: [0, 1, 0], n: [1, 0, 0] } }[it.plane]; view.showPlane(p, planeSize()); }
  showFreeSketches(it.rec);
}
// sketches no feature has used yet stay on show, as in any CAD tool
function showFreeSketches(except) {
  for (const f of model.features) if (f.kind === "Sketch" && !f.usedBy && !f.rolled && f !== except && f.wires) for (const b of f.part ? bodiesOf(f.part) : [{ place: mat.ident() }]) view.showSketch(f, b.place, false);
}
const planeAt = (pf, place) => ({ o: mat.point(place, pf.o), u: mat.dir(place, pf.u), v: mat.dir(place, pf.v), n: mat.dir(place, pf.n) });
const planeSize = () => Math.max(30, view.radius() * 0.85);

// ===================================================================== the status bar
// performance, where you can see it: the last rebuild's time and the view's frames a second, refreshed each second
let lastRebuildMs = 0;
function perfReadout() {
  const r = lastRebuildMs, el = $("#sbPerf"); if (!el) return;
  const kept = model && model.reused ? ` (${model.reused} of ${model.parts.length} parts kept)` : "";
  // frames a second only while the picture is moving (idle, it is drawn on demand and the number means nothing)
  const moving = view.tw || view.walk || view.driver || clock.playing || playing || animating;
  el.textContent = `rebuild ${r >= 1000 ? (r / 1000).toFixed(1) + " s" : Math.round(r) + " ms"}${kept}${moving && view.fps ? ` · ${Math.round(view.fps)} fps` : ""}`;
  el.style.color = r > 3000 ? "#d6372f" : "";
}
setInterval(perfReadout, 1000);
$("#sbPerf").addEventListener("click", () => { if (confirm("Measure this model now and save a performance report (Markdown, to read or hand to an assistant)?")) perfDump(); });
function statusBar() {
  if (!model) return;
  const it = selected && items.get(selected), total = model.parts.reduce((s, p) => s + p.volume, 0);
  // volumes as people say them: mm³ for small things, cm³, then m³ for buildings and plants
  const vol = v => v >= 1e9 ? fmt(v / 1e9, v >= 1e11 ? 0 : 2) + " m³" : v >= 1e4 ? fmt(v / 1e3, 1) + " cm³" : Math.round(v).toLocaleString("en-US") + " mm³";
  const size = b => b ? b.max.map((v, i) => fmt(v - b.min[i], 1)).join(" × ") + " mm" : "";
  $("#sbLeft").textContent = model.assembly ? "Editing Assembly: " + model.assembly.name : model.parts.length ? "Editing Part: " + (it && it.part ? it.part.name : model.parts[model.parts.length - 1].name) : "No parts yet";
  let mid = `${model.parts.length} part${model.parts.length === 1 ? "" : "s"} · ${vol(total)}`;
  if (it && it.rec) mid = `${it.rec.code ? it.rec.code + " · " : ""}${it.rec.name}${it.rec.info ? " · " + it.rec.info : ""}${it.rec.status ? " · " + it.rec.status : ""}${it.rec.warn ? ` · ${it.rec.failed ? "left out" : "⚠"}: ${it.rec.warn}` : ""}`;
  else if (it && it.comp && installedBy(it.comp.name)) mid = `${it.comp.code || it.comp.name} · ${it.part.name} · ${installedBy(it.comp.name)}`;
  else if (it && it.part) mid = `${it.part.name}${whatIs(it.part) ? " (" + whatIs(it.part) + ")" : ""}${it.part.spec ? " · " + specOf(it.part.spec) : ""} · volume ${vol(it.part.volume)} · area ${Math.round(it.part.area).toLocaleString("en-US")} mm² · box ${size(it.part.bbox)}`;
  else if (it && it.mate) mid = `${it.mate.name} · ${it.mate.kind} mate`;
  else if (it && it.check) mid = `${it.check.name} · ${it.check.what} · ${it.check.status}`;
  else {
    // a mass in one material means something for a part or a small machine, not for a house: shown up to a cubic metre,
    // or whenever a material has been chosen in Inspect
    if (total > 0 && (total < 1e9 || store.get("pide.material", null))) mid += ` · about ${massText(drawnMass())} in ${MATERIALS[material][0].toLowerCase()}`;
    // the estimate's total, and how far the last change moved it
    if (hasPrices()) {
      const e = estimateOf(model), was = statusBar.cost;
      if (!was || was.id !== doc.id) statusBar.cost = { id: doc.id, total: e.total, delta: 0 };
      else if (Math.abs(was.total - e.total) >= 0.5) statusBar.cost = { id: doc.id, total: e.total, delta: e.total - was.total };
      const d = statusBar.cost.delta; mid += ` · estimate ${money(e.total, e.currency)}${e.unpriced.length ? ` with ${e.unpriced.length} part${e.unpriced.length === 1 ? "" : "s"} not priced` : ""}${d ? ` (${d > 0 ? "+" : "−"}${money(Math.abs(d), e.currency)})` : ""}`;
    }
    if (model.checks.length) mid += ` · checks: ${checkCount()}`;
  }
  $("#sbMid").textContent = mid;
  const floating = solved && [...solved.how.values()].some(h => h === "floating"), clash = solved && solved.clash.length;
  const sk = it && it.rec && (it.rec.status || (it.rec.sketchRec && it.rec.sketchRec.status));
  $("#sbRight").innerHTML = `${clash ? `<b class="bad">Over Defined</b>` : floating ? "Under Defined" : sk ? esc(sk) : "Fully Defined"}<span title="Units: millimetres, grams and seconds (SolidWorks calls this MMGS)">mm · g · s</span>`;
}

// ===================================================================== joints in motion
let animT0 = 0;
function animate(name) {
  animating = animating === name ? null : name; animT0 = performance.now();
  for (const b of document.querySelectorAll("[data-animate]")) { const on = b.dataset.animate === animating; b.classList.toggle("on", on); b.textContent = on ? "■" : "▶"; }
}
// a dimension clicked in the view: its number is selected in the code, on the rule's own line if it is written there,
// or where the name the rule uses is given its value (length [bottom, foot] leads to foot : 80)
function dimClicked(line, text) {
  if (!text) { editor.goLine(line); return; }
  if (editor.selectNumber(line, text)) return;
  const want = parseFloat(String(text).replace(/^[^\d-]+/, "")), src = (editor.code.split("\n")[line - 1] || "").split("--")[0];
  const named = model && model.names.find(n => typeof model.values[n.name] === "number" && Math.abs(model.values[n.name] - want) < 1e-9 && new RegExp(`(^|[^\\w-])${n.name}([^\\w-]|$)`).test(src));
  if (!(named && editor.selectNumber(named.line, text))) editor.goLine(line);
}
// ---- the schedule on the model: work packages (the word package) and gates, a day to drag, and the model as it stands
// on that day: what is done is solid, what is being built is see-through, what has not started is not there yet.
let sched = null, planWork = null;
// where two crews are planned into one place, from where the components stand now: worked out once a build, when asked
const workNow = () => planWork || (sched ? planWork = workClashes(sched, name => { const b = view.boxOf("c:" + name); return b && !b.isEmpty() ? { min: b.min.toArray(), max: b.max.toArray() } : null; }) : null);
const planAt = { day: null, real: false, timer: 0, shown: "", critical: false };
const MARK = { "not started": "○", "in progress": "◐", done: "●", late: "!", held: "‖", "done out of order": "!", passed: "◆", open: "◇" };
// the schedule is the plan: while a model has one, the status bar says when it finishes and how much of it is
// critical, and one click opens the Gantt. A component says which activity installs it, and when.
function planChip() {
  const chip = $("#sbPlan"); if (!chip) return;
  if (!sched) { chip.hidden = true; return; }
  const crit = sched.rows.filter(p => p.critical).length, late = sched.rows.filter(p => p.slack < 0).length;
  chip.hidden = false; chip.classList.toggle("late", !!late);
  chip.textContent = `Finish ${dayText(sched.last, true)} · ${crit} critical${late ? ` · ${late} behind` : ""}`;
  chip.title = `The plan: ${sched.rows.length} activities from ${dayText(sched.first, true)} to ${dayText(sched.last, true)}. Click for the Gantt chart (J)`;
}
function installedBy(compName) {
  if (!sched || !compName) return "";
  const r = sched.rows.find(p => (p.installs || []).includes(compName)); if (!r) return "";
  return `installed by ${r.name}, ${dayText(r.start, false)}${r.finish !== r.start ? ` to ${dayText(r.finish, false)}` : ""}${r.critical ? ", critical" : ""}`;
}
function schedule() { const t = performance.now(); try { scheduleNow(); } finally { perfLast.schedule = performance.now() - t; } }
// ---- the schedule is TaskIAP's. A model says what each activity installs; for a TaskIAP project (the site offices)
// the dates, the critical path and the float are TaskIAP's, drawn over the model's own: the Gantt, the status bar,
// "installed by…" and Watch build all show the project's schedule. A move made here goes to TaskIAP, not the code.
let tkActs = null;
const tkDay = dayOf, tkIso = isoOf;
const tkProject = () => doc.id === "compound" ? "riverside-tower-site-offices" : null;
function loadTaskiap() { TS?.activities().then(x => { tkActs = x; if (tkProject() && model) { scheduleNow(); } }).catch(() => {}); }
TS?.onChange(loadTaskiap);
// TaskIAP's own views of the schedule (the look-ahead, the Gantt, the list, the calendar), over the model
function taskiapViews() {
  let box = $("#tkViews"); if (box) { box.remove(); return; }
  box = document.createElement("div"); box.id = "tkViews"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "TaskIAP's schedule");
  box.innerHTML = `<div class="tkhead"><b>TaskIAP's schedule</b><span class="muted">the project's plan; Xtrůd draws it against the model</span><a href="../workspace/?p=${tkProject()}#/schedule" target="taskiap">Open CORE</a><button aria-label="Close">✕</button></div><iframe src="../workspace/?embed=schedule&p=${tkProject()}#/schedule" title="TaskIAP's schedule"></iframe>`;
  document.body.appendChild(box); box.querySelector("button").onclick = () => box.remove();
}
function fromTaskiap(s) {
  if (!tkProject() || !tkActs) return; let any = false;
  for (const r of s.rows) { const t = tkActs.find(a => a.xtrud === r.name && a.project === tkProject()); if (!t) continue;
    r.start = tkDay(t.start); r.finish = tkDay(t.finish); r.critical = !!t.critical; r.slack = t.float || 0; r.taskiap = t.id; any = true; }
  if (any) { s.first = Math.min(...s.rows.map(r => r.start)); s.last = Math.max(...s.rows.map(r => r.finish)); s.owner = "TaskIAP"; }
}
document.addEventListener("click", e => { if (e.target.closest("#ganttTaskiap")) taskiapViews(); });
function scheduleNow() {
  sched = model && model.assembly ? plan(model.assembly) : null;
  if (sched) fromTaskiap(sched);
  { const b = $("#ganttTaskiap"); if (b) b.hidden = !tkProject(); }
  if (sched) for (const r of sched.rows) { if (r.committed) r.promised = true; else if (r.notCommitted) r.promised = false; }   // committed : on the work (from TaskIAP Interactive Planning)
  if (sched) { const L = editor.code.split("\n"); for (const r of sched.rows) { if (!r.line || r.promised != null) continue; for (let i = r.line - 2; i >= 0 && /^\s*--/.test(L[i]); i--) { if (/^\s*-- (committed|promised) in planning/.test(L[i])) { r.promised = true; break; } if (/^\s*-- not (committed|promised) in planning/.test(L[i])) { r.promised = false; break; } } } }   // the room's promises, marked on the Gantt
  if (sched) { sched.limits = crewLimits(); for (const o of crewLoad(sched, sched.limits)) sched.problems.push({ kind: "crew", a: o.crew, b: null, line: 0, text: `${o.crew}: up to ${o.peak} on site on ${o.days} working day${o.days === 1 ? "" : "s"} (from ${dayText(o.first, false)}), and there are ${o.limit}` }); }
  $("#vPlan").hidden = !sched; planChip();
  if (!sched) { if (!$("#plan").hidden) togglePlan(false); if (!$("#gantt").hidden) toggleGantt(false); planAt.shown = ""; planAt.critical = false; view.showBoxes(null); view.showProgress(null); return; }
  planAt.day = planAt.day === null ? sched.last : Math.max(sched.first, Math.min(sched.last, planAt.day));
  // where two crews are planned into one place: worked out from where the components stand now
  planWork = null;   // worked out when something asks (workNow), not on every rebuild
  if (!$("#plan").hidden) { planApply(); planPanel(); } else if (!$("#gantt").hidden) { planApply(); drawGantt(); }
}
// how far an activity has got on a day: by the plan, the share of its days gone; as recorded, done when finished,
// otherwise the share of its planned length since it really started (held short of full until it finishes)
function progressOf(p, day, real) {
  const span = Math.max(1, p.finish - p.start + 1);
  if (!real) return Math.max(0, Math.min(1, (day - p.start + 1) / span));
  if (p.finished !== null && p.finished <= day) return 1;
  if (p.started === null || p.started > day) return 0;
  return Math.min(0.95, (day - p.started + 1) / span);
}
// the colours of the work areas: a summer palette (blue water, coral, sun yellow, mint, lilac, orange)
const AREA_COLOURS = ["#2f8fd8", "#ef7f73", "#f2c14e", "#3fb8a6", "#9b82d6", "#f29a52", "#5aa9e6", "#e86f9a"];
// (the areas listed once a schedule: every bar and every box asks)
function areaColour(area) { if (areaColour.for !== sched) { areaColour.for = sched; areaColour.areas = new Map([...new Set(sched.rows.map(r => r.area))].map((a, i) => [a, i])); } return AREA_COLOURS[(areaColour.areas.get(area) ?? 0) % AREA_COLOURS.length]; }
function planApply() {
  planHidden.clear(); planGhost.clear();
  const on = sched && (!$("#plan").hidden || !$("#gantt").hidden), boxes = on && planAt.look !== "parts" && !planAt.critical, shown = [];   // the critical path alone shows the parts
  // by default each activity is a box over what it installs that fills as it goes; what is finished stands as itself
  if (boxes) for (const p of sched.rows) {
    const fill = progressOf(p, planAt.day, planAt.real), parts = p.installs.map(c => view.boxOf("c:" + c)).filter(b => b && !b.isEmpty());
    if (fill < 1) for (const c of p.installs) planHidden.add("c:" + c);
    if (fill >= 1 || !parts.length) continue;
    shown.push({ min: [0, 1, 2].map(i => Math.min(...parts.map(b => b.min.getComponent(i)))), max: [0, 1, 2].map(i => Math.max(...parts.map(b => b.max.getComponent(i)))), fill, colour: areaColour(p.area), critical: p.critical, name: p.name });
  }
  view.showProgress(boxes ? shown : null); planApply.boxes = shown;
  // the path of construction: the work areas in the order their work starts, each outlined on the ground
  if (on && planAt.path) {
    const areas = [...new Set(sched.rows.slice().sort((a, b) => a.start - b.start).map(r => r.area))], list = [];
    for (const area of areas) {
      const parts = sched.rows.filter(r => r.area === area).flatMap(r => r.installs).map(c => view.boxOf("c:" + c)).filter(b => b && !b.isEmpty());
      if (parts.length) list.push({ label: area, colour: areaColour(area), min: [0, 1, 2].map(i => Math.min(...parts.map(b => b.min.getComponent(i)))), max: [0, 1, 2].map(i => Math.max(...parts.map(b => b.max.getComponent(i)))) });
    }
    view.showPath(list); planApply.path = list;
  } else { view.showPath(null); planApply.path = []; }
  if (on && !boxes) for (const p of sched.rows) {
    const st = standing(sched, p.name, planAt.day, planAt.real);
    for (const c of p.installs) {
      if (planAt.critical) { if (!p.critical) planGhost.add("c:" + c); }   // the critical path alone stands solid, whatever the day
      else if (st === "not started" || st === "held") planHidden.add("c:" + c); else if (st !== "done") planGhost.add("c:" + c);
    }
  }
  applyVis();
}
// the crews' limits, from their crew-rate lines (limit : 12)
const crewLimits = () => Object.fromEntries(Object.entries((model && model.estimate && model.estimate.crewRates) || {}).filter(([, r]) => r.limit).map(([c, r]) => [c, r.limit]));
// P10: level the crews: the activities that would overrun a crew's limit move to the first days it has room, written as
// not-before on their lines; done again until nothing moves (what follows them moves with them, by CPM)
function levelNow() {
  if (!sched || !Object.keys(sched.limits || {}).length) { toast("No crew has a limit: add limit : 12 to a crew-rate line"); return null; }
  undoPoint("Level the crews"); let moved = 0, left = [];
  for (let round = 0; round < 8; round++) {
    const { moves, fixed } = levelCrews(sched, sched.limits); left = fixed; if (!moves.length) break;
    const lines = editor.code.split("\n");
    for (const m of moves) { const i = m.line - 1, l = lines[i]; if (!l) continue; const nb = ` not-before : ${dayISO(m.to)}`;
      lines[i] = /not-before : \d{4}-\d\d-\d\d/.test(l) ? l.replace(/not-before : \d{4}-\d\d-\d\d/, nb.trim()) : l.replace(/\]\s*$/, `,${nb}]`); moved++; }
    editor.setCode(lines.join("\n")); rebuild();
  }
  store.set("pide.code." + doc.id, editor.code); traceNow("crews levelled");
  toast(moved ? `${moved} move${moved === 1 ? "" : "s"} made: the crews are within their limits${left.length ? `; ${left.length} left as they were (${left[0].name}: ${left[0].why})` : ""}. Ctrl+Z puts them back` : left.length ? `Nothing could move: ${left[0].name}, ${left[0].why}` : "The crews are already within their limits");
  return { moved, left };
}
function planPanel() {
  if (!sched) return; if (!$("#gantt").hidden) drawGantt(); if ($("#plan").hidden) return;
  const d = $("#planDay"); d.min = sched.first; d.max = sched.last; d.value = planAt.day;
  $("#planDayv").textContent = dayText(planAt.day); $("#planPlay").textContent = planAt.timer ? "❚❚" : "▶";
  for (const b of document.querySelectorAll("#planReal button")) b.classList.toggle("on", (b.dataset.r === "1") === planAt.real);
  const stand = sched.rows.map(p => standing(sched, p.name, planAt.day, planAt.real)), count = {}; for (const s of stand) count[s] = (count[s] || 0) + 1;
  $("#planCount").textContent = Object.entries(count).map(([s, n]) => `${n} ${s}`).join(" · ");
  const at = v => ((v - sched.first) / Math.max(1, sched.days) * 100).toFixed(2) + "%", pin = at(planAt.day + 0.5);
  $("#planRows").innerHTML = sched.rows.map((p, i) => `<div class="pk${p.critical ? " critical" : ""}${planAt.shown === p.name ? " on" : ""}" data-name="${esc(p.name)}" title="${p.critical ? "On the critical path: a day late here is a day late at the end" : p.slack + " working day" + (p.slack === 1 ? "" : "s") + " of slack"}">` +
    `<span class="mark">${MARK[stand[i]] || "○"}</span><span><b>${esc(p.name)}</b><small>${esc(p.area)} · ${dayText(p.start, false)} to ${dayText(p.finish, false)} · ${p.days} working day${p.days === 1 ? "" : "s"} · ${esc(stand[i])}</small></span>` +
    `<span class="cal"><i style="left:${at(p.start)};width:${at(p.finish + 1 - p.start + sched.first)}"></i><u style="left:${pin}"></u></span></div>`).join("") +
    sched.gates.map(g => `<div class="gate" title="A gate: what comes after it waits for it">${MARK[standing(sched, g.name, planAt.day, planAt.real)]} <b>${esc(g.name)}</b> ${esc(g.what)} · due ${dayText(g.by, false)}${planAt.real ? g.passed ? " · passed" : " · not passed" : ""}</div>`).join("");
  // the critical packages, in the order they start; arrows only when each really waits for the one before
  const w = workNow(), critRows = sched.rows.filter(p => p.critical).sort((a, b) => a.start - b.start), crit = critRows.map(p => p.name), chain = critRows.every((p, i) => !i || p.after.includes(critRows[i - 1].name));
  // the morning question (ACE): which open constraints, cleared today, release the most work
  const kindWord = { engineering: "engineering package", procurement: "procurement package", permit: "permit", access: "access", constraint: "constraint" };
  const clear = morning(sched, planAt.day), clearHtml = clear.length ? sec("clear", "Clear first", `${esc(clear[0].name)} releases the most${clear[0].days ? ` (${clear[0].days} working days)` : ""}`, clear.map(c => `<div class="clear" data-line="${c.line}"><b>${esc(c.name)}</b> <span class="muted">${esc(kindWord[c.kind] || c.kind)}${c.late ? ", late" : ""} · due ${dayText(c.by, false)}</span><br>${c.days ? `releases ${c.days} working day${c.days === 1 ? "" : "s"} of work (${c.packages.map(esc).join(", ")})` : "releases nothing alone"}${c.partner ? `${c.days ? "; " : ": "}with ${esc(c.partner.other)}, ${c.partner.days} more` : ""}</div>`).join("")) : "";
  // the three-week look-ahead (AWP): the packages due to start, ready or held, and the share that are constraint-free
  const heldNow = heldBy(sched, planAt.day), ahead = sched.rows.filter(p => p.start >= planAt.day && p.start - planAt.day <= 21 && !(p.started !== null && p.started <= planAt.day));
  const readyN = ahead.filter(p => !(heldNow.get(p.name) || new Set()).size).length;
  // what holds the work about to start, named in the section's own line so it reads without opening it
  const holders = [...new Set(ahead.flatMap(p => [...(heldNow.get(p.name) || [])]))];
  const aheadHtml = ahead.length ? sec("ahead", "Next three weeks", `${readyN} of ${ahead.length} ready to release (${Math.round(readyN / ahead.length * 100)}% constraint-free)${holders.length ? `; held by ${holders.slice(0, 3).map(esc).join(", ")}${holders.length > 3 ? ` and ${holders.length - 3} more` : ""}` : ""}`, ahead.map(p => { const h = heldNow.get(p.name) || new Set(); return `<div class="ahead ${h.size ? "held" : "ready"}" data-line="${p.line}"><b>${esc(p.name)}</b> <span class="muted">${dayText(p.start, false)}${p.crew ? " · " + esc(p.crew) : ""}</span><br>${h.size ? "held by " + [...h].map(esc).join(", ") : "ready to release"}</div>`; }).join("")) : "";
  const crewWord = sched.problems.filter(x => x.kind === "crew").length, orderN = sched.problems.length - crewWord, checksBad = sched.checks ? sched.checks.filter(c => !c.ok).length : 0;
  $("#planNotes").innerHTML = aheadHtml + clearHtml + sec("critical", "Critical path", `${crit.length} package${crit.length === 1 ? "" : "s"} with no slack`, `<p>${crit.map(esc).join(chain ? " → " : ", ") || "none"} <span class="muted">(underlined in the list; no slack)</span></p><p><button id="planCritical" class="${planAt.critical ? "on" : ""}" aria-pressed="${planAt.critical}">${planAt.critical ? "Back to the day" : "Show it on the model"}</button></p>`) +
    (sched.problems.length ? sec("order", "Out of order", `${orderN ? `${orderN} in the dates` : ""}${orderN && crewWord ? ", " : ""}${crewWord ? `${crewWord} crew${crewWord === 1 ? "" : "s"} over their limit` : ""}`, sched.problems.map(x => `<p class="prob"${x.line ? ` data-line="${x.line}" title="Go to its line"` : ""}>! ${esc(x.text)}</p>`).join("") + (sched.problems.some(x => x.kind === "crew") ? `<button class="btn2" id="planLevel">Level the crews</button>` : "")) : "") +
    (sched.checks ? sec("check", "Schedule check", checksBad ? `${checksBad} of ${sched.checks.length} to look at` : `all ${sched.checks.length} fine`, sched.checks.map(c => `<p class="schk ${c.ok ? "ok" : "bad"}" title="${esc(c.what)}${c.items && c.items.length ? ": " + esc(c.items.join(", ")) : ""}">${c.ok ? "✓" : "!"} ${esc(c.name)}: ${c.count}${c.share ? ` (${Math.round(c.share * 100)}%)` : ""}</p>`).join("")) : "") +
    sec("crews", "Crews in the same place", w.found.length ? `${w.found.length} pair${w.found.length === 1 ? "" : "s"} share a workspace` : "none", (w.found.length ? w.found.map((x, i) => `<div class="clash${planAt.shown === "x" + i ? " on" : ""}" data-clash="${i}"><b>${esc(x.a)} ✕ ${esc(x.b)}</b> · ${x.days} day${x.days === 1 ? "" : "s"} from ${dayText(x.from, false)} · ${Math.round(x.share * 100)}% of the smaller workspace${x.sameArea ? "" : " · different areas"}</div>`).join("") : "") +
    `<p class="muted">${w.compared} pair${w.compared === 1 ? "" : "s"} planned for the same days compared: ${w.found.length ? w.found.length + " share a workspace" : "none share a workspace"}.${w.unplaced ? ` ${w.unplaced} package${w.unplaced === 1 ? " installs" : "s install"} nothing, so ${w.unplaced === 1 ? "it was" : "they were"} not checked.` : ""}</p>`);
  // the first view: the few dates that matter, the critical path and what is late (the furthest behind first), each a
  // click from its detail
  const late = sched.rows.filter((p, i) => p.slack < 0 || stand[i] === "late").sort((a, b) => Math.min(0, a.slack) - Math.min(0, b.slack)), lateGates = sched.gates.filter(g => standing(sched, g.name, planAt.day, planAt.real) === "late");
  const years = new Date(sched.first * 864e5).getUTCFullYear() !== new Date(sched.last * 864e5).getUTCFullYear(), f = sched.forecast;
  $("#planSum").innerHTML = `<div class="psum"><p class="pdates"><span><small>Starts</small><b>${dayText(sched.first, years)}</b></span><span><small>Finishes</small><b>${dayText(sched.last)}</b></span>${f ? `<span title="Four in five of the forecast's runs finish by then"><small>P80</small><b>${dayText(f.p80)}</b></span>` : ""}<span><small>Working days</small><b>${sched.workingDays}</b></span></p>` +
    `<p><button class="chip" data-open="critical">${crit.length} critical</button>${late.length || lateGates.length ? `<button class="chip bad" data-open="late">${late.length + lateGates.length} late</button>` : `<span class="chip ok">nothing late</span>`}${sched.problems.length ? `<button class="chip bad" data-open="order">${sched.problems.length} out of order</button>` : ""}${w.found.length ? `<button class="chip" data-open="crews">${w.found.length} crews in one place</button>` : ""}</p>` +
    (late.length || lateGates.length ? `<p class="plate" id="planLate">${[...lateGates.map(g => `<a data-line="${g.line}">${esc(g.name)}</a> <span class="muted">due ${dayText(g.by, false)}</span>`), ...late.slice(0, 5).map(p => `<a data-name="${esc(p.name)}">${esc(p.name)}</a> <span class="muted">${p.slack < 0 ? `${-p.slack} day${p.slack === -1 ? "" : "s"} behind` : "late on this day"}</span>`)].join(" · ")}${late.length > 5 ? ` <span class="muted">and ${late.length - 5} more</span>` : ""}</p>` : "") + `</div>`;
  $("#planAllN").textContent = `${sched.rows.length} package${sched.rows.length === 1 ? "" : "s"}${sched.gates.length ? ` and ${sched.gates.length} gate${sched.gates.length === 1 ? "" : "s"}` : ""}`;
}
// a section of the panel: its line always shown (what it holds, in a few words), the detail one click deeper; each
// stays open or shut as it was left, as the panel is drawn again day by day. Shut at first but for the critical path
// and anything out of order.
const PLAN_OPEN = { critical: true, order: true };
function sec(id, title, line, body) {
  const open = id in planPanel.open ? planPanel.open[id] : !!PLAN_OPEN[id];
  return `<details class="psec" data-sec="${id}"${open ? " open" : ""}><summary>${esc(title)} <span class="muted">${line}</span></summary>${body}</details>`;
}
planPanel.open = {};
function planShow(what) {
  planAt.shown = planAt.shown === what ? "" : what; const w = workNow();
  if (!planAt.shown) view.showBoxes(null);
  else if (what[0] === "x") { const x = w.found[+what.slice(1)]; view.showBoxes([...w.spaces.get(x.a), ...w.spaces.get(x.b), { ...x.box, dark: true }]); planAt.day = x.from; planApply(); editor.goLine(x.line, false); }
  else { const p = sched.by.get(what); view.showBoxes(w.spaces.get(what)); if (p) editor.goLine(p.line, false); }
  planPanel();
}
function togglePlan(open = $("#plan").hidden) {
  if (open && !sched) { toast("The schedule panel needs a schedule: give the assembly a package or an activity"); return; }
  if (open) { toggleLook(false); toggleInspect(false, false); if (playing) playMode(false); }
  else { clearInterval(planAt.timer); planAt.timer = 0; planAt.shown = ""; planAt.critical = false; view.showBoxes(null); }
  $("#plan").hidden = !open; $("#vPlan").setAttribute("aria-expanded", open); $("#viewPane").classList.toggle("planning", open); planApply(); if (open) planPanel(); inset();
}
function planPlay() {
  if (planAt.timer) { clearInterval(planAt.timer); planAt.timer = 0; planPanel(); return; }
  if (planAt.day >= sched.last) planAt.day = sched.first;
  // a tick moves on a working day (days off pass over: nothing is built on them), or several at once on a long plan,
  // so a run through takes ten seconds or so whatever its length, and a plan of years is not a minute of redraws
  const step = Math.max(1, Math.round(sched.workingDays / 250)), every = Math.max(40, 10000 / Math.max(1, sched.workingDays / step));
  planAt.timer = setInterval(() => { if (!sched || planAt.day >= sched.last) { clearInterval(planAt.timer); planAt.timer = 0; } else planAt.day = Math.min(sched.last, Math.max(planAt.day + 1, workDayAt(workdays(planAt.day) + step))); planApply(); planPanel(); }, every);
  planPanel();
}
// dates read from a P6 file are written into the code, on each matching package's own line
// ===================================================================== the performance dump, for an LLM to read
// Measures this model here and now (a rebuild cached and fresh, Sprout's compile, a frame, the tree, the estimate and
// its spread, the forecast, the clash test, an inspect), says what the machine is, how big the model is, and what the
// last rebuilds and long tasks cost, then writes it all as Markdown with a short brief and a map of which code does
// what, so a language model can say where the time goes and what to change. Copied and saved as a .md file.
async function perfDump({ heavy = true, save: saveIt = true } = {}) {
  if (!model) { toast("Nothing built yet to measure"); return null; }
  toast("Measuring… (a few seconds; a big model longer)");
  await new Promise(r => setTimeout(r, 30));
  const ms = v => v === null || v === undefined ? "—" : v >= 1000 ? (v / 1000).toFixed(2) + " s" : v.toFixed(v < 10 ? 1 : 0) + " ms";
  const time = async (label, f) => { const a = performance.now(); let note = ""; try { const r = await f(); if (typeof r === "string") note = r; } catch (e) { note = "failed: " + e.message; } return [label, performance.now() - a, note]; };
  const rows = [];
  const code = editor.code, sp = window.Sprout3;
  rows.push(await time("rebuild, code unchanged (compiled program reused)", () => { rebuild(false); }));
  if (heavy) rows.push(await time("rebuild, fresh (every part rebuilt)", () => { rebuild(true); }));
  rows.push(await time("Sprout compile alone (cache bypassed)", () => { sp.compile(code, new Set(Object.keys(sp.globals))); return `${code.length.toLocaleString("en-US")} characters`; }));
  rows.push(await time("Sprout parse alone", () => { sp.parse(code); }));
  rows.push(await time("one frame drawn (average of 10)", () => { const a = performance.now(); for (let i = 0; i < 10; i++) view.render(); return `${ms((performance.now() - a) / 10)} a frame`; }));
  rows.push(await time("FeatureManager tree", () => { tree(); }));
  if (hasPrices()) {
    let e = null; rows.push(await time("estimate", () => { e = estimateOf(model); return `${e.rows.length} lines`; }));
    rows.push(await time("cost spread, 5,000 runs", () => { costSpread(e, 5000, 7); }));
  }
  if (sched) {
    rows.push(await time("schedule (CPM plan)", () => { plan(model.assembly); }));
    const e = hasPrices() ? estimateOf(model) : null;
    rows.push(await time(`forecast, 5,000 runs${e ? ", time and cost together" : ""}`, () => { forecast(sched, 5000, 1, e); }));
  }
  if (heavy && model.assembly) rows.push(await time("clash test, all components", async () => { await $("#clashBtn").onclick(); const c = clashLast || [], open = c.filter(h => h.status !== "approved").length; return `${open} clash${open === 1 ? "" : "es"}, ${c.length - open} approved, ${view.bodies.length} components`; }));
  const firstName = (model.names || [])[0];
  if (firstName) rows.push(await time(`inspect ${firstName.name}`, () => { inspect(firstName.name); toggleInspector(false); }));
  // what the machine is
  let gl = "", gpu = "none";
  try { const c = view.renderer.getContext(), x = c.getExtension("WEBGL_debug_renderer_info"); gl = x ? c.getParameter(x.UNMASKED_RENDERER_WEBGL) : c.getParameter(c.RENDERER); } catch (e) {}
  try { if (navigator.gpu) { const a = await navigator.gpu.requestAdapter(); gpu = a ? [a.info && a.info.vendor, a.info && a.info.architecture, a.info && a.info.description].filter(Boolean).join(" ") || "an adapter" : "WebGPU, no adapter"; } } catch (e) {}
  const mem = performance.memory ? `${Math.round(performance.memory.usedJSHeapSize / 1e6)} MB of ${Math.round(performance.memory.jsHeapSizeLimit / 1e6)} MB` : "not reported";
  // how big the model is
  // draw calls for a whole frame (three.js counts per pass unless told not to reset between them)
  const info = view.renderer.info; info.autoReset = false; info.reset(); view.render(); const calls = info.render.calls, frameTris = info.render.triangles; info.autoReset = true;
  const tris = view.bodies.reduce((t, b) => t + (b.mesh && b.mesh.tri ? b.mesh.tri.length / 3 : 0), 0);
  const asm = model.assembly, files = splitText(code).length, L = window.Sprout3.loads ? window.Sprout3.loads() : null;
  const lines = [
    `# Xtrůd performance dump`, ``,
    `Measured ${new Date().toISOString()} on the model \`${doc.id}\` (${doc.title || ""}).`, ``,
    `## Brief for the reader`, ``,
    `You are helping make Xtrůd faster: a parametric CAD, scheduling and estimating tool in the browser. Models are`,
    `Sprout programs (a small language compiled to JavaScript); geometry is Manifold (WebAssembly); the view is three.js;`,
    `the forecast (FMC) is a Monte Carlo over the schedule and estimate, on the CPU (in a worker for big plans). From the`,
    `numbers below, say where the time goes and the three changes with the largest measurable gain, naming the file and`,
    `function from the code map. Answers must stay identical (or, for Monte Carlo, statistically the same).`, ``,
    `## Machine`, ``,
    `| | |`, `|---|---|`,
    `| Browser | ${navigator.userAgent} |`, `| Cores | ${navigator.hardwareConcurrency || "?"} |`, `| Memory | ${navigator.deviceMemory ? navigator.deviceMemory + " GB (device)" : "not reported"}; JS heap ${mem} |`,
    `| Screen | ${innerWidth}×${innerHeight} at ${devicePixelRatio}× |`, `| WebGL | ${gl || "?"} |`, `| WebGPU | ${gpu} |`, ``,
    `## Model`, ``,
    `| | |`, `|---|---|`,
    `| Code | ${code.split("\n").length.toLocaleString("en-US")} lines, ${code.length.toLocaleString("en-US")} characters, ${files} file${files === 1 ? "" : "s"} |`,
    `| Parts | ${model.parts.length} (${model.features.length} features) |`, `| Components | ${asm ? asm.comps.length : 0} |`,
    `| Triangles drawn | ${Math.round(tris).toLocaleString("en-US")} |`, `| Draw calls a frame | ${calls.toLocaleString("en-US")}, ${frameTris.toLocaleString("en-US")} triangles with shadows and edges (${info.programs ? info.programs.length : "?"} shader programs, ${info.memory.geometries} geometries) |`,
    `| Schedule | ${sched ? `${sched.rows.length} packages, ${sched.gates.length} gates` : "none"} |`,
    `| Estimate | ${hasPrices() ? `${estimateOf(model).rows.length} lines, ${(model.estimate.risks || []).length} risks` : "none"} |`,
    `| Sprout loads | ${L ? `${L.compiled} compiled, ${L.cached} from the cache, ${L.kept} kept${(() => { const c = perfLog.filter(r => r.compileMs).pop(); return c ? `; the model's last compile ${ms(c.compileMs)}` : ""; })()}` : "?"} |`, ``,
    `## Measured now`, ``,
    `| What | Time | Note |`, `|---|---:|---|`,
    ...rows.map(([w, t, n]) => `| ${w} | ${ms(t)} | ${n} |`), ``,
    `## The last rebuilds (newest last)`, ``,
    `| When | Fresh | Total | Sprout + geometry | Show (tree, schedule, view) | Tree | Schedule | Compiled | Compile | Parts kept | Lines |`,
    `|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|`,
    ...perfLog.slice(-12).map(r => `| ${r.at.slice(11, 19)} | ${r.fresh ? "yes" : ""} | ${ms(r.totalMs)} | ${ms(r.buildMs)} | ${ms(r.showMs)} | ${ms(r.treeMs)} | ${ms(r.scheduleMs)} | ${r.compiled === null ? "?" : r.compiled ? "yes" : "cached"} | ${r.compileMs ? ms(r.compileMs) : ""} | ${r.kept} | ${r.lines} |`), ``,
    `## Long tasks since the page opened (over 50 ms, the longest 10)`, ``,
    longTasks.length ? longTasks.slice().sort((a, b) => b.ms - a.ms).slice(0, 10).map(t => `- ${t.ms} ms at ${(t.at / 1000).toFixed(1)} s`).join("\n") : "- none recorded (or this browser doesn't report them)", ``,
    `## Code map`, ``,
    `| Phase | File: function |`, `|---|---|`,
    `| Compile and run the Sprout program | ../sprout3/sprout3.js: load, compile (CodeGen.genCell); sprout-model.js: buildSprout |`,
    `| Parts' geometry (Manifold) | cad.js: run, class Part (extrude, cut, fillet …); parts whose code is unchanged are kept |`,
    `| Assembly placement | cad.js: solveAssembly |`, `| Drawing the view | view.js: setBodies, render (drawn on demand) |`,
    `| FeatureManager tree | app.js: treeNow | `, `| Schedule (CPM) | schedule.js: plan, earlyDates |`,
    `| Forecast (FMC) | schedule.js: compilePlan, forecast; fmc-worker.js for big plans |`, `| Estimate and its spread | estimate.js: estimateOf, costSpread |`,
    `| Clash test | app.js: the clash button (sweep and prune); cad.js: overlaps |`, `| Editor | editor.js: paint (changed lines only), numbers |`,
    `| Earlier work, with numbers | OPTIMIZATIONS.md |`, ``];
  const text = lines.join("\n");
  if (saveIt) {
    try { await navigator.clipboard.writeText(text); } catch (e) {}
    save(new Blob([text], { type: "text/markdown" }), `${fileBase()}-performance.md`);
    toast("Performance report copied and saved: paste it into a chat with an assistant and ask where the time goes");
  }
  return text;
}
// ---- FMC off the page's thread for large plans (fmc-worker.js); small ones are worked out at once, as before
let fmc = null, fmcNext = 1; const fmcWaiting = new Map();
function inWorker(kind, input, runs, seed, extra = null) {
  if (!fmc) { fmc = new Worker("../engine/fmc-worker.js", { type: "module" }); fmc.onmessage = ({ data }) => { const w = fmcWaiting.get(data.id); fmcWaiting.delete(data.id); if (w) data.error ? w.no(new Error(data.error)) : w.ok(data.result); }; }
  // a worker that cannot start (or dies) fails what waits on it, so a forecast is never left pending for good
  if (!fmc.onerror) fmc.onerror = e => { e.preventDefault && e.preventDefault(); const why = new Error(e.message || "the forecast's worker stopped"); for (const w of fmcWaiting.values()) w.no(why); fmcWaiting.clear(); fmc = null; };
  const id = fmcNext++; return new Promise((ok, no) => { fmcWaiting.set(id, { ok, no }); try { fmc.postMessage({ id, kind, input, runs, seed, extra }); } catch (e) { fmcWaiting.delete(id); no(e); } });
}
const BIG = location.protocol === "file:" ? Infinity : 300;   // packages (or estimate lines) past which the dice are thrown in the worker (not from a file: browsers won't start a worker from one)
// ---- the estimate: priced parts measured off the model, then allowances and markups. The panel lists every line,
// says what is not priced, and saves the estimate as a CSV or as Sprout.
let estimated = null;
const hasPrices = () => model && (model.parts.some(p => p.price) || (model.estimate && (model.estimate.lines.length || model.estimate.risks.length)) || (model.assembly && (model.assembly.packages || []).some(p => p.cost)));
function estimatePanel() {
  $("#vCost").hidden = !hasPrices(); if (!hasPrices()) { if (!$("#estimate").hidden) toggleEstimate(false); estimated = null; return; }
  estimated = estimateOf(model); const e = estimated, c = e.currency;
  if ($("#estimate").hidden) return;
  $("#costTotal").textContent = money(e.total, c);
  { const rg = totalRange(e), hours = e.rows.filter(r => r.labour).reduce((t, r) => t + r.quantity, 0);
    $("#costRange").innerHTML = (rg.high > rg.low + 0.5 ? `every line at its low ${esc(money(rg.low, c))}, at its high ${esc(money(rg.high, c))}` : "") + (hours ? `${rg.high > rg.low + 0.5 ? " · " : ""}${Math.round(hours).toLocaleString("en-CA")} person-hours of crew time` : ""); }
  // the total as a spread, where rates or allowances are ranges: P50, P80, the contingency between, what moves it most
  // the spread: at once for a small estimate, in the worker for a large one (the panel fills in when it is back)
  let sp;
  if (e.rows.length <= BIG) sp = costSpread(e);
  else { const key = JSON.stringify([e.total, e.rows.length]); if (estimatePanel.spread && estimatePanel.spread.key === key) sp = estimatePanel.spread.sp; else { sp = null; if (estimatePanel.pending !== key) { estimatePanel.pending = key; inWorker("cost", e, 5000, 7).then(r => { estimatePanel.spread = { key, sp: r }; estimatePanel.pending = null; estimatePanel(); }); } } }
  estimated.spread = sp; const own = sp;   // the estimate's own spread, before the forecast's: what the what-ifs compare with
  // with a schedule, the spread comes from the same runs as the finish (FMC): a run that slips costs more in it
  if (sched && sched.rows.length <= BIG && (!sched.forecast || !sched.forecast.cost)) sched.forecast = forecast(sched, 5000, 1, e);
  const joint = sched && sched.forecast && sched.forecast.cost;
  if (joint && sp) { sp = { ...sp, p10: joint.p10, p50: joint.p50, p80: joint.p80, p90: joint.p90, mean: joint.mean, contingency: joint.contingency, joint, finishP80: sched.forecast.p80 }; estimated.spread = sp; }
  // what the number rests on, weighted by the cost each part of it carries
  const rests = restsOn(e), SOURCE_COLOURS = { library: "#5aa9e6", "vendor quote": "#3fb8a6", historical: "#f2c14e", published: "#9b82d6", judgment: "#ef7f73", "not said": "#c9bfae" };
  $("#costRests").innerHTML = `<h5>What the number rests on</h5><div class="restbar">${rests.map(r => `<i style="width:${(r.share * 100).toFixed(2)}%;background:${SOURCE_COLOURS[r.source] || "#8a8a8a"}" title="${esc(r.source)}: ${Math.round(r.share * 100)}%"></i>`).join("")}</div>` + rests.map(r => `<span class="restkey"><i style="background:${SOURCE_COLOURS[r.source] || "#8a8a8a"}"></i>${esc(r.source)} ${Math.round(r.share * 100)}%</span>`).join("");
  // U33: when nothing says where its numbers come from, say how to say it, instead of a bar that is all "not said"
  if (rests.length === 1 && rests[0].source === "not said") $("#costRests").innerHTML = `<h5>What the number rests on</h5><p class="muted small">No price says where it comes from yet. Add one to a price, as <code>source : "vendor quote"</code> (or historical, published, judgment), and this shows how much of the total rests on each.</p>`;
  $("#costSpread").hidden = !sp && !estimatePanel.pending; $("#costTotalSays").textContent = sp || estimatePanel.pending ? "Total, on likely numbers" : "Total";
  if (!sp && estimatePanel.pending) $("#costSpread").innerHTML = `<p class="muted">Working out the spread: 5,000 runs of ${e.rows.length.toLocaleString("en-US")} lines…</p>`;
  if (sp) { const top = sp.swings.slice(0, 5), widest = Math.max(1, ...top.map(w => w.swing));
    $("#costSpread").innerHTML = `<div class="pp"><span>P50 <b>${esc(money(sp.p50, c))}</b></span><span>P80 <b>${esc(money(sp.p80, c))}</b></span></div><p class="muted">Contingency ${esc(money(sp.contingency, c))}${sp.p50 > 0 ? ` (${Math.round(sp.contingency / sp.p50 * 100)}%)` : ""} takes it from a 50% to an 80% chance of staying within budget. Eight runs in ten land between ${esc(money(sp.p10, c))} and ${esc(money(sp.p90, c))}. ${sp.ranged} of the numbers ${sp.ranged === 1 ? "is a range" : "are ranges"} and ${sp.risks.length} risk${sp.risks.length === 1 ? "" : "s"} may fire; the rest count as fixed. ${(sp.runs || 5000).toLocaleString("en-CA")} runs, seeded, so the same model gives the same spread every time.</p>${sp.joint ? `<p class="muted together">Time and cost from the same runs: crews paid for the days each run took, each risk firing once for both. They move together (correlation ${sp.joint.together.toFixed(2)}); ${Math.round(sp.joint.both80 * 100)}% of runs finish by the P80 date (${esc(dayText(sp.finishP80))}) <i>and</i> within the P80 cost.</p>` : ""}` +
      (sp.risks.length ? `<h5>Risks and opportunities</h5>` + sp.risks.map(r => `<div class="riskrow"><b>${esc(r.name)}</b> <span class="muted">${Math.round(r.chance * 100)}% · ${r.saves ? "saves" : "costs"} ${esc(money(r.low, c))}${r.high > r.low ? "–" + esc(money(r.high, c)) : ""}${r.days[1] ? ` · ${r.days[0]}${r.days[1] > r.days[0] ? "–" + r.days[1] : ""} days${r.on ? " on " + esc(r.on) : ""}` : ""} · worth ${esc(money(Math.abs(r.expected), c))} on average</span></div>`).join("") : "") + (top.length ? "<h5>What moves it most</h5>" : "") + top.map(w => `<div class="swing"><span>${esc(w.name)}</span><i style="margin-left:${((w.low - Math.min(...top.map(t => t.low))) / widest * 50).toFixed(1)}%;width:${(w.swing / widest * 50).toFixed(1)}%"></i><small>${esc(money(w.low, c))} to ${esc(money(w.high, c))}</small></div>`).join(""); }
  // E4: the contingency the model carries, against what the spread says it needs (P80 less the likely total)
  const cont = e.lines.find(l => l.kind === "markup" && /contingency/i.test(l.what || l.name || ""));
  if (sp && cont) $("#costSpread").insertAdjacentHTML("beforeend", `<p class="muted small">The model carries ${esc(money(cont.amount, c))} of contingency (${cont.percent}%); the spread says ${esc(money(Math.max(0, sp.p80 - (e.total - cont.amount)), c))} would make an 80% chance of staying within budget${sp.p80 > e.total ? `: ${esc(money(sp.p80 - e.total, c))} short` : ", so it is enough"}.</p>`);
  // E10: what if a risk or a driver were taken away (mitigated to nothing, or simply not so): the spread again without it
  const toggles = [...(e.risks || []).map(r => ["risk", r.name, r.what]), ...(e.drivers || []).map(d => ["driver", d.name || d.what, d.what])];
  estimatePanel.off = estimatePanel.off || new Set();
  if (sp && toggles.length) {
    const off = estimatePanel.off, w = off.size ? costSpread({ ...e, risks: (e.risks || []).filter(r => !off.has(r.name)), drivers: (e.drivers || []).filter(d => !off.has(d.name || d.what)) }) : null;
    $("#costSpread").insertAdjacentHTML("beforeend", `<h5>What if</h5><div class="whatif">${toggles.map(([k, n, what]) => `<label><input type="checkbox" data-off="${esc(n)}"${off.has(n) ? "" : " checked"}> ${esc(what)} <small>${k}</small></label>`).join("")}</div>` +
      // compared with the estimate's own spread (not the forecast's, which also pays crews for slipped days), so the
      // difference is the risk or driver alone; each named as it is written, not by its name in the code
      (w && own ? `<p class="whatifres">Without ${toggles.filter(t => off.has(t[1])).map(t => esc(t[2])).join(", ")}: P50 <b>${esc(money(w.p50, c))}</b>, P80 <b>${esc(money(w.p80, c))}</b> (${Math.abs(own.p80 - w.p80) < 0.5 ? "no change at P80" : `${w.p80 < own.p80 ? "−" : "+"}${esc(money(Math.abs(own.p80 - w.p80), c))} at P80`}${sp.joint ? ", on the estimate's own runs" : ""})</p>` : off.size ? `<p class="whatifres">Without them nothing is left to vary: the total is ${esc(money(e.total, c))} in every run.</p>` : `<p class="muted small">Untick a risk or driver to see the spread without it.</p>`));
  }
  // E6: the money month by month, from the schedule: each package's cost spread over its working days
  if (sched && $("#costMonths")) {
    const months = monthlySpend(), top = Math.max(1, ...months.map(m => m[1])); let run = 0;
    $("#costMonths").innerHTML = months.length > 1 ? `<h5>Month by month</h5>` + months.map(([k, v]) => { run += v; return `<div class="mrow2"><span>${fmonth(k)}</span><i style="width:${(v / top * 60).toFixed(1)}%"></i><b>${esc(money(v, c))}</b><small>${esc(money(run, c))}</small></div>`; }).join("") : "";
  }
  // the risk register: every risk with its owner and status, on a probability-impact matrix, before (ring) and as it
  // stands now (dot), so the effect of each mitigation is plain
  const reg = (e.risks || []).length ? riskMatrix(e, sched ? sched.days : 0) : [];
  $("#costRisks").innerHTML = reg.length ? `<h5>Risk register</h5>` + riskMatrixSVG(reg) + reg.map(r => `<div class="regrow ${r.status === "closed" ? "low" : r.level}" data-line="${r.line || 0}"><b>${r.n}. ${esc(r.what)}</b> <span class="lvl">${r.status === "closed" ? "closed" : r.level}</span><br><span class="muted">${r.owner ? esc(r.owner) + " · " : "no owner · "}${esc(r.status)} · ${Math.round(r.before * 100)}%${r.mitigation ? ` → ${Math.round(r.chance * 100)}% once ${esc(r.mitigation.action)}${r.mitigation.spend ? ` (${esc(money(r.mitigation.spend, c))})` : ""}` : ", no mitigation yet"}</span></div>`).join("") : "";
  // against the baseline: what was kept as the budget, line by line
  const base = store.get("pide.baseline." + doc.id, null), moved = (now, was) => { const d = now - was; return Math.abs(d) < 0.5 ? "" : `<em class="${d > 0 ? "up" : "down"}">${d > 0 ? "+" : "−"}${esc(money(Math.abs(d), c))}</em>`; };
  // what moved most: lines that changed, came in or went since the baseline (a line taken out moves it too)
  const nowRows = rowsByName(e.rows), movers = base && base.rows ? [...new Set([...Object.keys(nowRows), ...Object.keys(base.rows)])].map(n => [n, (nowRows[n] || 0) - (base.rows[n] || 0)]).filter(([, d]) => Math.abs(d) >= 0.5).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3) : [];
  $("#costBase").innerHTML = base ? `against the baseline of ${esc(base.when)}: ${moved(e.total, base.total) || "no change"}${movers.length ? ` <span class="movers">most moved: ${movers.map(([n, d]) => `${esc(n)} ${d > 0 ? "+" : "−"}${esc(money(Math.abs(d), c))}`).join(", ")}</span>` : ""} <button id="costRebase" class="txt">Keep this instead</button> <button id="costUnbase" class="txt">Drop it</button>` : `<button id="costRebase" class="txt">Keep this as the baseline</button>`;
  // by part (the bill), by package or by work area (when the model has a schedule)
  const groups = byPackage(model), view = groups ? estimatePanel.by || "part" : "part";
  $("#costBy").hidden = !groups; for (const b of $("#costBy").children) b.classList.toggle("on", b.dataset.by === view);
  if (view !== "part") {
    const list = view === "package" ? groups.packages.map(p => ({ name: p.name, note: p.area + (p.unpriced ? ` · and ${p.unpriced} part${p.unpriced === 1 ? "" : "s"} not priced` : ""), amount: p.amount, line: p.line })) : groups.areas.map(a => ({ name: a.area, note: (n => `${n} package${n === 1 ? "" : "s"}`)(groups.packages.filter(p => p.area === a.area).length), amount: a.amount }));
    if (groups.rest > 0.005) list.push({ name: "Installed by no package", note: "priced parts no package installs", amount: groups.rest });
    const top = Math.max(1, ...list.map(x => x.amount));
    $("#costRows").innerHTML = list.sort((a, b) => b.amount - a.amount).map(x => `<div class="crow"${x.line ? ` data-line="${x.line}"` : ""}><span><b>${esc(x.name)}</b><small>${esc(x.note)}</small></span><span class="amt">${esc(money(x.amount, c))}</span><i style="width:${(x.amount / top * 100).toFixed(1)}%"></i></div>`).join("") +
      `<div class="csum"><span>Drawn work</span><span class="amt">${esc(money(e.drawn, c))}</span></div><p class="muted" style="font-size:11.5px;margin:6px 4px">Allowances and markups (${esc(money(e.total - e.drawn, c))}) are not spread over packages.</p>`;
  } else $("#costRows").innerHTML = e.rows.map(r => `<div class="crow" data-line="${r.line}" title="${esc(r.name)}: ${r.count} placed, ${esc(quantityText(r.one, r.unit))} each, at ${esc(money(r.rate, c))} per ${esc(r.unit)} (line ${r.line})"><span><b>${esc(r.name)}</b><small>${r.labour ? `${Math.round(r.quantity).toLocaleString("en-US")} person-hours (crew × hours × ${r.days} working days) at ${esc(money(r.rate, c))}${r.high > r.low ? ` (${esc(money(r.low, c))} to ${esc(money(r.high, c))})` : ""}` : r.kind === "mitigation" ? `treating a risk: decided, so certain` : r.kind === "work" ? `the package's own work${r.high > r.low ? `, ${esc(money(r.low, c))} to ${esc(money(r.high, c))}` : ""}` : r.unit === "piece" ? `${Math.round(r.quantity)} piece${Math.round(r.quantity) === 1 ? "" : "s"}` : (r.count > 1 ? r.count + " × " : "") + esc(quantityText(r.one, r.unit))}${r.kind === "work" ? "" : ` at ${esc(money(r.rate, c))}/${esc(r.unit)}`}</small></span><span class="amt">${base ? moved(nowRows[r.name] || 0, base.rows[r.name] || 0) : ""}${esc(money(r.amount, c))}<small class="share">${shareText(r.amount, e.total)}</small></span><i style="width:${(r.amount / Math.max(1, e.rows[0].amount) * 100).toFixed(1)}%"></i></div>`).join("") +
    `<div class="csum"><span>Drawn work</span><span class="amt">${esc(money(e.drawn, c))}</span></div>` +
    e.lines.map(l => `<div class="crow line" data-line="${l.line}"><span><b>${esc(l.what)}</b><small>${l.kind === "markup" ? `${l.percent}% of ${esc(money(l.on, c))}` : "allowance"}</small></span><span class="amt">${esc(money(l.amount, c))}</span></div>`).join("") +
    `<div class="csum total"><span>Total</span><span class="amt">${esc(money(e.total, c))}</span></div>`;
  // what is not priced, each with a way to price it here: the line is written into the part in the code
  const units = [["per-cubic-metre", "m³"], ["per-square-metre", "m²"], ["per-metre", "m"], ["per-kilogram", "kg"], ["per-piece", "piece"]];
  const lib = libraryState();
  $("#costLibrary").innerHTML = (lib.live.length ? `<div class="libwarn"><b>${lib.live.length} rate${lib.live.length === 1 ? "" : "s"} used straight from the library</b> (${lib.live.map(r => esc(r.name)).join(", ")}): they would change under the model if the library did. <button id="costCopyRates">Copy into the model</button></div>` : "") +
    lib.superseded.map(s => `<div class="libwarn"><b>${esc(s.name)}</b> is superseded: copied from rev ${esc(s.from)}, the library is now rev ${esc(REVISION)}. <button data-update="${esc(s.name)}">See the difference and update</button></div>`).join("");
  $("#costMissing").innerHTML = e.unpriced.length ? `<b>Not priced (${e.unpriced.length})</b><span class="muted"> left out of the total, not counted as free. Price one here and the line is written into its part:</span>` +
    e.unpriced.map(u => { const p = model.parts[u.index]; return `<form class="priceit" data-index="${u.index}"><b>${esc(u.name)}${u.count > 1 ? ` × ${u.count}` : ""}</b><span><input name="rate" type="number" min="0" step="any" placeholder="rate" aria-label="Rate for ${esc(u.name)}"><select name="unit" aria-label="per">${units.map(([w, unit]) => `<option value="${w}">per ${unit} (${esc(quantityText(quantityOfPart(p, unit), unit))})</option>`).join("")}<optgroup label="or a rate from the library (the rate box is left empty)">${RATE_LIST.map(r => `<option value="${r.name}">${esc(r.name.replace(/-rate$/, "").replace(/-/g, " "))}: ${esc(money(r.rate, c))}/${r.unit}${r.high > r.low ? `, ${esc(money(r.low, c))} to ${esc(money(r.high, c))}` : ""} (${esc(quantityText(quantityOfPart(p, r.unit), r.unit))})</option>`).join("")}</optgroup></select><button>Price it</button></span></form>`; }).join("")
    : `<span class="muted">Every placed part is priced.</span>`;
}
// the estimate's lines by name, for a baseline: two lines of one name (a part and its crew, say) add up, never overwrite
function rowsByName(rows) { const o = {}; for (const r of rows) o[r.name] = (o[r.name] || 0) + r.amount; return o; }
// the money month by month, from the schedule: each package's cost spread evenly over its working days on the model's
// calendar (holidays and all), every month from the first to the last listed, a month with nothing spent as nothing
function monthlySpend() {
  const pc = packageCosts(), by = new Map(), working = d => workdays(d) !== workdays(d - 1), key = d => new Date(d * 864e5).toISOString().slice(0, 7);
  for (const p of sched.rows) { const v = pc.get(p.name); if (!v) continue; const days = []; for (let d = p.start; d <= p.finish; d++) if (working(d)) days.push(d); if (!days.length) days.push(p.start); for (const d of days) by.set(key(d), (by.get(key(d)) || 0) + v / days.length); }
  const keys = [...by.keys()].sort(); if (!keys.length) return [];
  const out = []; for (let [y, m] = keys[0].split("-").map(Number); `${y}-${String(m).padStart(2, "0")}` <= keys[keys.length - 1]; m === 12 ? (y++, m = 1) : m++) { const k = `${y}-${String(m).padStart(2, "0")}`; out.push([k, by.get(k) || 0]); }
  return out;
}
const monthText = (k, year = true) => year ? fmonth(k) : fmonthOnly(k + "-15");
function toggleEstimate(open = $("#estimate").hidden) {
  if (open && !hasPrices()) return;
  if (open) { toggleLook(false); toggleInspect(false, false); if (!$("#plan").hidden) togglePlan(false); $("#history").hidden = true; }
  $("#estimate").hidden = !open; $("#vCost").setAttribute("aria-expanded", open); if (open) estimatePanel(); inset();
}
$("#vCost").onclick = () => toggleEstimate();
$("#costClose").onclick = () => toggleEstimate(false);
// ---- the rate library, as BASIS has it: a model copies a library rate in when it uses it, with the library's name and
// revision; one used without a copy is live (it would change if the library did) and is flagged, one copy-click away;
// a copy the library has since revised is superseded, and updating it shows the difference first
// a rate's line without where it came from: a new revision of the library that leaves a rate's numbers as they were
// does not make a copy of it superseded
const bare = line => line.trim().replace(/,?\s*source : "[^"]*"/, "");
function libraryState() {
  const code = editor.code, defined = new Set(model.names.map(n => n.name)), used = new Set([...code.matchAll(/\bprice : ([\w-]+-rate)\b/g)].map(m => m[1]));
  const live = RATE_LIST.filter(r => used.has(r.name) && !defined.has(r.name));
  const superseded = [];
  for (const line of code.split("\n")) { const m = /^([\w-]+-rate) : (.*)$/.exec(line), from = m && copiedFrom(line), now = m && RATE_LIST.find(r => r.name === m[1]); if (from && now && from.revision !== REVISION && bare(line) !== bare(now.line)) superseded.push({ name: m[1], was: line.trim(), now: now.line, from: from.revision }); }
  return { live, superseded };
}
function copyRates(rates) {
  const lines = editor.code.split("\n"); let k = 0; while (k < lines.length && /^\s*--/.test(lines[k])) k++;
  if (/^changes : \[/.test(lines[k] || "")) { while (k < lines.length && !/^\]/.test(lines[k])) k++; k += 2; }
  lines.splice(k, 0, `-- ===== rates copied from the library (${LIBRARY} rev ${REVISION}): they stay as they are until updated here`, ...rates.map(r => r.line), "");
  editor.setCode(lines.join("\n")); store.set("pide.code." + doc.id, editor.code); rebuild(); toast(`${rates.length} rate${rates.length === 1 ? "" : "s"} copied into the model from ${LIBRARY} rev ${REVISION}`);
}
function updateRate(name) {
  const st = libraryState(), s = st.superseded.find(x => x.name === name); if (!s) return false;
  if (!confirm(`Update ${name} to the library's revision ${REVISION}?\n\nNow:\n${s.was}\n\nThe library says:\n${s.now}`)) return false;
  editor.setCode(editor.code.split("\n").map(l => l.trim() === s.was ? s.now : l).join("\n")); store.set("pide.code." + doc.id, editor.code); rebuild(); toast(`${name} updated to ${LIBRARY} rev ${REVISION}`); return true;
}
// writing a price into a part: a new field just under its first line, indented as its other fields are
$("#costMissing").addEventListener("submit", e => {
  e.preventDefault(); const f = e.target.closest("form.priceit"); if (!f) return; const p = model.parts[+f.dataset.index], rate = +f.elements.rate.value;
  const fromLibrary = /-rate$/.test(f.elements.unit.value);
  // a library rate is copied in first, so the model keeps its own
  if (fromLibrary && !model.names.some(n => n.name === f.elements.unit.value)) { const r = RATE_LIST.find(x => x.name === f.elements.unit.value); if (r) { copyRates([r]); setTimeout(() => { const g = $("#costMissing").querySelector(`form.priceit[data-index="${f.dataset.index}"]`); if (g) { g.elements.unit.value = r.name; g.requestSubmit(); } }, 400); return; } }
  if (!p || (!fromLibrary && (!(rate >= 0) || f.elements.rate.value === ""))) { f.elements.rate.focus(); return; }
  const lines = editor.code.split("\n"), at = p.line - 1, next = lines.slice(at + 1).find(l => l.trim() && !/^\s*--/.test(l)), indent = next && /^\s+/.test(next) ? next.match(/^\s+/)[0] : "  ";
  lines.splice(at + 1, 0, fromLibrary ? `${indent}price : ${f.elements.unit.value}` : `${indent}price : ${f.elements.unit.value} ${rate}`); editor.setCode(lines.join("\n")); store.set("pide.code." + doc.id, editor.code); rebuild();
  const shared = model.parts.filter(q => q !== p && q.line === p.line).map(q => q.name);
  toast(`${p.name} priced: written into the code on line ${at + 2}${shared.length ? `, which also makes ${shared.join(", ")}: they are priced too` : ""}`);
});
$("#costBase").onclick = e => {
  if (e.target.id === "costRebase") { const est = estimateOf(model); store.set("pide.baseline." + doc.id, { when: ftime(), total: est.total, rows: rowsByName(est.rows) }); toast("Kept as the baseline: changes from here show against it"); estimatePanel(); }
  if (e.target.id === "costUnbase") { store.set("pide.baseline." + doc.id, null); estimatePanel(); }
};
$("#costLibrary").onclick = e => { if (e.target.id === "costCopyRates") copyRates(libraryState().live); const u = e.target.closest("[data-update]"); if (u) updateRate(u.dataset.update); };
$("#costBy").onclick = e => { const b = e.target.closest("[data-by]"); if (b) { estimatePanel.by = b.dataset.by; estimatePanel(); } };
$("#costTotal").addEventListener("click", () => { const t = $("#costTotal").textContent; navigator.clipboard.writeText(t).then(() => toast(`Copied ${t}`), () => {}); });
$("#estimate").addEventListener("click", e => { const h = e.target.closest("h5"); if (!h || !h.closest("#estimate")) return; h.classList.toggle("folded"); let n = h.nextElementSibling; while (n && n.tagName !== "H5") { n.classList.toggle("foldedaway", h.classList.contains("folded")); n = n.nextElementSibling; } });
$("#costSpread").addEventListener("change", e => { const b = e.target.closest("[data-off]"); if (!b) return; const off = estimatePanel.off || (estimatePanel.off = new Set()); b.checked ? off.delete(b.dataset.off) : off.add(b.dataset.off); estimatePanel(); });
document.addEventListener("click", e => { if (e.target.id === "planLevel") levelNow(); });
$("#costRisks").onclick = e => { const r = e.target.closest("[data-line]"); if (r && +r.dataset.line) editor.goLine(+r.dataset.line); };
$("#costRows").onclick = e => { const r = e.target.closest("[data-line]"); if (r) editor.goLine(+r.dataset.line); };
// P4 Today: the plan on today's date (or its nearer end); P7 a three-week look-ahead from the day shown, as a CSV
$("#ganttToday").onclick = () => { if (!sched) return; const t = Math.floor(Date.now() / 864e5); planAt.day = Math.max(sched.first, Math.min(sched.last, t)); planApply(); planPanel(); ganttShow(planAt.day); toast(t < sched.first ? "Today is before the plan starts: showing its first day" : t > sched.last ? "Today is after the plan ends: showing its last day" : `Today, ${dayText(t)}`); };
$("#ganttAhead").onclick = () => { if (!sched) return; const from = planAt.day, to = from + 21, q = v => /[",]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v;
  const rows = sched.rows.filter(p => p.start <= to && p.finish >= from).sort((a, b) => a.start - b.start), held = heldBy(sched, from);
  const csv = ["Activity,Area,Start,Finish,Working days,Float,Crew,Crew size,Held by", ...rows.map(p => [p.name, p.area, dayISO(p.start), dayISO(p.finish), p.days, p.slack, p.crew || "", p.crew ? p.crewSize : "", [...(held.get(p.name) || [])].join(" ")].map(q).join(","))].join("\n") + "\n";
  save(new Blob([csv], { type: "text/csv" }), `${fileBase()}-look-ahead-${dayISO(from)}.csv`); toast(`Three-week look-ahead from ${dayText(from)}: ${rows.length} activities`); return csv; };
$("#costCSV").onclick = () => { save(new Blob([estimateCSV(estimated, byPackage(model))], { type: "text/csv" }), `${fileBase()}${revSuffix()}-estimate.csv`); toast(`Estimate saved as a CSV: ${estimated.rows.length} line${estimated.rows.length === 1 ? "" : "s"}${estimated.unpriced.length ? `, ${estimated.unpriced.length} not priced` : ""}, ready for a spreadsheet`); };
$("#costSprout").onclick = () => { save(new Blob([revLine() + estimateSprout(estimated, model.assembly ? model.assembly.name : doc.title)], { type: "text/plain" }), `${fileBase()}${revSuffix()}-estimate.sp`); toast("Estimate saved as Sprout"); };

// a package line with a new start and finish, or null when its dates are not written as dates there (given by a name,
// say): the planned dates only, by name when they are named (start : …, finish : …), else the two right after the area.
// started and finished, the days it really happened, are never touched here.
function withDates(line, start, finish) {
  const DATE = "\\d{4}-\\d{2}-\\d{2}";
  if (/\bstart : |\bfinish : /.test(line)) {
    const s = new RegExp(`(\\bstart : )(${DATE})`), f = new RegExp(`(\\bfinish : )(${DATE})`);
    if (!s.test(line) || !f.test(line)) return null;
    return line.replace(s, (m, a) => a + dayISO(start)).replace(f, (m, a) => a + dayISO(finish));
  }
  const m = new RegExp(`(package \\[\\s*(?:"(?:[^"\\\\]|\\\\.)*"|[\\w-]+)\\s*,\\s*)(${DATE})(\\s*,\\s*)(${DATE})`).exec(line);
  if (!m) return null;
  return line.slice(0, m.index) + m[1] + dayISO(start) + m[3] + dayISO(finish) + line.slice(m.index + m[0].length);
}

// an activity whose dates CPM works out has no dates on its line: moving it later writes a not-before day (or moves the
// one it has), and stretching it writes its new length in working days. Earlier than what it follows allows, CPM keeps
// it where it is; the line says only what was asked.
function withLength(line, p, start, finish) {
  let out = line;
  const days = Math.max(1, workdays(finish) - workdays(start - 1)), was = Math.max(1, workdays(p.finish) - workdays(p.start - 1));
  const moved = finish - start === p.finish - p.start;   // the whole bar dragged: a move, not a new length (weekends crossed don't count)
  if (days !== was && !p.milestone && !moved) {
    const named = /(\bdays : )(\d+(?:\.\d+)?)/, given = /(activity \[\s*(?:"(?:[^"\\]|\\.)*"|[\w-]+)\s*,\s*)(\d+(?:\.\d+)?)(?=\s*[,\]])/;
    if (named.test(out)) out = out.replace(named, (m, a) => a + days); else if (given.test(out)) out = out.replace(given, (m, a) => a + days); else return null;
  }
  if (start !== p.start) {
    const nb = /(\bnot-before : )(\d{4}-\d{2}-\d{2})/;
    if (nb.test(out)) out = out.replace(nb, (m, a) => a + dayISO(start));
    else if (start > p.start) { const end = /\]\s*(--.*)?$/; if (!end.test(out)) return null; out = out.replace(end, (m, note) => `, not-before : ${dayISO(start)}]${note ? "   " + note : ""}`); }
  }
  return out;
}

// ---- the Gantt chart: the packages in build order on a calendar, under the model. Drag a bar to move a package,
// drag its right end to make it longer or shorter: the dates are written into the code. Click the calendar to see
// the model on that day. Exports for Primavera P6 (XER) and as a CSV with P6's columns.
const gantt = { dayWidth: 18, drag: null, last: null };
// what each package costs: the priced components it installs (the estimate's markups are not spread)
// worked out once a schedule (the Gantt asks on every redraw, every scroll and every day played), anew on each build
function packageCosts() {
  if (sched && packageCosts.for === sched) return packageCosts.last;
  const out = packageCostsNow(); packageCosts.for = sched; packageCosts.last = out; return out;
}
function packageCostsNow() {
  const costs = new Map(); if (!sched || !(model.parts.some(p => p.price) || sched.rows.some(p => workOf(model, p)))) return costs; const byName = new Map(model.assembly.comps.map(c => [c.name, c]));
  // and what each installs that has no price, so a package's cost is never shown as whole when it is not
  costs.unpriced = new Map();
  for (const p of sched.rows) { const w = workOf(model, p); let sum = w ? w.likely : 0, none = 0; for (const n of p.installs) { const c = byName.get(n), v = c && componentCost(model, c); if (v) sum += v; else if (c && v === null) none++; } if (sum) costs.set(p.name, sum); if (none) costs.unpriced.set(p.name, none); }
  return costs;
}
function drawGantt() {
  if (!sched || $("#gantt").hidden) return;
  const costs = packageCosts(), currency = (model.estimate && model.estimate.currency) || "";
  // worked out once for each build of the schedule: at once for a small plan, in the worker for a large one
  if (!sched.forecast && !sched.forecastPending) {
    const fe = hasPrices() ? estimateOf(model) : null;   // time and cost in the same runs
    if (sched.rows.length <= BIG) sched.forecast = forecast(sched, 5000, 1, fe);
    else { const s = sched; s.forecastPending = true; inWorker("forecast", forecastInput(s), 5000, 1, fe).then(f => { s.forecast = f; s.forecastPending = false; if (s === sched) drawGantt(); }, e => { s.forecastPending = false; toast("The forecast could not be worked out: " + e.message); }); }
  }
  // earned value on a day: each package's budget times how far it has got, as recorded
  // (kept a day at a time for this schedule: the curve asks every day up to the one shown, on every redraw)
  const earnedOn = sched.earnedOn || (sched.earnedOn = new Map());
  const earned = costs.size ? d => { if (!earnedOn.has(d)) earnedOn.set(d, sched.rows.reduce((s, p) => s + (costs.get(p.name) || 0) * progressOf(p, d, true), 0)); return earnedOn.get(d); } : null;
  // AWP: a package not yet started is ready to release to the field when no open constraint holds it
  const held = heldBy(sched, planAt.day);
  // only the rows on screen, with a margin either side: redrawn as the chart scrolls past them
  const scroller = $("#ganttBody"), first = Math.max(0, Math.floor((scroller.scrollTop - GANTT_HEAD) / GANTT_ROW) - 30), view = [first, first + Math.ceil((scroller.clientHeight || 400) / GANTT_ROW) + 60];
  gantt.view = view;
  const baseline = ganttBaseline();
  const g = ganttChart(sched, { view, today: Math.floor(Date.now() / 864e5), baseline, criticalOnly: planAt.critical, folded: gantt.folded, colourOf: areaColour, earned, forecast: sched.forecast, grouped: !!gantt.grouped, costs, money: v => money(v, currency), day: planAt.day, dayWidth: gantt.dayWidth, table: ganttTable(), real: planAt.real, shown: planAt.shown, standing: name => { const s = standing(sched, name, planAt.day, planAt.real); if (s !== "not started" && s !== "held") return s; const p = sched.by.get(name); if (!p || p.start - planAt.day > 21) return ""; const h = held.get(name); return h && h.size ? `held by ${[...h].join(", ")}` : "ready to release"; } });   // the three-week look-ahead
  gantt.last = g; const body = $("#ganttBody"), keep = [body.scrollLeft, body.scrollTop];
  body.innerHTML = g.svg; body.scrollLeft = keep[0]; body.scrollTop = keep[1]; pinGantt();
  const crit = sched.rows.filter(p => p.critical).length, late = sched.rows.filter(p => p.slack < 0).length, years = new Date(sched.first * 864e5).getUTCFullYear() !== new Date(sched.last * 864e5).getUTCFullYear();
  // against the baseline: how many now finish later than it had them
  const slipped = baseline ? sched.rows.filter(p => baseline.has(p.name) && p.finish > baseline.get(p.name).finish).length : 0;
  $("#ganttSum").title = ""; $("#ganttSum").textContent = `${sched.rows.length} package${sched.rows.length === 1 ? "" : "s"} · ${sched.gates.length} gate${sched.gates.length === 1 ? "" : "s"} · ${dayText(sched.first, years)} to ${dayText(sched.last)} · ${crit} critical (${sched.workingDays} working days end to end)${late ? ` · ${late} behind (negative float)` : ""}${sched.problems.length ? ` · ${sched.problems.length} out of order` : ""}${baseline ? ` · ${slipped ? `${slipped} later than the baseline` : "on the baseline"}` : ""}`; $("#ganttSum").title = $("#ganttSum").textContent;
  for (const b of document.querySelectorAll("#ganttReal button")) { b.classList.toggle("on", (b.dataset.r === "1") === planAt.real); b.setAttribute("aria-pressed", (b.dataset.r === "1") === planAt.real); }
  for (const x of $("#ganttLook").children) x.setAttribute("aria-pressed", x.classList.contains("on"));
  $("#ganttBase").classList.toggle("on", !!baseline); $("#ganttBase").setAttribute("aria-pressed", !!baseline);
  $("#ganttPlay").textContent = planAt.timer ? "❚❚" : "▶";
  // while the days run, keep the day in sight
  if (planAt.timer) { const body = $("#ganttBody"), px = g.x(planAt.day), table = ganttTable(); if (px - body.scrollLeft > body.clientWidth - 60 || px - body.scrollLeft < table) { body.scrollLeft = Math.max(0, px - table - 40); pinGantt(); } }
}
function pinGantt() { const p = $("#ganttBody .pinned"); if (p) p.setAttribute("transform", `translate(${$("#ganttBody").scrollLeft},0)`); }
$("#ganttBody").addEventListener("scroll", () => {
  pinGantt();
  // past the rows drawn: draw the ones now on screen (once a frame at most)
  const b = $("#ganttBody"), top = Math.floor((b.scrollTop - GANTT_HEAD) / GANTT_ROW), bottom = top + Math.ceil(b.clientHeight / GANTT_ROW);
  if (gantt.view && (top < gantt.view[0] || bottom > gantt.view[1]) && !gantt.frame) gantt.frame = requestAnimationFrame(() => { gantt.frame = 0; drawGantt(); });
}, { passive: true });
// a big plan opens as its work areas, each folded to one summary bar: the shape of the job first, its packages a click
// deeper (By area off shows them all). A smaller one opens as it always has, every package in build order.
const GANTT_FOLD = 150;
function ganttFold(area) { if (!gantt.folded) gantt.folded = new Set(); gantt.folded.has(area) ? gantt.folded.delete(area) : gantt.folded.add(area); drawGantt(); }
function ganttFirstView() {
  const big = sched.rows.length > GANTT_FOLD, key = doc.id + (big ? ":big" : "");   // again when a model grows past it
  if (gantt.firstFor === key) return false; gantt.firstFor = key; gantt.grouped = big; gantt.folded = big ? new Set(sched.rows.map(p => p.area)) : null;
  $("#ganttGroup").setAttribute("aria-pressed", big); $("#ganttGroup").classList.toggle("on", big); return true;
}
function toggleGantt(open = $("#gantt").hidden) {
  if (open && !sched) { toast(model && model.assembly ? "This model has no schedule yet: give its assembly a package or an activity (activity [\"Area\", 5, after : [...]])" : "The Gantt shows an assembly's schedule: this model has no assembly yet"); return; }
  if (!open && $("#plan").hidden) { clearInterval(planAt.timer); planAt.timer = 0; planAt.shown = ""; planAt.critical = false; view.showBoxes(null); }
  $("#gantt").hidden = !open; $("#viewPane").classList.toggle("gantting", open); $("#vGantt") && $("#vGantt").setAttribute("aria-pressed", open);
  planApply(); if (open) { const first = ganttFirstView(); drawGantt(); const g = gantt.last; if (g) { $("#ganttBody").scrollLeft = Math.max(0, g.x(sched.first) - ganttTable() - 2 * gantt.dayWidth); pinGantt(); } if (first && gantt.grouped) ganttZoom(0); }
  view.resize();
}
// the width of the Gantt's table on the left: the chart is drawn with it, and a click right of it is on the calendar
function ganttTable() { return phone() ? 128 : 430; }
function ganttDay(day) { planAt.day = Math.max(sched.first, Math.min(sched.last, day)); planApply(); planPanel(); }
// scroll the Gantt so a day (and, given one, a row) is in sight, leaving it where it is when it already is
function ganttShow(day, row = -1) {
  const body = $("#ganttBody"), g = gantt.last; if (!g || $("#gantt").hidden) return;
  if (day !== null) { const px = g.x(day), table = ganttTable(); if (px - body.scrollLeft > body.clientWidth - 60 || px - body.scrollLeft < table + 10) body.scrollLeft = Math.max(0, px - table - Math.min(120, (body.clientWidth - table) / 3)); }
  if (row >= 0) { const top = GANTT_HEAD + row * GANTT_ROW; if (top < body.scrollTop + GANTT_HEAD) body.scrollTop = top - GANTT_HEAD; else if (top + GANTT_ROW > body.scrollTop + body.clientHeight) body.scrollTop = top + GANTT_ROW - body.clientHeight + 4; }
  pinGantt();
}
// zoom about a point (the middle of the calendar, or the pointer), so the day under it stays under it; down to a day
// a pixel, so years of work fit on one screen
function ganttZoom(factor, at = null) {
  const body = $("#ganttBody"), table = ganttTable(), g = gantt.last; if (!g || !sched) return;
  const px = at ?? table + (body.clientWidth - table) / 2, day = (body.scrollLeft + px - table) / gantt.dayWidth + g.from;
  const fit = Math.max(1, (body.clientWidth - table - 16) / Math.max(1, (g.width - table) / gantt.dayWidth));
  gantt.dayWidth = factor === 0 ? fit : Math.max(Math.min(1, fit), Math.min(48, gantt.dayWidth * factor));
  drawGantt(); body.scrollLeft = factor === 0 ? 0 : Math.max(0, (day - gantt.last.from) * gantt.dayWidth + table - px); pinGantt();
  if (gantt.view) drawGantt();   // the rows in sight may have changed with the scroll
}
$("#ganttBody").addEventListener("wheel", e => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); ganttZoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - $("#ganttBody").getBoundingClientRect().left); }, { passive: false });
// the keyboard on the Gantt: up and down go from package to package (its CORE shown, as a click does), left and
// right move the day shown (Shift: a week), Home and End the plan's first and last day, + and − zoom, 0 fits it all,
// T is today, Space plays the days, Enter goes to the package's line; each move said aloud for a screen reader
$("#ganttBody").addEventListener("keydown", e => {
  if (!sched || e.ctrlKey || e.metaKey || e.altKey) return; const g = gantt.last; if (!g) return;
  const rows = g.rows.filter(r => r.kind === "package" || r.kind === "gate" || r.kind === "area"), at = rows.findIndex(r => r.name === (gantt.cursor || planAt.shown));
  const say = t => { $("#ganttSay").textContent = t; }, k = e.key;
  const pick = i => { const r = rows[Math.max(0, Math.min(rows.length - 1, i))]; if (!r) return; gantt.cursor = r.name;
    if (r.kind === "area") { if (planAt.shown) planShow(planAt.shown); ganttShow(null, g.rows.indexOf(r)); say(`${r.label}, a work area: ${r.count} packages, ${dayText(r.start)} to ${dayText(r.finish)}${r.critical ? ", critical" : ""}; Enter ${r.folded ? "opens" : "folds"} it`); return; }
    if (planAt.shown !== r.name) planShow(r.name); ganttShow(null, g.rows.indexOf(r));
    say(r.kind === "gate" ? `${r.name}, gate: ${r.what}, due ${dayText(r.by)}` : `${r.name}, ${r.area}: ${dayText(r.start)} to ${dayText(r.finish)}, ${r.days} working days, float ${r.slack}${r.critical ? ", critical" : ""}`); };
  const toDay = d => { ganttDay(d); ganttShow(planAt.day); const n = {}; for (const r of sched.rows) { const s = standing(sched, r.name, planAt.day, planAt.real); n[s] = (n[s] || 0) + 1; } say(`${dayText(planAt.day)}: ${Object.entries(n).map(([s, c]) => `${c} ${s}`).join(", ")}`); };
  if (k === "ArrowDown" || k === "ArrowUp") pick(at < 0 ? (k === "ArrowDown" ? 0 : rows.length - 1) : at + (k === "ArrowDown" ? 1 : -1));
  else if (k === "ArrowRight" || k === "ArrowLeft") toDay(planAt.day + (k === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 7 : 1));
  else if (k === "Home") toDay(sched.first); else if (k === "End") toDay(sched.last);
  else if (k === "+" || k === "=") ganttZoom(1.4); else if (k === "-" || k === "_") ganttZoom(1 / 1.4); else if (k === "0") ganttZoom(0);
  else if (k === "t" || k === "T") $("#ganttToday").click();
  else if (k === " ") planPlay();
  else if (k === "Enter" && at >= 0) { const r = rows[at]; if (r.kind === "area") ganttFold(r.area); else if (r.line) editor.goLine(r.line); }
  else return;
  e.preventDefault(); e.stopPropagation();
});
function moveDates(name, start, finish) {
  const p = sched.by.get(name); if (!p || finish < start) return false;
  const lines = editor.code.split("\n"), k = p.line - 1; if (!lines[k]) return false;
  const next = p.computed ? withLength(lines[k], p, start, finish) : withDates(lines[k], start, finish);
  if (next === null) { toast(p.computed ? `${name}'s length is not written as a number on its line, so it is left as it is` : `${name}'s dates are not written as dates on its line, so they are left as they are`); drawGantt(); return false; } if (next === lines[k]) { drawGantt(); return false; }
  lines[k] = next; editor.setCode(lines.join("\n")); store.set("pide.code." + doc.id, editor.code); rebuild(); return true;
}
$("#ganttBody").addEventListener("pointerdown", e => {
  const g = gantt.last; if (!g) return; const r = $("#ganttBody").getBoundingClientRect(), px = e.clientX - r.left + $("#ganttBody").scrollLeft;
  const grip = e.target.closest("[data-grip]"), bar = e.target.closest("[data-bar]");
  if (grip || bar) { const name = (grip || bar).dataset.grip || (grip || bar).dataset.bar, p = sched.by.get(name); gantt.drag = { name, end: !!grip, x0: e.clientX, start: p.start, finish: p.finish, el: $("#ganttBody").querySelector(`[data-bar="${CSS.escape(name)}"]`), w0: 0, moved: 0 }; gantt.drag.w0 = +gantt.drag.el.getAttribute("width"); gantt.drag.bx = +gantt.drag.el.getAttribute("x"); $("#ganttBody").setPointerCapture(e.pointerId); e.preventDefault(); return; }
  // a work area's row opens or folds it (its packages a click deeper)
  const area = e.target.closest("[data-name^='area:']"); if (area && e.clientX - r.left <= ganttTable()) { ganttFold(area.dataset.name.slice(5)); return; }
  const row = e.target.closest("[data-name]:not([data-name^='area:'])");
  if (e.clientX - r.left > ganttTable()) ganttDay(g.dayAt(px));
  if (row) { gantt.cursor = null; planShow(row.dataset.name); }
});
$("#ganttBody").addEventListener("pointermove", e => {
  const d = gantt.drag; if (!d) return; const days = Math.round((e.clientX - d.x0) / gantt.dayWidth); d.moved = days;
  if (d.end) d.el.setAttribute("width", Math.max(gantt.dayWidth * 0.6, d.w0 + days * gantt.dayWidth)); else d.el.setAttribute("x", d.bx + days * gantt.dayWidth);
  $("#ganttSum").textContent = `${d.name}: ${dayText(d.end ? d.start : d.start + days, false)} to ${dayText(d.finish + days, false)}`;
});
$("#ganttBody").addEventListener("pointerup", () => {
  const d = gantt.drag; gantt.drag = null; if (!d) return;
  if (!d.moved) { planShow(d.name); return; }
  const start = d.end ? d.start : d.start + d.moved, finish = Math.max(start, d.finish + d.moved), row = sched && sched.by.get(d.name);
  if (row && row.taskiap && TS) { TS.change(row.taskiap, { start: tkIso(start), finish: tkIso(finish) }, `moved on Xtrůd's Gantt to ${dayText(start, false)}–${dayText(finish, false)}`, "Xtrůd"); loadTaskiap();
    toast(`${d.name} now ${dayText(start, false)} to ${dayText(finish, false)}, in TaskIAP's schedule`); return; }
  if (moveDates(d.name, start, finish)) {
    // CPM has the last word on an activity's dates: say where it really went when that is not where it was dropped
    const q = sched && sched.by.get(d.name), held = q && q.computed && (q.start !== start || q.finish !== finish);
    toast(held ? `${d.name} now ${dayText(q.start, false)} to ${dayText(q.finish, false)}: CPM puts it there, from what it follows and its calendar (written into the code)` : `${d.name} now ${dayText(start, false)} to ${dayText(finish, false)}: written into the code`);
  } else drawGantt();
});
// ---- the installation work package sheet (AWP): one page for the crew. What it installs, with quantities and cost;
// what it waits for and whether each is cleared; its dates, float, crew and budget; and a picture of only its work.
async function iwpSheet(name) {
  const p = sched.rows.find(r => r.name === name); if (!p) return; const c = (model.estimate && model.estimate.currency) || "", costs = packageCosts(), held = heldBy(sched, planAt.day).get(name);
  // the picture: only what it installs, framed, the rest hidden for a moment
  const keepHidden = new Set(hiddenKeys), keepIso = isolated, mine = new Set(p.installs.map(n => "c:" + n)); hiddenKeys.clear();
  for (const b of view.bodies) if (!mine.has(b.key)) hiddenKeys.add(b.key);
  const keepPlan = [new Set(planHidden), new Set(planGhost)]; planHidden.clear(); planGhost.clear(); view.showProgress(null); applyVis();
  const cam = view.getCamera(), boxes = p.installs.map(n => view.boxOf("c:" + n)).filter(b => b && !b.isEmpty());
  if (boxes.length) { const all = boxes.reduce((a, b) => a.union(b), boxes[0].clone()), r = all.getSize(new view.camera.position.constructor()).length() / 2; view._go(all.getCenter(new view.camera.position.constructor()), view.camera.position.clone().sub(view.controls.target).normalize(), Math.max(5, r * 1.1), false); }
  const shot = await new Promise(r => setTimeout(async () => r(await viewImage()), 60)), url = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(shot); });
  hiddenKeys.clear(); for (const k of keepHidden) hiddenKeys.add(k); isolated = keepIso; view.setCamera(cam); planApply();
  const byName = new Map(model.assembly.comps.map(x => [x.name, x])), rows = p.installs.map(n => { const comp = byName.get(n), part = comp && model.parts[model.partOf.get(comp.part)], v = comp && componentCost(model, comp);
    return `<tr><td>${esc(n.replace(/<\d+>$/, ""))}</td><td>${part ? esc(part.name) : ""}</td><td>${part && part.price ? esc(quantityText(quantityOfPart(part, part.price.unit, part.price.density || 7850, part.price.thickness, part.price.count), part.price.unit)) : ""}</td><td class="n">${v ? esc(money(v, c)) : "not priced"}</td></tr>`; }).join("");
  const waits = (p.links || []).map(l => { const q = sched.by.get(l.name), gate = q && q.what !== undefined, done = gate ? q.passed : q && q.finished !== null; return `<tr><td>${esc(l.name)}</td><td>${gate ? esc(q.kind || "constraint") : `package (${l.type}${l.lag ? " +" + l.lag + " days" : ""})`}</td><td>${gate ? "due " + dayText(q.by) : q ? dayText(q.finish) : ""}</td><td>${done ? "cleared" : "<b>open</b>"}</td></tr>`; }).join("");
  const html = `<!doctype html><html lang="en-CA"><meta charset="utf-8"><title>${esc(name)}: installation work package</title><style>body{font:14px/1.45 -apple-system,system-ui,sans-serif;color:#1c1f24;background:#f7f8fa;margin:28px auto;max-width:820px;padding:0 20px}h1{font-size:24px;margin:0}h2{font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#5a6270;margin:22px 0 6px}.meta{color:#5a6270}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:6px 8px;border-bottom:1px solid #e3e6ea}td.n{text-align:right;font-variant-numeric:tabular-nums}img{width:100%;border-radius:12px;border:1px solid #e3e6ea;margin-top:14px}.ready{display:inline-block;padding:3px 10px;border-radius:12px;background:${held && held.size ? "#c62828" : "#1f7a4d"};color:#fff;font-weight:700}@media print{body{background:#fff}}</style>
<h1>${esc(name)}</h1><div class="meta">Installation work package · ${esc(p.area)}${p.cwp ? " · " + esc(p.cwp) : ""} · ${esc(model.assembly.name)}</div>
<p><span class="ready">${held && held.size ? "held by " + esc([...held].join(", ")) : "ready to release"}</span></p>
<h2>When</h2><table><tr><td>Planned</td><td>${dayText(p.start)} to ${dayText(p.finish)} · ${p.days} working days</td></tr><tr><td>Float</td><td>${p.slack <= 0 ? "none: on the critical path" : p.slack + " working days"}</td></tr><tr><td>Recorded</td><td>${p.started !== null ? "started " + dayText(p.started) : "not started"}${p.finished !== null ? ", finished " + dayText(p.finished) : ""}</td></tr>${p.crew ? `<tr><td>Crew</td><td>${esc(p.crew)}, ${p.crewSize} on site</td></tr>` : ""}${costs.get(name) ? `<tr><td>Budget</td><td>${esc(money(costs.get(name), c))} of drawn work${costs.unpriced && costs.unpriced.get(name) ? `, and ${costs.unpriced.get(name)} not priced` : ""}</td></tr>` : ""}</table>
<h2>What it installs</h2><table><tr><th>Component</th><th>Part</th><th>Quantity</th><th class="n">Cost</th></tr>${rows || "<tr><td colspan=4>Nothing yet: say what it installs with installs : [...]</td></tr>"}</table>
<h2>What it waits for</h2><table>${waits || "<tr><td>Nothing</td></tr>"}</table>
<img src="${url}" alt="What ${esc(name)} installs">
<p class="meta">From ${esc(fileBase())}.sp in Xtrůd, ${fdate(new Date())}. Print it for the crew.</p></html>`;
  const w = window.open(URL.createObjectURL(new Blob([html], { type: "text/html" })), "_blank"); if (!w) save(new Blob([html], { type: "text/html" }), `${name}-work-package.html`);
  return html;
}
// a right click on a package in the Gantt: move it, stretch it, find it
$("#ganttBody").addEventListener("contextmenu", e => {
  e.preventDefault(); const row = e.target.closest("[data-name], [data-bar], [data-grip]"); if (!row || !sched) return;
  const name = row.dataset.name || row.dataset.bar || row.dataset.grip, p = sched.by.get(name); if (!p) return;
  const gate = p.what !== undefined, shift = (a, b) => () => moveDates(name, p.start + a, p.finish + b);
  const items = [{ head: name, note: gate ? `gate · due ${dayText(p.by, false)}` : `${p.area} · ${dayText(p.start, false)} to ${dayText(p.finish, false)} · ${p.slack !== undefined ? (p.slack <= 0 ? "critical" : p.slack + " working days to spare") : ""}` }];
  items.push(["Go to its line in the code", () => editor.goLine(p.line), ""]);
  if (!gate) {
    items.push(["Show its CORE on the model", () => planShow(name), ""], { line: true });
    items.push(["A day later", shift(1, 1), ""], ["A day earlier", shift(-1, -1), ""], ["A week later", shift(7, 7), ""], ["A day longer", shift(0, 1), ""], ["A day shorter", () => p.finish > p.start && moveDates(name, p.start, p.finish - 1), ""]);
  }
  if (!gate) items.push(["Work package sheet (IWP)", () => iwpSheet(name), ""]);
  items.push({ line: true }, ["See the model on its first day", () => ganttDay(gate ? p.by : p.start), ""], [planAt.critical ? "Show every package" : "Show the critical path alone", () => { planAt.critical = !planAt.critical; planApply(); planPanel(); }, ""]);
  openMenu(null, e, items);
});
// on a touch screen the page itself does not zoom, pop up its own menu or start a text selection where you work the
// model: two fingers on the view turn and size the model instead (iOS sends gesture events for its own pinch zoom)
for (const t of ["gesturestart", "gesturechange"]) document.addEventListener(t, e => { if (e.target.closest && e.target.closest("#viewPane, #gantt")) e.preventDefault(); }, { passive: false });
$("#viewPane").addEventListener("contextmenu", e => { if (e.target.closest("#vp")) e.preventDefault(); });   // the model has its own menu; panels over it get the page-wide one
$("#gantt").addEventListener("contextmenu", e => e.preventDefault());
document.addEventListener("selectstart", e => { if (e.target.closest && e.target.closest("#viewPane, #gantt, #tree, #hud") && !e.target.closest("input, textarea")) e.preventDefault(); });
$("#ganttZoomIn").onclick = () => ganttZoom(1.4);
$("#ganttZoomOut").onclick = () => ganttZoom(1 / 1.4);
$("#ganttReal").onclick = e => { const b = e.target.closest("button"); if (!b) return; planAt.real = b.dataset.r === "1"; planApply(); planPanel(); };
$("#ganttXER").onclick = () => { save(new Blob([toXER(sched, (fileBase() + revSuffix()).toUpperCase(), packageCosts())], { type: "text/plain" }), `${fileBase()}${revSuffix()}.xer`); toast(`${EXPORT_LOSSES.xer}. Saved for Primavera P6: activities, dates, actuals, what waits for what${packageCosts().size ? ", and each package's cost" : ""}`); };
$("#ganttCSV").onclick = () => { save(new Blob([toCSV(sched, packageCosts())], { type: "text/csv" }), `${fileBase()}${revSuffix()}-schedule.csv`); toast("Saved as a CSV with P6's column names"); };
// the schedule's baseline: each package's dates kept on a day (in this browser, by model), drawn under the plan as it
// is now so a slip shows, as P6's baseline bars do
function ganttBaseline() {
  const b = doc && store.get("pide.schedbase." + doc.id, null); if (!b || !b.rows) return null;
  const m = new Map(Object.entries(b.rows).map(([n, [start, finish]]) => [n, { start, finish }])); m.kept = b.kept; return m;
}
function keepBaseline() {
  if (!sched) return; store.set("pide.schedbase." + doc.id, { kept: Math.floor(Date.now() / 864e5), rows: Object.fromEntries(sched.rows.map(p => [p.name, [p.start, p.finish]])) });
  drawGantt(); toast(`Baseline kept: ${sched.rows.length} package${sched.rows.length === 1 ? "" : "s"} as planned today. A thin bar over each now shows where it was`);
}
$("#ganttBase").onclick = () => {
  const b = ganttBaseline(); if (!b) { keepBaseline(); return; }
  const r = $("#ganttBase").getBoundingClientRect();   // under the button, from a key as from the mouse
  openMenu(null, { clientX: r.left, clientY: r.bottom + 4 }, [{ head: "Baseline", note: `kept ${dayText(b.kept)}` }, ["Keep today's dates as the baseline instead", () => keepBaseline(), ""], ["Clear the baseline", () => { store.set("pide.schedbase." + doc.id, null); drawGantt(); toast("Baseline cleared"); }, ""]]);
};
$("#ganttClose").onclick = () => toggleGantt(false);
$("#ganttPlay").onclick = () => planPlay();
$("#ganttLook").onclick = e => { const b = e.target.closest("[data-look]"); if (!b) return; planAt.look = b.dataset.look; for (const x of $("#ganttLook").children) x.classList.toggle("on", x === b); planApply(); };
$("#ganttPath").onclick = () => { planAt.path = !planAt.path; $("#ganttPath").classList.toggle("on", planAt.path); $("#ganttPath").setAttribute("aria-pressed", planAt.path); planApply(); };
$("#ganttGroup").onclick = () => { gantt.grouped = !gantt.grouped; $("#ganttGroup").setAttribute("aria-pressed", gantt.grouped); $("#ganttGroup").classList.toggle("on", gantt.grouped); drawGantt(); };
// stand on the site, seen from behind, and run the days from the first: the building goes up around you
$("#ganttWatch").onclick = () => {
  if (!sched) return; if (planAt.timer) planPlay(); planAt.day = sched.first; planApply(); planPanel();
  startWalk(); if (view.walk) { walkView(true); view.walk.pitch = -0.18; } planPlay();
  walkNote("Watching it go up: walk about as it is built · Esc stops", 5000);
};
async function planImport(file) {
  let text = "", acts = [];
  // a file that is not text, or not a schedule at all, is said to be so rather than thrown at the page
  try { text = await file.text(); acts = /^%T\t|\n%T\t/.test(text) || /\.xer$/i.test(file.name) ? readXER(text) : readCSV(text); }
  catch (e) { toast(`${file.name} could not be read as a schedule: ${e.message}`); return { read: 0, matched: 0, moved: 0, added: 0, unmatched: 0 }; }
  if (!acts.length) { toast(/^\s*PK|\x00/.test(text.slice(0, 8)) ? `${file.name} is not text: save it from P6 as an XER, or as a CSV` : "No activities found in that file: it should be a P6 XER, or a CSV with Activity ID, Start and Finish"); return { read: 0, matched: 0, moved: 0, added: 0, unmatched: 0 }; }
  const pl = sched || { rows: [], gates: [], by: new Map() }, plainName = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const gateNamed = new Set(pl.gates.map(g => plainName(g.name)));
  const { changes, unmatched: missing } = matchUp(pl, acts), unmatched = missing.filter(a => !gateNamed.has(plainName(a.id)) && !gateNamed.has(plainName(a.name)));
  const lines = editor.code.split("\n"); let moved = 0;
  for (const c of changes) {
    if (!c.moved || !lines[c.line - 1]) continue; const k = c.line - 1, next = withDates(lines[k], c.start, c.finish), was = lines[k];
    // an activity CPM dates has no dates on its line to move, but what really happened is still written in
    if (next === null && !c.computed) continue; if (next !== null) lines[k] = next;
    for (const [key, v] of [["started", c.started], ["finished", c.finished]]) {
      const has = new RegExp(`(${key} : )(\\d{4}-\\d{2}-\\d{2}|false)`);
      if (has.test(lines[k])) lines[k] = lines[k].replace(has, (m, a) => a + (v === null ? "false" : dayISO(v)));
      else if (v !== null) lines[k] = lines[k].replace(/\]\s*(--.*)?$/, (m, note) => `, ${key} : ${dayISO(v)}]${note ? "   " + note : ""}`);
    }
    if (lines[k] !== was) moved++;
  }
  // what matched nothing is written into the assembly as new packages and gates, links and all, so the schedule lives in
  // the model; they install nothing until you say what each one builds
  // (only when none matched: a whole program coming in. When some matched, it is an update, and the rest are reported)
  const added = model && model.assembly && !changes.length ? writeActivities(lines, unmatched.filter(a => a.start !== null && a.finish !== null), pl, changes) : 0;
  if (moved || added) { editor.setCode(lines.join("\n")); store.set("pide.code." + doc.id, editor.code); rebuild(); }
  toast(`${acts.length} activit${acts.length === 1 ? "y" : "ies"} read: ${changes.length} matched a package, ${moved} changed its dates${added ? `, ${added} written in as new packages and gates` : ""}${unmatched.length - added > 0 ? `, ${unmatched.length - added} matched nothing` : ""}`);
  return { read: acts.length, matched: changes.length, moved, added, unmatched: unmatched.length };
}
// new activities as Sprout lines at the end of the assembly: a gate for a milestone, a package for the rest, in an
// order where each comes after what it waits for; each named by its activity id, made into a Sprout name
function writeActivities(lines, acts, pl, changes) {
  if (!acts.length) return 0;
  const plainName = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), s = JSON.stringify;
  const taken = new Set([...model.names.map(n => n.name), ...pl.rows.map(r => r.name), ...pl.gates.map(g => g.name), "right", "left"]), word = new Map();
  // an activity id already in the model (a package matched by id or name) is called by that package's name
  for (const c of changes) { const a = c.activity; if (a) word.set(a.id, c.name); }
  for (const r of [...pl.rows, ...pl.gates]) word.set(r.name, r.name);
  for (const a of acts) { let w = plainName(a.id || a.name) || "activity"; if (/^[0-9]/.test(w)) w = "activity-" + w; let n = 2, base = w; while (taken.has(w)) w = base + "-" + n++; taken.add(w); word.set(a.id, w); }
  // each after what it waits for
  const byId = new Map(acts.map(a => [a.id, a])), done = new Set(), order = [];
  const visit = (a, path = new Set()) => { if (done.has(a.id) || path.has(a.id)) return; path.add(a.id); for (const l of a.after || []) if (byId.has(l.id)) visit(byId.get(l.id), path); done.add(a.id); order.push(a); };
  for (const a of [...acts].sort((x, y) => x.start - y.start)) visit(a);
  // each of P6's four links as Sprout's word for it (start to finish too, which used to come in as finish to start)
  const LINK_WORD = { SS: "starts-with", FF: "finishes-with", SF: "finishes-after-start" };
  const link = l => { const w = word.get(l.id) || word.get(plainName(l.id)); if (!w) return null; const k = LINK_WORD[l.type]; return k ? (l.lag ? `${k} [${w}, ${l.lag}]` : `${k} ${w}`) : l.lag ? `days-after [${w}, ${l.lag}]` : w; };
  const asm = model.assembly.line - 1; let end = asm; for (let i = asm + 1; i < lines.length; i++) { if (/^\s+\S/.test(lines[i])) end = i; else if (lines[i].trim()) break; }
  const indent = (lines.slice(asm + 1, end + 1).find(l => /^\s+\S/.test(l)) || "  ").match(/^\s*/)[0] || "  ";
  const out = [`${indent}-- from ${acts.length === 1 ? "an activity" : acts.length + " activities"} brought in from P6: say what each installs with installs : [...]`];
  for (const a of order) {
    const w = word.get(a.id), after = (a.after || []).map(link).filter(Boolean);
    if (a.milestone) { out.push(`${indent}${w} : gate [${s(a.name || a.id)}, ${dayISO(a.start)}${a.finished !== null ? ", passed : true" : ""}]`); continue; }
    // P6's constraints come too: start on or after as not-before, finish on or before as due
    const held = `${a.notBefore != null ? `, not-before : ${dayISO(a.notBefore)}` : ""}${a.due != null ? `, due : ${dayISO(a.due)}` : ""}`;
    out.push(`${indent}${w} : package [${s(a.area || a.name || a.id)}, ${dayISO(a.start)}, ${dayISO(a.finish)}${after.length ? `, after : [${after.join(", ")}]` : ""}${held}${a.started != null ? `, started : ${dayISO(a.started)}` : ""}${a.finished != null ? `, finished : ${dayISO(a.finished)}` : ""}]${a.name && a.area && a.name !== a.area ? `   -- ${a.name.replace(/[\r\n]+/g, " ")}` : ""}`);
  }
  lines.splice(end + 1, 0, ...out);
  return order.length;
}

// ---- Play: the model does what its events say. A click on a component runs its on-click, a key runs its on-key, and
// every frame the when tests are tried. Actions move joints over time (nothing is rebuilt), make sounds and keep count.
let playing = false, counters = {}, heard = [], playStart = 0, audio = null;
const tweens = new Map(), held = new Set(), taken = new Set();   // taken: joints an action has moved, which the model's animate then leaves alone until Play stops
const events = () => (model && model.assembly && model.assembly.events) || [];
function tone(pitch, length = 0.15, shape = "sine", loud = 0.2) {
  heard.push(Math.round(pitch));
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime, end = t + Math.max(0.03, length);
    o.type = shape; o.frequency.value = pitch; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, end);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(end + 0.02);
  } catch (e) {}
}
const SOUNDS = { click: () => tone(1800, 0.03, "square", 0.08), beep: () => tone(880, 0.12), bell: () => { tone(1320, 0.9, "sine", 0.18); tone(1980, 0.6, "sine", 0.07); }, thud: () => tone(70, 0.18, "sine", 0.4) };
function act(actions) {
  for (const a of actions) {
    if (a.do === "move" || a.do === "toggle" || a.do === "nudge") {
      const k = a.mate + "." + a.key, now = solved.values[a.mate][a.key], going = tweens.has(k) ? tweens.get(k).to : now;
      const d = model.assembly.mates.find(m => m.name === a.mate).dofs.find(x => x.key === a.key);
      const to = a.do === "move" ? a.to : a.do === "nudge" ? Math.max(d.min, Math.min(d.max, going + a.by))   // nudge goes on from where the joint is heading, and stops at its limits
        : Math.abs(going - a.other) < Math.abs(going - a.one) ? a.one : a.other;   // toggle heads for whichever end it is not at
      tweens.set(k, { mate: a.mate, key: a.key, from: now, to, t0: performance.now(), over: a.over * 1000 }); taken.add(k);
    } else if (a.do === "release") { const k = a.mate + "." + a.key; tweens.delete(k); taken.delete(k); }   // the model's own motion has the joint again
    else if (a.do === "tone") tone(a.pitch, a.length);
    else if (a.do === "sound") (SOUNDS[a.name] || SOUNDS.click)();
    else if (a.do === "increase") counters[a.counter] = (counters[a.counter] || 0) + a.by;
    else if (a.do === "put") counters[a.counter] = a.value;
  }
  playNote();
}
// an action in words, for the tip under the pointer and the buttons in the Play note
function actionText(a) {
  const joint = () => { const m = model.assembly.mates.find(x => x.name === a.mate); return (m && m.code) || a.mate; };
  if (a.do === "move") return `${joint()} to ${fmt(a.to, 1)}`;
  if (a.do === "nudge") return `${joint()} ${a.by < 0 ? "−" : "+"}${fmt(Math.abs(a.by), 1)}`;
  if (a.do === "toggle") return `${joint()} ${fmt(a.one, 1)} ↔ ${fmt(a.other, 1)}`;
  if (a.do === "release") return `lets ${joint()} go`;
  if (a.do === "tone") return "plays a note";
  if (a.do === "sound") return `makes a ${a.name}`;
  if (a.do === "increase") return `${a.by < 0 ? "takes" : "adds"} ${fmt(Math.abs(a.by), 2)} ${a.by < 0 ? "from" : "to"} ${a.counter}`;
  if (a.do === "put") return `sets ${a.counter} to ${fmt(a.value, 2)}`;
  return a.do;
}
const eventText = e => e.actions.map(actionText).join(", then ");
const playLabels = () => Object.fromEntries(events().filter(e => e.on === "click").map(e => ["c:" + e.component, e.component.replace(/<\d+>$/, "")]));
const clickables = () => new Set(events().filter(e => e.on === "click").map(e => "c:" + e.component));
function playClick(hit) { if (hit && hit.body.comp) for (const e of events()) if (e.on === "click" && e.component === hit.body.comp.name) act(e.actions); }
function playKey(key) { const name = key === " " ? "space" : key.toLowerCase(), es = events().filter(e => e.on === "key" && e.key.toLowerCase() === name); for (const e of es) act(e.actions); return es.length > 0; }
function playStep() {
  const t = performance.now(); let moved = false;
  for (const [k, w] of tweens) {
    const u = w.over ? Math.min(1, (t - w.t0) / w.over) : 1;
    (jointValues[w.mate] = jointValues[w.mate] || {})[w.key] = w.from + (w.to - w.from) * u * u * (3 - 2 * u); moved = true;
    if (u >= 1) tweens.delete(k);
  }
  if (moved) moveJoints();
  const whens = events().filter(e => e.on === "when"); if (!whens.length || !solved) return;
  // how things stand now: the time, every counter, and every joint under its name in the code
  const now = { time: (t - playStart) / 1000, ...counters };
  for (const m of model.assembly.mates) if (m.dofs.length) now[m.code || m.name] = solved.values[m.name][m.dofs[0].key];
  for (const e of whens) {
    let yes = false;
    try { yes = e.test(now); } catch (err) { playMode(false); editor.setError(e.line, `${e.code}: ${String(err.message || err).replace(/^sprout: /, "")}`); return; }
    if (yes && !held.has(e.code)) { held.add(e.code); act(e.actions); } else if (!yes) held.delete(e.code);   // once each time it becomes true
  }
}
function playMode(on = !playing) {
  on = !!on && !!(model && model.assembly && (events().length || motions().length));
  if (on === playing) { if (!on && model && !(model.assembly && (events().length || motions().length))) toast("Nothing to play yet: give the assembly an on-click, an on-key or an animate"); return; }
  playing = on; tweens.clear(); held.clear(); taken.clear(); heard = []; playStart = performance.now();
  counters = Object.fromEntries((model.assembly.counters || []).map(c => [c.name, c.start]));
  document.body.classList.toggle("playing", playing); $("#vPlay").setAttribute("aria-pressed", playing); view.setPlayable(playing ? clickables() : null, playLabels());
  if (playing) { playNote.open = !phone() && !store.get("pide.played." + doc.id, false); store.set("pide.played." + doc.id, true); $("#vPlay").classList.remove("invite"); select(null); if (animating) animate(animating); if (motions().length) play(true); }
  else { jointValues = {}; rewind(); }   // the joints go back to what the code says
  playNote(); statusBar();
}
// what Play says while it runs: how to drive the model, its keys as buttons (for a phone), and its counters
function playNote() {
  const note = $("#playNote"); note.hidden = !playing; if (!playing) return;
  const keys = [...new Set(events().filter(e => e.on === "key").map(e => e.key))], clicks = events().some(e => e.on === "click");
  const label = k => ({ arrowleft: "←", arrowright: "→", arrowup: "↑", arrowdown: "↓", space: "Space" })[k.toLowerCase()] || k;
  const named = [...new Set(events().filter(e => e.on === "click").map(e => e.component.replace(/<\d+>$/, "")))], keyTitle = k => events().filter(e => e.on === "key" && e.key === k).map(eventText).join("; ");
  // what can be done, in words: each key and what it does, each part to click, and what happens by itself
  const said = [...keys.map(k => `<li><kbd>${esc(label(k))}</kbd> ${esc(keyTitle(k))}</li>`), ...events().filter(e => e.on === "click").map(e => `<li><b>${esc(e.component.replace(/<\d+>$/, ""))}</b> (click) ${esc(eventText(e))}</li>`), ...events().filter(e => e.on === "when").map(e => `<li><i>${esc(e.code)}</i>, by itself: ${esc(eventText(e))}</li>`)];
  note.classList.toggle("open", !!playNote.open);
  const small = phone(), tries = events().length;
  note.innerHTML = `<b>Playing</b>${clicks ? `<span>${small ? `${tries} to try` : `click the glowing ${named.length === 1 ? "part" : "parts"}`}</span>` : ""}${keys.map(k => `<button data-key="${esc(k)}" title="${esc(label(k))}: ${esc(keyTitle(k))}">${esc(label(k))}</button>`).join("")}${said.length ? `<button id="playHow" aria-expanded="${!!playNote.open}">${playNote.open ? "Less" : "How to play"}</button>` : ""}${Object.entries(counters).map(([n, v]) => `<span>${esc(n)} <b>${fmt(v, 2)}</b></span>`).join("")}<button id="playStop" title="Stop (Esc)">Stop</button>${said.length && playNote.open ? `<ul class="howto">${said.join("")}</ul>` : ""}`;
}

// ---- motion written in the model (the word animate): every driven joint follows one clock. Each frame the joints take
// their values for that time and the assembly is solved again; the parts are not rebuilt.
const clock = { time: 0, playing: false, from: 0, loop: true };
const motions = () => (model && model.assembly && model.assembly.motions) || [];
const clockLength = () => Math.max(0, ...motions().map(m => m.length)) || 10;   // the longest keyframes; ten seconds on the bar for motions without an end
const endless = () => !motions().some(m => m.length);   // only words of time, no keyframes: the clock runs on and never goes round
// the joints as the model's motions have them at a time (the bar asks)
function pose(time) {
  let wrong = null;
  for (const m of motions()) {
    if (playing && taken.has(m.mate.name + "." + m.key)) continue;
    try {
      let v = m.at(time); const d = m.mate.dofs.find(x => x.key === m.key);
      if (typeof v !== "number" || !isFinite(v)) throw new Error("the motion did not give a number");
      turned[m.mate.name] = v;
      if (d.unit === "°" && d.max - d.min >= 360) v = ((v - d.min) % 360 + 360) % 360 + d.min;   // a joint free to turn all the way round keeps turning
      (jointValues[m.mate.name] = jointValues[m.mate.name] || {})[m.key] = v;
    } catch (e) { wrong = wrong || { m, e }; }
  }
  return wrong;
}
function setTime(time) {
  clock.time = time; const wrong = pose(time);
  if (wrong) { clock.playing = false; editor.setError(wrong.m.line, `${wrong.m.code}: ${String(wrong.e.message || wrong.e).replace(/^sprout: /, "")}`); }
  moveJoints(); timeline();
}
function play(on = !clock.playing) {
  clock.playing = !!on && motions().length > 0; clock.from = performance.now() - clock.time * 1000;
  if (clock.playing && animating) animate(animating);
  timeline();
}
// back to the start, and the joints back to what the code says
function rewind() { clock.playing = false; clock.time = 0; for (const m of motions()) if (jointValues[m.mate.name]) delete jointValues[m.mate.name][m.key]; moveJoints(); timeline(); }
function timeline() {
  const bar = $("#timeline"), has = motions().length > 0, L = clockLength();
  if (bar.hidden === has) { bar.hidden = !has; $("#viewPane").classList.toggle("moving", has); }
  if (!has) { clock.playing = false; return; }
  $("#tlPlay").textContent = clock.playing ? "❚❚" : "▶"; $("#tlPlay").setAttribute("aria-label", clock.playing ? "Pause" : "Play"); $("#tlPlay").title = clock.playing ? "Pause (Space)" : "Play (Space)";
  const t = $("#tlTime"); t.max = L; if (document.activeElement !== t || clock.playing) t.value = endless() ? clock.time % L : clock.time;
  $("#tlNow").textContent = endless() ? `${clock.time.toFixed(1)} s` : `${clock.time.toFixed(1)} / ${fmt(L, 1)} s`; $("#tlLoop").setAttribute("aria-pressed", clock.loop); $("#tlLoop").hidden = endless();
}
(function tick() {
  requestAnimationFrame(tick);
  if (playing) playStep();
  if (clock.playing && motions().length) {
    const L = clockLength(); let t = (performance.now() - clock.from) / 1000;
    if (t >= L && !endless()) { if (clock.loop) { clock.from += L * 1000 * Math.floor(t / L); t = t % L; } else { t = L; clock.playing = false; } }
    setTime(t);
  }
  if (!animating || !model || !model.assembly) return;
  const m = model.assembly.mates.find(x => x.name === animating); if (!m) { animating = null; return; }
  const d = m.dofs[0], lo = Math.max(d.min, -150), hi = Math.min(d.max, 150), k = 0.5 - 0.5 * Math.cos((performance.now() - animT0) / 3200 * Math.PI * 2);
  (jointValues[m.name] = jointValues[m.name] || {})[d.key] = lo + (hi - lo) * k;
  moveJoints();
})();

// ===================================================================== the command bar: buttons that write code
// Each button writes a line of Sprout below the cursor, indented to sit in the part or assembly the cursor is in
const CMDS = {
  features: [
    ["part", "New Part", null],
    ["rect", "Draw on a Face", null],
    ["extrude", "Extruded Boss", c => `boss-${c.n} : extrude [rect [40, 30], 10]`],
    ["cut", "Extruded Cut", c => `cut-${c.n} : cut [circle 6, on : top + 10]`],
    ["revolve", "Revolve", c => `turn-${c.n} : revolve [rect [8, 20, at : [24, 10]]]`],
    ["sweep", "Sweep", null],
    ["rib", "Rib", null],
    ["hole", "Hole Wizard", c => `drill-${c.n} : hole [[0, 0], 6, on : top + 10, counterbore : [11, 3]]`],
    ["sep", "Change"],
    ["fillet", "Fillet", c => `round-${c.n} : fillet ["|Y", 3]`],
    ["chamfer", "Chamfer", c => `bevel-${c.n} : chamfer [">Y", 1]`],
    ["shell", "Shell", null],
    ["draft", "Draft", null],
    ["thread", "Thread", null],
    ["sep", "Repeat"],
    ["lpattern", "Linear Pattern", c => `row-${c.n} : pattern [${c.F}, x, 3, 20]`],
    ["cpattern", "Circular Pattern", c => `ring-${c.n} : circular [${c.F}, y, 6]`],
    ["mirror", "Mirror", c => `mirror-${c.n} : mirror-body [across : side]`],
    ["sep", "Reference"],
    ["connector", "Connector", c => `axis-${c.n} : connector [[0, 0, 0], y]`],
  ],
  sketch: [
    ["sketch", "Profile", c => `outline-${c.n} : profile\n  a : point [0, 0, fixed : true]\n  b : point [30, 0]\n  c : point [30, 20]\n  ab : line [a, b]\n  bc : line [b, c]\n  ca : line [c, a]\n  rules : [horizontal ab, vertical bc, length [ab, 30], length [bc, 20]]`],
    ["sep", "Shapes"],
    ["rect", "Rectangle", c => `shape-${c.n} : rect [40, 20]`],
    ["circle", "Circle", c => `shape-${c.n} : circle [10, at : [0, 0]]`],
    ["polygon", "Polygon", c => `shape-${c.n} : polygon [6, 12]`],
    ["slot", "Slot", c => `shape-${c.n} : slot [40, 10]`],
    ["sep", "Lines"],
    ["line", "Line", c => `p-${c.n} : point [0, 0]\nq-${c.n} : point [30, 0]\nline-${c.n} : line [p-${c.n}, q-${c.n}]`],
    ["arc", "Arc", c => `arc-${c.n} : arc [centre, from, to]`],
    ["sep", "Rules"],
    ["dimension", "Smart Dimension", c => `size-${c.n} : length [line-${c.n - 1 || 1}, 30]`],
    ["relation", "Relations", c => `level-${c.n} : horizontal line-${c.n - 1 || 1}`],
  ],
  assembly: [
    ["assembly", "New Assembly", c => `asm : assembly "Assembly1"\n  c1 : add ${c.P}`],
    ["slider", "Move Component", null],
    ["insert", "Insert Component", c => `c${c.n} : add ${c.P}`],
    ["sep", "Mates"],
    ["fixed", "Fixed", () => `grounded : fixed c1`],
    ["coincident", "Coincident", c => `joined-${c.n} : coincident [c1 axis, c2 axis]`],
    ["concentric", "Concentric", c => `round-${c.n} : concentric [c1 axis, c2 axis, angle : 0, offset : 0]`],
    ["hinge", "Hinge", c => `swing-${c.n} : hinge [c1 axis, c2 axis, angle : 0, min : -90, max : 90]`],
    ["slider", "Slider", c => `slide-${c.n} : slider [c1 axis, c2 axis, at : 0, min : 0, max : 50]`],
  ],
};
// what the snippets refer to: the last part and the last feature above the cursor, and how deep the cursor's line sits
function context() {
  const lines = editor.code.split("\n"), upto = lines.slice(0, editor.cursorLine()), here = upto[upto.length - 1] || "";
  const last = re => { let v = null; for (const l of upto) { const m = re.exec(l); if (m) v = m[1]; } return v; };
  const P = last(/^([a-z][\w-]*)\s*:\s*part\b/) || "part-1";
  const F = last(/^\s+([a-z][\w-]*)\s*:\s*(?:extrude|cut|hole|revolve)\b/) || "drill-1";
  // a line that opens a part, an assembly or a profile puts what follows one step in; otherwise keep its depth
  const indent = /^\s*[a-z][\w-]*\s*:\s*(?:part|assembly|profile)\b/.test(here) ? here.match(/^\s*/)[0] + "  " : here.match(/^\s*/)[0];
  return { P, F, indent, n: (editor.code.match(/\n/g) || []).length % 9 + 1 };
}
function cmdTab(name) {
  for (const b of document.querySelectorAll("#cmdTabs button")) b.classList.toggle("on", b.dataset.tab === name);
  const WHAT = { part: "a new part, with a block to start from", rect: "drag a box straight onto a face", extrude: "a shape pushed out of a face", cut: "a shape cut into a face", revolve: "a profile turned about an axis", sweep: "a profile carried along a path", rib: "a web under a line, down to the body",
    hole: "drilled holes, with a counterbore if wanted", fillet: "edges rounded", chamfer: "edges bevelled", shell: "hollowed to a wall, open on a face", draft: "side walls leaned in to come out of a mould", thread: "a real thread on a boss or in a hole",
    lpattern: "copies of a feature in a row", cpattern: "copies of a feature round an axis", mirror: "a mirror image across a plane", connector: "a named point and axis for mates" };
  $("#cmdBtns").innerHTML = CMDS[name].map(([ic, label], i) => ic === "sep" ? `<span class="cmdsep" role="separator" title="${esc(label)}"></span>` : `<button data-i="${i}" title="${esc(label)}${name === "features" && WHAT[ic] ? ` (${WHAT[ic]})` : ""}: ${MAKE[ic] && (name === "features" || ic === "insert") ? "click a face first to place it; then set it in the panel, live" : label === "Move Component" ? "drag a component in the view to move it" : ic === "rect" && name === "features" ? "drag on a face to draw a box on it" : "writes the code for it below the cursor"}"><span class="ic ic-${ic}">${icon(ic)}</span><span>${esc(label)}</span></button>`).join("");
  $("#cmdBtns").dataset.tab = name;
}
$("#cmdTabs").onclick = e => { const b = e.target.closest("button"); if (b) cmdTab(b.dataset.tab); };
$("#cmdBtns").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  const [ic, label, make] = CMDS[$("#cmdBtns").dataset.tab][+b.dataset.i];
  if (ic === "rect" && $("#cmdBtns").dataset.tab === "features") { drawMode(); return; }
  if (label === "Move Component") { moveMode(); return; }
  if (MAKE[ic] && ($("#cmdBtns").dataset.tab === "features" || ic === "insert")) { startBuild(ic); return; }
  const c = context(), line = editor.insertAtCursor(make(c).split("\n").map(l => c.indent + l).join("\n"));
  toast(`${label}: added on line ${line}. Drag its numbers to size it.`);
};

// a face clicked is where the next feature goes; with the PropertyManager open, a new click moves the feature there
function pickFace(hit) {
  const f = faceFrom(hit); if (!f) return; face = f;
  if (pm && !pm.cmd.top && pm.cmd.fields(f).some(x => x[0] === "u")) { pm.f = { ...pm.f, ...f }; pm.values.u = f.at[0]; pm.values.v = f.at[1]; for (const k of ["u", "v"]) { const el = document.querySelector(`#pmFields input[data-k="${k}"]`); if (el) el.value = pm.values[k]; } $("#pmWhere").textContent = `On the ${f.words}`; writeBuild(); }
  else if (pm && pm.cmd.comp) { ["x", "y", "z"].forEach((k, i) => { pm.values[k] = f.world[i]; const el = document.querySelector(`#pmFields input[data-k="${k}"]`); if (el) el.value = f.world[i]; }); $("#pmWhere").textContent = `At ${f.world.join(", ")}, on the ${f.words}`; writeBuild(); }
  else if (pm && pm.cmd.top) { pm.f = { ...pm.f, ...f }; $("#pmWhere").textContent = `On the ${f.words}, at ${f.world.join(", ")}`; writeBuild(); }
  else statusFace(f);
}
function statusFace(f) { toast(`Picked the ${f.words}: Boss, Cut or Hole go here`); }
// ===================================================================== undo and redo for what the commands do
// Each command that changes the code (the PropertyManager, drawing and moving in the view, Duplicate, a library part,
// a viewpoint, anchoring, approving a clash, converting a file, split and join) marks an undo point first. Ctrl+Z and
// Ctrl+Shift+Z (or Ctrl+Y) step back and forward through them when the focus is not in the code, whose own typing has
// the browser's undo. Each model keeps its own, and opening another clears them.
const undoStack = [], redoStack = []; let undoHint = false;
function undoPoint(label) { undoHint = true; undoStack.push({ code: editor.code, label }); if (undoStack.length > 60) undoStack.shift(); redoStack.length = 0; }
function stepUndo(back = true) {
  const from = back ? undoStack : redoStack, to = back ? redoStack : undoStack, p = from.pop(); if (!p) { toast(back ? "Nothing to undo" : "Nothing to redo"); return false; }
  to.push({ code: editor.code, label: p.label }); editor.setCode(p.code); store.set("pide.code." + doc.id, editor.code); rebuild();
  toast(`${back ? "Undone" : "Redone"}: ${p.label}`); return true;
}
addEventListener("keydown", e => {
  if (!(e.ctrlKey || e.metaKey) || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || pm) return;
  const k = e.key.toLowerCase();
  if (k === "z" && !e.shiftKey && undoStack.length) { e.preventDefault(); stepUndo(true); }
  else if ((k === "z" && e.shiftKey) || k === "y") { if (redoStack.length) { e.preventDefault(); stepUndo(false); } }
});
// ===================================================================== building, as SolidWorks has it
// Pick a face in the view, choose a command, and set it in the PropertyManager: the feature is written into the
// part's code as you go and the model rebuilt, so what you see is what OK keeps; Cancel takes it out again. Where it
// goes comes from the face: its plane, how far along, which way is out, and the point clicked.
let face = null, pm = null;
const r1 = v => +(+v).toFixed(1);
const partCodeName = p => p && (/^([\w-]+)\s*:\s*part\b/.exec(editor.code.split("\n")[p.line - 1] || "") || [])[1];
function faceFrom(hit) {
  if (!hit || !hit.local || !hit.local.normal || !hit.body) return null;
  const p = model.parts[hit.body.partIndex], name = partCodeName(p); if (!name) return null;
  const [x, y, z] = hit.local.point, n = hit.local.normal, ax = [0, 1, 2].reduce((m, i) => Math.abs(n[i]) > Math.abs(n[m]) ? i : m, 0), out = n[ax] >= 0 ? 1 : -1;
  const f = ax === 1 ? { plane: "top", off: y, at: [x, -z] } : ax === 2 ? { plane: "front", off: z, at: [x, y] } : { plane: "side", off: x, at: [-z, y] };
  return { part: name, partIndex: hit.body.partIndex, comp: hit.body.comp ? hit.body.comp.name : null, ...f, off: r1(f.off), at: f.at.map(r1), out, world: hit.point.toArray().map(r1),
    words: `${{ top: out > 0 ? "top" : "bottom", front: out > 0 ? "front" : "back", side: out > 0 ? "right" : "left" }[f.plane]} face of ${name}` };
}
// no face picked: the selected part, or the last one, on its Top plane
function defaultFace() {
  const it = selected && items.get(selected), p = it && it.part || model && model.parts[model.parts.length - 1];
  const name = partCodeName(p); if (!name) return null;
  // on top of the part as it stands: the highest point of its shape, so a boss stands on it and a cut goes into it
  let top = 0, pos = p.mesh && p.mesh.pos; if (pos && pos.length) { top = -Infinity; for (let i = 1; i < pos.length; i += 3) if (pos[i] > top) top = pos[i]; }
  return { part: name, partIndex: p.index, plane: "top", off: r1(top), at: [0, 0], out: 1, words: `top of ${name} (pick a face to put it elsewhere)` };
}
const onText = f => `${f.plane}${f.off ? (f.off > 0 ? ` + ${f.off}` : ` - ${-f.off}`) : ""}`;
const shapeText = v => v.shape === "hex" ? `polygon [6, ${r1(v.d / 2)}, at : [${v.u}, ${v.v}]]` : v.shape === "circle" ? `circle [${r1(v.d / 2)}, at : [${v.u}, ${v.v}]]` : v.shape === "slot" ? `slot [${v.w}, ${v.h}, at : [${v.u}, ${v.v}]]` : `rect [${v.w}, ${v.h}, at : [${v.u}, ${v.v}]]`;
const freeName = (base, lines) => { const taken = new Set(lines.map(l => (/^\s*([\w-]+)\s*:/.exec(l) || [])[1])); let n = 1; while (taken.has(`${base}-${n}`)) n++; return `${base}-${n}`; };
const lastFeature = (lines, from, to) => { let f = null; for (let i = from; i < to; i++) { const m = /^\s+([\w-]+)\s*:\s*(extrude|cut|hole|revolve)\b/.exec(lines[i]); if (m) f = m[1]; } return f; };
// a tapped hole, ISO metric coarse: the tap drill (the size less the pitch), then the thread cut in it
const PITCH = { 3: 0.5, 4: 0.7, 5: 0.8, 6: 1, 8: 1.25, 10: 1.5, 12: 1.75, 14: 2, 16: 2, 20: 2.5, 24: 3, 30: 3.5, 36: 4 };
function tappedHole(n, v, f) {
  const d = Math.round(v.d), p = PITCH[d] || +(d * 0.15).toFixed(2), len = v.through ? Math.max(5, Math.round(d * 2)) : v.depth;
  return `${n} : hole [[${v.u}, ${v.v}], ${r1(d - p)}, on : ${onText(f)}${v.through ? "" : `, depth : ${v.depth}`}]\n  ${n}-tap : thread [[${v.u}, ${v.v}], ${d}, ${p}, ${len}, on : ${onText(f)}, internal : true]`;
}
const SHAPE = [["rect", "Rectangle"], ["circle", "Circle"], ["slot", "Slot"], ["hex", "Hexagon (across corners)"]];
const MAKE = {
  extrude: { title: "Boss-Extrude", base: "boss", fields: f => [["shape", "Shape", SHAPE, "rect"], ["w", "Width", 40], ["h", "Height", 30], ["d", "Diameter", 30], ["depth", "Depth", 20], ["u", "Across", f.at[0]], ["v", "Up", f.at[1]], ["flip", "Reverse direction", false]],
    line: (n, v, f) => `${n} : extrude [${shapeText(v)}, ${v.depth}, on : ${onText(f)}${(f.out < 0) !== !!v.flip ? ", reverse : true" : ""}]` },
  cut: { title: "Cut-Extrude", base: "cut", fields: f => [["shape", "Shape", SHAPE, "circle"], ["w", "Width", 20], ["h", "Height", 10], ["d", "Diameter", 20], ["through", "Through all", true], ["depth", "Depth", 10], ["u", "Across", f.at[0]], ["v", "Up", f.at[1]], ["flip", "Reverse direction", false]],
    line: (n, v, f) => `${n} : cut [${shapeText(v)}${v.through ? "" : `, depth : ${v.depth}`}, on : ${onText(f)}${(f.out < 0) !== !!v.flip ? ", reverse : true" : ""}]` },
  hole: { title: "Hole Wizard", base: "hole", fields: f => [["d", "Diameter", 10], ["tap", "Tapped (metric coarse; the diameter is the thread's)", false], ["through", "Through all", true], ["depth", "Depth", 15], ["cb", "Counterbore", false], ["cbd", "Counterbore diameter", 18], ["cbh", "Counterbore depth", 5], ["u", "Across", f.at[0]], ["v", "Up", f.at[1]]],
    line: (n, v, f) => v.tap ? tappedHole(n, v, f) : `${n} : hole [[${v.u}, ${v.v}], ${v.d}, on : ${onText(f)}${v.through ? "" : `, depth : ${v.depth}`}${v.cb ? `, counterbore : [${v.cbd}, ${v.cbh}]` : ""}]` },
  fillet: { title: "Fillet", base: "fillet", fields: () => [["edges", "Edges", [["|Y", "Upright edges"], [">Y", "Top edges"], ["<Y", "Bottom edges"], ["|X", "Edges along X"], ["|Z", "Edges along Z"], ["all", "All edges"]], "|Y"], ["r", "Radius", 3]],
    line: (n, v) => `${n} : fillet [${JSON.stringify(v.edges)}, ${v.r}]` },
  chamfer: { title: "Chamfer", base: "chamfer", fields: () => [["edges", "Edges", [[">Y", "Top edges"], ["|Y", "Upright edges"], ["<Y", "Bottom edges"], ["|X", "Edges along X"], ["|Z", "Edges along Z"], ["all", "All edges"]], ">Y"], ["r", "Distance", 2]],
    line: (n, v) => `${n} : chamfer [${JSON.stringify(v.edges)}, ${v.r}]` },
  lpattern: { title: "Linear Pattern", base: "pattern", needs: "feature", fields: () => [["dir", "Direction", [["x", "Along X"], ["z", "Along Z"], ["y", "Along Y"]], "x"], ["count", "Copies", 3], ["gap", "Spacing", 30], ["dir2", "Second direction", [["none", "None"], ["z", "Along Z"], ["x", "Along X"], ["y", "Along Y"]], "none"], ["count2", "Copies the second way", 2], ["gap2", "Spacing the second way", 30]],
    line: (n, v, f) => `${n} : pattern [${f.feature}, ${v.dir}, ${Math.max(1, Math.round(v.count))}, ${v.gap}${v.dir2 && v.dir2 !== "none" ? `, second-direction : ${v.dir2}, second-count : ${Math.max(1, Math.round(v.count2))}, second-spacing : ${v.gap2}` : ""}]` },
  cpattern: { title: "Circular Pattern", base: "ring", needs: "feature", fields: () => [["axis", "Axis", [["y", "About Y"], ["x", "About X"], ["z", "About Z"]], "y"], ["count", "Copies", 6]],
    line: (n, v, f) => `${n} : circular [${f.feature}, ${v.axis}, ${Math.max(1, Math.round(v.count))}]` },
  insert: { title: "Insert Component", base: "c", top: true, comp: true, fields: f => [["of", "Part", (model ? model.parts : []).map(p => [partCodeName(p), p.name]).filter(x => x[0]), (model && model.parts.length ? partCodeName(model.parts[model.parts.length - 1]) : "")], ["x", "X", (f.world || [0, 0, 0])[0]], ["y", "Y", (f.world || [0, 0, 0])[1]], ["z", "Z", (f.world || [0, 0, 0])[2]], ["turn", "Turn about Y (°)", 0]] },
  mirror: { title: "Mirror", base: "mirror", fields: () => [["what", "Mirror", [["feature", "The last feature"], ["body", "The whole body"]], "feature"], ["across", "Across", [["side", "Right plane (side to side)"], ["front", "Front plane (front to back)"], ["top", "Top plane (up and down)"]], "side"]],
    line: (n, v, f) => v.what === "body" || !f.feature ? `${n} : mirror-body [across : ${v.across}]` : `${n} : mirror [${f.feature}, across : ${v.across}]` },
  revolve: { title: "Revolve", base: "turn", fields: () => [["r", "Inner radius", 20], ["w", "Wall", 10], ["h", "Height", 40], ["a", "Angle (°)", 360], ["cut", "Cut it in", false]],
    line: (n, v) => `${n} : ${v.cut ? "revolve-cut" : "revolve"} [rect [${v.w}, ${v.h}, at : [${r1(v.r + v.w / 2)}, ${r1(v.h / 2)}]]${+v.a === 360 ? "" : `, angle : ${v.a}`}]` },
  shell: { title: "Shell", base: "shell", fields: () => [["t", "Wall thickness", 3], ["open", "Open face", [["top", "Top"], ["bottom", "Bottom"], ["front", "Front"], ["back", "Back"], ["left", "Left"], ["right", "Right"], ["none", "None (closed)"]], "top"]],
    line: (n, v) => `${n} : shell [${v.t}${v.open === "top" ? "" : `, open : ${v.open === "none" ? "[]" : `["${v.open}"]`}`}]` },
  draft: { title: "Draft", base: "draft", fields: () => [["a", "Angle (°)", 3]], line: (n, v) => `${n} : draft [${v.a}]` },
  thread: { title: "Thread", base: "thread", fields: f => [["d", "Diameter", 12], ["pitch", "Pitch", 1.75], ["len", "Length", 20], ["internal", "Internal (in a hole)", false], ["u", "Across", f.at[0]], ["v", "Up", f.at[1]]],
    line: (n, v, f) => `${n} : thread [[${v.u}, ${v.v}], ${v.d}, ${v.pitch}, ${v.len}, on : ${onText(f)}${v.internal ? ", internal : true" : ""}]` },
  sweep: { title: "Sweep", base: "sweep", fields: () => [["d", "Pipe diameter", 20], ["a", "Up", 100], ["b", "Across", 100], ["c", "Out", 60], ["cut", "Cut it in", false]],
    line: (n, v) => `${n} : ${v.cut ? "sweep-cut" : "sweep"} [circle ${r1(v.d / 2)}, [[0, 0, 0], [0, ${v.a}, 0], [${v.b}, ${v.a}, 0], [${v.b}, ${v.a}, ${v.c}]]]` },
  rib: { title: "Rib", base: "rib", fields: () => [["t", "Thickness", 6], ["x1", "From across", 10], ["y1", "From up", 60], ["x2", "To across", 90], ["y2", "To up", 10]],
    line: (n, v) => `${n} : rib [[${v.x1}, ${v.y1}], [${v.x2}, ${v.y2}], ${v.t}]` },
  part: { title: "New Part", base: "part", top: true, fields: f => [["title", "Name", "Block"], ["shape", "Shape", [["rect", "Box"], ["circle", "Cylinder"]], "rect"], ["w", "Width", 100], ["h", "Length", 60], ["d", "Diameter", 60], ["depth", "Height", 40], ["turn", "Turn about Y (°)", 0], ["colour", "Colour", [["#9aa3ad", "Steel grey"], ["#c8a165", "Timber"], ["#d14b3f", "Red"], ["#3f6fa8", "Blue"], ["#e2e2e2", "White"]], "#9aa3ad"]] },
};
// Edit Feature: a boss, cut, hole, fillet or chamfer written in the PropertyManager's way opens in it again, with
// its numbers; anything else is edited in the code (and says so)
const NUM = "(-?[\\d.]+)";
function readFeature(line) {
  // (the hexagon the panel writes, polygon [6, …], opens in it again too)
  const sh = `(?:rect \\[${NUM}, ${NUM}, at : \\[${NUM}, ${NUM}\\]\\]|circle \\[${NUM}, at : \\[${NUM}, ${NUM}\\]\\]|slot \\[${NUM}, ${NUM}, at : \\[${NUM}, ${NUM}\\]\\]|polygon \\[6, ${NUM}, at : \\[${NUM}, ${NUM}\\]\\])`, on = `on : (top|front|side)(?: ([+-]) ([\\d.]+))?`;
  const shape = m => m[2] !== undefined ? { shape: "rect", w: +m[2], h: +m[3], u: +m[4], v: +m[5] } : m[6] !== undefined ? { shape: "circle", d: +m[6] * 2, u: +m[7], v: +m[8] } : m[9] !== undefined ? { shape: "slot", w: +m[9], h: +m[10], u: +m[11], v: +m[12] } : { shape: "hex", d: +m[13] * 2, u: +m[14], v: +m[15] };
  const face = (pl, sg, o) => ({ plane: pl, off: o ? (sg === "-" ? -o : +o) : 0, out: 1 });
  let m = new RegExp(`^\\s+([\\w-]+) : extrude \\[${sh}, ${NUM}, ${on}(, reverse : true)?\\]\\s*$`).exec(line);
  if (m) return { kind: "extrude", name: m[1], values: { ...shape(m), depth: +m[16], flip: !!m[20] }, f: face(m[17], m[18], m[19]) };
  m = new RegExp(`^\\s+([\\w-]+) : cut \\[${sh}(?:, depth : ${NUM})?, ${on}(, reverse : true)?\\]\\s*$`).exec(line);
  if (m) return { kind: "cut", name: m[1], values: { ...shape(m), through: m[16] === undefined, depth: m[16] === undefined ? 10 : +m[16], flip: !!m[20] }, f: face(m[17], m[18], m[19]) };
  m = new RegExp(`^\\s+([\\w-]+) : hole \\[\\[${NUM}, ${NUM}\\], ${NUM}, ${on}(?:, depth : ${NUM})?(?:, counterbore : \\[${NUM}, ${NUM}\\])?\\]\\s*$`).exec(line);
  if (m) return { kind: "hole", name: m[1], values: { u: +m[2], v: +m[3], d: +m[4], through: m[8] === undefined, depth: m[8] === undefined ? 15 : +m[8], cb: m[9] !== undefined, cbd: m[9] ? +m[9] : 18, cbh: m[10] ? +m[10] : 5 }, f: face(m[5], m[6], m[7]) };
  m = /^\s+([\w-]+) : shell \[(-?[\d.]+)(?:, open : (\[\]|\["(\w+)"\]))?\]\s*$/.exec(line);
  if (m) return { kind: "shell", name: m[1], values: { t: +m[2], open: m[3] === "[]" ? "none" : m[4] || "top" }, f: face("top") };
  m = /^\s+([\w-]+) : draft \[(-?[\d.]+)\]\s*$/.exec(line);
  if (m) return { kind: "draft", name: m[1], values: { a: +m[2] }, f: face("top") };
  m = new RegExp(`^\\s+([\\w-]+) : thread \\[\\[${NUM}, ${NUM}\\], ${NUM}, ${NUM}, ${NUM}, ${on}(, internal : true)?\\]\\s*$`).exec(line);
  if (m) return { kind: "thread", name: m[1], values: { u: +m[2], v: +m[3], d: +m[4], pitch: +m[5], len: +m[6], internal: !!m[10] }, f: face(m[7], m[8], m[9]) };
  m = new RegExp(`^\\s+([\\w-]+) : rib \\[\\[${NUM}, ${NUM}\\], \\[${NUM}, ${NUM}\\], ${NUM}\\]\\s*$`).exec(line);
  if (m) return { kind: "rib", name: m[1], values: { x1: +m[2], y1: +m[3], x2: +m[4], y2: +m[5], t: +m[6] }, f: face("front") };
  m = /^\s+([\w-]+) : pattern \[([\w-]+), ([xyz]), (\d+), (-?[\d.]+)(?:, second-direction : ([xyz]), second-count : (\d+), second-spacing : (-?[\d.]+))?\]\s*$/.exec(line);
  if (m) return { kind: "lpattern", name: m[1], values: { dir: m[3], count: +m[4], gap: +m[5], dir2: m[6] || "none", count2: m[7] ? +m[7] : 2, gap2: m[8] ? +m[8] : 30 }, f: { ...face("top"), feature: m[2] } };
  m = /^\s+([\w-]+) : circular \[([\w-]+), ([xyz]), (\d+)\]\s*$/.exec(line);
  if (m) return { kind: "cpattern", name: m[1], values: { axis: m[3], count: +m[4] }, f: { ...face("top"), feature: m[2] } };
  m = /^\s+([\w-]+) : mirror(-body)? \[(?:([\w-]+), )?across : (side|front|top)\]\s*$/.exec(line);
  if (m) return { kind: "mirror", name: m[1], values: { what: m[2] ? "body" : "feature", across: m[4] }, f: { ...face("top"), feature: m[3] } };
  // a revolve and a sweep as the panel writes them open in it again, like every other command it has
  m = new RegExp(`^\\s+([\\w-]+) : (revolve|revolve-cut) \\[rect \\[${NUM}, ${NUM}, at : \\[${NUM}, ${NUM}\\]\\](?:, angle : ${NUM})?\\]\\s*$`).exec(line);
  if (m) return { kind: "revolve", name: m[1], values: { w: +m[3], h: +m[4], r: r1(+m[5] - +m[3] / 2), a: m[7] === undefined ? 360 : +m[7], cut: m[2] === "revolve-cut" }, f: face("top") };
  m = new RegExp(`^\\s+([\\w-]+) : (sweep|sweep-cut) \\[circle ${NUM}, \\[\\[0, 0, 0\\], \\[0, ${NUM}, 0\\], \\[${NUM}, \\4, 0\\], \\[\\5, \\4, ${NUM}\\]\\]\\]\\s*$`).exec(line);
  if (m) return { kind: "sweep", name: m[1], values: { d: +m[3] * 2, a: +m[4], b: +m[5], c: +m[6], cut: m[2] === "sweep-cut" }, f: face("top") };
  m = /^\s+([\w-]+) : (fillet|chamfer) \[("[^"]*"), (-?[\d.]+)\]\s*$/.exec(line);
  if (m) return { kind: m[2], name: m[1], values: { edges: JSON.parse(m[3]), r: +m[4] }, f: face("top") };
  return null;
}
function editFeature(line) {
  const lines = editor.code.split("\n"), got = readFeature(lines[line - 1] || "");
  if (!got) { editor.goLine(line); toast("This one is edited in the code: its line is selected"); return false; }
  let at = line - 1; while (at > 0 && !/^\S/.test(lines[at])) at--;
  const part = (/^([\w-]+)\s*:\s*part\b/.exec(lines[at]) || [])[1]; if (!part) return false;
  startBuild(got.kind, null, { f: { ...got.f, part, at: [got.values.u || 0, got.values.v || 0], words: `${got.f.plane} plane of ${part}` }, values: got.values, name: got.name, line });
  return true;
}
function startBuild(kind, hit, edit) {
  if(harbour&&doc.reference){toast("This is recorded reference geometry; open a part with stored Sprout source to edit.");return}
  if (!model) { toast("Write or open a model first"); return; }
  if (pm) endBuild(false);
  // a new feature goes at the end of its part, which a rollback bar above it would hide as it is made: rolled forward
  if (rollback < Infinity) { setRollback(Infinity); toast("Rolled forward: the new feature goes in after the others"); }
  // a face picked earlier counts only while its part is still in the code (another model, or a part since removed, doesn't)
  if (face && !new RegExp(`^${face.part}\\s*:\\s*part\\b`, "m").test(editor.code)) face = null;
  const cmd = MAKE[kind]; let f = edit ? edit.f : hit ? faceFrom(hit) : face || defaultFace();
  if (!f && !cmd.top) { toast("Make a part first: New Part"); return; }
  f = f ? { ...f } : { plane: "top", off: 0, at: [0, 0], out: 1, words: "the origin" };
  const lines = editor.code.split("\n");
  if (kind === "mirror" && f.part) { const ls = editor.code.split("\n"), pl = ls.findIndex(l => new RegExp(`^${f.part}\\s*:\\s*part\\b`).test(l)), b = pl >= 0 && partBlock(ls, pl); f = { ...f, feature: b && lastFeature(ls, b.from, b.to) }; }
  if (cmd.needs === "feature" && !(edit && f.feature)) {
    const pl = lines.findIndex(l => new RegExp(`^${f.part}\\s*:\\s*part\\b`).test(l)), b = pl >= 0 && partBlock(lines, pl);
    f.feature = b && lastFeature(lines, b.from, b.to); if (!f.feature) { toast(`${f.part} has no boss, cut or hole to repeat yet`); return; }
  }
  const values = {}; for (const [k, , a, b] of cmd.fields(f)) values[k] = Array.isArray(a) ? b : a;
  undoPoint(edit ? `${cmd.title} edited` : cmd.title);
  if (edit) Object.assign(values, edit.values);
  let before = editor.code; if (edit) { const ls = before.split("\n"); ls.splice(edit.line - 1, 1); before = ls.join("\n"); }
  pm = { kind, cmd, f, values, before, name: edit ? edit.name : freeName(cmd.base, lines), at: edit ? edit.line - 1 : null, was: edit ? editor.code : null };
  // where it goes, in the command's own terms: a face only for what is placed on one (a fillet or a shell works on the
  // whole part, and "on the top of plate" would send you looking for a face to pick)
  const onFace = cmd.fields(f).some(x => x[0] === "u");
  $("#pmTitle").innerHTML = `<span class="ic">${icon(kind === "insert" ? "part" : kind)}</span> ${esc(cmd.title)}`; $("#pmWhere").textContent = cmd.top ? (f.world ? `On the ${f.words}, at ${f.world.join(", ")}` : "At the origin") : cmd.needs ? `Repeats ${f.feature}, in ${f.part}` : onFace ? `On the ${f.words}` : `On ${f.part}${kind === "mirror" && f.feature ? `: the last feature is ${f.feature}` : ""}`;
  if (edit) $("#pmTitle").innerHTML = `<span class="ic">${icon(kind)}</span> ${esc(cmd.title)}: ${esc(edit.name)}`;
  $("#pmFields").innerHTML = cmd.fields(f).map(([k, label, a, b]) => { if (edit && k in values) { if (Array.isArray(a)) b = values[k]; else a = values[k]; }
    if (Array.isArray(a)) return `<label class="f" data-k="${k}"><span>${esc(label)}</span><select data-k="${k}">${a.map(([v, t]) => `<option value="${esc(v)}"${v === b ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`;
    if (typeof a === "boolean") return `<label class="f" data-k="${k}"><span>${esc(label)}</span><input type="checkbox" data-k="${k}"${a ? " checked" : ""}></label>`;
    if (typeof a === "string") return `<label class="f" data-k="${k}"><span>${esc(label)}</span><input type="text" data-k="${k}" value="${esc(a)}" style="width:110px"></label>`;
    const unit = /°|angle|Angle/.test(label) ? "°" : /Copies|count/i.test(label) ? "" : "mm";
    return `<label class="f" data-k="${k}"><span>${esc(label)}${unit && !label.includes("°") ? ` <small class="u">${unit}</small>` : ""}</span><input type="number" step="any" data-k="${k}" value="${a}"></label>`;
  }).join("");
  $("#pmNote").textContent = cmd.comp ? "Click a face in the view to put it there. OK keeps it." : cmd.top ? "OK writes the part, and adds it to the assembly where you clicked." : "Drag the numbers in the code afterwards to fine-tune. Enter for OK, Esc to cancel.";
  $("#pm").hidden = false; $("#tree").style.visibility = "hidden"; showFields(); writeBuild();
  for (const b of document.querySelectorAll("#cmdBtns button")) b.classList.toggle("on", MAKE[(CMDS[$("#cmdBtns").dataset.tab][+b.dataset.i] || [])[0]] === cmd);
  if (f.partIndex !== undefined) setTimeout(() => { for (const b of view.bodies) if (b.partIndex === f.partIndex) view.tintBody(b.key, 0x8fd18a); }, 300);
  const first = $("#pmFields input, #pmFields select"); if (first && matchMedia("(pointer:fine)").matches) first.focus();
}
// only the fields that matter for the choices made (a circle has a diameter, not a width)
function showFields() {
  const v = pm.values, round = v.shape === "circle" || v.shape === "hex", none2 = !v.dir2 || v.dir2 === "none";
  const hide = { w: round, h: round, d: v.shape && !round, depth: v.through === true && pm.kind !== "part", cbd: !v.cb || !!v.tap, cbh: !v.cb || !!v.tap, cb: !!v.tap, count2: none2, gap2: none2 };
  for (const el of document.querySelectorAll("#pmFields label.f")) el.hidden = !!hide[el.dataset.k];
}
// the feature written into the code as it stands, replacing what the last change wrote
function writeBuild() {
  const { cmd, f, values: v, name } = pm, lines = pm.before.split("\n");
  if (cmd.comp) {   // a component of a part already made, set out at a place and a turn
    let a = lines.findIndex(l => /^[\w-]+\s*:\s*assembly\b/.test(l));
    if (a < 0) { lines.push("", `assembly-1 : assembly "Assembly"`); a = lines.length - 1; }
    const b = partBlock(lines, a), cname = freeName(v.of || "c", lines);
    lines.splice(b.to, 0, `  ${cname} : add ${v.of}`, `  ${cname}-placed : set-out [${cname}, [${v.x}, ${v.y}, ${v.z}]${+v.turn ? `, turn : ${v.turn}` : ""}]`);
    pm.part = cname; pm.line = b.to + 1;
  } else if (cmd.top) {
    let pname = freeName(v.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "part", lines).replace(/-1$/, ""); if (lines.some(l => new RegExp(`^${pname}\\s*:`).test(l))) pname = freeName(pname, lines);
    const body = v.shape === "circle" ? `circle ${r1(v.d / 2)}` : `rect [${v.w}, ${v.h}]`;
    const part = [`${pname} : part ${JSON.stringify(v.title)}`, `  colour : ${v.colour}`, `  body : extrude [${body}, ${v.depth}]`];
    const asm = lines.findIndex(l => /^[\w-]+\s*:\s*assembly\b/.test(l));
    let at = asm; if (isFolder(pm.before)) { const fl = lines.findIndex(l => /^-- ===== file assembly\//.test(l)); if (fl >= 0) at = fl; part.unshift(`-- ===== file parts/${pname}.sp`); }
    if (at < 0) at = lines.length;
    lines.splice(at, 0, ...part, "");
    if (asm >= 0) {   // and a component of it in the assembly, set out where the face was clicked
      const a2 = lines.findIndex(l => /^[\w-]+\s*:\s*assembly\b/.test(l)), b = partBlock(lines, a2), cname = freeName(pname, lines), w = f.world || [0, 0, 0];
      lines.splice(b.to, 0, `  ${cname} : add ${pname}`, `  ${cname}-placed : set-out [${cname}, [${w.join(", ")}]${+v.turn ? `, turn : ${v.turn}` : ""}]`);
    }
    pm.part = pname;
  } else {
    const pl = lines.findIndex(l => new RegExp(`^${f.part}\\s*:\\s*part\\b`).test(l)); if (pl < 0) { toast(`Can't find ${f.part} in the code`); return; }
    const b = partBlock(lines, pl), at = pm.at !== null ? pm.at : b.to; lines.splice(at, 0, "  " + cmd.line(name, v, f)); pm.line = at + 1;
  }
  editor.setCode(lines.join("\n")); rebuildSoon(120);
  const shown = cmd.comp || cmd.top ? null : lines[pm.line - 1]; $("#pmCode").textContent = shown ? shown.trim() : ""; $("#pmCode").hidden = !shown;
}
// the model rebuilt with the feature as it stands: the PropertyManager says if that went wrong, and what
// A feature that builds but warns (a hole that misses the body, a fillet too big for its edges) is said here too, as
// it is set, so the panel's numbers can put it right before OK
function pmCheck() {
  if (!pm) return; const bad = broken ? broken.message : (model && model.features.find(f => f.failed && f.line === pm.line) || {}).warn;
  const odd = !bad && model && pm.line && model.features.find(f => f.warn && !f.failed && f.line === pm.line && f.kind !== "Sketch");
  $("#pmNote").innerHTML = bad ? `<b class="bad">This doesn't build:</b> ${esc(String(bad).replace(/^sprout: /, ""))}` : odd ? `<b class="bad">Built, but:</b> ${esc(odd.warn)}` : esc(pm.cmd.top ? "OK writes it into the model." : "Drag the numbers in the code afterwards to fine-tune. Enter for OK, Esc to cancel.");
}
function endBuild(ok) {
  if (!pm) return; const p = pm; pm = null; $("#pm").hidden = true; $("#tree").style.visibility = "";
  for (const b of document.querySelectorAll("#cmdBtns button.on")) if (!/^(Draw on a Face|Move Component)/.test(b.title)) b.classList.remove("on");
  if (!ok) { undoStack.pop(); editor.setCode(p.was || p.before); rebuild(); toast(`${p.cmd.title} cancelled: the code is as it was`); return; }
  store.set("pide.code." + doc.id, editor.code); rebuild();
  const said = !broken && p.line && model.features.find(f => f.warn && f.line === p.line && f.kind !== "Sketch");
  if (broken) toast(`${p.cmd.title} kept, but the model doesn't build with it: see the red line`);
  else if (said) toast(`${p.name} added to ${p.f.part}, line ${p.line}, but ${said.warn}`);
  else toast(p.cmd.comp ? `${p.part} added to the assembly` : p.cmd.top ? `${p.part} made${model.assembly ? " and added where you clicked" : ""}` : `${p.name} added to ${p.f.part}, line ${p.line}`);
  if (p.line) { editor.goLine(p.line, false); setTimeout(() => { const k = [...items].find(([key, it]) => it.line === p.line && /^f:/.test(key)); if (k) select(k[0], true); }, 400); }
  traceNow(p.cmd.top ? `new part ${p.part}` : `${p.name} added to ${p.f.part}`);
}
$("#pmFields").addEventListener("input", e => {
  const k = e.target.dataset.k; if (!k || !pm) return;
  pm.values[k] = e.target.type === "checkbox" ? e.target.checked : e.target.type === "number" ? (e.target.value === "" ? 0 : +e.target.value) : e.target.value;
  showFields(); writeBuild();
});
$("#pmNote").setAttribute("aria-live", "polite");   // "This doesn't build" and "Built, but" are heard as they change
$("#pmFields").addEventListener("focusin", e => { if (e.target.type === "number") e.target.select(); });
$("#pmFields").addEventListener("keydown", e => {
  if (e.target.type !== "number" || !(e.key === "ArrowUp" || e.key === "ArrowDown")) return;
  // up and down step by 1, with Shift by 10, with Alt by 0.1
  e.preventDefault(); const k = e.shiftKey ? 10 : e.altKey ? 0.1 : 1, v = (+e.target.value || 0) + (e.key === "ArrowUp" ? k : -k);
  e.target.value = +v.toFixed(3); e.target.dispatchEvent(new Event("input", { bubbles: true }));
});
$("#pmFields").addEventListener("change", e => { if (e.target.tagName === "SELECT" && pm) { pm.values[e.target.dataset.k] = e.target.value; showFields(); writeBuild(); } });
$("#pmOk").onclick = () => { const k = pm && pm.kind, again = $("#pmPin").getAttribute("aria-pressed") === "true"; endBuild(true); if (again && k && !MAKE[k].needs) setTimeout(() => startBuild(k), 50); };
$("#pmPin").onclick = () => { const b = $("#pmPin"), on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on); store.set("pide.pmPin", on); toast(on ? "Kept: after OK the same command starts again" : "One at a time"); };
$("#pmPin").setAttribute("aria-pressed", store.get("pide.pmPin", false));
$("#pmCancel").onclick = () => endBuild(false);
document.addEventListener("keydown", e => { if (!pm) return; if (e.key === "Escape") { e.preventDefault(); endBuild(false); } else if (e.key === "Enter" && e.target.closest && e.target.closest("#pm")) { e.preventDefault(); endBuild(true); } });
cmdTab("features");
// ---- Draw on a Face: drag a rectangle on any face and it stands up as a boss (Shift: cut it in instead; Alt: a
// circle from its centre). The PropertyManager opens with it, for the depth; drag again for the next one.
let drawing3d = false, drag = null;
const drawPrefs={kind:"extrude",shape:"rect",snap:5};
$("#drawOptions").onclick=e=>{const b=e.target.closest("[data-draw-kind],[data-draw-shape]");if(!b)return;
 const prop=b.dataset.drawKind?"kind":"shape",attr=prop==="kind"?"drawKind":"drawShape";drawPrefs[prop]=b.dataset[attr];
 for(const x of $("#drawOptions").querySelectorAll(prop==="kind"?"[data-draw-kind]":"[data-draw-shape]"))x.setAttribute("aria-pressed",String(x===b));modeChip();
};
$("#drawSnap").onchange=e=>{drawPrefs.snap=+e.target.value;modeChip();};
$("#drawDone").onclick=()=>drawMode(false);
const uvOf = (f, [x, y, z]) => f.plane === "top" ? [x, -z] : f.plane === "front" ? [x, y] : [-z, y];
function modeChip() { const c = $("#modeChip"); c.hidden = !drawing3d && !moving3d; c.textContent = drawing3d ? "Drag "+(drawPrefs.shape==="circle"?"a circle":"a rectangle")+" · "+(drawPrefs.kind==="cut"?"cut":"boss")+" · "+drawPrefs.snap+" mm snap" : moving3d ? "Moving components · Ctrl for any distance · Esc stops" : ""; }
function drawMode(on = !drawing3d) {
  drawing3d = on; if(on)$("#whatsNew").hidden=true; $("#drawOptions").hidden=!on; document.body.classList.toggle("drawing3d", on); setTimeout(modeChip);
  const b = [...document.querySelectorAll("#cmdBtns button")].find(x => /^Draw on a Face/.test(x.title)); if (b) b.classList.toggle("on", on);
  toast(on ? "Choose shape, cut or boss, and snap spacing; drag on a face. Shift, Alt and Ctrl still work as shortcuts." : "Drawing off");
}
$("#vp").addEventListener("pointerdown", e => {
  if (!drawing3d || e.button !== 0 || !model) return;
  const h = view._hit(e), f = h && faceFrom(h); if (!f) return;
  e.stopPropagation(); e.preventDefault(); try { e.target.setPointerCapture(e.pointerId); } catch (err) {}
  const kind = e.shiftKey ? "cut" : drawPrefs.kind; startBuild(kind, h); if (!pm) return;
  drag = { h, f, from: uvOf(f, h.local.point), circle: e.altKey||drawPrefs.shape==="circle", start:[e.clientX,e.clientY], moved:false };
  setFields({ shape: drag.circle ? "circle" : "rect", w: 1, h: 1, d: 1, ...(kind === "cut" ? { through: false, depth: 10 } : { depth: 20 }) });
}, true);
$("#vp").addEventListener("pointermove", e => {
  if (!drag || !pm) return; e.stopPropagation();
  const q = view.facePoint(e, drag.h); if (!q) return;
  // round sizes: the corner snaps to 5 mm steps from where the drag began (Ctrl or ⌘ for any size)
  const g = e.ctrlKey || e.metaKey ? 0.1 : drawPrefs.snap, sn = (x, x0) => x0 + Math.round((x - x0) / g) * g;
  const [u0, v0] = drag.from, [uq, vq] = uvOf(drag.f, q), u = sn(uq, u0), v = sn(vq, v0);
  if(Math.hypot(e.clientX-drag.start[0],e.clientY-drag.start[1])>4)drag.moved=true;
  if (drag.circle) setFields({ d: r1(Math.max(.1, 2 * Math.hypot(u - u0, v - v0))), u: u0, v: v0 });
  else setFields({ w: r1(Math.max(.1, Math.abs(u - u0))), h: r1(Math.max(.1, Math.abs(v - v0))), u: r1((u + u0) / 2), v: r1((v + v0) / 2) });
  $("#modeChip").textContent = pm ? (drag.circle ? `Ø ${fmt(pm.values.d, 1)} mm` : `${fmt(pm.values.w, 1)} × ${fmt(pm.values.h, 1)} mm`) + " · let go, then set the depth" : $("#modeChip").textContent;
}, true);
$("#vp").addEventListener("pointerup", e => {
  if (!drag) return; e.stopPropagation(); const d = drag; drag = null; modeChip();
  if (pm && !d.moved) { endBuild(false); return; }   // a click, not a drag
  toast(`${pm ? pm.name : "It"}: set the depth in the panel, then ✓ (or Enter)`);
  const dp = document.querySelector('#pmFields input[data-k="depth"]'); if (dp && matchMedia("(pointer:fine)").matches) { dp.focus(); dp.select(); }
}, true);
$("#vp").addEventListener("pointercancel",()=>{if(drag){drag=null;if(pm)endBuild(false);modeChip();}},true);
// the panel's fields set from outside (a drag), and the feature written again
function setFields(vals) {
  if (!pm) return; Object.assign(pm.values, vals);
  for (const [k, v] of Object.entries(vals)) { const el = document.querySelector(`#pmFields input[data-k="${k}"], #pmFields select[data-k="${k}"]`); if (el) { if (el.type === "checkbox") el.checked = v; else el.value = v; } }
  showFields(); writeBuild();
}
document.addEventListener("keydown", e => { if (e.key === "Escape" && !pm && !drawing3d && !moving3d && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) for (const id of ["#inspector", "#site", "#history", "#library"]) if (!$(id).hidden) { $(id).hidden = true; inset(); break; } });
document.addEventListener("keydown", e => { if (e.key === "Escape" && drag) { drag = null; endBuild(false); modeChip(); return; } if (e.key === "Escape" && drawing3d && !pm) drawMode(false); if (e.key === "Escape" && moving3d) moveMode(false); });
// ---- Move Component: drag a component across the site; it follows the pointer on its own level, snapping to 10 mm
// (Ctrl for any), and its set-out is written when you let go. A component held by mates says so instead.
let moving3d = false, mover = null;
const setOutRe = name => new RegExp(`^(\\s+[\\w-]+\\s*:\\s*set-out\\s*\\[\\s*${name}\\s*,\\s*\\[)\\s*(-?[\\d.]+)\\s*,\\s*(-?[\\d.]+)\\s*,\\s*(-?[\\d.]+)\\s*(\\].*)$`);
function moveMode(on = !moving3d) {
  moving3d = on; if (on && drawing3d) drawMode(false); document.body.classList.toggle("moving3d", on); setTimeout(modeChip);
  const b = [...document.querySelectorAll("#cmdBtns button")].find(x => /^Move Component/.test(x.title)); if (b) b.classList.toggle("on", on);
  toast(on ? "Drag a component to move it. Ctrl for off the 10 mm grid. Esc when done." : "Moving off");
}
$("#vp").addEventListener("pointerdown", e => {
  if (!moving3d || e.button !== 0 || !model) return;
  const h = view._hit(e), c = h && h.body.comp; if (!c) return; const cn = c.code || c.name;
  const lines = editor.code.split("\n"), at = lines.findIndex(l => setOutRe(cn).test(l));
  e.stopPropagation(); e.preventDefault();
  if (at < 0) { toast(`${cn} is held by mates, not set out at a place: drag one placed with Insert Component, or change its mates`); return; }
  try { e.target.setPointerCapture(e.pointerId); } catch (err) {}
  const m = setOutRe(cn).exec(lines[at]);
  undoPoint("Move Component"); mover = { key: h.body.key, place: h.body.place, y: h.point.y, from: view.levelPoint(e, h.point.y), at, m, xyz: [+m[2], +m[3], +m[4]], d: [0, 0, 0] };
}, true);
$("#vp").addEventListener("pointermove", e => {
  if (!mover) return; e.stopPropagation();
  const q = view.levelPoint(e, mover.y); if (!q || !mover.from) return; const g = e.ctrlKey || e.metaKey ? 1 : 10;
  mover.d = [Math.round((q[0] - mover.from[0]) / g) * g, 0, Math.round((q[2] - mover.from[2]) / g) * g];
  view.place(mover.key, mat.mul(mat.move(mover.d), mover.place));
  $("#modeChip").textContent = `Moving ${fmt(mover.d[0], 0)} across, ${fmt(mover.d[2], 0)} deep (mm) · let go to place it`;
}, true);
$("#vp").addEventListener("pointerup", e => {
  if (!mover) return; e.stopPropagation(); const mv = mover; mover = null; modeChip();
  if (!mv.d[0] && !mv.d[2]) { undoStack.pop(); return; }
  const lines = editor.code.split("\n"), xyz = mv.xyz.map((v, i) => r1(v + mv.d[i]));
  lines[mv.at] = `${mv.m[1]}${xyz.join(", ")}${mv.m[5]}`;
  editor.setCode(lines.join("\n")); store.set("pide.code." + doc.id, editor.code); rebuild(); traceNow("moved a component");
  toast(`Moved to ${xyz.join(", ")}`);
}, true);
// Duplicate: a copy of a component beside it, set out at its place moved along X by its own width and a bit
function duplicateComp(name) {
  const lines = editor.code.split("\n"), add = lines.findIndex(l => new RegExp(`^\\s+${name}\\s*:\\s*add\\s+([\\w-]+)`).test(l)); if (add < 0) return null;
  const part = new RegExp(`add\\s+([\\w-]+)`).exec(lines[add])[1], b = view.bodies.find(x => x.comp && (x.comp.code || x.comp.name) === name); if (!b) return null;
  const so = lines.map(l => setOutRe(name).exec(l)).find(Boolean), turn = so ? (/turn : (-?[\d.]+)/.exec(so[5]) || [])[1] : null;
  const box = new THREE_BOX(b), w = Math.max(10, r1(box.x * 1.2)), base = so ? [+so[2], +so[3], +so[4]] : [b.place[12], b.place[13], b.place[14]].map(r1);
  undoPoint(`Duplicate ${name}`); const a = lines.findIndex(l => /^[\w-]+\s*:\s*assembly\b/.test(l)), blk = partBlock(lines, a), copy = freeName(name.replace(/-\d+$/, ""), lines);
  lines.splice(blk.to, 0, `  ${copy} : add ${part}`, `  ${copy}-placed : set-out [${copy}, [${r1(base[0] + w)}, ${base[1]}, ${base[2]}]${turn ? `, turn : ${turn}` : ""}]`);
  editor.setCode(lines.join("\n")); store.set("pide.code." + doc.id, editor.code); rebuild(); traceNow(`${copy} copied from ${name}`);
  toast(`${copy}: a copy of ${name}, beside it. Move Component drags it where you like`); return copy;
}
// a body's size along X from its mesh, for spacing a copy
function THREE_BOX(b) { const pos = b.mesh && (b.mesh.pos || b.mesh.positions); let lo = Infinity, hi = -Infinity; if (pos) for (let i = 0; i < pos.length; i += 3) { lo = Math.min(lo, pos[i]); hi = Math.max(hi, pos[i]); } this.x = isFinite(hi - lo) ? hi - lo : 100; }

// ===================================================================== the walkthrough
const tour = { i: -1, typing: null, opened: {} };
function openTour() {
  if(harbour){toggleLibrary(true);return}
  if (doc.id !== "walkthrough") openDoc("walkthrough");
  // the walkthrough visits every screen: a simple set-up opens up while it runs, and comes back after (not saved)
  if (!tour.uiWas && ui.screens.length < CU.PRESETS.standard.screens.length) { tour.uiWas = ui; ui = CU.normalize(CU.PRESETS.standard); CU.apply(ui); screensNav(); }
  $("#tour").hidden = false; document.body.classList.add("touring");
  $("#tourDots").innerHTML = WALKTHROUGH.map((s, i) => `<button data-i="${i}" title="${i + 1}. ${esc(s.title)}" aria-label="Step ${i + 1}: ${esc(s.title)}"></button>`).join("");
  return goStep(0, { instant: true });
}
function closeTour() { $("#tour").hidden = true; document.body.classList.remove("touring"); tour.i = -1; editor.markFresh(0, 0);
  if (tour.uiWas) { ui = tour.uiWas; tour.uiWas = null; CU.apply(ui); screensNav(); } }
// types the difference between the code on screen and the step's code, then rebuilds and points at what it made
function goStep(i, o = {}) {
  i = Math.max(0, Math.min(WALKTHROUGH.length - 1, i));
  const step = WALKTHROUGH[i], from = editor.code, to = step.code, back = i < tour.i;
  tour.i = i; if (tour.typing) tour.typing.cancel();
  $("#tourStep").textContent = `Step ${i + 1} of ${WALKTHROUGH.length}`; $("#tourTitle").textContent = step.title; $("#tourText").innerHTML = step.text;
  $("#tourBack").disabled = i === 0; $("#tourNext").textContent = i === WALKTHROUGH.length - 1 ? "Finish" : "Next";
  // on a phone the card sits under the model, and can start half off the screen: bring all of it, Next included, into view
  if (phone()) requestAnimationFrame(() => { const r = $("#tour").getBoundingClientRect(); if (r.bottom > innerHeight) scrollBy({ top: r.bottom - innerHeight + 8, behavior: "smooth" }); });
  [...$("#tourDots").children].forEach((d, k) => { d.className = k < i ? "done" : k === i ? "on" : ""; if (k === i) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current"); });
  let p = 0; while (p < from.length && p < to.length && from[p] === to[p]) p++;
  let s = 0; while (s < from.length - p && s < to.length - p && from[from.length - 1 - s] === to[to.length - 1 - s]) s++;
  const head = to.slice(0, p), typed = to.slice(p, to.length - s), tail = to.slice(to.length - s);
  const firstLine = head.split("\n").length, lastLine = (head + typed).split("\n").length;
  const finish = () => {
    tour.typing = null; editor.setCode(to); rebuild();
    editor.markFresh(typed.trim() ? firstLine : 0, typed.trim() ? lastLine : 0);
    // the panel the step is about: the Gantt (as boxes, halfway through the plan) or the Estimate; one the tour
    // opened closes again on a step that is not about it. Before the camera moves, so the view is framed beside it.
    if (step.gantt && sched) {
      planAt.look = "boxes"; for (const x of $("#ganttLook").children) x.classList.toggle("on", x.dataset.look === "boxes");
      if ($("#gantt").hidden) { toggleGantt(true); tour.opened.gantt = true; }
      ganttDay(Math.round((sched.first + sched.last) / 2)); drawGantt();
    } else if (tour.opened.gantt) { tour.opened.gantt = false; if (!$("#gantt").hidden) toggleGantt(false); }
    if (step.estimate && hasPrices()) { if ($("#estimate").hidden) { toggleEstimate(true); tour.opened.estimate = true; } }
    else if (tour.opened.estimate) { tour.opened.estimate = false; if (!$("#estimate").hidden) toggleEstimate(false); }
    if (step.reqs) { checkRequirements(); if ($("#reqs").hidden && reqRows.length) { toggleReqs(true); tour.opened.reqs = true; } }
    else if (tour.opened.reqs) { tour.opened.reqs = false; if (!$("#reqs").hidden) toggleReqs(false); }
    if (step.select) selectByName(step.select); else if ($("#reqs").hidden) select(null);
    if (step.view) view.view(step.view); else view.fit();
    if (step.animate && animating !== step.animate) animate(step.animate); else if (!step.animate && animating) animate(null);
  };
  if (o.instant || back || !typed) { finish(); return Promise.resolve(); }
  return new Promise(resolve => {
    let n = 0, live = true; const per = Math.max(2, Math.ceil(typed.length / 50));
    tour.typing = { cancel() { live = false; resolve(); } };
    editor.goLine(firstLine, false);
    const typeMore = () => {
      if (!live) return;
      n = Math.min(typed.length, n + per); editor.setCode(head + typed.slice(0, n) + tail); editor.markFresh(firstLine, (head + typed.slice(0, n)).split("\n").length);
      if (n < typed.length) requestAnimationFrame(typeMore); else { finish(); resolve(); }
    };
    requestAnimationFrame(typeMore);
  });
}
$("#bTour").onclick = () => $("#tour").hidden ? openTour() : closeTour();
$("#tourClose").onclick = closeTour;
$("#tourBack").onclick = () => goStep(tour.i - 1);
$("#tourNext").onclick = () => tour.i === WALKTHROUGH.length - 1 ? (closeTour(), toast("Built. Keep changing numbers, or pick another model.")) : goStep(tour.i + 1);
$("#tourDots").onclick = e => { const b = e.target.closest("button"); if (b) goStep(+b.dataset.i); };

// ===================================================================== documents
function openDoc(id) {
  if(!harbour)store.set("pide.lastDoc", id);
  face = null; if (pm) endBuild(false);   // a command half done belongs to the model it was started in
  if (typeof undoStack !== "undefined") { undoStack.length = 0; redoStack.length = 0; }
  if (view.walk) stopWalk();
  planAt.day = null;   // a new model's schedule opens on its own last day, not the day left from another
  doc = harbour ? (harbourDoc?.id===id?harbourDoc:harbourHome) : EXAMPLES.find(d => d.id === id) || EXAMPLES[1];
  if (doc.code == null && doc.lazy) { const d = doc; $("#doc").value = d.id; d.lazy().then(code => { d.code = code; if (doc === d) openDoc(d.id); }).catch(e => toast("That model couldn't be loaded: " + e.message)); return; }   // a big model, fetched when it is first opened
  if(harbour){const opt=document.createElement("option");opt.value=doc.id;opt.textContent=doc.title;$("#doc").replaceChildren(opt);
    document.body.classList.toggle("hp-reference",!!doc.reference); document.querySelector("#codePane textarea").readOnly=!!doc.reference}
  $("#doc").value = doc.id; $("#fileName").textContent = (doc.id === "walkthrough" ? FEATURED : doc.id) + ".sp";
  if (!doc.tour && tour.i >= 0) closeTour();
  rollback = Infinity; jointValues = {}; jointDefaults = {}; selected = null; animating = null; model = null;
  hiddenKeys.clear(); isolated = null; xrayKeys.clear();
  if (typeof measured !== "undefined") { measured = []; view.showMeasure([]); measureReadout(); }
  const draft = doc.tour || harbour&&doc.reference ? null : store.get("pide.code." + doc.id, null);
  editor.setCode(doc.tour ? "" : draft !== null ? draft : doc.code, false);
  if (otherFiles.length) { otherFiles = []; outsideCells = []; setOutside("", []); }
  if (!doc.tour) { rebuild(); loadOtherFiles(); }
  if(harbour){const u=new URL(location.href);u.hash="";for(const k of ["part","kind"])u.searchParams.delete(k);
    if(doc.r){u.searchParams.set("part",doc.r.id);u.searchParams.set("kind",doc.r.kind)}history.replaceState(null,"",u)}
  else if (location.hash.slice(1) !== doc.id) history.replaceState(null, "", location.pathname + location.search + "#" + doc.id);
}
// projects made with QuickStart: kept in this browser, each with the file as the wizard wrote it (Revert goes back to
// that) and the edits since as its draft, like any model
const projectList = () => store.get("pide.projects", []);
for (const p of projectList()) if (!EXAMPLES.some(d => d.id === p.id)) EXAMPLES.push({ id: p.id, title: p.title, code: p.code, project: true });
// the model list in groups: the walkthrough, the demos, the examples, your projects, and a blank part or a new project to start from
if(!harbour){ const opt = d => `<option value="${d.id}">${esc(d.title)}</option>`, demo = d => /^Demo:/.test(d.title), group = (label, list) => list.length ? `<optgroup label="${label}">${list.map(opt).join("")}</optgroup>` : "";
  $("#doc").innerHTML = EXAMPLES.filter(d => d.tour).map(opt).join("") + group("Demos", EXAMPLES.filter(d => !d.tour && demo(d))) + group("Examples", EXAMPLES.filter(d => !d.tour && !demo(d) && !d.project && d.id !== "blank")) + group("Your projects", EXAMPLES.filter(d => d.project)) + `<optgroup label="Start"><option value="quickstart">New project… (QuickStart)</option>${EXAMPLES.filter(d => d.id === "blank").map(opt).join("")}</optgroup>`; }
$("#doc").onchange = () => { const v = $("#doc").value; if (v === "quickstart") { $("#doc").value = doc.id; openQuickStart(); } else if (v === "walkthrough") openTour(); else openDoc(v); };
function refreshDocList() { if(harbour)return; const opt = d => `<option value="${d.id}">${esc(d.title)}</option>`, g = $("#doc").querySelector('optgroup[label="Your projects"]'), list = EXAMPLES.filter(d => d.project).map(opt).join("");
  if (g) g.innerHTML = list; else $("#doc").querySelector('optgroup[label="Start"]').insertAdjacentHTML("beforebegin", `<optgroup label="Your projects">${list}</optgroup>`); $("#doc").value = doc.id; }

// ===================================================================== QuickStart: a new project in four steps
// What it is, how big, where and when, and what to include. Each step can be left as it is: the defaults make a
// working project. The last step shows the Sprout it will write; Create opens it as a project of its own.
const qs = { step: 0, o: null };
function openQuickStart(template) {
  if(harbour){toggleLibrary(true);return}
  qs.o = JSON.parse(JSON.stringify(QS_DEFAULTS)); qs.o.start = nextMonday(); if (template) qs.o.template = template;
  const last = store.get("pide.qs.last", null); if (last) Object.assign(qs.o, { place: last.place, latitude: last.latitude, longitude: last.longitude, currency: last.currency }, !template && last.template ? { template: last.template } : {});
  qs.step = template ? 1 : 0; $("#quickstart").hidden = false; qsDraw(); setTimeout(() => { const f = $("#quickstart .qsbody button.on, #quickstart .qsbody input"); if (f) f.focus(); }, 30);
}
function closeQuickStart() { $("#quickstart").hidden = true; }
$("#bNew").onclick = () => openQuickStart();
$("#ganttPlanRoom").onclick = $("#bPlan").onclick = () => openPlanRoom();
const qsNum = (label, path, v, note = "", step = 1) => `<label class="f">${esc(label)}<input type="number" data-k="${path}" value="${v}" step="${step}" min="0">${note ? `<small>${esc(note)}</small>` : ""}</label>`;
function qsDraw() {
  const o = qs.o, t = o.template, body = $("#quickstart .qsbody");
  for (const li of document.querySelectorAll("#quickstart .qssteps li")) { li.classList.toggle("on", +li.dataset.s === qs.step); li.classList.toggle("done", +li.dataset.s < qs.step); }
  let h = "";
  if (qs.step === 0) h = `<p class="qssum" style="margin:0 0 12px">What are you starting? Every choice can be changed afterwards in the code.</p><div class="qsgrid">${TEMPLATES.map(x => `<button class="qtpl${x.id === t ? " on" : ""}" data-tpl="${x.id}"><b>${esc(x.title)}</b><small>${esc(x.note)}</small></button>`).join("")}</div>`;
  else if (qs.step === 1) {
    h = `<label class="f qsname">Project name<input type="text" data-k="name" value="${esc(o.name)}" placeholder="${esc((TEMPLATES.find(x => x.id === t) || {}).title || "")}" maxlength="60"></label><div class="qsfields">`;
    if (t === "shed") { const v = o.shed; h += qsNum("Bays", "shed.bays", v.bays, "frames along the length, less one") + qsNum("Bay (mm)", "shed.bay", v.bay, "from frame to frame", 500) + qsNum("Span (mm)", "shed.span", v.span, "across, wall to wall", 1000) + qsNum("Height to the eaves (mm)", "shed.eave", v.eave, "", 500) ; }
    else if (t === "frame") { const v = o.frame; h += qsNum("Storeys", "frame.floors", v.floors, "1 to 12") + qsNum("Storey height (mm)", "frame.storey", v.storey, "floor to floor", 100) + qsNum("Bays east–west", "frame.nx", v.nx) + qsNum("Bays north–south", "frame.ny", v.ny) + qsNum("Bay east–west (mm)", "frame.bayX", v.bayX, "", 500) + qsNum("Bay north–south (mm)", "frame.bayY", v.bayY, "", 500) ; }
    else if (t === "plant") { const v = o.plant; h += qsNum("Rack bays", "plant.bays", v.bays) + qsNum("Rack bay (mm)", "plant.bay", v.bay, "", 500) + qsNum("Tanks", "plant.tanks", v.tanks, "1 to 8, tagged TK-101 on") + qsNum("Tank diameter (mm)", "plant.diameter", v.diameter, "", 250) + qsNum("Tank height (mm)", "plant.height", v.height, "", 250) + qsNum("Pumps", "plant.pumps", v.pumps, "1 to 8, tagged P-101 on"); }
    else if (t === "solar") { const v = o.solar; h += qsNum("Rows", "solar.rows", v.rows) + qsNum("Tables in a row", "solar.tables", v.tables) + qsNum("Table length (mm)", "solar.length", v.length, "", 1000) + qsNum("Row pitch (mm)", "solar.pitch", v.pitch, "row to row", 500) + qsNum("Inverters", "solar.inverters", v.inverters, "1 to 8, tagged INV-01 on"); }
    else if (t === "bridge") { const v = o.bridge; h += qsNum("Span (mm)", "bridge.span", v.span, "abutment to abutment", 1000) + qsNum("Deck width (mm)", "bridge.width", v.width, "", 500) + qsNum("Girders", "bridge.girders", v.girders, "2 to 10") + qsNum("Girder depth (mm)", "bridge.depth", v.depth, "", 100); }
    else if (t === "part") { const v = o.part; h += qsNum("Length (mm)", "part.length", v.length) + qsNum("Width (mm)", "part.width", v.width) + qsNum("Thickness (mm)", "part.thick", v.thick, "", 0.5) + qsNum("Bolt holes (mm)", "part.hole", v.hole, "diameter, four of them", 0.5); }
    h += `</div><p class="qssum qsize">${esc(qsSize(o))}</p>`;
  } else if (qs.step === 2) {
    const part = t === "part";
    h = `<div class="qsfields">` + (part ? "" : `<label class="f">Place<select data-k="place">${PLACES.map(([n]) => `<option${n === o.place ? " selected" : ""}>${esc(n)}</option>`).join("")}<option${PLACES.some(p => p[0] === o.place) ? "" : " selected"}>Somewhere else</option></select><small>sets the latitude and longitude</small></label>` +
      `<label class="f">Latitude<input type="number" data-k="latitude" value="${o.latitude}" step="0.0001" min="-85" max="85"></label><label class="f">Longitude<input type="number" data-k="longitude" value="${o.longitude}" step="0.0001" min="-180" max="180"></label>` +
      `<label class="f">Turn (degrees)<input type="number" data-k="turn" value="${o.turn}" step="1" min="-180" max="180"><small>the bearing plan north points to</small></label>`) +
      `<label class="f">First day of work<input type="date" data-k="start" value="${o.start}"></label>` +
      `<label class="f">Currency<select data-k="currency">${[["$", "Canadian dollars ($)"], ["US$", "US dollars (US$)"], ["€", "Euros (€)"], ["£", "Pounds (£)"]].map(([v, n]) => `<option value="${v}"${v === o.currency ? " selected" : ""}>${n}</option>`).join("")}</select></label></div>`;
    if (!part) { const y = +o.start.slice(0, 4), hol = canadianHolidays(y).filter(([, d]) => d >= o.start).concat(canadianHolidays(y + 1)).slice(0, 4);
      h += `<label class="c"><input type="checkbox" data-k="anchor"${o.anchor ? " checked" : ""}><span>Anchor it on the Earth<small>the map under the model, the sun over it, the Site screen and GIS exports</small></span></label>` +
        `<label class="c"><input type="checkbox" data-k="holidays"${o.holidays ? " checked" : ""}><span>Statutory holidays in the calendar<small>no work on ${hol.map(([n, d]) => `${n} (${d})`).join(", ")}…</small></span></label>`; }
  } else {
    const part = t === "part", ck = (k, title, note, off) => off ? "" : `<label class="c"><input type="checkbox" data-k="${k}"${o[k] ? " checked" : ""}><span>${esc(title)}<small>${esc(note)}</small></span></label>`;
    h = ck("estimate", "Prices and an estimate", part ? "a rate per kilogram of aluminum" : "a rate on every part, crews by the hour, contingency and fee") +
      ck("schedule", "A schedule", "activities with their fastest and slowest, linked into a critical path, each installing what it builds", part || t === "blank") +
      ck("risks", "Risks", "two risks with owners, one with a mitigation the forecast uses", part || t === "blank" || !o.schedule) +
      ck("storeys", "Storeys", "for the BIM screen, IFC and COBie", part || t === "blank") +
      ck("owners", "Owners", "an owner for each piece of work, approval limits, and a first action", part || t === "blank") +
      ck("lot", "The lot and a setback", "a lot round the model with room to spare; the Site screen checks the setback", part || t === "blank" || !o.anchor || o.turn) +
      `<pre class="qsprev">${esc(projectSprout(o))}</pre>`;
    const lines = projectSprout(o).split("\n").length - 1;
    h += `<p class="qssum">${lines} lines of Sprout. Create opens it as a project of its own, kept in this browser; Export and Share work as for any model.</p>`;
  }
  body.innerHTML = h;
  $("#quickstart .qsback").hidden = qs.step === 0; $("#quickstart .qsnext").textContent = qs.step === 3 ? "Create the project" : "Next";
  $("#quickstart .qsplan").hidden = !(qs.step === 3 && o.schedule && t !== "part" && t !== "blank");
  $("#quickstart .qsnote").textContent = qs.step === 3 ? "" : `${(TEMPLATES.find(x => x.id === t) || {}).title}${o.name ? " · " + o.name : ""}`;
}
// what the sizes come to, said as the numbers change
function qsSize(o) {
  const t = o.template;
  if (t === "shed") { const v = o.shed; return `${fmt(v.bays * v.bay / 1000, 1)} × ${fmt(v.span / 1000, 1)} m: ${Math.round(v.bays * v.bay * v.span / 1e6).toLocaleString("en-US")} m² on the floor, ${(v.bays + 1) * 2} columns`; }
  if (t === "frame") { const v = o.frame, n = Math.max(1, Math.min(12, Math.round(v.floors))); return `${fmt(v.nx * v.bayX / 1000, 1)} × ${fmt(v.ny * v.bayY / 1000, 1)} m: ${Math.round(v.nx * v.bayX * v.ny * v.bayY / 1e6 * n).toLocaleString("en-US")} m² over ${n} floors, ${(v.nx + 1) * (v.ny + 1) * n} columns`; }
  if (t === "plant") { const v = o.plant; return `a ${fmt(v.bays * v.bay / 1000, 1)} m rack, ${Math.max(1, Math.min(8, Math.round(v.tanks)))} tanks of ${Math.round(Math.PI * (v.diameter / 2000) ** 2 * v.height / 1000).toLocaleString("en-US")} m³ each, ${Math.max(1, Math.min(8, Math.round(v.pumps)))} pumps`; }
  if (t === "solar") { const v = o.solar, n = Math.round(v.rows) * Math.round(v.tables); return `${n} tables of 52 modules, ${n * 2} piles, about ${fmt(n * 52 * 0.55 / 1000, 2)} MW of panels, ${Math.round(v.inverters)} inverters`; }
  if (t === "bridge") { const v = o.bridge; return `a ${fmt(v.span / 1000, 1)} m span, ${fmt(v.width / 1000, 1)} m wide, on ${Math.round(v.girders)} girders ${v.depth} mm deep`; }
  if (t === "part") { const v = o.part; return `${v.length} × ${v.width} × ${v.thick} mm, four ${v.hole} mm holes`; }
  return "Nothing to size: a blank project has only its settings.";
}
function qsSet(k, v) {
  const o = qs.o, path = k.split(".");
  if (path.length === 2) o[path[0]][path[1]] = Math.max(0, +v || 0);
  else if (k === "place") { const p = PLACES.find(x => x[0] === v); o.place = v; if (p) { o.latitude = p[1]; o.longitude = p[2]; } }
  else if (k === "latitude" || k === "longitude") { o[k] = +v; o.place = "Somewhere else"; }
  else if (k === "turn") o.turn = +v || 0;
  else o[k] = v;
}
$("#quickstart").addEventListener("click", e => {
  if (e.target.id === "quickstart" || e.target.closest(".qsx")) return closeQuickStart();
  const tp = e.target.closest("[data-tpl]"); if (tp) { qs.o.template = tp.dataset.tpl; qsDraw(); if (e.detail === 2) { qs.step = 1; qsDraw(); } return; }
  if (e.target.closest(".qsback")) { qs.step = Math.max(0, qs.step - 1); qsDraw(); return; }
  if (e.target.closest(".qsplan")) { createProject(true); return; }
  if (e.target.closest(".qsnext")) { if (qs.step < 3) { qs.step++; if (qs.step === 1 && qs.o.template === "blank") qs.step = 2; qsDraw(); } else createProject(); }
});
// typing sets the answer at once (and says what it comes to); only a choice that changes which fields there are redraws
$("#quickstart").addEventListener("change", e => { const k = e.target.dataset && e.target.dataset.k; if (!k) return; qsSet(k, e.target.type === "checkbox" ? e.target.checked : e.target.value); if (e.target.tagName === "SELECT" || e.target.type === "checkbox") qsDraw(); });
$("#quickstart").addEventListener("input", e => { const k = e.target.dataset && e.target.dataset.k; if (!k || e.target.type === "checkbox" || e.target.tagName === "SELECT") return; if (e.target.type === "number" && e.target.value === "") return; qsSet(k, e.target.value); const z = $("#quickstart .qsize"); if (z) z.textContent = qsSize(qs.o); });
$("#quickstart").addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); closeQuickStart(); } else if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox") { e.preventDefault(); qsSet(e.target.dataset.k, e.target.value); $("#quickstart .qsnext").click(); } });
// a project made by mistake comes off the list (with a yes first: its edits go with it)
function removeProject() {
  if (!doc.project) { toast("Only a project made with QuickStart can be removed: this is an example"); return; }
  if (!confirm(`Remove "${doc.title}" and its edits from this browser?`)) return;
  const id = doc.id; store.set("pide.projects", projectList().filter(p => p.id !== id)); store.set("pide.code." + id, null);
  const i = EXAMPLES.findIndex(d => d.id === id); if (i >= 0) EXAMPLES.splice(i, 1);
  openDoc("blank"); refreshDocList(); toast("Removed. The blank part is open");
}
function renameProject() {
  if (!doc.project) { toast("Only a project of your own can be renamed: Duplicate this one first"); return; }
  const t = prompt("A new name for this project:", doc.title); if (!t || !t.trim()) return;
  doc.title = t.trim().slice(0, 60); store.set("pide.projects", projectList().map(p => p.id === doc.id ? { ...p, title: doc.title } : p)); refreshDocList(); toast("Renamed");
}
// a copy of whatever is open, as a project of its own (an example becomes yours to change)
function duplicateProject() {
  const title = (doc.project ? doc.title : doc.title.replace(/^Demo:\s*/, "")) + " (copy)"; let id = projectId(title), k = 2; while (EXAMPLES.some(d => d.id === id)) id = projectId(title) + "-" + k++;
  const list = projectList(); list.push({ id, title, code: editor.code, template: "copy", made: new Date().toISOString().slice(0, 10) }); store.set("pide.projects", list);
  EXAMPLES.push({ id, title, code: editor.code, project: true }); openDoc(id); refreshDocList(); toast(`A copy: ${title}`);
}
function saveSp() { save(new Blob([editor.code], { type: "text/plain" }), fileBase() + ".sp"); toast("Saved: the model's own Sprout file"); }
// the rooms in this browser that planned this model, newest first, each reopened where it was
function roomsFor() {
  if(harbour){location.assign("../2/apps/iap-room.html?project=harbour-island");return}
  const rooms = Object.keys(localStorage).filter(k => k.startsWith("taskiap.room.")).map(k => store.get(k, null)).filter(r => r && r.packet && r.packet.doc === doc.id).sort((a, b) => b.made - a.made);
  if (!rooms.length) { toast("No planning sessions for this model in this browser yet: the TaskIAP Interactive Planning button starts one"); return; }
  const r = rooms[0]; window.open("plan.html#host=" + r.code, "taskiap-plan"); toast(`Reopened room ${r.code}${rooms.length > 1 ? ` (the newest of ${rooms.length})` : ""}`);
}
// the project: its own entry in the model list, its file as written, opened
function createProject(planToo = false) {
  const o = qs.o, code = projectSprout(o), tpl = TEMPLATES.find(x => x.id === o.template) || TEMPLATES[0], title = (o.name || "").trim() || tpl.title;
  let id = projectId(title), k = 2; while (EXAMPLES.some(d => d.id === id && !d.project) || (projectList().some(p => p.id === id))) id = projectId(title) + "-" + k++;
  const list = projectList(); list.push({ id, title, code, template: o.template, made: new Date().toISOString().slice(0, 10) }); store.set("pide.projects", list);
  store.set("pide.qs.last", { place: o.place, latitude: o.latitude, longitude: o.longitude, currency: o.currency, template: o.template });
  EXAMPLES.push({ id, title, code, project: true }); store.set("pide.code." + id, null);
  closeQuickStart(); openDoc(id); refreshDocList();
  if (planToo) { setTimeout(() => openPlanRoom(), 700); return; }
  toast(`${title}: ${code.split("\n").length - 1} lines of Sprout, ready to change${o.schedule && o.template !== "part" && o.template !== "blank" ? ". Try the Schedule, Monte Carlo and BIM screens, or plan it together (Ctrl+K)" : ""}`);
}
$("#bRebuild").onclick = () => { rebuild(true); toast("Rebuilt from scratch"); };
$("#bRevert").onclick = () => { store.set("pide.code." + doc.id, null); if (doc.tour) goStep(tour.i, { instant: true }); else { editor.setCode(doc.code); rebuild(); } toast("Back to the model as written"); };

// ===================================================================== STL
// STL for printing: slicers and most CAD take Z as up, where the model has Y up, so each file is turned a quarter
// turn about X on the way out (a model's top stays its top on the print bed), and its header says so and says millimetres
const ZUP = mat.basis([1, 0, 0], [0, 0, 1], [0, -1, 0]);
function stlOf(items) {
  const buf = toSTL(items.map(it => ({ mesh: it.mesh, place: mat.mul(ZUP, it.place) }))), head = new Uint8Array(buf, 0, 80), say = "Xtrud STL, millimetres, Z up";
  head.fill(32); for (let i = 0; i < say.length; i++) head[i] = say.charCodeAt(i);
  return buf;
}
function stlBuffer() { return stlOf(shown.filter(b => b.mesh).map(b => ({ mesh: b.mesh, place: b.place }))); }
// the model's numbers by name, as the program gives them (text and yes/no values come too; shapes and parts do not)
function numbersOut() {
  const out = {}; for (const n of model.names) { const v = model.values[n.name]; if (typeof v === "number" || typeof v === "string" || typeof v === "boolean") out[n.name] = typeof v === "number" ? Math.round(v * 1e6) / 1e6 : v; }
  return out;
}
// the same numbers written as Sprout, the model's own language: one `name : value` a line, each with the line it
// was worked out on, so the file can be opened, pasted above a model, or read by another program
function numbersSprout() {
  const lit = v => typeof v === "string" ? JSON.stringify(v) : typeof v === "boolean" ? String(v) : String(v), at = new Map(model.names.map(n => [n.name, n.line]));
  const rows = Object.entries(numbersOut()).map(([k, v]) => [`${k} : ${lit(v)}`, at.get(k)]), w = Math.max(0, ...rows.map(r => r[0].length)) + 2;
  return [`-- ${model.assembly ? model.assembly.name : doc.title}: its numbers as Xtrůd worked them out`, `-- each line says where in ${fileBase()}.sp it comes from`, "", ...rows.map(([t, line]) => line ? t.padEnd(w) + `-- line ${line}` : t)].join("\n") + "\n";
}
// everything Xtrůd worked out, written as Sprout data: the numbers, each part (what it is, its size, volume, area and
// mass), where each component stands, the joints, the checks, the schedule and the estimate. Sprout is the model's own
// language, so this file can be read by Sprout, pasted under a model, or kept beside it as its record.
function modelSprout() {
  const s = JSON.stringify, n = v => String(Math.round(v * 1000) / 1000), pt = p => `[${p.map(n).join(", ")}]`, out = [], kg = (v) => v * MATERIALS[material][1] / 1e6;
  const list = (name, rows) => { out.push("", `${name} : [`); rows.forEach((r, i) => out.push(`  ${r}${i < rows.length - 1 ? "," : ""}`)); out.push("]"); };
  out.push(`-- ${model.assembly ? model.assembly.name : doc.title}: everything Xtrůd worked out from ${fileBase()}.sp, as Sprout data`, `-- millimetres; masses in kilograms, in ${MATERIALS[material][0].toLowerCase()} (${MATERIALS[material][1]} g/cm³) unless a part is priced by its own density`);
  out.push("", ...numbersSprout().split("\n").filter(l => l && !l.startsWith("--")).map(l => l.replace(/\s+-- line \d+$/, "")));
  list("parts", model.parts.map(p => `[part : ${s(p.name)}${p.kind ? `, kind : ${s(p.kind)}` : ""}${p.tag ? `, tag : ${s(p.tag)}` : ""}, volume : ${n(p.volume)}, area : ${n(p.area)}, mass : ${n(kg(p.volume))}${p.bbox ? `, low : ${pt(p.bbox.min)}, high : ${pt(p.bbox.max)}` : ""}${p.price ? `, rate : ${n(p.price.rate)}, per : ${s(p.price.unit)}` : ""}]`));
  if (model.assembly) {
    list("placed", shown.filter(b => b.comp).map(b => `[component : ${s(b.comp.name)}, part : ${s(model.parts[b.partIndex].name)}, at : ${pt(mat.point(b.place, [0, 0, 0]))}]`));
    const joints = model.assembly.mates.filter(m => m.dofs.length);
    if (joints.length) list("joints", joints.map(m => `[joint : ${s(m.code || m.name)}, kind : ${s(m.kind)}, ${m.dofs.map(d => `${d.key} : ${n(solved ? solved.values[m.name][d.key] : d.value)}, lowest : ${n(d.min)}, highest : ${n(d.max)}`).join(", ")}]`));
  }
  if (model.checks.length) list("checks", model.checks.map(c => `[check : ${s(c.name)}, what : ${s(c.what)}, stands : ${s(c.status)}]`));
  if (sched) list("schedule", sched.rows.map(p => `[package : ${s(p.name)}, area : ${s(p.area)}, start : ${dayISO(p.start)}, finish : ${dayISO(p.finish)}, working-days : ${p.days}, float : ${p.slack}${p.critical ? ", critical : true" : ""}]`));
  if (hasPrices()) { const e = estimateOf(model); out.push("", ...estimateSprout(e, "").split("\n").filter(l => l && !l.startsWith("--"))); }
  return out.join("\n") + "\n";
}
// the model in words: what it is made of, how big, how heavy, what moves and what was checked
function summary() {
  const n = v => Math.round(v).toLocaleString("en-US"), size = b => b.max.map((v, i) => fmt(v - b.min[i], 1)).join(" × ") + " mm", lines = [];
  const uses = new Map(); if (model.assembly) for (const c of model.assembly.comps) { const i = model.partOf.get(c.part); uses.set(i, (uses.get(i) || 0) + 1); }
  const kg = drawnMass(), all = wholeBox();
  lines.push(`${model.assembly ? model.assembly.name : doc.title}: ${model.parts.length} part${model.parts.length === 1 ? "" : "s"}${model.assembly ? `, ${model.assembly.comps.length} placed` : ""}`);
  if (all) lines.push(`Overall ${size(all)}`);
  lines.push(`About ${massText(kg)} in ${MATERIALS[material][0].toLowerCase()} (${MATERIALS[material][1]} g/cm³)`);
  lines.push("", "Parts");
  for (const p of model.parts) { const k = model.assembly ? uses.get(p.index) || 0 : 1; lines.push(`- ${p.name}${k > 1 ? ` × ${k}` : k === 0 ? " (not placed)" : ""}: ${n(p.volume)} mm³, ${size(p.bbox)}${whatIs(p) ? `, ${whatIs(p)}` : ""}`); }
  if (model.assembly && model.assembly.mates.length) { lines.push("", "Joints"); for (const m of model.assembly.mates) lines.push(`- ${m.name}: ${m.kind}${m.dofs.length ? ` (${m.dofs.map(d => `${d.key} ${fmt(d.min, 1)} to ${fmt(d.max, 1)}`).join(", ")})` : ""}`); }
  if (model.checks.length) { lines.push("", `Checks: ${checkCount()}`); for (const c of model.checks) lines.push(`- ${c.name}: ${c.status}`); }
  const nums = Object.entries(numbersOut()).filter(([, v]) => typeof v === "number");
  if (nums.length) lines.push("", "Numbers", ...nums.map(([k, v]) => `- ${k} = ${fmt(v, 3)}`));
  return lines.join("\n");
}
// a number grouped in thousands (12,200 not 12200), to at most d decimals
const grouped = (v, d = 0) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : +v).toLocaleString("en-US", { maximumFractionDigits: d });
// a volume given in mm³, in cubic centimetres, or in cubic metres from one cubic metre up
const volText = mm3 => mm3 >= 1e9 ? grouped(mm3 / 1e9, 3) + " m³" : grouped(mm3 / 1000, 1) + " cm³";
const massText = kg => kg >= 1000 ? `${fmt(kg / 1000, 2)} t` : kg >= 1 ? `${fmt(kg, kg < 10 ? 2 : 1)} kg` : `${fmt(kg * 1000, kg < 0.01 ? 1 : 0)} g`;
function wholeBox() {
  const bs = view.bodies.filter(b => b.mesh).map(b => view.boxOf(b.key)).filter(b => b && !b.isEmpty()).map(b => ({ min: b.min.toArray(), max: b.max.toArray() }));
  if (!bs.length) return null;
  return { min: [0, 1, 2].map(i => Math.min(...bs.map(b => b.min[i]))), max: [0, 1, 2].map(i => Math.max(...bs.map(b => b.max[i]))) };
}
// any colour the page understands, as three numbers from 0 to 1
const colourParts = (() => { let g; return c => { g = g || document.createElement("canvas").getContext("2d"); g.fillStyle = "#808080"; g.fillStyle = c; const m = /^#(..)(..)(..)$/.exec(g.fillStyle); return m ? m.slice(1).map(h => parseInt(h, 16) / 255) : [0.5, 0.5, 0.5]; }; })();
const fileWord = s => String(s).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "part";
// the model as an OBJ with its colours: the two files a viewer needs, zipped together
async function objZip() {
  const base = fileBase(), { obj, mtl } = toOBJ(shown.filter(b => b.mesh).map(b => ({ name: b.comp ? b.comp.name : model.parts[b.partIndex].name, mesh: b.mesh, place: b.place, colour: colourParts(b.color) })), base);
  return zip([{ name: base + ".obj", data: obj }, { name: base + ".mtl", data: mtl }]);
}
// the model as USDZ, for AR Quick Look on an iPhone or iPad: real AR, tracked as you walk round it, at true size
function usdzBlob() {
  const items = shown.filter(b => b.mesh).map(b => ({ name: b.comp ? b.comp.name : model.parts[b.partIndex].name, mesh: b.mesh, place: b.place, colour: colourParts(b.color) }));
  return usdz([{ name: "model.usda", data: toUSDA(items, mat.point) }]);
}
const quickLook = (() => { try { return document.createElement("a").relList.supports("ar"); } catch (e) { return false; } })();
// open it in AR Quick Look where there is one (the link must hold an image for Safari to treat it as AR), else save it
function realAR() {
  const url = URL.createObjectURL(usdzBlob()), a = document.createElement("a"); a.href = url;
  if (quickLook) { a.rel = "ar"; a.appendChild(document.createElement("img")); } else a.download = fileBase() + ".usdz";
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  if (!quickLook) toast("Saved as USDZ: open it on an iPhone or iPad to place it in your room");
}
// every part as an STL of its own, as it was modelled (not where the assembly puts it), zipped together
async function partsZip() {
  const names = new Map(), files = [];
  for (const p of model.parts) { if (!p.mesh) continue; let name = fileWord(p.name); const k = (names.get(name) || 0) + 1; names.set(name, k); if (k > 1) name += "-" + k; files.push({ name: name + ".stl", data: stlOf([{ mesh: p.mesh, place: mat.move([0, 0, 0]) }]) }); }
  return { blob: await zip(files), count: files.length };
}
const exportDo = {
  stl: () => { save(new Blob([stlBuffer()], { type: "model/stl" }), fileBase() + ".stl"); toast("STL downloaded, in millimetres, Z up as a slicer expects"); },
  parts: async () => { const { blob, count } = await partsZip(); save(blob, `${fileBase()}-parts.zip`); toast(`${count} part${count === 1 ? "" : "s"}, each an STL of its own, in one zip`); },
  usdz: () => realAR(),
  obj: async () => { save(await objZip(), `${fileBase()}-obj.zip`); toast("OBJ downloaded with its colours (a zip of the .obj and its .mtl)"); },
  png: async () => { save(await viewImage(), `${fileBase()}-view.png`); toast("A picture of the view was downloaded"); },
  numbers: () => { const n = Object.keys(numbersOut()).length; save(new Blob([numbersSprout()], { type: "text/plain" }), `${fileBase()}-numbers.sp`); toast(`${n} named values saved as Sprout, ready to paste into a model`); },
  sprout: () => { save(new Blob([modelSprout()], { type: "text/plain" }), `${fileBase()}-worked-out.sp`); toast("Everything worked out, saved as Sprout"); },
  ifc: () => bimExport.ifc(), geojson: () => bimExport.geojson(), kml: () => bimExport.kml(), cobie: () => bimExport.cobie(),
  summary: async () => { const text = summary(); try { await navigator.clipboard.writeText(text); toast("A summary of the model is on the clipboard"); } catch (e) { prompt("Copy this:", text); } },
};
// the Export menu opens under its button, or under More on a phone, where the button is put away
$("#bExport").onclick = e => { e.stopPropagation(); const m = $("#exportMenu"), open = m.hidden, shownBtn = $("#bExport").offsetParent ? $("#bExport") : $("#bMore"), r = shownBtn.getBoundingClientRect(); m.hidden = !open; $("#bExport").setAttribute("aria-expanded", open); if (open) { m.style.left = Math.max(8, Math.min(r.left, innerWidth - 240)) + "px"; m.style.top = (r.bottom + 6) + "px"; } };
// each export says what its format loses, in the menu, before it is chosen
for (const b of document.querySelectorAll("#exportMenu [data-do]")) if (EXPORT_LOSSES[b.dataset.do]) { b.title = EXPORT_LOSSES[b.dataset.do]; b.insertAdjacentHTML("beforeend", `<small class="loses">${esc(EXPORT_LOSSES[b.dataset.do].replace(/^\S+ (keeps|keep) /, "keeps "))}</small>`); }
$("#ganttXER").title = EXPORT_LOSSES.xer; $("#ganttCSV").title = EXPORT_LOSSES["schedule-csv"]; $("#costCSV").title = EXPORT_LOSSES["estimate-csv"];
$("#exportMenu").onclick = e => { const b = e.target.closest("[data-do]"); if (!b) return; $("#exportMenu").hidden = true; $("#bExport").setAttribute("aria-expanded", false); if (!model || !shown.some(x => x.mesh)) { toast("Nothing to export yet"); return; } exportDo[b.dataset.do](); };
document.addEventListener("click", e => { if (!$("#exportMenu").hidden && !e.target.closest("#exportMenu") && !e.target.closest("#moreMenu")) { $("#exportMenu").hidden = true; $("#bExport").setAttribute("aria-expanded", false); } });

// ===================================================================== the view toolbar, keys, help
$("#vFit").onclick = () => view.fit();
// the camera is remembered per model, a moment after it stops moving
let camT = 0;
view.controls.addEventListener("change", () => { clearTimeout(camT); camT = setTimeout(() => { if (model && !doc.tour && !view.cap) store.set("pide.camera." + doc.id, view.getCamera()); }, 400); });
for (const b of document.querySelectorAll("#hud [data-view]")) b.onclick = () => view.view(b.dataset.view);
// the view's toolbar from the keyboard, as a toolbar should go: left and right move between its buttons (round the
// ends), Home and End to the first and the last; Tab leaves it
$("#hud").addEventListener("keydown", e => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
  const bs = [...$("#hud").querySelectorAll("button")].filter(b => b.offsetParent && !b.disabled), at = bs.indexOf(document.activeElement); if (!bs.length) return;
  e.preventDefault(); const i = e.key === "Home" ? 0 : e.key === "End" ? bs.length - 1 : (at + (e.key === "ArrowLeft" ? -1 : 1) + bs.length) % bs.length; bs[i].focus();
});
// the style button says which style it has gone to, in a toast and on itself, since its icon changes only a little
const STYLE_NAMES = ["Shaded with edges", "Shaded", "Wireframe"];
const styleShown = () => { $("#vStyle").dataset.s = view.style; $("#vStyle").title = `Display style: ${STYLE_NAMES[view.style].toLowerCase()} now (S for the next)`; $("#vStyle").setAttribute("aria-label", `Display style: ${STYLE_NAMES[view.style]}`); };
$("#vStyle").onclick = () => { view.setStyle((view.style + 1) % 3); styleShown(); toast(`${STYLE_NAMES[view.style]} · S for the next style`); };
// ---- rendering and colours
const hexToHsl = hex => {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, Math.round(l * 100)];
  const s = d / (1 - Math.abs(2 * l - 1)), h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(h * 60), Math.round(s * 100), Math.round(l * 100)];
};
const hslToHex = (h, s, l) => {
  s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))).toString(16).padStart(2, "0");
  return "#" + f(0) + f(8) + f(4);
};
const longHex = c => /^#[0-9a-f]{3}$/i.test(c) ? "#" + [...c.slice(1)].map(x => x + x).join("") : c.toLowerCase();
let lookPart = null;
const PRESETS = { finish: FINISHES, light: LIGHTS, backdrop: BACKDROPS };
const SWATCH = { night: "#1a1f45", blueprint: "#173e75", studio: "linear-gradient(#f5f5f5,#bdbdbd)", white: "#fff", dark: "#191919", sunset: "linear-gradient(#ffe0b8,#7b5a86)" };
function lookControls() {
  for (const seg of document.querySelectorAll("#look .seg")) {
    const k = seg.dataset.k;
    seg.innerHTML = Object.entries(PRESETS[k]).map(([id, p]) => `<button data-id="${id}" class="${view.look[k] === id ? "on" : ""}" aria-pressed="${view.look[k] === id}">${k === "backdrop" ? `<i style="background:${SWATCH[id]}"></i>` : ""}${esc(p.label)}</button>`).join("");
  }
  $("#lkShadow").checked = view.look.shadow; $("#lkGrid").checked = view.look.grid; $("#lkEdges").checked = view.style !== 1;
  // the sun's sliders show the model's own light when its code sets one (and then only the code moves it)
  const own = view.modelLight, sun = own ? [own.around, own.height] : view.look.sun || [40, 60], set = own || view.look.sun;
  $("#lkSelf").checked = !!view.selfShadow; $("#lkSunA").value = (sun[0] % 360 + 360) % 360; $("#lkSunH").value = sun[1]; $("#lkSunAv").textContent = own ? "in code" : set ? sun[0] + "°" : "camera"; $("#lkSunHv").textContent = set ? Math.round(sun[1]) + "°" : "";
  for (const id of ["#lkSelf", "#lkSunA", "#lkSunH"]) $(id).disabled = !!own;
  if (set || view.selfShadow) $("#lkSunMore").open = true;   // a sun that has been placed shows where it stands without a click
  const k = Math.round((view.look.shadowStrength ?? 0.28) * 100); $("#lkShadowK").value = k; $("#lkShadowKv").textContent = k + "%"; $("#lkShadowRow").hidden = !view.look.shadow;
}
function setLook(o) {
  setTimeout(applyVis);   // new finishes make new materials: keep x-rayed parts see-through
  // the blueprint finish and background go together: picking one brings the other, leaving one leaves both
  if (o.finish === "blueprint") o.backdrop = "blueprint";
  else if (o.finish && view.look.finish === "blueprint" && view.look.backdrop === "blueprint") o.backdrop = "studio";
  if (o.backdrop === "blueprint" && !o.finish) o.finish = "blueprint";
  else if (o.backdrop && view.look.backdrop === "blueprint" && view.look.finish === "blueprint" && !o.finish) o.finish = "cad";
  view.setLook(o); store.set("pide.look", view.look); lookControls();
}
// the house style
const SUMMER = { finish: "poster", light: "summer", backdrop: "summer", shadow: true, grain: true };
$("#lkSummer").onclick = () => { setLook({ ...SUMMER }); toast("Summer: the house style"); };
for (const seg of document.querySelectorAll("#look .seg")) seg.onclick = e => { const b = e.target.closest("button"); if (b) setLook({ [seg.dataset.k]: b.dataset.id }); };
$("#lkShadow").onchange = () => setLook({ shadow: $("#lkShadow").checked });
$("#lkShadowK").oninput = () => { view.setLook({ shadowStrength: +$("#lkShadowK").value / 100 }); $("#lkShadowKv").textContent = $("#lkShadowK").value + "%"; store.set("pide.look", view.look); };
$("#lkGrid").onchange = () => setLook({ grid: $("#lkGrid").checked });
// the sun: where it stands (it stops riding with the camera once it is moved) and whether the model shadows itself
$("#lkSelf").onchange = () => setLook({ selfShadow: $("#lkSelf").checked });
$("#lkSunAv").onclick = () => { if (view.look.sun) setLook({ sun: null }); };   // the readout puts the light back with the camera
$("#lkSunA").oninput = $("#lkSunH").oninput = () => { view.setLook({ sun: [+$("#lkSunA").value, +$("#lkSunH").value] }); $("#lkSunAv").textContent = $("#lkSunA").value + "°"; $("#lkSunHv").textContent = $("#lkSunH").value + "°"; store.set("pide.look", view.look); };
$("#lkEdges").onchange = () => { view.setStyle($("#lkEdges").checked ? 0 : 1); styleShown(); };
// one chip per part; the sliders change the picked one
function lookParts() {
  const parts = model ? model.parts.filter(p => p.mesh) : [];
  if (!parts.some(p => p.name === lookPart)) lookPart = parts[0] ? parts[0].name : null;
  $("#lkParts").innerHTML = parts.map(p => `<button data-name="${esc(p.name)}" class="${p.name === lookPart ? "on" : ""}"><i style="background:${colorOf(p)}"></i>${esc(p.name)}</button>`).join("") || `<span class="muted">No parts yet</span>`;
  const p = parts.find(x => x.name === lookPart);
  $("#lkSliders").style.opacity = p ? 1 : 0.4;
  if (p) { const [h, s, l] = hexToHsl(longHex(colorOf(p))); $("#lkH").value = h; $("#lkS").value = s; $("#lkL").value = l; sliderLooks(); }
}
function sliderLooks() {
  const h = +$("#lkH").value, s = +$("#lkS").value, l = +$("#lkL").value;
  $("#lkS").style.background = `linear-gradient(90deg,${hslToHex(h, 0, l)},${hslToHex(h, 100, l)})`;
  $("#lkL").style.background = `linear-gradient(90deg,#000,${hslToHex(h, s, 50)},#fff)`;
  $("#lkHv").textContent = h + "°"; $("#lkSv").textContent = s + "%"; $("#lkLv").textContent = l + "%";
}
$("#lkParts").onclick = e => { const b = e.target.closest("button"); if (b) { lookPart = b.dataset.name; lookParts(); } };
const SWATCHES = ["#f4f2ee", "#b9c0c8", "#5c636c", "#16181c", "#e23b2e", "#ff7a1a", "#ffc21a", "#2fae5d", "#1f8fb0", "#2f5fd6", "#7a4fd6", "#8a5a3b"];
$("#lkSwatches").innerHTML = SWATCHES.map(c => `<button data-c="${c}" style="background:${c}" title="${c}" aria-label="Colour ${c}"></button>`).join("");
$("#lkSwatches").onclick = e => {
  const b = e.target.closest("button"), p = b && model && model.parts.find(x => x.name === lookPart); if (!p) return;
  const all = pickedColors(); all[p.name] = b.dataset.c; store.set("pide.colors." + doc.id, all); view.recolor(p.index, b.dataset.c); lookParts();
};
for (const id of ["#lkH", "#lkS", "#lkL"]) $(id).oninput = () => {
  const p = model && model.parts.find(x => x.name === lookPart); if (!p) return;
  const hex = hslToHex(+$("#lkH").value, +$("#lkS").value, +$("#lkL").value), all = pickedColors();
  all[p.name] = hex; store.set("pide.colors." + doc.id, all);
  view.recolor(p.index, hex); sliderLooks();
  const chip = $(`#lkParts button[data-name="${CSS.escape(p.name)}"] i`); if (chip) chip.style.background = hex;
};
$("#lkReset").onclick = () => { store.set("pide.colors." + doc.id, null); show(); lookParts(); toast("Colours back to the model's own"); };
function toggleLook(open = $("#look").hidden) { if (open) { toggleInspect(false, false); if (!$("#plan").hidden) togglePlan(false); } $("#look").hidden = !open; $("#vLook").setAttribute("aria-expanded", open); if (open) { lookControls(); lookParts(); } inset(); view.fit(); }

const fileBase = () => (doc.id === "walkthrough" ? FEATURED : doc.id);
function save(blob, name) { const url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); }
// ---- drawings
let sheetCanvas = null, drawing = false;
const DRAW_SHARED = ["drawnBy", "company", "checkedBy", "approvedBy", "projection", "units"];
function drawFields() {
  const shared = store.get("pide.drawing", {}), own = store.get("pide.drawing." + doc.id, {});
  return { company: "TaskIAP", dwgNo: `XTR-${fileBase().toUpperCase()}-001`, rev: "A", sheet: "A3", ...shared, ...own };
}
function fillDrawForm() { const f = drawFields(); for (const el of $("#drawForm").elements) if (el.name) el.value = f[el.name] || ""; }
function readDrawForm() {
  const v = Object.fromEntries([...$("#drawForm").elements].filter(e => e.name).map(e => [e.name, e.value.trim()]));
  store.set("pide.drawing", Object.fromEntries(DRAW_SHARED.map(k => [k, v[k]])));
  store.set("pide.drawing." + doc.id, { dwgNo: v.dwgNo, rev: v.rev, sheet: v.sheet, iso: v.iso, revNote: v.revNote, stamp: v.stamp, notes: v.notes });
  return v;
}
let drawKeep = 0;
// the mass of what is drawn: every part's volume, times how often the assembly uses it, at the chosen material's density
function drawnMass() {
  const uses = new Map(); if (model.assembly) for (const c of model.assembly.comps) { const i = model.partOf.get(c.part); uses.set(i, (uses.get(i) || 0) + 1); }
  return model.parts.reduce((s, p) => s + p.volume * (model.assembly ? uses.get(p.index) || 0 : 1), 0) * MATERIALS[material][1] / 1e6;
}
async function makeDrawing() {
  if (drawing || !model) return; drawing = true; $("#drawBusy").hidden = false; for (const b of ["#drawPdf", "#drawPng", "#drawRedo"]) $(b).disabled = true;
  await new Promise(r => setTimeout(r, 30));
  try {
    const v = readDrawForm(), d = new Date(); await traceStanding(); if (traceStand.letter) v.rev = traceStand.letter;
    const info = { ...v, title: doc.title.replace(/^Walkthrough: /, ""), file: $("#fileName").textContent, date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
      colorOf, finish: view.look.finish === "cad" ? "AS MODELLED" : FINISHES[view.look.finish].label.toUpperCase() + " FINISH",
      // what it is made of and what it weighs, from the material chosen in Inspect
      // under a kilogram in grams: "4.2 g" reads at a glance where "0.004 kg" has to be counted
      material: MATERIALS[material][0], mass: (kg => kg >= 1000 ? (kg / 1000).toFixed(2) + " t" : kg >= 10 ? kg.toFixed(1) + " kg" : kg >= 1 ? kg.toFixed(3) + " kg" : +(kg * 1000).toFixed(1) + " g")(drawnMass()),
      exploded: v.iso === "exploded" && !!model.assembly, explode: on => { if (on) { drawKeep = spread; spread = 0.6; } else spread = drawKeep; explode(); } };
    const { canvas } = await buildDrawing(view, model, info);
    sheetCanvas = canvas; $("#drawImg").src = canvas.toDataURL("image/jpeg", 0.9);
  } catch (e) { toast("Couldn't draw: " + e.message); }
  finally { drawing = false; $("#drawBusy").hidden = true; for (const b of ["#drawPdf", "#drawPng", "#drawRedo"]) $(b).disabled = false; }
}
// the dialog takes the keyboard's focus when it opens (to its close button) and gives it back where it was when it shuts
let drawFrom = null;
// 2D section from the working mesh and current assembly placements; no model write.
let cutModel,cutSegments=[],cutAxis="y",cutValue=0,cutFrame=0,cutMeasure=false,cutPoints=[],cutFit=false;
function sectionClearPoints(){
 cutPoints=[];for(const id of ["sectionMeasureLine","sectionPointA","sectionPointB"])$("#"+id).setAttribute("hidden","");
}
function sectionDraw(){
 const source=cutFit&&cutSegments.length?(()=>{
   const {u,v}=CUT_AXES[cutAxis],lo=[...cutModel.lo],hi=[...cutModel.hi];lo[u]=lo[v]=Infinity;hi[u]=hi[v]=-Infinity;
   for(const s of cutSegments)for(const p of [s.a,s.b]){lo[u]=Math.min(lo[u],p[0]);hi[u]=Math.max(hi[u],p[0]);lo[v]=Math.min(lo[v],p[1]);hi[v]=Math.max(hi[v],p[1]);}return {lo,hi};
 })():cutModel;
 const v=sectionView(source,cutAxis,cutSegments),svg=$("#sectionSvg");
 svg.setAttribute("viewBox",[v.x,v.y,v.w,v.h].join(" "));$("#sectionLinework").setAttribute("d",v.paths);
 $("#sectionFit").setAttribute("aria-pressed",String(cutFit));$("#sectionFit").textContent=cutFit?"Model":"Fit";
}
function sectionRender(){
  cutFrame=0;if(!cutModel)return;
  const a=CUT_AXES[cutAxis].axis,lo=cutModel.lo[a],hi=cutModel.hi[a];
  cutValue=Math.max(lo,Math.min(hi,cutValue));cutSegments=sliceModel(cutModel,cutAxis,cutValue);
  sectionClearPoints();sectionDraw();
  $("#sectionRange").value=cutValue;$("#sectionPosition").value=Number(cutValue.toFixed(3));
  $("#sectionReadout").textContent=cutSegments.length?new Set(cutSegments.map(s=>s.name)).size+" bodies cut · "+cutSegments.length+" segments · "+CUT_AXES[cutAxis].labels+" (mm)"+(cutMeasure?" · Pick 2 points":""):"No geometry intersects this plane.";
  $("#sectionSvgExport").disabled=$("#sectionDxfExport").disabled=!cutSegments.length;
}
function sectionAxis(){
  cutAxis=$("#sectionAxis").value;const a=CUT_AXES[cutAxis].axis,lo=cutModel.lo[a],hi=cutModel.hi[a];cutValue=(lo+hi)/2;
  for(const id of ["sectionPosition","sectionRange"]){const el=$("#"+id);el.min=lo;el.max=hi;el.step=id==="sectionRange"?Math.max(.001,(hi-lo)/500):"any";}
  sectionRender();
}
function openSection2d(){
  const items=shown.filter(b=>b.mesh).map((b,i)=>({name:b.comp?.name||model.parts[b.partIndex]?.name||String(i),mesh:b.mesh,place:b.place}));
  if(!items.length){toast("Nothing to section yet");return;}
  if(items.reduce((sum,b)=>sum+b.mesh.tri.length/3,0)>500000){toast("Section limited to 500,000 triangles; isolate a smaller part or subassembly first.");return;}
  cutModel=sectionModel(items,mat.point);$("#whatsNew").hidden=true;cutMeasure=false;cutFit=false;cutPoints=[];$("#sectionMeasure").setAttribute("aria-pressed","false");$("#sectionSvg").classList.remove("measuring");$("#section2d").showModal();sectionAxis();
}
$("#bSection2d").onclick=openSection2d;
$("#sectionClose").onclick=()=>$("#section2d").close();
$("#section2d").addEventListener("close",()=>{if(cutFrame)cancelAnimationFrame(cutFrame);cutFrame=0;cutModel=null;cutSegments=[];});
$("#sectionAxis").onchange=sectionAxis;
$("#sectionFit").onclick=()=>{cutFit=!cutFit;sectionRender();};
$("#sectionMeasure").onclick=()=>{
 cutMeasure=!cutMeasure;$("#sectionMeasure").setAttribute("aria-pressed",String(cutMeasure));$("#sectionSvg").classList.toggle("measuring",cutMeasure);sectionRender();
};
$("#sectionSvg").onclick=e=>{
 if(!cutMeasure||!cutSegments.length)return;
 if(cutPoints.length===2)sectionClearPoints();
 const svg=$("#sectionSvg"),m=svg.getScreenCTM();if(!m)return;
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
 const picked=[p.x,-p.y];let chosen=picked,best=12/Math.max(.000001,Math.hypot(m.a,m.b));
 for(const seg of cutSegments)for(const end of [seg.a,seg.b]){const d=Math.hypot(picked[0]-end[0],picked[1]-end[1]);if(d<best){best=d;chosen=end;}}
 cutPoints.push(chosen);const c=$("#sectionPoint"+(cutPoints.length===1?"A":"B"));c.removeAttribute("hidden");c.setAttribute("cx",chosen[0]);c.setAttribute("cy",-chosen[1]);c.setAttribute("r",4/Math.max(.000001,Math.hypot(m.a,m.b)));
 if(cutPoints.length===1){$("#sectionReadout").textContent="Pick second point · first at "+chosen.map(x=>x.toFixed(1)).join(", ")+" mm";return;}
 const [a,b]=cutPoints,line=$("#sectionMeasureLine");line.removeAttribute("hidden");for(const [k,v] of Object.entries({x1:a[0],y1:-a[1],x2:b[0],y2:-b[1]}))line.setAttribute(k,v);
 $("#sectionReadout").textContent="Distance "+Math.hypot(b[0]-a[0],b[1]-a[1]).toFixed(2)+" mm · Δ "+(b[0]-a[0]).toFixed(2)+" / "+(b[1]-a[1]).toFixed(2)+" mm";
};
$("#sectionPosition").onchange=e=>{if(e.target.value!==""&&Number.isFinite(+e.target.value)){cutValue=+e.target.value;sectionRender();}};
$("#sectionRange").oninput=e=>{cutValue=+e.target.value;if(!cutFrame)cutFrame=requestAnimationFrame(sectionRender);};
$("#sectionSvgExport").onclick=()=>save(new Blob([sectionSVG(cutModel,cutAxis,cutValue,cutSegments)],{type:"image/svg+xml"}),fileBase()+"-section-"+cutAxis+".svg");
$("#sectionDxfExport").onclick=()=>save(new Blob([sectionDXF(cutSegments)],{type:"application/dxf"}),fileBase()+"-section-"+cutAxis+".dxf");
function openDrawing() { if (!model || !shown.some(b => b.mesh)) { toast("Nothing to draw yet"); return; } fillDrawForm(); drawFrom = document.activeElement; $("#drawDlg").hidden = false; $("#drawClose").focus({ preventScroll: true }); makeDrawing(); }
function closeDrawing() { if ($("#drawDlg").hidden) return; $("#drawDlg").hidden = true; if (drawFrom && drawFrom.isConnected && drawFrom.focus) drawFrom.focus({ preventScroll: true }); drawFrom = null; }
$("#bDraw").onclick = openDrawing;
$("#drawClose").onclick = closeDrawing;
$("#drawDlg").onclick = e => { if (e.target.id === "drawDlg") closeDrawing(); };
$("#drawDlg").addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeDrawing(); } });   // from the form's fields too
$("#drawRedo").onclick = makeDrawing;
$("#drawForm").onchange = makeDrawing;
$("#drawForm").onsubmit = e => { e.preventDefault(); makeDrawing(); };
// print the sheet: a page of its own holding the picture, landscape, sent to the printer
$("#drawPrint").onclick = () => {
  if (!sheetCanvas) return; const f = document.createElement("iframe"); f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"; document.body.appendChild(f);
  f.contentDocument.write(`<!doctype html><title>${esc(drawFields().dwgNo)}</title><style>@page{size:landscape;margin:6mm}html,body{margin:0}img{width:100%;height:auto;display:block}</style><img src="${sheetCanvas.toDataURL("image/jpeg", 0.92)}">`); f.contentDocument.close();
  const go = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast("This browser won't print from here: download the PDF and print that"); } setTimeout(() => f.remove(), 60000); };
  const img = f.contentDocument.querySelector("img"); if (img.complete) setTimeout(go, 50); else img.onload = go;
};
$("#drawPng").onclick = () => sheetCanvas && sheetCanvas.toBlob(b => { save(b, `${drawFields().dwgNo}-rev${(traceStand.letter || drawFields().rev || "A").replace("*", "-changed")}.png`); toast("Drawing saved as PNG"); }, "image/png");
$("#drawPdf").onclick = async () => { if (!sheetCanvas) return; const f = drawFields(); save(await drawingPDF(sheetCanvas, { title: `${f.dwgNo} ${doc.title.replace(/^(Walkthrough|Demo): /, "")}`, subject: `Drawing sheet ${f.sheet || "A3"}, rev ${(traceStand.letter || f.rev || "A").replace("*", " (changed)")}`, author: f.drawnBy || "" }),`${drawFields().dwgNo}-rev${(traceStand.letter || drawFields().rev || "A").replace("*", "-changed")}.pdf`); toast(`Drawing saved as PDF, ${drawFields().sheet || "A3"}`); };
// the parts list as CSV: one row per part, with quantity, volume, mass in the material picked in Inspect, and size
function bomCSV() {
  const uses = new Map(); if (model.assembly) for (const c of model.assembly.comps) { const i = model.partOf.get(c.part); uses.set(i, (uses.get(i) || 0) + 1); }
  const [matName, density] = MATERIALS[material], q = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  // what the parts say they are goes at the end: a tag, a kind, and a column for every specification any part gives
  const said = model.parts.some(p => p.mesh && (p.tag || p.kind || p.spec)), keys = [...new Set(model.parts.filter(p => p.mesh && p.spec).flatMap(p => Object.keys(p.spec)))];
  const rows = [["Item", "Part", "Qty", "Volume each (cm³)", `Mass each in ${matName.toLowerCase()} (kg)`, `Total mass (kg)`, "Colour", "Size X (mm)", "Size Y (mm)", "Size Z (mm)", ...(said ? ["Tag", "Kind", ...keys] : [])]];
  let total = 0;
  model.parts.filter(p => p.mesh).forEach((p, i) => {
    const n = model.assembly ? uses.get(p.index) || 0 : 1, kg = p.volume * density / 1e6, b = p.bbox; total += kg * n;
    rows.push([i + 1, p.name, n, (p.volume / 1000).toFixed(2), kg.toFixed(3), (kg * n).toFixed(3), colorOf(p), ...[0, 1, 2].map(k => b ? (b.max[k] - b.min[k]).toFixed(1) : ""), ...(said ? [p.tag || "", p.kind || "", ...keys.map(k => p.spec && p.spec[k] !== undefined ? p.spec[k] : "")] : [])]);
  });
  rows.push(["", "Total", "", "", "", total.toFixed(3), "", "", "", ""]);
  return "﻿" + rows.map(r => r.map(q).join(",")).join("\r\n") + "\r\n";   // a BOM so Excel reads the ³ and ü
}
$("#drawCsv").onclick = () => { if (!model) return; save(new Blob([bomCSV()], { type: "text/csv" }), `${drawFields().dwgNo}-parts.csv`); toast("Parts list saved as CSV"); };
$("#drawImg").onclick = e => { const im = e.currentTarget, r = im.getBoundingClientRect(); im.style.setProperty("--zx", ((e.clientX - r.left) / r.width * 100) + "%"); im.style.setProperty("--zy", ((e.clientY - r.top) / r.height * 100) + "%"); im.classList.toggle("zoom"); };

$("#vLook").onclick = () => toggleLook();

// ---- inspect: section view (and more tools below)
function toggleInspect(open = $("#inspect").hidden, refit = true) {
  if (open) { if (!$("#look").hidden) toggleLook(false); }
  $("#inspect").hidden = !open; $("#vInspect").setAttribute("aria-expanded", open); if (!open && measuring) setMeasuring(false); if (open) massReadout(); else view.showCoG(null); inset(); if (refit) view.fit();
}
$("#vInspect").onclick = () => toggleInspect();


// ---- walk inside the model: a person's eye, gravity, walls. A model with things to click goes into Play as well, so
// doors open as you walk up to them and click. The mouse looks (the pointer is held by the page after a click);
// on a touch screen a stick walks and a drag looks.
const touchy = matchMedia("(pointer: coarse)").matches; if (touchy) document.body.classList.add("touch");
let walkNoteT = 0, walkPlay = false, walkCam = null;
function startWalk() {
  if (!model || view.walk) return;
  walkCam = view.getCamera();   // the view to come back to when the walk ends
  const w = view.startWalk(); view.resize();
  $("#viewPane").classList.add("walking"); $("#walkBar").hidden = false; $("#vWalk").setAttribute("aria-pressed", "true");
  walkPlay = !playing && events().length > 0; if (walkPlay) playMode(true); walkView(store.get("pide.walk.third", true));
  const size = w.scale >= 1 ? "" : ` You are ${w.scale < 0.1 ? "tiny" : "small"}: ${fmt(1700 * w.scale, 0)} mm tall.`;
  walkNote(touchy ? `Left stick walks · drag to look · Jump${events().length ? " · tap a glowing part" : ""}.${size}` : `Click to look with the mouse · W A S D walk · Shift runs · Space jumps · F flies · V from behind or through the eyes${events().length ? " · click what glows" : ""} · Esc stops.${size}`, 7000);
}
function stopWalk() {
  if (!view.walk) return; if (document.pointerLockElement) document.exitPointerLock(); if (walkRec) walkRecord(false);
  view.stopWalk(); view.resize(); if (walkCam) view.setCamera(walkCam); else view.fit(false); walkCam = null;
  $("#viewPane").classList.remove("walking"); $("#walkBar").hidden = true; $("#vWalk").setAttribute("aria-pressed", "false");
  if (walkPlay && playing) playMode(false); walkPlay = false;
}
function walkNote(text, ms = 0) { $("#walkNote").textContent = text; clearTimeout(walkNoteT); if (ms) walkNoteT = setTimeout(() => { $("#walkNote").textContent = ""; }, ms); }
// what the cross is on: a glowing part says what a click would do
function walkAim() {
  const w = view.walk; if (!w) return null; const hit = w.ahead(), on = hit && playing && hit.body.comp && events().some(e => e.on === "click" && e.component === hit.body.comp.name);
  $("#walkCross").classList.toggle("on", !!on); return on ? hit : null;
}
function walkUse() { const hit = walkAim(); if (hit) playClick({ body: hit.body }); }
$("#vWalk").onclick = () => view.walk ? stopWalk() : startWalk();
$("#walkClose").onclick = stopWalk;
// first person or from behind, remembered between walks
function walkView(third = !view.walk.third) { view.walk.setThird(third); store.set("pide.walk.third", third); $("#walkView").textContent = third ? "Eyes" : "Behind"; $("#walkView").title = third ? "See through the person's eyes (V)" : "See the person from behind (V)"; }
$("#walkView").onclick = () => { if (view.walk) walkView(); };
// flying: no gravity, Space rises and C sinks; F again comes down to walk
function walkFly(on = !view.walk.flying) { const w = view.walk; w.flying = on; w.vy = 0; $("#walkFly").classList.toggle("on", on); $("#walkJump").textContent = on ? "Up" : "Jump"; walkNote(on ? "Flying: Space rises, C sinks, F lands" : "Walking again", 2500); }
$("#walkFly").onclick = () => { if (view.walk) walkFly(); };
$("#walkJump").addEventListener("pointerup", () => { if (view.walk) view.walk.rising = false; });
$("#walkJump").addEventListener("pointerdown", () => { if (view.walk && view.walk.flying) view.walk.rising = true; });
// record a walk-through as you go: the view as drawn, at its own frame rate, saved as a video when you stop
let walkRec = null;
function walkRecord(on = !walkRec) {
  if (on && !walkRec) {
    const canvas = view.renderer.domElement, type = ["video/mp4;codecs=avc1", "video/webm;codecs=vp9", "video/webm"].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
    if (!type || !canvas.captureStream) { toast("This browser can't record the view"); return false; }
    const rec = new MediaRecorder(canvas.captureStream(30), { mimeType: type, videoBitsPerSecond: 8e6 }), chunks = [];
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => { const blob = new Blob(chunks, { type: type.split(";")[0] }), ext = type.includes("mp4") ? "mp4" : "webm"; if (blob.size) { save(blob, `${fileBase()}-walk-through.${ext}`); toast(`Walk-through saved (${Math.round(blob.size / 1024)} KB)`); } };
    // the button counts the time recorded, so it is plain that it is recording and for how long
    rec.start(500); walkRec = { rec, t0: performance.now() }; $("#walkRec").classList.add("on"); $("#walkRec").textContent = "● Stop 0:00";
    walkRec.timer = setInterval(() => { if (!walkRec) return; const s = Math.floor((performance.now() - walkRec.t0) / 1000); $("#walkRec").textContent = `● Stop ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }, 500);
    return true;
  }
  if (!on && walkRec) { clearInterval(walkRec.timer); walkRec.rec.stop(); walkRec = null; $("#walkRec").classList.remove("on"); $("#walkRec").textContent = "● Record"; }
  return false;
}
$("#walkRec").onclick = () => walkRecord();
$("#vp").addEventListener("pointerdown", e => {
  if (!view.walk || e.pointerType === "touch") return;
  // a middle click switches the view; a right click opens the menu for what the cross (or the pointer) is on
  if (e.button === 1) { e.preventDefault(); walkView(); return; }
  if (e.button === 2) { const hit = document.pointerLockElement ? view.walk.ahead(1e9) : view.walkPick(e.clientX, e.clientY); if (document.pointerLockElement) document.exitPointerLock(); if (hit) openMenu({ ...hit, normal: null }, { clientX: document.pointerLockElement ? innerWidth / 2 : e.clientX, clientY: document.pointerLockElement ? innerHeight / 2 : e.clientY }); return; }
  if (document.pointerLockElement !== $("#vp").querySelector("canvas")) { const c = $("#vp").querySelector("canvas"); if (c.requestPointerLock) try { const p = c.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (err) {} }
  else walkUse();
});
addEventListener("mousemove", e => { if (view.walk && document.pointerLockElement) view.walk.look(e.movementX, e.movementY); });
// the browser gives the mouse back on the first Esc; say what the second one does, so stopping isn't a surprise
document.addEventListener("pointerlockchange", () => { if (view.walk && !touchy) walkNote(document.pointerLockElement ? "Looking with the mouse · Esc lets it go" : "The mouse is free · click to look again · Esc stops walking", 3500); });
// a drag looks, with a mouse when the pointer is not held, and with a finger anywhere off the stick
let walkDrag = null;
$("#vp").addEventListener("pointerdown", e => { if (view.walk && !document.pointerLockElement) walkDrag = { x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now(), moved: 0 }; });
addEventListener("pointermove", e => { if (!view.walk || !walkDrag || e.pointerId !== walkDrag.id) return; const dx = e.clientX - walkDrag.x, dy = e.clientY - walkDrag.y; walkDrag.moved += Math.abs(dx) + Math.abs(dy); view.walk.look(dx * 1.3, dy * 1.3); walkDrag.x = e.clientX; walkDrag.y = e.clientY; });
addEventListener("pointerup", e => {
  if (!walkDrag || e.pointerId !== walkDrag.id) return; const tap = walkDrag.moved < 8 && performance.now() - walkDrag.t < 400, x = e.clientX, y = e.clientY; walkDrag = null;
  // a tap on a touch screen uses what was tapped (not only what is under the cross)
  if (tap && view.walk && e.pointerType === "touch") { const hit = view.walkPick(x, y); if (hit && playing) playClick({ body: hit.body }); }
});
// the stick: how far the thumb is from the middle, as a direction to walk
const stick = $("#walkStick");
stick.addEventListener("pointerdown", e => { e.stopPropagation(); stick.setPointerCapture(e.pointerId); stick.dataset.on = e.pointerId; moveStick(e); });
stick.addEventListener("pointermove", e => { if (stick.dataset.on == e.pointerId) moveStick(e); });
const endStick = () => { delete stick.dataset.on; if (view.walk) view.walk.stick = { x: 0, y: 0 }; stick.firstElementChild.style.transform = ""; };
stick.addEventListener("pointerup", endStick); stick.addEventListener("pointercancel", endStick);
function moveStick(e) {
  const r = stick.getBoundingClientRect(), half = r.width / 2; let x = (e.clientX - r.left - half) / half, y = (e.clientY - r.top - half) / half; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  if (view.walk) view.walk.stick = { x, y }; stick.firstElementChild.style.transform = `translate(${x * half * 0.6}px,${y * half * 0.6}px)`;
}
$("#walkJump").addEventListener("pointerdown", e => { e.stopPropagation(); if (view.walk) view.walk.wantJump = true; });
// keys while walking go to the walker (and the model's own keys, when it plays), not to the page's shortcuts
const WALK_KEYS = new Set(["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift", " "]);
addEventListener("keydown", e => {
  if (!view.walk || typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!$("#ctxMenu").hidden || e.target.closest && e.target.closest("#ctxMenu")) return;   // the menu has the keys while it is open
  const k = e.key.toLowerCase();
  if (k === "escape") { if (!document.pointerLockElement) stopWalk(); return; }
  if (k === "e" || k === "enter") { walkUse(); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (k === "v") { walkView(); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (k === "f") { walkFly(); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (k === "home") { view.walk.home(); $("#walkFly").classList.remove("on"); $("#walkJump").textContent = "Jump"; walkNote("Back where you started", 2000); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (k === "c" && view.walk.flying) { view.walk.keys.add("c"); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (k === " " && view.walk.flying) { view.walk.keys.add(" "); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (playing && !WALK_KEYS.has(k) && playKey(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (k === " ") view.walk.wantJump = true; else if (WALK_KEYS.has(k)) view.walk.keys.add(k);
  if (k === "g") stopWalk();
  // every other plain key stays with the walk: the page's shortcuts (C, J, L, P, H, the views…) wait until it ends
  if (!/^f\d+$|^tab$/.test(k)) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
addEventListener("keyup", e => { if (view.walk) view.walk.keys.delete(e.key.toLowerCase()); }, true);
addEventListener("blur", () => { if (view.walk) view.walk.keys.clear(); });
setInterval(() => { if (view.walk) walkAim(); }, 150);
// on a phone, the share sheet (Messages, Photos, Mail…); elsewhere, or if it is turned down, a download
async function shareOrSave(blob, name, what) {
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.share && phone() && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: name }); return "shared"; } catch (e) { if (e && e.name === "AbortError") return "cancelled"; } }
  save(blob, name); toast(`${what} saved`); return "saved";
}
$("#inspectClose").onclick = () => toggleInspect(false);
// exact: a place across the model (0 to 1) to cut at, finer than the slider's steps (a section through a clicked point)
function section(exact) {
  const axis = $("#secAxis .on").dataset.a, at = typeof exact === "number" ? exact : +$("#secAt").value / 100;
  $("#secMore").hidden = !axis;
  view.setSection(axis ? { axis, at, flip: $("#secFlip").checked } : null);
  // where the cut is, to a tenth of a millimetre on a small part, to the millimetre on anything a metre or more across
  const p = view.sectionPlane, span = p ? (b => b.max.getComponent({ x: 0, y: 1, z: 2 }[axis]) - b.min.getComponent({ x: 0, y: 1, z: 2 }[axis]))(view.box()) : 0;
  $("#secAtv").textContent = p ? axis.toUpperCase() + " " + grouped(p.normal.getComponent({ x: 0, y: 1, z: 2 }[axis]) > 0 ? -p.constant : p.constant, span < 1000 ? 1 : 0) + " mm" : "";
  $("#secAt").setAttribute("aria-valuetext", $("#secAtv").textContent || "off");
}
// a tenth of a percent a step: a section through a clicked point lands on it, not on the nearest whole percent
$("#secAt").step = "0.1";
$("#secAxis").onclick = e => { const b = e.target.closest("button"); if (!b) return; for (const x of $("#secAxis").children) x.classList.toggle("on", x === b); section(); };
// the section's buttons say which is pressed to a screen reader too, as the class shows it to the eye
new MutationObserver(() => { for (const x of $("#secAxis").children) { const on = x.classList.contains("on"); if (x.getAttribute("aria-pressed") !== String(on)) x.setAttribute("aria-pressed", on); } }).observe($("#secAxis"), { subtree: true, attributes: true, attributeFilter: ["class"] });
for (const x of $("#secAxis").children) x.setAttribute("aria-pressed", x.classList.contains("on"));
$("#secAt").oninput = section; $("#secFlip").onchange = section;
// sweep: the cut slides through the whole model and back to where it was, in four seconds
// (clicked again while it runs, it stops where it is; one sweep at a time)
let sweeping = null;
$("#secSweep").onclick = () => {
  const b = $("#secSweep"), s = $("#secAt");
  if (sweeping) { sweeping.stop = true; return; }
  const from = +s.value, t0 = performance.now(), me = sweeping = { stop: false }; b.textContent = "■ Stop the sweep";
  const done = () => { sweeping = null; b.textContent = "▶ Sweep through"; };
  const step = now => {
    if (me.stop || !view.section) { done(); return; }
    const k = Math.min(1, (now - t0) / 4000); s.value = k < 1 ? Math.round((100 * (1 - Math.cos(k * Math.PI * 2)) / 2 * 0.98 + 1) * 10) / 10 : from; section();
    if (k < 1) requestAnimationFrame(step); else done();
  };
  requestAnimationFrame(step);
};
// hover labels: the part (or component) under the pointer, the feature that made that face, and the part's volume
// the view as it looks now, background included (the 3D canvas itself is transparent)
function viewImage() {
  const src = view.renderer.domElement, c = document.createElement("canvas"); c.width = src.width; c.height = src.height;
  const g = c.getContext("2d"); paintBackdrop(g, c.width, c.height, view.look.backdrop); view.render(); g.drawImage(src, 0, 0);
  return new Promise(r => c.toBlob(r, "image/png"));
}
async function copyView() {
  try { await navigator.clipboard.write([new ClipboardItem({ "image/png": viewImage() })]); toast("View copied as an image"); }
  catch (e) { save(await viewImage(), `${fileBase()}-view.png`); toast("Couldn't reach the clipboard, so the image was downloaded"); }
}
// visibility: components hidden with H (by the pointer, or the selection), shown again with Shift+H
const hiddenKeys = new Set(); let hoverKey = null, isolated = null, hoverHit = null;
function applyVis() { if (isolated && !view.bodies.some(b => b.key === isolated)) isolated = null; for (const b of view.bodies) { b.obj.visible = !hiddenKeys.has(b.key) && !planHidden.has(b.key) && (!isolated || b.key === isolated); const x = xrayKeys.has(b.key) || planGhost.has(b.key) || view.look.finish === "xray"; if (b.mat.transparent !== x) { b.mat.transparent = x; b.mat.opacity = x ? 0.22 : 1; b.mat.depthWrite = !x; b.mat.needsUpdate = true; } } view.invalidate(); }
const xrayKeys = new Set(), planHidden = new Set(), planGhost = new Set();
function xray() { const k = targetKey(); if (!k) { toast("Point at a part, then press X"); return; } xrayKeys.has(k) ? xrayKeys.delete(k) : xrayKeys.add(k); applyVis(); toast(xrayKeys.has(k) ? `${keyName(k)} is see-through. X again makes it solid.` : `${keyName(k)} is solid again`); }
function isolate() { if (isolated) { isolated = null; applyVis(); toast("Showing the rest again"); return; } const k = targetKey(); if (!k) { toast("Point at a part, then press U"); return; } isolated = k; applyVis(); view.zoomTo(k); toast(`Only ${keyName(k)}. U again shows the rest.`); }
// a body's name for a message: a component's own name, or for a single part (keyed by its number) the part's name
function keyName(k) { if (k.startsWith("p:")) { const p = model && model.parts[+k.slice(2)]; return p ? p.name : k.slice(2); } return k.slice(2); }
function targetKey() { if (hoverKey) return hoverKey; const it = selected && selected.startsWith("c:") ? selected : null; return it; }
function hideTarget() { const k = targetKey(); if (!k) { toast("Point at a part, then press H"); return; } hiddenKeys.add(k); applyVis(); $("#hoverTip").hidden = true; hoverKey = null; toast(`Hid ${keyName(k)}${hiddenKeys.size > 1 ? ` (${hiddenKeys.size} hidden)` : ""}. Shift+H shows everything.`); }
function showAll() { if (!hiddenKeys.size && !isolated) { toast("Nothing is hidden: H hides the part under the pointer"); return; } hiddenKeys.clear(); isolated = null; applyVis(); toast("Showing everything"); }
// ---- the right-click menu (a long press on a touch screen): what can be done with the part under the pointer, or
// with the view when there is nothing there. Each entry is [label, what it does, a key that does the same, or ""].
function menuFor(hit) {
  const items = [];
  if (hit) {
    const b = hit.body, key = b.key, p = model.parts[b.partIndex], who = b.comp ? b.comp.name : p.name, n = hit.normal ? hit.normal.toArray() : [0, 1, 0];
    const clicks = playing ? events().filter(e => e.on === "click" && b.comp && e.component === b.comp.name) : [];
    items.push({ head: who, note: [whatIs(p), hit.rec ? hit.rec.name : ""].filter(Boolean).join(" · ") });
    for (const e of clicks) items.push([eventText(e), () => act(e.actions), ""]);
    if (!view.walk) items.push(["Zoom to it", () => view.zoomTo(key), "double-click"], ["Turn about this point", () => view.pivotAt(hit.point), "middle-click"]);    items.push(["Hide it", () => { hoverKey = key; hideTarget(); }, "H"], [isolated === key ? "Show the rest" : "Show only this", () => { hoverKey = key; isolate(); }, "U"], [xrayKeys.has(key) ? "Make it solid" : "See through it", () => { hoverKey = key; xray(); }, "X"]);
    if (hiddenKeys.size || isolated) items.push(["Show everything", showAll, "Shift+H"]);
    items.push({ line: true });
    if (hit.rec) items.push([`Select ${hit.rec.name} in the code`, () => selectRec(hit.rec, b), ""]);
    if (hit.rec && hit.rec.line && readFeature(editor.code.split("\n")[hit.rec.line - 1] || "")) items.push([`Edit ${hit.rec.name}…`, () => editFeature(hit.rec.line), ""]);
    items.push([`Select ${b.comp ? "the component" : "the part"} in the code`, () => selectRec(null, b), ""], ["Colour…", () => { toggleLook(true); lookPart = p.name; lookParts(); }, "L"]);
    items.push({ line: true }, ["Boss-Extrude from this face", () => startBuild("extrude", hit), ""], ["Cut into this face", () => startBuild("cut", hit), ""], ["Hole here", () => startBuild("hole", hit), ""], ["New part on this face", () => startBuild("part", hit), ""], { line: true });
    items.push(["Measure from here", () => { toggleInspect(true, false); setMeasuring(true); measurePick(hit); }, ""]);
    const axis = "xyz"[[0, 1, 2].reduce((m, i) => Math.abs(n[i]) > Math.abs(n[m]) ? i : m, 0)];
    items.push([`Cut a section through here (${axis.toUpperCase()})`, () => sectionThrough(axis, hit.point), ""]);
    if (!view.walk) items.push(["Walk from here", () => walkFrom(hit), "G"]);
    if (b.comp && model.assembly) items.push(["Duplicate it", () => duplicateComp(b.comp.code || b.comp.name), ""]);
    // the site offices are a TaskIAP project too: the rest of the project about this component (its 6D) is in CORE
    if (doc.id === "compound" && b.comp) items.push([`Its requirements, RFIs, risks… (TaskIAP)`, () => window.open("../workspace/?p=riverside-tower-site-offices#/model/" + encodeURIComponent(b.comp.name), "taskiap"), ""]);
    items.push([`Inspect ${b.comp ? b.comp.code || b.comp.name : partCodeName(p) || p.name}`, () => inspect(b.comp ? b.comp.code || b.comp.name : partCodeName(p)), "Ctrl+I"]);
    items.push({ line: true }, ["Rename it…", () => renameName(who), ""], ["Copy its name", async () => { try { await navigator.clipboard.writeText(who); toast(`Copied “${who}”`); } catch (e) { prompt("Copy this:", who); } }, ""]);
    items.push(["Download it as an STL", () => { save(new Blob([stlOf([{ mesh: p.mesh, place: mat.move([0, 0, 0]) }])], { type: "model/stl" }), fileWord(p.name) + ".stl"); toast(`${p.name} downloaded as an STL`); }, ""]);
  } else {
    items.push({ head: model.assembly ? model.assembly.name : doc.title, note: "the view" });
    items.push(["Fit everything", () => view.fit(), "F"], ["Front", () => view.view("front"), "1"], ["Top", () => view.view("top"), "2"], ["Right", () => view.view("right"), "3"], ["Iso", () => view.view("iso"), "0"]);
    if (hiddenKeys.size || isolated) items.push(["Show everything", showAll, "Shift+H"]);
    if (view.section) items.push(["Take the section away", () => sectionThrough(null), ""]);
    items.push({ line: true }, ["Walk in it", startWalk, "G"]);
    if (!$("#vPlay").hidden) items.push([playing ? "Stop playing" : "Play", () => playMode(), "P"]);
    items.push(["Save this viewpoint…", saveViewpoint, ""]);
    items.push(["Copy the view as a picture", copyView, "Ctrl+Shift+C"], ["Export…", () => { $("#bExport").click(); }, ""]);
  }
  return items;
}
function openMenu(hit, e, given) {
  if (!model && !given) return; const m = $("#ctxMenu"), list = given || menuFor(hit), acts = [];
  m.innerHTML = list.map(it => it.head ? `<div class="head"><b>${esc(it.head)}</b>${it.note ? `<span>${esc(it.note)}</span>` : ""}</div>` : it.line ? "<hr>" : `<button data-i="${acts.push(it[1]) - 1}">${esc(it[0])}${it[2] ? `<kbd>${esc(it[2])}</kbd>` : ""}</button>`).join("");
  m.hidden = false; m.onclick = ev => { const b = ev.target.closest("[data-i]"); if (!b) return; m.hidden = true; acts[+b.dataset.i](); };
  const w = m.offsetWidth, h = m.offsetHeight; m.style.left = Math.max(6, Math.min(e.clientX, innerWidth - w - 6)) + "px"; m.style.top = Math.max(6, Math.min(e.clientY, innerHeight - h - 6)) + "px";
  $("#hoverTip").hidden = true; const first = m.querySelector("button"); if (first) first.focus({ preventScroll: true });
}
addEventListener("pointerdown", e => { if (!$("#ctxMenu").hidden && !e.target.closest("#ctxMenu")) $("#ctxMenu").hidden = true; }, true);
// ---- right-click everywhere else: Xtrůd's own menu instead of the browser's, with what the browser's was good for —
// copying text, saving and copying a chart or an image, a table for a spreadsheet, a link. The model, the Gantt and
// the tree have menus of their own; Shift and a right click still gives the browser's menu.
const DONE_ELSEWHERE = "#vp, #ganttBody [data-name], #ganttBody [data-bar], #ganttBody [data-grip], #treeIn .row, #ctxMenu";
function svgBlob(svg, type = "image/png", scale = 2) {
  // a chart's look lives in the page's styles: copy what draws it onto each element, so the picture stands alone
  const copy = svg.cloneNode(true), src = [svg, ...svg.querySelectorAll("*")], dst = [copy, ...copy.querySelectorAll("*")], keep = ["fill", "stroke", "stroke-width", "stroke-dasharray", "opacity", "fill-opacity", "font-family", "font-size", "font-weight", "text-anchor", "dominant-baseline"];
  src.forEach((el, i) => { const cs = getComputedStyle(el); dst[i].setAttribute("style", keep.map(k => `${k}:${cs.getPropertyValue(k)}`).join(";")); });
  const r = svg.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg"); copy.setAttribute("width", w); copy.setAttribute("height", h);
  const text = new XMLSerializer().serializeToString(copy);
  if (type === "image/svg+xml") return Promise.resolve(new Blob([text], { type }));
  return new Promise((ok, no) => { const img = new Image(); img.onload = () => { const c = document.createElement("canvas"); c.width = w * scale; c.height = h * scale; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); c.toBlob(ok, "image/png"); }; img.onerror = no; img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(text); });
}
const imageBlob = img => fetch(img.src).then(r => r.blob());
async function copyBlob(blob, what) { try { await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]); toast(`${what} copied`); } catch (e) { toast(`This browser won't copy ${what.toLowerCase()}s here; saving it instead`); save(blob, "picture.png"); } }
const copyText = (t, what = "Copied") => navigator.clipboard.writeText(t).then(() => toast(what), () => toast("This browser won't copy here"));
function tableText(t, sep) { return [...t.rows].map(r => [...r.cells].map(c => { const v = c.innerText.replace(/\s+/g, " ").trim(); return sep === "," && /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }).join(sep)).join("\n"); }
document.addEventListener("contextmenu", e => {
  if (e.shiftKey || e.defaultPrevented && e.target.closest(DONE_ELSEWHERE) || e.target.closest(DONE_ELSEWHERE)) return;
  e.preventDefault();
  if (e.target.closest("button, select, label, #hud, #cmd, #screens, input[type=range], input[type=checkbox]")) return;   // controls: nothing to copy, and no browser menu either
  const t = e.target, field = t.closest("textarea, input:not([type=checkbox]):not([type=radio]):not([type=range]), [contenteditable=true]"), sel = String(getSelection() || ""), list = [];
  const picked = field && typeof field.selectionStart === "number" ? field.value.slice(field.selectionStart, field.selectionEnd) : sel;
  if (field) {
    list.push({ head: field.id === "ta" ? "The code" : "Text", note: "Shift + right-click: the browser's menu" });
    if (picked && !field.readOnly) list.push(["Cut", () => { copyText(picked, "Cut"); field.focus(); document.execCommand("insertText", false, ""); }, "Ctrl+X"]);
    if (picked) list.push(["Copy", () => copyText(picked), "Ctrl+C"]);
    if (!field.readOnly) list.push(["Paste", () => navigator.clipboard.readText().then(x => { field.focus(); document.execCommand("insertText", false, x); }, () => toast("Paste with Ctrl+V: this browser asks first")), "Ctrl+V"]);
    list.push(["Select all", () => { field.focus(); field.select ? field.select() : document.execCommand("selectAll"); }, "Ctrl+A"]);
  } else {
    const a = t.closest("a[href]"), img = t.closest("img"), svg = !img && t.closest("svg:not(button svg):not(#hud svg)"), tbl = t.closest("table");
    if (sel) list.push({ head: sel.length > 40 ? sel.slice(0, 38) + "…" : sel, note: "selected" }, ["Copy", () => copyText(sel), "Ctrl+C"]);
    if (a) list.push({ head: a.textContent.trim().slice(0, 40) || "Link", note: a.href }, ["Open in a new tab", () => open(a.href, "_blank", "noopener")], ["Copy the link", () => copyText(a.href, "Link copied")]);
    if (img) list.push({ head: img.alt || "Picture" }, ["Save the picture", () => imageBlob(img).then(b => save(b, (img.alt || "picture").replace(/\W+/g, "-") + ".png"))], ["Copy the picture", () => imageBlob(img).then(b => copyBlob(b, "Picture"))]);
    if (svg && svg.getBoundingClientRect().width > 60) { const name = (t.closest(".scard") && t.closest(".scard").querySelector("h3") || {}).textContent || "chart";
      list.push({ head: name, note: "a chart" }, ["Save it as a picture (PNG)", () => svgBlob(svg).then(b => save(b, `${fileBase()}-${name.replace(/\W+/g, "-").toLowerCase()}.png`))], ["Save it as SVG", () => svgBlob(svg, "image/svg+xml").then(b => save(b, `${fileBase()}-${name.replace(/\W+/g, "-").toLowerCase()}.svg`))], ["Copy it as a picture", () => svgBlob(svg).then(b => copyBlob(b, "Chart"))]); }
    if (tbl) list.push({ head: "Table", note: `${tbl.rows.length} rows` }, ["Copy it for a spreadsheet", () => copyText(tableText(tbl, "\t"), "Table copied: paste it into a spreadsheet")], ["Save it as CSV", () => save(new Blob([tableText(tbl, ",")], { type: "text/csv" }), `${fileBase()}-table.csv`)]);
    const block = !sel && t.closest(".rq, li, td, th, p, h1, h2, h3, h5, .tile, .ifield, .row, div"), words = block && block.innerText.trim().replace(/^[✕✓◇]\s*/, "");
    if (words && words.length < 600 && !list.length) list.push({ head: words.length > 40 ? words.slice(0, 38) + "…" : words }, ["Copy this text", () => copyText(words)]);
    if (!list.length) list.push({ head: "Xtrůd", note: "Shift + right-click: the browser's menu" });
    list.push({ line: true }, ["Find anything", () => openPalette(), "Ctrl+K"], ["Copy a link to this model", () => $("#bShare").click()]);
  }
  openMenu(null, e, list);
});

addEventListener("keydown", e => {
  if ($("#ctxMenu").hidden) return;
  if (e.key === "Escape") { $("#ctxMenu").hidden = true; e.stopImmediatePropagation(); return; }
  // the arrow keys move through the menu (wrapping round), Home and End to its ends, Enter does it
  const bs = [...$("#ctxMenu").querySelectorAll("button")], at = bs.indexOf(document.activeElement);
  const go = i => { e.preventDefault(); e.stopImmediatePropagation(); bs[(i + bs.length) % bs.length].focus(); };
  if (e.key === "ArrowDown") go(at + 1); else if (e.key === "ArrowUp") go(at < 0 ? bs.length - 1 : at - 1); else if (e.key === "Home") go(0); else if (e.key === "End") go(bs.length - 1);
}, true);
// a section through a point, across one axis, with the Inspect panel open to move it
function sectionThrough(axis, point) {
  if (!axis) { for (const x of $("#secAxis").children) x.classList.toggle("on", x.dataset.a === ""); section(); return; }
  const bb = view.box(), k = { x: 0, y: 1, z: 2 }[axis], lo = bb.min.getComponent(k), hi = bb.max.getComponent(k), at = hi > lo ? ((point.toArray ? point.toArray() : point)[k] - lo) / (hi - lo) : 0.5;
  toggleInspect(true, false); for (const x of $("#secAxis").children) x.classList.toggle("on", x.dataset.a === axis);
  $("#secAt").value = Math.round(Math.max(0.1, Math.min(99.9, at * 100)) * 10) / 10; section(Math.max(0.001, Math.min(0.999, at)));
}
// start walking where the click landed: on a floor, standing on it; on a wall, in front of it facing it
function walkFrom(hit) {
  startWalk(); const w = view.walk; if (!w || !hit) return; const n = hit.normal ? hit.normal.clone() : null, p = hit.point.clone();
  if (n && n.y > 0.6) { w.feet.copy(p); }
  else { const flat = n ? n.clone().setY(0) : null; if (flat && flat.lengthSq() > 1e-6) { flat.normalize(); w.feet.copy(p).addScaledVector(flat, w.radius * 4); w.yaw = Math.atan2(flat.x, flat.z); } else w.feet.copy(p); w.feet.y = Math.max(w.floor, Math.min(p.y, w.feet.y)); }
  w.vy = 0; w.pitch = -0.05;
}
function hoverTip(hit, e) {
  const tip = $("#hoverTip"); hoverKey = hit ? hit.body.key : null; view.setHover(hoverKey); hoverHit = hit;
  // measuring: a ring where the click would land, filled when it has caught a corner
  view.showSnap(measuring && hit ? hit.point : null, !!(hit && hit.snapped));
  if (!hit || !model || phone()) { tip.hidden = true; return; }
  const p = model.parts[hit.body.partIndex], who = hit.body.comp ? hit.body.comp.name : p.name;
  if (playing) {
    const does = events().filter(e => e.on === "click" && hit.body.comp && e.component === hit.body.comp.name).map(eventText);
    if (!does.length) { tip.hidden = true; return; }
    tip.innerHTML = `<b>${esc(who)}</b><span>click: ${esc(does.join("; "))}</span>`;
    const r = $("#viewPane").getBoundingClientRect(); tip.hidden = false;
    placeTip(tip, e, r); return;
  }
  const named = hit.rec && hit.rec.code ? [hit.rec.code] : null;
  tip.innerHTML = `<b>${esc(who)}</b>${whatIs(p) ? `<span>${esc(whatIs(p))}</span>` : ""}${p.spec ? `<span>${esc(specOf(p.spec))}</span>` : ""}${hit.body.comp && installedBy(hit.body.comp.name) ? `<span>${esc(installedBy(hit.body.comp.name))}</span>` : ""}${hit.rec ? `<span>${esc(hit.rec.name)}${named ? " · " + esc(named[0]) : ""}</span>` : ""}<i>${volText(p.volume)}${measuring ? " · click to measure" + (hit.snapped ? " (corner)" : "") : ""}</i>`;
  const r = $("#viewPane").getBoundingClientRect(); tip.hidden = false;
  placeTip(tip, e, r);
}
// the tip sits below and right of the pointer; near the right or the bottom of the view it moves to the other side, so
// it is never cut off
function placeTip(tip, e, r) {
  const x = e.clientX - r.left, y = e.clientY - r.top, w = tip.offsetWidth, h = tip.offsetHeight;
  const left = x + 14 + w > r.width - 6 ? Math.max(6, x - 14 - w) : x + 14, top = y + 16 + h > r.height - 6 ? Math.max(6, y - 12 - h) : y + 16;
  tip.style.transform = `translate(${left}px,${top}px)`;
}
// measure: click two points on the model, corners snap
let measuring = false, measured = [], angleMode = false;
function measureReadout() {
  const o = $("#measOut");
  if (!measuring && !measured.length) { o.textContent = ""; return; }
  if (angleMode) {
    if (measured.length < 3) { o.textContent = ["Click a point on one arm of the angle.", "Now click the corner.", "Now a point on the other arm."][measured.length]; return; }
    o.innerHTML = `<b>${fmt(angleOf(measured), 1)}°</b> <button class="txt" data-copy="${fmt(angleOf(measured), 1)}°">Copy</button><br>Click again to start a new angle.`; return;
  }
  if (measured.length < 2) { o.textContent = measured.length ? "Now click the second point." : "Click a point on the model. Corners snap (the ring fills). Esc stops."; return; }
  const [a, b] = measured, d = [0, 1, 2].map(i => b[i] - a[i]), n = v => grouped(v, 1);   // grouped, as the label in the view is
  const len = Math.hypot(...d);
  o.innerHTML = `<b>${n(len)} mm</b>${len >= 10000 ? ` <span class="muted">(${fmt(len / 1000, 3)} m)</span>` : ""} · ΔX ${n(d[0])} · ΔY ${n(d[1])} · ΔZ ${n(d[2])} <button class="txt" data-copy="${n(Math.hypot(...d))} mm (ΔX ${n(d[0])}, ΔY ${n(d[1])}, ΔZ ${n(d[2])})">Copy</button><br>Click again to start a new measurement.`;
}
const angleOf = ([a, b, c]) => { const u = a.map((v, i) => v - b[i]), w = c.map((v, i) => v - b[i]), d = u.reduce((s, v, i) => s + v * w[i], 0); return Math.acos(Math.max(-1, Math.min(1, d / (Math.hypot(...u) * Math.hypot(...w) || 1)))) * 180 / Math.PI; };
function measurePick(hit) {
  if (!hit) return;
  if (measured.length >= (angleMode ? 3 : 2)) measured = [];
  measured.push(hit.point.toArray());
  view.showMeasure(measured, angleMode ? (measured.length === 3 ? fmt(angleOf(measured), 1) + "°" : "") : undefined); measureReadout();
}
function setMeasuring(on, angle = false) { measuring = on; angleMode = on && angle; measured = []; view.showMeasure([]); if (!on) view.showSnap(null); $("#measBtn").classList.toggle("on", on && !angle); $("#angBtn").classList.toggle("on", on && angle); $("#measBtn").setAttribute("aria-pressed", on && !angle); $("#angBtn").setAttribute("aria-pressed", on && angle); if (!on) { measured = []; view.showMeasure([]); } measureReadout(); }
$("#measBtn").onclick = () => setMeasuring(!(measuring && !angleMode));
$("#angBtn").onclick = () => setMeasuring(!(measuring && angleMode), true);
$("#measOut").onclick = async e => { const b = e.target.closest("[data-copy]"); if (!b) return; try { await navigator.clipboard.writeText(b.dataset.copy); toast("Copied " + b.dataset.copy); } catch (er) { prompt("Copy this:", b.dataset.copy); } };
// a viewpoint saved as Sprout, with a note: where the eye is, what it looks at, how much it takes in
function saveViewpoint() {
  const title = prompt("Name this viewpoint", "Viewpoint"); if (!title) return null; const note = prompt("A note with it (a comment for whoever looks next; optional)", "") || "";
  undoPoint(`Viewpoint ${title}`); const v = view.viewpoint(), r = a => a.map(x => Math.round(x)), lines = editor.code.split("\n"), name = freeName("view", lines);
  const text = `${name} : viewpoint [${JSON.stringify(title)}, [${r(v.look).join(", ")}], [${r(v.from).join(", ")}], size : ${Math.round(v.size)}${note ? `, note : ${JSON.stringify(note)}` : ""}]`;
  if (isFolder(editor.code)) editor.setCode(editor.code.replace(/\n*$/, "\n") + (/^-- ===== file views\.sp$/m.test(editor.code) ? "" : "-- ===== file views.sp\n") + text + "\n");
  else editor.setCode(editor.code.replace(/\n*$/, "\n") + text + "\n");
  store.set("pide.code." + doc.id, editor.code); rebuild(); traceNow(`viewpoint ${title} saved`); toast(`Saved "${title}": it is in the tree under Viewpoints`); return name;
}
// ===================================================================== the Inspector (Smalltalk's): everything live
// Any name or expression, worked out in the model's own terms: its value, its fields (each opens further), where it is
// defined, what uses it (the same reading as the rename tool's), what it uses, and what the engines say of it now:
// a package's dates and float and cost, a component's part and price, a risk's standing. Print it: type an expression.
const insp = { stack: [] };
function inspect(expr, push = true) {
  expr = String(expr || "").trim(); if (!expr) return null;
  if (push) insp.stack.push(expr); toggleInspector(true); $("#inspExpr").value = expr;
  const code = editor.code, bare = /^[A-Za-z][\w-]*$/.test(expr) ? expr : null;
  // a name defined inside a cell (a package in the assembly, a feature in a part) is read through its owner
  let ev = expr;
  if (bare) { const d = definedAt(code, bare)[0], lines = code.split("\n"); if (d && /^\s/.test(lines[d - 1])) { let o = d - 2; while (o >= 0 && (/^\s/.test(lines[o]) || !lines[o].trim() || /^--/.test(lines[o]))) o--; const owner = o >= 0 && (/^([A-Za-z][\w-]*)\s*:/.exec(lines[o]) || [])[1]; if (owner) ev = `${owner} ${bare}`; } }
  let r; try { r = evalSprout(code, ev); } catch (e) { r = { text: "", error: String(e.message || e).replace(/^sprout: /, ""), fields: [], items: [] }; }
  const defs = bare ? definedAt(code, bare) : [], uses = bare ? usesOf(code, bare) : [];
  // what it uses: the names its own lines mention that are defined at the top of a cell somewhere in the model
  let mentions = [];
  if (defs.length) { const lines = code.split("\n"), at = defs[0] - 1, ind = (lines[at].match(/^\s*/) || [""])[0].length; let end = at + 1; while (end < lines.length && ((lines[end].match(/^\s*/) || [""])[0].length > ind || !lines[end].trim())) end++;
    const body = lines.slice(at, end).join("\n").replace(/"[^"]*"/g, "").replace(/--.*$/gm, ""), names = new Set((body.match(/[A-Za-z][\w-]*/g) || [])); names.delete(bare);
    mentions = [...names].filter(n => definedAt(code, n).length).slice(0, 30); }
  // the engines' word on it
  const facts = [];
  const row = sched && bare && sched.rows.find(p => p.name === bare);
  if (row) { facts.push(["dates", `${dayText(row.start)} to ${dayText(row.finish)}${row.computed ? " (worked out by CPM)" : ""}`], ["length", `${row.days} working days`], ["total float", `${row.slack} working days${row.critical ? ", critical" : ""}`], ["free float", `${row.free} working days`]); const w = workOf(model, row); if (w) facts.push(["work", `${money(w.likely, (model.estimate && model.estimate.currency) || "")}${w.labour ? ` (${Math.round(w.hours)} person-hours)` : ""}`]); }
  const comp = model && model.assembly && bare && model.assembly.comps.find(c => (c.code || c.name) === bare);
  if (comp) { const p = model.parts[model.partOf.get(comp.part)]; facts.push(["part", p ? p.name : "?"], ["volume", p ? Math.round(p.volume).toLocaleString("en-US") + " mm³" : "?"]); const c2 = componentCost(model, comp); if (c2 !== null) facts.push(["costs", money(c2, (model.estimate && model.estimate.currency) || "")]); }
  const partHere = model && bare && model.parts.find(p => partCodeName(p) === bare);
  if (partHere && partHere.price && model.assembly) { const copies = model.assembly.comps.filter(c => model.partOf.get(c.part) === partHere.index), one = componentCost(model, copies[0] || { part: null }); if (copies.length && one !== null) facts.push(["installed", `${copies.length} × ${money(one, (model.estimate && model.estimate.currency) || "")} = ${money(one * copies.length, (model.estimate && model.estimate.currency) || "")}`]); }
  const risk = model && model.estimate && bare && model.estimate.risks.find(k => k.name === bare);
  if (risk) facts.push(["standing", `${risk.status}, ${Math.round(risk.chance * 100)}% now${risk.mitigation ? `, ${Math.round(risk.before.chance * 100)}% before ${risk.mitigation.action}` : ""}`], ["owner", risk.owner || "nobody yet"]);
  $("#inspBody").innerHTML = (r.error ? `<p class="bad">${esc(r.error)}</p>` : `<pre>${esc(r.text)}</pre><button class="txt" id="inspCopy" title="Copy the value as text">Copy</button><p class="muted">${esc(r.kind)}${defs.length ? ` · defined on <a href="#" data-line="${defs[0]}">line ${defs[0]}</a>` : ""}</p>`) +
    (facts.length ? `<h5>Now</h5>` + facts.map(([k, v]) => `<div class="ifield wrap"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("") : "") +
    (r.fields.length ? `<h5>Fields</h5>` + r.fields.map(f => `<div class="ifield" data-open="${esc(expr.includes(" ") ? `(${expr}) ${f.name}` : `${expr} ${f.name}`)}"><b>${esc(f.name)}</b><span>${esc(f.text)}</span></div>`).join("") : "") +
    (r.items.length ? `<h5>Items</h5>` + r.items.map((t, i) => `<div class="ifield" data-open="${esc(`${expr} @ ${i + 1}`)}"><b>${i + 1}</b><span>${esc(t)}</span></div>`).join("") : "") +
    (bare ? `<h5>Used by · ${uses.length}</h5>` + (uses.length ? uses.slice(0, 40).map(u => `<div class="use" data-line="${u.line}">${u.line}: ${esc(u.text)}</div>`).join("") + (uses.length > 40 ? `<p class="muted">and ${uses.length - 40} more</p>` : "") : `<p class="muted">nothing uses it</p>`) : "") +
    (mentions.length ? `<h5>Uses</h5>` + mentions.map(n => `<div class="use" data-open="${esc(n)}">${esc(n)}</div>`).join("") : "");
  return r;
}
function toggleInspector(open = $("#inspector").hidden) {
  if (open) { toggleLook(false); toggleInspect(false, false); toggleEstimate(false); $("#history").hidden = true; $("#library").hidden = true; $("#site").hidden = true; if (!$("#plan").hidden) togglePlan(false); }
  $("#inspector").hidden = !open; inset();
}
$("#inspClose").onclick = () => toggleInspector(false);
$("#inspBack").onclick = () => { if (insp.stack.length > 1) { insp.stack.pop(); inspect(insp.stack[insp.stack.length - 1], false); } };
const inspAsked = []; let inspAt = -1;
$("#inspExpr").addEventListener("keydown", e => {
  if (e.key === "Escape") { e.preventDefault(); toggleInspector(false); e.target.blur(); return; }
  if (e.key === "Enter") { e.preventDefault(); const v = e.target.value.trim(); if (v && inspAsked[inspAsked.length - 1] !== v) inspAsked.push(v); inspAt = inspAsked.length; inspect(v); }
  // up and down: the expressions asked before, as a console has them
  else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && inspAsked.length) { e.preventDefault(); inspAt = Math.max(0, Math.min(inspAsked.length, inspAt + (e.key === "ArrowUp" ? -1 : 1))); e.target.value = inspAsked[inspAt] || ""; }
});
$("#inspBody").addEventListener("click", e => { if (e.target.id === "inspCopy") { const t = $("#inspBody pre").textContent; navigator.clipboard.writeText(t).then(() => toast("Copied"), () => prompt("Copy this:", t)); return; } const o = e.target.closest("[data-open]"), l = e.target.closest("[data-line]"); if (o) inspect(o.dataset.open); else if (l) { e.preventDefault(); editor.goLine(+l.dataset.line); } });
// in the code: Ctrl+I inspects the name at the cursor (or the selection), Ctrl+Shift+P prints the selection
document.addEventListener("keydown", e => {
  if (!(e.ctrlKey || e.metaKey) || e.target.id !== "ta") return; const k = e.key.toLowerCase();
  if (k === "i" && !e.shiftKey) { e.preventDefault(); inspect(editor.wordAtCursor()); }
  else if (k === "p" && e.shiftKey) { e.preventDefault(); const r = inspect(editor.wordAtCursor()); if (r && !r.error) toast(`${editor.wordAtCursor()} → ${r.text.slice(0, 120)}`); }
});
// ---- U107: take out the selected feature or component, with undo. A feature that something else uses (a pattern of
// it) is refused, naming what uses it; a component goes with the lines that place or mate it, listed first.
function deleteThing(key) {
  const it = key && items.get(key); if (!it || !it.line) { toast("Select a feature or a component to take out"); return false; }
  const lines = editor.code.split("\n"), line = lines[it.line - 1] || "", name = (/^\s*([\w-]+)\s*:/.exec(line) || [])[1]; if (!name) return false;
  if (it.comp) {
    const users = usesOf(editor.code, name).filter(u => /^\s/.test(lines[u.line - 1]));
    if (!confirm(`Take out ${name}${users.length ? `, with the ${users.length} line${users.length === 1 ? "" : "s"} that place or mate it:\n${users.slice(0, 8).map(u => "  " + u.text).join("\n")}` : ""}?\n\nCtrl+Z puts it back.`)) return false;
    undoPoint(`${name} taken out`); const drop = new Set([it.line, ...users.map(u => u.line)]);
    editor.setCode(lines.filter((_, i) => !drop.has(i + 1)).join("\n"));
  } else {
    const users = usesOf(editor.code, name); if (users.length) { toast(`${name} is used by ${users.slice(0, 3).map(u => u.text.split(":")[0].trim()).join(", ")}: take those out first`); return false; }
    if (!/^\s/.test(line) && !confirm(`Take out ${name} (line ${it.line})? Ctrl+Z puts it back.`)) return false;
    undoPoint(`${name} taken out`); let end = it.line; const ind = (line.match(/^\s*/) || [""])[0].length;
    while (end < lines.length && lines[end].trim() && (lines[end].match(/^\s*/) || [""])[0].length > ind) end++;   // its own indented lines go with it
    lines.splice(it.line - 1, end - it.line + 1); editor.setCode(lines.join("\n"));
  }
  store.set("pide.code." + doc.id, editor.code); select(null); rebuild(); toast(`${name} taken out`); return true;
}
addEventListener("keydown", e => { if ((e.key === "Delete" || (e.key === "Backspace" && (e.metaKey || e.ctrlKey))) && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && selected && !pm) { e.preventDefault(); deleteThing(selected); } });
// U106: right-click a row in the tree: what can be done with it
$("#treeIn").addEventListener("contextmenu", e => {
  const r = e.target.closest(".row"), it = r && items.get(r.dataset.key); if (!r || !it) return; e.preventDefault(); select(r.dataset.key);
  const nm = it.line && (/^\s*([\w-]+)\s*:/.exec(editor.code.split("\n")[it.line - 1] || "") || [])[1], list = [{ head: nm || r.textContent.trim(), note: "in the tree" }];
  if (it.line && readFeature(editor.code.split("\n")[it.line - 1] || "")) list.push([`Edit ${nm}…`, () => editFeature(it.line), "Enter"]);
  if (it.comp) list.push(["Zoom to it", () => view.zoomTo(r.dataset.key), "double-click"], ["Duplicate it", () => duplicateComp(nm), ""]);
  if (nm) list.push([`Inspect ${nm}`, () => inspect(nm), "Ctrl+I"], ["Rename it…", () => renameName(nm), ""]);
  if (it.line) list.push(["Show it in the code", () => editor.goLine(it.line), ""], { line: true }, ["Take it out…", () => deleteThing(r.dataset.key), "Delete"]);
  openMenu(null, e, list);
});
// ---- U110: the palette (Ctrl+K): one box for everything, names in the model and commands, matched loosely (the letters
// in order: "hft" finds hot-functional-test), the best first; arrows to move, Enter to go, Esc to leave
function paletteItems() {
  const out = COMMANDS().map(([n, run]) => ({ label: n, kind: "command", run }));
  const seen = new Set();
  for (const [k, it] of items) { if (!/^(c:|f:|vp:|file:)/.test(k)) continue; const label = k.startsWith("c:") ? (it.comp.code || it.comp.name) : k.replace(/^(f:|vp:|file:)/, "").split("/").pop(); if (seen.has(label)) continue; seen.add(label); out.push({ label, kind: k.startsWith("c:") ? "component" : k.startsWith("f:") ? "feature" : k.startsWith("vp:") ? "viewpoint" : "file", run: () => { select(k); if (it.comp) view.zoomTo(k); if (it.viewpoint) view.goViewpoint(it.viewpoint); } }); }
  for (const l of editor.code.split("\n")) { const m = /^\s*([A-Za-z][\w-]*)\s*:/.exec(l); if (m && !seen.has(m[1])) { seen.add(m[1]); out.push({ label: m[1], kind: "name", run: () => jumpTo(m[1]) }); } }
  return out;
}
const fuzzy = (q, t) => { q = q.toLowerCase(); t = t.toLowerCase(); if (!q) return 1; if (t.startsWith(q)) return 100 - t.length / 100;
  if (q.length > 1 && t.split(/[\s-]+/).map(w => w[0]).join("").startsWith(q)) return 90 - t.length / 100; /* the words' first letters: hft is hot-functional-test */
  const w = t.indexOf(q); if (w >= 0) return (/[\s-]/.test(t[w - 1] || " ") ? 80 : 60) - w / 100; let i = 0; for (const ch of t) if (ch === q[i]) i++; return i === q.length ? 30 - t.length / 100 : -1; };
let palette = { list: [], at: 0 };
function openPalette() {
  palette.back = document.activeElement; const el = $("#palette"); el.hidden = false; const inp = $("#palIn"); inp.value = ""; renderPalette(); inp.focus();
}
function renderPalette() {
  const q = $("#palIn").value.trim().replace(/^>\s*/, ""), onlyCmd = $("#palIn").value.trim().startsWith(">");
  palette.list = paletteItems().filter(x => !onlyCmd || x.kind === "command").map(x => ({ ...x, score: fuzzy(q, x.label) + (x.kind === "command" && !q ? 5 : 0) })).filter(x => x.score >= 0).sort((a, b) => b.score - a.score).slice(0, 40);
  palette.at = Math.min(palette.at, Math.max(0, palette.list.length - 1));
  $("#palList").innerHTML = palette.list.map((x, i) => `<div class="pi${i === palette.at ? " on" : ""}" id="pal${i}" role="option" aria-selected="${i === palette.at}" data-i="${i}"><span>${esc(x.label)}</span><small>${x.kind}</small></div>`).join("") || `<p class="muted" style="padding:8px 12px">Nothing matches${onlyCmd ? "" : ". Type > first to look through the commands"}</p>`;
  if (palette.list.length) $("#palIn").setAttribute("aria-activedescendant", "pal" + palette.at); else $("#palIn").removeAttribute("aria-activedescendant");
}
function closePalette() { $("#palette").hidden = true; const b = palette.back; palette.back = null; if (b && b.focus && document.contains(b)) b.focus(); }
function runPalette(i) { const x = palette.list[i]; closePalette(); if (x) setTimeout(() => x.run(), 10); }
$("#palIn").addEventListener("input", () => { palette.at = 0; renderPalette(); });
$("#palIn").addEventListener("keydown", e => {
  if (e.key === "Escape") { e.preventDefault(); closePalette(); return; }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); palette.at = Math.max(0, Math.min(palette.list.length - 1, palette.at + (e.key === "ArrowDown" ? 1 : -1))); renderPalette(); const on = $("#palList .pi.on"); if (on) on.scrollIntoView({ block: "nearest" }); return; }
  if (e.key === "Enter") { e.preventDefault(); runPalette(palette.at); }
});
$("#palList").addEventListener("click", e => { const r = e.target.closest("[data-i]"); if (r) runPalette(+r.dataset.i); });
$("#palette").addEventListener("click", e => { if (e.target.id === "palette") closePalette(); });
// ===================================================================== your own set-up (custom.js)
// a first visit gets the simple set-up (three screens, the main buttons); everything else is in Customize, the menu and
// Ctrl+K, and "Set-up: standard" or "everything" brings it all out
let ui = CU.normalize(store.get("pide.ui", null) || (store.get("pide.uiDefault", "simple") === "standard" ? CU.PRESETS.standard : CU.PRESETS.simple));
function setUI(u, say) { ui = CU.normalize(u); store.set("pide.ui", ui); CU.apply(ui); screensNav(); setTimeout(() => { view.resize(); inset(); }, 30); if (say) toast(say); const p = $("#customize"); if (p && !p.hidden) drawCustomize(); }
function drawCustomize() { const p = $("#customize"); p.querySelector(".cu-in").innerHTML = CU.sheetHTML(ui, esc); }
function openCustomize(open = true) {
  let p = $("#customize");
  if (!p) { p = document.createElement("div"); p.id = "customize"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Customize Xtrůd"); p.innerHTML = `<div class="cu-in"></div>`; document.body.appendChild(p);
    p.addEventListener("click", e => { const b = e.target.closest("button"); if (e.target === p || (b && b.dataset.cu === "close")) { openCustomize(false); return; } if (!b) return;
      if (b.dataset.cuPreset) setUI(CU.PRESETS[b.dataset.cuPreset], `Set-up: ${CU.PRESETS[b.dataset.cuPreset].label}`); else if (b.dataset.cuUp) setUI(CU.moveScreenUp(ui, b.dataset.cuUp)); });
    p.addEventListener("change", e => setUI(CU.change(ui, e.target)));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !p.hidden) { e.stopImmediatePropagation(); openCustomize(false); } }, true); }
  if (open && p.hidden) openCustomize.back = document.activeElement;
  p.hidden = !open; if (open) { drawCustomize(); p.querySelector("button").focus(); } else { const b = openCustomize.back; openCustomize.back = null; if (b && b.focus && document.contains(b) && b.offsetParent) b.focus(); else $("#bMore").focus(); }
}
// ===================================================================== screens: one subject at a time
// Design is code and model side by side, or either alone; Schedule the Gantt; and Cost's and Site's views are whole
// screens of charts with the tables behind them, worked out from the same model the moment they open, and again on
// every rebuild while they are open.
// Five screens across the top, the way the work goes: Design, Schedule, Cost, Site, Owners. Design, Cost and Site have
// views of their own under them (Design: code and model together, or either alone).
const SCREENS = [
  { id: "work", label: "Design", title: "Code and model: the design", subs: [["work", "Both", "Code and model side by side"], ["code", "Code", "The code alone"], ["model", "Model", "The model alone"]] },
  { id: "schedule", label: "Schedule", title: "The Gantt chart, the whole screen" },
  { id: "cost", label: "Cost", title: "The estimate, its spread, the risks and the crews", subs: [["estimate", "Estimate", "The estimate, with its charts"], ["montecarlo", "Monte Carlo", "The spread of finish and cost"], ["risk", "Risk", "The risk register and its matrix"], ["crews", "Crews", "Crews on site, day by day, against their limits"]] },
  { id: "site", label: "Site", title: "The model on the Earth, as building elements, and its clashes", subs: [["site", "Site", "The plan north up, the lot and its setback, the sun and shadows, coordinates (GIS)"], ["bim", "BIM", "Every component as a building element: IFC class, UniFormat, storey, checks before handover"], ["clashes", "Clashes", "Clash Detective, the whole screen"]] },
  { id: "reqs", label: "Requirements", title: "What the codes, acts and standards ask, against the design: met, not met, open" },
  { id: "owners", label: "Owners", title: "Owners, approval limits, phase gates and actions" },
];
const groupOf = name => SCREENS.find(g => g.id === name || (g.subs || []).some(s => s[0] === name)) || SCREENS[0];
function screensNav() {
  const g = groupOf(screen), shown = [...ui.screens.map(id => SCREENS.find(x => x.id === id)), ...(ui.screens.includes(g.id) ? [] : [g])];   // a hidden screen opened from Find shows while it is open
  const hidden = SCREENS.filter(x => !shown.includes(x));   // the screens a simple set-up keeps out of the way, one click from here
  $("#screens").innerHTML = shown.map(x => `<button data-screen="${x.id}" role="tab" aria-selected="${x === g}" class="${x === g ? "on" : ""}" title="${x.title}">${x.label}</button>`).join("") +
    (hidden.length ? `<span class="morescreens"><button class="more" aria-haspopup="true" title="The other screens: ${hidden.map(x => x.label).join(", ")}">More ▾</button><span class="morelist" hidden>${hidden.map(x => `<button data-screen="${x.id}" title="${x.title}">${x.label}</button>`).join("")}<button data-morecustom>Show more screens all the time…</button></span></span>` : "") +
    (g.subs ? `<span class="subs" role="group" aria-label="${g.label} views">${g.subs.map(([id, label, title]) => `<button data-screen="${id}" class="${id === screen ? "on" : ""}" aria-pressed="${id === screen}" title="${title}">${label}</button>`).join("")}</span>` : "");
}
let screen = "work";
function setScreen(name = "work") {
  // a group opens on the view last used in it
  const grp = SCREENS.find(g => g.id === name && g.subs && !g.subs.some(s => s[0] === name)); if (grp) name = store.get("pide.sub." + grp.id, grp.subs[0][0]);
  { const g = groupOf(name); if (g.subs) store.set("pide.sub." + g.id, name); }
  screen = name; store.set("pide.screen", name); screensNav();
  document.body.classList.toggle("scr-notdesign", groupOf(name).id !== "work");   // the CAD ribbon is for designing
  document.body.classList.remove("scr-code", "scr-model", "scr-schedule", "scr-full");
  const full = ["estimate", "montecarlo", "risk", "crews", "clashes", "site", "bim", "reqs", "owners"].includes(name);
  if (name === "code" || name === "model" || name === "schedule") document.body.classList.add("scr-" + name); if (full) document.body.classList.add("scr-full");
  $("#screenPane").hidden = !full;
  if (name === "schedule") { if (sched) toggleGantt(true); else toast("This model has no schedule yet: add a package or an activity to its assembly"); }
  else if (!$("#gantt").hidden && document.body.dataset.ganttByScreen) toggleGantt(false);
  document.body.dataset.ganttByScreen = name === "schedule" ? "1" : "";
  if (full) renderScreen(); setTimeout(() => { view.resize(); inset(); view.fit(false); if (name === "code") editor.measure(); }, 60);
}
$("#screens").onclick = e => { const m = e.target.closest(".morescreens > .more"); if (m) { const l = m.nextElementSibling; l.hidden = !l.hidden; return; }
  if (e.target.closest("[data-morecustom]")) { openCustomize(); return; } const b = e.target.closest("[data-screen]"); if (b) setScreen(b.dataset.screen); };
document.addEventListener("click", e => { if (!e.target.closest(".morescreens")) document.querySelectorAll(".morescreens .morelist").forEach(l => l.hidden = true); });
$("#screens").addEventListener("keydown", e => { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; const tabs = [...$("#screens").querySelectorAll('[role="tab"]')], at = tabs.indexOf(document.activeElement); if (at < 0) return;
  e.preventDefault(); const to = tabs[(at + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; setScreen(to.dataset.screen); $(`#screens [role="tab"][data-screen="${to.dataset.screen}"]`)?.focus(); });
function renderScreen() {
  if ($("#screenPane").hidden || !model) return;
  const c = (model.estimate && model.estimate.currency) || "", M = v => money(v, c), el = $("#screenPane");
  try { el.innerHTML = ({ estimate: estimateScreen, montecarlo: monteCarloScreen, risk: riskScreen, crews: crewsScreen, clashes: clashesScreen, site: siteScreen, bim: bimScreen, reqs: reqsScreen, owners: ownersScreen }[screen] || (() => ""))(M); }
  catch (err) { el.innerHTML = `<p class="empty">This screen couldn't be drawn: ${esc(err.message)}</p>`; }
}
// the forecast the cost screens share: the schedule's own when it already carries the cost (the same runs the panel
// and the Gantt use, so every screen says the same P50 and P80), else worked out here for a plan small enough to do
// at once; null for a big plan whose forecast is still in the worker
function jointForecast(e) {
  if (!sched) return null;
  if (sched.forecast && (!e || sched.forecast.cost)) return sched.forecast;
  if (sched.rows.length <= BIG) return (sched.forecast = forecast(sched, 5000, 1, e));
  // a big plan: the worker works it out, and the screen is drawn again with it when it is back
  if (!sched.forecastPending) { const s = sched; s.forecastPending = true; inWorker("forecast", s, 5000, 1, e).then(f => { s.forecast = f; s.forecastPending = false; if (s === sched && ["estimate", "montecarlo"].includes(screen)) renderScreen(); }, () => { s.forecastPending = false; }); }
  return null;
}
// the same forecast with every run kept, for the Monte Carlo charts: same seed, same runs, so the same numbers; worked
// out again only when the code changes, not each time the screen is drawn (a rebuild redraws it)
function keptForecast(e, runs) {
  const key = [doc.id, rollback, runs, editor.code].join("\u0000");
  if (keptForecast.key !== key || !keptForecast.f) { keptForecast.f = forecast(sched, runs, 1, e, true); keptForecast.key = key; }
  return keptForecast.f;
}
// a sum for a tile: in full while it fits, short past ten million (the full figure in the hover)
const tileMoney = (v, c) => Math.abs(v) >= 1e7 ? moneyShort(v, c) : money(v, c);
// ---- drilling down. The cost screens open on a few tiles and one chart; everything else is one click deeper: a tile
// opens the section (or the screen) behind it, a bar opens what it is made of, a row goes to the code or the model
// the one chart a screen opens on, drawn at the size it is shown (not a small chart blown up to the full width)
const keyChart = html => `<div class="keychart">${html}</div>`, keyW = () => Math.max(480, Math.min(880, ($("#screenPane").clientWidth || 960) - 76));
const goTile = (html, to) => html.replace('<div class="tile"', `<div class="tile go" data-go="${esc(to)}" role="button" tabindex="0"`);
const screenDrill = {};   // what each screen is drilled into: { kind, key }, until closed or another is picked
function drillCard(title, body, note = "") { return `<section class="scard drillcard"><button class="x" data-undrill aria-label="Close">×</button><h3>${esc(title)}</h3>${note ? `<p class="snote">${esc(note)}</p>` : ""}${body}</section>`; }
// a package: what it installs, part by part (a row goes to the part in the model), and its crew
function packageDrill(name, e, M) {
  const asm = model.assembly, p = asm && (asm.packages || []).find(x => x.name === name); if (!p) return "";
  const comp = new Map(asm.comps.map(c => [c.name, c])), by = new Map(); let none = 0;
  for (const n of p.installs) { const c = comp.get(n); if (!c) continue; const part = model.parts[model.partOf.get(c.part)], v = componentCost(model, c); if (v === null) { none++; continue; } const k = part ? part.name : n, o = by.get(k) || { count: 0, amount: 0, first: n }; o.count++; o.amount += v; by.set(k, o); }
  const w = workOf(model, p), rows = [...by].sort((a, b) => b[1].amount - a[1].amount).map(([k, o]) => Object.assign([k, o.count, M(o.amount)], { attrs: `class="go" data-comp="${esc(o.first)}" title="Show ${esc(o.first)} in the model"` }));
  if (w) rows.push(Object.assign([w.labour ? `${p.crew || "crew"}: ${Math.round(w.hours).toLocaleString("en-CA")} person-hours` : "its own work", "", M(w.likely)], { attrs: p.line ? `class="go" data-line="${p.line}" title="Show it in the code"` : "" }));
  const total = [...by.values()].reduce((t, o) => t + o.amount, 0) + (w ? w.likely : 0);
  return drillCard(`${name} · ${M(total)}`, rows.length ? table(["What", "Count", "Amount"], rows) : `<p class="snote">Nothing it installs is priced.</p>`, `${p.area ? p.area + " · " : ""}${p.installs.length} component${p.installs.length === 1 ? "" : "s"} installed${none ? `, ${none} not priced` : ""}. Click a row to see it in the model (or its line in the code).`);
}
// an estimate line: how it is worked out, and where it is in the code and the model
function lineDrill(name, e, M) {
  const r = e.rows.find(x => x.name === name); if (!r) return "";
  const comps = r.index >= 0 && model.assembly ? model.assembly.comps.filter(c => model.partOf.get(c.part) === r.index) : [];
  const how = r.labour ? `${Math.round(r.quantity).toLocaleString("en-CA")} person-hours (crew × hours × ${r.days} working days) at ${M(r.rate)} an hour` : r.kind === "work" ? "the package's own work" : r.kind === "mitigation" ? "what treating a risk costs: decided, so certain" : `${r.count > 1 ? r.count + " × " : ""}${quantityText(r.count > 1 ? r.one : r.quantity, r.unit)} at ${M(r.rate)} per ${r.unit}`;
  return drillCard(`${name} · ${M(r.amount)}`, `<p>${esc(how)}${r.high > r.low ? `; ${esc(M(r.quantity * r.low))} to ${esc(M(r.quantity * r.high))}` : ""}. ${esc(shareText(r.amount, e.total))} of the total; the rate from ${esc(r.source || "nowhere said")}.</p><div class="bar2">${r.line ? `<button data-line="${r.line}">Show it in the code</button>` : ""}${comps.length ? `<button data-comp="${esc(comps[0].name)}">Show it in the model${comps.length > 1 ? ` (1 of ${comps.length})` : ""}</button>` : ""}</div>`);
}
// the estimate as a screen: the total and its range on tiles, the one chart that says where the money goes, and the
// rest (what costs most, by area, what moves it, month by month, every line) folded one click away
function estimateScreen(M) {
  if (!hasPrices()) return `<h2>Estimate</h2><p class="empty">Nothing in this model has a price yet. Give a part a <code>price : per-square-metre 185</code>, or a crew a rate, and the estimate fills in.</p>`;
  const cur = (model.estimate && model.estimate.currency) || "", S = v => moneyShort(v, cur), T = v => tileMoney(v, cur);
  const e = estimateOf(model), sp = costSpread(e), rg = totalRange(e), groups = byPackage(model), hours = e.rows.filter(r => r.labour).reduce((t, r) => t + r.quantity, 0);
  // P50 and P80 from the forecast when there is a schedule (crews paid for the days each run took), as the panel says
  const j = jointForecast(e), jc = j && j.cost && j.cost.p90 - j.cost.p10 >= 0.5 ? j.cost : null, P = jc ? { p50: jc.p50, p80: jc.p80, contingency: jc.contingency } : sp, n = e.unpriced.length;
  let out = `<h2>Estimate</h2><p class="sub">${esc(model.assembly ? model.assembly.name : doc.title)} · ${e.rows.length} line${e.rows.length === 1 ? "" : "s"}${n ? ` · ${n} part${n === 1 ? "" : "s"} not priced, left out of the total` : ""}</p><div class="tiles">` +
    goTile(tile("Total, likely", T(e.total), "every line →", M(e.total)), "fold:est-lines") + (P ? goTile(tile("P50", T(P.p50), jc ? "from the forecast's runs" : sched && sched.forecastPending ? "the estimate alone, while the forecast is worked out" : "half the runs at or under", M(P.p50)), "screen:montecarlo") + goTile(tile("P80", T(P.p80), `contingency ${M(P.contingency)}`, M(P.p80)), "screen:montecarlo") : "") + (rg.high > rg.low ? goTile(tile("Every line low to high", T(rg.low), `to ${T(rg.high)}`, `${M(rg.low)} to ${M(rg.high)}`), "fold:est-moves") : "") + (hours ? goTile(tile("Crew time", `${Math.round(hours).toLocaleString("en-CA")} h`, "person-hours"), "screen:crews") : "") + (n ? goTile(tile("Not priced", String(n), "parts left out, not counted as free"), "fold:est-lines") : "") + `</div>`;
  // what is drilled into, over the chart it came from
  const d = screenDrill.estimate;
  if (d) out += d.kind === "package" ? packageDrill(d.key, e, M) : d.kind === "area" && groups ? drillCard(d.key, hbars(groups.packages.filter(p => p.area === d.key).sort((a, b) => b.amount - a.amount).map(p => [p.name, p.amount, p.area]), { fmt: M, drill: "package" }), "Its packages: click one for what it installs.") : d.kind === "line" ? lineDrill(d.key, e, M) : "";
  // the one chart: where the money goes, by package when there is a schedule (one click to what each installs), else by line
  const top = `The ${Math.min(15, e.rows.length) === e.rows.length ? `${e.rows.length === 1 ? "one line" : `${e.rows.length} lines`}` : `fifteen largest of ${e.rows.length} lines`} of drawn work and crews, before allowances and markups. Click one for how it is worked out.`;
  const byLine = hbars(e.rows.slice(0, 15).map(r => [r.name, r.amount, `${shareText(r.amount, e.total)} of the total`]), { fmt: M, drill: "line" });
  // one series a chart, so one colour: the colours mean something only where there is more than one thing to tell apart
  // (a milestone or a package with nothing priced is not where any money goes)
  if (groups) out += card("Where the money goes, by package", keyChart(hbars(groups.packages.filter(p => p.amount > 0.005).sort((a, b) => b.amount - a.amount).slice(0, 15).map(p => [p.name, p.amount, p.area]), { W: keyW(), fmt: M, drill: "package" })), `${groups.packages.length > 15 ? `The fifteen largest of ${groups.packages.length} packages` : "Each package"}: what it installs and its crew. Click one for its parts.`);
  else out += card("What costs most", keyChart(hbars(e.rows.slice(0, 15).map(r => [r.name, r.amount, `${shareText(r.amount, e.total)} of the total`]), { W: keyW(), fmt: M, drill: "line" })), top);
  if (groups) out += fold("What costs most", byLine, top);
  if (groups && groups.areas.length > 1) out += fold("By area", hbars(groups.areas.slice().sort((a, b) => b.amount - a.amount).map(a => [a.area, a.amount]), { fmt: M, drill: "area" }), "Click an area for its packages.");
  if (sp) out += fold("What moves the total most", tornado(sp.swings.slice(0, 10), sp.base, { fmt: M, tfmt: S }), "Each range at its low and its high, the rest at their likely values; a risk not firing, then firing at its dearest.", { id: "est-moves" });
  const rests = restsOn(e); if (rests.length > 1 || (rests[0] && rests[0].source !== "not said")) out += fold("What the number rests on", hbars(rests.map(r => [r.source, r.share * 100, money(r.amount, cur)]), { fmt: v => v.toFixed(v < 1 ? 1 : 0) + "%", max: 100 }), "The drawn work and allowances by where each rate or sum came from.");
  if (sched) {
    const months = monthlySpend(); let run = 0; const cum = months.map(([k, v]) => [k, run += v]);
    if (months.length > 1) {
      const step = Math.max(1, Math.ceil(months.length / 8)), ticks = months.map((m, i) => i).filter(i => i % step === 0);
      out += fold("Spend month by month", columns(months.map(([k, v]) => [monthText(k), v]), { fmt: M, tfmt: S }) + lineChart([{ name: "spent to date", colour: SERIES[0], points: cum.map(([, v], i) => [i, v]) }], { H: 200, xfmt: i => monthText(months[Math.round(i)][0]), yfmt: S, xticks: ticks }), `Each package's cost spread over its working days. Allowances and markups (${M(e.total - e.drawn)}) are not spread; ${M(run)} of the drawn work is, by ${monthText(months[months.length - 1][0])}.`);
    }
  }
  const rows = e.rows.map(r => Object.assign([r.name, r.kind === "work" && !r.labour ? quantityText(1, r.unit) : `${r.count > 1 && r.unit !== "piece" ? r.count + " × " : ""}${quantityText(r.count > 1 && r.unit !== "piece" ? r.one : r.quantity, r.unit)}`, r.kind === "work" && !r.labour ? "" : `${M(r.rate)}/${r.unit === "person-hour" ? "h" : r.unit}`, M(r.amount), shareText(r.amount, e.total), r.high > r.low ? `${M(r.quantity * r.low)} to ${M(r.quantity * r.high)}` : "fixed", r.source || "not said"], { attrs: r.line ? `class="go" data-line="${r.line}"` : "" }));
  for (const u of e.unpriced) rows.push([u.name, u.count > 1 ? `${u.count} placed` : "1 placed", "not priced", "", "", "", "left out of the total"]);
  out += fold(`Every line (${e.rows.length + n})`, table(["Line", "Quantity", "Rate", "Amount", "Share", "Low to high", "Source"], rows, "sortable"), "Click a heading to sort by it, a line to see it in the code.", { id: "est-lines" });
  if (e.lines.length) out += fold("Allowances and markups, in the order applied", table(["Line", "On", "Rate", "Amount", "Running total"], [["Drawn work", "", "", M(e.drawn), M(e.drawn)], ...e.lines.map(l => [l.what || l.name, l.kind === "markup" ? M(l.on) : "", l.kind === "markup" ? `${l.percent}%${l.high > l.low ? ` (${l.low} to ${l.high}%)` : ""}` : l.high > l.low ? `allowance, ${M(l.low)} to ${M(l.high)}` : "allowance", M(l.amount), M(l.on + l.amount)])]), "Each markup is a percentage of everything above it, so the order they are written in changes the total.");
  return out;
}
// Monte Carlo as a screen: the finish (or, with no schedule, the cost) as the one chart, and one click deeper the
// S-curves, the cost from the same runs, the two together, which work ended the plan and what moves the cost
function monteCarloScreen(M) {
  if (!sched && !hasPrices()) return `<h2>Monte Carlo</h2><p class="empty">Monte Carlo needs a schedule or an estimate with ranges to draw from.</p>`;
  const cur = (model.estimate && model.estimate.currency) || "", S = v => moneyShort(v, cur), T = v => tileMoney(v, cur);
  const e = hasPrices() ? estimateOf(model) : null, runs = 5000;
  const f = sched ? keptForecast(e, runs) : null, cs = e ? costSpread(e, runs, 7, !sched) : null, sp = !f ? cs : null;
  if (!f && !sp) return `<h2>Monte Carlo</h2><p class="empty">Nothing in the estimate is a range yet, so every run would come out the same. Give a rate a low and a high (<code>price : per-cubic-metre [180, low : 160, high : 240]</code>), or add a risk, and the runs spread.</p>`;
  let out = `<h2>Monte Carlo</h2><p class="sub">${runs.toLocaleString("en-CA")} runs, seeded, so the same model gives the same numbers every time${f && f.cost ? " · time and cost drawn together: each run's crews paid for the days it took, each risk firing once for both" : ""}${f && f.assumed ? ` · ${f.assumed} package${f.assumed === 1 ? " has" : "s have"} no fastest and slowest, so the forecast assumes a little faster and rather slower` : ""}</p><div class="tiles">`;
  const late = d => d === f.planned ? "on the plan" : `${Math.abs(d - f.planned)} day${Math.abs(d - f.planned) === 1 ? "" : "s"} ${d > f.planned ? "after" : "before"} the plan`;
  if (f) out += tile("Planned finish", dayText(f.planned)) + goTile(tile("P50 finish", dayText(f.p50), late(f.p50)), "fold:mc-finish") + goTile(tile("P80 finish", dayText(f.p80), late(f.p80)), "fold:mc-finish") + goTile(tile("On time or early", Math.round(f.onTime * 100) + "% of runs", f.onTime === 0 ? "no run finishes by the plan" : "what ends it →"), "fold:mc-last");
  // a cost the same in every run (no rate, allowance or risk a range) has no spread to chart, and nothing to move with time
  const fixed = f && f.cost && f.cost.p90 - f.cost.p10 < 0.5, r2 = v => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);
  if (fixed) out += tile("Cost", T(f.cost.p50), "the same in every run", M(f.cost.p50));
  else if (f && f.cost) out += goTile(tile("P50 cost", T(f.cost.p50), "", M(f.cost.p50)), "fold:mc-cost") + goTile(tile("P80 cost", T(f.cost.p80), `contingency ${S(f.cost.contingency)}`, M(f.cost.p80)), "fold:mc-cost") + goTile(tile("Both within their P80", Math.round(f.cost.both80 * 100) + "% of runs", `time and cost move together, r = ${r2(f.cost.together)}`), "fold:mc-both");
  else if (sp) out += tile("P50 cost", T(sp.p50), "", M(sp.p50)) + tile("P80 cost", T(sp.p80), `contingency ${S(sp.contingency)}`, M(sp.p80));
  out += `</div><p class="snote">P50 is the finish (or cost) half the runs come in at or under; P80, four runs in five. The gap between the P50 and P80 cost is the contingency an 80% chance of staying within budget needs. Click a tile for the chart behind it.</p>`;
  const costHist = (vals, p50, p80, W = 560) => histogram(vals, { W, H: W > 560 ? 280 : 240, fmt: M, tfmt: S, colour: SERIES[1], marks: [{ at: e.total, label: "likely", colour: SERIES[2] }, { at: p50, label: "P50" }, { at: p80, label: "P80" }] }), costCdf = (vals, p80) => cdf(vals, { fmt: M, tfmt: S, colour: SERIES[1], marks: [{ at: e.total, label: "likely", colour: SERIES[2] }, { at: p80, label: "P80" }] });
  if (f) {
    const days = f.samples.finish; let lo = f.planned, hi = f.planned; for (const d of days) { if (d < lo) lo = d; if (d > hi) hi = d; }
    const ax = dateAxis(lo, hi, 5), dt = d => dayText(d);
    out += card("Finish: how the runs spread", keyChart(histogram(days, { W: keyW(), H: 280, fmt: dt, tfmt: ax.fmt, xticks: ax.ticks, marks: [{ at: f.planned, label: "plan", colour: SERIES[2] }, { at: f.p50, label: "P50" }, { at: f.p80, label: "P80" }] })), "Each bar a span of finish days; its height how many runs finished then.");
    out += fold("Finish: the chance of being done by a day", cdf(days, { fmt: dt, tfmt: ax.fmt, xticks: ax.ticks, marks: [{ at: f.planned, label: "plan", colour: SERIES[2] }, { at: f.p80, label: "P80" }] }), "Read across from a chance to a day: 80% of runs finish by the P80.", { id: "mc-finish" });
  } else if (sp && sp.totals) {
    // no schedule: the cost alone, from the estimate's own runs, is the one chart
    out += card("Cost: how the runs spread", keyChart(costHist(sp.totals, sp.p50, sp.p80, keyW())), "Each bar a span of totals; its height how many runs cost that much.");
    out += fold("Cost: the chance of staying within a budget", costCdf(sp.totals, sp.p80), "Read across from a chance to a budget: 80% of runs cost no more than the P80.");
  }
  const costs = f && f.cost && !fixed ? f.samples.cost : null;
  if (costs) {
    out += fold("Cost: how the runs spread, and the chance of staying within a budget", `<div class="grid2">${costHist(costs, f.cost.p50, f.cost.p80)}${costCdf(costs, f.cost.p80)}</div>`, "Each bar a span of totals, its height how many runs cost that much; read across the S-curve from a chance to a budget.", { id: "mc-cost" });
    let lo = Infinity, hi = -Infinity; for (const d of f.samples.finish) { if (d < lo) lo = d; if (d > hi) hi = d; } const ax = dateAxis(lo, hi, 5);
    out += fold("Time and cost together", scatter(f.samples.finish, costs, { xfmt: d => dayText(d), xtfmt: ax.fmt, xticks: ax.ticks, yfmt: M, ytfmt: S, px: f.p80, py: f.cost.p80, xlabel: "finish", ylabel: "cost" }), "Each dot a run. The shaded corner is the runs that finish by the P80 date and cost no more than the P80.", { id: "mc-both" });
  }
  if (fixed) out += fold("Cost", `<p class="snote">The cost is ${esc(M(f.cost.p50))} in every run: no rate, allowance or risk in the estimate is a range, so there is no spread to show. Give one a low and a high (<code>price : per-square-metre [185, low : 150, high : 240]</code>) and it spreads.</p>`);
  // one package ending every run (a last milestone, say) is a sentence, not a chart of one bar at 100%
  if (f && f.samples.last.length === 1) out += fold("Which work ended the plan", `<p class="snote">${esc(f.samples.last[0][0])} ended the plan in every run: the finish turns on the work before it.</p>`, "", { id: "mc-last" });
  else if (f && f.samples.last.length) out += fold("Which work ended the plan", hbars(f.samples.last.slice(0, 12).map(([n, k]) => [n, k / runs * 100]), { fmt: v => v.toFixed(1) + "%", colour: SERIES[6], max: 100 }), "How often each package was the last to finish: what drives the finish date.", { id: "mc-last" });
  const spread = sp || cs;
  if (spread && spread.swings.length) out += fold("What moves the cost most", tornado(spread.swings.slice(0, 10), spread.base, { fmt: M, tfmt: S }), "Each range at its low and its high, the rest at their likely values; a risk not firing, then firing at its dearest.");
  return out;
}
// the risk register as a screen: the matrix is the one chart (a dot opens its risk in the register); each risk's
// worth and the register in full, numbered as on the matrix and sortable, one click deeper
function riskScreen(M) {
  const e = hasPrices() ? estimateOf(model) : { risks: (model.estimate && model.estimate.risks) || [], total: 0 }, risks = e.risks || [];
  if (!risks.length) return `<h2>Risk</h2><p class="empty">No risks yet. In the assembly: <code>rain : risk ["rain stops the roof", chance : 0.3, cost : [5000, 20000], days : [2, 6], on : roofing, owner : "site lead"]</code></p>`;
  const reg = riskMatrix(e, sched ? sched.days : 0), worthOf = r => (r.saves ? -1 : 1) * r.chance * (r.cost[0] + r.cost[1]) / 2;
  const worth = reg.map(g => { const r = risks[g.n - 1]; return [`${g.n}. ${r.what}`, worthOf(r), `${Math.round(r.chance * 100)}% × ${M(r.cost[0])} to ${M(r.cost[1])}${r.saves ? ", an opportunity" : ""}`, g.n]; }).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const open = risks.filter(r => r.status !== "closed"), spend = risks.reduce((t, r) => t + (r.mitigation && r.status !== "closed" ? r.mitigation.spend || 0 : 0), 0);
  const now = worth.reduce((t, w) => t + w[1], 0), before = risks.reduce((t, r) => t + worthOf(r.before || r), 0), noOwner = open.filter(r => !r.owner).length;
  let out = `<h2>Risk</h2><p class="sub">${risks.length} in the register · ${open.length} open or watched${noOwner ? ` · ${noOwner} with no owner` : ""}</p><div class="tiles">` + goTile(tile("Expected cost, as they stand", M(now), Math.abs(before - now) >= 0.5 ? `${M(before)} before mitigation` : ""), "fold:risk-worth") + goTile(tile("High", String(reg.filter(r => r.now && r.level === "high").length)), "fold:risk-register") + goTile(tile("Medium", String(reg.filter(r => r.now && r.level === "medium").length)), "fold:risk-register") + goTile(tile("Spent treating them", M(spend), spend && before - now > 0 ? `takes ${M(before - now)} off the expected cost` : ""), "fold:risk-register") + `</div>`;
  out += card("Probability and impact", `<div class="bigmatrix">${riskMatrixSVG(reg, 420)}</div>`, "Each risk numbered as in the register: a ring where it was, a dot where it stands now, the dashed line what its mitigation did. Impact is the larger of its dearest cost against the total and its longest delay against the plan. Click a risk for its row in the register.");
  out += fold("What each is worth", hbars(worth, { fmt: M, colour: SERIES[1], drill: "risk" }), "Chance × the middle of its cost; an opportunity runs left of zero, in green. Click one for its row in the register.", { id: "risk-worth" });
  const rows = reg.map(g => { const r = risks[g.n - 1], row = [g.n, r.what, r.status === "closed" ? "closed" : g.level, r.owner || "nobody yet", r.status || "open", r.before && r.before.chance !== r.chance ? `${Math.round(r.before.chance * 100)}% → ${Math.round(r.chance * 100)}%` : `${Math.round(r.chance * 100)}%`, `${r.saves ? "saves " : ""}${M(r.cost[0])} to ${M(r.cost[1])}`, r.days && (r.days[0] || r.days[1]) ? `${r.days[0]} to ${r.days[1]} days` : "", r.on || "", M(worthOf(r)), [r.cause, r.effect].filter(Boolean).join(" → "), r.mitigation ? `${r.mitigation.action}${r.mitigation.spend ? ` (${M(r.mitigation.spend)})` : ""}` : ""];
    row.attrs = `data-n="${g.n}"${r.line ? ` class="go" data-line="${r.line}"` : ""}`; return row; });
  out += fold(`The register (${risks.length})`, table(["#", "Risk", "Level", "Owner", "Status", "Chance", "Cost", "Days", "On", "Worth", "Cause → effect", "Mitigation"], rows, "sortable"), "Highest first. Click a heading to sort by it; click a risk to see it in the code.", { id: "risk-register" });
  return out;
}
// crews as a screen: who is on site week by week as the one chart; each crew day by day against its limit, and what
// they cost, one click deeper (a crew in the table opens its days)
function crewsScreen(M) {
  if (!sched) return `<h2>Crews</h2><p class="empty">Crews come from the schedule: give a package or activity <code>crew : "framers", crew-size : 4</code>.</p>`;
  const crews = [...new Set(sched.rows.filter(p => p.crew).map(p => p.crew))];
  if (!crews.length) return `<h2>Crews</h2><p class="empty">No work in the schedule names a crew yet: add <code>crew : "framers", crew-size : 4</code> to a package.</p>`;
  const per = new Map(crews.map(c => [c, new Map()])), working = d => workdays(d) !== workdays(d - 1);
  for (const p of sched.rows) if (p.crew) for (let d = p.start; d <= p.finish; d++) if (working(d)) per.get(p.crew).set(d, (per.get(p.crew).get(d) || 0) + p.crewSize);
  const weeks = new Map(); for (const [c, m] of per) for (const [d, n] of m) { const wk = d - ((d + 3) % 7); const w = weeks.get(wk) || weeks.set(wk, { at: wk, v: {} }).get(wk); w.v[c] = Math.max(w.v[c] || 0, n); }
  const limits = sched.limits || {}, rates = (model.estimate && model.estimate.crewRates) || {};
  // hours as the estimate counts them: crew size × hours a day × the working days the package spans on the calendar
  const hoursOf = p => p.crewSize * (p.hours || 8) * Math.max(1, workdays(p.finish) - workdays(p.start - 1));
  let allHours = 0, allCost = 0, unrated = 0;
  const stats = crews.map(c => { const m = per.get(c), peak = Math.max(0, ...m.values()), over = [...m.values()].filter(n => limits[c] && n > limits[c]).length, work = sched.rows.filter(p => p.crew === c), hours = work.reduce((t, p) => t + hoursOf(p), 0), cost = rates[c] ? hours * rates[c].rate : null; allHours += hours; if (cost !== null) allCost += cost; else unrated++; return { c, work, peak, over, hours, cost }; });
  const rows = stats.map((s, i) => Object.assign([s.c, s.work.length, s.peak, limits[s.c] || "—", s.over ? { html: `<b style="color:#c62828">${s.over}</b>`, sort: s.over } : 0, Math.round(s.hours).toLocaleString("en-CA"), rates[s.c] ? M(rates[s.c].rate) + "/h" : "no rate", s.cost !== null ? M(s.cost) : ""], { attrs: `class="go" data-crew="crew-${i}" title="Show ${esc(s.c)} day by day"` }));
  const dayPeak = (() => { const all = new Map(); for (const m of per.values()) for (const [d, n] of m) all.set(d, (all.get(d) || 0) + n); let best = [0, null]; for (const [d, n] of all) if (n > best[0]) best = [n, d]; return best; })();
  const long = sched.last - sched.first > 330, anyOver = stats.some(s => s.over);
  let out = `<h2>Crews</h2><p class="sub">${crews.length} crew${crews.length === 1 ? "" : "s"} on ${sched.rows.filter(p => p.crew).length} of ${sched.rows.length} packages</p><div class="tiles">` + tile("Most on site in a day", String(dayPeak[0]), dayPeak[1] !== null ? dayText(dayPeak[1]) : "") + goTile(tile("Person-hours", Math.round(allHours).toLocaleString("en-CA"), "by crew →"), "fold:crews-table") + (allCost ? goTile(tile("Crew cost", tileMoney(allCost, (model.estimate && model.estimate.currency) || ""), unrated ? `${unrated} crew${unrated === 1 ? " has" : "s have"} no rate yet` : "at each crew's hourly rate", M(allCost)), "fold:crews-table") : "") + goTile(tile("Over their limit", String(stats.filter(s => s.over).length), anyOver ? `${stats.reduce((t, s) => t + s.over, 0)} crew-days over in all` : "no crew is over"), "fold:crews-days") + `</div>`;
  out += card("On site, week by week", keyChart(stacked([...weeks.values()].sort((a, b) => a.at - b.at), crews, { W: keyW(), periodLabel: d => dayText(d, long), limits })), "The most of each crew on site on any day of the week, stacked: the top of a bar can be more than were there on one day.");
  if (anyOver) out += `<div class="bar2"><button class="main" data-act="level">Level the crews</button><span class="snote">moves activities to the first days their crew has room, as not-before dates; Ctrl+Z puts them back</span></div>`;
  out += fold(`The crews (${crews.length})`, table(["Crew", "Packages", "Peak", "Limit", "Days over", "Person-hours", "Rate", "Cost"], rows, "sortable"), "Click a heading to sort by it, a crew for its days against its limit.", { id: "crews-table" });
  out += fold("Each crew, day by day", stats.map((s, i) => { const days = [...per.get(s.c)].sort((a, b) => a[0] - b[0]); return `<div id="crew-${i}"><h4 class="snote"><b>${esc(s.c)}</b> · at most ${s.peak}${limits[s.c] ? ` · limit ${limits[s.c]}${s.over ? ` · ${s.over} day${s.over === 1 ? "" : "s"} over, in red` : ""}` : ""}</h4>${crewLine(days, { limit: limits[s.c] || null, name: s.c })}</div>`; }).join(""), anyOver ? "Days over a crew's limit in red." : "", { id: "crews-days", open: anyOver });
  return out;
}
// opening what was clicked: a folded section (opened and brought into view), a screen, a row picked out
function openFold(id, row = null) {
  const f = document.getElementById(id); if (!f) return null; f.open = true;
  const at = row ? f.querySelector(row) : f; if (row && at) { for (const r of f.querySelectorAll("tr.hit")) r.classList.remove("hit"); at.classList.add("hit"); }
  (at || f).scrollIntoView({ block: row ? "center" : "start", behavior: "smooth" }); return at;
}
function drillGo(el) {
  const t = el.closest("[data-go]"), g = el.closest("g.drill"), m = el.closest(".riskmatrix [data-n]"), crew = el.closest("tr[data-crew]"), comp = el.closest("[data-comp]"), line = el.closest("[data-line]");
  if (el.closest("[data-undrill]")) { screenDrill[screen] = null; renderScreen(); return true; }
  if (t) { const [k, v] = t.dataset.go.split(":"); if (k === "screen") setScreen(v); else openFold(v); return true; }
  if (g && g.dataset.drill === "risk") { openFold("risk-register", `tr[data-n="${g.dataset.key}"]`); return true; }
  if (g) { screenDrill[screen] = { kind: g.dataset.drill, key: g.dataset.key }; renderScreen(); $("#screenPane").scrollTo({ top: 0, behavior: "smooth" }); return true; }
  if (m && screen === "risk") { openFold("risk-register", `tr[data-n="${m.dataset.n}"]`); return true; }
  if (crew) { openFold("crews-days"); const c = document.getElementById(crew.dataset.crew); if (c) c.scrollIntoView({ block: "center", behavior: "smooth" }); return true; }
  if (comp) { const name = comp.dataset.comp; setScreen("work"); setTimeout(() => selectByName(name), 120); return true; }
  if (line && !el.closest("th") && ["estimate", "risk"].includes(screen)) { const n = +line.dataset.line; setScreen("code"); setTimeout(() => editor.goLine(n), 80); return true; }
  return false;
}
$("#screenPane").addEventListener("click", e => { if (["estimate", "montecarlo", "risk", "crews"].includes(screen)) drillGo(e.target); });
$("#screenPane").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && ["estimate", "montecarlo", "risk", "crews"].includes(screen) && e.target.matches("[data-go], g.drill")) { e.preventDefault(); drillGo(e.target); } });
// clashes as a screen: run the test, the clashes grouped, each with its status, a click takes you to it in the model
function clashesScreen() {
  if (!model.assembly) return `<h2>Clashes</h2><p class="empty">Clashes are between the components of an assembly.</p>`;
  const list = clashLast || [], open = list.filter(h => h.status !== "approved"), groups = new Map();
  for (const h of list) { const g = [model.parts[h.a.partIndex].name, model.parts[h.b.partIndex].name].sort().join(" × "); groups.set(g, (groups.get(g) || 0) + 1); }
  let out = `<h2>Clashes</h2><p class="sub">${view.bodies.length.toLocaleString("en-US")} components${clashLast ? ` · last run: ${open.length} open, ${list.length - open.length} approved` : " · not run yet"}</p><div class="bar2"><button class="main" data-act="clash">Run the clash test</button><span class="snote">every pair whose boxes meet, intersected for real; approved clashes (approve-clash in the code) stay approved</span></div>`;
  if (!clashLast) return out;
  out += `<div class="tiles">${tile("Open", String(open.length))}${tile("New", String(list.filter(h => h.status === "new").length))}${tile("Approved", String(list.length - open.length))}</div>`;
  if (groups.size) out += card("By the parts that meet", hbars([...groups].sort((a, b) => b[1] - a[1]).slice(0, 12), { fmt: v => String(v), colour: SERIES[7] }));
  out += card("Every clash", list.length ? `<table class="stable"><thead><tr><th>Status</th><th>Between</th><th>Overlap</th><th>Why (approved)</th></tr></thead><tbody>${list.slice().sort((a, b) => b.v - a.v).map(h => `<tr class="go" data-clash="${esc(h.key)}"><td>${esc(h.status)}</td><td>${esc(h.key)}</td><td class="n">${fmt(h.v / 1000, 1)} cm³</td><td>${esc(((model.assembly.approved || []).find(x => [x.a, x.b].includes(h.a.comp.name) && [x.a, x.b].includes(h.b.comp.name)) || {}).why || "")}</td></tr>`).join("")}</tbody></table>` : `<p class="empty">No clashes.</p>`);
  return out;
}
// ---- TaskIAP: plan it together. The schedule goes to TaskIAP Interactive Planning (plan.html) as a packet in its link; the
// room's changes come back through this browser's storage (same site), and are shown before they are written in
// the packet: the schedule, plus what the room shows on its cards (the components each piece installs, its cost and
// risks), the phase the project is at, and a picture of the model
function planPacket() {
  if (!sched) return null;
  const p = packetOf(sched, { title: doc.id === "compound" ? "Riverside Tower site offices" : doc.title, doc: doc.id,   // (the site offices go by their TaskIAP project's name everywhere)
     code: editor.code, rates: (model.estimate && model.estimate.crewRates) || {}, authorities: model.authorities || [] });
  const costs = hasPrices() ? packageCosts() : new Map(), risks = (model.estimate && model.estimate.risks) || [], rows = new Map(sched.rows.map(r => [r.name, r]));
  for (const a of p.acts) { const r = rows.get(a.n); a.ins = r && r.installs ? r.installs.slice(0, 400) : []; const c = costs.get(a.n); if (c) a.cost = Math.round(c);
    const rk = risks.filter(k => k.on === a.n).map(k => ({ what: k.what, chance: Math.round((k.chance || 0) * 100) / 100, owner: k.owner || null })); if (rk.length) a.risks = rk; }
  try { const R = accountNow(); p.phase = (R.stages[R.at] || {}).id || "Closeout"; } catch (e) {}
  const ss = model.sessions || []; if (ss.length) p.lastSession = { room: ss[ss.length - 1].room, day: ss[ss.length - 1].day };
  try { const src = view.renderer.domElement, k = Math.min(1, 480 / src.width), c = document.createElement("canvas"); c.width = Math.round(src.width * k); c.height = Math.round(src.height * k); const g = c.getContext("2d"); paintBackdrop(g, c.width, c.height, view.look.backdrop); view.render(); g.drawImage(src, 0, 0, c.width, c.height); p.image = c.toDataURL("image/jpeg", 0.72); } catch (e) {}
  return p;
}
// the room opens on the same site, so the packet goes through this browser's storage (no long link, room for the picture)
async function openPlanRoom() {
  if(harbour){location.assign("../2/apps/iap-room.html?project=harbour-island");return}
  if (tkProject()) { const { openRoom } = await import("../workspace/planroom.js"); if (await openRoom(tkProject())) { toast("TaskIAP Interactive Planning is open on TaskIAP's schedule"); return; } }
  const w = window.open("", "taskiap-plan"), p = planPacket();
  if (!p) { if (w) w.close(); toast("Planning together needs a schedule: activities with durations and what they wait for (QuickStart writes one)"); return; }
  const id = Date.now().toString(36);
  for (const k of Object.keys(localStorage)) if (k.startsWith("taskiap.packet.")) localStorage.removeItem(k);   // only the newest waits to be opened (and the old ones' room is free for it)
  // a big model's packet can be more than the browser keeps: then it goes without its picture, and is said so if even
  // that does not fit, rather than the room opening on nothing
  store.set("taskiap.packet." + id, p);
  if (localStorage.getItem("taskiap.packet." + id) === null && p.image) { p.image = null; store.set("taskiap.packet." + id, p); }
  if (localStorage.getItem("taskiap.packet." + id) === null) { if (w) w.close(); toast("The schedule is too big to hand to TaskIAP Interactive Planning in this browser's storage: clear some saved models and try again"); return; }
  store.set("taskiap.plan.last", { ...p, image: null });
  const url = "plan.html#pk=" + id; if (w) { w.location.href = url; toast("TaskIAP Interactive Planning is open in a new tab: put it on the big screen, and the phones join it"); } else location.href = url;
}
// the room asks to see a piece of work in the model: its components lit and the view on them
function planFocus() {
  const f = store.get("pide.focus", null); if (!f || f.doc !== doc.id || Date.now() - f.at > 15000) return; store.set("pide.focus", null);
  if (!["work", "model"].includes(screen)) setScreen("model");
  setTimeout(() => { view.clearHighlight(); const keys = (f.names || []).map(n => "c:" + n).filter(k => view.bodies.some(b => b.key === k)); xrayKeys.clear(); if (keys.length) { const mine = new Set(keys); for (const b of view.bodies) if (!mine.has(b.key)) xrayKeys.add(b.key); } applyVis(); for (const k of keys) view.tintBody(k, 0xf2a600); if (keys.length) view.zoomToKeys(keys);
    toast(keys.length ? `${f.n}: the ${keys.length} component${keys.length === 1 ? "" : "s"} it installs, the rest see-through (X-ray: Ctrl+K, or open the model again)` : `${f.n} installs nothing in the model`); }, 200);   // the rest see-through, so the work shows
}
// what came back from the room: each change listed, then written in (one undo step)
function planBackPending() { const r = store.get("pide.planback", null); return r && r.doc === doc.id ? r : null; }
function planBackOffer() {
  const r = planBackPending(); if (!r || $("#planBack")) return;
  const p = store.get("taskiap.plan.last", null); if (!p || p.doc !== doc.id) return;
  const { changes } = planApplyBack(editor.code, r, p); if (!changes.length) { store.set("pide.planback", null); return; }
  const box = document.createElement("div"); box.id = "planBack"; box.setAttribute("role", "dialog"); box.setAttribute("aria-labelledby", "pbHead");
  const drift = r.hash && p.hash && hashOf(editor.code) !== p.hash, rates = (model.estimate && model.estimate.crewRates) || {}, signs = [];
  for (const [n, a] of Object.entries(r.acts || {})) { const o = p.acts.find(x => x.n === n); if (!o || a.crewSize == null || !o.c || !rates[o.c]) continue; const extra = (a.crewSize * (a.days ?? o.d) - o.k * o.d) * 8 * rates[o.c].rate; if (extra <= 0) continue;
    const who = signer(model, o.o, extra); if (who.who !== o.o) signs.push(`${n}: ${money(extra, (model.estimate || {}).currency || "$")} more crew time, needs approval from ${who.who || "above every limit set"}`); }
  box.innerHTML = `<h3 id="pbHead">From TaskIAP Interactive Planning: ${changes.length} change${changes.length === 1 ? "" : "s"}</h3>${drift ? `<p class="warnline">The model has changed since the room opened. The changes are matched by the work's name, so check them.</p>` : ""}${signs.map(t => `<p class="warnline">${esc(t)}</p>`).join("")}<p class="muted">${esc(r.room || "")} · ${r.players ? r.players + (r.players === 1 ? " person · " : " people · ") : ""}${esc(r.when || "")}</p><ul>${changes.slice(0, 40).map(c => `<li><b>${esc(c.name)}</b> ${esc(c.what)}: ${c.from !== "" ? `${esc(String(c.from))} → ` : ""}${esc(String(c.to))}</li>`).join("")}</ul>${changes.length > 40 ? `<p class="muted">and ${changes.length - 40} more</p>` : ""}<div class="row"><button class="main" id="pbApply">Write them into the model</button><button id="pbLater">Not now</button><button id="pbDrop">Throw them away</button></div>`;
  document.body.appendChild(box);
  $("#pbApply").onclick = () => { const before = sched ? forecast(sched, 2000, 1) : null, out = planApplyBack(editor.code, r, p); undoPoint("TaskIAP Interactive Planning"); editor.setCode(out.code); store.set("pide.code." + doc.id, editor.code); rebuild(); store.set("pide.planback", null); store.set("pide.planlive", null); box.remove(); $("#planLive") && $("#planLive").remove(); traceNow(`TaskIAP Interactive Planning: ${out.changes.length} changes`);
    const after = sched ? forecast(sched, 2000, 1) : null, moved = before && after ? ` The forecast: P50 ${dayText(before.p50, false)} → ${dayText(after.p50, false)}, P80 ${dayText(before.p80, false)} → ${dayText(after.p80, false)}.` : "";
    const log = store.get("pide.planlog." + doc.id, []); log.push({ when: r.when, room: r.room, changes: out.changes.length, p80: after && after.p80, was: before && before.p80 }); store.set("pide.planlog." + doc.id, log.slice(-20));
    toast(`TaskIAP Interactive Planning's schedule is in the model: ${out.changes.length} change${out.changes.length === 1 ? "" : "s"}.${moved} Ctrl+Z takes them out`); };
  $("#pbLater").onclick = () => box.remove(); $("#pbDrop").onclick = () => { store.set("pide.planback", null); box.remove(); };
  // the room's schedule is the project's schedule: written in at once (Ctrl+Z takes it out), unless the model changed
  // while the room was planning, when a person looks first
  if (!drift) { $("#pbApply").onclick(); if (!box.isConnected) document.body.appendChild(box); box.querySelector("#pbHead").textContent = `TaskIAP Interactive Planning's schedule is in the model: ${changes.length} change${changes.length === 1 ? "" : "s"}`;
    $("#pbApply").textContent = "OK"; $("#pbApply").onclick = () => box.remove(); $("#pbLater").textContent = "Undo"; $("#pbLater").onclick = () => { stepUndo(true); box.remove(); toast("TaskIAP Interactive Planning's changes are taken out; they wait if you want them again"); }; $("#pbDrop").hidden = true; }
  // from the keyboard: it takes the focus on its first button, and Esc is Not now (the changes wait, as they do then)
  box.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); box.remove(); } });
  $("#pbApply").focus({ preventScroll: true });
}
addEventListener("storage", e => { if (e.key === "pide.planback") planBackOffer(); if (e.key === "pide.planlive") planLive(); if (e.key === "pide.focus") planFocus(); });
// while the room is on, a pill says how many changes it has made so far; it opens them early if wanted
function planLive() {
  const r = store.get("pide.planlive", null), p = store.get("taskiap.plan.last", null); let pill = $("#planLive");
  if (!r || r.doc !== doc.id || !p || p.doc !== doc.id) { if (pill) pill.remove(); return; }
  const n = planApplyBack(editor.code, r, p).changes.length;
  if (!pill) { pill = document.createElement("button"); pill.id = "planLive"; document.body.appendChild(pill); pill.onclick = () => { store.set("pide.planback", { ...r, live: false }); planBackOffer(); }; }
  pill.textContent = `${r.room} is planning · ${n} change${n === 1 ? "" : "s"} so far${r.round ? " · " + r.round : ""}`; pill.title = "Live from TaskIAP Interactive Planning: click to see them and write them in now";
}
addEventListener("focus", () => setTimeout(planBackOffer, 200));
// ---- GIS and BIM. Every component as a building element (bim.js), and the model on the Earth (gis.js)
// The Site, BIM, Requirements and Owners screens open on a few tiles and a picture or two; the tables are a click
// deeper. A drill is a section shut until asked for, its title and a few words of what it holds always showing; a
// tile that has detail behind it opens its drill (click, or Enter).
const drill = (id, title, summary, body, note = "", open = false) => `<details class="scard drill" data-drill-id="${id}"${open ? " open" : ""}><summary><h3>${esc(title)}</h3>${summary ? `<span class="snote">${esc(summary)}</span>` : ""}</summary>${note ? `<p class="snote">${esc(note)}</p>` : ""}${body}</details>`;
const drillTile = (id, ...args) => tile(...args).replace('<div class="tile"', `<div class="tile" role="button" tabindex="0" data-drill="${id}" title="Show the detail"`);
function openDrill(id) { const d = $(`#screenPane details[data-drill-id="${CSS.escape(id)}"]`); if (!d) return; d.open = true; d.scrollIntoView({ block: "start", behavior: "smooth" }); d.querySelector("summary").focus({ preventScroll: true }); }
$("#screenPane").addEventListener("click", e => { const t = e.target.closest("[data-drill]"); if (t) openDrill(t.dataset.drill); });
$("#screenPane").addEventListener("keydown", e => { if (e.key !== "Enter" && e.key !== " ") return; const t = e.target.closest("[data-drill]"); if (t) { e.preventDefault(); openDrill(t.dataset.drill); } });
const elBox = name => { const b = view.boxOf("c:" + name); return b && !b.isEmpty() ? { min: b.min.toArray(), max: b.max.toArray() } : null; };
const elementsNow = () => elementsOf(model, elBox, (model.assembly && model.assembly.packages) || []);
// each element's plan footprint in model millimetres: [x0, z0, x1, z1], with its bottom and height
const footprints = els => els.map(e => ({ name: e.name, rect: [e.box.min[0], e.box.min[2], e.box.max[0], e.box.max[2]], base: e.box.min[1], height: e.box.max[1] - e.box.min[1], props: { part: e.part, kind: e.kind, tag: e.tag, ifc: e.ifc, uniformat: e.uniformat, storey: e.storey, package: e.package } }));
// the lot, the setback and the footprints: which components keep inside it, and by how much
function siteFit(els) {
  const a = anchorOf(), b = model.boundary; if (!a || !b) return null;
  // what stands on the ground and is built: site works and temporary works (UniFormat G and Z: a fence on the lot
  // line, a power line, a crane) aren't buildings, and a setback or the site's coverage isn't about them
  const poly = lotLocal(a, b.corners), fp = footprints(els), works = fp.filter(f => /^[GZ]/.test(f.props.uniformat || "")), on = fp.filter(f => f.base < 300 && !works.includes(f));
  const rows = on.map(f => ({ name: f.name, gap: clearance(f.rect, poly) }));
  return { poly, lot: polygonArea(poly) / 1e6, covered: coveredArea(on.map(f => f.rect)) / 1e6, rows, short: rows.filter(r => r.gap < b.setback), outside: rows.filter(r => r.gap < 0), setback: b.setback, inset: b.setback > 0 ? insetPolygon(poly, b.setback) : null, above: fp.length - on.length - works.length, works: works.length };
}
// which way plan north points, said as a bearing either side of true north (a turn of 340 is 20° west)
const turnWords = t => { t = ((t || 0) % 360 + 360) % 360; return t ? `plan north is turned ${fmt(t <= 180 ? t : 360 - t, 1)}° ${t <= 180 ? "east" : "west"} of true north` : "plan north is true north"; };
function siteScreen(M) {
  const a = anchorOf();
  if (!a) return `<h2>Site</h2><p class="empty">The model isn't anchored on the Earth yet. Add <code>location : anchor [43.46, -80.52, turn : 15]</code> (latitude, longitude, and the bearing plan north points to), or use Site in the View menu to anchor it on a map.</p>`;
  const els = model.assembly ? elementsNow() : [], u = gridOf(a), fit = siteFit(els), wb = wholeBox(), tall = wb ? (wb.max[1] - Math.max(0, wb.min[1])) / 1000 : 0;
  let out = `<h2>Site</h2><p class="sub">${dms(a.latitude)}, ${dms(a.longitude, "E", "W")} · ${turnWords(a.turn)}</p><div class="tiles">` +
    drillTile("corners", "Latitude, longitude", `${Math.abs(a.latitude).toFixed(5)}° ${a.latitude < 0 ? "S" : "N"}`, `${Math.abs(a.longitude).toFixed(5)}° ${a.longitude < 0 ? "W" : "E"}`) + drillTile("corners", `UTM zone ${u.zone}${u.north ? "N" : "S"}`, `${Math.round(u.easting).toLocaleString("en-CA")} E`, `${Math.round(u.northing).toLocaleString("en-CA")} N · EPSG:${u.epsg}`) +
    // grid north is true north only on the zone's central meridian: how far apart they are here, as a survey says it
    drillTile("corners", "Grid north", Math.abs(u.convergence) < 0.005 ? "true north" : `${fmt(Math.abs(u.convergence), 2)}° ${u.convergence > 0 ? "east" : "west"}`, `of true north · scale factor ${u.scale.toFixed(5)}`) +
    (wb ? drillTile("corners", "Extent on the ground", `${fmt((wb.max[0] - wb.min[0]) / 1000, 1)} × ${fmt((wb.max[2] - wb.min[2]) / 1000, 1)} m`, `${fmt(tall, 1)} m high`) : "") +
    (fit ? drillTile(model.boundary ? "edges" : "setback", "Lot", `${Math.round(fit.lot).toLocaleString("en-CA")} m²`, `${fmt(fit.lot / 10000, 3)} ha`) + drillTile("setback", "Site coverage", fit.lot > 0 ? `${(fit.covered / fit.lot * 100).toFixed(1)}%` : "—", `${Math.round(fit.covered).toLocaleString("en-CA")} m² built on`) +
      drillTile("setback", "Setback", fit.outside.length ? `${fit.outside.length} outside the lot` : fit.short.length ? `${fit.short.length} too close` : "kept", fit.short.length ? fit.short.slice(0, 3).map(r => r.name).join(", ") + (fit.short.length > 3 ? "…" : "") : `${fmt(fit.setback / 1000, 1)} m from every edge`) : "") + `</div><div class="grid2">`;
  // the plan, true north up: the lot, and every footprint (red where it comes inside the setback)
  const short = new Set(fit ? fit.short.map(r => r.name) : []), shapes = [];
  if (fit) shapes.push({ pts: fit.poly.map(([x, z]) => trueEN(a, x, z)), fill: "#00b89414", stroke: "#008a17", width: 1.5, dash: "6 4", title: `the lot, ${Math.round(fit.lot)} m²` });
  if (fit && fit.inset) shapes.push({ pts: fit.inset.map(([x, z]) => trueEN(a, x, z)), fill: "none", stroke: "#c77700", width: 1.5, dash: "2 3", title: `the setback line, ${fmt(fit.setback / 1000, 1)} m in from the edges` });
  for (const f of footprints(els)) { const r = f.rect; shapes.push({ pts: [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]].map(([x, z]) => trueEN(a, x, z)), fill: short.has(f.name) ? "#ec464766" : "#257de033", stroke: short.has(f.name) ? "#ec4647" : "#257de0", title: `${f.name}${short.has(f.name) ? ": inside the setback" : ""}` }); }
  if (shapes.length) out += card("The plan, north up", planSVG(shapes, { marks: [{ at: [0, 0], label: "anchor" }] }).replace('role="img"', `role="img" aria-label="${esc(`The plan, north up: ${fit ? `the lot of ${Math.round(fit.lot)} m² and ` : ""}${shapes.length - (fit ? 1 + !!fit.inset : 0)} footprints${short.size ? `, ${short.size} inside the setback` : ""}`)}"`), fit ? `The lot dashed in green${fit.inset ? `, the setback line dotted ${fmt(fit.setback / 1000, 1)} m inside it` : ""}; footprints in blue, red where one comes within ${fmt(fit.setback / 1000, 1)} m of an edge.` : "Each component's footprint, turned so true north is up. Give it a lot with site-boundary to check setbacks.");
  // the sun over the year: its height through the day at the solstices and equinox, and the chosen day
  const doy = dayOfYear(gis.date), path = d => sunPath(a.latitude, d).map(p => [p.hour, p.up]);
  const sd = (m, d) => fdate(new Date(Date.UTC(gis.date.getUTCFullYear(), m, d)));   // the solstices and equinoxes in the site's year
  out += card("The sun through the day", lineChart([{ name: sd(5, 21), colour: SERIES[1], points: path(172) }, { name: `${sd(2, 20)}, ${sd(8, 22)}`, colour: SERIES[2], points: path(79) }, { name: sd(11, 21), colour: SERIES[0], points: path(355) }, ...(doy !== 172 && doy !== 355 && doy !== 79 ? [{ name: fdate(gis.date), colour: SERIES[6], dash: "5 3", points: path(doy) }] : [])],
    { xlo: 4, xhi: 20, ylo: 0, xticks: [6, 9, 12, 15, 18], xfmt: h => hoursText(h), yfmt: v => Math.round(v) + "°" }), "Height of the sun above the horizon by solar time. The dot is noon, the highest it gets.");
  const days = [[sd(11, 21), 355], [sd(2, 20), 79], [sd(5, 21), 172], [sd(8, 22), 265]];
  out += `</div>` + drill("daylight", "Daylight and shadows", "sunrise, sunset and the tallest point's shadow at the solstices and equinoxes", table(["Day", "Sunrise", "Sunset", "Daylight", "Sun at noon", "Shadow of the tallest at 9:00", "at noon", "at 15:00"], days.map(([n, d]) => { const l = daylight(a.latitude, d), sh = h => { const v = shadowOf(tall, sunAt(a.latitude, d, h).up); return v === null ? "sun down" : fmt(v, 1) + " m"; };
    return [n, l.always ? "—" : hoursText(l.rise), l.always ? "—" : hoursText(l.set), `${hoursText(l.hours)} h`, `${Math.round(l.noon)}°`, sh(9), sh(12), sh(15)]; })), `Solar time. The tallest point of the model is ${fmt(tall, 1)} m above the ground; its shadow on level ground.`);
  if (wb) { const cs = [["south-west", [wb.min[0], wb.max[2]]], ["south-east", [wb.max[0], wb.max[2]]], ["north-east", [wb.max[0], wb.min[2]]], ["north-west", [wb.min[0], wb.min[2]]]];
    out += drill("corners", "The model's corners on the Earth", "latitude, longitude and UTM of each plan corner", table(["Plan corner", "Latitude", "Longitude", "UTM easting", "UTM northing", "From the anchor"], cs.map(([n, [x, z]]) => { const g = geoOf(a, x, z), uu = utmOf(g[0], g[1], u.zone); return [`plan ${n}`, g[0].toFixed(6), g[1].toFixed(6), uu.easting.toFixed(2), uu.northing.toFixed(2), `${fmt(metresBetween([a.latitude, a.longitude], g), 1)} m`]; })), `Read off the anchor: a flat frame about it, right to centimetres across a few kilometres. Eastings and northings on the anchor's zone, ${u.zone}${u.north ? "N" : "S"}, even where a corner strays over into the next.`); }
  if (fit && fit.rows.length) out += drill("setback", "Against the setback", fit.outside.length ? `${fit.outside.length} outside the lot` : fit.short.length ? `${fit.short.length} too close: ${fit.short.slice(0, 3).map(r => r.name).join(", ")}` : `all ${fit.rows.length} kept ${fmt(fit.setback / 1000, 1)} m in`, table(["Component", "Nearest edge", "Setback", ""], fit.rows.sort((p, q) => p.gap - q.gap).slice(0, 20).map(r => [r.name, r.gap < 0 ? `${fmt(-r.gap / 1000, 2)} m outside` : `${fmt(r.gap / 1000, 2)} m`, `${fmt(fit.setback / 1000, 1)} m`, { html: r.gap < 0 ? "<b>outside the lot</b>" : r.gap < fit.setback ? `<b>too close</b> by ${esc(fmt((fit.setback - r.gap) / 1000, 2))} m` : "kept" }])),
    `The ${Math.min(20, fit.rows.length) === fit.rows.length ? fit.rows.length : "twenty"} nearest the edge of the lot, of what is built on the ground${fit.above || fit.works ? `; ${[fit.above ? `${fit.above} higher up (on another, or on a stand)` : "", fit.works ? `${fit.works} site or temporary works (fences, services, cranes)` : ""].filter(Boolean).join(" and ")} aren't held to it` : ""}.`);
  // the lot as a survey gives it: each edge's bearing from true north and its length, corner to corner
  if (model.boundary) { const north = { ...a, turn: 0 }, cs = model.boundary.corners.map(([la, lo]) => localOf(north, la, lo)), ed = cs.map((p, i) => { const q = cs[(i + 1) % cs.length], e = (q[0] - p[0]) / 1000, n = (p[1] - q[1]) / 1000, b = (Math.atan2(e, n) / Math.PI * 180 + 360) % 360; return { edge: `${i + 1} to ${(i + 1) % cs.length + 1}`, b, m: Math.hypot(e, n) }; });
    out += drill("edges", "The lot's edges", `${ed.length} edges, ${fmt(ed.reduce((t, x) => t + x.m, 0), 1)} m round`, table(["Edge", "Bearing", "Runs", "Length"], ed.map(x => [x.edge, `${fmt(x.b, 2)}°`, compass(x.b), `${fmt(x.m, 2)} m`])), `Corner to corner in the order written, bearings from true north: ${ed.length} edges, ${fmt(ed.reduce((t, x) => t + x.m, 0), 1)} m round.`); }
  out += `<div class="bar2"><button class="main" data-act="geojson">GeoJSON of the footprints</button><button data-act="kml">KML for Google Earth</button><button data-act="ifc">IFC4, placed on the survey grid</button><button data-act="map">The map under the model</button></div>`;
  return out;
}
function bimScreen(M) {
  if (!model.assembly) return `<h2>BIM</h2><p class="empty">BIM is about the components of an assembly: put the parts in one to see them as building elements.</p>`;
  const els = elementsNow();
  if (!els.length) return `<h2>BIM</h2><p class="empty">The assembly has no components drawn yet: add a part to it (<code>floor : add slab</code>) and each component becomes a building element here.</p>`;
  const checks = bimChecks(els, model), count = (key, list = els) => { const m = new Map(); for (const e of list) m.set(e[key] || "none", (m.get(e[key] || "none") || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
  const classified = els.filter(e => e.from !== "nothing").length, lods = count("lod").sort((a, b) => a[0] - b[0]), warn = checks.filter(c => c.level === "warn");
  let out = `<h2>BIM</h2><p class="sub">${els.length.toLocaleString("en-US")} elements · ${(model.storeys || []).length || 1} storey${(model.storeys || []).length > 1 ? "s" : ""} · classified by IFC4 class and UniFormat II</p><div class="tiles">` +
    drillTile("classes", "Elements", els.length.toLocaleString("en-US"), `${count("ifc").length} IFC classes`) + drillTile("uniformat", "Classified", `${Math.round(classified / Math.max(1, els.length) * 100)}%`, `${els.length - classified} go out as proxies`) + drillTile("handover", "Tagged", String(els.filter(e => e.tag).length), (n => n ? `${n} of ${els.filter(e => EQUIPMENT.test(e.ifc)).length} equipment untagged` : "all equipment tagged")(els.filter(e => EQUIPMENT.test(e.ifc) && !e.tag).length)) +
    drillTile("lod", "Level of development", String((lods.slice().sort((a, b) => b[1] - a[1])[0] || ["—"])[0]), lods.map(([l, n]) => `${n} at ${l}`).join(" · ")) + drillTile("handover", "To fix before handover", String(warn.reduce((t, c) => t + c.names.length, 0)), warn.length ? `${warn.length} kind${warn.length === 1 ? "" : "s"} of problem` : "nothing to fix") + `</div><div class="grid2">`;
  // the two pictures: what the elements go out as, and where they stand
  out += card("By IFC class", hbars(count("ifc").slice(0, 14), { fmt: v => String(v) }), "What each element goes out as. Its elements are under Elements by class.");
  out += card("By storey", hbars(count("storey").map(([k, v]) => [k === "none" ? "one storey (none set)" : k, v]), { fmt: v => String(v), colour: SERIES[2] }), (model.storeys || []).length ? (model.storeys || []).map(s => `${s.title} at ${fmt(s.elevation / 1000, 2)} m`).join(" · ") : "Add storeys with storey [\"Level 2\", 4200].");
  out += `</div>`;
  const notes = checks.filter(c => c.level !== "warn");
  out += drill("handover", "Before handover", warn.length ? `${warn.reduce((t, c) => t + c.names.length, 0)} to fix, ${notes.length} note${notes.length === 1 ? "" : "s"}` : `nothing to fix${notes.length ? `, ${notes.length} note${notes.length === 1 ? "" : "s"}` : ""}`, checks.length ? `<div class="checks">${checks.map(c => `<p class="${c.level}"><b>${c.level === "warn" ? "Fix" : "Note"}</b> ${esc(c.text)}${c.names.length ? ` <span class="muted">(${c.names.length}): ${esc(c.names.slice(0, 8).join(", "))}${c.names.length > 8 ? "…" : ""}</span>` : ""}</p>`).join("")}</div>` : `<p>Nothing to fix.</p>`);
  out += drill("uniformat", "By UniFormat II", `${count("uniformat").length} codes`, hbars(count("uniformat").slice(0, 14).map(([k, v]) => [k === "none" ? "not classified" : `${k} ${(els.find(e => e.uniformat === k) || {}).title || ""}`, v]), { fmt: v => String(v), colour: SERIES[1] }));
  out += drill("lod", "Level of development", lods.map(([l, n]) => `${n} at LOD ${l}`).join(" · "), hbars(lods.map(([l, n]) => [`LOD ${l}`, n]), { fmt: v => String(v), colour: SERIES[6] }), "100 a shape only · 200 says what it is · 300 and priced or specified · 350 and installed by a package, tagged or connected · 400 a library product");
  // every element, a class at a time: the class first, its elements one click deeper
  out += drill("classes", "Elements by class", `${els.length.toLocaleString("en-CA")} elements in ${count("ifc").length} classes`, count("ifc").map(([cls, n]) => { const of = els.filter(e => e.ifc === cls);
    return drill("class-" + cls, cls, `${n} element${n === 1 ? "" : "s"}${of.some(e => !e.tag && EQUIPMENT.test(e.ifc)) ? " · untagged equipment" : ""}`, table(["Element", "Part", "UniFormat", "Storey", "Tag", "LOD", "Package"], of.slice(0, 400).map(e => [e.name, e.part, e.uniformat ? `${e.uniformat} ${e.title}` : "—", e.storey || "—", e.tag || "", e.lod, e.package || "—"])), of.length > 400 ? `The first 400 of ${of.length}; the IFC and COBie files have them all.` : ""); }).join(""));
  out += `<div class="bar2"><button class="main" data-act="ifc">IFC4 with the real geometry</button><button data-act="cobie">COBie sheets (CSV)</button><button data-act="issues">Issues for coordination (BCF-style)</button></div>`;
  return out;
}
// ---- owners: phase gates checked against the model, an owner for each item, approval limits, actions (accountability.js)
const todayDay = todayNum;
function accountNow() {
  const e = hasPrices() ? estimateOf(model) : null, sp = e ? costSpread(e, 1000) : null, log = store.get("pide.planlog." + doc.id, []), ppcHist = store.get("taskiap.ppc." + doc.id, []);
  const els = model.assembly ? elementsNow() : [], untagged = els.filter(x => EQUIPMENT.test(x.ifc) && !x.tag).length;   // the same equipment the BIM checks ask a tag of
  const ss = model.sessions || [], withPpc = ss.filter(x => x.ppc != null);   // the model's own planning-session records first
  return readiness({ model, sched, estimate: e, spread: sp, planned: ss.length > 0 || log.length > 0 || ppcHist.length > 0, ppc: withPpc.length ? withPpc[withPpc.length - 1].ppc : ppcHist.length ? ppcHist[ppcHist.length - 1].ppc : null, today: todayDay(), checks: model.checks, bim: { untagged }, reqs: reqRows });
}
// a day on the Owners screen: with its year when it isn't this one, so a date next spring can't be read as last spring
// words for a screen reader only: the ticks and rings say met and not yet to the eye
const SR_ONLY = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap";
const ownDay = d => dayText(d, new Date(d * 864e5).getUTCFullYear() !== new Date().getUTCFullYear());
function ownersScreen(M) {
  const R = accountNow(), pc = sched ? packageCosts() : new Map(), auth = authorityChecks(model, sched, n => pc.get(n) || 0), over = auth.filter(a => a.over), today = todayDay();
  // overdue first (the longest overdue at the top), then open by due date, then done
  const late = a => !a.done && a.due != null && a.due < today, acts = (model.actions || []).slice().sort((a, b) => (a.done - b.done) || (late(b) - late(a)) || ((a.due ?? 1e9) - (b.due ?? 1e9))), at = R.stages[Math.min(R.at, R.stages.length - 1)];
  const empty = !R.own.items.length && !auth.length && !acts.length && !(model.decisions || []).length && !(model.authorities || []).length;
  let out = `<h2>Owners</h2><p class="sub">${R.at >= R.stages.length ? "All phases approved." : `Phase: ${esc(at.id)}, ${at.criteria.filter(c => c.ok).length} of ${at.criteria.length} of its criteria met`}</p>` +
    (empty ? `<p class="empty">Nothing in this model has an owner yet. Give each activity one (<code>owner : "site lead"</code>), say who may approve how much (<code>pm : authority ["project manager", 250000, above : "sponsor"]</code>), and write what has to be done (<code>fix-it : action-item ["what", owner : "site lead", due : 2027-04-09]</code>).</p>` : "") + `<div class="tiles">` +
    drillTile("noowner", "No owner", String(R.own.missing.length), `of ${R.own.items.length} items`) + drillTile("limits", "Over approval limit", String(over.length), over.length ? [...new Set(over.map(a => { const s2 = signer(model, a.owner, a.amount); return s2.who || "no one"; }))].join(", ") + " to approve" : "") + drillTile("actions", "Open actions", String(acts.filter(a => !a.done).length), R.overdue.length ? `${R.overdue.length} overdue` : "") + `</div>`;
  out += `<div class="gates">${R.stages.map((st, i) => { const flags = st.decision ? decisionFlags(model, st.decision, st) : [];
    return `<div class="gate${i < R.at ? " passed" : i === R.at ? " here" : ""}"><h3>${esc(st.id)}</h3><ul>${st.criteria.map(c => `<li class="${c.ok ? "ok" : "no"}"><span aria-hidden="true">${c.ok ? "✓" : "○"}</span> ${esc(c.text)}<span style="${SR_ONLY}">${c.ok ? " (met)" : " (not yet)"}</span>${!c.ok && c.why ? `<small>${esc(c.why)}</small>` : ""}</li>`).join("")}</ul>
    ${st.decision ? `<p class="dec ${/^go$/i.test(st.decision.verdict) ? "go" : "hold"}"><b>${esc(st.decision.verdict)}</b>${st.decision.by ? ` · ${esc(st.decision.by)}` : ""}${st.decision.on != null ? ` · ${esc(ownDay(st.decision.on))}` : ""}${st.decision.why ? `<small>${esc(st.decision.why)}</small>` : ""}${flags.map(f => `<small class="warn">${esc(f)}</small>`).join("")}</p>` : i === R.at ? `<button class="main" data-act="decide" data-stage="${esc(st.id)}">Record decision</button>` : ""}</div>`; }).join("")}</div>`;
  // the gates are the picture; each list is a click deeper, its summary saying what needs a look
  if (R.own.missing.length) out += drill("noowner", "No owner", `${R.own.missing.length} item${R.own.missing.length === 1 ? "" : "s"} with no one accountable`, table(["Item", "Kind", "Line"], R.own.missing.slice(0, 40).map(i => [i.name, i.kind, i.line || ""])), R.own.missing.length > 40 ? `The first 40 of ${R.own.missing.length}.` : "");
  // who approves: up the chain from the owner until someone's limit reaches the amount; said plainly when the chain
  // stops at someone with no limit on record, or goes round
  const approver = a => { if (a.over === null) return a.owner ? `set a limit for ${a.owner}` : "give it an owner"; if (!a.over) return "owner"; const s2 = signer(model, a.owner, a.amount); return s2.loop ? `no one: the chain loops (${s2.path.join(" → ")})` : !s2.who ? "no one's limit reaches it" : s2.known ? s2.who : `${s2.who} (no limit on record)`; };
  if (auth.length) out += drill("limits", "Approval limits", over.length ? `${over.length} over the owner's limit` : `all ${auth.length} within their owners' limits`, table(["Item", "Owner", "Amount", "Limit", "Approved by"], auth.slice().sort((a, b) => (b.over === true) - (a.over === true) || b.amount - a.amount).slice(0, 30).map(a => [a.name, a.owner || "—", M(a.amount), a.limit != null ? M(a.limit) : "not set", a.over ? { html: `<b>${esc(approver(a))}</b>` } : approver(a)])), auth.length > 30 ? `The 30 largest of ${auth.length}.` : "Over its owner's limit, an item goes up the chain of authority to the first whose limit reaches it.");
  const reqOf = a => { const m = /^\s*([\w.-]+?)(?=:|\s|$)/.exec(a.what); return m ? reqRows.find(r => r.id === m[1]) : null; };   // the requirement an action names first (requirement-201: …)
  if (acts.length) out += drill("actions", "Actions", `${acts.filter(a => !a.done).length} open${R.overdue.length ? `, ${R.overdue.length} overdue` : ""}, ${acts.filter(a => a.done).length} done`, table(["Action", "Owner", "Due", ""], acts.map(a => { const r = reqOf(a), od = late(a) ? today - a.due : 0;
    // an action about a requirement says where that requirement stands now: met since, and it may be closed
    const note = r && !a.done ? (r.status === "met" ? ` · ${r.id} is met now: close it?` : ` · ${r.id} ${r.status}`) : "";
    return [a.what, a.owner || "—", a.due != null ? ownDay(a.due) : "", { html: a.done ? "done" : od ? `<b>overdue</b> by ${od} day${od === 1 ? "" : "s"}${esc(note)}` : `open${esc(note)}` }]; })));
  // each requirement the design doesn't meet, and who is acting on it
  const notMet = reqRows.filter(r => !r.parent && r.status === "not met");
  if (notMet.length) out += drill("reqs", "Requirements not met", (k => `${notMet.length} not met; ${k ? `${k} with no open action` : "each has an open action"}`)(notMet.filter(r => !actionsFor(r.id, model.actions).some(a => !a.done)).length), table(["Requirement", "Said", "Action", "Owner"], notMet.map(r => { const as = actionsFor(r.id, model.actions).filter(a => !a.done);
    return [`${r.id}: ${r.what}`, r.said, as.length ? as.map(a => a.what).join("; ") : { html: "<b>no action</b>" }, as.length ? [...new Set(as.map(a => a.owner || "—"))].join(", ") : "—"]; })), "Flagged, not fixed: someone decides what to do about each, and the action that says so names its id.");
  // every decision on the record, the ones that aren't a phase gate too (a layout agreed, a supplier chosen)
  const decs = (model.decisions || []).slice().sort((a, b) => (b.on ?? 0) - (a.on ?? 0));
  if (decs.length) out += drill("decisions", "Decisions", `${decs.length} on the record`, table(["Decision", "Verdict", "By", "On", "Why"], decs.map(d => { const fl = decisionFlags(model, d, R.stages.find(st => st.id.toLowerCase() === d.stage.toLowerCase()));
    return [d.stage, d.verdict, { html: `${esc(d.by || "—")}${fl.length ? `<small class="muted" style="display:block">${esc(fl.join("; "))}</small>` : ""}` }, d.on != null ? ownDay(d.on) : "", d.why || ""]; })), "Each decision line in the model, newest first.");
  const ss = model.sessions || [];   // planning-session records in the model
  out += drill("sessions", "Planning sessions", ss.length ? `${ss.length} on the record` : "none yet", (ss.length ? table(["Day", "Room", "People", "Changes", "Committed", "PPC"], ss.slice().reverse().map(x => [x.day != null ? ownDay(x.day) : "", x.room, String(x.people), String(x.changes), String(x.committed), x.ppc != null ? Math.round(x.ppc * 100) + "%" : "—"])) : `<p class="snote">None yet. Each session's record is written into the model when its changes come back.</p>`) +
    (sched ? `<div class="bar2"><button class="main" data-act="plan">TaskIAP Interactive Planning</button></div>` : ""));
  return out;
}
// a decision on the record, written into the model as Sprout (one undo step)
function recordDecision(stage) {
  if (!model) return; const R = accountNow(); stage = stage || (R.stages[R.at] || R.stages[R.stages.length - 1]).id;
  const verdict = (prompt(`${stage}: go, hold or recycle?`, R.stages.find(s => s.id === stage).ready >= 1 ? "go" : "hold") || "").trim().toLowerCase(); if (!verdict) return;
  if (!/^(go|hold|recycle)$/.test(verdict)) { toast("go, hold or recycle"); return; }
  const by = (prompt("Decided by:", "sponsor") || "").trim(), why = (prompt("Note (optional):", "") || "").trim();
  const name = freeName("decision-" + stage.toLowerCase().replace(/\s+/g, "-"), editor.code.split("\n")), line = `${name} : decision [${JSON.stringify(stage)}, ${JSON.stringify(verdict)}${by ? `, by : ${JSON.stringify(by)}` : ""}, on : ${new Date().toISOString().slice(0, 10)}${why ? `, why : ${JSON.stringify(why)}` : ""}]`;
  undoPoint("stage decision"); editor.setCode(editor.code.replace(/\n*$/, "\n") + `-- ${stage}: decided ${verdict}\n${line}\n`); store.set("pide.code." + doc.id, editor.code); rebuild(); toast(`${stage}: ${verdict}, on the record`);
}
// the files out: what each keeps and loses is said in the toast, the way the other exports say it
const bimExport = {
  ifc() {
    if (!model || !model.assembly) { toast("IFC needs an assembly: its components are the elements"); return; }
    const els = elementsNow(), by = new Map(els.map(e => [e.comp, e])), items = [];
    for (const b of shown) { if (!b.mesh || !b.comp) continue; const el = by.get(b.comp.name); if (!el) continue; const pos = new Float64Array(b.mesh.pos.length); for (let i = 0; i < pos.length; i += 3) pos.set(mat.point(b.place, [b.mesh.pos[i], b.mesh.pos[i + 1], b.mesh.pos[i + 2]]), i); items.push({ el, mesh: { pos, tri: b.mesh.tri } }); }
    const text = toIFC(items, { project: doc.title || fileBase(), building: model.assembly.name || "Building", storeys: model.storeys || [], anchor: anchorOf() });
    if (bimExport.keep) { bimExport.last = text; return text; }
    save(new Blob([text], { type: "application/x-step" }), fileBase() + ".ifc");
    toast(`${EXPORT_LOSSES.ifc}. ${items.length} elements saved as IFC4${anchorOf() ? ", on the UTM grid" : ""}`);
  },
  geojson() { const a = anchorOf(); if (!a) { toast("Anchor the model on the Earth first"); return; } save(new Blob([toGeoJSON(a, footprints(elementsNow()), model.boundary)], { type: "application/geo+json" }), fileBase() + ".geojson"); toast(`${EXPORT_LOSSES.geojson}. Saved as GeoJSON`); },
  kml() { const a = anchorOf(); if (!a) { toast("Anchor the model on the Earth first"); return; } save(new Blob([toKML(a, footprints(elementsNow()), doc.title || fileBase(), model.boundary)], { type: "application/vnd.google-earth.kml+xml" }), fileBase() + ".kml"); toast(`${EXPORT_LOSSES.kml}. Saved as KML`); },
  async cobie() { if (!model || !model.assembly) { toast("COBie needs an assembly: its components are the rows"); return; } const c = cobieCSV(elementsNow(), undefined, model.storeys || []); save(await zip([{ name: "Component.csv", data: c.component }, { name: "Type.csv", data: c.type }, { name: "Floor.csv", data: c.floor }]), fileBase() + "-cobie.zip"); toast(`${EXPORT_LOSSES.cobie}. Saved: the Component, Type and Floor sheets`); },
  issues() { const cl = (clashLast || []).filter(h => h.status !== "approved").map(h => ({ a: h.a.key.replace(/^c:/, ""), b: h.b.key.replace(/^c:/, ""), status: h.status === "new" ? "Open" : "Active" })); save(new Blob([issuesJSON(cl, bimChecks(elementsNow(), model), doc.title || fileBase())], { type: "application/json" }), fileBase() + "-issues.json"); toast(`${cl.length} clashes${clashLast ? "" : " (clashes not run yet)"} and the checks to fix, saved as issues`); },
};
$("#screenPane").addEventListener("click", async e => {
  const a = e.target.closest("[data-act]"), r = e.target.closest("tr[data-clash]");
  if (a && a.dataset.act === "clash") { a.textContent = "Checking…"; await $("#clashBtn").onclick(); renderScreen(); }
  if (a && a.dataset.act === "level") { levelNow(); renderScreen(); }
  if (a && bimExport[a.dataset.act]) bimExport[a.dataset.act]();
  if (a && a.dataset.act === "map") { setScreen("model"); toggleSite(true); }
  if (a && a.dataset.act === "decide") recordDecision(a.dataset.stage);
  if (a && a.dataset.act === "plan") openPlanRoom();
  if (r && clashLast) { const h = clashLast.find(x => x.key === r.dataset.clash); if (h) { setScreen("model"); setTimeout(() => { view.clearHighlight(); view.tintBody(h.a.key, 0xff3d7f); view.tintBody(h.b.key, 0xff3d7f); view.zoomTo(h.a.key); }, 150); } }
});
// ---- search sets (Navisworks' search sets, and the tree's "Go to a name"): components picked by a query. A name (or a
// name with * in it), or kind:valve, tag:V-102, part:steel, area:CWA-1 (what a package in that area installs).
function searchSet(q) {
  q = (q || "").trim(); if (!model || !model.assembly) return null; if (!q) return null;
  const comps = model.assembly.comps, partOf = c => model.parts[model.partOf.get(c.part)] || {};
  const m = /^(kind|tag|part|area):(.+)$/i.exec(q), want = (m ? m[2] : q).trim().toLowerCase(), like = x => { x = String(x || "").toLowerCase(); return want.includes("*") ? new RegExp("^" + want.split("*").map(t => t.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$").test(x) : x === want; };
  let hit;
  if (!m) hit = comps.filter(c => like(c.code || c.name) || like(c.name));
  else if (m[1].toLowerCase() === "kind") hit = comps.filter(c => like(partOf(c).kind));
  else if (m[1].toLowerCase() === "tag") hit = comps.filter(c => like(partOf(c).tag));
  else if (m[1].toLowerCase() === "part") hit = comps.filter(c => like(partOf(c).name) || like((/^([\w-]+)/.exec(editor.code.split("\n")[(partOf(c).line || 1) - 1] || "") || [])[1]));
  else { const inArea = new Set((model.assembly.packages || []).filter(p => like(p.area)).flatMap(p => p.installs)); hit = comps.filter(c => inArea.has(c.name)); }
  return new Set(hit.map(c => c.name));
}
// ---- Clash Detective: every pair of components whose boxes meet, intersected for real, between two search sets, above
// a tolerance; grouped by the parts that clash; each with its status against the last run: new, active, resolved
// (gone since), or approved (written in the code with approve-clash and why). And the clashes in time: two crews
// planned into the same place on the same days. One test, one list.
let clashLast = null;
$("#clashBtn").onclick = async () => {
  if (!model) return; const out = $("#clashOut"); out.textContent = `Checking ${view.bodies.length.toLocaleString("en-US")} components…`; await new Promise(r => setTimeout(r, 20));
  const A = searchSet($("#clashA").value), B = searchSet($("#clashB").value), tol = Math.max(0, +$("#clashTol").value || 0) * 1000;
  const bs = view.bodies.filter(b => b.mesh && b.obj.visible), boxes = bs.map(b => view.boxOf(b.key)), hits = [];
  const inSet = (S, b) => !S || (b.comp && S.has(b.comp.name)), limit = Math.max(1, tol);
  // broad phase: sweep along X (sorted by each box's low end), so only boxes that overlap in X are compared at all;
  // then a pair whose boxes share less than the tolerance can't overlap by more, and is passed over
  const order = bs.map((b, i) => i).sort((p, q) => boxes[p].min.x - boxes[q].min.x), pairs = [];
  for (let x = 0; x < order.length; x++) {
    const i = order[x], bi = boxes[i];
    for (let y = x + 1; y < order.length; y++) {
      const j = order[y], bj = boxes[j]; if (bj.min.x > bi.max.x) break;
      if (!bi.intersectsBox(bj)) continue;
      const ab = (inSet(A, bs[i]) && inSet(B, bs[j])) || (inSet(A, bs[j]) && inSet(B, bs[i])); if (!ab) continue;
      const shared = (Math.min(bi.max.x, bj.max.x) - Math.max(bi.min.x, bj.min.x)) * (Math.min(bi.max.y, bj.max.y) - Math.max(bi.min.y, bj.min.y)) * (Math.min(bi.max.z, bj.max.z) - Math.max(bi.min.z, bj.min.z));
      if (shared <= limit) continue;
      pairs.push(i < j ? [i, j] : [j, i]);
    }
  }
  // narrow phase: the real intersections, each part's solid made once for all its copies
  const vols = overlaps(bs.map(b => ({ mesh: b.mesh, place: b.place })), pairs);
  pairs.forEach(([i, j], k) => { if (vols[k] > limit) hits.push([bs[i], bs[j], vols[k]]); });
  const nameOf = b => b.comp ? b.comp.code || b.comp.name : b.key.slice(2), key = (a, b) => [nameOf(a), nameOf(b)].sort().join(" ↔ ");
  const approved = new Map(((model.assembly && model.assembly.approved) || []).map(x => [[model.assembly.comps.find(c => c.name === x.a), model.assembly.comps.find(c => c.name === x.b)].map(c => c ? c.code || c.name : "").sort().join(" ↔ "), x]));
  const before = new Set(store.get("pide.clashes." + doc.id, [])), now = hits.map(([a, b, v]) => ({ a, b, v, key: key(a, b) }));
  for (const h of now) h.status = approved.has(h.key) ? "approved" : before.has(h.key) ? "active" : "new";
  const resolved = [...before].filter(k => !now.some(h => h.key === k));
  store.set("pide.clashes." + doc.id, now.filter(h => h.status !== "approved").map(h => h.key));
  // grouped by the two parts that meet (a clash between part types usually has one fix)
  const groups = new Map(); for (const h of now) { const g = [h.a.comp ? model.parts[h.a.partIndex].name : h.a.key, h.b.comp ? model.parts[h.b.partIndex].name : h.b.key].sort().join(" × "); (groups.get(g) || groups.set(g, []).get(g)).push(h); }
  // in time: crews planned into the same place on the same days (the schedule's own test)
  const timed = sched ? workClashes(sched, name => { const b = view.boxOf("c:" + name); return b && !b.isEmpty() ? { min: b.min.toArray(), max: b.max.toArray() } : null; }).found : [];
  clashLast = now; select(null);
  for (const h of now.filter(h => h.status !== "approved").slice(0, 12)) { view.tintBody(h.a.key, 0xff3d7f); view.tintBody(h.b.key, 0xff3d7f); }
  const open = now.filter(h => h.status !== "approved").length;
  out.innerHTML = `<b>${open ? `${open} clash${open === 1 ? "" : "es"}` : "No clashes"}</b>${open ? "" : ` between ${bs.length} components`}${now.length - open ? `, ${now.length - open} approved` : ""}${resolved.length ? `, ${resolved.length} resolved since the last run` : ""}${open ? ` · ${bs.length} components` : ""}${A || B ? " in the sets" : ""}${tol > 1 ? `, ignoring under ${fmt(tol / 1000, 1)} cm³` : ""}` +
    [...groups].sort((x, y) => y[1].length - x[1].length).map(([g, hs]) => `<h6>${esc(g)} · ${hs.length}</h6>` + hs.sort((x, y) => y.v - x.v).slice(0, 20).map(h => `<button class="cl" data-clash="${esc(h.key)}"><span class="st ${h.status}">${h.status}</span>${esc(h.key)}: ${fmt(h.v / 1000, 1)} cm³${h.status === "approved" ? ` · ${esc(approved.get(h.key).why)}` : ""}</button>`).join("")).join("") +
    (resolved.length ? `<h6>Resolved</h6>` + resolved.map(k => `<div class="cl"><span class="st resolved">resolved</span>${esc(k)}</div>`).join("") : "") +
    (timed.length ? `<h6>In time: crews in the same place, same days · ${timed.length}</h6>` + timed.slice(0, 12).map(x => `<div class="cl">${esc(x.a)} and ${esc(x.b)}${x.from ? `, from ${esc(dayText(x.from, false))}` : ""}</div>`).join("") : "");
};
$("#clashOut").addEventListener("mouseover", e => { const b = e.target.closest("[data-clash]"), h = b && clashLast && clashLast.find(x => x.key === b.dataset.clash); if (!h) return; view.clearHighlight(); view.tintBody(h.a.key, 0xff3d7f); view.tintBody(h.b.key, 0xff3d7f); });
// a clash clicked: zoom to the pair, and offer to approve it (written into the assembly with why)
$("#clashOut").addEventListener("click", e => {
  const b = e.target.closest("[data-clash]"); if (!b || !clashLast) return; const h = clashLast.find(x => x.key === b.dataset.clash); if (!h) return;
  view.clearHighlight(); view.tintBody(h.a.key, 0xff3d7f); view.tintBody(h.b.key, 0xff3d7f); view.zoomTo(h.a.key);
  if (h.status === "approved" || !e.altKey && !confirm(`${h.key}: ${fmt(h.v / 1000, 1)} cm³ overlap.\n\nApprove it (it is meant: a pipe through a sleeve, a bolt in its hole)? It is written into the assembly with why, and shows as approved from now on.`)) return;
  const why = prompt("Why is it all right?", "meant: it sits in a cut-out"); if (!why) return; undoPoint(`Clash ${h.key} approved`);
  const lines = editor.code.split("\n"), a = lines.findIndex(l => /^[\w-]+\s*:\s*assembly\b/.test(l)), blk = partBlock(lines, a), [n1, n2] = h.key.split(" ↔ ");
  lines.splice(blk.to, 0, `  ${freeName("ok", lines)} : approve-clash [${n1}, ${n2}, ${JSON.stringify(why)}]`);
  editor.setCode(lines.join("\n")); store.set("pide.code." + doc.id, editor.code); rebuild(); traceNow(`clash ${h.key} approved`); toast(`Approved: ${h.key}`);
});
// mass and centre of gravity, for one material throughout (densities in g/cm³)
const MATERIALS = { steel: ["Steel", 7.85], aluminum: ["Aluminum", 2.7], titanium: ["Titanium", 4.43], carbon: ["Carbon fibre", 1.6], oak: ["Oak", 0.75], abs: ["ABS plastic", 1.04], concrete: ["Concrete", 2.4], custom: ["Your own", store.get("pide.density", 1)] };
let material = store.get("pide.material", "aluminum"); if (!MATERIALS[material]) material = "aluminum";   // a choice stored under an older name
// a closed mesh's centroid: the volume-weighted centres of the tetrahedra from the origin to each triangle
function centroidOf(mesh) {
  if (mesh.centroid) return mesh.centroid;
  const { pos, tri } = mesh; let V = 0, cx = 0, cy = 0, cz = 0;
  for (let t = 0; t < tri.length; t += 3) {
    const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3;
    const v = (pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) - pos[a + 1] * (pos[b] * pos[c + 2] - pos[b + 2] * pos[c]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c])) / 6;
    V += v; cx += v * (pos[a] + pos[b] + pos[c]) / 4; cy += v * (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 4; cz += v * (pos[a + 2] + pos[b + 2] + pos[c + 2]) / 4;
  }
  return (mesh.centroid = V ? [cx / V, cy / V, cz / V] : [0, 0, 0]);
}
function massProps() {
  let V = 0; const c = [0, 0, 0];
  for (const b of view.bodies) { if (!b.mesh) continue; const v = model.parts[b.partIndex].volume, p = mat.point(b.place, centroidOf(b.mesh)); V += v; for (let i = 0; i < 3; i++) c[i] += v * p[i]; }
  return V ? { volume: V, cog: c.map(x => x / V) } : null;
}
function massReadout() {
  if ($("#inspect").hidden || !model) return;
  $("#massMat").innerHTML = Object.entries(MATERIALS).map(([k, [name]]) => `<button data-m="${k}" class="${k === material ? "on" : ""}" aria-pressed="${k === material}">${name}</button>`).join("");
  $("#densRow").hidden = material !== "custom"; $("#dens").value = MATERIALS.custom[1];
  const m = massProps(); if (!m) { $("#massOut").textContent = "No solid yet."; $("#massDetail").textContent = ""; view.showCoG(null); return; }
  // numbers grouped in thousands, and in metres, cubic metres and tonnes once they are that big, so a site reads as
  // easily as a bracket
  const kg = m.volume * MATERIALS[material][1] / 1e6, g3 = grouped, n = v => g3(v, Math.abs(v) < 100 ? 1 : 0);
  const kgText = k => k >= 1000 ? g3(k / 1000, 2) + " t" : k >= 1 ? g3(k, 2) + " kg" : g3(k * 1000, 1) + " g";
  const bb = view.box(), size = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z], metres = Math.max(...size) >= 10000;
  // the weight first, the rest a click deeper (Size, surface and centre of gravity)
  $("#massOut").innerHTML = `<b>${kgText(kg)}</b> in ${MATERIALS[material][0].toLowerCase()} · ${volText(m.volume)}`;
  $("#massDetail").innerHTML = `Size ${metres ? size.map(v => g3(v / 1000, 2)).join(" × ") + " m" : size.map(v => g3(v, v < 100 ? 1 : 0)).join(" × ") + " mm"} (X × Y × Z)<br>Surface ${(() => { const A = view.bodies.reduce((t, b) => t + (model.parts[b.partIndex].area || 0), 0); return A >= 1e6 ? g3(A / 1e6, 2) + " m²" : g3(A / 100, 0) + " cm²"; })()}<br>${(() => {
    const by = new Map(); for (const b of view.bodies) by.set(b.partIndex, (by.get(b.partIndex) || 0) + model.parts[b.partIndex].volume);
    const top = [...by].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([i, v]) => `${esc(model.parts[i].name)} ${kgText(v * MATERIALS[material][1] / 1e6)}`);
    return by.size > 1 ? `Heaviest: ${top.join(" · ")}<br>` : "";
  })()}Centre of gravity at X ${n(m.cog[0])} · Y ${n(m.cog[1])} · Z ${n(m.cog[2])} mm`;
  view.showCoG($("#cogShow").checked ? m.cog : null);
}
$("#massMat").onclick = e => { const b = e.target.closest("button"); if (b) { material = b.dataset.m; store.set("pide.material", material); massReadout(); statusBar(); } };
$("#cogShow").onchange = massReadout;
$("#dens").onchange = () => { const v = +$("#dens").value; if (v > 0) { MATERIALS.custom[1] = v; store.set("pide.density", v); } massReadout(); };
// exploded view: each component moves out along the line from the assembly's centre through its own centre
let spread = 0;
function explode() {
  // only an assembly comes apart: for a single part the slider is put out of reach and says why
  const can = !!(model && model.assembly); $("#expAt").disabled = !can; $("#expAt").title = can ? "" : "Only an assembly comes apart: this model is parts on their own";
  if (!can) return;
  const centre = b => { const bb = model.parts[b.partIndex].bbox; return bb ? mat.point(b.place, bb.min.map((v, i) => (v + bb.max[i]) / 2)) : null; };
  const cs = shown.map(centre).filter(Boolean); if (!cs.length) return;
  const mid = [0, 1, 2].map(i => (Math.min(...cs.map(c => c[i])) + Math.max(...cs.map(c => c[i]))) / 2);
  // the code may say how it comes apart (the word explode): then each named component moves that far, and the rest stay
  const said = model.assembly.explodes || [], by = new Map(said.map(x => [x.component, x.by]));
  for (const b of shown) {
    const c = centre(b); if (!c) continue;
    const move = said.length ? (by.get(b.comp.name) || [0, 0, 0]).map(v => v * spread) : c.map((v, i) => (v - mid[i]) * spread * 1.4);
    view.place(b.key, spread ? mat.mul(mat.move(move), b.place) : b.place);
  }
  if (view.section) view.setSection(view.section); massSoon();
}
// the mass panel follows moving parts a few times a second, not every frame: rewriting it was a frame's worth of work
let massT = 0;
// the clash test sits a click deeper in Inspect; when it has something to say (run from here, the palette or a screen) it opens
new MutationObserver(() => { if ($("#clashOut").textContent.trim()) $("#clashMore").open = true; }).observe($("#clashOut"), { childList: true, subtree: true, characterData: true });
function massSoon() { if (massT || $("#inspect").hidden) return; massT = setTimeout(() => { massT = 0; massReadout(); }, 120); }
$("#expAt").oninput = () => { spread = +$("#expAt").value / 100; $("#expAtv").textContent = Math.round(spread * 100) + "%"; explode(); };
$("#lookClose").onclick = () => toggleLook(false);
// the house style is the default look: a summer sky, a high sun and flat poster colour, with a little film grain
view.setLook(store.get("pide.look", {finish:"clay",light:"studio",backdrop:"studio",shadow:false,grid:true,grain:false}));
$("#vTree").onclick = () => { document.body.classList.toggle("treeOpen"); inset(); };
// the tree covers the left of the graphics area on a desktop, so the model is centred in what is left
function inset() { const t = $("#tree"), l = [$("#look"), $("#inspect"), $("#plan"), $("#estimate"), $("#reqs"), ...(harbour ? [$("#library")] : [])].find(p => !p.hidden);
  // a narrow view with a panel open on the right: the tree steps aside so the model isn't covered from both sides
  document.body.classList.toggle("tree-squeezed", !!l && !phone() && $("#viewPane").clientWidth < 700); view.setInset(t.offsetParent && !phone() ? t.offsetWidth + 10 : 0, l && !phone() ? l.offsetWidth + 10 : 0); }
addEventListener("resize", inset); inset();
const typing = t => t && (t.tagName === "TEXTAREA" || t.tagName === "INPUT" || t.tagName === "SELECT");
addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && (e.key === "Enter" || e.key === "b")) { e.preventDefault(); rebuild(true); return; }
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "c") { e.preventDefault(); copyView(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); store.set("pide.code." + doc.id, editor.code); traceSave(e.shiftKey ? prompt("A note for this save (optional)", "") || "" : "", true).then(x => toast(x ? `Saved in this browser, and in History as #${x.n}` : "Saved in this browser; History already has this version")); return; }
  if (e.key === "F8") { e.preventDefault(); if ($("#tour").hidden) openTour(); else if (e.shiftKey) goStep(tour.i - 1); else $("#tourNext").click(); return; }
  if (e.key === "F1") { e.preventDefault(); help(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); return; }
  if (e.key === "Escape" && !$("#sheet").hidden && e.target.closest && e.target.closest("#sheet")) { e.preventDefault(); $("#sheet").hidden = true; return; }
  if (e.key === "Escape" && !$("#moreMenu").hidden) { closeMore(true); return; }
  // Esc puts the Export and code menus away too, back to the button that opened them
  for (const [m, b] of [["#exportMenu", "#bExport"], ["#codeMenu", "#bCode"]]) if (e.key === "Escape" && !$(m).hidden) { e.preventDefault(); $(m).hidden = true; $(b).setAttribute("aria-expanded", false); $(b).focus(); return; }
  if (e.key === "Escape" && !$("#whatsNew").hidden) { $("#whatsNew").hidden = true; return; }
  if (typing(e.target)) return;
  if (e.key === "?") { e.preventDefault(); help(); return; }
  if (e.key === "Escape" && !$("#gantt").hidden && !pm && !drawing3d && !moving3d && $("#ctxMenu").hidden) { toggleGantt(false); return; }
  // while the model plays, its keys come first, and Esc stops it
  if (playing) { if (e.key === "Escape") { playMode(false); return; } if (!e.ctrlKey && !e.metaKey && !e.altKey && playKey(e.key)) { e.preventDefault(); return; } }
  const k = e.key.toLowerCase();
  // the camera from the keyboard, when nothing else has the keys: the arrows turn round the model 15° a press (Shift
  // slides the view instead), + and − zoom
  const onView = !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.altKey && (e.target === document.body || (e.target.closest && e.target.closest("#viewPane")));
  if (onView && /^arrow(left|right|up|down)$/.test(k)) { e.preventDefault(); const [x, y] = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, 1], arrowdown: [0, -1] }[k]; if (e.shiftKey) view.panBy(x * 0.1, y * 0.1); else view.orbit(-x * 15, y * 15); return; }
  // N: look square to the face under the pointer (its normal toward you), to read it without distortion
  if (k === "n" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) { if (hoverHit && hoverHit.normal) view.lookAlong(hoverHit.normal); else toast("Point at a face, then press N to look square to it"); return; }
  if (onView && k === " " && !$("#timeline").hidden && !(e.target.closest && e.target.closest("button,a,[role=button]"))) { e.preventDefault(); play(); return; }   // Space plays and pauses the model's motion, as in a video player
  if (onView && (k === "+" || k === "=" || k === "-" || k === "_")) { e.preventDefault(); view.zoomBy(k === "-" || k === "_" ? 1 / 1.25 : 1.25); return; }
  if (k === "g" && !e.shiftKey && !e.ctrlKey && !e.metaKey) { startWalk(); return; }
  if (k === "j" && !e.ctrlKey && !e.metaKey) { toggleGantt(); return; }   // with no schedule, it says why
  if (k === "r" && !e.ctrlKey && !e.metaKey && !e.shiftKey) { if (reqRows.length) toggleReqs(); return; }
  if (k === "c" && !e.ctrlKey && !e.metaKey && !e.shiftKey) { if (hasPrices()) toggleEstimate(); return; }
  if (k === "f" && e.shiftKey) { if (document.fullscreenElement) document.exitFullscreen(); else $("#viewPane").requestFullscreen().then(() => setTimeout(() => view.fit(), 120)).catch(() => toast("This browser can't go fullscreen here")); }
  else if (k === "f") view.fit(); else if (k === "0") view.view("iso"); else if (k === "1") view.view("front"); else if (k === "2") view.view("top"); else if (k === "3") view.view("right"); else if (k === "4") view.view("back"); else if (k === "5") view.view("left"); else if (k === "6") view.view("bottom");
  else if (k === "w") togglePlan(); else if (k === "p") playMode(); else if (k === "s") $("#vStyle").click(); else if (k === "l") toggleLook(); else if (k === "i") toggleInspect(); else if (k === "h") e.shiftKey ? showAll() : hideTarget(); else if (k === "u") isolate(); else if (k === "x") xray(); else if (k === "t") { const c = view.controls; c.autoRotate = !c.autoRotate; c.autoRotateSpeed = 2.4; toast(c.autoRotate ? "Spinning. T again to stop." : "Stopped spinning"); } else if (k === "d") openDrawing(); else if (k === "escape") {
    // one thing at a time, the one most in the way first: a dialog, then measuring, then the view's open panel
    const dialog = !$("#sheet").hidden || !$("#drawDlg").hidden;
    if (!dialog) { if (measuring) setMeasuring(false); else if (!$("#look").hidden) toggleLook(false); else if (!$("#inspect").hidden) toggleInspect(false); }
    select(null); if (!$("#sheet").hidden) $("#sheet").hidden = true; closeDrawing();
  } else if (k === "?") help();
});
function help() {
  $("#sheetBody").innerHTML = `
  <p class="lead">The model is the program on the left. Every edit rebuilds it; the camera, the selection and the joints stay where they are. Click a number for a slider just under it, or drag it sideways (Shift or Alt for fine steps). Click a value at the end of a line, a row in the tree, or a face in the viewport, and the other two follow.</p>
  <p class="lead"><a href="layers.html" style="color:inherit;text-underline-offset:3px">Where Xtrůd is going: one model, many layers</a>, with the ideas being built and where each stands. <a href="styles.html" style="color:inherit;text-underline-offset:3px">Three ways to write a model</a>: a cell of features, places worked out first, and words.</p>
  <h4>Questions</h4>
  <div class="faq">
  <details><summary>Where do I start?</summary><p>Take the <a href="#" data-help="tour">walkthrough</a>: it types a whole model in, a section at a time, and says what each part does. Then change a number and watch everything follow. For a job of your own, <b>New</b> asks what, how big, where and when, and writes the model for you.</p></details>
  <details><summary>Where is the schedule?</summary><p>For a TaskIAP project, such as the site offices, the schedule is TaskIAP's: Xtrůd draws its dates over the model, and a bar moved here moves it in TaskIAP. For a model of your own, the schedule is in the code: each <code>activity</code> says what it installs, how long it takes and what it waits for, and its dates are worked out from that. The status bar says when the plan finishes and how many activities are critical; click it, press <kbd>J</kbd>, or open the <b>Schedule</b> screen for the Gantt chart. Click a day on it to see the model as it stands then. Point at a component to see which activity installs it, and when.</p></details>
  <details><summary>Where is my work kept?</summary><p>In this browser, on this computer, as you type: nothing goes to a server and there is no account. <kbd>Ctrl+S</kbd> also keeps a version in History. To move a model to another computer, save it as a <code>.sp</code> file from the code's ⋯ menu, or copy a Share link (the code travels inside the link). Clearing the browser's site data clears your models too.</p></details>
  <details><summary>How do I get back to the model as it came?</summary><p>⋯ then <b>Revert</b>. Your edits to that model are dropped, so save a copy first if you want them.</p></details>
  <details><summary>What units does it use?</summary><p>Millimetres for sizes, degrees for angles you type (Sprout's <code>sin</code> and <code>cos</code> take radians), working days for durations, and whatever currency the model names with <code>currency</code>.</p></details>
  <details><summary>Can I use it with no internet, or behind a firewall?</summary><p>Yes. Once the page has loaded it needs no network, except for the map tiles under a model. For a copy that opens with no network at all, or where taskiap.com is blocked, <a href="../download.html" target="_blank" rel="noopener">download the site</a>: it runs from one file.</p></details>
  <details><summary>How do I get a model into other software?</summary><p><b>Export</b>: STL and OBJ for meshes, IFC and COBie for BIM, GeoJSON for maps, the schedule as XER or CSV, a drawing sheet as PDF. <b>Import</b> takes SVG, DXF, STL, OBJ and P6 schedules.</p></details>
  <details><summary>Is it accurate enough to build from?</summary><p>No. It is for planning and thinking a job through. The rates are illustrative, the code clauses are quoted to check against the edition in force, and nothing here is professional, legal or safety advice.</p></details>
  </div>
  <h4>Modelling words, in Sprout</h4>
  <table class="api">
  <tr><td><code>name : part "Name"</code> then indented fields</td><td>a part: each field is a feature, built in order, named by its field; <code>colour : #b7c2cf</code> colours it</td></tr>
  <tr><td><code>top  front  side</code>, <code>top + 10</code></td><td>the three planes (<code>side</code> is SolidWorks' Right), moved along their normal; <code>plane-through [origin, normal, across]</code> for any other</td></tr>
  <tr><td><code>rect [w, h, at : [x, y]]  circle [r, at : …]  slot [length, width, at : …, turn : deg]  polygon [sides, r]  poly [points]</code></td><td>shapes; <code>+</code> joins them, <code>-</code> cuts one out of another. Strictly left to right, so bracket the right side: <code>rect [24, 25] + (circle 12)</code></td></tr>
  <tr><td><code>name : profile</code> then <code>point [x, y, fixed : true]</code>, <code>line [p, q]</code>, <code>arc [centre, from, to]</code> and rules</td><td>a constrained sketch: <code>horizontal</code>, <code>vertical</code>, <code>length</code>, <code>distance</code>, <code>across</code>, <code>upward</code>, <code>radius</code>, <code>equal</code>, <code>parallel</code>, <code>perpendicular</code>, <code>tangent</code>, <code>same</code>; it is a shape like any other</td></tr>
  <tr><td><code>extrude [shape, depth, on : top, centred : true, reverse : true]</code></td><td>boss</td></tr>
  <tr><td><code>cut [shape, depth, on : …]</code></td><td>cut-extrude; through all without a depth</td></tr>
  <tr><td><code>revolve [shape, angle : 360, on : front, axis : "v"]</code>, <code>revolve-cut [...]</code></td><td>revolve about the plane's axis</td></tr>
  <tr><td><code>loft [[section [shape, on : side + 10], …]]</code></td><td>a smooth skin through cross-sections, in order (each should be convex)</td></tr>
  <tr><td><code>fillet [edges, r]  chamfer [edges, d]</code></td><td>edges: <code>"|Y"</code> parallel to Y, <code>"&gt;Y"</code> topmost, <code>"&lt;X"</code>, <code>"all"</code>, joined with <code>and</code>; or points <code>[[x, y, z]]</code></td></tr>
  <tr><td><code>hole [[x, y], dia, on : top + 10, depth : 5, counterbore : [d, depth]]</code></td><td>hole wizard; a list of points drills several</td></tr>
  <tr><td><code>pattern [feature, x, count, spacing, second-direction : z, second-count : 2, second-spacing : 30]</code><br><code>circular [feature, y, count, angle : 360]</code><br><code>mirror [feature, across : side]</code>, <code>mirror-body [across : front]</code></td><td>copies of features, named by their fields; a list copies several</td></tr>
  <tr><td><code>pin : connector [[x, y, z], x]</code></td><td>a point and an axis on a part, for mates</td></tr>
  <tr><td><code>name : assembly "Name"</code> then <code>b : add base</code></td><td>an assembly of components; <code>b pin</code> is component b's connector pin</td></tr>
  <tr><td><code>fixed b  coincident [a, b, offset : 0, flip : true]  concentric [a, b, angle : 0, offset : 0]  hinge [a, b, angle : 30, min : -75, max : 75]  slider [a, b, at : 0, min : 0, max : 50]</code></td><td>mates; hinge, slider and concentric can be dragged and animated from the tree</td></tr>
  <tr><td><code>c-1 : set-out [column-1, [6000, 0, 0], turn : 90]</code></td><td>in an assembly: a component held at a place, turned so many degrees about the vertical: the way to place many copies of one part without a mate for each</td></tr>
  <tr><td><code>dig : activity ["Area A", 5, after : [permit]]</code></td><td>An activity: 5 working days, its dates worked out by CPM from what it follows (<code>not-before</code>, <code>due</code> optional)</td></tr>
  <tr><td><code>after : [finishes-after-start [cure]]</code></td><td>The four links: plain (finish to start), <code>starts-with</code>, <code>finishes-with</code>, <code>finishes-after-start</code>; <code>days-after [x, 2]</code> adds a wait</td></tr>
  <tr><td><code>site-calendar : calendar [[2027-07-01], week : 6]</code></td><td>The working calendar: holidays taken off, and a 5, 6 or 7 day week</td></tr>
  <tr><td><code>framers : crew-rate ["framers", 95]</code></td><td>A crew's hourly rate: a package with that crew is costed from its crew size × hours × days, in the plan and every forecast run</td></tr>
  <tr><td><code>rain : risk ["rain", chance : 0.5, owner : "site lead", mitigation : mitigate ["sheeting", 0.2, spend : 4000]]</code></td><td>The risk register: owner, status, cause, effect, and a mitigation the forecast uses (its spend is a line of the estimate)</td></tr>
  <tr><td><code>ok-1 : approve-clash [pipe, beam, "sleeved"]</code></td><td>A clash reviewed and accepted, with why: Clash Detective shows it as approved</td></tr>
  <tr><td><code>view-1 : viewpoint ["Valve access", [0, 0, 0], [4000, 3000, 4000], note : "check clearance"]</code></td><td>A saved viewpoint with a note: in the tree under Viewpoints (right-click the view: Save this viewpoint)</td></tr>
  <tr><td><code>title : label ["People on site", [1950, 3900, 1200], size : 480, colour : #1c1f24, anchor : "bottom"]</code></td><td>Words floating in the view, always facing you, at the top level or in an assembly: where they stand in mm (Y up), the height of the letters in mm (300 if left out), a colour (the view's ink if left out), and which part sits on the point: <code>"centre"</code>, <code>"left"</code>, <code>"right"</code>, <code>"top"</code> or <code>"bottom"</code>. They are in pictures and can't be clicked</td></tr>
  <tr><td><code>location : anchor [48.79, -87.1, turn : 20]</code></td><td>Where the model is on Earth: the map under it and the sun over it (the Site panel)</td></tr>
  <tr><td><code>lot : site-boundary [[[48.791, -87.101], [48.791, -87.098], [48.789, -87.098]], setback : 6000]</code></td><td>The lot, corner by corner in latitude and longitude, and how far in the building must keep (the Site screen checks every footprint)</td></tr>
  <tr><td><code>erect : activity ["Area A", 15, owner : "steel foreman", committed : "Sam"]</code></td><td>Who owns the work, and a commitment made in TaskIAP Interactive Planning (or <code>not-committed : "the reason"</code>)</td></tr>
  <tr><td><code>s1 : planning-session ["Room HDZM", 2026-11-30, people : 4, changes : 6, ppc : 0.8]</code></td><td>A planning session on the record: written by the room, read by the Owners screen and the next session's review</td></tr>
  <tr><td><code>2026-11-20 workdays-to 2026-12-04</code>, <code>d week-start</code>, <code>xs share [x | test]</code></td><td>Working days between dates, the Monday of a week, and the share of a list that passes a test</td></tr>
  <tr><td><code>level-2 : storey ["Level 2", 4200]</code></td><td>A storey and the height of its floor: each component is on the storey its bottom sits on (the BIM screen, IFC and COBie)</td></tr>
  <tr><td>Code menu: Performance report</td><td>Measures this model now (rebuilds, Sprout's compile, a frame, the tree, the estimate, the forecast, the clash test) and saves a Markdown report, also copied, written for a language model to read and say where the time goes</td></tr>
  <tr><td><kbd>Ctrl+Shift+P</kbd> on a name</td><td>Print it: the name's value, in a toast and the Inspector</td></tr>
  <tr><td><kbd>Ctrl+I</kbd> on a name</td><td>The Inspector: its value and fields, what the engines say of it now, what uses it and what it uses; type any expression to Print it</td></tr>
  <tr><td><code>hollow : shell [3]</code></td><td>Shell: hollows the body to a 3 mm wall, open on top (<code>open : ["front"]</code>, or <code>[]</code> for closed)</td></tr>
  <tr><td><code>pipe : sweep [circle 10, [[0, 0, 0], [0, 100, 0], [80, 100, 0]]]</code></td><td>Sweep: a shape carried along a path of points; <code>sweep-cut</code> takes it away</td></tr>
  <tr><td><code>web : rib [[8, 60], [90, 8], 6]</code></td><td>Rib: a 6 mm web under a line on the Front plane, down to the body</td></tr>
  <tr><td><code>taper : draft [5]</code></td><td>Draft: side walls leaned in 5° so the part draws up out of a mould</td></tr>
  <tr><td><code>m12 : thread [[0, 0], 12, 1.75, 30, on : top + 40]</code></td><td>Thread: a modelled M12 × 1.75 thread 30 long, down from the plane (<code>internal : true</code> taps a hole)</td></tr>
  <tr><td><code>scan : reference "bracket.stl"</code></td><td>a mesh brought in with Import (an STL or OBJ), as a part: a closed mesh is a solid like any other, to add, measure and check for clashes. Import also takes SVG and DXF drawings, which it writes into the code as a shape of <code>poly</code> and <code>circle</code> outlines</td></tr>
  <tr><td><code>m8 : bolt [8, 30]</code>, <code>nut 8</code>, <code>washer 8</code></td><td>ready-made metric fasteners, each a part to <code>add</code> and mate: a bolt's connector is <code>under-head</code>, a nut's and a washer's is <code>seat</code>. They say what they are (kind and size), so they show in the parts list</td></tr>
  <tr><td><code>kind : "valve"</code>, <code>tag : "V-102"</code>, <code>spec : [rating : 300, size : 4]</code></td><td>in a part: what it is beside its shape. The tree, the hover tip, the status bar and the parts list (CSV) show them; a <code>connector</code> can carry a <code>spec</code> too</td></tr>
  <tr><td><code>wave : animate [swing, [time | 60 * (time sin)]]</code><br><code>nod : animate [swing, keyframes [[0, 0], [1, 60], [2, 0]]]</code></td><td>in an assembly: a joint driven from time. The motion is a word of the time in seconds, or <code>keyframes</code>, a list of <code>[time, value]</code> it passes through (eased, and round again, unless <code>animate</code> is given <code>smooth : false</code> or <code>repeat : false</code>). Play, pause and drag the time on the bar under the view; the parts are not rebuilt, only moved</td></tr>
  <tr><td><code>frame : package ["CWA-2", 2027-03-15, 2027-04-02, installs : [walls], after : [groundworks]]</code><br><code>permit : gate ["permit granted", 2027-02-26, passed : true]</code><br><code>after : [starts-with [walls, 2], finishes-with roof, days-after [slab, 7]]</code><br><code>drawings : engineering-package ["EWP-10 issued for construction", 2027-05-28]</code>, <code>procurement-package</code>, <code>permit</code>, <code>access</code></td><td>the constraints of Advanced Work Packaging, each a gate of its kind; the Schedule panel's Clear first ranks the open ones by how much work clearing each today would release (ACE's morning question). Links as P6 has them: start to start, finish to finish, finish to start with a wait in working days (plain names are finish to start). The schedule, in an assembly: a work package is one crew's work, with its area, its planned start and finish (dates are written like that), what it installs and what it waits for; <code>started</code> and <code>finished</code> take the days it really did. A <code>gate</code> must be passed first. Schedule in the view's toolbar (W) shows the model as it stands on any day, as planned or as recorded; the critical path; starts that are out of order; and crews planned into the same place on the same days (each has <code>room : 500</code> round what it installs). Import P6 reads dates from an XER or CSV file into the code</td></tr>
  <tr><td><code>price : per-cubic-metre 180</code>, <code>per-square-metre 60</code>, <code>per-metre 25</code>, <code>per-kilogram [2.4, density : 7850]</code>, <code>per-piece 45</code><br><code>design : allowance ["design fees", 1500]</code>, <code>risk : markup ["contingency", 10]</code>, <code>money : currency "$"</code><br><code>price : slab-on-grade-rate</code>, <code>per-square-metre [520, low : 480, high : 610, source : "vendor quote"]</code></td><td>estimating (C): rates from the default library by name (rates.js: illustrative Canadian rates, each a range), or the model's own, which take the library's place; any rate or allowance can be a range, and then the estimate gives P50, P80, the contingency and what moves it most. A part's price, its quantity measured off the model each build (square metres are one face, as a sheet; metres the longest side), times how many are placed. Allowances and markups at the top level, in the order written. A part with no price is listed as not priced, never counted as free. With a schedule, the Gantt ends in the money spent by each day.</td></tr>
  <tr><td><code>lifted : explode [roof, [0, 3000, 0]]</code></td><td>in an assembly: how it comes apart for the exploded view (Inspect): the component moves that far when fully apart. With none, the view spreads everything from the middle by itself</td></tr>
  <tr><td><code>open : on-click [front-door, toggle [swing, 0, 90]]</code><br><code>steer : on-key ["ArrowLeft", move [steering, -30, over : 0.2]]</code><br><code>chime : when [[now | now swing > 80], sound "bell"]</code></td><td>events, in an assembly, for the Play button (P): what happens when a component is clicked, a key is pressed, or a test of how things stand <code>now</code> becomes true (<code>now</code> has each joint under its name, each counter, and <code>time</code>). Actions: <code>move</code>, <code>nudge [turn, 15]</code> (on by that much from where it is) and <code>toggle</code> a joint over some seconds, <code>release</code> it back to its <code>animate</code>, <code>tone [440, 0.2]</code>, <code>sound "click"</code> (or bell, beep, thud), and for a number kept with <code>opened : counter 0</code>, <code>increase opened</code>, <code>decrease opened</code> and <code>put [opened, 0]</code>. Several at once go in a list. Stop puts everything back as written</td></tr>
  <tr><td><code>fits : check ["steps no higher than 190", step-rise &lt;= 190]</code></td><td>a check, at the top level or in an assembly. It always says where it stands: <i>checked, passed</i> or <i>checked, failed</i> when given true or false; <i>not checked</i> when given nothing; or <code>not-applicable</code>, <code>analysis-needed</code>, <code>analysis-done</code>, <code>inconclusive</code>. When two connectors that carry a <code>spec</code> are mated, each thing they both name is compared for you. Not checked is never counted as passed</td></tr>
  <tr><td><code>r-rise : requirement ["requirement-201", "risers no higher than 180 mm", source : "OBC 3.4.6.8", need : 180, have : rise, at-most : true, unit : "mm", applies : [stair], from : "need-3"]</code></td><td>a requirement: an id, what must hold, where it comes from (the act, code and clause), and the design's number against it. <code>have</code> must be at least <code>need</code>, or no more with <code>at-most : true</code>. <code>verify</code> says how it is verified (analysis, inspection, test, demonstration); without numbers, <code>passed</code> says where it stands. <code>applies</code> names the components it is about, lit red in the view when it isn't met; <code>from</code> traces it to the need it serves, and a need with nothing of its own is met only when all beneath it are. The design is never changed to meet one: it is flagged (R, or the Requirements screen).</td></tr>
  <tr><td><code>need : toilets-for, basis : peak-workers</code></td><td>a need worked out by a rule from what the model measures: <code>peak-workers</code> (the most people on site on any day, from the schedule's crews), <code>count-of things</code>, <code>plan-area things</code> (m²), <code>gap-between [a, b]</code> (clear mm between them, as the joints stand now) and <code>top-of things</code> (mm). A have can be a measure too: <code>have : gap-between [boom, line]</code>.</td></tr>
  <tr><td><code>sun : light [height : 35, around : 150]</code></td><td>the model's own light, at the top level: the sun this high and this far around from the front (Z) towards X, in degrees; also <code>colour</code>, <code>strength</code> and <code>shadows : false</code>. While the model is open it is lit from there</td></tr>
  <tr><td><code>radians 90  degrees pi</code></td><td>angles: Sprout's <code>sin</code> and <code>cos</code> take radians</td></tr>
  <tr><td><code>direction 30</code>, <code>along [from, direction, 100]</code>, <code>middle [a, b]</code>, <code>span [a, b]</code>, <code>angle [a, b]</code></td><td>sketch points are <code>[x, y]</code>: a step one long at an angle, the point this far along it, halfway between two points, how far apart they are, and the angle from one to the other</td></tr>
  <tr><td><code>star [5, 30, 13]</code>, <code>ellipse [60, 30]</code></td><td>more shapes: a star (points, outer and inner radius) and an ellipse (width, height); both take <code>at</code> and <code>turn</code></td></tr>
  <tr><td><code>move-body [0, 0, 20]</code>, <code>turn-body [y, 45]</code>, <code>copy-body [[40, 0, 0], 3]</code>, <code>intersect [shape, on : front]</code></td><td>the body so far, as a whole: moved, turned about an axis (<code>about : [x, y, z]</code>), copied along so many times, or kept only where a shape pushed through it covers it</td></tr>
  <tr><td><code>meshed : geared [input-spin, output-spin, -1 / 3]</code></td><td>in an assembly: the second joint follows the first times a ratio, whenever the first moves (drag it, animate it, or play it)</td></tr>
  <tr><td><code>rounded [shape, 6]</code>, <code>round-rect [80, 40, 6]</code></td><td>a shape with its outside corners rounded; a rectangle made that way</td></tr>
  <tr><td><code>grid [2, 3, 40, 25]</code>, <code>ring [6, 30]</code></td><td>places for holes and copies: a grid of points (columns, rows, spacing across and up), and points evenly round a circle; both take <code>at : [x, y]</code>, and <code>hole</code> drills them all at once</td></tr>
  <tr><td><code>block [[0, 0, 0], [80, 20, 50]]</code>, <code>walls [from, to, 10]</code>, <code>bar [[0, 0], [80, 60], 20, 10]</code></td><td>ready-made solids: a block between two corners, four walls round it (open above and below), and a flat bar with round ends between two sketch points</td></tr>
  </table>
  <p><a href="#" id="helpNew">What's new in Xtrůd</a></p>
  <h4>Keys</h4>
  <div class="keys"><span><kbd>Ctrl+K</kbd> find a name, or <kbd>&gt;</kbd> and a command</span><span><kbd>Ctrl+Z</kbd> / <kbd>Ctrl+Shift+Z</kbd> undo and redo what a command did</span><span><kbd>Ctrl+S</kbd> save (and keep a version in History)</span><span><kbd>Ctrl+I</kbd> inspect the name at the cursor</span><span><kbd>?</kbd> this help</span><span><kbd>Delete</kbd> take out the selected feature or component (with undo)</span><span><kbd>G</kbd> walk in the model (<kbd>V</kbd> from behind or through the eyes, <kbd>Space</kbd> jump, <kbd>F</kbd> fly, <kbd>C</kbd> sink while flying, <kbd>E</kbd> use, <kbd>Home</kbd> back to where you started, the wheel zooms)</span><span>camera view: <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> walk about, <kbd>Q</kbd> <kbd>E</kbd> turn it, <kbd>R</kbd> <kbd>F</kbd> raise and lower it</span><span><kbd>J</kbd> Gantt chart</span><span><kbd>C</kbd> estimate</span><span>right click: what to do with a part</span><span>middle click: turn about that point</span><span><kbd>Ctrl</kbd> <kbd>B</kbd> rebuild</span><span><kbd>Ctrl</kbd> <kbd>/</kbd> comment lines</span><span><kbd>Ctrl</kbd> <kbd>D</kbd> copy a line down</span><span><kbd>Alt</kbd> <kbd>↑</kbd> <kbd>↓</kbd> move lines</span><span><kbd>Ctrl</kbd> <kbd>G</kbd> go to a line</span><span><kbd>Ctrl</kbd> <kbd>S</kbd> save draft</span><span><kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>C</kbd> copy the view as an image</span><span><kbd>F8</kbd> next step · <kbd>Shift</kbd> <kbd>F8</kbd> back</span><span><kbd>F</kbd> zoom to fit · <kbd>Shift</kbd> <kbd>F</kbd> fullscreen</span><span><kbd>0</kbd> iso · <kbd>1</kbd> front · <kbd>2</kbd> top · <kbd>3</kbd> right · <kbd>4</kbd> back · <kbd>5</kbd> left · <kbd>6</kbd> bottom · or click a letter on the triad</span><span><kbd>N</kbd> look square to the face under the pointer</span><span><kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> turn the view 15° · <kbd>Shift</kbd> and an arrow slides it · <kbd>+</kbd> <kbd>−</kbd> zoom</span><span><kbd>Space</kbd> play or pause the model's motion (the bar under the view)</span><span><kbd>Esc</kbd> stops measuring, then shuts the Look or Inspect panel</span><span><kbd>S</kbd> display style</span><span><kbd>I</kbd> inspect: section, explode, measure, mass</span><span><kbd>L</kbd> rendering and colours</span><span><kbd>D</kbd> drawing sheet</span><span><kbd>T</kbd> spin the view</span><span><kbd>H</kbd> hide the part under the pointer · <kbd>Shift</kbd> <kbd>H</kbd> show all</span><span><kbd>U</kbd> isolate the part under the pointer</span><span><kbd>X</kbd> see through it</span><span><kbd>Esc</kbd> clear selection</span><span>drag: orbit · right drag: pan · wheel: zoom</span><span><kbd>?</kbd> or <kbd>F1</kbd> this help</span><span><kbd>W</kbd> schedule panel</span><span><kbd>R</kbd> requirements</span><span><kbd>P</kbd> play the model (<kbd>Esc</kbd> stops)</span></div>
  <p class="small">Geometry by the Manifold library, drawing by three.js, both bundled here, so it works offline. Sizes are millimetres. © 2026 TaskIAP. Released under the MIT licence.</p>`;
  // a box to find a word: rows that don't mention what is typed are hidden
  $("#sheetBody").insertAdjacentHTML("afterbegin", `<p class="small" id="helpToc">Jump to: <a href="#" data-to="Questions">questions</a> · <a href="#" data-to="Modelling words, in Sprout">words</a> · <a href="#" data-to="Keys">keys</a></p>`);
  $("#helpToc").onclick = ev => { const a = ev.target.closest("[data-to]"); if (!a) return; ev.preventDefault(); const h = [...$("#sheetBody").querySelectorAll("h4")].find(x => x.textContent.startsWith(a.dataset.to)); if (h) h.scrollIntoView({ behavior: "smooth", block: "start" }); };
  $("#sheetBody").insertAdjacentHTML("afterbegin", `<input id="helpFind" type="search" placeholder="Find a word: shell, risk, calendar…" aria-label="Find in the help" style="width:100%;margin:12px 0 10px;padding:7px 10px;border-radius:8px;border:1px solid #ccc;font:14px var(--sans)">`);
  $("#helpNew").onclick = ev => { ev.preventDefault(); $("#sheet").hidden = true; whatsNew(true); };
  $("#helpFind").oninput = e => { const q = e.target.value.trim().toLowerCase(); let hits = 0;
    for (const el of $("#sheetBody").querySelectorAll("table.api tr, .faq details, .keys > span")) { const hit = !q || el.textContent.toLowerCase().includes(q); el.hidden = !hit; if (hit) hits++; if (el.tagName === "DETAILS") el.open = !!q && hit; }
    $("#helpNone").hidden = !q || hits > 0; };
  $("#helpFind").insertAdjacentHTML("afterend", `<p class="small" id="helpNone" hidden role="status">Nothing in the help mentions that. Try a shorter word, or Ctrl+K to find a command.</p>`);
  $("#sheetBody").querySelector(".faq").onclick = ev => { const a = ev.target.closest("[data-help]"); if (!a) return; ev.preventDefault(); $("#sheet").hidden = true; openTour(); };
  $("#sheetTitle").textContent = "Help"; $("#sheet").hidden = false; matchMedia("(pointer:fine)").matches ? $("#helpFind").focus() : $("#sheetClose").focus();
}
$("#bHelp").onclick = help;
for (const b of document.querySelectorAll("#hud button, #cmdBtns button")) if (!b.getAttribute("aria-label") && b.title) b.setAttribute("aria-label", b.title.split(/[:(]/)[0].trim());
// U88: the editor's hint about numbers goes once a number has been used (it stays in the help)
if (store.get("pide.knowsNumbers", false)) document.body.classList.add("knowsNumbers");
$("#ovIn").addEventListener("pointerdown", e => { if (e.target.closest(".num") && !document.body.classList.contains("knowsNumbers")) { store.set("pide.knowsNumbers", true); setTimeout(() => document.body.classList.add("knowsNumbers"), 4000); } });
$("#sbMid").addEventListener("click", () => { const it = selected && items.get(selected); if (it && it.line) editor.goLine(it.line); });
$("#sbLeft").addEventListener("click", () => { if (phone()) document.body.classList.add("treeOpen"); select("root"); $("#treeIn").scrollTop = 0; inset(); });
$("#errBar").addEventListener("click", () => { const l = broken ? broken.line : 0, out = !broken && model && model.features.find(f => f.failed); const n = l || (out && out.line); if (n) editor.goLine(n); });
// phones: the less-used buttons live in a menu
// ---- Import: an SVG or DXF drawing becomes a shape written into the code; an STL or OBJ mesh becomes a reference part
// kept in this browser under the file's name (the code only names it).
const b64 = a => { let s = ""; const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s, Kind) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Kind(u.buffer); };
for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith("pide.ref.")) { try { const r = JSON.parse(localStorage.getItem(k)); references.set(k.slice(9), { positions: unb64(r.p, Float32Array), triangles: unb64(r.t, Uint32Array) }); } catch (e) {} } }
// new top-level lines go in above the first part or assembly, so what follows can use them
function writeAbove(code) {
  if(harbour&&doc.reference)return;
  const lines = editor.code.split("\n"), at = lines.findIndex(l => /^[a-z][\w-]* : (part|assembly|reference)\b/.test(l));
  if (at < 0) lines.push(...(lines[lines.length - 1] === "" ? [] : [""]), ...code.replace(/\n$/, "").split("\n"), ""); else lines.splice(at, 0, ...code.replace(/\n$/, "").split("\n"), "");
  editor.setCode(lines.join("\n")); rebuild(); editor.goLine((at < 0 ? lines.length - 2 : at + 1), false);
}
// a name for what a file brings in that nothing in the model, and no word of Sprout's, already has: circle.svg must not
// become a shape called circle (every circle in the model would then be it), nor plate.stl a second plate
function freeWord(base) {
  const taken = new Set([...VOCABULARY_WORDS, ...editor.code.split("\n").map(l => (/^\s*([\w-]+)\s*:/.exec(l) || [])[1]).filter(Boolean)]);
  let word = base, n = 2; while (taken.has(word)) word = base + "-" + n++; return word;
}
async function importFile(file) {
  const name = file.name, kind = (name.match(/\.([a-z0-9]+)$/i) || [])[1] || "";
  try {
    if (/^(svg|dxf)$/i.test(kind)) {
      const text = await file.text(), outlines = /^svg$/i.test(kind) ? svgOutlines(text) : dxfOutlines(text), made = outlinesToSprout(name, outlines, name);
      const word = freeWord(made.word);
      writeAbove(made.code.split(made.word + " :").join(word + " :").split(`[${made.word},`).join(`[${word},`));
      toast(`${made.outlines} outline${made.outlines === 1 ? "" : "s"} from ${name} ${made.outlines === 1 ? "is" : "are"} now the shape ${word}${outlines.units ? `, drawn in ${outlines.units} and brought to millimetres` : ""}${outlines.open ? ` (${outlines.open} open run${outlines.open === 1 ? " was" : "s were"} left out)` : ""}`);
      return { word, outlines: made.outlines, open: outlines.open || 0 };
    }
    // a project saved by the schedule-based estimate: written out as Sprout, opened in place of the blank model
    if (/^json$/i.test(kind)) {
      let j = null; try { j = JSON.parse(await file.text()); } catch (e) {}
      if (!isEstimateProject(j)) { toast("That JSON is not a project saved by the schedule-based estimate"); return null; }
      const code = projectToSprout(j); store.set("pide.code.blank", code); openDoc("blank");
      toast(`${j.name}: ${j.activities.length} activities brought in as Sprout packages (Revert brings the blank model back)`); return { activities: j.activities.length, lines: code.split("\n").length };
    }
    // a CSV is a schedule when its heading row says so (activities, tasks); any other CSV is data for the model
    if (/^(csv|tsv)$/i.test(kind) && !/task|activity/i.test((await file.slice(0, 2000).text()).split("\n")[0])) return addOtherFile(name, new Uint8Array(await file.arrayBuffer()));
    if (/^(png|jpe?g|webp|gif|step|stp|tiff?|pdf)$/i.test(kind)) return addOtherFile(name, new Uint8Array(await file.arrayBuffer()));
    if (/^(xer)$/i.test(kind) || (/^csv$/i.test(kind) && model && model.assembly)) {
      if (!model || !model.assembly) { toast("A schedule goes into an assembly: open or write one first"); return null; }
      return await planImport(file);
    }
    if (/^(stl|obj)$/i.test(kind)) {
      const mesh = readMesh(await file.arrayBuffer(), name); references.set(name, mesh);
      let kept = true; try { const packed = JSON.stringify({ p: b64(mesh.positions), t: b64(mesh.triangles) }); if (packed.length > 2500000) throw new Error("big"); localStorage.setItem("pide.ref." + name, packed); } catch (e) { kept = false; }
      const had = (new RegExp(`^\\s*([\\w-]+)\\s*:\\s*reference "${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`, "m").exec(editor.code) || [])[1];   // brought in again: the name it has
      const word = had || freeWord(name.toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/^(\d)/, "mesh-$1") || "mesh");
      if (!new RegExp(`reference "${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`).test(editor.code)) writeAbove(`-- ${name}: a mesh brought in as a reference part (${mesh.triangles.length / 3} triangles)\n${word} : reference "${name}"\n`); else rebuild();
      toast(`${name} is in as the reference part ${word}: ${mesh.triangles.length / 3} triangles` + (kept ? "" : ". It is too big to keep in this browser, so it will need bringing in again next time"));
      return { word, triangles: mesh.triangles.length / 3, kept };
    }
    toast("Import takes an SVG or DXF drawing, an STL or OBJ mesh, a CSV, an image, a STEP or GeoTIFF file (kept as they are), or a schedule");
  } catch (e) { toast(`Couldn't bring ${name} in: ${e.message}`); return { error: e.message }; }
}
// ---- the code's own menu: copy it, save it as a file, open a file, and the size of its text
function textSize(px) {
  px = Math.max(10, Math.min(22, Math.round(px))); store.set("pide.textSize", px);
  document.documentElement.style.setProperty("--FS", px + "px"); document.documentElement.style.setProperty("--LH", Math.round(px * 1.54) + "px");
  editor.measure(); editor.setCode(editor.code); return px;
}
// files that are not Sprout (an image, a survey CSV) ride along with a folder model; they are kept here until saved
let otherFiles = [], outsideCells = [];
// the model's outside files (§9): read through their prototypes, given to the model by their bare names, kept with the
// model in this browser (IndexedDB) and in its .ace; meshes become reference parts as before
async function setOtherFiles(list, keep = true) {
  otherFiles = list; outsideCells = [];
  for (const f of list) { try { outsideCells.push(await readOutside(f)); } catch (e) { outsideCells.push({ path: f.path, name: cellName(f.path), kind: kindOf(f.path), loss: `${f.path}: could not be read (${e.message})`, fields: [] }); } }
  for (const f of list) if (kindOf(f.path) === "mesh") { try { references.set(f.path.split("/").pop(), readMesh(f.data.buffer ? f.data.buffer.slice(f.data.byteOffset, f.data.byteOffset + f.data.byteLength) : f.data, f.path)); } catch (e) {} }
  setOutside(outsideSprout(outsideCells), outsideCells.filter(c => c.sprout));
  if (keep && !doc.tour) { try { if (list.length) await kvPut("files:" + doc.id, list.map(f => ({ path: f.path, data: f.data }))); else await kvDel("files:" + doc.id); } catch (e) {} }
  rebuild(true);
}
async function loadOtherFiles() { let list = []; try { list = (!doc.tour && await kvGet("files:" + doc.id)) || []; } catch (e) {} if (list.length || otherFiles.length) await setOtherFiles(list.map(f => ({ ...f, sprout: false })), false); }
// a file added to the model: into the folder for its kind, under its own name (a name already taken gets -2)
async function addOtherFile(name, bytes) {
  const kind = kindOf(name), base = FOLDER[kind] + "/" + name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  let path = base, n = 2; while (otherFiles.some(f => f.path === path)) path = base.replace(/(\.[^.]+)$/, `-${n++}$1`);
  await setOtherFiles([...otherFiles, { path, data: bytes, sprout: false }]);
  const c = outsideCells.find(x => x.path === path); opened.add("files");
  toast(`${path} is in the model as ${c.name}${c.summary ? ` (${c.summary})` : ""}. ${c.loss.replace(/^[^:]+: /, "")}`);
  return c;
}
// Convert to Sprout: what doesn't come across is said first; then the Sprout file takes the file's place and its name
async function convertOther(path) {
  const c = outsideCells.find(x => x.path === path); if (!c || !c.convert) { toast(`${path} has nothing that can become Sprout: it stays as it is`); return null; }
  const conv = c.convert();
  if (!confirm(`Convert ${path} to Sprout, as ${conv.path}?\n\nNot carried across:\n- ${conv.lost.join("\n- ")}\n\nThe Sprout file becomes the truth and ${path} leaves the model. Save as .ace first if you want to keep the original.`)) return null;
  let code = editor.code; if (!isFolder(code)) code = `-- ===== file ${fileBase()}.sp\n` + code;
  code = code.replace(/\n*$/, "\n") + `-- ===== file ${conv.path}\n` + conv.text;
  otherFiles = otherFiles.filter(f => f.path !== path);
  editor.setCode(code); store.set("pide.code." + doc.id, editor.code); await setOtherFiles(otherFiles); traceNow(`${path} converted to Sprout`);
  toast(`${path} is now ${conv.path}: ${c.name} reads the same, from Sprout`); return conv;
}
async function openCode(file) {
  let text, what = file.name;
  if (/\.(ace|zip)$/i.test(file.name)) { const files = await fromAce(await file.arrayBuffer()); await setOtherFiles(files.filter(f => f.sprout === false)); text = joinFiles(files.filter(f => f.sprout !== false)); what = `${file.name} (${files.length} file${files.length === 1 ? "" : "s"})`; }
  else { text = (await file.text()).replace(/\r\n/g, "\n"); if (otherFiles.length) await setOtherFiles([]); }
  editor.setCode(text, false); rebuild(true); store.set("pide.code." + doc.id, editor.code); toast(`Opened ${what} in place of this model's code (Revert brings the original back)`);
}
// the model's files: the editor's text split at its file lines (a model with none is one file)
const modelFiles = () => [...splitText(editor.code, fileBase() + ".sp"), ...otherFiles];
// ---- tracking changes, in the Sprout code itself: a change line for each, newest first, with the estimate and the
// finish as they stood after it, so the next change can say what it did. And the export for git.
function standsNow() {
  const e = hasPrices() ? estimateOf(model) : null, f = sched ? (sched.forecast || forecast(sched, 5000, 1, e)) : null;
  return { estimate: e ? Math.round(e.total) : null, finish: sched ? sched.last : null, p80: f ? f.p80 : null, currency: e ? e.currency : "" };
}
function impactText(was, now) {
  const bits = [];
  if (was && was.estimate !== null && now.estimate !== null && Math.abs(now.estimate - was.estimate) >= 1) bits.push(`estimate ${now.estimate > was.estimate ? "+" : "−"}${money(Math.abs(now.estimate - was.estimate), now.currency)}`);
  if (was && was.finish !== null && now.finish !== null && now.finish !== was.finish) { const d = workdays(now.finish) - workdays(was.finish); bits.push(`finish ${Math.abs(d)} working day${Math.abs(d) === 1 ? "" : "s"} ${d > 0 ? "later" : "sooner"}`); }
  return bits.join("; ");
}
function recordChange(what, why, by) {
  if (!model) return null; const s = JSON.stringify, now = standsNow(), last = (model.changes || [])[0] || null, today = Math.floor(Date.now() / 86400000);
  const impact = impactText(last, now);
  const line = `  change [${s(what)}, on : ${dayISO(today)}${by ? `, by : ${s(by)}` : ""}${why ? `, why : ${s(why)}` : ""}${now.estimate !== null ? `, estimate : ${now.estimate}` : ""}${now.finish !== null ? `, finish : ${dayISO(now.finish)}` : ""}]${impact ? `   -- ${impact}` : ""}`;
  const lines = editor.code.split("\n"), at = lines.findIndex(l => /^changes : \[\s*$/.test(l));
  if (at >= 0) lines.splice(at + 1, 0, line);
  else { let k = 0; while (k < lines.length && /^\s*--/.test(lines[k])) k++; lines.splice(k, 0, "-- what changed, newest first (Record a change, in the code menu)", "changes : [", line, "]", ""); }
  editor.setCode(lines.join("\n")); store.set("pide.code." + doc.id, editor.code); rebuild();
  toast(`Change recorded${impact ? ": " + impact : ""}`); return { line, impact };
}
// ===================================================================== GIS, light: the anchor, the map, the sun
// The anchor is Sprout (site : anchor [latitude, longitude, turn : 20]). The Site panel shows the map under the model
// and puts the sun where it would be at that place on a date and a solar time; anchoring writes the line for you.
const gis = { map: false, sun: false, date: new Date(new Date().getFullYear(), 5, 21), hour: 15, mapKey: "", busy: false };
const anchorOf = () => model && model.anchor;
function gisLight() { const a = anchorOf(); if (!a || !gis.sun) return null; const s = sunAt(a.latitude, dayOfYear(gis.date), gis.hour), l = sunLight(a, s); return { ...l, colour: s.up < 8 ? "#ffb070" : null, strength: s.up < 0 ? 0.25 : null, shadows: true }; }
function gisAfterBuild() { const a = anchorOf(); if (gis.map && a) gisMap(); else if (!a && view.map) { view.setMap(null); $("#mapCredit").hidden = true; } if (!$("#site").hidden) sitePanel(); toStoreSoon(); }
// the model in the engine's store, for SQL and PULSE (decision 52): its site row (the anchor, as its Sprout says) and its
// elements, each box in site metres (x east, y north on plan, z up), once it is anchored. Derived: rebuilt from the
// source after each build, only what changed written, what this build no longer has taken out. What was last written
// is kept here per model (each row's JSON), so a rebuild compares with it and doesn't read 11,000 rows back; the first
// build of a model after a load, or after another tab wrote rows, reads them from the store instead.
let toStoreT = 0; const toStoreSoon = () => { clearTimeout(toStoreT); toStoreT = setTimeout(toStore, 800); };
const stored = new Map(); Store.heard(kinds => { if (kinds.some(k => k.startsWith("model-"))) stored.clear(); });
async function toStore() {
  if (harbour || !model) return; const id = doc.id, a = anchorOf(), project = tkProject() || id, m = v => Math.round(v) / 1000, want = new Map();
  if (a) want.set("model-sites\0" + id, { id, model: id, project, title: doc.title, latitude: a.latitude, longitude: a.longitude, turn: a.turn || 0, storeys: (model.storeys || []).map(s => s.title) });
  for (const e of a && model.assembly ? elementsNow() : []) want.set(`model-elements\0${id}/${e.name}`, { id: `${id}/${e.name}`, model: id, element: e.name, project, part: e.part, ifc: e.ifc, uniformat: e.uniformat, storey: e.storey, package: e.package, tag: e.tag,
    box: [m(e.box.min[0]), m(e.box.max[0]), m(-e.box.max[2]), m(-e.box.min[2]), m(e.box.min[1]), m(e.box.max[1])] });
  let was = stored.get(id);
  if (!was) { const had = await Store.query("select kind, id, data from records where (kind = 'model-elements' and data->>'model' = ?1) or (kind = 'model-sites' and id = ?1)", [id]).catch(() => null); if (!had || id !== doc.id) return; was = new Map(had.map(r => [r.kind + "\0" + r.id, r.data])); }
  const now = new Map([...want].map(([k, d]) => [k, JSON.stringify(d)])), put = [...now].filter(([k, j]) => was.get(k) !== j).map(([k, j]) => [...k.split("\0"), j, 0]);
  const del = [...was.keys()].filter(k => !now.has(k)).map(k => k.split("\0"));
  stored.set(id, now); await Store.write(put, del); return put.length + del.length;
}
async function gisMap(force = false) {
  const a = anchorOf(); if (!a) return; const bb = view.box(); if (bb.isEmpty()) return;
  const size = bb.getSize ? Math.max(...bb.getSize(new (bb.min.constructor)()).toArray()) : 0;
  const metres = Math.max(300, Math.ceil(size / 1000 * 3 / 100) * 100), key = [a.latitude, a.longitude, a.turn, metres].join();
  if (!force && key === gis.mapKey) return; if (gis.busy) return; gis.busy = true; gis.mapKey = key;
  try {
    const m = await mapAround(a, metres); if (!gis.map) return;
    view.setMap(m.canvas, metres * 1000, a.turn); $("#mapCredit").hidden = m.missing === m.total;
    gis.note = m.missing === m.total ? `The map tiles couldn't be fetched (offline, or blocked): the ground is plain` : m.missing ? `${m.missing} of ${m.total} map tiles couldn't be fetched` : `${metres} m of map at zoom ${m.zoom}`;
  } finally { gis.busy = false; if (!$("#site").hidden) sitePanel(); }
}
function sitePanel() {
  const a = anchorOf(), el = $("#siteBody");
  if (!a) {
    el.innerHTML = `<p class="muted">This model has no place on Earth yet. Give it one: a latitude and longitude for its origin, and the compass bearing its plan's north points to. It is written into the code as one line.</p>
      <div class="row3"><label>Latitude<input id="gLat" type="number" step="any" value="43.651"></label><label>Longitude<input id="gLon" type="number" step="any" value="-79.383"></label><label>Turn °<input id="gTurn" type="number" step="any" value="0"></label></div>
      <div class="row2"><button id="gHere" class="btn2">Use my location</button><button id="gAnchor" class="btn2 main">Anchor it here</button></div>`;
    $("#gAnchor").onclick = () => anchorHere(+$("#gLat").value, +$("#gLon").value, +$("#gTurn").value);
    $("#gHere").onclick = () => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => { $("#gLat").value = p.coords.latitude.toFixed(5); $("#gLon").value = p.coords.longitude.toFixed(5); toast("Your location is in the boxes: Anchor it here to use it"); }, () => toast("This browser didn't give a location"), { timeout: 10000 }) : toast("This browser has no location");
    return;
  }
  const s = sunAt(a.latitude, dayOfYear(gis.date), gis.hour), day = daylight(a.latitude, dayOfYear(gis.date));
  const iso = `${gis.date.getFullYear()}-${String(gis.date.getMonth() + 1).padStart(2, "0")}-${String(gis.date.getDate()).padStart(2, "0")}`;
  el.innerHTML = `<p>Anchored at <b>${Math.abs(a.latitude).toFixed(4)}° ${a.latitude >= 0 ? "N" : "S"}, ${Math.abs(a.longitude).toFixed(4)}° ${a.longitude >= 0 ? "E" : "W"}</b>; ${turnWords(a.turn)} · <a href="#" id="gLine">line ${a.line}</a></p>
    <label class="tg"><input type="checkbox" id="gMap"${gis.map ? " checked" : ""}> The map under the model</label>
    <p class="muted" id="gNote">${esc(gis.map ? gis.note || "Fetching the map…" : "")}</p>
    <label class="tg"><input type="checkbox" id="gSun"${gis.sun ? " checked" : ""}> The sun as it would be there</label>
    <div class="row3"><label>Date<input id="gDate" type="date" value="${iso}"></label><button id="gNow" class="btn2" style="align-self:end" title="Today, and the sun's time now at this longitude">Now</button></div>
    <label>Solar time ${hoursText(gis.hour)}<input id="gHour" type="range" min="4" max="21" step="0.25" value="${gis.hour}" aria-valuetext="${hoursText(gis.hour)} solar time"></label>
    <p class="sunread" aria-live="polite">${sunWords(s)}</p>
    <p class="muted small">${day.always === "day" ? "The sun doesn't set that day" : day.always === "night" ? "The sun doesn't rise that day" : `Sunrise ${hoursText(day.rise)}, sunset ${hoursText(day.set)}: ${hoursText(day.hours)} of daylight`}; at noon ${Math.round(day.noon)}° up.</p>
    <p class="muted small">A flat local frame: right for a site a few kilometres across. Solar time, not clock time. Map tiles come from OpenStreetMap when you turn the map on.</p>`;
  $("#gLine").onclick = e => { e.preventDefault(); editor.goLine(a.line); };
  // now: today's date, and solar time from the clock and the longitude (15° to the hour), not the time zone's
  $("#gNow").onclick = () => { const d = new Date(); gis.date = new Date(d.getFullYear(), d.getMonth(), d.getDate()); gis.hour = Math.max(4, Math.min(21, ((d.getUTCHours() + d.getUTCMinutes() / 60 + a.longitude / 15) % 24 + 24) % 24)); gis.sun = true; view.setModelLight(gisLight() || model.light); sitePanel(); };
  $("#gMap").onchange = e => { gis.map = e.target.checked; if (gis.map) gisMap(true); else { view.setMap(null); $("#mapCredit").hidden = true; gis.mapKey = ""; view.setLook({ grid: view.look.grid }); } sitePanel(); };
  $("#gSun").onchange = e => { gis.sun = e.target.checked; view.setModelLight(gisLight() || model.light); sitePanel(); };
  $("#gDate").onchange = e => { const [y, m, d] = e.target.value.split("-").map(Number); if (y) { gis.date = new Date(y, m - 1, d); view.setModelLight(gisLight() || model.light); sitePanel(); } };
  $("#gHour").oninput = e => { gis.hour = +e.target.value; view.setModelLight(gisLight() || model.light); const s2 = sunAt(a.latitude, dayOfYear(gis.date), gis.hour); e.target.previousSibling.textContent = `Solar time ${hoursText(gis.hour)}`; e.target.setAttribute("aria-valuetext", `${hoursText(gis.hour)} solar time`); $(".sunread").textContent = sunWords(s2); };
}
// where the sun is, in words: how high, and the side it shines from
const sunWords = s => s.up > 0 ? `Sun ${Math.round(s.up)}° up, from the ${compass(s.bearing)} (bearing ${Math.round(s.bearing)}°)` : "The sun is below the horizon";
function anchorHere(lat, lon, turn = 0) {
  if (!isFinite(lat) || !isFinite(lon)) { toast("A latitude and a longitude, in degrees"); return; }
  // the same limits the model holds an anchor to, said here before a line is written that the model would refuse
  if (Math.abs(lat) > 85 || Math.abs(lon) > 180) { toast(Math.abs(lat) > 85 && Math.abs(lon) <= 85 ? "Latitude first, then longitude: latitude is between -85 and 85" : "Latitude between -85 and 85, longitude between -180 and 180"); return; }
  if (!isFinite(turn)) turn = 0; undoPoint("Anchored on Earth");
  const taken = editor.code.split("\n"), name = ["location", "site-anchor", "anchor-1"].find(n => !taken.some(l => new RegExp(`^\\s*${n}\\s*:`).test(l))) || freeName("anchor", taken), line = `-- where it is on Earth: its origin's latitude and longitude, and the bearing its plan's north points to\n${name} : anchor [${lat}, ${lon}, turn : ${turn}]\n`;
  if (isFolder(editor.code)) { editor.setCode(editor.code.replace(/\n*$/, "\n") + `-- ===== file site/anchor.sp\n` + line); store.set("pide.code." + doc.id, editor.code); rebuild(); }
  else { const lines = editor.code.split("\n"), at = lines.findIndex(l => /^[\w-]+\s*:\s*(part|assembly)\b/.test(l)); lines.splice(at < 0 ? lines.length : at, 0, ...line.replace(/\n$/, "").split("\n"), ""); editor.setCode(lines.join("\n")); store.set("pide.code." + doc.id, editor.code); rebuild(); }
  gis.map = true; gis.sun = true; traceNow("anchored on Earth"); toast("Anchored: the map and the sun come from it now");
}
function toggleSite(open = $("#site").hidden) {
  if (open) { toggleLook(false); toggleInspect(false, false); toggleEstimate(false); $("#history").hidden = true; $("#library").hidden = true; if (!$("#plan").hidden) togglePlan(false); if (anchorOf() && !gis.map && !gis.sun) { gis.map = true; gis.sun = true; gisMap(true); view.setModelLight(gisLight() || model.light); } }
  $("#site").hidden = !open; $("#vSite").setAttribute("aria-expanded", open); if (open) sitePanel(); inset();
}
$("#vSite").onclick = () => toggleSite();
$("#siteClose").onclick = () => toggleSite(false);

// the 5 × 5 probability-impact matrix: green to red by score, each risk a ring where it was and a dot where it is now
// Each risk is numbered as in the register (its place in the code), and each band says what it holds, so the matrix
// can be read without hovering. Risks sharing a cell sit apart, up to nine to a cell.
function riskMatrixSVG(reg, width = null) {
  const cell = 38, x0 = 50, y0 = 6, W = x0 + 5 * cell + 4, H = y0 + 5 * cell + 32, col = (p, i) => { const sc = (p + 1) * (i + 1); return sc >= 15 ? "#f3a39b" : sc >= 6 ? "#f7d58b" : "#bfe3b4"; };
  const CH = ["<10%", "10–30%", "30–50%", "50–70%", "70%+"], IM = ["<0.5%", "0.5–1%", "1–2.5%", "2.5–5%", "5%+"];
  let g = ""; for (let p = 0; p < 5; p++) for (let i = 0; i < 5; i++) g += `<rect x="${x0 + i * cell}" y="${y0 + (4 - p) * cell}" width="${cell - 2}" height="${cell - 2}" rx="4" fill="${col(p, i)}"><title>chance ${CH[p]}, impact ${IM[i]}: ${["low", "medium", "high"][(p + 1) * (i + 1) >= 15 ? 2 : (p + 1) * (i + 1) >= 6 ? 1 : 0]}</title></rect>`;
  for (let p = 0; p < 5; p++) g += `<text x="${x0 - 4}" y="${y0 + (4 - p) * cell + cell / 2 + 2}" text-anchor="end" font-size="8" fill="#666">${CH[p]}</text>`;
  for (let i = 0; i < 5; i++) g += `<text x="${x0 + i * cell + cell / 2 - 1}" y="${y0 + 5 * cell + 9}" text-anchor="middle" font-size="8" fill="#666">${IM[i]}</text>`;
  // where each sits in its cell: the risks in one cell counted in turn, so two never land on one spot
  const seen = new Map(), slot = b => { const key = b.p + "," + b.i, k = seen.get(key) || 0; seen.set(key, k + 1); return k; };
  const at = (b, k) => [x0 + b.i * cell + cell / 2 - 1 + ((k % 3) - 1) * 11, y0 + (4 - b.p) * cell + cell / 2 - 1 + (Math.floor(k / 3) % 3 - 1) * 11];
  const was = reg.map(r => at(r.was, slot(r.was))), now = reg.map((r, k) => !r.now ? null : r.now.p === r.was.p && r.now.i === r.was.i ? was[k] : at(r.now, slot(r.now)));
  reg.forEach((r, k) => { const [ax, ay] = was[k], n = r.n || k + 1; g += `<circle data-n="${n}" cx="${ax}" cy="${ay}" r="6" fill="none" stroke="#333" stroke-width="1.2"><title>${n}. ${esc(r.what)}: before, ${Math.round(r.before * 100)}%</title></circle>`;
    if (now[k]) { const [bx, by] = now[k]; if (bx !== ax || by !== ay) g += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#333" stroke-width="1" stroke-dasharray="2 2"/>`; g += `<circle data-n="${n}" cx="${bx}" cy="${by}" r="6" fill="#1c1f24" style="cursor:pointer"><title>${n}. ${esc(r.what)}: now, ${Math.round(r.chance * 100)}%, ${r.level}</title></circle><text x="${bx}" y="${by + 3}" text-anchor="middle" font-size="8" font-weight="700" fill="#fff" pointer-events="none">${n}</text>`; }
    else g += `<text x="${ax}" y="${ay + 3}" text-anchor="middle" font-size="8" fill="#333" pointer-events="none">${n}</text>`; });
  g += `<text x="${x0 + 2.5 * cell}" y="${y0 + 5 * cell + 24}" text-anchor="middle" font-size="10" fill="#666">impact →</text><text x="9" y="${y0 + 2.5 * cell}" font-size="10" fill="#666" transform="rotate(-90 9 ${y0 + 2.5 * cell})" text-anchor="middle">chance →</text>`;
  const lv = l => reg.filter(r => r.now && r.level === l).length;
  return `<svg class="riskmatrix" viewBox="0 0 ${W} ${H}" width="${width || W}" role="img" aria-label="Probability-impact matrix of ${reg.length} risk${reg.length === 1 ? "" : "s"}: ${lv("high")} high, ${lv("medium")} medium, ${lv("low")} low, ${reg.filter(r => !r.now).length} closed"${width ? ` style="max-width:100%;height:auto"` : ""}>${g}</svg>`;
}
// ===================================================================== BASIS parts: copied in with their revision
const harbourParts=harbour?harbourLibrary($("#libAll"),$("#libFind"),{open:openHarbourPart,describe:([e,c])=>{
  $("#harbourScope").textContent=`${e.toLocaleString()} SITE elements · ${c.toLocaleString()} CORE components`;
}}):null;
if(harbour){
  $("#hp-open").hidden=false;$("#hp-open").onclick=()=>toggleLibrary();
  $("#doc").setAttribute("aria-label","Current Harbour part");
  $("#doc").onclick=()=>toggleLibrary(true);
  $("#emptyHint").textContent="Choose a recorded component in Harbour parts.";
  $("#library").classList.add("hp");
  $("#library").setAttribute("aria-label","Harbour Island parts");
  $("#library .lkhead span").textContent="Harbour Island parts";
  $("#library > p").textContent="Browse every stored SITE element and CORE component. CAD references are view-only.";
  $("#libFind").placeholder="Search the full Harbour portfolio…";
  for(const id of ["bNew","bTour","bShare","bImport"])$("#"+id).hidden=true;
  for(const id of ["bNew","bTour","bShare","bImport"])document.querySelector(`[data-for="${id}"]`)?.remove();
}
function libraryPanel() {
  if(harbour){$("#libMine").replaceChildren();harbourParts.show();return}
  const mine = libraryCopies(editor.code);
  $("#libMine").innerHTML = mine.length ? `<h4>In this model</h4>` + mine.map(c => `<div class="lrow${c.superseded ? " old" : ""}"><span><b>${esc(c.name)}</b> <small>${esc(c.lib)} rev ${esc(c.rev)}${c.superseded ? ` · ⚑ superseded: the library is at rev ${esc(c.latest)}${c.edited ? "; edited in this model" : ""}` : c.unknown ? " · ⚑ from a library this Xtrůd doesn't have: kept as copied" : c.edited ? " · edited in this model" : " · current"}</small></span>${c.superseded ? `<button class="btn2" data-update="${c.line}">Update…</button>` : `<button class="btn2" data-goline="${c.line}">Show</button>`}</div>`).join("") : "";
  const q = (($("#libFind") || {}).value || "").trim().toLowerCase(), wanted = (id, t) => !q || id.includes(q) || t.toLowerCase().includes(q);
  $("#libAll").innerHTML = PART_LIBRARIES.map(l => [l, Object.entries(l.parts).filter(([id, t]) => wanted(id, t))]).filter(([, ps]) => ps.length).map(([l, ps]) => `<h4>${esc(l.title)} · ${esc(l.lib)} rev ${esc(l.rev)}</h4>` + ps.map(([id, t]) => `<div class="lrow"><span>${esc((/part "([^"]+)"/.exec(t) || [])[1] || id)}<small>${esc(id)}</small></span><button class="btn2" data-add="${esc(l.lib)}/${esc(id)}">Add</button></div>`).join("")).join("") || `<p class="muted">No library part matches ${esc(q)}</p>`;
  if (false) $("#libAll").innerHTML = PART_LIBRARIES.map(l => `<h4>${esc(l.title)} · ${esc(l.lib)} rev ${esc(l.rev)}</h4>` + Object.entries(l.parts).map(([id, t]) => `<div class="lrow"><span>${esc((/part "([^"]+)"/.exec(t) || [])[1] || id)}<small>${esc(id)}</small></span><button class="btn2" data-add="${esc(l.lib)}/${esc(id)}">Add</button></div>`).join("")).join("");
}
function toggleLibrary(open = $("#library").hidden) {
  if (open) { toggleLook(false); toggleInspect(false, false); toggleEstimate(false); $("#history").hidden = true; if (!$("#plan").hidden) togglePlan(false); }
  $("#library").hidden = !open; if (open) libraryPanel(); inset();
}
$("#libClose").onclick = () => toggleLibrary(false);
if(!harbour)$("#libFind").addEventListener("input", () => libraryPanel());
// add: a copy, under a free name, in its own file when the model is a folder of files, else above the first part
function addLibraryPart(lib, id) {
  if(harbour)return null;
  const p = libraryPart(lib, id); if (!p) return null; undoPoint(`${id} from the library`);
  const taken = new Set(editor.code.split("\n").map(l => (/^\s*([\w-]+)\s*:/.exec(l) || [])[1]).filter(Boolean)); let name = id, n = 2; while (taken.has(name)) name = `${id}-${n++}`;
  const text = p.text.replace(/^[\w-]+ :/, name + " :");
  if (isFolder(editor.code)) {
    const lines = editor.code.split("\n"), at = lines.findIndex(l => /^-- ===== file assembly\//.test(l));
    lines.splice(at < 0 ? lines.length : at, 0, `-- ===== file parts/${name}.sp`, ...text.replace(/\n$/, "").split("\n"), "");
    editor.setCode(lines.join("\n")); store.set("pide.code." + doc.id, editor.code); rebuild();
  } else writeAbove(text);
  traceNow(`${name} added from ${lib} rev ${p.rev}`); toast(`${name} copied in from ${lib} rev ${p.rev}: it won't change unless you update it`); if (!$("#library").hidden) libraryPanel();
  return name;
}
// update: the difference first (and a warning when the copy was edited here), then the copy is replaced, keeping its name
function updateLibraryPart(line, yes) {
  const c = libraryCopies(editor.code).find(x => x.line === +line); if (!c || !c.superseded) return null;
  const now = libraryPart(c.lib, c.id).text.replace(/^[\w-]+ :/, c.name + " :").replace(/\n$/, ""), diff = lineDiff(c.text.replace(/\n$/, ""), now).filter(l => !l.startsWith("  "));
  if (!(yes || confirm(`Update ${c.name} from ${c.lib} rev ${c.rev} to rev ${c.latest}?\n\n${diff.join("\n")}${c.edited ? `\n\n⚑ ${c.name} was edited in this model since it was copied: those edits are among the lines taken out.` : ""}`))) return null;
  undoPoint(`${c.name} updated`); const lines = editor.code.split("\n"); lines.splice(c.block.from, c.block.to - c.block.from, ...now.split("\n"));
  editor.setCode(lines.join("\n")); store.set("pide.code." + doc.id, editor.code); rebuild(); traceNow(`${c.name} updated to ${c.lib} rev ${c.latest}`);
  toast(`${c.name} is at ${c.lib} rev ${c.latest} now`); if (!$("#library").hidden) libraryPanel(); return diff;
}
$("#library").onclick = e => {
  const a = e.target.closest("[data-add]"), u = e.target.closest("[data-update]"), g = e.target.closest("[data-goline]");
  if (a) { const [lib, id] = a.dataset.add.split("/"); addLibraryPart(lib, id); }
  if (u) updateLibraryPart(u.dataset.update);
  if (g) editor.goLine(+g.dataset.goline);
};

// ===================================================================== TRACE: every save kept, signed and chained
// A save is logged once the code has stood still for a few seconds after a change (and at once after a rename, a split,
// a join or a revert, with a note saying so). An example nobody has changed keeps no log. Issued revisions are frozen;
// their letter goes on the drawing's title block and in the names of exported estimates and schedules.
let trace = null, traceDoc = null, traceSeen = "", traceNote = "", traceStand = { letter: "", text: "" }, traceBusy = false;
async function traceLog() { if (traceDoc !== doc.id || !trace) { traceDoc = doc.id; trace = await openLog(doc.id); } return trace; }
const traceFiles = () => splitText(editor.code, fileBase() + ".sp");
// saves go one after another, never two at once and never dropped
let traceQ = Promise.resolve();
function traceSave(note = "", force = false) { const p = traceQ.then(() => traceSaveNow(note, force)); traceQ = p.catch(() => {}); return p; }
async function traceSaveNow(note, force) {
  if (doc.tour || typeof indexedDB === "undefined") return null;
  traceBusy = true;
  try {
    const log = await traceLog(); if (!log.entries.length && editor.code === doc.code && !force) return null;
    const e = await log.save(traceFiles(), store.get("pide.me", ""), note || traceNote); traceNote = "";
    await traceStanding(); if (!$("#history").hidden) historyPanel(); return e;
  } catch (err) { toast("History: " + err.message); return null; } finally { traceBusy = false; }
}
async function traceStanding() {
  const log = await traceLog(), st = await log.standing(traceFiles());
  traceStand = st.rev ? { letter: st.rev, text: `Rev ${st.rev}` } : st.after ? { letter: st.after + "*", text: `changed since Rev ${st.after}` } : { letter: "", text: "" };
  return st;
}
// note what an edit was, then save at once
function traceNow(note) { traceNote = note; return traceSave(note); }
setInterval(() => { const c = editor.code; if (c === traceSeen && model && !broken && !traceBusy) traceSave(); traceSeen = c; }, 4000);
const whenText = iso => { const d = new Date(iso), ago = (Date.now() - d) / 1000;
  // recent saves as people say them; older ones by date
  if (ago < 60) return "just now"; if (ago < 3600) return `${Math.round(ago / 60)} min ago`; if (ago < 6 * 3600) return `${Math.round(ago / 3600)} h ago`;
  return ftime(d); };
async function historyPanel() {
  const log = await traceLog(), v = await log.verify(), st = await traceStanding();
  $("#histChain").className = v.ok ? "muted" : "bad";
  $("#histChain").textContent = !log.entries.length ? "No saves yet: a save is kept once you change the model and pause." :
    v.ok ? `${v.count} save${v.count === 1 ? "" : "s"}, each signed and chained to the one before: intact. ${v.keys.length === 1 ? "All from " + (v.keys[0] === keyId(log.me) ? "this browser" : "browser " + v.keys[0]) : v.keys.length + " browsers"}.` :
    `The log does not check: ${v.why}. Something changed it outside Xtrůd.`;
  $("#histIssue").textContent = `Issue Rev ${log.nextRev()}…`;
  const rows = [...log.entries].reverse().slice(0, 200).map(e => {
    if (e.kind === "cleared") return `<div class="hrow cleared">${esc(e.note)}, ${whenText(e.gone.from)} to ${whenText(e.gone.to)}: cleared ${whenText(e.at)}${e.by ? " by " + esc(e.by) : ""}</div>`;
    const ch = log.changedIn(e), list = ch.first ? e.files.map(f => f[0]) : [...ch.changed, ...ch.added];
    const now = st.save === e ? `<span class="now">the code now</span>` : "";
    return `<div class="hrow${e.rev ? " rev" : ""}" data-n="${e.n}">${e.rev ? `<span class="rv">Rev ${e.rev}</span>` : ""}<span class="when">${whenText(e.at)}</span> · ${esc(e.by || "no name")} <small>#${e.n}${keyId(e.key) === keyId(log.me) ? "" : " · browser " + keyId(e.key)}</small>${now}` +
      (e.note ? `<div>${esc(e.note)}</div>` : "") +
      `<div class="files">${ch.first ? `<small class="muted">first save, ${e.files.length} file${e.files.length === 1 ? "" : "s"}:</small>` : ""}${list.slice(0, 12).map(p => `<button data-file="${esc(p)}" title="Put ${esc(p)} back as it was in this save; nothing else changes">${esc(p.split("/").pop())}${ch.added.includes(p) ? " (new)" : ""}</button>`).join("") + (list.length > 12 ? `<small>+${list.length - 12}</small>` : "") + (ch.gone.length ? `<small class="muted"> ${ch.gone.length} gone</small>` : "")}</div>` +
      `<div class="acts"><button data-open="${e.n}">Open this save</button></div></div>`;
  }).join("");
  $("#histRows").innerHTML = rows + (log.entries.length > 200 ? `<p class="muted">and ${log.entries.length - 200} older saves</p>` : "");
  const gone = log.clearable(); $("#histClear").hidden = !gone.length;
  $("#histFoot").textContent = log.revisions.length ? `Issued: ${log.revisions.map(r => "Rev " + r.rev).join(", ")}. Issued revisions are frozen and never cleared.${st.after && !st.rev ? ` The code has changed since Rev ${st.after}: drawings say ${st.after}*.` : ""}` : "Tap a file under a save to put just that file back as it was then.";
}
// the revision as exports carry it: -rev-B in a file's name (rev-B-changed when the code has changed since), and a
// first line in a Sprout export
const revSuffix = () => traceStand.letter ? `-rev-${traceStand.letter.replace("*", "-changed")}` : "";
const revLine = () => traceStand.letter ? `-- ${traceStand.letter.endsWith("*") ? `Changed since Rev ${traceStand.letter.slice(0, -1)}: not an issued revision` : `Rev ${traceStand.letter}`}\n` : "";
function toggleHistory(open = $("#history").hidden) {
  if (open) { toggleLook(false); toggleInspect(false, false); toggleEstimate(false); if (!$("#plan").hidden) togglePlan(false); }
  $("#history").hidden = !open; if (open) historyPanel(); inset();
}
$("#histClose").onclick = () => toggleHistory(false);
$("#histSave").onclick = async () => { const note = prompt("A note for this save (optional)", ""); if (note === null) return; const e = await traceSave(note, true); toast(e ? `Saved: #${e.n}` : "Nothing has changed since the last save"); historyPanel(); };
$("#histIssue").onclick = async () => {
  const log = await traceLog(), letter = log.nextRev();
  let by = store.get("pide.me", ""); if (!by) { by = (prompt("Your name, for the record (kept in this browser)") || "").trim(); if (by) store.set("pide.me", by); }
  const note = prompt(`Issue the model as it is now as Rev ${letter}. Rev ${letter} is then frozen: it is never cleared, and drawings and exports carry its letter.\n\nWhat is it issued for? (e.g. "Issued for construction")`, `Issued for review`);
  if (note === null) return;
  try { await log.issue(traceFiles(), by, note); await traceStanding(); toast(`Rev ${letter} issued`); } catch (err) { toast(err.message); }
  historyPanel();
};
$("#histClear").onclick = async () => {
  const log = await traceLog(), gone = log.clearable(), revs = log.revisions;
  if (!gone.length) return;
  if (!confirm(`Clear history between revisions: this removes ${gone.length} save${gone.length === 1 ? "" : "s"} made between Rev ${revs[0].rev} and Rev ${revs[revs.length - 1].rev} (${whenText(gone[0].at)} to ${whenText(gone[gone.length - 1].at)}), and the file texts only they kept.\n\nKept: every issued revision (${revs.map(r => r.rev).join(", ")}), everything before Rev ${revs[0].rev}, and every save after Rev ${revs[revs.length - 1].rev}. A note stays where they were, so the log still checks.\n\nThis can't be undone.`)) return;
  const n = await log.clear(store.get("pide.me", "")); toast(`${n} saves cleared; the issued revisions are untouched`); historyPanel();
};
$("#histRows").onclick = async e => {
  const log = await traceLog(), row = e.target.closest(".hrow"), entry = row && log.entries.find(x => x.n === +row.dataset.n); if (!entry) return;
  const f = e.target.closest("[data-file]"), o = e.target.closest("[data-open]");
  if (o) {
    if (!confirm(`Open save #${entry.n} (${whenText(entry.at)}) in place of the code? The code as it is now is saved first, so nothing is lost.`)) return;
    await traceSave("before opening an earlier save", false);
    const files = await log.filesOf(entry); editor.setCode(joinFiles(files)); store.set("pide.code." + doc.id, editor.code); rebuild(); await traceNow(`opened save #${entry.n} from ${whenText(entry.at)}`);
    toast(`The code is save #${entry.n} again`); return;
  }
  if (f) {
    const path = f.dataset.file, then = (await log.filesOf(entry)).find(x => x.path === path), now = splitText(editor.code, fileBase() + ".sp"), i = now.findIndex(x => x.path === path);
    if (!then) return;
    if (i >= 0 && now[i].text === then.text) { toast(`${path} is already as it was in save #${entry.n}`); return; }
    if (!confirm(`Put ${path} back as it was in save #${entry.n} (${whenText(entry.at)})? Only this file changes; everyone else's work stays as it is.${i < 0 ? "\n\nIt is no longer in the model, so it goes back at the end." : ""}`)) return;
    if (i >= 0) now[i] = { ...now[i], text: then.text }; else now.push({ path, text: then.text });
    if (now.length > 1) for (const x of now) delete x.single;
    editor.replaceAll(joinFiles(now)); store.set("pide.code." + doc.id, editor.code); rebuild(); await traceNow(`${path} put back as in save #${entry.n}`);
    toast(`${path} is as it was in save #${entry.n}`);
  }
};
// rename a name everywhere: the list first, then one edit (one Undo); refused loudly when the new name is taken.
// Undo (Ctrl+Z, or Undo the rename in the code menu) takes the whole rename back while the code is as it left it.
let lastRename = null;
function undoRename() {
  if (!lastRename || editor.code !== lastRename.after) { toast("Nothing to undo: the code has changed since the rename"); return false; }
  const r = lastRename; lastRename = null; editor.replaceAll(r.before); store.set("pide.code." + doc.id, editor.code); rebuild(); toast(`${r.to} is ${r.from} again`); return true;
}
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && lastRename && editor.code === lastRename.after && !/^(INPUT|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); e.stopPropagation(); undoRename(); }
}, true);
function renameName(from, to, yes) {
  // the name offered is the one the selected thing is written under in the code (body, not Boss-Extrude1)
  const selName = () => { const it = selected && items.get(selected), l = it && it.line && editor.code.split("\n")[it.line - 1]; return (l && (/^\s*([\w-]+)\s*:/.exec(l) || [])[1]) || (selected ? selected.replace(/^\w+:/, "").split("/").pop() : ""); };
  if (!from) { from = prompt("Rename which name?", editor.wordAtCursor() || selName()); if (!from) return null; }
  if (!to) { to = prompt(`Rename ${from} to:`, from); if (!to || to === from) return null; }
  const plan = planRename(editor.code, from, to, [...VOCABULARY_WORDS, "else", "with", "collect", "keep", "fold", "each", "times", "range", "match", "cond", "and", "or", "not", "print", "true", "false", "pi"]);
  if (plan.error) { toast(plan.error); return plan; }
  if (!(yes || confirm(renameSummary(plan) + "\n\nRename? (one Undo takes it all back)"))) return null;
  const wasSel = selected; lastRename = { before: editor.code, after: plan.text, from, to }; editor.replaceAll(plan.text); store.set("pide.code." + doc.id, editor.code); rebuild();
  if (wasSel) select(wasSel.replace(new RegExp(`(^|[:/])${from}$`), `$1${to}`), true);
  traceNow(`renamed ${from} to ${to}`);
  toast(`Renamed ${from} to ${to} on ${plan.changes.length} line${plan.changes.length === 1 ? "" : "s"}${plan.left.length ? `; ${plan.left.length} mention${plan.left.length === 1 ? "" : "s"} in quotes or comments left alone` : ""}`);
  return plan;
}
const codeDo = {
  inspect: () => inspect(editor.wordAtCursor() || "3 * 4"),
  rename: () => renameName(),
  history: () => toggleHistory(true),
  perf: () => perfDump(),
  library: () => toggleLibrary(true),
  unrename: () => undoRename(),
  undo: () => stepUndo(true), redo: () => stepUndo(false),
  copy: async () => { try { await navigator.clipboard.writeText(editor.code); toast("The code is on the clipboard"); } catch (e) { prompt("Copy this:", editor.code); } },
  save: () => { save(new Blob([editor.code], { type: "text/plain" }), fileBase() + ".sp"); toast(`Saved ${fileBase()}.sp`); },
  open: () => $("#codeFile").click(),
  ace: async () => { const files = modelFiles(); save(await toAce(files, model && model.assembly ? model.assembly.name : doc.title), fileBase() + ".ace"); toast(`Saved ${fileBase()}.ace: ${files.length} file${files.length === 1 ? "" : "s"}, the manifest first`); },
  split: () => {
    const s = splitModel(editor.code); if (s.already) { toast(`Already in ${s.files.length} files: Join into one file first to split it afresh`); return; }
    undoPoint("Split into files"); editor.setCode(s.text); store.set("pide.code." + doc.id, editor.code); opened.add("files"); rebuild(); traceNow(`split into ${s.files.length} files`);
    const dirs = {}; for (const f of s.files) { const d = f.includes("/") ? f.split("/")[0] : "top"; dirs[d] = (dirs[d] || 0) + 1; }
    toast(`Split into ${s.files.length} files (${Object.entries(dirs).map(([d, n]) => `${n} in ${d === "top" ? "the top folder" : d + "/"}`).join(", ")}). Nothing moved: the files read in order, so it builds as before`);
  },
  join: () => {
    if (!isFolder(editor.code)) { toast("Already one file"); return; }
    const n = splitText(editor.code).length; undoPoint("Join into one file"); editor.setCode(joinModel(editor.code)); store.set("pide.code." + doc.id, editor.code); rebuild(); traceNow(`joined ${n} files into one`);
    toast(`Joined ${n} files into one. Nothing else changed`);
  },
  change: () => { const what = prompt("What changed? (one line, as a commit's title)"); if (!what) return; const why = prompt("Why? (optional)") || ""; let by = store.get("pide.me", ""); if (!by) { by = prompt("Your name, for the record (kept in this browser)") || ""; if (by) store.set("pide.me", by); } recordChange(what.trim(), why.trim(), by.trim()); },
  bigger: () => toast(`Text size ${textSize(store.get("pide.textSize", 13) + 1)}`),
  smaller: () => toast(`Text size ${textSize(store.get("pide.textSize", 13) - 1)}`),
};
$("#bCode").onclick = e => { e.stopPropagation(); { const u = $("#codeMenu [data-do=undo]"), r = $("#codeMenu [data-do=redo]"); if (u) { u.disabled = !undoStack.length; u.title = undoStack.length ? `Undo ${undoStack[undoStack.length - 1].label}` : "Nothing to undo"; } if (r) { r.disabled = !redoStack.length; r.title = redoStack.length ? `Redo ${redoStack[redoStack.length - 1].label}` : "Nothing to redo"; } } const m = $("#codeMenu"), open = m.hidden, r = $("#bCode").getBoundingClientRect(); m.hidden = !open; $("#bCode").setAttribute("aria-expanded", open); if (open) { m.style.left = Math.max(8, Math.min(r.left, innerWidth - 200)) + "px"; m.style.top = (r.bottom + 6) + "px"; } };
$("#codeMenu").onclick = e => { const b = e.target.closest("[data-do]"); if (!b) return; if (!/bigger|smaller/.test(b.dataset.do)) { $("#codeMenu").hidden = true; $("#bCode").setAttribute("aria-expanded", false); } codeDo[b.dataset.do](); };
document.addEventListener("click", e => { if (!$("#codeMenu").hidden && !e.target.closest("#codeMenu")) { $("#codeMenu").hidden = true; $("#bCode").setAttribute("aria-expanded", false); } });
$("#codeFile").onchange = () => { const f = $("#codeFile").files[0]; $("#codeFile").value = ""; if (f) openCode(f); };
if (store.get("pide.textSize", 13) !== 13) setTimeout(() => textSize(store.get("pide.textSize", 13)));
// U70: a phone or tablet's browser zooms the whole page when a field under 16 px takes focus; the code starts at 16 there
else if (matchMedia("(pointer:coarse)").matches) setTimeout(() => { const px = Math.max(16, store.get("pide.textSize", 13)); document.documentElement.style.setProperty("--FS", px + "px"); document.documentElement.style.setProperty("--LH", Math.round(px * 1.54) + "px"); editor.measure(); editor.setCode(editor.code); });
$("#bImport").onclick = () => $("#importFile").click();
$("#importFile").onchange = () => { const f = $("#importFile").files[0]; $("#importFile").value = ""; if (f) importFile(f); };
addEventListener("dragover", e => { if (e.dataTransfer && [...e.dataTransfer.types].includes("Files")) e.preventDefault(); });
addEventListener("drop", e => { const f = e.dataTransfer && e.dataTransfer.files[0]; if (!f) return; if (/\.(svg|dxf|stl|obj|xer|json)$/i.test(f.name)) { e.preventDefault(); importFile(f); } else if (/\.(sp|txt|ace)$/i.test(f.name)) { e.preventDefault(); openCode(f); } });
$("#vPlan").onclick = () => togglePlan();
$("#planClose").onclick = () => togglePlan(false);
$("#planDay").oninput = () => { planAt.day = +$("#planDay").value; planApply(); planPanel(); };
$("#planPlay").onclick = planPlay;
$("#planReal").onclick = e => { const b = e.target.closest("button"); if (!b) return; planAt.real = b.dataset.r === "1"; planApply(); planPanel(); };
$("#planRows").onclick = e => { const r = e.target.closest(".pk"); if (r) planShow(r.dataset.name); };
$("#planNotes").onclick = e => { if (e.target.closest("#planCritical")) { planAt.critical = !planAt.critical; planApply(); planPanel(); return; } const cl = e.target.closest(".clear, .ahead, .prob[data-line]"); if (cl) { editor.goLine(+cl.dataset.line); return; } const r = e.target.closest(".clash"); if (r) planShow("x" + r.dataset.clash); };
// the panel's sections remember being opened or shut; the first view's chips open the detail they count
$("#planNotes").addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.sec) planPanel.open[d.dataset.sec] = d.open; }, true);
$("#planSum").onclick = e => {
  const a = e.target.closest("[data-name], [data-line]"); if (a) { if (a.dataset.name) planShow(a.dataset.name); else editor.goLine(+a.dataset.line); return; }
  const b = e.target.closest("[data-open]"); if (!b) return; const id = b.dataset.open;
  if (id === "late") { $("#planAll").open = true; $("#planAll").scrollIntoView({ block: "start", behavior: "smooth" }); return; }
  planPanel.open[id] = true; planPanel(); const s = $(`#planNotes [data-sec="${id}"]`); if (s) s.scrollIntoView({ block: "start", behavior: "smooth" });
};
$("#planImport").onclick = () => $("#planFile").click();
$("#planGantt").onclick = () => toggleGantt();
$("#planFile").onchange = () => { const f = $("#planFile").files[0]; $("#planFile").value = ""; if (f) planImport(f); };
$("#vPlay").onclick = () => playMode();
$("#playNote").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.id === "playStop") playMode(false); else if (b.id === "playHow") { playNote.open = !playNote.open; playNote(); } else playKey(b.dataset.key); };
$("#tlPlay").onclick = () => play();
$("#tlBack").onclick = rewind;
$("#tlLoop").onclick = () => { clock.loop = !clock.loop; timeline(); };
$("#tlTime").oninput = () => { clock.playing = false; setTime(+$("#tlTime").value); };
$("#bMore").onclick = e => { e.stopPropagation(); const m = $("#moreMenu"), open = m.hidden; m.hidden = !open; $("#bMore").setAttribute("aria-expanded", open); if (open) { m.style.top = ($("#bMore").getBoundingClientRect().bottom + 6) + "px"; if (e.detail === 0) moreItems()[0]?.focus(); } };
const moreItems = () => [...$("#moreMenu").querySelectorAll("button")].filter(b => b.offsetParent);
function closeMore(refocus) { $("#moreMenu").hidden = true; $("#bMore").setAttribute("aria-expanded", false); if (refocus) $("#bMore").focus(); }
$("#moreMenu").addEventListener("keydown", e => { const list = moreItems(), at = list.indexOf(document.activeElement);
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); list[(at + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length]?.focus(); }
  else if (e.key === "Home" || e.key === "End") { e.preventDefault(); list[e.key === "Home" ? 0 : list.length - 1]?.focus(); }
  else if (e.key === "Tab") closeMore(false); });
$("#moreMenu").onclick = e => { const b = e.target.closest("[data-for]"); if (!b) return; $("#moreMenu").hidden = true; $("#bMore").setAttribute("aria-expanded", false); if (b.dataset.for === "customize") { openCustomize(); return; } if (b.dataset.for === "treeJump") { document.body.classList.add("treeOpen"); inset(); $("#treeJump").focus(); return; } $("#" + b.dataset.for).click(); };
document.addEventListener("click", e => { if (!$("#moreMenu").hidden && !e.target.closest("#moreMenu")) { $("#moreMenu").hidden = true; $("#bMore").setAttribute("aria-expanded", false); } });
$("#sheetClose").onclick = () => ($("#sheet").hidden = true);
$("#sheet").onclick = e => { if (e.target.id === "sheet") $("#sheet").hidden = true; };
let toastT = 0;
// what is new, once: a small card naming the new ways in, each a button that opens it on a model that shows it off
const NEW = "2026-11-30f";
function whatsNew(force = false) {
  if(harbour){toggleLibrary(true);return}
  if(!force&&(drawing3d||$("#section2d").open))return;
  // a hidden frame taking a picture (CORE's charts) shows no card, and leaves the visit unrecorded
  if (!force && /[?&](render\b|perf=)/.test(location.search)) return;
  const seen = store.get("pide.seen.new", "");
  if (!force && seen === NEW) return; store.set("pide.seen.new", NEW);
  const card = $("#whatsNew"), go = (id, then) => () => { card.hidden = true; if (doc.id !== id) openDoc(id); setTimeout(then, 900); };
  // the first visit: nothing is new yet, so three ways in instead of the list of what changed
  if (!force && !seen) {
    if (!$("#tour").hidden || !$("#quickstart").hidden) return;
    const ways = [["Take the walkthrough", "the site offices typed in a section at a time, with a word on each: about five minutes", () => { card.hidden = true; history.replaceState(null, "", location.pathname + location.search + "#walkthrough"); openTour(); }],
      ["Start a job of your own", "a few questions, and the first model is written for you", () => { card.hidden = true; openQuickStart(); }],
      ["Look around", phone() ? "drag to turn the model, tap a part to find its code, change a number and watch it follow" : "drag to turn the model, click a part to find its code, change a number and watch it follow. F1 for help", () => { card.hidden = true; }]];
    card.innerHTML = `<div class="nh"><b>Three ways in</b><button aria-label="Close">✕</button></div><p class="nl">A model, its schedule, its cost and the codes it must meet, written as one program.${doc && doc.id === "compound" ? " This one is site offices for a tower job." : ""}</p>` + ways.map(([t, d], i) => `<button class="ni" data-i="${i}"><b>${esc(t)}</b><span>${esc(d)}</span></button>`).join("");
    card.classList.add("welcome"); card.hidden = false; card.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.i !== undefined) ways[+b.dataset.i][2](); else card.hidden = true; };
    return;
  }
  const items = [["Held to the codes", "site offices for a tower job, with 23 requirements from the OHSA, the Building Code, the AODA, the Fire Code, the electrical code and the owner's site standard weighed against the design: the ones not met flagged, never fixed behind your back", go("compound", () => toggleReqs(true))],
    ["The walkthrough, new", "the site offices typed in section by section: parts, an assembly, Play, the plan, the requirements, the estimate, who decides", () => { card.hidden = true; history.replaceState(null, "", location.pathname + location.search + "#walkthrough"); openTour(); }],
    ["Build it yourself", "click a face, then Boss, Cut or Hole: it builds as you type; right-click for more", go("workbench", () => toast("Click a face, then Extruded Boss"))],
    ["One engine", "activities CPM dates for you; crews cost what their days cost; time, cost and risk in the same forecast runs; a risk register with a heat map", go("northshore", () => toggleEstimate(true))],
    ["Inspect a name", "Ctrl+I on a name, or type an expression: its value, fields, who uses it, and what the schedule and estimate say of it", go("northshore", () => inspect("hot-functional-test"))],
    ["Feature gallery", "the 20 features used most in SolidWorks and Inventor, one part each, shell, sweep, rib, draft and thread among them", go("gallery", () => view.fit())],
    ["Plan it", "activities as boxes filling up, the path of construction, P80, earned value", go("fourplex", () => { toggleGantt(true); planAt.day = sched.first + 40; planAt.path = true; $("#ganttPath").classList.add("on"); planApply(); planPanel(); })],
    ["Watch build", "stand on site as it goes up, day by day", go("fourplex", () => { toggleGantt(true); setTimeout(() => $("#ganttWatch").click(), 300); })],
    ["What it costs", "prices in Sprout, quantities off the model, a baseline", go("fourplex", () => toggleEstimate(true))],
    ["In your room", "on an iPhone or iPad, at life size (AR Quick Look); elsewhere the USDZ file to send to one", () => { card.hidden = true; realAR(); }],
    ["Walk in it", "a person in the model, with gravity; V to see yourself, F to fly", go("house", startWalk)],
    ["Find a name or a command", "Ctrl+K: any name in the model, or > and a command; the tree from the keyboard", () => { card.hidden = true; $("#treeJump").focus(); $("#treeJump").value = ">"; $("#treeJump").dispatchEvent(new Event("input")); }]];
  card.innerHTML = `<div class="nh"><b>New in Xtrůd</b><button aria-label="Close">✕</button></div>` + items.map(([t, d], i) => `<button class="ni" data-i="${i}"><b>${esc(t)}</b><span>${esc(d)}</span></button>`).join("");
  card.classList.remove("welcome"); card.hidden = false; card.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.i !== undefined) items[+b.dataset.i][2](); else card.hidden = true; };
  clearTimeout(whatsNew.t); const away = () => { whatsNew.t = setTimeout(() => { if (card.matches(":hover") || card.contains(document.activeElement)) away(); else card.hidden = true; }, 30000); }; away();
}
// a toast stays long enough to be read (about 18 characters a second, 2.4 s at least, 9 s at most); a tap puts it away
function toast(t) { if (typeof undoHint !== "undefined" && undoHint && !/Ctrl\+Z|[Uu]ndone|[Rr]edone|cancelled/.test(t)) t += " · Ctrl+Z to undo"; if (typeof undoHint !== "undefined") undoHint = false; const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), Math.max(2400, Math.min(9000, String(t).length * 55))); }
$("#toast").addEventListener("click", () => { clearTimeout(toastT); $("#toast").classList.remove("on"); });

// ===================================================================== for the tests, and for poking at it from the console
window.PIDE = {
  get model() { return model; }, get code() { return editor.code; }, get broken() { return broken; }, get selected() { return selected; }, get errors() { return errors; },
  get rebuilds() { return rebuilds; }, get built() { return builtCode === editor.code; }, slider: () => editor.slider,
  get step() { return tour.i; }, steps: WALKTHROUGH.length, openTour, goStep, closeTour, openDoc, rebuild: (fresh = true) => rebuild(fresh), select: selectByName,
  setCode(c) { editor.setCode(c); return rebuild(); },
  toggleSite, anchorHere, gisLight, toStore, get gis() { return gis; }, sunAt, elements: () => elementsNow(), planFocus, accountNow, recordDecision, planPacket, openPlanRoom, planBackOffer, openQuickStart, quickstart: qs, createProject, bimChecks: () => bimChecks(elementsNow(), model), ifcText() { bimExport.keep = true; try { return bimExport.ifc(); } finally { bimExport.keep = false; } }, geojson: () => anchorOf() && toGeoJSON(anchorOf(), footprints(elementsNow()), model.boundary), siteFit: () => siteFit(elementsNow()),
  inspect, evalSprout: x => evalSprout(editor.code, x), searchSet: q => searchSet(q), saveViewpoint, runClashes: () => $("#clashBtn").onclick(), get clashLast() { return clashLast; },
  setScreen, get screen() { return screen; }, perfDump, levelNow, openPalette, deleteThing, startBuild, endBuild, pickFace, drawMode, moveMode, duplicateComp, setFields, get drawing3d() { return drawing3d; }, editFeature, readFeature, get pm() { return pm; }, get face() { return face; },
  addLibraryPart, updateLibraryPart, libraryCopies: () => libraryCopies(editor.code), toggleLibrary,
  addOtherFile, convertOther, setOtherFiles, get outsideCells() { return outsideCells; }, get otherFiles() { return otherFiles; },
  rename: (from, to) => renameName(from, to, true), undoRename, stepUndo, get undoDepth() { return undoStack.length; }, traceSave, traceLog, historyPanel, toggleHistory, get traceStand() { return traceStand; },
  setNumber: (line, index, value) => editor.setNumber(line, index, value),
  joint(name, key, value) { (jointValues[name] = jointValues[name] || {})[key] = value; moveJoints(); return solved && solved.values[name]; },
  animate, get animating() { return animating; },
  boxOf(key) { const b = view.boxOf(key); return b && { min: b.min.toArray(), max: b.max.toArray() }; },
  box() { const b = view.box(); return { min: b.min.toArray(), max: b.max.toArray() }; },
  tree: () => [...document.querySelectorAll("#treeIn .row")].map(r => r.querySelector(".lb").textContent.trim()),
  stl: () => stlBuffer(), numbersOut, numbersSprout, modelSprout, summary, exportDo, objZip, partsZip, view, setRollback,
  importFile, textSize, openCode, codeDo, playMode, playKey, actionText, startWalk, stopWalk, walkUse, walkAim, walkView, walkRecord, walkFly, usdzBlob, realAR, recordChange, libraryState, copyRates, updateRate, whatsNew, openMenu, menuFor, walkFrom, sectionThrough, toggleGantt, drawGantt, moveDates, planBoxes: () => planApply.boxes || [], iwpSheet, planPath: () => planApply.path || [], planLook: look => { planAt.look = look; for (const x of $("#ganttLook").children) x.classList.toggle("on", x.dataset.look === look); planApply(); }, toggleEstimate, get estimate() { return estimated; }, get gantt() { return gantt.last; }, toXER: () => toXER(sched, "XTRUD", packageCosts()), toCSV: () => toCSV(sched, packageCosts()), hoverTip, playClick: name => playClick({ body: { comp: { name } } }), get playing() { return playing; }, get counters() { return { ...counters }; }, get heard() { return heard.slice(); },
  get schedule() { return sched; }, morning: () => morning(sched, planAt.day), get workClashes() { return workNow(); }, togglePlan, planCritical: on => { planAt.critical = !!on; planApply(); planPanel(); }, planDay: (d, real) => { planAt.day = d; if (real !== undefined) planAt.real = !!real; planApply(); planPanel(); }, planImport, planShow,
  standing: (name, day, real) => standing(sched, name, day, !!real),
  openCustomize, setUI, toggleReqs, get requirements() { return reqRows; }, checkRequirements, setTime, play, rewind, get clock() { return { ...clock, length: clockLength(), motions: motions().map(m => m.code) }; },
};

// ---- from CORE, "plan it": the site offices' model as it stands now goes to TaskIAP Interactive Planning, so the
// room always plans the live schedule (not a copy). This tab is the room's own (named taskiap-plan), so it becomes the room.
function planCompound() {
  openDoc("compound"); toast("Handing the site offices' schedule to TaskIAP Interactive Planning…");
  const go = (n = 0) => model && !broken && builtCode === editor.code ? openPlanRoom() : n < 100 ? setTimeout(() => go(n + 1), 200) : toast("The model didn't build, so there's no schedule to plan");
  setTimeout(go, 300);
}
// ---- experimental: a 3D chart handed over by CORE (pide.chart: its Sprout code, written from the data).
// ?render means a hidden frame is building it to take its picture: the last model you had open stays your last one.
function openChart() {
  const before = store.get("pide.lastDoc", "compound"), c = store.get("pide.chart", null);
  openDoc("chart");
  if (c && c.code) { editor.setCode(c.code); rebuild(); }
  if (/[?&]render\b/.test(location.search)) store.set("pide.lastDoc", before);
}
// ===================================================================== start
$("#statusText").textContent = "loading the kernel";
performance.mark("pide:app");   // the boot's steps, for the performance dump: app evaluated, kernel ready, first model built
loadTaskiap();   // TaskIAP's schedule, ready for the first model that is a TaskIAP project
// the last build never finished (the tab was closed while it hung): that model's draft is set aside, not run again
const hungLastTime = (() => { const id = store.get("pide.building", null); if (!id) return null; try { localStorage.removeItem("pide.building"); } catch (e) {}
  const draft = store.get("pide.code." + id, null); if (draft != null) { store.set("pide.unbuilt." + id, draft); try { localStorage.removeItem("pide.code." + id); } catch (e) {} } return id; })();
if (hungLastTime) setTimeout(() => toast(`The last version of ${hungLastTime} never finished building, so I opened the original. Your version is kept aside.`), 1500);
const currentReady=loadCurrent().catch(e=>{console.warn("Current Sprout CAD initialization failed",e);return null});
Promise.all([loadKernel(),currentReady]).then(() => {
  performance.mark("pide:kernel");
  document.body.classList.add("ready");
  const id = location.hash.slice(1), perf = /[?&]perf=(big|small)\b/.exec(location.search);   // the performance page's big model test (perf-big.js)
  if(harbour){openDoc(harbourHome.id);toggleLibrary(true);
    harbourParts.show(route.get("part"),route.get("kind"));
  }else if (perf) import("./perf-big.js").then(m => m.run(perf[1])); else if (id.includes("/c=")) openShared(id); else if (id === "walkthrough") openTour(); else if (id === "quickstart") { openDoc(store.get("pide.lastDoc", "compound")); setTimeout(() => openQuickStart(), 300); } else if (id === "chart") openChart(); else if (id === "plan-compound") planCompound(); else openDoc(id || store.get("pide.lastDoc", "compound"));
  // the schedule is the plan: the site offices open with their Gantt under the model, on a screen with room for both
  // (not on a first visit, when the welcome card has the room)
  if (doc && doc.id === "compound" && !phone() && !/[?&]render\b/.test(location.search) && store.get("pide.seen.new", "")) setTimeout(() => { if (sched && $("#tour").hidden && screen === "work" && $("#gantt").hidden) { toggleGantt(true); requestAnimationFrame(() => view.fit(false)); } }, 500);
  if(!harbour)setTimeout(planBackOffer, 800);
  window.PIDE.ready = true; performance.mark("pide:ready"); if(!harbour)setTimeout(whatsNew, 900);
  CU.apply(ui); screensNav(); { const sc = store.get("pide.screen", "work"); if (!harbour && sc !== "work" && !perf) setTimeout(() => setScreen(sc), 300); }
}).catch(e => { fail(e); errors.push(String(e)); });
addEventListener("hashchange", () => { if(harbour)return; const id = location.hash.slice(1); if (id.includes("/c=")) openShared(id); else if (id === "chart") openChart(); else if (id === "plan-compound") planCompound(); else if (id && id !== doc.id) id === "walkthrough" ? openTour() : openDoc(id); });
// a chart handed over while Xtrůd is already open on it (CORE's "Open the chart's model in Xtrůd")
addEventListener("storage", e => { if (e.key === "pide.chart" && doc.id === "chart" && !/[?&]render\b/.test(location.search) && document.visibilityState === "visible") openChart(); });

// ---- share links: the model's code, deflated and base64url'd into the link, so no server holds anything.
// Unedited models share as a plain #model link.
const b64url = bytes => { let s = ""; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64url = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
async function squeeze(text) { return b64url(new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer())); }
async function unsqueeze(s) { return new TextDecoder().decode(await inflateCapped(unb64url(s), 4 << 20)); }   // a model is never 4 MB of code: a link that inflates past it is refused
async function shareLink() {
  const base = location.href.split("#")[0], id = doc.tour ? FEATURED : doc.id, code = editor.code;
  return code === (EXAMPLES.find(d => d.id === id) || {}).code ? `${base}#${id}` : `${base}#${id}/c=${await squeeze(code)}`;
}
async function openShared(hash) {
  const [id, packed] = hash.split("/c=");
  // a shared version that hung this browser last time isn't run again from the same link
  if (hungLastTime === id) { history.replaceState(null, "", location.pathname + location.search + "#" + id); openDoc(id); return; }
  try {
    const code = await unsqueeze(packed);
    // a project made in another browser has no model of that name here: its code opens in the blank model instead
    if (!EXAMPLES.some(d => d.id === id)) { store.set("pide.code.blank", code); history.replaceState(null, "", location.pathname + location.search + "#blank"); openDoc("blank"); toast(`"${id}" was made in another browser, so its shared code is open here in the blank model. Save it as a project to keep it.`); return; }
    store.set("pide.code." + id, code);   // the shared code becomes this browser's draft of the model
    openDoc(id); toast("Opened a shared version. Revert goes back to the original.");
  } catch (e) { openDoc(id); toast("That link's model couldn't be read, so here is the original"); }
}
$("#bShare").onclick = async () => {
  const url = await shareLink(), edited = url.includes("/c=");
  try { await navigator.clipboard.writeText(url); toast(edited ? `Link copied, with your edits inside (${Math.round(url.length / 1024 * 10) / 10} KB)` : "Link copied"); }
  catch (e) { prompt("Copy this link:", url); }
};
window.PIDE.shareLink = shareLink;
window.PIDE.bomCSV = bomCSV; window.PIDE.viewImage = viewImage;
// the viewport's own panels and tools, for the tests
Object.assign(window.PIDE, { toggleInspect, toggleLook, setMeasuring, measurePick, section, explode, keyName, hideTarget, showAll, xray, isolate });
Object.defineProperties(window.PIDE, { measured: { get: () => measured.slice() }, hoverKey: { get: () => hoverKey, set: k => { hoverKey = k; } } });
