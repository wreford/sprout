// The performance tests' page: times how long workers take to start, starts the worker (perf-worker.js), shows its rows
// as they come, times messages between the page and the worker, then runs wa-sqlite (wa-bench.js). The table can be
// copied as plain text.
const $ = s => document.querySelector(s), N = 100000, rows = [];
const MON = "JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC", p2 = n => String(n).padStart(2, "0");
const stamp = d => `${p2(d.getDate())}${MON.substr(d.getMonth() * 3, 3)}${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
const num = (v, d = 2) => Number.isFinite(v) ? v.toLocaleString("en-CA", { minimumFractionDigits: d, maximumFractionDigits: d }) : "";
// a row's cells: what, median ms, µs each, per second, notes (a capability or a check has only its notes)
const cells = ([what, ms, n, note, kind]) => kind !== "time" || !Number.isFinite(ms) ? [what, "", "", "", note]
  : [what, num(ms), num(ms * 1000 / n), ms > 0 ? num(n / ms * 1000, 0) : "", note];
function add(r) { rows.push(r); const tr = $("#t tbody").insertRow(); tr.className = r[4] + (r[4] === "check" && !r[5] ? " bad" : "");
  tr.dataset.kind = r[4]; const c = cells(r), td = tr.insertCell(); td.textContent = c[0];   // the notes go under the test's name, so the table fits a phone
  if (c[4]) td.appendChild(document.createElement("small")).textContent = c[4]; for (const v of c.slice(1, 4)) { const n = tr.insertCell(); n.textContent = v; n.className = "n"; } }
const median = a => [...a].sort((p, q) => p - q)[a.length >> 1];
const ask = (w, msg, transfer = []) => new Promise(ok => { w.onmessage = e => ok(e.data); w.postMessage(msg, transfer); });
const timed = async (k, fn) => { const t = []; for (let i = 0; i < k; i++) { const s = performance.now(); await fn(); t.push(performance.now() - s); } return t; };
// one span of at least 50 ms (Safari's clock steps in whole ms): k round trips, k doubling
const span = async fn => { for (let k = 1; ; k *= 2) { const s = performance.now(); for (let i = 0; i < k; i++) await fn(); const ms = performance.now() - s; if (ms >= 50) return [ms, k]; } };
let w = null, live = false;
const stream = (msg, x = w) => new Promise((ok, no) => { x.onerror = e => no(new Error(e.message || "the worker didn't start")); x.onmessage = ({ data }) => { if (data.row) add(data.row); if (data.done) ok(); }; x.postMessage(msg); });
const first = x => Promise.race([new Promise((ok, no) => { x.onerror = e => no(new Error(e.message || "didn't start")); ask(x, { op: "ping" }).then(ok); }), new Promise((_, no) => setTimeout(() => no(new Error("no answer in 10 s")), 10000))]);
// worker start-up, from new to the first answer (wa-bench.js for each): first, before any other worker, so the first
// start of each kind is cold; a dedicated worker five times, fresh each time; a SharedWorker once (it lives as long as the page)
async function startup() {
  const kinds = [["Dedicated Worker", ""], ["SharedWorker"], ["Dedicated Worker, SQLite (official build) ready", "?load=official"], ["Dedicated Worker, wa-sqlite ready", "?load=wa"], ["Dedicated Worker, our SQLite build ready", "?load=ours"]];
  for (const [what, q] of kinds) try { if (q == null) { if (typeof SharedWorker !== "function") { add([what, 0, 0, "no: not in this browser", "cap", false]); continue; }
      const t0 = performance.now(), s = new SharedWorker("wa-bench.js", { type: "module", name: "perf-" + Date.now() }); await first(s.port); s.port.close();
      add([what + ", start to first answer", performance.now() - t0, 1, "its first (cold) start only, in this page", "time"]); continue; }
    const t = []; for (let i = 0; i < 5; i++) { const t0 = performance.now(), d = new Worker("wa-bench.js" + q, { type: "module" }); try { await first(d); t.push(performance.now() - t0); } finally { d.terminate(); } }
    add([what + ", start to first answer", median(t.slice(1)), 1, `first (cold) ${num(t[0], 1)} ms, then the median of 4 more: ${t.slice(1).map(v => num(v, 1)).join(", ")} ms`, "time"]); }
  catch (e) { add([what, NaN, 0, "FAILED: " + (e.message || e), "check", false]); } }
async function run() {
  $("#again").disabled = $("#copy").disabled = true; $("#t").removeAttribute("data-done"); $("#t tbody").textContent = ""; $("#charts").textContent = ""; rows.length = 0; $("#text").hidden = true;
  $("#dev").textContent = `${navigator.userAgent.replace(/^Mozilla\/5\.0 /, "")} · ${stamp(new Date())}`;
  if (w) w.terminate(); live = false; $("#status").textContent = "Timing worker start-up…"; await startup(); $("#status").textContent = "Running in a worker…";
  try { w = new Worker("perf-worker.js", { type: "module" });
    await stream({ op: "run" }); live = true;
    $("#status").textContent = "Timing messages…";
    const [pm, pk] = await span(() => ask(w, { op: "ping" }));
    add(["Page ↔ worker round trip", pm, pk, `${pk.toLocaleString("en-CA")} pings in one span`, "time"]);
    const batch = Array.from({ length: N }, (_, i) => ({ x: i * 0.5, y: i * 1.25, z: i % 97, cost: i * 3.75, qty: i % 13 + 1, start: 1.79e12 + i * 6e4, name: "item-" + i }));
    add([`Structured clone, ${N.toLocaleString("en-CA")} records there and back`, median(await timed(3, () => ask(w, { op: "echo", data: batch }))), N, "an array of objects, copied both ways", "time"]);
    let buf = new ArrayBuffer(N * 64);
    const [tm, tk] = await span(async () => { buf = await ask(w, { op: "echo", data: buf }, [buf]); });
    add([`Transfer, one ArrayBuffer of ${N.toLocaleString("en-CA")} × 64 bytes there and back`, tm, tk, `moved, not copied (the direct layout's size); ${tk.toLocaleString("en-CA")} in one span`, "time"]);
  } catch (e) { add(["Worker", NaN, 0, "FAILED: " + (e.message || e), "check", false]); }
  $("#status").textContent = "wa-sqlite: running in a worker…"; const b = new Worker("wa-bench.js?load=wa", { type: "module" });
  try { await stream({ op: "run" }, b); } catch (e) { add(["wa-sqlite", NaN, 0, "FAILED: " + (e.message || e), "check", false]); } finally { b.terminate(); }
  // Sprout's benchmarks, in the worker (?sprout=small: a tenth of the sizes, for the test suite)
  if (live) try { $("#status").textContent = "Sprout's benchmarks: running, a few seconds…"; await stream({ op: "sprout", small: /[?&]sprout=small\b/.test(location.search) }); }
  catch (e) { add(["Sprout", NaN, 0, "FAILED: " + (e.message || e), "check", false]); }
  // last, the Monte Carlo at scale (?mc=small: a tenth of it, for the test suite's software GPU)
  const small = /[?&]mc=small\b/.test(location.search);
  if (live) try { $("#status").textContent = `Monte Carlo on ${small ? "5,000" : "50,000"} constraints: running, up to about 30 s…`; await stream({ op: "mc", small }); }
  catch (e) { add(["Monte Carlo", NaN, 0, "FAILED: " + (e.message || e), "check", false]); }
  // then C and WebAssembly against JS (perf/wasm-bench.js), in a worker of its own
  if (live) try { $("#status").textContent = "C and WebAssembly against JavaScript…"; w.terminate(); w = new Worker("wasm-bench.js", { type: "module" }); await stream({ small }); }
  catch (e) { add(["C and WebAssembly", NaN, 0, "FAILED: " + (e.message || e), "check", false]); }
  await draw();
  $("#status").textContent = `Finished: ${rows.length} rows.`; $("#t").dataset.done = "1"; $("#again").disabled = $("#copy").disabled = false;
}
// the table as plain text, columns lined up, to paste anywhere
function asText() { const head = ["Test", "ms", "µs each", "Per second", "Notes"], all = [head, ...rows.map(cells)];
  const wide = head.map((_, i) => Math.max(...all.map(r => r[i].length)));
  return [$("#dev").textContent, "", ...all.map(r => r.map((c, i) => i && i < 4 ? c.padStart(wide[i]) : i === 4 ? c : c.padEnd(wide[i])).join("  ").trimEnd())].join("\n") + "\n"; }
// the charts (perf/charts.js), drawn from the same rows; again when the page's width changes
const draw = async () => { try { (await import("./charts.js")).drawCharts($("#charts"), rows); } catch (e) { $("#charts").textContent = "The charts didn't draw: " + (e.message || e); } };
let wide = innerWidth; addEventListener("resize", () => { if (innerWidth !== wide && $("#t").dataset.done) { wide = innerWidth; draw(); } });
$("#again").onclick = run;
$("#copy").onclick = async () => { const t = asText(); try { await navigator.clipboard.writeText(t); $("#status").textContent = "Copied as text."; }
  catch (e) { const a = $("#text"); a.value = t; a.hidden = false; a.select(); $("#status").textContent = "Couldn't copy: the text is below, selected."; } };
run();
