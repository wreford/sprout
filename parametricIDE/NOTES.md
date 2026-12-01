# Xtrůd notes

## The guiding model: one object, many layers (the concept paper of November 2026)

`layers.html` puts the owner's concept paper into plain words and links each part to the ideas below, with each
idea's real status (add a number to `BUILT` in that page when its improvement ships). It steers what we build:

- **One object, six layers of question**: what is it (identity, class) · what must it meet (specification) · does it
  fit what it joins (compatibility, relationships) · what does it do in use (behaviour) · what acts on it (simple
  physics) · what do the full equations say (numerical simulation). The layers sit side by side on one object; a
  layer is never a separate copy of the model.
- **The cheapest answer that is enough.** A rating check is two numbers compared. Nothing simple waits on something
  heavy, and a new word goes in at the lowest layer that can answer.
- **Three parts**: ACE says what things are and how they relate; Sprout runs the model (evaluation, events, state,
  history, recovery from errors); Xtrůd is the geometry and the place you work.
- **Rules for our work**:
  1. What a thing is does not depend on how it is drawn: refer to objects by their name in the code, never by a face
     or an index that a feature can remove.
  2. Geometry is only part of the model: meaning, links, requirements and history get the same care in the language.
  3. Every check says where it stands, in these words and no fewer: not checked · checked, passed · checked, failed ·
     not applicable · analysis needed · analysis done · analysis inconclusive. **Not checked is never shown as
     passed**; an empty result names what was checked.
  4. Motion, checks and later physics read the parts and joints as written; they never need a second model.
  5. Relationships (connections, fits, dependencies, supports, sequence) can be listed, inspected and asked about.
  6. Time keeps four clocks apart: planned, actual, when it was recorded, and the design revision.
     (Built so far: planned and actual, on each `package`. Recorded-on and revision are not kept yet.)
  7. Compute in proportion to the question: rebuild what changed, check on demand, measure before every push.
  8. Not everything is a detailed solid: a placeholder box, a rough envelope and a full part share one world.
- **Order of building** (the paper's phases against the list below): things with meaning (40) · compatibility
  (13 to 16, 41) · behaviour (21 to 30, 48, 50) · simple physics (not planned yet) · detailed simulation (not
  started) · construction and life (42 to 46, 49).

## Performance: check before each push

`perf.cjs` times page load, each model's rebuild, a frame of the bike, a drawing sheet, a still and a short clip, and
JavaScript memory, then adds the run to `perf/history.json` and compares it with the median of the last five runs
(more than 25% and 30 ms slower is called out). Serve the repository root, then run it before pushing any change to
Xtrůd, and commit the history with the change:

    NODE_PATH=/opt/node22/lib/node_modules node parametricIDE/perf.cjs

The numbers come from headless Chromium drawing in software, so they compare runs with each other; the status bar in
the app shows the real thing on your own device (the last rebuild's time and the frames a second).

## Models are Sprout (done, 29 November)

Every model is a Sprout program, run by `sprout-model.js` on the page's Sprout (`../sprout3/sprout3.js` and
`words.js`); the geometry engine (`cad.js`, Manifold) stays in JavaScript. Decided with the owner along the way:

- **Parts are cells.** `base : part "Base Plate"`, then indented fields: each field is a feature, built in order, and
  its name is what the tree shows (with the SolidWorks name beside it). `colour : #b7c2cf` colours the part. A field
  may hold a list of features (made in a loop) or `false` (a feature only some calls make).
- **Shapes add up.** `rect`, `circle`, `slot`, `polygon` and `poly` are values; `+` joins them and `-` cuts one out.
  The plane is a named input, `on`, defaulting to `top`. Sprout reads strictly left to right, so the right side of a
  `+` goes in brackets: `rect [24, 25] + (circle 12)`.
- **The planes are `top`, `front` and `side`.** `right` is a method's input in Sprout (decisions 37, 38 and 52), and
  the language stays as it is, so SolidWorks' Right plane is called `side`.
- **The constraint solver stays.** `name : profile`, then points, lines and arcs and their rules (`horizontal`,
  `length`, `radius`, `tangent`...), acts as a shape like any other.
- **Assemblies are cells too.** `b : add base`, `grounded : fixed b`, `swing : hinge [b pin, a pin, angle : 30]`.
- **A Sprout fix came out of it** (decision 159): an earlier field is in scope after a word in every cell, so
  `grounded : fixed b` works whatever else the cell holds.

The modelling words themselves are written in Sprout, in `VOCABULARY` at the top of `sprout-model.js`.

**Names are descriptive but obvious** (the owner's rule, for vocabulary words, their inputs and every name in a
model): `direction` is much better than `dir`, but `direction-of-object` is bad because nobody would guess it. Whole
plain words a newcomer would type first (`direction`, `position`, `glazing`, `front-door`); no abbreviations (`dir`,
`pos`, `gl`, `l1`); no long compounds that have to be looked up. The examples and the vocabulary were swept on 29 November (improvement 31): the bike's `dir`, `len` and `ang` became
the vocabulary's `direction`, `span` and `angle`; components carry their part's name (`frame : add frame`); `mid` became
`centred` and `count-2` became `second-count`. The old spellings of those inputs still build, so saved models keep working.

## The walkthrough is the best model we have (the owner, 30 November)

`FEATURED` in `models.js` names it (the fourplex today); change that one line when a better model comes. `tourOf`
makes the steps from the model's own code: it splits at the section comments (`-- ===== the walls: ...`,
`-- ---- what things cost ...`, top level or indented), each step is the program up to the next one, titled from its
comment, and what a section adds sets where it looks (a part or an assembly: iso; packages: the Gantt as boxes;
the last priced section: the Estimate; on-click: a word about Play). The test builds every step and fails on any
error or note, so a section that leans on a later one shows up there: move the number it needs higher up. The
hinged bracket, the walkthrough before, is the `hinge` example.

## Numbers in the code: a slider or a drag (improvement 10)

- **A click on a number opens a slider just under it**; a sideways drag still scrubs it. The slider runs from 0 to
  twice the number (a negative one: twice it to 0; a 0 where a sign fits: ten steps either side), in steps of the
  number's last decimal place, or of a round number of them when the track is too short to tell the steps apart
  (1080 goes by tens). Let go at an end and the range moves on. A key, or a press anywhere else, puts it away.
- **Only the editor's own copy of the code changes during a drag or a slide.** The textarea takes the whole gesture
  as one edit when it ends (one Ctrl+Z, the caret by the number), or at once when a key is pressed meanwhile. So read
  the code from `editor.code`, never from the textarea.
- **Rebuilds during a gesture go through `rebuildLive`**: one at a time, each after a rest of half the time the last
  one took (250 ms at most). When the gesture ends, the last value is built if it was not yet.
- **Only choosing something scrolls the code to it.** A rebuild, a hovered line and a moving joint mark the selected
  line again but leave the scroll alone (they used to pull the code away from the number under the pointer).
- **A hyphen and digits inside a name are the name** (`boss-2`, `direction-2`), as Sprout reads them: no handle, and
  no number colour.
- **A character's width is measured in the code's own font.** It was measured in the page's, which is wider, so
  handles, line-end values and bracket marks sat further right the further along a line they were.

## Estimating: the owner's decisions (30 November)

- Ranges are not on every number, but any number can be one: `value : 5` is the same as `low : 5, high : 5`. Prices
  and allowances take `low` and `high`; packages take `fastest` and `slowest`.
- Xtrůd is an internal app: plugins are for our own team, so a plain internal JS interface is enough (no sandbox, no
  catalogue for customers).
- Rates are per model, with a default library of rates in the app. A model's own rates stay in the model; the library
  holds only general, illustrative rates, so nothing sensitive goes out with the app.
- The schedule-based estimate experiment (Lake Huron geotechnical) is to be integrated with Xtrůd: its ideas (every
  number a range, P50/P80 and contingency, what moves the result, what the number rests on, risks with chance and
  impact, a printable basis of estimate) and its saved projects.

BASIS (30 November, from the ACE whitepaper): library rates are copied into the model when used, with the library's
name and revision in their source; one used straight from the library is flagged as live, with Copy into the model;
a copy from an older revision is flagged as superseded and updated only on purpose, with the difference shown. A copy
whose numbers were edited in the model is the model's own and is left alone.

Built: ranges on rates and allowances, the total as a spread (P50, P80, contingency, what moves it most), `source`
on a rate, risks and opportunities (`risk ["wet weather", chance : 0.3, cost : [5000, 20000], days : [2, 5], on : pour]`, top level or in the assembly; each run they fire at their chance, adding cost after the markups and days to their package in the forecast), and the default rate library (rates.js, about thirty general illustrative rates used by name, each a
range; a model's own rate of the same name, written above, takes its place).

Opening the experiment's projects: Import takes the experiment's saved project (.json) and writes it out as Sprout
(estimate-import.js) in place of the blank model: each straight chain of one thing's stages one package with its own
cost [low, likely, high] (crew hours with the labour burden, plus resources by the hour, the day or each), rest periods
left to the calendar (a four-day week stretches the dates by 5/4; the hours worked stay), rentals on hire by the
calendar day until what they wait for is done, milestones as gates, drivers as drivers, risks on how long things take
as drivers with a chance, other risks and opportunities as such, cost markups as markups with their ranges, escalation
as a markup for the time elapsed. Drivers are their own kind now: `driver ["wet summer", stretch : [1.05, 1.15, 1.4],
on : [...], chance : 1]`, drawn once a run for all they act on, in the estimate and the forecast.
Tried on the Lake Huron demo (85 packages, nothing out of order): cost P50 $5.86M against the experiment's $6.38M, P80
$6.49M against $7.77M, and the same three things move it most. Time does not match yet: on likely lengths it ends
Oct 27, near the experiment's P50 of Nov 1, and Xtrůd's P50 is Dec 20. The experiment's scheduler must count calendar
time or its drivers differently; worth reading its code side by side before trusting the dates.

## Tracking changes (the owner, 30 November: all in Sprout code, with export to git; files only for now)

- Record a change (code menu) writes `change ["what", on : date, by : "who", why : "why", estimate : n, finish : date]`
  into a `changes : [...]` list at the top of the model, newest first, with a comment of what it did since the change
  before it (estimate +$15,246; finish 2 working days later). Nothing is kept outside the code; your name for "by" is
  remembered in the browser.
- Export for git (code menu) gives a zip of one folder: the model .sp, the worked-out record, the estimate (.sp, .csv)
  and the schedule (.xer, .csv) where there are prices and packages, a COMMIT_MESSAGE.txt written from the newest
  change, and a README saying how to commit it. Committing straight to GitHub is a stub (git.js, `github.commit`),
  shown greyed in the menu: a private repository separate from the public site, a branch and a token in the browser.
- No SQLite in Xtrůd for now: the model is the record. (ACE Ledger, in the Sprout playground, keeps its event log in
  SQLite in the browser; if site progress ever needs its own log, that is the place to look.)

## The stress test: Northshore 1 (30 November)

A fictional single-unit 300 MW plant, generated at any scale by `stress/northshore.py SCALE` (stress/northshore-1.sp is
scale 1), measured by `stress/measure.cjs FILE` (served page, blank model). Reactor building (basemat pours,
containment lifts, dome, floors, vessel, steam generators, pumps, primary piping), turbine hall on a column grid,
cooling tower, pipe racks with lines, valves and trays, tanks, switchyard, service building; constraints, CWA → CWP →
IWP packages with crews, cost ranges and fastest/slowest, drivers, risks, allowances and markups.

| scale | lines | components | packages | build | Gantt | estimate | forecast 2000 | day change | frame | heap |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 529 | 296 | 303 | 0.8 s | 0.6 s | 0.2 s | 1.2 s | 0.2 s | 3 ms | 116 MB |
| 2 | 949 | 902 | 715 | 2.1 s | 1.7 s | 0.8 s | 1.8 s | 0.4 s | 9 ms | 239 MB |
| 4 | 1632 | 1778 | 1382 | 3.8 s | 4.1 s | 2.5 s | 3.0 s | 0.9 s | 14 ms | 521 MB |

Limits found, and what each asks for:
- Placing many copies needed a way to put a component at a point: `set-out [what, at, turn : deg]` (added).
- A component and a package with the same name stop the build, loudly (Sprout's "bound twice"): right, but the
  message should name both kinds and their lines (the whitepaper's clash lint).
- Rebuild time is mostly three.js: every component makes its own geometry and edge lines, though 1,778 components are
  copies of 23 parts. Share one geometry per part (instanced drawing), which also brings the heap down.
- The Gantt draws every row as SVG (34,000 elements at scale 4): draw only the rows in view.
- The estimate's spread and the forecast run 5,000 and 2,000 times on the page's own thread: move FMC to workers.
- Changing the day measures every package's box again: keep the boxes from the build.

## ACE, one step at a time (the owner, 30 November: implement the whitepaper in order, tested on Northshore 1)

1. BASIS correction: library rates copied in with their revision (done).
2. A model as a folder, travelling as .ace (done, first step): folder.js. In the editor a folder reads as one text, each
   file after a comment line `-- ===== file parts/rain-tank.sp`; Sprout skips it, so files are read in order and the
   language stays streamable, and every line-based feature keeps working. Save as .ace (code menu) splits the text
   into its files and zips them with manifest.sp first, listing the order; opening one joins them back, byte for byte.
   Other files ride along. Export for git writes the model's own files. A file of indented lines continues the cell
   above it (the schedule's files continue the assembly): to be settled with bare-name lookup and split/join.
3. Incremental rebuild, first part: one shaded geometry and one set of edges per part mesh, shared by all its
   components (the wireframe only when shown), kept across builds while the part is kept. Northshore 1 at scale 4:
   build 3.8 s to 2.0 s, heap 521 MB to 177 MB, frame 14 ms to 8 ms. A rebuild is now mostly Sprout (about 1 s of
   1.8 s). The first frame after it is slow in software WebGL (the test browser) with 1,778 objects and shadows; on a
   phone the number of draws is the limit to watch: instanced drawing of one part's copies is the next step there.
   Per-file fingerprints still to come.
4. The Gantt draws only the rows on screen (with a margin; redrawn as it scrolls past them), and FMC runs in a worker
   (fmc-worker.js) for plans or estimates of more than 300 packages or lines; smaller ones are worked out at once, as
   before. At scale 4: the Gantt opens in 0.45 s (was 3.9 s), the Estimate panel in 0.22 s (was 2.5 s), a day change
   0.4 s (was 0.8 s); the forecast and the spread arrive some seconds later while the page stays usable.
5. The tree as file browser, with Split into files and Join into one file (code menu). Split only adds file lines and
   Join only removes them, so Sprout reads the same text in the same order: nothing moves, references hold, and the
   model builds as before (Northshore 1: 36 files, 296 components and 303 packages either way, joined back byte for
   byte). Roles: parts/<name>.sp (with the numbers just above the part), assembly/<name>.sp, the schedule continuing
   the assembly in schedule/constraints.sp, schedule/<area>.sp and schedule/drivers-and-risks.sp, rates, allowances
   and markups in estimate/, other numbers in numbers.sp. Order wins over tidiness: when an area's packages come
   back after another's, they go in <area>-2.sp rather than being moved. In the tree a Files folder lists folders
   and files (shut at first) with each file's cells inside, a separate glyph for each; tapping goes to the line.
   "Go to a name" above the tree finds any name at any depth. Two files sharing a name in a folder are a loud lint.
6. The rename tool (rename.js; code menu, and "Rename it…" on the right-click menu): every use of the name in the code
   of every file, and the file named after it, listed in full before anything changes. Text in quotes and comments
   that mentions the name is listed and left alone (it may mean something else); a new name already in use is
   refused, naming the lines. Applied as one edit; Ctrl+Z (or Undo the rename) takes all of it back while the code is
   as the rename left it. The browser's own undo was not used: one edit across many lines took 16 s in a model this
   size. Northshore 1: renaming a package touches 13 lines in 0.35 s, build included.
7. TRACE (trace.js; code menu, History): every save kept in an append-only log in the browser's IndexedDB, one log
   per model. A save is taken when the code has stood still for a few seconds after a change, and at once after a
   rename, split, join, revert or opening an earlier save, with a note saying which; an example nobody changed keeps
   none, nor does the walkthrough. Each save holds a SHA-256 fingerprint of each file (texts kept once each) and the
   fingerprint of the save before, and is signed with an ECDSA key made in this browser (private half not
   extractable): change or drop a save and the chain stops checking, loudly. Honest limit: the signature names a
   browser, not a person; the name typed is only a label. Issue Rev A, B, … freezes a save as an issued revision;
   drawings carry its letter (B* once the code has changed since), and estimate and schedule exports carry it in
   their file names (-rev-B, -rev-B-changed) and in the first line of a Sprout export. Clear history between
   revisions says what goes and what stays, keeps every revision and every save after the last, and leaves a signed
   marker so the chain still checks. Revert by file: tap a file under a save to put just that file back. Open this
   save takes the whole model back, after saving the present. One save at a time, queued, never dropped; reads and
   writes batched into one transaction each. At scale 4 (36 files, 430 kB) a save is a handful of waits: 5 to 8 s in
   the test browser, where each wait costs a software-rendered frame of about a second; milliseconds on a GPU.
   Not yet: the log inside the .ace and Export for git, and signatures from more than one browser meeting (step 9).
8. Outside files as cells (outside.js): Import takes a CSV, an image, a STEP, a GeoTIFF or a PDF and keeps it as it is,
   in a folder for its kind (data/, images/, meshes/, site/, documents/), with the model in this browser (IndexedDB) and
   in its .ace. Each is read through a prototype and answers by its bare name with no import line: a CSV its rows,
   columns and each column by name (survey-points ground-level @ 1), a picture its width, height, pixels and aspect.
   They are given to Sprout as host names, loaded beside the model, so the model's own lines keep their numbers. A cell
   of the same name is a loud error naming both. Each file carries its loss flag in the tree (what it can't do here; a
   STEP can't be read yet and says so). Convert to Sprout (CSV): lists what doesn't come across (formulas, text
   columns, blanks as 0, headings made into names), then the Sprout file takes its place and its name, and the model
   reads the same. Exports say what their format loses, under each entry of the Export menu and on the P6, schedule
   and estimate buttons. A schedule CSV (its heading names tasks or activities) still goes to the schedule import.
   Stress: a 20,000-row survey CSV on Northshore 1 reads in 1.4 s, once; rebuilds after are unchanged (0.3 s).
   Not yet: pictures as textures, STEP geometry, outside files in TRACE's fingerprints.
9. BASIS parts (parts-library.js; code menu, Library parts): std-valves rev C, std-steel rev B, std-equipment rev A,
   illustrative only. Adding one copies it in with `source : "library: std-valves rev C, gate-valve"` (in its own file
   in a folder model). A copy from an older revision is flagged in the tree (⚑ superseded) and the panel, with whether
   it was edited here (older revisions are kept to tell); Update shows the line-by-line difference first and keeps the
   copy's name. Nothing updates by itself.

## Building (the owner, 30 November: "the creation tools are lacking; make it much easier to build things")

Click a face, then a command (or right-click the face: Boss-Extrude from this face, Cut into this face, Hole here,
New part on this face). The PropertyManager takes the tree's place with the command's settings (shape, sizes, depth,
through all, position from the click, reverse); the feature is written into the right part's code and rebuilt as you
type, so what you see is what OK keeps, and Cancel (Esc) leaves the code as it was. Where it goes comes from the face:
its plane (top, front, side), its offset, and which way is out, so a boss stands out of any face and a cut goes into
it. With no face picked it goes on top of the selected (or last) part. Fillet and chamfer pick edges by kind; linear
and circular patterns repeat the part's last boss, cut or hole. New Part writes a part and, in an assembly, a component
set out where the face was clicked. Insert Component (Assembly tab) takes a part and a place (a click, or X, Y, Z and a turn).
Edit Feature (right-click it in the view, or double-click it in the tree) reopens a boss, cut, hole, fillet or chamfer
written this way with its numbers and changes it on its own line; anything else is edited in the code. The Sketch tab
still writes its snippets at the cursor.
Draw on a Face (Features tab): drag on any face and a box stands up from it as you drag (Shift-drag cuts in, Alt-drag
draws a circle from its centre); sizes snap to 5 mm (Ctrl for any size); the PropertyManager stays open for the depth.
Move Component (Assembly tab): drag a component across its own level, snapping to 10 mm; its set-out is written on
release (one held by mates says so). Duplicate it (right-click): a copy beside it, set out, to drag where you like.

## Style

The owner's style guide (30 November): Hiroshi Nagai, and professional lo-fi. The default look is Summer: a deep blue
sky fading to pale at the horizon, a high sun with hard shadows, flat poster colour (the Poster finish) and a faint
still film grain. Work areas take a summer palette (water blue, coral, sun yellow, mint, lilac, orange). The earlier
rule that the interface is grayscale gives way where the style guide calls for colour; the chrome stays quiet.

The chrome's palette: cyan for actions (on white, the darker #007a8f, so it reads; on the dark chrome, #3ad7ea),
pink as the brand's accent, cool greys for everything else, red only for a problem. The logo is a white "xtrůd" with a
cyan ring. The one main button on a screen, a panel or a dialog (Record decision, the IFC export, the QuickStart's
Next) is cyan, never black. Words before codes: Model tree, not FeatureManager; mm · g · s, with MMGS in its tip;
Level of development before LOD. Codes an industry reads every day (P50, P80, IFC, CPM) stay, said in full nearby.

## First visit (30 November)

A first visit gets a small card, Welcome to Xtrůd, with three ways in: the walkthrough, a job of your own (QuickStart)
and Look around. What's new is for those who have been before: it shows once per release, never on a first visit, and
never in the hidden frame that takes the workspace's chart pictures (?render).

## The schedule is the plan (the owner, 30 November: "I need everything to be more schedule focused")

The schedule is not a report on the model: it is the plan, and the model is what it builds. So it is never more than a
click away. On the Design screen the status bar carries a chip, Finish 03MAY2027 · 5 critical (red when work is
behind), and a click on it opens the Gantt under the model (J does the same; the Schedule screen is one click from any
screen). A component says which activity installs it and when, critical or not: in the status bar when it is selected,
and in the tip when the pointer is over it. The site offices, the featured model, open with their Gantt under the model
on a desktop (not on a first visit, when the welcome card has the room, and not on a phone). Their comments and the
help (Where is the schedule?) say the same.

## On a phone

The screens are one row and a screen's own views (Estimate, Monte Carlo...) a second row under it; tiles go two to a
row so a dollar figure fits; the Schedule screen and the model alone fill the phone rather than stopping half way down.
The status bar drops "Editing Assembly" for the requirements and the rebuild time.

## Language

Canadian English (the owner, 30 November): math, not maths; dollars, not pounds; aluminum; program; yard, not
garden. Canadian spellings stay: colour, metre, centre, behaviour, storey.

## Walk and Play (from the owner's notes on 29 November)

- Walk (the person button, or G): a person in the model, with gravity, jumping and walls (walk.js). The person is
  sized to the model: full size in anything taller than 2.2 m, smaller in a gearbox. A model with things to click goes
  into Play too, so you walk up to a door and click it open. A touch screen gets a stick and a Jump button. V (or
  the Behind button) shows the person from behind, a blocky figure that walks, runs and jumps (F flies: Space rises,
  C sinks); the camera keeps
  clear of walls.
- A right click (a long press on a phone) opens a menu for the part under it: zoom, hide, only this, see through, select
  in the code, colour, measure, a section through that point, walk from there, copy the name, its own STL. On empty
  space it offers the views, walking, Play and export. A middle click turns the view about the point clicked.
- The Gantt chart (Gantt in the Schedule panel, or J): the packages in build order on a calendar under the model,
  finish-to-start links drawn, the critical path dark, gates as diamonds, weekends shaded, what was recorded as a thin
  bar. Drag a bar (or its right end) and, in a model of your own, the dates are written into the code; in a TaskIAP
  project the move goes to TaskIAP's schedule. Click the calendar to see the model on
  that day. It saves for Primavera P6 (an XER with activities, actuals and links) and as a CSV with P6's columns,
  which other planning tools read; the XER reads back in through Import P6. When parts are priced, the chart ends in
  an S-curve: the money spent by each day, each package's priced components spread over its working days.
- Links as P6 has them, in a package's after: `starts-with [walls, 2]` (start to start), `finishes-with roof` (finish to
  finish), `days-after [slab, 7]` (finish to start with a wait in working days); plain names stay finish to start.
  Float is worked through each kind, a wait not met is reported, and they go out to P6 as SS, FF and FS with lags.
- P6 into Sprout: Import (or Import P6, or dropping a .xer) reads activities, their links (TASKPRED) and WBS areas.
  When some activities match packages, it is an update: their dates change and the rest are reported. When none
  match (a whole program coming in), they are all written into the assembly as Sprout packages
  (milestones as gates), each after what it waits for, named by activity id. They install nothing until told.
- By default an activity is a box (the owner, 30 November): in the Schedule and the Gantt, each package is drawn as a
  box round what it installs, filled from the bottom by its percent complete: by time as planned, or as recorded
  (full only when it has finished). Finished work stands as the real parts. Boxes are coloured by work area in a
  summer palette. Parts (on the Gantt) shows the parts, ghosted while in progress, as before; so does the critical
  path alone.
- AWP (Advanced Work Packaging, the COAA/CII way) and ACE in the plan: a package is an installation work package (a
  crew's piece of work in a construction work area, CWA); its constraints are gates of their kind: an
  `engineering-package` (EWP, issued for construction), a `procurement-package` (PWP, on site), a `permit`, `access`.
  ACE's morning question is in the Schedule panel as Clear first: each open constraint, ranked by the working days of
  work that clearing it today would release (work held by it alone), with the partner it needs when it releases
  nothing alone. Done is still worked out, never stored.
- AWP levels: a package is an IWP; `construction-package : "CWP-2.1 structure"` puts it in a CWP within its CWA (its
  area). By area on the Gantt nests CWA → CWP → IWP with a summary bar for each, and the XER nests the same WBS.
- The plan as a distribution (ACE): a package can say `fastest : 8, slowest : 15` (working days; its planned length
  is the likely one). The Gantt runs the plan 5,000 times (triangular lengths, walked forward through every kind of
  link, a fixed seed so it reads the same each time) and ends in the finish as a spread, with P50 and P80 drawn
  through the chart and how often it finishes on time. Packages without a range get an assumed one (0.9 to 1.4 of
  the plan) and the chart says how many.
- A baseline (Estimate panel): keep the estimate as the budget; every line and the total then show how far they have
  moved since, in red up and green down. Kept per model in the browser.
- Crews: a package can say `crew : "framers", crew-size : 6`; the Gantt then shows the people on site each working
  day, stacked crew by crew, the most at once, and how many on the day shown (ACE: sequence and capacity in one graph).
- Earned value: with prices and a schedule, the S-curve also draws the work earned (each package's budget times its
  recorded progress) up to the day shown, and says SPI (earned over planned): behind, on plan or ahead.
- Estimating (the Estimate button, or C): `price : per-cubic-metre 180` on a part (also per-square-metre, per-metre,
  per-kilogram, per-piece); the quantity is measured off the model each build. Square metres are one face: for one
  flat sheet the volume over its thinnest side, for anything else half the surface (about 13% over for four walls in
  one part, from their tops), or exactly the volume over a thickness given: `per-square-metre [85, thickness : 400]`.
  Known limits, found by pricing the examples: per-kilogram counts solid steel where sections are drawn as boxes
  (give the density of the section instead, as the rack does); per-piece counts placements, times its count
  (`per-piece [520, count : 52]` for 52 panels drawn as one part); per-metre
  is the longest side, so a bent pipe is under-measured. The fourplex (about $1,340,000 Canadian, about $6,100 a square metre of
  floor) and the rack ($104,307) are priced with illustrative rates. `allowance` and `markup` at the top level, in
  the order written; `currency "$"`. A part with no price is named as not priced and left out, never counted as free.
  Saves as a CSV or as Sprout.
- Real AR: Place it for real, in the camera view. On an iPhone or iPad, AR Quick Look with a USDZ Xtrůd writes itself
  (usdz.js; checked with Pixar's USD library). On Android Chrome, WebXR (xr.js): find the floor, a ring, tap to place,
  true size, scene scaled to metres while it lasts. The WebXR path could not be tried here (no AR in a headless
  browser): it only starts where the browser says immersive-ar is supported. Elsewhere it saves the USDZ.
- The camera view has controls: a stick (or W A S D) walks you about the model, two fingers or Q and E turn it, the
  arrow buttons or R and F raise and lower it, Home puts it back where it started.
- Play shows what is interactive: glowing parts, a ringing mark with a name over each, the button says how many.

## 100 small ideas (built in small pushes; picked up again once the fifty were done)

Done: 1 to 55 · 57 to 60 (56, word wrap, is not built: the editor places its marks line by line) · 62 to 69 (a ring
shape is `circle 20 - (circle 12)`, so 63 needed no word) · 81, 83, 84 (written as Sprout), 86, 87 and 89 (the Export menu: OBJ with
colours, a picture, the numbers, a summary in words, an STL of each part; the mass in the status bar) · and, by way of the fifty improvements: 61 (round-rect), 70 (plane-through), 72 (the
gearbox), 74 (the wind turbine), 75 (the robot arm), 88 (rebuild time in the status bar), 91 (a slider on any number).
The list below was written when models were JavaScript; where it says sketch.x or part.x, read the Sprout word.

View: 1 back/left/bottom views on 4/5/6 · 2 double-click a part to zoom to it · 3 auto-spin (T) · 4 hide a component (H), show all (Shift+H) · 5 isolate (U) · 6 x-ray a component (X) · 7 grid scales to the model · 8 copy the view to the clipboard (Ctrl+Shift+C) · 9 fullscreen viewport (Shift+F) · 10 remember the camera per model

Look: 11 chrome finish · 12 clay finish · 13 x-ray finish · 14 night background · 15 sunset light · 16 shadow strength · 17 edge lines on/off · 18 Surprise me (a random look) · 19 hover glow · 20 swatches under the colour sliders

Inspect: 21 the section plane as a sheet · 22 overall size · 23 surface area · 24 heaviest parts · 25 your own density · 26 copy a measurement · 27 measure an angle · 28 interference check · 29 sweep the section · 30 explode as a studio motion

Studio: 31 60 fps · 32 4K clips · 33 boomerang move · 34 spiral move · 35 top-down spin · 36 contact sheet of four views · 37 caption on stills · 38 1080 × 1350 stills · 39 time left while recording · 40 section sweep as a motion

Drawing: 41 A4/A3/A2 sheets · 42 first-angle projection · 43 revision table · 44 your own notes · 45 inch dimensions · 46 CONFIDENTIAL stamp · 47 print · 48 exploded iso · 49 material in the title block · 50 mass in the title block

Editor: 51 Ctrl+/ comments · 52 text size (Ctrl+= / Ctrl+-) · 53 copy the code · 54 download the .js · 55 open a .js (or drop one) · 56 word wrap · 57 auto-close brackets and quotes · 58 duplicate a line (Ctrl+D) · 59 move a line (Alt+↑/↓) · 60 go to line (Ctrl+G)

Modelling words: 61 sketch.roundRect · 62 sketch.star · 63 sketch.ring · 64 part.move · 65 part.rotate · 66 part.intersect · 67 part.copy · 68 gear coupling between hinges · 69 sketch.ellipse · 70 planeAt(origin, normal)

Examples: 71 mug · 72 gear pair · 73 desk lamp · 74 wind turbine · 75 robot arm · 76 chair · 77 rocket · 78 drone · 79 toy brick · 80 phone stand

Export: 81 OBJ with colours · 82 embed snippet · 83 quick PNG of the view · 84 parameters as JSON · 85 the look rides in share links · 86 copy a text summary · 87 STL per part · 88 rebuild time in the status bar · 89 mass in the status bar · 90 mm / inch toggle

Workflow: 91 parameter sliders · 92 dice: shake the parameters · 93 filter the feature tree · 94 suppress a feature · 95 undo a Revert · 96 confetti when the walkthrough is done · 97 idle turntable · 98 Home resets the view · 99 installable app · 100 an About box listing all of this

## 50 improvements: Sprout written well for Xtrůd (all fifty built, 29 November)

All fifty are built, tested and pushed, in small steps; `layers.html` lists each with its status. Besides them the same
day brought the camera view, the guiding-model page, the fourplex, and the words `nudge` and `release`. What the list
did not reach, by the guiding model's own count: simple physics (layer 5), numerical simulation (layer 6), a
Specification mode of its own, the recorded-on and revision clocks, and loading by place. Improvement 10's separate
review was never run.

How the work was checked: every push ran the full test suite (`test.cjs`) and the performance check on a clean copy
of the commit. Things worth knowing when changing this code:

- **Parts are kept between builds** (improvement 11): `cad.js` keeps each part's mesh and rows under a key the bridge
  makes from what the part's cell works out to and where its lines are. Anything new that a part's result depends on
  must reach that key, or a stale part will be shown. The Rebuild button builds from scratch.
- **A one-input word given a record takes the record's fields by name.** Internal records use field names that no
  input shares (`kept`, not `counter`), and words meant to take a record bare have one input (`increase visits`).
- **Vocabulary words can make parts** (`bolt`): the vocabulary is loaded once with a `part` that hands over to the
  build in hand.
- **Rules in a profile carry their own line and name**, so the solver can say which one cannot be met.


Code and highlighting: 1 colour syntax highlighting back in the editor (the one place colour stays) · 2 colour
literals show a swatch · 3 matching brackets light up at the cursor · 4 modelling words, Sprout words, field names,
numbers and strings each their own colour

Live coding: 5 an error marks its line in the gutter with the message · 6 word completion with Tab · 7 signature help
inside a word's brackets · 8 points and lists show their values at line ends · 9 hovering a line of code lights the
feature it made · 10 click a number for a slider · 11 parts rebuild only when their code or what they use changed ·
12 the last good model stays visible, the broken line marked

Constraint solver, visible: 13 profiles draw their points, lines and arcs with relation glyphs · 14 free and fixed
points shown, with the degrees of freedom left · 15 an over-defined rule named and marked · 16 sketch dimensions in
the view jump to their rule

Lighting: 17 key light direction sliders · 18 overcast and warehouse lighting · 19 the model shadows itself · 20 a
model can set its own lights in code (`light [...]`)

Programmatic animation: 21 `animate` in an assembly drives joints from time · 22 `keyframes` · 23 an exploded view
written in code · 24 a timeline scrubber for code animation · 25 the Studio records a code animation

Events, like a game engine: 26 a Play mode · 27 `on-click` moves joints when a component is clicked · 28 `on-key` ·
29 `when` triggers one motion from another · 30 sound on events

Cleaner ways to write models: 31 the tube, box, along, middle and angle helpers move into the vocabulary, and every name in the vocabulary and the
examples becomes a whole, obvious word · 32 a
fasteners library (bolt, nut, washer) · 33 `grid` and `ring` placements · 34 rounded shapes (`round-rect`,
`rounded`) · 35 a guide comparing the cell style and the step style · 36 model lints (an unused shape, a feature that
copies nothing)

Importing: 37 STL or OBJ as a reference part · 38 SVG outlines as shapes · 39 DXF outlines as shapes

Things that know what they are (from the guiding model; these took the places of a separate OBJ import and a photo
tracing plane): 40 a part says what it is: kind, tag and specification · 41 checks with an honest status: a
connection compares specifications, and every check reads not checked, passed, failed, not applicable or analysis
needed

Schedule-based CWA/AWP clashes, with ACE: 42 a `schedule` of work packages (CWA and IWP) with dates, life-cycle
states and the components each installs · 43 a 4D date slider: what is built by that day, planned against actual ·
44 workspace clashes: two packages working in the same place at the same time · 45 import a P6 schedule (XER or
CSV) · 46 ACE gates and the critical path coloured on the model

Examples: 47 a gearbox with meshing gears · 48 a robot arm, animated and clickable · 49 a pipe-rack module with
valve V-102 (kind, rating, a flange check), built to a schedule, with its checks and clashes · 50 a wind turbine that
turns in the wind, with a play mode

## GIS, light (the owner, 30 November: "add gis light")

One geographic anchor, in Sprout: `location : anchor [48.7905, -87.0950, turn : 20]` (latitude and longitude of the
model's origin, and the compass bearing its plan's north, -Z, points to). Everything else stays in local millimetres.
The Site panel (globe in the view's toolbar) anchors a model that has none (writing the line), shows the map under
the model (OpenStreetMap tiles around the anchor, about three times the model's size, drawn to one picture and turned
to the anchor; credit shown) and puts the sun where it would be there for a date and a solar time (textbook
declination and hour angle; low sun turns warm). If the tiles can't load it says so and the ground stays plain (the
test browser can't reach them). Not yet: terrain, GeoTIFF placed under the model, tiles kept in the .ace for offline,
clock time and time zones. Northshore 1 is anchored on a lake shore for the demo (a fictional plant).

## The twenty features (the owner, 30 November: "list the most common 20 SolidWorks and Inventor features and ensure they
## are implemented")

1 Extruded Boss · 2 Extruded Cut · 3 Revolve · 4 Revolved Cut · 5 Fillet · 6 Chamfer · 7 Hole Wizard · 8 Shell ·
9 Linear Pattern · 10 Circular Pattern · 11 Mirror · 12 Sweep · 13 Loft · 14 Rib · 15 Draft · 16 Thread ·
17 Intersect / Combine · 18 Sketch shapes, dimensions and relations · 19 Reference (offset) planes · 20 Move/Copy Body.
Shell, Sweep, Rib, Draft and Thread were missing and are new (cad.js), each with a PropertyManager command:
- Shell: the body shrunk by the wall (moved 26 ways, kept where all cover), the open faces left unbounded. Exact on
  walls square to the axes; curved walls within about 8% (a cup's wall comes out about 2% thin).
- Sweep: convex profile along a polyline, hull per run plus each bend filled; sweep-cut for bores. Not yet: curved
  paths (give more points), twist, guide curves.
- Rib: the region under a line down to the body, kept inside the body's hull, thickness centred on the plane.
- Draft: side walls leaned in by the angle with a neutral plane at the bottom (warp). Exact for walls square to X and Z;
  round walls approximate. Not yet: choosing faces.
- Thread: modelled 60° V (warped cylinder along a helix), external on a boss or internal in a hole; not cosmetic.
Demo: feature gallery, one part each, in a grid.

## One engine: the twenty features of P6, Navisworks, HardDollar, Cleopatra, ARM and Smalltalk (the owner, 30 November)

"No bolt-on: everything that can be unified must be." The twenty, each with what it is in Xtrůd. One graph: an
activity is a package, its cost is the estimate's line, its risk is the register's, its geometry is the model's.

| # | Feature (where it comes from) | In Xtrůd |
|---|---|---|
| 1 | Activities with durations, dates by CPM (P6) | `activity [area, days, after : …]`: forward pass in schedule.js `earlyDates` |
| 2 | FS, SS, FF, SF links with lags (P6) | plain, `starts-with`, `finishes-with`, `finishes-after-start`, `days-after` |
| 3 | Total and free float, critical path (P6) | `plan()`: slack and free; XER carries both |
| 4 | Calendars and holidays (P6) | `calendar [[holidays], week : 5/6/7]` |
| 5 | Constraints: no earlier than, finish by (P6) | `not-before`, `due` (negative float said) and gates |
| 6 | Codes: WBS, areas, CWP/IWP (P6, AWP) | area, `construction-package`; By area in the Gantt |
| 7 | Progress, data date, earned value (P6) | `started`, `finished`, the day slider, EV line |
| 8 | Baseline and variance (P6, HardDollar) | Keep as baseline (estimate); issued revisions in TRACE |
| 9 | 4D simulation, TimeLiner (Navisworks) | Watch build |
| 10 | Clash Detective: tests, tolerance, status (Navisworks) | the clash test between search sets, new/active/resolved/approved, `approve-clash` |
| 11 | Viewpoints and comments (Navisworks) | `viewpoint [...]`, in the tree |
| 12 | Search and selection sets (Navisworks) | `kind:`, `tag:`, `part:`, `area:` and `*` in Go to a name and the clash test |
| 13 | Quantity takeoff from the model (Navisworks, HardDollar) | price per-unit on parts, measured off the geometry |
| 14 | Crew-based cost build-up (HardDollar, Cleopatra) | `crew-rate`: crew × hours × the days CPM gives |
| 15 | Libraries and assemblies (Cleopatra, HardDollar) | BASIS rate and part libraries, copied with revision |
| 16 | Indirects, markups, escalation, contingency (HardDollar) | allowance, markup with ranges |
| 17 | Risk register: owner, cause, effect, mitigation, heat map (ARM) | `risk [... owner, status, mitigation : mitigate [...]]`, the 5 × 5 matrix |
| 18 | Integrated cost and schedule Monte Carlo (ARM, Cleopatra) | one FMC run costs what it schedules; a risk fires once for both |
| 19 | Inspector, print it, senders (Smalltalk) | the Inspector (Ctrl+I), Print it, Used by / Uses |
| 20 | Live image, change at run time (Smalltalk) | every edit rebuilds at once; TRACE keeps every save |

Not yet: resource levelling (over-allocation is shown, not moved), redline drawing on viewpoints, ARM's workflow
(approvals, notifications), Cleopatra's multi-currency.

## Labels: words in the view (30 November, for the workspace's 3D charts)

`title : label ["People on site", [x, y, z], size : 600, colour : #1c1f24, anchor : "bottom"]` puts words in the model
that always face the eye: a chart's title and axis words, a room's name, a note on site. It is written at the top level
or in an assembly (in a list too, or made in a loop); in a part it is said to belong outside, since a part can be added
many times. The point is in the model's millimetres, Y up; `size` is the height of a line of letters in mm (300 when
left out); `colour` is left out for the view's ink, dark on a light backdrop and light on a dark one (a colour that
would vanish into the backdrop is drawn in the ink too); `anchor` says which part of the words sits on the point:
`"centre"` (the default), `"left"`, `"right"`, `"top"` (they hang under it) or `"bottom"` (they stand on it).

In the view (view.js, `setLabels`) each label is a sprite with a canvas texture, drawn large with a soft halo in the
backdrop's tone, over everything (no depth test), so it reads from any side. It can't be clicked or hovered and doesn't
move the ground or a section, but a fit and a still frame it, so no label is cut off. Labels are in stills and clips
(the workspace's chart pictures are stills), and are drawn again when the backdrop turns dark or light, a still's own
backdrop included. Words that aren't text, or a point that isn't one, stop the build on the line; a size, anchor or
colour that can't be used is a hint on the line, and the label is drawn the plain way.
