# Xtrůd against SolidCraft: the gap (proposal, 12DEC2026)

The owner: "Xtrůd needs feature and performance parity with SolidCraft and MITCAD. Borrow and steal what you need."
Research only; nothing built. Each SolidCraft claim carries how it is known: **[repo]** a file read from the
repository today, **[page]** the repository's GitHub page, **[search]** a third-party article seen in search results
only, **[unverified]** not confirmed.

## 1. What could be opened
- The repository is `github.com/tangency-labs/solidcraft`; `github.com/bherbruck/solidcraft` answers with the same
  repository (a rename or transfer; the winget package is still `bherbruck.SolidCraft` [search]). [page]
- Read: `README.md`, `Cargo.toml`, `ROADMAP.md`, `docs/architecture.md`, `docs/building.md`, `docs/capabilities.md`,
  `docs/roadmap-detail.md`, `docs/design/kernel-layer.md` (first 100,000 characters), `ATTRIBUTION.md` (first 200,000
  of 364,000), and the `solidcore/` folder page. Each was summarized by a fetch tool, not read line by line.
- Not opened: hackaday.com (blocked by this session's network), the licence files' own text, `THIRD-PARTY-LICENSES.txt`,
  `docs/features.md`, the web app's folder, the hosted browser build. SolidCraft was not run here.
- **MITCAD is not identified.** The one trace is a reader's comment under Hackaday's SolidCraft article (17OCT2026)
  asking about "MitCad", said to use a heavily patched OCCT and to open Fusion files with their history [search,
  unverified; no repository or licence found]. If that is it, its kernel is OpenCascade (LGPL 2.1): learn from it, port
  nothing. Other readings: Chili3D (browser CAD on OpenCascade, AGPL: no), or any MIT-licensed CAD. Owner to say which.

## 2. SolidCraft as published
- Licence: `MIT OR Apache-2.0` in `Cargo.toml`, with `LICENSE-MIT` and `LICENSE-APACHE`; brand, icons and interface
  kit under a separate `LICENSE-BRAND` (not reusable). Version 0.62.0; about 21,000 stars. [repo, page]
- Kernel: **solidcore**, its own B-rep kernel in safe Rust, Apache 2.0, begun as a port of NVIDIA's SMLib (from USD
  BRep, Apache 2.0) and since diverged: NURBS, analytic surfaces, surface intersection, booleans, rolling-ball fillets,
  chamfers, offset and shell, sweeps and skins, healing, mass properties, its own tessellator. It leaves out upstream's
  OCCT translators; no OpenCascade or other C++ in the manifest. API 0.0.x, "integration remains in progress". [repo]
- Sketching: lines, arcs, circles, ellipses, polygons, slots, splines, conics, text; trim, offset, projection; 13
  constraint kinds to G2; 14 dimension kinds; its own solver (method not stated); refuses over-constraint. [repo]
- Features on an editable timeline (edit, suppress, reorder): extrude, revolve, sweep, loft, coil, fillet, chamfer,
  shell, draft, holes, threads, patterns, mirror, split, combine; face and edge names that persist through edits;
  parameters with units and configurations; sheet metal (flanges, hems, flat patterns); some surfacing. [repo]
- Assemblies: nested components, joints (kinds not listed), motion studies, contact sets, interference, mass. [repo]
- Drawings: **not in the app**. 3 of 21 items built on a branch; today a DXF of the current view. [repo]
- Files: STEP in (AP203/214/242) and out (AP242), IGES 5.3, 3MF, STL, OBJ, glTF both ways; FreeCAD and Rhino in
  (through "cadmpeg", licence unverified); DXF and URDF out; native `.sc`. [repo]
- Automation: `solidcraft-cli` (scripts are JSON lists of the interface's own commands), an MCP server over stdio,
  headless or driving the running app; Rhai scripting; WebAssembly plugins on desktop. [repo]
- Browser: the same egui and wgpu app built with `trunk`, WebGPU with a WebGL2 fallback, most crates built for size.
  Download size not published; STEP import is serial on the web (so, likely, no threads). [repo; size unverified]
- Performance published: no rebuild benchmark. Opening one assembly on Windows took a median 15.87 s, 82% of it
  rebuilding geometry; a modelled M20 thread 0.13 s; multi-solid STEP import 64 to 81% faster on eight workers;
  75 of 76 reference parts match analytic or FreeCAD volume, area and centre of mass. [repo]
- Known limits: some booleans on coincident curved faces fail; fillet corner cases; no CAM; nothing for BIM. [repo]

## 3. Xtrůd as it is (read from `parametricIDE/`)
- Kernel: Manifold (Apache 2.0), a **mesh** kernel, 543 KB of WebAssembly, plus three.js (MIT). Exact booleans on
  triangles; no curved faces, so a cylinder is 24 to 96 flats and there is no STEP worth writing.
- Sketch: rectangle, circle, polygon, slot, polyline, lines and arcs; a Newton solver with a rank count of freedoms
  ("Fully Defined" or "Under Defined (n free)"); coincident, tangent, distances and a few more. No splines, trim, offset.
- Features (`cad.js`, 957 lines): the twenty of NOTES.md. Shell, draft, sweep, thread and fillet are approximations:
  shell within about 8% on curved walls, sweep along polylines only, fillet on straight convex edges picked by kind.
- Timeline: the model is Sprout code; the tree mirrors it and Edit Feature rewrites one line. No persistent face names.
- Assemblies: mates (fixed, coincident, concentric, hinge, slider) solved one link at a time, joint sliders, a clash
  test. No loops, motion study or mass properties.
- Drawings: built. A3 third-angle sheet, three views and an isometric, overall dimensions, parts list, title block, PDF.
- Files: STL, OBJ, USDZ, IFC4, COBie, GeoJSON, KML, PDF out; SVG, DXF, STL, OBJ in. No STEP, IGES, 3MF or glTF.
- Automation: the model is text, which a language model writes directly; `window.PIDE` in the page. No MCP, no CLI.
- What SolidCraft has none of: cost and codes on the model with Monte Carlo spread, the schedule in the model (4D,
  CPM, FMC forecast), BIM classes with IFC4 and COBie, GIS (one anchor, UTM), walk and AR, accountability and TRACE.

## 4. Feature by feature
| | Xtrůd | SolidCraft |
|---|---|---|
| Kernel with true curved faces (B-rep, NURBS) | missing (mesh) | has |
| Sketch entities and constraints | partial | has |
| Extrude, revolve, patterns, mirror, booleans | has | has |
| Sweep, loft, shell, draft, thread | partial (approximate) | has |
| Fillet and chamfer on any edge | partial | has (corner cases fail) |
| Persistent face and edge names | missing | has |
| Timeline: edit, suppress, reorder | partial (the code) | has |
| Parameters, units, configurations | partial (no units) | has |
| Sheet metal, surfacing | missing | has, partial |
| Assemblies and joints | partial | has |
| Motion, interference, mass properties | partial (clash only) | has |
| Drawings | has (one sheet) | missing (DXF view only) |
| STEP, IGES | missing | has |
| 3MF, glTF | missing | has |
| STL, OBJ | has | has |
| IFC4, COBie, GeoJSON, USDZ | has | missing |
| MCP or CLI for agents | missing | has |
| Model as readable code | has | partial (JSON command scripts) |
| Cost, schedule, 4D, forecast on the model | has | missing |
| Browser build | has, about 1.4 MB with three.js | has, size unpublished |
| Phone | has | unverified |

## 5. Performance
Xtrůd, from `perf/history.json` (200 runs; the latest 11DEC2026; **headless Chromium, software rendering**, so these
compare runs with each other, not devices): load to the bike ready 2.4 s; rebuild bike 921 ms, house 23, fourplex 61,
rack 82, gearbox 32, piston 71, bracket 11; one number edited on the bike 65 ms; a frame 76 ms; a drawing sheet
825 ms; heap 40 MB. Northshore 1 at scale 4 (1,778 components): build 3.8 s, heap 521 MB (NOTES.md, 30NOV2026).
No fresh run was made for this report. SolidCraft publishes no comparable figure and could not be run here, so
nothing above is a comparison. Three models both could build, timed cold, after one edited number, and to first picture:
1. **Bracket**: a plate, four holes, two fillets, a chamfer (small, exact volume known).
2. **Flanged pipe spool**: revolve, a circular pattern of 12 bolt holes, a swept elbow, a shell (curved faces, where a
   mesh kernel and a B-rep kernel differ most).
3. **Rack assembly**: 200 instances of five parts on a grid with an interference check (scale and instancing).
Record time, memory, download size, and the error in volume against the analytic answer.

## 6. What to borrow, in order
1. **Ideas (free).** An MCP and CLI over Xtrůd's own words; persistent face and edge names from each operation's
   history; refusing an over-constrained sketch; the reference-parts check (volume, area, centre of mass against the
   analytic answer) as Xtrůd's accuracy test; units on parameters. Days each, no licence cost.
2. **3MF and glTF writers** in JS, written fresh from the public specs. Small. No dependency.
3. **solidcore compiled to WebAssembly** as a second kernel beside Manifold: gives true curved faces, exact fillets and
   shells, STEP and IGES. Licence Apache 2.0 (attribution and NOTICE kept; fits the rule). Its manifest's geometry
   crates: `robust` and `spade` (MIT OR Apache 2.0), `rayon` (same; useless without threads). Cost: a Rust toolchain
   (1.95 or newer, `wasm32-unknown-unknown`, wasm-bindgen) in a repo with no build step; a download likely several MB
   against Manifold's 0.5 (unmeasured); a 0.0.x API that will move; a binding layer to write. This is a WebAssembly
   build of another program, so the owner's "borrow and steal" covers it, but measure size and one model first.
4. **Sketch solver ported to JS** (attribution needed) only if Xtrůd's own falls short once splines and trim exist.
5. **Not to take**: the interface, icons and brand (`LICENSE-BRAND`); the egui app; anything from OpenCascade, FreeCAD
   or a "MitCad" built on them (LGPL); "cadmpeg" until its licence is read.

## 7. Where the work lives now that 1.0 is frozen (decision 105)
- **Unfreeze Xtrůd.** Fastest to show, but its models are in the older Sprout and its store is 1.0's.
- **Xtrůd 2.0 under `2/`**, models in Sprout 2.0, the kernel behind one small interface, records through the loop.
- **Hybrid**: copy the frozen pure modules (`cad.js`, `drawing.js`, `bim.js`, `gis.js` and Manifold) into `2/` as
  plain JS, which TODO rule 4 allows, and write only the model language binding and the page new.
**Recommendation: the hybrid, in this order.** (a) Xtrůd 2.0 on Manifold with the copied modules and Sprout 2.0
models; (b) the three benchmark models and the accuracy check; (c) MCP and CLI, 3MF and glTF; (d) a one-week trial of
solidcore in WebAssembly, measured on the flanged spool, before deciding whether it joins or replaces Manifold.
Owner decisions: what MITCAD is; whether a Rust build step may enter the repo; whether Manifold stays as the fast kernel.
