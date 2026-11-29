# Xtrůd notes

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

## 100 small ideas (built one at a time, each pushed on its own; 1 to 42 done, paused for the move to Sprout)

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

## 50 improvements: Sprout written well for Xtrůd (each pushed on its own)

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

Cleaner ways to write models: 31 the tube, box, along, middle and angle helpers move into the vocabulary · 32 a
fasteners library (bolt, nut, washer) · 33 `grid-of` and `ring-of` placements · 34 rounded shapes (`round-rect`,
`rounded`) · 35 a guide comparing the cell style and the step style · 36 model lints (an unused shape, a feature that
copies nothing)

Importing: 37 STL as a reference part · 38 SVG outlines as shapes · 39 DXF outlines as shapes · 40 OBJ as a reference
part · 41 a photo as a tracing plane

Schedule-based CWA/AWP clashes, with ACE: 42 a `schedule` of work packages (CWA and IWP) with dates and the
components each installs · 43 a 4D date slider: what is built by that day · 44 workspace clashes: two packages working
in the same place at the same time · 45 import a P6 schedule (XER or CSV) · 46 ACE gates and the critical path
coloured on the model

Examples: 47 a gearbox with meshing gears · 48 a robot arm, animated and clickable · 49 a pipe-rack module built to a
schedule, with its clashes · 50 a wind turbine that turns in the wind, with a play mode
