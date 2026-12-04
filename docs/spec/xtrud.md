# Xtrůd: what it does (spec of the existing app, 04DEC2026)

Scope: `parametricIDE/` without the planning room (`plan*.js`, `plan.html`, `plan.css`, `qr.js`, `demo-site-offices.js`).
Files read: `index.html`, `app.js` (4,407 lines, 526 KB), `cad.js`, `view.js`, `walk.js`, `models.js`, `sprout-model.js`,
`editor.js`, `drawing.js`, `estimate.js`, `estimate-import.js`, `schedule.js`, `gantt.js`, `bim.js`, `gis.js`,
`imports.js`, `outside.js`, `folder.js`, `trace.js`, `screens.js`, `quickstart.js`, `rates.js`, `requirements.js`,
`parts-library.js`, `accountability.js`, `custom.js`, `rename.js`, `usdz.js`, `zip.js`, `icons.js`, `layers.html`,
`styles.html`, `NOTES.md`, and the tests in `test.cjs`.

What it does, not how. Test references are `test.cjs:<line>` (the line where the check's comment starts).
"Untested" means no check in `test.cjs` reaches it (a page error during another test would still fail the run).

---

## 1. Overview: Xtrůd as a person sees it

Xtrůd is a parametric modeller in which the model is a program. The left side is the code, written in Sprout. The right
side is a 3D view of what the code builds. A model tree sits over the view. Every edit rebuilds the model, and the camera,
the selection and the joint positions stay where they were. A number in the code can be dragged sideways, or clicked to
get a slider. Clicking a face, a tree row or a value at the end of a line selects the same thing in the other two.

The same file holds more than geometry. A part can carry a price, and the model gives an estimate. An assembly can carry
work packages, activities, gates, crews, risks, requirements, owners and an anchor on the Earth. From these Xtrůd draws a
Gantt chart, a Monte Carlo forecast of finish and cost, a risk matrix, crew charts, clash results, a site plan with sun and
map, BIM classes and an IFC file, and a requirements matrix. Six screens across the top split this up: Design, Schedule,
Cost, Site, Requirements, Owners.

Work is kept in the browser only: no account, no server. A model can be shared as a link with the code inside it, saved
as a `.sp` text file or a `.ace` zip folder, and exported in many formats. About 18 example models ship with it (a bike,
a house, site offices for a tower job, a warehouse, a 300 MW plant, gears, a robot arm and others). A walkthrough types
the featured model in, one section at a time. QuickStart writes a new project from four questions.

One model, the site offices (`compound`), is also a TaskIAP project in CORE. For that model the schedule shown is CORE's,
and Xtrůd hands requirement results to CORE.

---

## 2. Features

### 2.1 Editor and live values

**What a person can do**
- Type Sprout in a code editor with highlighting, bracket matching, auto-closing brackets and quotes.
- Keys: Ctrl+/ comment lines, Ctrl+D copy a line down, Alt+Up/Down move lines, Ctrl+G go to a line, Tab completes a word
  (modelling words, Sprout words, names in the code). Inside a word's brackets, its inputs show above the line.
- Drag any number sideways (Shift or Alt for fine steps); click a number for a slider under it (0 to twice its value,
  steps of its last decimal). Dates are one value, not three numbers.
- See each line's result ghosted at its end (a point, a short list, a shape's kind). Hover a line and the geometry it
  made is outlined in the view.
- Selection is shared three ways: code line, tree row, face in the view.
- Model tree (FeatureManager-style): parts, features, assembly, mates with joint sliders, checks, viewpoints, files of a
  folder model. Keyboard navigation (arrows, Home, End, Enter, F2 renames). "Go to a name" box with search sets.
- Rollback bar in the tree: features below it are suppressed; arrow keys move it.
- Rebuild (Ctrl+B or Ctrl+Enter), Revert (drop edits, back to the model as written).
- Command undo/redo (Ctrl+Z, Ctrl+Shift+Z or Ctrl+Y) for changes made by commands; typing uses the browser's own undo.
- Text size bigger/smaller.
- Inspector (Ctrl+I): any name or expression worked out live, its fields, where it is defined, what uses it, what it
  uses, and what the engines say of it (a package's dates, float and cost; a component's part and price). Ctrl+Shift+P
  prints a selection's value.
- Palette (Ctrl+K): names in the model and commands (`>`), matched loosely.
- Delete the selected feature or component, with undo; refused when something uses it.
- Rename a name everywhere (all files), with the list shown first, as one undo step.
- Status bar: last rebuild time, frames a second, mass or volume, estimate total and its last move, finish date and
  critical share, requirements chip.

**Data**
- Reads/writes `localStorage`: `pide.code.<model>` (the draft), `pide.lastDoc`, `pide.textSize`, `pide.knowsNumbers`,
  `pide.closed`, `pide.opened`, `pide.building` (set during a build; a build that never returns sets the draft aside as
  `pide.unbuilt.<model>` on the next visit).

**Rules**
- A rebuild keeps parts whose inputs did not change (a part cache keyed by what the part's cell works out to).
- While a number is dragged, one rebuild runs at a time, each after a rest half as long as the last took (at most
  250 ms).
- An error stops the model but the last good model stays on screen, greyed. A feature that fails is left out, its line
  marked, the rest built.
- A name given twice in one cell is named loudly, with both lines and files.
- Hints at line ends for likely slips (a part nobody adds, a pattern of one).
- An over-defined mate or an unmeetable sketch rule is marked on its line.
- A joint the code now sets differently forgets where it was dragged.

**Tests**: drag test.cjs:105; slider test.cjs:124 (one rebuild per twenty moves, Escape keeps the slide); selection three
ways test.cjs:203; editing keys and code menu test.cjs:218; error keeps last good model test.cjs:246; rollback
test.cjs:266; part cache gives the same result as from scratch test.cjs:368 (in the examples loop at 311); hints
test.cjs:833; loud name clash test.cjs:1372; Inspector test.cjs:1354; rename test.cjs:1080; palette Ctrl+K test.cjs:908
(shell keyboard); mistakes said on their lines test.cjs:2582; phone tap and slider test.cjs:2683. Untested: Revert, the
hung-build recovery (`pide.building`), Delete (U107), the line-hover outline, Tab completion.

**Black hat**
- The editor is copied from Greenhouse (`sprout3/ide.js`); two copies of one editor.
- Two undo systems (browser text undo and a command stack), plus a separate "Undo the rename" entry. Confusing.
- The Inspector, palette and rename are general language tools; they belong with Sprout (SproutSQL), not inside Xtrůd.

### 2.2 The model language as used here

**What a person can do**
- Write a model as Sprout: numbers at the top, `name : part "Name"` with indented fields (each field a feature, built in
  order), `name : assembly "Name"` with components (`add`) and mates.
- Use about 150 modelling words written in Sprout in `VOCABULARY` (`sprout-model.js`): planes (`top`, `front`, `side`,
  `plane-through`), shapes (`rect`, `circle`, `slot`, `polygon`, `poly`, `star`, `ellipse`, `rounded`, `round-rect`),
  sketch helpers (`direction`, `along`, `middle`, `span`, `angle`, `grid`, `ring`), features, mates, motion, events,
  schedule, cost, risk, requirements, accountability, GIS and BIM words (listed in each group below).
- Shapes add with `+` and cut with `-`; the right side of `+` goes in brackets (Sprout reads left to right).
- Read the help sheet (F1): questions, every modelling word with an example, the keys.
- Read two side pages: `layers.html` (where Xtrůd is going: the concept paper, fifty ideas and their status) and
  `styles.html` (three ways to write a model).

**Data**: the program text. Sprout runs from `../sprout3/sprout3.js` and `words.js` (the old runtime), loaded by
`index.html`.

**Rules**
- Units: millimetres, degrees for typed angles (Sprout's `sin` and `cos` take radians), working days, the model's
  `currency`.
- Old spellings of renamed inputs (`mid`, `dir`, `count-2`…) still build.
- Every check says one of seven states; "not checked" is never counted as passed (`CHECK_STATUSES`).

**Tests**: vocabulary helper words test.cjs:794; the three ways of writing build the same plate test.cjs:861; every
example builds without page errors test.cjs:311; the walkthrough's steps build without notes test.cjs:38; checks never
fold "not checked" into passed test.cjs:1389.

**Black hat**
- Runs on `sprout3/`, not SproutSQL. Decision 53 says wherever Xtrůd runs Sprout it loads SproutSQL's copy.
- The vocabulary mixes geometry with schedule, cost, risk, owners and events. Under "Xtrůd is only the model" most of
  these words belong to the engine's record syntax (decision 56), not to a model's file.
- Help text is a hand-kept HTML table in `app.js`; it can drift from `VOCABULARY` (no test compares them).

### 2.3 Sketches and the constraint solver

**What a person can do**
- Write a constrained sketch: `name : profile` with `point`, `line`, `arc`, and rules `horizontal`, `vertical`,
  `length`, `distance`, `across`, `upward`, `radius`, `equal`, `parallel`, `perpendicular`, `tangent`, `same`.
- See points and relation marks in the view, what can still move, which rule cannot be met and which adds nothing.
- Insert snippets from the Sketch tab of the command bar (Profile, Rectangle, Circle, Polygon, Slot, Line, Arc, Smart
  Dimension, Relations). Each writes a line of Sprout under the cursor.
- Draw on a Face: drag a rectangle on any face and it stands up as a boss (Shift: a cut; Alt: a circle from its centre),
  snapping to 5 mm (Ctrl for any size).
- Import an SVG or DXF drawing as a shape (section 2.10).

**Data**: the profile cell in the code.

**Rules**
- The solver is Levenberg-Marquardt on every residual; the Jacobian's rank says how many ways the sketch can still move.
- Closed loops become outlines; a loop inside one is a hole, inside two is solid again.
- A shape size of 0 or less is named as the wrong number.
- Sketches no feature has used stay on show.

**Tests**: solver status in view (points, free, unmeetable, redundant) test.cjs:320; CAD core mistakes test.cjs:2582.
Untested: Draw on a Face, the Sketch tab snippets.

**Black hat**
- There is no 2D sketcher. Sketches are typed text; the only drawing by hand is a rectangle or circle on a face. The
  owner's direction (a full 2D CAD of unextruded sketches) is not started.
- Sketches exist only inside a feature's profile; there is no sketch as a stand-alone object, no 2D drawing entities
  (dimensions, hatches, text, layers), and no DXF export.

### 2.4 Features and solids

**What a person can do**
- Features: `extrude`, `cut` (through all without a depth), `revolve`, `revolve-cut`, `loft` (convex sections),
  `shell`, `sweep`, `sweep-cut`, `rib`, `draft`, `thread`, `fillet`, `chamfer` (edge selectors `"|Y"`, `">Y"`, `"<X"`,
  `"all"`, or points), `hole` (counterbore, lists of points), `pattern`, `circular`, `mirror`, `mirror-body`,
  `move-body`, `turn-body`, `copy-body`, `intersect`, `connector`, ready-made `block`, `walls`, `bar`, fasteners `bolt`,
  `nut`, `washer`, and `reference` (a mesh from a file).
- Build the SolidWorks way: pick a face, choose a command from the Features tab, set it in a PropertyManager panel. The
  feature is written into the part's code live; OK keeps it, Cancel takes it out. Pin to repeat a command. Edit Feature
  reopens a boss, cut, hole, fillet, chamfer, revolve or sweep in the panel.
- Hole Wizard writes ISO metric tapped holes (tap drill, then thread).
- Part metadata: `colour`, `kind`, `tag`, `spec : [...]`.
- Assemblies: `add`, `fixed`, `coincident`, `concentric`, `hinge`, `slider`, `geared`, `set-out` (a place and a turn,
  for many copies without mates). Joint sliders in the tree. Move Component by dragging (snaps to 10 mm; refused when
  held by mates). Duplicate a component.

**Data**: code only. Mesh references stored in `localStorage` `pide.ref.<file>`. `pide.pmPin`.

**Rules**
- Geometry by Manifold (WebAssembly, `vendor/manifold.wasm`); exact solids.
- Shell is exact on walls square to the axes, within about 8% on curved or slanted walls, and says so.
- Draft is exact for walls square to X and Z. Threads are modelled, printable.
- A pattern past a set maximum is refused before it starts.
- A hole or cut that misses the body says so and names the plane that would meet it.
- A failed feature is replaced by one failed row; its sketch stays visible.
- A closed mesh becomes a solid; an open one says it cannot.

**Tests**: hinge moves the arm, pin axes stay together test.cjs:75; the five features shell, sweep, rib, draft, thread
against hand volumes test.cjs:1186; building with the PropertyManager (face, boss, cut, Cancel, New Part) test.cjs:1147;
fasteners test.cjs:824; set-out test.cjs:1032; tilted axes on the bike test.cjs:738; gearbox ratio test.cjs:587; robot
arm test.cjs:543. Untested: Move Component, Duplicate, Edit Feature for revolve and sweep, Hole Wizard threads.

**Black hat**
- Every rebuild runs on the page thread. The kernel and the model are not reachable without the full UI page (CORE loads
  Xtrůd in a hidden iframe to read a model).
- Two ways to place a component (mates and `set-out`) is fine, but the SolidWorks names beside Sprout names (Boss-Extrude1
  beside `body`) doubles the vocabulary a person sees.

### 2.5 The 3D view, picking, measuring, section, walk, play, motion

**What a person can do**
- Orbit, pan, zoom; standard views (keys 0 to 6, triad letters); N looks square to a face; arrows turn 15°; fit (F);
  display styles (shaded with edges, shaded, wireframe); spin (T); hide (H), show all (Shift+H), isolate (U), see
  through (X).
- Hover tip: the part, the feature that made the face, its volume.
- Right-click menu on a part, on the view, on the tree, on the Gantt, and everywhere else (copy text, save a chart as a
  picture, copy a table for a spreadsheet).
- Inspect panel (I): section on X, Y or Z with a slider, flip, sweep through; section through a clicked point; measure
  distance and angle with corner snap; mass with a material or a typed density, size, surface, centre of gravity;
  exploded view (from the centre, or as `explode` in the code says); clash test (section 2.8).
- Rendering panel (L): finishes, lights, backgrounds, ground shadow, grid, edge lines, sun strength and position, a
  "Summer" house style, per-part colours (picked chips, hue/saturation/lightness sliders). A slow smooth still.
- Saved viewpoints as Sprout (`viewpoint`), listed in the tree. Labels (`label`): words that face the viewer.
- Model light from the code (`light`).
- Walk (G): first person or from behind (a worker figure), gravity, walls stop you, jump, fly, Home, lens zoom, a touch
  stick on phones, clicking things in Play. Record the walk as a video.
- Play (P): the model's events run. `on-click`, `on-key`, `when` with actions `move`, `toggle`, `nudge`, `release`,
  `tone`, `sound`, `increase`, `decrease`, `put`, and `counter` values. Clickable parts show rings and names.
- Motion (`animate`, `keyframes`): a timeline bar under the view plays every driven joint on one clock; Space plays or
  pauses. Nothing is rebuilt during motion.

**Data**: `pide.camera.<model>`, `pide.look`, `pide.colors.<model>`, `pide.material`, `pide.density`,
`pide.walk.third`, `pide.played.<model>`. Viewpoints and labels in the code.

**Rules**
- The walker is sized to the model (1.75 m in a house, small in a gearbox).
- While walking, the page's shortcuts wait; the model's keys go first while playing.
- Mass panel updates a few times a second during motion, not every frame.
- Section readout to 0.1 mm on small parts, 1 mm on anything over a metre.

**Tests**: inspect tools, replay, share, CSV test.cjs:344; motion on one clock test.cjs:356; Play on the bike
test.cjs:380; Play doors and counter test.cjs:469; explode written in code test.cjs:480; arm and turbine Play
test.cjs:543 and :567; Play marks test.cjs:599; walk (door, walls, jump, record a video) test.cjs:609; walk shortcuts
wait test.cjs:633; right click and middle click test.cjs:642; camera keys, triad, measure, section, hide, fit
test.cjs:654 to :720; bike clashes at full lock test.cjs:746; rendering, lighting, sun, still test.cjs:754 to :775;
right-click everywhere test.cjs:1599; worker figure test.cjs:1560; labels test.cjs:2647. Untested: isolate, x-ray, the
centre of gravity marker, the Summer style button, density field.

**Black hat**
- Play is an event system of its own (on-click, on-key, when). CLAUDE.md says the event loop is built only in the game
  layer so far; this is a second, model-local event loop. Candidate: keep motion and clicks as model behaviour, but
  name the overlap with the engine's loop (EVENT-LOOP.md).
- Walk, Play and video recording are presentation features; they could move to a viewer that reads the model.

### 2.6 Drawings

**What a person can do**
- Make a drawing sheet (D): A4, A3 or A2; third or first angle; plan, front and right views at a standard scale (ISO
  5455 from 50:1 to 1:5000, with 1:250); a 3D view put together or exploded; overall dimensions; parts list; design
  parameters; notes (up to four); a stamp; a revision row; drawn, checked and approved by; mm or inches.
- Download PDF, PNG, or print. Save the parts list as CSV (quantity, volume, mass in the material picked, size, tag,
  kind, specs).
- The issued TRACE revision letter goes on the title block.

**Data**: form values in `pide.drawing` and `pide.drawing.<model>`.

**Rules**: measuring marks are left off the sheet and put back after. A small sheet keeps as much of the parts list as
fits.

**Tests**: every example draws an A3 sheet and a one-page PDF test.cjs:335; sheet extras (inches, stamp, notes,
exploded, mass, revision) test.cjs:577; measuring marks left out test.cjs:682; small sheet test.cjs:728; parts list CSV
(`bomCSV`) test.cjs:344.

**Black hat**
- Drawings are pictures of the 3D views with overall dimensions only. No detail dimensions, sections, annotations or
  DXF/DWG out. This is where the planned 2D CAD would meet the drawing sheet; today they share nothing.

### 2.7 Parts, rates, requirements, estimate

**What a person can do**
- Price a part: `per-cubic-metre`, `per-square-metre` (half the surface, or volume over a given thickness), `per-metre`
  (longest side), `per-kilogram`, `per-piece`; or a named rate. Any rate or allowance can be a range with a `source`.
- `allowance` and `markup` (applied in the order written), `currency`, `crew-rate` (package cost from crew size × hours
  × working days).
- Estimate panel (C) and Cost screen: total, P50/P80 range, contingency against need, what the number rests on, by
  part, package or area, month by month, what moves it (tornado), what if a risk or driver were removed, baseline
  comparison, unpriced lines with a way to price them in the panel (writes the line into the part).
- Save the estimate as CSV or Sprout.
- Default rate library ("Xtrůd default rates", rev 2027.2, CAD 2027, illustrative): a rate used by name is flagged as
  live; copy it in with its library and revision; a superseded copy is flagged; update shows the difference first.
- Library parts (BASIS): add a standard part (a valve, a beam, a pump) copied in with library and revision; older copies
  flagged in the tree; update shows a line diff first.
- Requirements (`requirement`): id, what, source (act, code, clause), verification, need and have (or `at-most`), unit,
  `applies` (components), `from` (parent need). A need can be a rule on a measure: `peak-workers`, `count-of`,
  `plan-area`, `gap-between` (clear gap as joints stand now), `top-of`. Requirements panel (R), Requirements screen,
  traceability matrix as CSV. Failing ones are lit red.
- Import a project saved by the old schedule-based estimate (`estimate.html` JSON) as a Sprout program.

**Data**: code; `pide.baseline.<model>` (estimate baseline). Library text ships in `rates.js` and `parts-library.js`.

**Rules**
- A part with no price is listed as not priced, never as free.
- Two lines of one name add up in a baseline, never overwrite.
- Spread: at once for a small estimate, in the worker for a large one.
- A requirement is never met by the model changing itself; it is flagged for a person. A parent is met only when all
  children are. Clear gaps are read from boxes, so a gap read is never more than the true one.
- CSV: UTF-8 with a byte-order mark, CRLF, formula-like text kept as text.

**Tests**: estimating and markups test.cjs:1378; area of walls test.cjs:887; pricing from the panel test.cjs:894;
per-piece counts test.cjs:900; baseline test.cjs:955; ranges P50/P80 test.cjs:963; rate library test.cjs:972; risks
test.cjs:980; package cost test.cjs:992; estimate import test.cjs:999; BASIS rates test.cjs:1038; BASIS parts
test.cjs:1134; cost pieces and CSV test.cjs:1409; every example priced test.cjs:506; requirements across apps
test.cjs:2230; CORE bridge says which requirement moved test.cjs:2195. Untested: the requirements CSV button, the "what
if removed" view on its own.

**Black hat**
- The estimate, rate library, risks and markups are cost engineering. Under the rule, the model should publish
  quantities (derived rows); pricing belongs to the engine or a cost app reading those rows.
- Requirements are judged in Xtrůd and their status is pushed to CORE through `localStorage` (`taskiap.fromXtrud`),
  only for `compound`. CORE also keeps requirement records. Two homes for one fact.
- The requirements chip turns green when all are met (`#sbReqs.good`, `#1f7a4d`). That is a summary in green, against
  CLAUDE.md.

### 2.8 Schedule, Gantt, Monte Carlo, risk, crews, clashes

**What a person can do**
- Write work in the assembly: `package` (area, planned start and finish, `installs`, `after`, `started`, `finished`,
  `room`, `crew`, `crew-size`, `cost`, `fastest`, `slowest`, `construction-package`, `owner`, `committed`),
  `activity` (length in working days, dates by CPM, `not-before`, `due`), `milestone`, `gate`, AWP gates
  (`engineering-package`, `procurement-package`, `permit`, `access`), links (`starts-with`, `finishes-with`,
  `days-after`, `finishes-after-start`), `calendar` (holidays, 5, 6 or 7-day week), `driver`, `risk`, `opportunity`,
  `mitigate`.
- Schedule panel (W): a day slider and play; as planned or as recorded; the model on that day (done solid, in progress
  see-through, not started hidden, or boxes filling as work goes); critical path; three-week look-ahead with what holds
  each package; the morning question (which constraint, cleared today, releases most work); P6 import.
- Gantt (J) under the model or as the Schedule screen: bars in build order, links, critical path, gates as diamonds,
  days off, holidays, today line, actuals under the plan, baseline bars, crews, earned value and SPI, money S-curve,
  folded by work area for big plans. Drag a bar to move a package (writes its dates) or stretch it (writes its length);
  a CPM activity gets a `not-before`. Keyboard driven, read aloud for screen readers. Zoom to a day a pixel.
- Keep a schedule baseline. Installation work package sheet (one page for a crew, with a picture of only its work).
  Look-ahead as CSV. "Watch build": stand on site and run the days.
- Level the crews: activities that overrun a crew's `limit` get `not-before` days written into the code.
- Monte Carlo screen: finish (or cost) distribution, S-curves, cost from the same runs, what ended each run, what moves
  the cost.
- Risk screen: 5 × 5 probability-impact matrix (each risk before and as mitigated), register sortable.
- Crews screen: people on site week by week; each crew day by day against its limit and its cost.
- Clashes (Inspect, palette or Site screen): every pair of components whose boxes meet, intersected for real, between
  two search sets (`kind:`, `tag:`, `part:`, `area:`, names with `*`), above a tolerance, grouped by part pair, status
  new, active, resolved or approved. Approve writes `approve-clash` with why into the code. Also crews planned into the
  same place on the same days.
- For `compound`: the dates, critical path and float are CORE's, drawn over the model; a bar moved goes to CORE's queue;
  CORE's own schedule views open in an iframe.

**Data**: code; `pide.schedbase.<model>` (schedule baseline), `pide.clashes.<model>` (last run, for status);
`taskiap.schedule.edits` (CORE's change queue, via `workspace/schedule-store.js`); reads CORE activities through that
module. Large forecasts go to `../engine/fmc-worker.js`.

**Rules**
- CPM with FS, SS, FF, SF, lags and leads, gates, holidays, 5/6/7-day weeks; total and free float; a missed `due` is
  negative float and said. A date that does not exist (2027-02-30) is not a day.
- Moving a package writes only planned dates, by name when named; refused when not written as dates. `started` and
  `finished` are never touched by a drag.
- Forecast: triangular lengths (assumed 0.9× and 1.4× when `fastest`/`slowest` are missing, and said), drivers drawn
  once a run, risks fire by chance; cost from the same runs (crews paid for the days they took). Seeded, so the same
  code gives the same numbers.
- An activity with no crew sizes says nothing about crowding (not the same as nobody on site).
- Clash broad phase sweeps along X; narrow phase intersects real solids, each part's solid made once.

**Tests**: Gantt drag writes dates, P6 out and back test.cjs:391; P6 to Sprout round trip test.cjs:415; boxes filling
test.cjs:425; AWP constraints and the morning question test.cjs:435; earned value test.cjs:441; money S-curve
test.cjs:452; schedule on the model, crews in one place test.cjs:483; P6-style links test.cjs:876; moving a package
test.cjs:931; plan as a distribution test.cjs:944; CPM test.cjs:1201; the schedule engine alone test.cjs:1213; P6 in
and out test.cjs:1231; matching a file test.cjs:1252; Gantt drawn test.cjs:1260; Gantt keyboard and baseline
test.cjs:1276; risk register and matrix test.cjs:1328; Clash Detective, search sets, viewpoints test.cjs:1338; screens
test.cjs:1399; charts test.cjs:1439; warehouse screens agree on P50 test.cjs:1460; CORE moves the opening and Xtrůd's
status bar follows test.cjs:2241; the Gantt and CORE's history test.cjs:2289. Untested: crew levelling (`levelNow`), the
installation work package sheet beyond opening (`iwpSheet` named once), Watch build, the look-ahead CSV.

**Black hat**
- This group is the largest duplicate of the engine. Xtrůd has its own CPM, calendar and holidays (`schedule.js`), its
  own Gantt (`gantt.js`), its own Monte Carlo (`forecast` in `schedule.js`, a seeded running stream), its own risk
  register, crews and earned value. CORE has its schedule (`workspace/schedule.js`), `engine/time.js` workdays and
  `engine/fmc.js` (hashed common random numbers, decision 15). The planning room adds a third CPM (`plan-core.js`).
  Decision 42 counted "three schedule engines"; they are still there.
- The ring is inverted: `engine/fmc-worker.js` imports `parametricIDE/schedule.js` and `parametricIDE/estimate.js`.
- The `compound` model is hard-wired to the CORE project `riverside-tower-site-offices`; any other model's schedule
  lives only in its code. Two sources of truth depending on the model.
- Proposal: Xtrůd keeps "what each package installs" (the link from work to components) and the 4D view on a day; the
  engine owns dates, CPM, calendar, forecast, risks, crews and the Gantt.

### 2.9 BIM, GIS, site, QR

**What a person can do**
- `anchor [latitude, longitude, turn]`: one place on Earth. "Anchor it here" writes the line. `site-boundary` (lot
  corners and setback), `storey`.
- Site panel and Site screen: OpenStreetMap tiles under the model, true north, grid north and its convergence, UTM,
  degrees-minutes-seconds, the lot by bearings and lengths, footprints against the setback (red inside it), coverage,
  sun height and bearing for a date and solar hour, sun path over the year, shadows, daylight hours.
- BIM screen: every component classified (IFC4 class and UniFormat II, from `kind` or name), its storey (from where its
  bottom sits), its level of development, BIM checks before handover.
- Exports: IFC4 (real triangles, site on the Earth, stable GlobalIds), COBie (zip of CSV), GeoJSON, KML (section 2.10).
- After each build of an anchored model, its site row and elements (boxes in site metres) are written to CORE's store.
- QR: none in Xtrůd. QR tags are approved as the next step (decision 52) but not built.

**Data**: writes the store's `records` kinds `model-sites` (id = model) and `model-elements` (id = model/element), only
what changed, removing what the build no longer has. Fetches `tile.openstreetmap.org`.

**Rules**
- Flat local frame from one anchor; local millimetres everywhere else; `engine/geo.js` for conversions.
- Anchor limits are checked before a line is written.
- Site works and temporary works (a fence, a crane) are not checked against the setback.
- The sun uses solar time from longitude (15° an hour), not clock time.
- The map says plainly when it cannot load.

**Tests**: anchor, sun at 45° N midsummer, map failure test.cjs:1172; GIS and BIM (storeys, lot, classes, setback, IFC)
test.cjs:1495; the store write beside PULSE's reports (decision 52) test.cjs:2047. Untested: KML, COBie and GeoJSON are
reached once or twice (test.cjs:1495 area), UTM grid north display.

**Black hat**
- The sun on solar time, and UTM on WGS84 rather than NAD83(CSRS) UTM/MTM, are both on CLAUDE.md's pending GIS fix list.
- Element boxes and site rows are derived and belong in the engine (decision 52 already says so). Xtrůd computes them
  on the page and writes them; a model not opened in a browser has no rows.
- BIM classification by keywords in names is a heuristic; it belongs with the engine's record types, not in the viewer.

### 2.10 Imports and exports

**What a person can do**
- Import (button, or drop a file): SVG or DXF drawing becomes a shape of `poly` and `circle` written into the code; STL
  or OBJ becomes a reference part kept in this browser; P6 XER or a schedule CSV (by its heading row) updates matching
  packages, or adds the whole program as packages and gates when none match; a schedule-based estimate JSON becomes a
  Sprout program; any other CSV is data for the model.
- Outside files (an image, a CSV): added to the model's folder by kind, read by their bare names (a CSV answers rows and
  columns, an image its size), each with a stated loss. "Convert to Sprout" says what will not come across first.
- Export menu: STL of the model (turned Z-up, header says mm), STL of each part (zip), OBJ with colours (zip), USDZ
  (AR Quick Look on an iPhone, metres, 64-byte aligned), PNG of the view, the numbers as Sprout, everything worked out as
  Sprout, IFC4, COBie (zip of CSV), GeoJSON, KML, a summary in words. Each item says what its format loses.
- Gantt: XER and CSV with P6's columns. Estimate: CSV, Sprout. Requirements: CSV. Parts list: CSV. Drawing: PDF, PNG.
  Performance report: Markdown. Walk: video.
- Code menu: copy, save as `.sp`, open `.sp` or `.ace`, save as `.ace` (zip folder), split into files (by role: parts/,
  assembly/, schedule/…), join into one file.
- Share link: the code deflated and base64url'd into the link; an unedited model is a plain `#model` link.

**Data**: `pide.ref.<file>` (meshes), IndexedDB `xtrud-trace` key `files:<model>` (outside files). Folder files are
marked in the text by `-- ===== file path` lines.

**Rules**
- An imported name never clashes with an existing name or a Sprout word (`circle.svg` does not become `circle`).
- Split then join gives the same text back.
- A share link that inflates past 4 MB is refused. A shared project from another browser opens in the blank model. A
  link that hung this browser last time is not run again.
- A packet too big for browser storage is sent without its picture, and said.

**Tests**: STL, picture, numbers, summary, parts zip, OBJ zip, Z-up test.cjs:272 to :306; import SVG, DXF, STL, OBJ
test.cjs:841; USDZ test.cjs:869; everything as Sprout reads back test.cjs:517; folder `.ace` test.cjs:1052; split and
join test.cjs:1064; outside files test.cjs:1114; P6 in and out test.cjs:1231; share link test.cjs:62 and :344; IFC
test.cjs:1495; offline single-file download runs Xtrůd test.cjs:2545. Untested: KML and GeoJSON content, COBie
columns, realAR launch.

**Black hat**
- Many exports are fine as model exports (STL, OBJ, USDZ, IFC). The schedule, estimate and requirements exports
  duplicate what CORE would export from records.
- DXF is import-only; the planned 2D CAD will need DXF out.
- Outside files and meshes live in IndexedDB and localStorage, not SQLite (decision 47).

### 2.11 History, save log, TRACE, change records

**What a person can do**
- History panel: every save of a model kept, with who, when, why, file fingerprints; saves chained and signed in this
  browser. Save now with a note (Ctrl+S without, Ctrl+Shift+S with). Issue Rev A, B, C (frozen). Clear saves between
  issued revisions (a marker stays). Open any saved file.
- The issued letter goes on drawings and in exported file names (`-rev-B`, or `-rev-B-changed`).
- Record a change (code menu): writes a `change [...]` line into a `changes : [` list at the top of the code, newest
  first, with the estimate and finish after it and the impact against the last one.
- Planning sessions come back as `planning-session` lines; a planning log per model.

**Data**: IndexedDB database `xtrud-trace` (one log per model, file texts kept once by SHA-256, ECDSA key made in the
browser). `pide.me` (the signer's name). `pide.planlog.<model>`. Change lines in the code.

**Rules**
- A save is logged once the code has stood still a few seconds after a change, and at once after a rename, split, join
  or revert. An unchanged example keeps no log. Saves never run two at once and are never dropped.
- The signature names the browser, not the person.

**Tests**: TRACE save, chain, Rev A and B, clearing test.cjs:1091; tracking changes in Sprout test.cjs:1021.

**Black hat**
- Decision 47: "Xtrůd's own save log goes: the store's change log is the history." It is still here.
- Four histories for one model: the TRACE save log, change lines in the code, the command undo stack, and the planning
  log. Plus CORE's TRACE (decision 7) built the same way. Candidate: drop all but the store's log and TRACE in the
  engine.

### 2.12 QuickStart, walkthrough, help, what's new

**What a person can do**
- QuickStart (New): four steps (what, size, where and when, include). Templates: steel-frame building, multi-storey
  frame, process area, solar farm, bridge, machined part, blank. Places: fifteen Canadian cities or typed coordinates.
  Start date (next Monday), Canadian statutory holidays, currency, and switches for schedule, estimate, risks, lot,
  storeys, owners. The last step shows the Sprout it will write. Create (or Create and plan it together). The project
  joins "Your projects" in the model list; delete it with a yes first. Save a copy of any model as a project.
- Walkthrough: the featured model (`FEATURED`, today `compound`) typed in one section at a time, a card per step, F8
  next, opening the Gantt or Estimate where a step is about them.
- Help (F1 or ?): questions, the modelling words, the keys, a find box.
- What's new card once per version; a first visit gets three ways in instead.
- Model list groups: walkthrough, demos, examples, your projects, start.

**Data**: `pide.projects` (each with its code as written), `pide.qs.last`, `pide.seen.new`.

**Rules**: every template writes Sprout that builds with nothing to complain about. Revert on a project goes back to
the wizard's file. A walkthrough temporarily opens the standard set-up and puts the user's back after.

**Tests**: walkthrough steps, cards, shared link, F8 test.cjs:38 to :62; QuickStart templates and a kept project
test.cjs:1510; QuickStart owners test.cjs:2369; what's new and keyboard shell test.cjs:908; `layers.html` lists fifty
ideas that exist test.cjs:2727.

**Black hat**
- `NOTES.md` says the walkthrough model is the fourplex; `models.js` sets `FEATURED = "compound"`. Docs drift.
- QuickStart writes a whole project (schedule, estimate, risks, owners) into one model file. Under the rule it should
  create CORE records plus a model.
- Canadian holidays are computed in `quickstart.js`; CORE has its own calendar. One calendar (decision 42).

### 2.13 Customization

**What a person can do**
- Customize: which buttons sit in the top bar (the rest in ⋯), which screens show and in what order (Design always),
  which view tools show, when the CAD ribbon shows (Design only, always, off), tree and status bar on or off.
- Presets: Simple (first visit: three buttons, three screens, fewer tools, no tree), Standard, Everything. Also from the
  palette ("Set-up: …").
- On a phone, less-used buttons move to a menu; the code starts at 16 px so the page does not zoom.

**Data**: `pide.ui`, `pide.uiDefault`, `pide.screen`, `pide.sub.<group>`.

**Tests**: custom set-ups test.cjs:1482; phone test.cjs:2683.

**Black hat**: CORE has basic and expert modes (decision 34); Xtrůd has Simple, Standard, Everything. Two ideas of the
same thing.

### 2.14 Owners (accountability)

**What a person can do**
- Owners screen: phase gates (Concept, Design, Planning, Construction, Closeout) checked against the model; an owner for
  each package, risk and action; approval limits (`authority`) and who approves above them; actions (`action-item`)
  overdue first; decisions (`decision`) recorded as Sprout; requirements not met and who acts on them.

**Data**: code (`authority`, `decision`, `action-item`, `owner` fields).

**Tests**: owners and approval test.cjs:2367; QuickStart owners test.cjs:2369. Untested: `recordDecision` directly.

**Black hat**: actions, decisions, owners and approvals are CORE's records and permissions (decisions 11, 30). Keeping
them in a model file duplicates them. Candidate: move to the engine.

### 2.15 The window.PIDE API and links to CORE and the planning room

**What a person can do**
- Open from links: `#<model>`, `#<model>/c=<packed code>`, `#walkthrough`, `#quickstart`, `#chart` (a 3D chart CORE
  hands over in `pide.chart`), `#plan-compound` (hand the site offices to the planning room). `?render` marks a hidden
  frame building a picture; it leaves `pide.lastDoc` as it was.
- TaskIAP Interactive Planning button: sends the schedule (with installs, costs, risks, phase, a picture) to `plan.html`
  through `localStorage` (`taskiap.packet.<id>`, `taskiap.plan.last`). For `compound`, opens CORE's room
  (`workspace/planroom.js`) on CORE's schedule instead. Changes come back in `pide.planback`; a live pill counts them
  (`pide.planlive`); the room can ask Xtrůd to show a piece of work (`pide.focus`). Changes over an owner's limit name
  who must approve.
- Links to CORE: a menu item, a component's right-click (its 6D in CORE, `compound` only), CORE's schedule views in an
  iframe.
- `window.PIDE`: well over 100 getters and functions (model, code, rebuild, setCode, select, joint, openDoc, exports, schedule
  calls, store write, planning packet, clash run, walk, play, setScreen…). Used by tests, by CORE's bridge
  (`workspace/xtrud-bridge.js`: read a model, propose and apply a named number, undo) and by the console.
- Performance report: a Markdown dump of rebuild, compile, frame, tree, estimate, forecast and clash timings, the
  machine and the model's size, written for a language model to read.

**Data**: `taskiap.fromXtrud` (requirement statuses for `compound`), `taskiap.packet.*`, `taskiap.plan.last`,
`taskiap.ppc.*`, `pide.planback`, `pide.planlive`, `pide.focus`, `pide.chart`.

**Rules**
- Room changes are written in at once (one undo step) when the model did not change while the room planned; otherwise a
  person looks first.
- Only the site offices, and never a hidden frame, send results to CORE.

**Tests**: planning room gives the same dates and its change comes back as one undo step test.cjs:2321; CORE bridge
test.cjs:2195; 3D chart test.cjs:2222; three apps agree test.cjs:2230; performance dump test.cjs:1364. Untested: the
live pill, `pide.focus`, the over-limit approval note.

**Black hat**
- `window.PIDE` is the integration API, but it is a test hook shape: it needs the full page, a WebGL view and a hidden
  iframe. CORE reads models by driving a hidden Xtrůd.
- Apps talk through `localStorage` keys, not records (CLAUDE.md: engines talk only through records).
- `toTaskiap()` always sends `acts: []`; only requirement statuses reach CORE. Half-built.
- Room changes write into the model without a review step when nothing drifted. The people in the room sent them, so
  this may be fine, but it is not Changes waiting.
- The performance report is written "for a language model"; fine, but it belongs to the site's perf tooling.

---

## 3. Closing lists

### What belongs where under "Xtrůd is only the model"

**Xtrůd (the model)**
- The editor for model source, live values, the tree, selection three ways, rollback, the language tools that are
  model-specific (feature snippets, PropertyManager, Draw on a Face).
- Sketches and the constraint solver, and the planned 2D CAD (unextruded sketches as objects, DXF in and out).
- Features, parts, assemblies, mates, motion, part metadata (`kind`, `tag`, `spec`), fasteners, library parts.
- The 3D view, measuring, section, mass, explode, viewpoints, labels, rendering; walk and Play as viewers of the model.
- Drawings (with real 2D annotation once the 2D CAD lands).
- Geometry exports (STL, OBJ, USDZ, IFC, PNG) and imports (SVG, DXF, STL, OBJ).
- What the model publishes as derived rows: quantities, element boxes, site row, connectors, clash candidates, and
  "what each package installs" (the link from work to components).
- The 4D view: the model as it stands on a day, reading dates from the engine.

**The engine**
- Source storage, versions and history (decision 47): drafts, TRACE save log, change lines, outside files, meshes.
- The Sprout runtime (SproutSQL, decision 53).
- CPM, calendar, holidays, Monte Carlo (one, hashed), risks, drivers, crews, levelling, earned value.
- Element boxes and site rows computed from source without a page (decision 52), the geo math (already `engine/geo.js`).
- Requirement judgement as records, with Xtrůd supplying the measures.
- Clash test in time (crews in one place).

**Other apps (CORE apps or the planning room)**
- Gantt, look-ahead, baseline, installation work package sheet, P6 import and export: CORE's schedule app.
- Estimate, rate library, allowances, markups, cost screens, Monte Carlo and risk screens: a cost app on the engine.
- Owners, approvals, actions, decisions, phase gates: CORE.
- QuickStart as a project wizard that makes CORE records and a starter model.
- Requirements matrix and CSV: CORE, with Xtrůd lighting the failing components.

### Half-built
- 2D CAD: not started; only typed profiles and a rectangle or circle drawn on a face.
- Model source in SQLite (decision 47): not started in Xtrůd; drafts in `localStorage`, log in IndexedDB.
- SproutSQL in Xtrůd (decision 53): not done; `index.html` loads `sprout3/`.
- Results to CORE: `toTaskiap()` sends an empty `acts` list; only `compound` is wired.
- QR tags (decision 52): approved, not built.
- GIS: solar-time sun, WGS84 UTM only (CLAUDE.md's pending GIS fixes).
- One calendar and one Monte Carlo (decision 42): Xtrůd still has its own; the engine worker imports Xtrůd's.
- Untested commands: Move Component, Duplicate, Delete, Revert, crew levelling, isolate, x-ray, hung-build recovery.

### Contradictions with CLAUDE.md or docs/DECISIONS.md
- Decision 53 (Sprout is always SproutSQL): Xtrůd runs `sprout3/`.
- Decision 47 (model source in SQLite, Xtrůd's save log goes): source in `localStorage`, TRACE in IndexedDB.
- Decision 42 (one store, one log, one calendar, one critical path, one Monte Carlo; Xtrůd is only the model): Xtrůd
  keeps its own schedule engine, forecast, calendar, save log, risk register and owners.
- Decision 15 (random numbers by hashing): Xtrůd's forecast uses a seeded running stream.
- The rings (decision 42, ARCHITECTURE.md): `engine/fmc-worker.js` imports from `parametricIDE/`; the engine depends on
  an app.
- CLAUDE.md "Engines talk only through records": Xtrůd, CORE and the planning room talk through `localStorage` keys
  (`taskiap.fromXtrud`, `taskiap.packet.*`, `pide.planback`, `pide.chart`, `taskiap.schedule.edits`).
- CLAUDE.md "No green for a summary": the requirements chip and tile go green when all are met.
- CLAUDE.md "Fewer lines, not cleverer ones": `app.js` is 4,407 lines but 526 KB (about 120 characters a line, many
  over 300). The line count hides the size.
- CLAUDE.md "Every workspace app carries the demonstration disclaimer": Xtrůd is not a workspace app, but it has no
  disclaimer on screen; only the help's "Is it accurate enough to build from? No." says so.
- `NOTES.md` names the fourplex as the walkthrough's model; the code uses `compound`.
