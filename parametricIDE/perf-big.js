// Xtrůd's big model test, for the performance page (/perf/): a synthetic steel-framed tower, made by repetition so one
// number scales it, timed through what a person does with it (build, look, orbit, pick, edit one number, publish its
// element rows to the store). Opened as parametricIDE/?perf=big (or ?perf=small, for the test suite); each row is
// [what, ms, items, note, kind] as the perf page's table takes it, sent to the page that framed it.
import { EXAMPLES } from "./models.js";
import * as Store from "../engine/store.js";

// bays across, bays deep and storeys: big is about 11,000 parts, small about 70
export const SIZES = { big: [10, 10, 24], small: [2, 2, 2] };
export const bigModel = ([nx, nz, levels]) => `-- Test: a steel-framed tower made by repetition, for timing Xtrůd on a big model. Synthetic, not a design.
wide : ${nx}
deep : ${nz}
levels : ${levels}
bay : 6000
floor-height : 3600
beam-depth : 450
-- the kth place (from 0) on a grid a bays across and b deep, a storey for each layer, raised by up
spot : [k a b up | [(k % a) * bay, (((k / (a * b)) floor) * floor-height) + up, (((k / a) floor) % b) * bay]]
column : part "Column"
  colour : #6f7f8f
  body : extrude [rect [350, 350], floor-height - beam-depth]
beam-x : part "Beam"
  colour : #8a96a3
  body : extrude [rect [bay, 200, at : [bay / 2, 0]], beam-depth]
beam-z : part "Girder"
  colour : #8a96a3
  body : extrude [rect [200, bay, at : [0, 0 - (bay / 2)]], beam-depth]
slab : part "Slab"
  colour : #c9c3b6
  body : extrude [rect [bay, bay, at : [bay / 2, 0 - (bay / 2)]], 150]
panel : part "Cladding Panel"
  colour : #9fb4c8
  body : extrude [rect [bay, 60, at : [bay / 2, 0]], floor-height - 200]
tower : assembly "Tower"
  cols : range ((wide + 1) * (deep + 1) * levels) collect [i | add column]
  cols-at : range (cols length) collect [i | set-out [cols @ i, spot [i - 1, wide + 1, deep + 1, 0]]]
  xs : range (wide * (deep + 1) * levels) collect [i | add beam-x]
  xs-at : range (xs length) collect [i | set-out [xs @ i, spot [i - 1, wide, deep + 1, floor-height - beam-depth]]]
  zs : range ((wide + 1) * deep * levels) collect [i | add beam-z]
  zs-at : range (zs length) collect [i | set-out [zs @ i, spot [i - 1, wide + 1, deep, floor-height - beam-depth]]]
  slabs : range (wide * deep * levels) collect [i | add slab]
  slabs-at : range (slabs length) collect [i | set-out [slabs @ i, spot [i - 1, wide, deep, floor-height]]]
  fronts : range (wide * 2 * levels) collect [i | add panel]
  fronts-at : range (fronts length) collect [i | set-out [fronts @ i, [((i - 1) % wide) * bay, ((((i - 1) / (wide * 2)) floor) * floor-height) + 100, (((((i - 1) / wide) floor) % 2) * ((deep * bay) + 300)) - 150]]]
`;

// the test: each row goes to the page that framed this one as it is measured, then { xtrud: "done" }
export async function run(size) {
  const P = window.PIDE, v = P.view, id = "perf-" + size, code = bigModel(SIZES[size]), T = () => performance.now(), wait = ms => new Promise(r => setTimeout(r, ms));
  const send = m => parent !== window ? parent.postMessage({ xtrud: m }, location.origin) : console.log(m), row = r => send(r.map(x => typeof x === "number" ? Math.round(x * 100) / 100 : x));
  const kept = ["pide.lastDoc", "pide.code." + id, "pide.camera." + id].map(k => [k, localStorage.getItem(k)]);   // put back after: a visitor's Xtrůd isn't changed
  const settled = async () => { await wait(900); await Store.query("select 1"); await Store.idle(); };   // Xtrůd's own write, 800 ms after a build, done
  const mine = async () => Store.query("select kind, id from records where (kind = 'model-elements' and data->>'model' = ?1) or (kind = 'model-sites' and id = ?1)", [id]);
  try {
    EXAMPLES.push({ id, title: "Test: a steel tower for timing (performance page)", code });
    const old = await mine(); if (old.length) await Store.write([], old.map(r => [r.kind, r.id]));   // left by a run cut short
    let t = T(); P.openDoc(id); const build = T() - t;
    const gl = v.renderer.getContext(), px = new Uint8Array(4), frame = () => { v.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };   // reading a pixel waits for the drawing to finish
    t = T(); frame(); const first = T() - t, parts = P.model.assembly.comps.length;
    const tris = Math.round(v.bodies.reduce((n, b) => n + (b.mesh && b.mesh.tri ? b.mesh.tri.length / 3 : 0), 0));
    const info = v.renderer.info; info.autoReset = false; info.reset(); v.render(); const calls = info.render.calls; info.autoReset = true;
    t = T(); window.Sprout3.compile(code, new Set(Object.keys(window.Sprout3.globals))); const compile = T() - t;
    row(["Xtrůd big model, Sprout compile", compile, code.split("\n").length, `${code.split("\n").length} lines of Sprout to JS, alone`, "time"]);
    row(["Xtrůd big model, open and build", build, parts, "compile, run, solids, placing every part, the tree", "time"]);
    row(["Xtrůd big model, first frame", first, tris, `${tris.toLocaleString("en-CA")} triangles, ${calls.toLocaleString("en-CA")} draw calls with edges`, "time"]);
    row(["Xtrůd big model, size", 0, 0, `${parts.toLocaleString("en-CA")} parts, ${tris.toLocaleString("en-CA")} triangles, ${calls.toLocaleString("en-CA")} draw calls`, "cap", true]);
    // orbiting: the camera turned a little every frame for 3 s, drawn by the view's own loop; per second is frames a second
    const c = v.controls, off = v.camera.position.clone().sub(c.target), up = off.clone().set(0, 1, 0);
    let n = 0; t = T(); await new Promise(done => { const step = () => { if (T() - t > 3000) return done(); off.applyAxisAngle(up, 0.02); v.camera.position.copy(c.target).add(off); v.camera.lookAt(c.target); v.dirty = true; n++; requestAnimationFrame(step); }; requestAnimationFrame(step); });
    row(["Xtrůd big model, orbit, 3 s", (T() - t) / n, 1, `${n} frames; per second is frames a second`, "time"]);
    // a click on the model: what is under the point, then selecting it (the median of five points)
    const box = v.renderer.domElement.getBoundingClientRect(), picks = [];
    for (const [fx, fy] of [[0.5, 0.5], [0.4, 0.45], [0.6, 0.55], [0.45, 0.6], [0.55, 0.4]]) { t = T(); const h = v._hit({ clientX: box.left + box.width * fx, clientY: box.top + box.height * fy }); v.opts.onPick(h); picks.push([T() - t, h]); }
    picks.sort((a, b) => a[0] - b[0]); row(["Xtrůd big model, pick", picks[2][0], 1, `a click: what is under it, then selected; ${picks.filter(p => p[1]).length} of 5 hit a part`, "time"]);
    // one number changed: the beams 450 deep become 500 (the columns and beams are made again and every part placed)
    t = T(); P.setCode(code.replace("beam-depth : 450", "beam-depth : 500")); const edit = T() - t;
    row(["Xtrůd big model, one number edited, rebuilt", edit, parts, `beam-depth 450 to 500: ${P.model.reused || 0} of ${P.model.parts.length} part shapes kept, the rest made again`, "time"]);
    // the element rows to the store: the tower is given a place on Earth (until then Xtrůd publishes none), and its rows are
    // written before Xtrůd's own write 800 ms after the build, which then finds nothing changed. Then one number edited
    // again (a storey more): only the rows that changed are written. Then they are all taken out.
    P.setCode(P.code + "location : anchor [43.6500, -79.3800, turn : 0]\n"); t = T(); await P.toStore(); let rows = (await mine()).length;
    row(["Xtrůd big model, element rows to the store", T() - t, rows, `${(rows - 1).toLocaleString("en-CA")} model-elements rows and the site's, to SQLite in a worker`, "time"]);
    await settled(); P.setCode(P.code.replace(/levels : (\d+)/, (x, n) => "levels : " + (+n + 1))); t = T(); const sent = await P.toStore(); rows = (await mine()).length;
    row(["Xtrůd big model, one number edited, rows to the store", T() - t, sent, `levels one more: ${(sent || 0).toLocaleString("en-CA")} rows written of ${rows.toLocaleString("en-CA")}, only those that changed`, "time"]);
    await settled(); t = T(); await Store.write([], (await mine()).map(r => [r.kind, r.id]));
    row(["Xtrůd big model, element rows taken out", T() - t, rows, "the test's rows deleted from the store again, the search index kept in step", "time"]);
  } catch (e) { row(["Xtrůd big model", NaN, 0, "FAILED: " + (e.message || e), "check", false]); }
  try { const had = await mine(); if (had.length) await Store.write([], had.map(r => [r.kind, r.id])); } catch (e) {}   // (after a failure)
  for (const [k, val] of kept) val === null ? localStorage.removeItem(k) : localStorage.setItem(k, val);
  send("done");
}
