// The walkthrough and the ready-made models, every one a Sprout program. A part is a cell whose fields are its
// features, in order; an assembly is a cell of components and mates. Sizes are in millimetres; Y points up.

// ===================================================================== the walkthrough
// The hinged bracket, as it was built up when it was the walkthrough; its last stage is the "hinge" example.
function bracketAt(stage) {
  const at = n => stage >= n, L = [];
  L.push("-- A hinged bracket, built entirely from code.", "-- Every number drives the model: click one for a slider, or drag it sideways.");
  L.push("length : 120      -- plate length, along X", "width : 80        -- plate width, along Z", "thick : 10        -- plate thickness");
  if (at(5)) L.push("inset : 14        -- hole distance from the edges");
  if (at(7)) L.push("pin-height : 34        -- height of the pin", "gap : 22          -- space between the two lugs");
  if (at(9)) L.push("pin-diameter : 8");
  if (at(10)) L.push("arm-length : 70   -- pin to tip");
  if (at(2)) L.push("", "-- the plate's outline: a shape, waiting for a feature to use it", "outline : rect [length, width]");
  L.push("", "base : part \"Base Plate\"", "  colour : #b7c2cf");
  if (at(3)) L.push("  plate : extrude [outline, thick]");
  if (at(4)) L.push("  corners : fillet [\"|Y\", 10]");
  if (at(5)) L.push("  mount : hole [[inset - (length / 2), width / 2 - inset], 8, on : top + thick]");
  if (at(6)) L.push("  mounts : pattern [mount, x, 2, length - (2 * inset), second-direction : z, second-count : 2, second-spacing : width - (2 * inset)]");
  if (at(7)) L.push("  lug : extrude [rect [24, pin-height - thick + 1, at : [0, pin-height + thick - 1 / 2]] + (circle [12, at : [0, pin-height]]), 10, on : side + (gap / 2)]");
  if (at(8)) L.push("  lugs : mirror [lug, across : side]");
  if (at(9)) L.push("  bore : cut [circle [pin-diameter / 2, at : [0, pin-height]], on : side]", "  pin : connector [[0, pin-height, 0], x]");
  if (at(10)) L.push("", "arm : part \"Arm\"", "  colour : #d6a25a",
    "  body : extrude [slot [arm-length, 20, at : [0, arm-length / 2], turn : 90], gap - 2, on : side, centred : true]",
    "  bore : cut [circle (pin-diameter / 2), on : side]",
    "  lighten : cut [slot [arm-length - 34, 7, at : [0, arm-length / 2 + 6], turn : 90], on : side]",
    "  edges : chamfer [\"|Y\", 1.5]",
    "  pin : connector [[0, 0, 0], x]");
  if (at(11)) L.push("", "bracket : assembly \"Hinge Assembly\"", "  base : add base", "  arm : add arm", "  grounded : fixed base");
  if (at(13)) L.push("  swing : hinge [base pin, arm pin, angle : 30, min : -75, max : 75]");
  else if (at(12)) L.push("  swing : hinge [base pin, arm pin, angle : 30]");
  return L.join("\n") + "\n";
}

// The walkthrough is the featured model, typed in one section at a time: FEATURED (by the examples) names it, and
// tourOf makes the steps from its own code, so moving the walkthrough to a better model is changing that one line.
// A section starts at a comment like "-- ===== the walls: ..." or "-- ---- what things cost ...", at the top level or
// indented in a cell. Each step is the whole program up to the next such comment, titled from its own comment; what
// it adds decides where the step looks (a part or an assembly: the iso view; packages: the Gantt; the last priced
// section: the Estimate; on-click: a word about Play). The tests build every step, so a section that leans on a later
// one shows up there.
const SECTION = /^\s*-- (=====|----) /;
const htmlText = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const sentence = t => { t = t.trim(); return t && t[0].toUpperCase() + t.slice(1) + (/[.!?]\)?$/.test(t) ? "" : "."); };
export function tourOf(code) {
  const lines = code.replace(/\n$/, "").split("\n"), starts = [0];
  const makers = new Set([...code.matchAll(/^(\w[\w-]*) : \[[^|\]\n]*\| part /gm)].map(x => x[1]));
  let reqSeen = 0;
  lines.forEach((l, k) => { if (k && SECTION.test(l)) starts.push(k); });
  const steps = starts.map((from, j) => {
    const to = j + 1 < starts.length ? starts[j + 1] : lines.length, own = lines.slice(from, to);
    // the section's comment: its first line gives the title and the card's words; the code starts after the comment
    let k = 0; const said = [];
    while (k < own.length && /^\s*--/.test(own[k])) said.push(own[k++].replace(/^\s*--( (=====|----))? ?/, ""));
    const heading = said[0] || "", colon = /^([^(.,;]+?): (.*)$/.exec(heading);
    const title = sentence(colon ? colon[1] : heading.split(/ \(|\. |, |; /)[0]).replace(/\.$/, "");
    // the comment lines after it are typed into the code, so the card stays short; a heading that is all title (no
    // colon, nothing after it) says nothing more, rather than the title twice
    const words = colon ? colon[2] : sentence(heading).replace(/\.$/, "") === title ? "" : heading;
    const added = own.slice(k).join("\n"), parts = [...added.matchAll(/^\w[\w-]* : part "([^"]+)"/gm)].map(m => m[1]);
    // parts made by a recipe of the code's own ([name ... | part name ...]): lower-office : site-trailer ["Lower Office", ...]
    parts.unshift(...[...added.matchAll(/^\w[\w-]* : ([\w-]+) \["([^"]+)"/gm)].filter(x => makers.has(x[1])).map(x => x[2]));
    const step = { title, code: lines.slice(0, to).join("\n") + "\n", text: words ? htmlText(sentence(words)) : "" };
    const notes = [];
    if (parts.length) { step.select = parts[0]; notes.push(`New ${parts.length === 1 ? "part" : "parts"}: ${parts.map(n => `<b>${htmlText(n)}</b>`).join(", ")}.`); }
    if (/^\w[\w-]* : assembly "/m.test(added)) notes.push("An <b>assembly</b> brings the parts in as components and joins them with mates.");
    if (parts.length || /: assembly "/.test(added)) step.view = "iso";
    else if (j) { const names = [...added.matchAll(/^(\w[\w-]*) : /gm)].map(m => `<b>${m[1]}</b>`); if (names.length) notes.push(`New ${names.length === 1 ? "name" : "names"}: ${names.length > 4 ? names.slice(0, 3).join(", ") + ` and ${names.length - 3} more` : names.join(", ")}.`); }
    if (/\bon-click \[/.test(added)) notes.push(/\bpress P\b/i.test(words) ? "What can be clicked glows while it plays." : "Press <b>Play</b> (or P), then click what glows.");
    if (/(^|[^\w-])(package|activity|milestone) \[/.test(added)) { step.gantt = true; notes.push(/(^|[^\w-])package \[/.test(added) ? "The Gantt shows the packages in build order, each a box round its work, filling as it goes. Click a day to see the model then." : /\bCPM\b/.test(words) ? "On the Gantt, change a duration and everything after it moves. Click a day to see the model then." : "The Gantt works out each activity's dates from what it waits for (CPM): change a duration and everything after it moves. Click a day to see the model then."); }
    if (/\brequirement \[/.test(added)) { step.reqs = true; const n = (added.match(/\brequirement \[/g) || []).length;
      notes.push(reqSeen++ ? `${n} more ${n === 1 ? "requirement" : "requirements"}, each weighed as it is typed in.` : "The <b>Requirements</b> panel (R) weighs each against the design. One not met is flagged in red, never fixed behind your back."); }
    // where to look for what the section added when it isn't in the view: the place on the map, and who decides
    if (/\banchor \[/.test(added)) notes.push("The <b>Site</b> button (the globe) shows it on the map.");
    if (/\bauthority \[/.test(added)) notes.push("The <b>Owners</b> screen shows who decides what, and what is still open.");
    step.priced = /\bprice : |\b(allowance|markup) \[/.test(added);
    if (j === 0) notes.push("Every number drives the model: click one for a slider, or drag it sideways. <b>Next</b> (or F8) types in the next section; a dot jumps to any step.");
    step.text = [step.text, ...notes].filter(Boolean).join(" ");
    return step;
  });
  // the Estimate opens once, on the last section that adds a price, when the total has come together
  const last = steps.map(s => s.priced).lastIndexOf(true);
  steps.forEach((s, i) => { if (i === last) { s.estimate = true; s.text += " The <b>Estimate</b> adds it all up."; } delete s.priced; });
  steps[steps.length - 1].code = code;
  return steps;
}

// ===================================================================== ready-made models
const BRACKET = `-- An L-bracket from a constrained sketch: points, lines and an arc,
-- held by dimensions and relations until the sketch is fully defined.
leg : 60       -- the upright leg
foot : 80      -- the foot
thick : 8      -- wall thickness
bend : 14      -- outside bend radius
width : 40     -- extrusion width

outline : profile
  corner : point [0, 0, fixed : true]          -- outside corner, at the origin
  toe : point [foot, 0]                   -- the foot's toe, outside
  toe-in : point [foot, thick]            -- the foot's toe, inside
  bend-start : point [thick + 8, thick]   -- where the inside bend starts
  centre : point [thick + 8, thick + 8]   -- the bend's centre
  bend-end : point [thick, thick + 8]     -- where the inside bend ends
  leg-in : point [thick, leg]             -- the leg's top, inside
  leg-top : point [0, leg]                -- the leg's top, outside
  bottom : line [corner, toe]
  toe-edge : line [toe, toe-in]
  foot-top : line [toe-in, bend-start]
  inside : line [bend-end, leg-in]
  cap : line [leg-in, leg-top]
  back : line [leg-top, corner]
  curve : arc [centre, bend-end, bend-start]
  level : [horizontal bottom, vertical toe-edge, horizontal foot-top, vertical inside, horizontal cap, vertical back]
  sizes : [length [bottom, foot], length [back, leg], length [toe-edge, thick], length [cap, thick], radius [curve, bend - thick]]
  bend-square : [vertical [centre, bend-start], horizontal [centre, bend-end]]

bracket : part "L-Bracket"
  colour : #9fb4c8
  body : extrude [outline, width, on : front, centred : true]
  holes : hole [[[foot - 18, -10], [foot - 18, 10]], 6.5, on : top + thick]
  slot-cut : cut [slot [18, 7, at : [0, leg - 22]], on : side]
  round : fillet ["|Z and >X", 3]
  soft : chamfer ["|X and >Y", 1]
`;

const PULLEY = `-- A flanged pulley: a revolved profile, a hub keyway and a ring of
-- lightening holes from a circular pattern.
diameter : 90     -- outside diameter
hub : 26          -- hub diameter
wide : 24         -- overall width
groove : 8        -- belt groove depth
bore : 12

outer-radius : diameter / 2
groove-radius : outer-radius - groove
-- half the cross-section, on the front plane, to turn about the Y axis
half-section : poly [[bore / 2, 0], [outer-radius, 0], [outer-radius, 4], [groove-radius, 9], [groove-radius, wide - 9], [outer-radius, wide - 4], [outer-radius, wide], [bore / 2, wide]]
web : circle (groove-radius - 4) - (circle (hub / 2 + 3))

pulley : part "Pulley"
  colour : #a9b8c9
  body : revolve [half-section]
  front-web : cut [web, 7, on : top + wide]
  back-web : cut [web, 7, reverse : true]
  lightening : hole [[groove-radius + (hub / 2) / 2 - 1, 0], 9, on : top + wide]
  ring : circular [lightening, y, 6]
  key : cut [rect [4, 8, at : [0, bore / 2]]]
`;

const PISTON = `-- A piston in a cylinder, with all four kinds of joint: fixed,
-- coincident (fastened), slider and concentric.
bore : 30          -- cylinder bore
wall-thickness : 5
stroke : 60
barrel-length : stroke + 40
ear-reach : bore / 2 + wall-thickness + 8

cylinder : part "Cylinder"
  colour : #b3bfcc
  tube : extrude [circle (bore / 2 + wall-thickness), barrel-length, on : front]
  hollow : cut [circle (bore / 2), barrel-length - 6, on : front + barrel-length]
  ears : extrude [rect [bore + (2 * wall-thickness) + 28, 12], 6, on : front]
  ear-holes : hole [[[ear-reach, 0], [0 - ear-reach, 0]], 5, on : front + 6]
  axis : connector [[0, 0, 6], z]
  mouth : connector [[0, 0, barrel-length], z]

piston : part "Piston"
  colour : #d3a35c
  head : extrude [circle (bore / 2 - 0.5), 16, on : front]
  rod : extrude [circle 5, stroke + 30, on : front + 16]
  ring-groove : cut [circle (bore / 2 + 1) - (circle (bore / 2 - 2)), 2, on : front + 9]   -- a ring groove
  face : connector [[0, 0, 0], z]

gland : part "Gland"
  colour : #8ea5bd
  plate : extrude [circle (bore / 2 + wall-thickness) - (circle 5.5), 6, on : front]
  edge : chamfer [">Z", 1]
  seat : connector [[0, 0, 0], z]

knob : part "Knob"
  colour : #c96f5b
  body : extrude [polygon [6, 11], 12, on : front]
  round : fillet ["|Z", 2]
  socket : connector [[0, 0, 0], z]

pump : assembly "Piston Assembly"
  cylinder : add cylinder
  piston : add piston
  gland : add gland
  knob : add knob
  grounded : fixed cylinder
  travel : slider [cylinder axis, piston face, at : 20, min : 0, max : stroke]
  capped : coincident [cylinder mouth, gland seat]
  on-the-rod : concentric [piston face, knob socket, offset : stroke + 46]
`;

// the twenty most used features, one part each
const GALLERY = `-- Feature gallery: the twenty features people use most in SolidWorks and Inventor, one part each, in a grid.
-- Click any part and look at its code; double-click a feature in the tree to change it in the PropertyManager.
g01 : part "1 Extruded Boss"
  colour : #c8a165
  body : extrude [rect [80, 80], 40]
g02 : part "2 Extruded Cut"
  colour : #3f6fa8
  body : extrude [rect [80, 80], 40]
  window : cut [rect [40, 40], on : top + 40]
g03 : part "3 Revolve"
  colour : #d14b3f
  body : revolve [poly [[0, 0], [38, 0], [26, 45], [34, 90], [0, 90]], on : front]
g04 : part "4 Revolved Cut"
  colour : #9aa3ad
  body : extrude [circle 40, 70]
  groove : revolve-cut [circle [8, at : [40, 35]], on : front]
g05 : part "5 Fillet"
  colour : #7aa36a
  body : extrude [rect [80, 80], 40]
  round : fillet ["|Y", 12]
g06 : part "6 Chamfer"
  colour : #c8a165
  body : extrude [rect [80, 80], 40]
  bevel : chamfer [">Y", 8]
g07 : part "7 Hole Wizard"
  colour : #3f6fa8
  body : extrude [rect [80, 80], 20]
  bore : hole [[0, 0], 18, on : top + 20, counterbore : [30, 6]]
g08 : part "8 Shell"
  colour : #d14b3f
  body : extrude [rect [80, 80], 50]
  hollow : shell [4]
g09 : part "9 Linear Pattern"
  colour : #9aa3ad
  body : extrude [rect [90, 60], 12]
  peg : extrude [circle 8, 25, on : top + 12]
  pegs : pattern [peg, x, 3, 30]
g10 : part "10 Circular Pattern"
  colour : #7aa36a
  body : extrude [circle 45, 12]
  slot-1 : cut [circle [7, at : [30, 0]], on : top + 12]
  slots : circular [slot-1, y, 8]
g11 : part "11 Mirror"
  colour : #c8a165
  body : extrude [rect [80, 30], 10]
  lug : extrude [rect [16, 30, at : [30, 0]], 40, on : top + 10]
  twin : mirror [lug, across : side]
g12 : part "12 Sweep"
  colour : #3f6fa8
  run : sweep [circle 8, [[-30, 0, 0], [-30, 60, 0], [30, 60, 0], [30, 60, 40]]]
g13 : part "13 Loft"
  colour : #d14b3f
  body : loft [section [rect [80, 80], top], section [circle 20, top + 80]]
g14 : part "14 Rib"
  colour : #9aa3ad
  base : extrude [rect [80, 60, at : [40, 0]], 8, on : top]
  wall : extrude [rect [8, 70, at : [4, 35]], 60, on : front - 30]
  gusset : rib [[8, 65], [78, 8], 6]
g15 : part "15 Draft"
  colour : #7aa36a
  body : extrude [rect [80, 80], 60]
  taper : draft [8]
g16 : part "16 Thread"
  colour : #c8a165
  shank : extrude [circle 10, 60]
  head : extrude [polygon [6, 17], 12, on : top + 60]
  m20 : thread [[0, 0], 20, 2.5, 45, on : top + 60]
g17 : part "17 Intersect"
  colour : #3f6fa8
  body : extrude [rect [80, 80], 60]
  keep-round : intersect [circle 45, on : top]
g18 : part "18 Sketch Shapes"
  colour : #d14b3f
  plate : extrude [slot [90, 40], 10]
  boss : extrude [polygon [6, 14], 30, on : top + 10]
g19 : part "19 Reference Plane"
  colour : #9aa3ad
  lower : extrude [rect [80, 80], 10]
  post : extrude [circle 6, 50, on : top + 10]
  upper : extrude [circle 35, 10, on : top + 60]
g20 : part "20 Move/Copy Body"
  colour : #7aa36a
  body : extrude [rect [20, 80], 30]
  more : copy-body [[30, 0, 0], 2]
gallery : assembly "Feature gallery"
  f01 : add g01
  f01-placed : set-out [f01, [0, 0, 0]]
  f02 : add g02
  f02-placed : set-out [f02, [170, 0, 0]]
  f03 : add g03
  f03-placed : set-out [f03, [340, 0, 0]]
  f04 : add g04
  f04-placed : set-out [f04, [510, 0, 0]]
  f05 : add g05
  f05-placed : set-out [f05, [680, 0, 0]]
  f06 : add g06
  f06-placed : set-out [f06, [0, 0, 170]]
  f07 : add g07
  f07-placed : set-out [f07, [170, 0, 170]]
  f08 : add g08
  f08-placed : set-out [f08, [340, 0, 170]]
  f09 : add g09
  f09-placed : set-out [f09, [510, 0, 170]]
  f10 : add g10
  f10-placed : set-out [f10, [680, 0, 170]]
  f11 : add g11
  f11-placed : set-out [f11, [0, 0, 340]]
  f12 : add g12
  f12-placed : set-out [f12, [170, 0, 340]]
  f13 : add g13
  f13-placed : set-out [f13, [340, 0, 340]]
  f14 : add g14
  f14-placed : set-out [f14, [510, 0, 340]]
  f15 : add g15
  f15-placed : set-out [f15, [680, 0, 340]]
  f16 : add g16
  f16-placed : set-out [f16, [0, 0, 510]]
  f17 : add g17
  f17-placed : set-out [f17, [170, 0, 510]]
  f18 : add g18
  f18-placed : set-out [f18, [340, 0, 510]]
  f19 : add g19
  f19-placed : set-out [f19, [510, 0, 510]]
  f20 : add g20
  f20-placed : set-out [f20, [680, 0, 510]]
`;
// the whole of Xtrůd in one model
const WAREHOUSE = `-- Demo: a warehouse, the whole of Xtrůd in one model. The steel frame is drawn and priced off the drawing; the work
-- is activities whose dates the plan works out (CPM), done by crews paid by the hour for the days they take, with
-- limits on how many there are; risks with owners and a mitigation; a calendar; a place on Earth and the sun.
-- Try: the Gantt (J), the Estimate (C) with its what-ifs, the plan panel's Level the crews, the Site panel, Ctrl+K.
money : currency "$"
bay : 8000
bays : 5
span : 24000
eave : 9000
length : bay * bays

-- ---- the calendar, where it is, and the crews: what each costs an hour and how many there are
site-calendar : calendar [[2027-07-01, 2027-08-02, 2027-09-06, 2027-10-11]]
location : anchor [43.4643, -80.5204, turn : 15]
-- the lot it stands on, corner by corner, and the 6 m it must keep from every edge (the Site screen checks it)
lot : site-boundary [[[43.46470, -80.52095], [43.46470, -80.51975], [43.46385, -80.51975], [43.46385, -80.52095]], setback : 6000]
-- the storeys: the slab at the ground, the roof framing above (the BIM screen and the IFC file group by them)
ground : storey ["Ground floor", 0]
roof-level : storey ["Roof", eave]
concrete-crew : crew-rate ["concrete crew", 92, low : 85, high : 105, source : "union scale 2027", limit : 8]
ironworkers : crew-rate ["ironworkers", 110, low : 100, high : 125, source : "union scale 2027", limit : 6]
cladders : crew-rate ["cladders", 88, low : 80, high : 98, source : "union scale 2027", limit : 6]

-- ---- the parts, each priced off its own geometry
slab : part "Floor Slab"
  colour : #c9c3b6
  body : extrude [rect [length + 1000, span + 1000, at : [length / 2, 0]], 200]
  price : per-square-metre [185, low : 150, high : 240, source : "library"]
column : part "Column"
  colour : #6f7f8f
  body : extrude [rect [400, 400], eave, on : top + 200]
  price : per-kilogram [6, density : 1400, low : 4.8, high : 8, source : "library"]
rafter : part "Rafter"
  colour : #6f7f8f
  body : extrude [rect [400, span], 600, on : top + (eave + 200)]
  price : per-kilogram [6, density : 1200, low : 4.8, high : 8, source : "library"]
wall : part "Wall Panel"
  colour : #e7e2d8
  body : extrude [rect [bay, 200, at : [bay / 2, 0]], eave, on : top + 200]
  price : per-square-metre [320, thickness : 200, low : 260, high : 420, source : "library"]
roof : part "Roof Panel"
  colour : #7d8a96
  body : extrude [rect [bay, span, at : [bay / 2, 0]], 150, on : top + (eave + 800)]
  price : per-square-metre [210, thickness : 150, low : 170, high : 280, source : "library"]
door : part "Dock Door"
  colour : #3f6fa8
  body : extrude [rect [150, 3600], 4200, on : top + 200]
  kind : "door"
  price : per-piece [14000, low : 11000, high : 19000, source : "vendor quote"]

warehouse : assembly "Warehouse"
  floor : add slab
  grounded : fixed floor
  cols : range ((bays + 1) * 2) collect [i | add column]
  cols-placed : range ((bays + 1) * 2) collect [i | set-out [cols @ i, [((i - 1) % (bays + 1)) * bay, 0, ((((i - 1) / (bays + 1)) floor) * 2 - 1) * (span / 2)]]]
  rafters : range (bays + 1) collect [i | add rafter]
  rafters-placed : range (bays + 1) collect [i | set-out [rafters @ i, [(i - 1) * bay, 0, 0]]]
  walls : range (bays * 2) collect [i | add wall]
  walls-placed : range (bays * 2) collect [i | set-out [walls @ i, [((i - 1) % bays) * bay, 0, ((((i - 1) / bays) floor) * 2 - 1) * (span / 2 + 300)]]]
  roofs : range bays collect [i | add roof]
  roofs-placed : range bays collect [i | set-out [roofs @ i, [(i - 1) * bay, 0, 0]]]
  doors : range 2 collect [i | add door]
  doors-placed : range 2 collect [i | set-out [doors @ i, [-400, 0, (i * 2 - 3) * 5000]]]
  -- ---- the work: gates, activities (CPM dates), milestones, a driver and two risks
  permit-ok : permit ["building permit", 2027-04-01, passed : true]
  steel-delivered : procurement-package ["structural steel on site", 2027-05-10]
  excavate : activity ["Area A", 8, after : [permit-ok], crew : "concrete crew", crew-size : 6, fastest : 6, slowest : 12, owner : "concrete foreman"]
  slab-pour : activity ["Area A", 10, after : [excavate], installs : [floor], crew : "concrete crew", crew-size : 8, fastest : 8, slowest : 14, owner : "concrete foreman"]
  cure : activity ["Area A", 7, after : [slab-pour], owner : "site lead"]
  erect-steel : activity ["Area A", 15, after : [cure, steel-delivered], installs : cols, crew : "ironworkers", crew-size : 6, fastest : 12, slowest : 22, owner : "steel foreman"]
  rafters-up : activity ["Area A", 8, after : [starts-with [erect-steel, 5], finishes-with erect-steel], installs : rafters, crew : "ironworkers", crew-size : 4, fastest : 7, slowest : 12, owner : "steel foreman"]
  walls-on : activity ["Area B", 12, after : [rafters-up], installs : walls, crew : "cladders", crew-size : 6, fastest : 10, slowest : 16, owner : "envelope foreman"]
  roof-on : activity ["Area B", 10, after : [rafters-up], installs : roofs, crew : "cladders", crew-size : 4, fastest : 8, slowest : 15, owner : "envelope foreman"]
  doors-in : activity ["Area B", 4, after : [walls-on], installs : doors, crew : "cladders", crew-size : 2, owner : "envelope foreman"]
  dried-in : milestone ["Area B", after : [roof-on, walls-on], due : 2027-09-30, owner : "project manager"]
  handover : milestone ["Area B", after : [doors-in, dried-in], due : 2027-10-29, owner : "project manager"]
  heat : driver ["summer heat on the steel crews", stretch : [1, 1.05, 1.2], on : [erect-steel, rafters-up]]
  steel-late : risk ["steel delivered late", chance : 0.3, cost : [20000, 80000], days : [5, 20], on : erect-steel, owner : "procurement lead", cause : "one fabricator, a full shop", effect : "the frame waits; ironworkers stood down", mitigation : mitigate ["a second fabricator on standby", 0.1, cost : [10000, 40000], days : [2, 8], spend : 15000]]
  wind : risk ["high wind stops the roof", chance : 0.4, cost : [5000, 15000], days : [2, 6], on : roof-on, owner : "site lead", status : "watch"]

-- ---- what is not drawn, and the markups
site-works : allowance ["site works, paving and services", 450000, low : 380000, high : 560000, source : "judgment"]
contingency : markup ["contingency", 10, low : 5, high : 15]
fee : markup ["contractor's fee", 6]

-- ---- the views worth keeping
view-dock : viewpoint ["The dock doors", [0, 3000, 0], [-30000, 12000, 18000], size : 40000, note : "the doors on the west gable"]
view-frame : viewpoint ["The frame from above", [20000, 6000, 0], [45000, 40000, 30000], size : 60000]

-- ---- approval limits, phase decisions and actions
foremen : authority ["concrete foreman", 50000, above : "site lead"]
steel-foreman : authority ["steel foreman", 50000, above : "site lead"]
envelope-foreman : authority ["envelope foreman", 50000, above : "site lead"]
site-lead : authority ["site lead", 250000, above : "project manager"]
pm : authority ["project manager", 1500000, above : "sponsor"]
sponsor : authority ["sponsor", 5000000]
decision-concept : decision ["Concept", "go", by : "sponsor", on : 2026-12-01]
decision-design : decision ["Design", "go", by : "sponsor", on : 2027-01-15, why : "steel frame over tilt-up"]
shop-drawings : action-item ["approve the steel shop drawings", owner : "project manager", due : 2027-04-23]
crane-booked : action-item ["book the crane for the steel", owner : "steel foreman", due : 2027-04-30]
`;
// a demo for the building tools: a plate and a post, ready to be built on
const WORKBENCH = `-- Build it yourself. Click any face in the view, then a command above: Extruded Boss,
-- Extruded Cut, Hole Wizard, Fillet, Linear Pattern or New Part. Set it in the panel (it builds as you type);
-- ✓ keeps it, Esc takes it out. Right-click a face for the same; double-click a feature in the tree to edit it.
plate : part "Base Plate"
  colour : #c8a165
  body : extrude [rect [300, 200], 20]
  hole-1 : hole [[-120, 70], 12, on : top + 20]
  pattern-1 : pattern [hole-1, x, 3, 120]
post : part "Post"
  colour : #3f6fa8
  body : extrude [circle 25, 120]
nut : part "Hex Nut, M24"
  colour : #9aa3ad
  body : extrude [polygon [6, 21], 19]
  tap : hole [[0, 0], 21, on : top + 19]
  tap-thread : thread [[0, 0], 24, 3, 19, on : top + 19, internal : true]
  chamfered : chamfer [">Y", 1.5]
bench : assembly "Workbench"
  base : add plate
  grounded : fixed base
  post-1 : add post
  post-1-placed : set-out [post-1, [0, 20, 0]]
  nut-1 : add nut
  nut-1-placed : set-out [nut-1, [100, 20, 50]]
`;
const BLANK = `-- A new part. Change size below and the block follows; add a line under the part for each feature, for example
--   bore : hole [[0, 0], 8, on : top + 20]        a hole down from the top face
--   slot : cut [rect [30, 6], on : side]          a cut right through, from the side
-- Or click a face in the view, then a command above. F1 lists every word; Ctrl+K finds any command.
size : 40

piece : part "Block"
  body : extrude [rect [size, size], size / 2]
  edges : fillet [">Y", 4]
`;

const TYSBYKE = `-- Tysbyke: an electric trail bike, an assembly of 11 parts (12 with both tires).
-- The bike stands in the front plane: X runs forward, Y up, Z across.
-- The bottom bracket is the origin; every point below is worked out
-- from the numbers in this first block, so drag one and the bike follows.
wheel-radius : 350        -- wheel radius, tire included (27.5 × 2.6)
tire-radius : 33          -- tire section radius
chainstay : 455           -- bottom bracket to rear axle
axle-height : 60          -- the axles sit this far above the bottom bracket
reach : 470               -- bottom bracket to the head tube, forward
head-angle : 66           -- head tube angle, degrees from level
seat-angle : 75           -- seat tube angle
fork-length : 540         -- axle to crown, along the steering axis
fork-offset : 44
seat-tube-length : 470
chainline : 50            -- how far right of centre the chain runs
hub-width : 96            -- the hubs sit between the dropouts
stay-offset : 66          -- the rear stays sit this far either side of centre
leg-offset : 70           -- and the fork legs this far

-- ---- points are [x, y]; the vocabulary's direction, along, middle, span and angle work with them
in-space : [point | [point @ 1, point @ 2, 0]]      -- a sketch point as a point in space, on the front plane

steering-axis : direction (180 - head-angle)    -- up the steering axis
ahead : [steering-axis @ 2, 0 - (steering-axis @ 1)]   -- square to it, forward
seat-axis : direction (180 - seat-angle)        -- up the seat tube
bottom-bracket : [0, 0]
rear-axle : [0 - (chainstay * chainstay - (axle-height * axle-height) sqrt), axle-height]
head-low : [reach, axle-height + (fork-length * (steering-axis @ 2)) - (fork-offset * (ahead @ 2))]
head-top : along [head-low, steering-axis, 135]
front-axle : along [along [head-low, steering-axis, 0 - fork-length], ahead, fork-offset]
seat-top : along [bottom-bracket, seat-axis, seat-tube-length]
cluster : along [bottom-bracket, seat-axis, seat-tube-length - 70]
down-tube-axis : [head-low @ 1 / (span [bottom-bracket, head-low]), head-low @ 2 / (span [bottom-bracket, head-low])]
under : [down-tube-axis @ 2, 0 - (down-tube-axis @ 1)]   -- square to the down tube, below it

-- a tube of the bike: a round-ended bar between two points, this wide and this thick, this far across from the middle
tube : [from to width thickness offset : 0 | bar [from, to, width, thickness, on : front + offset]]

-- a plane square to the steering axis, for the bore the fork's steerer turns in
steer-plane : plane-through [in-space head-low, in-space steering-axis, in-space ahead]

-- ===== the frame
frame : part "Frame"
  colour : #ff5a24
  down-tube : tube [bottom-bracket, head-low, 78, 62]
  head-tube : tube [along [head-low, steering-axis, -12], along [head-top, steering-axis, 8], 56, 56]
  top-tube : tube [cluster, along [head-top, steering-axis, -22], 40, 46]
  seat-tube : tube [bottom-bracket, seat-top, 38, 40]
  yoke : extrude [circle [19, at : cluster], 2 * stay-offset + 14, on : front, centred : true]
  chain-stay : tube [along [bottom-bracket, direction (angle [bottom-bracket, rear-axle]), 70], rear-axle, 24, 14, stay-offset]
  seat-stay : tube [cluster, rear-axle, 18, 14, stay-offset]
  dropout : extrude [circle [26, at : rear-axle], 16, on : front + stay-offset, centred : true]
  stays : mirror [[chain-stay, seat-stay, dropout], across : front]
  axle-hole : cut [circle [6, at : rear-axle], on : front]
  head-bore : cut [circle 17, on : steer-plane]
  bb-joint : connector [[0, 0, 0], z]
  rear : connector [in-space rear-axle, z]
  head-joint : connector [in-space head-low, in-space steering-axis]
  seat : connector [in-space seat-top, in-space seat-axis]
  battery-dock : connector [in-space (middle [bottom-bracket, head-low]), in-space under]

-- ===== the motor: a mid-drive at the bottom bracket
motor : part "Motor"
  colour : #2c3038
  housing : extrude [circle 78 + (slot [150, 96, at : along [bottom-bracket, down-tube-axis, 60], turn : angle [bottom-bracket, head-low]]), 132, on : front, centred : true]
  vents : cut [slot [70, 8, at : [-10, 30]] + (slot [70, 8, at : [-10, 0]]) + (slot [70, 8, at : [-10, -30]]), 4, on : front + 66]
  bb-joint : connector [[0, 0, 0], z]

-- ===== the battery slides out of the bottom of the down tube
battery : part "Battery"
  colour : #3a414c
  pack : extrude [slot [430, 54, at : along [middle [bottom-bracket, head-low], under, 22], turn : angle [bottom-bracket, head-low]], 68, on : front, centred : true]
  strip : extrude [slot [120, 8, at : along [along [middle [bottom-bracket, head-low], under, 22], down-tube-axis, 120], turn : angle [bottom-bracket, head-low]], 1.5, on : front + 34]
  dock : connector [in-space (middle [bottom-bracket, head-low]), in-space under]

-- ===== the fork
-- the crown hangs clear below the frame, whose head tube and down tube reach
-- about 40 down the steering axis; the steerer turns in a bore through them,
-- and nothing on the crown reaches back far enough to hit the down tube at full lock
crown-drop : 88                             -- head tube bottom to the crown's centre
crown-at : along [head-low, steering-axis, 0 - crown-drop]
leg-top : along [front-axle, steering-axis, fork-length - crown-drop]
fork : part "Fork"
  colour : #1f232a
  steerer : extrude [circle 16, crown-drop + 175, on : steer-plane - crown-drop]   -- round, to turn in the bore
  crown : extrude [slot [span [crown-at, leg-top], 40, at : middle [crown-at, leg-top], turn : angle [crown-at, leg-top]], 2 * leg-offset + 40, on : front, centred : true]
  stanchion : tube [leg-top, along [front-axle, steering-axis, 300], 34, 34, leg-offset]
  lower : tube [along [front-axle, steering-axis, wheel-radius + 60], front-axle, 44, 44, leg-offset]   -- up past the tire
  legs : mirror [[stanchion, lower], across : front]
  arch : extrude [slot [30, 30, at : along [front-axle, steering-axis, wheel-radius + 55], turn : angle [bottom-bracket, steering-axis]], 2 * leg-offset, on : front, centred : true]   -- bridges over the tire
  steer : connector [in-space head-low, in-space steering-axis]
  crown-top : connector [in-space (along [head-top, steering-axis, 40]), in-space steering-axis]
  axle : connector [in-space front-axle, z]

-- ===== the cockpit: stem, riser bar, grips, levers, display and light
clamp : along [head-top, steering-axis, 40]
bar-at : along [along [clamp, ahead, 55], steering-axis, 30]
cockpit : part "Cockpit"
  colour : #15181d
  stem : tube [along [clamp, steering-axis, -20], bar-at, 38, 40]
  bar : extrude [circle [16, at : bar-at], 760, on : front, centred : true]
  grip : extrude [circle [19, at : bar-at], 130, on : front + 250]
  lever : tube [along [bar-at, [1, 0], 8], along [along [bar-at, [1, 0], 80], [0, -1], 30], 12, 10, 240]
  pair : mirror [[grip, lever], across : front]
  display : extrude [rect [70, 12, at : along [bar-at, steering-axis, 28]], 46, on : front, centred : true]
  light : extrude [circle [22, at : [0, bar-at @ 2 - 52]], 50, on : side + (bar-at @ 1 + 20)]
  light-arm : tube [bar-at, [bar-at @ 1 + 30, bar-at @ 2 - 52], 12, 12]
  clamp-joint : connector [in-space clamp, in-space steering-axis]

-- ===== the saddle on a dropper post: a pear shape seen from above that dips
-- in the middle, lofted through rounded cross-sections, on two rails
post-top : along [seat-top, seat-axis, 160]
saddle-middle : post-top @ 1 - 10                      -- the saddle's centre, along X
saddle-base : post-top @ 2 + 6                       -- and the bottom of its shell
steps : [from to step | range (to - from / step round + 1) collect [count | count - 1 * step + from]]
half-width : [place |
  place < -95 [76 * (1 - (place + 95 / 40 * (place + 95 / 40)) max 0 sqrt)] else [         -- the round tail
    place > 150 [18 * (1 - (place - 150 / 18 * (place - 150 / 18)) max 0 sqrt)] else [      -- the round nose
      58 * ((place + 95 / 245 * pi) cos + 1 / 2) + 18]]                             -- a smooth waist between them
]
crest : [place | (place < 10 [0.0008] else [0.0003]) * (place - 10 * (place - 10)) + saddle-base + 24]   -- dips in the middle
underside : [place | crest place - (24 - (10 * (place + 135) / 303))]                       -- thinner toward the nose
-- one cross-section every 14 mm, tail to nose: a rounded lens as wide as the outline
-- and as deep as the top and underside, then a loft skins them into one smooth shell
lens : [place |
  width : half-width place max 5
  high : crest place
  low : underside place
  centre : high - low * 0.35 + low
  section [poly (steps [0, 345, 15] collect [turn |
    rise : radians turn sin
    lift : rise sign * (rise abs pow 0.7)
    [width * (radians turn cos), lift * (rise > 0 [high - centre] else [centre - low]) + centre]
  ]), side + (saddle-middle + place)]
]
saddle : part "Saddle"
  colour : #111317
  shell : loft (steps [-132, 166, 14] collect [place | lens place])
  rail : tube [[saddle-middle - 80, saddle-base + 4], [saddle-middle + 70, saddle-base + 4], 7, 7, 24]
  rails : mirror [rail, across : front]
  post : tube [along [seat-top, seat-axis, -120], post-top, 31, 31]
  post-clamp : extrude [rect [44, 14, at : [post-top @ 1, post-top @ 2 + 4]], 58, on : front, centred : true]
  post-joint : connector [in-space seat-top, in-space seat-axis]

-- ===== the cranks and chainring turn about the bottom bracket
teeth : 38
ring-radius : 98
cog-radius : 34
cranks : part "Cranks"
  colour : #c9ced6
  chainring : extrude [poly (range (teeth * 2) collect [corner |
    turn : corner - 1 * pi / teeth
    reach : corner - 1 % 2 = 1 [ring-radius - 7] else [ring-radius + 2]
    [reach * (turn cos), reach * (turn sin)]
  ]) - (circle 76), 4, on : front + chainline, centred : true]
  spider : extrude [slot [170, 16, turn : 45] + (slot [170, 16, turn : 135]), 4, on : front + chainline, centred : true]
  spindle : extrude [circle 12, 180, on : front, centred : true]
  right-arm : tube [bottom-bracket, [170, 0], 30, 14, 82]
  left-arm : tube [bottom-bracket, [-170, 0], 30, 14, -82]
  right-pedal : extrude [rect [100, 20, at : [170, 0]], 90, on : front + 95]
  left-pedal : extrude [rect [100, 20, at : [-170, 0]], 90, on : front - 95, reverse : true]
  bb-joint : connector [[0, 0, 0], z]

-- ===== the chain: the top and bottom runs from the chainring to the cassette
chain : part "Chain"
  colour : #7d848f
  top-run : tube [[0, ring-radius - 2], along [rear-axle, [0, 1], cog-radius], 7, 7, chainline]
  low-run : tube [[0, 2 - ring-radius], along [rear-axle, [0, -1], cog-radius], 7, 7, chainline]
  bb-joint : connector [[0, 0, 0], z]

-- ===== the wheels: one cell makes both, the rear one with a cassette
rim-inside : wheel-radius - (2 * tire-radius) - 22
rim-outside : wheel-radius - (2 * tire-radius) + 6
disc-offset : -44                                  -- the brake disc, inboard of the fork leg and stays
wheel : [name rear |
  part name
    colour : #9aa3ae
    rim : revolve [rect [rim-outside - rim-inside, 30, at : [rim-inside + rim-outside / 2, 0]], on : top]
    hub : revolve [rect [26, hub-width, at : [17, 0]], on : top]
    spoke : extrude [slot [rim-inside - 6, 34, at : [0, rim-inside + 16 / 2], turn : 90], 22, on : front, centred : true]
    cutout : cut [slot [rim-inside - 150, 12, at : [0, rim-inside + 40 / 2], turn : 90], on : front]
    spokes : circular [[spoke, cutout], z, 5]
    rotor : extrude [circle 90 - (circle 62), 2, on : front + disc-offset, reverse : true]
    carrier : extrude [polygon [5, 66], 3, on : front + disc-offset, reverse : true]
    vent : hole [[76, 0], 7, on : front + disc-offset]
    vents : circular [vent, z, 12]
    cassette : rear [range 7 collect [sprocket | extrude [polygon [sprocket - 1 * 3 + 20, cog-radius + 18 - (sprocket - 1 * 3)], 2.2, on : front + (sprocket - 1 * 3 + chainline - 14), centred : true]]] else [false]
    axle-hole : cut [circle 6, on : front]
    axle : connector [[0, 0, 0], z]
]
rear-wheel : wheel ["Rear Wheel", true]
front-wheel : wheel ["Front Wheel", false]

-- ===== the tire, used twice: knobs for grip, a centre row and two shoulder rows staggered half a step
knob-count : 36
half-step : 180 / knob-count
knob-at : [radius turn | [radius * (radians turn sin), radius * (radians turn cos)]]
tires : part "Tire"
  colour : #17191d
  carcass : revolve [circle [tire-radius, at : [wheel-radius - tire-radius, 0]], on : top]
  tread : revolve-cut [circle [tire-radius - 4, at : [wheel-radius - tire-radius, 0]], on : top]
  centre-knob : extrude [slot [10, 9, at : [0, wheel-radius + 0.5]], 20, on : front, centred : true]
  right-knob : extrude [slot [10, 19, at : knob-at [wheel-radius - 14, half-step], turn : 0 - half-step], 12, on : front + 24, centred : true]
  left-knob : extrude [slot [10, 19, at : knob-at [wheel-radius - 14, 0 - half-step], turn : half-step], 12, on : front - 24, centred : true]
  tread-pattern : circular [[centre-knob, right-knob, left-knob], z, knob-count]
  axle : connector [[0, 0, 0], z]

-- ===== put it together
bike : assembly "Tysbyke"
  frame : add frame
  motor : add motor
  battery : add battery
  fork : add fork
  cockpit : add cockpit
  saddle : add saddle
  cranks : add cranks
  chain : add chain
  rear-wheel : add rear-wheel
  front-wheel : add front-wheel
  rear-tire : add tires
  front-tire : add tires
  grounded : fixed frame
  motor-mount : coincident [frame bb-joint, motor bb-joint]
  chain-mount : coincident [frame bb-joint, chain bb-joint]
  battery-out : slider [frame battery-dock, battery dock, at : 0, min : 0, max : 120]
  steering : hinge [frame head-joint, fork steer, angle : 0, min : -40, max : 40]
  bars : coincident [fork crown-top, cockpit clamp-joint]
  dropper : slider [frame seat, saddle post-joint, at : 0, min : -100, max : 0]
  pedals : hinge [frame bb-joint, cranks bb-joint, angle : 0, min : -180, max : 180]
  rear-spin : hinge [frame rear, rear-wheel axle, angle : 0, min : -180, max : 180]
  front-spin : hinge [fork axle, front-wheel axle, angle : 0, min : -180, max : 180]
  rear-tire-mount : coincident [rear-wheel axle, rear-tire axle]
  front-tire-mount : coincident [front-wheel axle, front-tire axle]
  -- ride: press play under the view. The cranks turn once a second, and the wheels turn faster through the gearing.
  gearing : 2.2
  pedalling : animate [pedals, [time | time * -360]]
  rear-rolling : animate [rear-spin, [time | time * -360 * gearing]]
  front-rolling : animate [front-spin, [time | time * -360 * gearing]]
  -- play (the Play button, or P): the arrow keys steer, the space bar rings the bell, and a click on the saddle or the
  -- battery works its slider
  steer-left : on-key ["ArrowLeft", move [steering, 30, over : 0.25]]
  steer-right : on-key ["ArrowRight", move [steering, -30, over : 0.25]]
  steer-straight : on-key ["ArrowUp", move [steering, 0, over : 0.25]]
  ring-bell : on-key ["Space", sound "bell"]
  drop-saddle : on-click [saddle, toggle [dropper, 0, -100, over : 0.4]]
  swap-battery : on-click [battery, [toggle [battery-out, 0, 120, over : 0.8], sound "click"]]
-- ---- the views worth keeping
view-side : viewpoint ["Drive side", [0, 500, 0], [0, 600, 3000], size : 1600, note : "chain line and the motor"]
view-cockpit : viewpoint ["Over the bars", [0, 900, 0], [-1600, 2200, 0], size : 1200]
`;

const HOUSE = `-- A modern house: a white ground floor with a charcoal upper box that
-- cantilevers over the pool, flat roofs, timber slats, a sliding glass
-- wall and a pivoting front door: 12 parts, 17 pieces in the assembly.
-- X runs along the house, Y up, Z out to the yard; sizes in mm.
length : 14000         -- ground floor, along X
depth : 8000           -- ground floor, front to back
storey : 3200          -- floor to floor
wall-thickness : 300
slab-thickness : 250
upper-start : 4000      -- where the upper box starts, along X
cantilever : 2600      -- how far the upper box reaches past the ground floor
upper-depth : 7600
eave : 600             -- roof overhang
pool-length : 10000
pool-width : 2700
pool-depth : 1200
plinth : 1500          -- the site stands on a plinth this deep, deep enough for the pool

-- openings through one wall: the front (largest Z), the back, or the end (largest X).
-- Each is cut where the wall stands, from start to end along it and from low to high.
opening : [start end low high | rect [end - start, high - low, at : [start + end / 2, low + high / 2]]]
front-opening : [where start end low high | cut [opening [start, end, low, high], wall-thickness + 20, on : front + where]]
back-opening : [where start end low high | cut [opening [start, end, low, high], wall-thickness + 20, on : front + where, reverse : true]]
end-opening : [where start end low high | cut [rect [end - start, high - low, at : [0 - (start + end / 2), low + high / 2]], wall-thickness + 20, on : side + where]]

-- ---- where it all stands
upper-end : length + cantilever
upper-back : -300
upper-front : upper-back + upper-depth
terrace-level : storey + slab-thickness
roof-at : terrace-level + storey
pool-start : 8000
pool-back : depth + 800

-- ===== the site: a concrete plinth with the pool cut into it
site : part "Site"
  colour : #d3cec5
  plinth-block : block [[-4000, 0 - plinth, -5000], [21000, 0, 12000]]
  pool : cut [rect [pool-length, pool-width, at : [pool-start + (pool-length / 2), 0 - (pool-back + (pool-width / 2))]], pool-depth]
  origin : connector [[0, 0, 0], y]
  lounger-1 : connector [[2600, 0, 10300], y]
  lounger-2 : connector [[4000, 0, 10300], y]
  tree-1 : connector [[-2400, 0, 2500], y]
  tree-2 : connector [[19600, 0, -1800], y]
  tree-3 : connector [[-2200, 0, 9800], y]

water : part "Water"
  colour : #49b2dc
  fill : block [[pool-start, 0 - pool-depth, pool-back], [pool-start + pool-length, -140, pool-back + pool-width]]
  origin : connector [[0, 0, 0], y]

-- ===== the ground floor: white walls, a sliding glass wall, a door, windows
ground : part "Ground Floor"
  colour : #f3f1ec
  shell : walls [[0, 0, 0], [length, storey, depth], wall-thickness]
  slider-gap : front-opening [depth, 1000, 9000, 0, 2700]
  doorway : front-opening [depth, 10800, 12000, 0, 2400]
  slit : front-opening [depth, 12700, 13400, 500, 2700]
  side-window : end-opening [length, 1500, 6500, 900, 2700]
  clerestory : back-opening [0, 2000, 12000, 1900, 2700]
  origin : connector [[0, 0, 0], y]
  track : connector [[1000, 0, depth - 40], x]
  door-hinge : connector [[10820, 0, depth - 120], y]

-- ===== the slabs: the ground floor's roof (a terrace-level up top) and the main roof
slabs : part "Slabs"
  colour : #fbfaf7
  terrace-slab : block [[0 - eave, storey, 0 - eave], [length + eave, terrace-level, depth + eave]]
  roof : block [[upper-start - eave, roof-at, upper-back - eave], [upper-end + eave, roof-at + slab-thickness, upper-front + eave]]
  origin : connector [[0, 0, 0], y]

-- ===== the upper box, cantilevering past the ground floor
upper : part "Upper Floor"
  colour : #2f3338
  shell : walls [[upper-start, terrace-level, upper-back], [upper-end, roof-at, upper-front], 250]
  ribbon : front-opening [upper-front, 9500, upper-end - 500, terrace-level + 650, roof-at - 450]
  corner : end-opening [upper-end, upper-back + 300, upper-front - 300, terrace-level + 150, roof-at - 150]
  study : back-opening [upper-back, upper-start + 1000, upper-start + 6000, terrace-level + 850, roof-at - 550]
  origin : connector [[0, 0, 0], y]

-- ===== timber slats screening the left of the upper front
cladding : part "Timber Slats"
  colour : #b07a4a
  slat : extrude [rect [60, storey - 200, at : [upper-start + 330, storey / 2 + terrace-level]], 70, on : front + upper-front]
  slats : pattern [slat, x, 36, 140]
  origin : connector [[0, 0, 0], y]

-- ===== glass in every opening but the sliding panel and the door
glazing : part "Glazing"
  colour : #9cc8da
  panes : [
    block [[5000, 0, depth - 110], [9000, 2700, depth - 90]]          -- the fixed half of the sliding wall
    block [[12700, 500, depth - 160], [13400, 2700, depth - 140]]
    block [[length - 160, 900, 1500], [length - 140, 2700, 6500]]
    block [[2000, 1900, 140], [12000, 2700, 160]]
    block [[9500, terrace-level + 650, upper-front - 135], [upper-end - 500, roof-at - 450, upper-front - 115]]
    block [[upper-end - 135, terrace-level + 150, upper-back + 300], [upper-end - 115, roof-at - 150, upper-front - 300]]
    block [[upper-start + 1000, terrace-level + 850, upper-back + 115], [upper-start + 6000, roof-at - 550, upper-back + 135]]
  ]
  -- a glass balustrade round the roof terrace-level, left of the upper box
  balustrade : [
    block [[40 - eave, terrace-level, depth + eave - 60], [upper-start - 20, terrace-level + 1000, depth + eave - 40]]
    block [[40 - eave, terrace-level, 40 - eave], [60 - eave, terrace-level + 1000, depth + eave - 40]]
  ]
  origin : connector [[0, 0, 0], y]

-- ===== the sliding panel runs on the front track, over the fixed half
sliding : part "Sliding Door"
  colour : #a9d2e2
  panel : block [[1000, 0, depth - 60], [5000, 2700, depth - 40]]
  handle-edge : block [[1000, 0, depth - 70], [1060, 2700, depth - 30]]   -- a slim handle edge
  track : connector [[1000, 0, depth - 40], x]

-- ===== the front door pivots inward on its hinge side
door : part "Front Door"
  colour : #7d4f33
  leaf : block [[10820, 0, depth - 150], [11980, 2390, depth - 90]]
  pull : block [[11800, 900, depth - 90], [11830, 1700, depth - 40]]     -- a long pull handle
  door-hinge : connector [[10820, 0, depth - 120], y]

-- ===== loungers by the pool
lounger : part "Lounger"
  colour : #e9e3d8
  bed : extrude [poly [[1000, 250], [-400, 250], [-980, 760], [-930, 820], [-380, 330], [1000, 330]], 700, on : side, centred : true]
  feet : [[-300, -900], [300, -900], [-300, 300], [300, 300]] collect [[across, back] | block [[across - 30, 0, back - 30], [across + 30, 250, back + 30]]]
  base : connector [[0, 0, 0], y]

-- ===== trees: a trunk, and a rounded crown turned about the trunk's axis
trunk : part "Trunk"
  colour : #6b5440
  stem : extrude [circle 120, 2400]
  base : connector [[0, 0, 0], y]
-- half the crown's outline, from the trunk round to the top, to turn about the trunk
crown-points : range 19 collect [step |
  turn : step - 1 * 10 - 90
  [1500 * (radians turn cos), 1900 * (radians turn sin) + 4300]
]
leaves : part "Crown"
  colour : #6f9a55
  ball : revolve [poly ([[0, 2400]] .. crown-points .. [[0, 6200]])]
  base : connector [[0, 0, 0], y]

-- ===== put it together
home : assembly "Modern House"
  plinth : add site
  grounded : fixed plinth
  pool : add water
  ground-floor : add ground
  roofs : add slabs
  upper-floor : add upper
  slats : add cladding
  windows : add glazing
  placed : [pool, ground-floor, roofs, upper-floor, slats, windows] collect [piece | coincident [plinth origin, piece origin]]
  sliding-door : add sliding
  slide : slider [ground-floor track, sliding-door track, at : 0, min : 0, max : 3900]
  front-door : add door
  swing : hinge [ground-floor door-hinge, front-door door-hinge, angle : 0, min : 0, max : 100]
  first-lounger : add lounger
  second-lounger : add lounger
  by-the-pool : [coincident [plinth lounger-1, first-lounger base], coincident [plinth lounger-2, second-lounger base]]
  trunks : [add trunk, add trunk, add trunk]
  crowns : [add leaves, add leaves, add leaves]
  spots : [plinth tree-1, plinth tree-2, plinth tree-3]
  planted : range 3 collect [number | [coincident [spots @ number, trunks @ number base], coincident [spots @ number, crowns @ number base]]]
  -- play (the Play button, or P): click the front door or the sliding glass to work them
  work-door : on-click [front-door, [toggle [swing, 0, 95, over : 0.8], sound "click"]]
  work-glass : on-click [sliding-door, toggle [slide, 0, 3900, over : 1.5]]
-- ---- where it stands and the views worth keeping
location : anchor [43.5448, -80.2482, turn : 0]
view-street : viewpoint ["From the street", [0, 2500, 0], [9000, 4500, 14000], size : 16000, note : "the charcoal box over the white floor"]
view-garden : viewpoint ["From the garden", [0, 2500, 0], [-9000, 5000, -12000], size : 16000]
`;

// ---------------------------------------------------------------- an efficient fourplex
const FOURPLEX = `-- An efficient fourplex: four homes in one compact block that faces the sun.
-- What saves the energy is written here as numbers you can change. The
-- latitude sets how far the roof and the balcony reach out, so the high
-- summer sun stays off the glass and the low winter sun comes in.
-- X runs west to east, Y up, Z south towards the sun; sizes in mm.
latitude : 45              -- degrees north; try 35 or 60
home-width : 7200          -- each home, west to east
home-depth : 9000          -- north to south
storey : 3000              -- floor to floor
wall-thickness : 400       -- 300 of insulation in a timber frame
floor-thickness : 300
roof-thickness : 450       -- the roof loses the most heat, so it gets the most insulation
window-width : 3600        -- one tall south window in each home
window-sill : 200
window-head : 2400
door-width : 1000
door-height : 2200

-- ---- the sun at noon, in degrees above the horizon
summer-sun : 90 - latitude + 23.5
winter-sun : 90 - latitude - 23.5
roof-pitch : latitude / 3       -- a low roof facing south catches nearly all the sun and keeps the north wall short
-- how far a shade must reach to cover glass whose foot is this far below it, at midsummer noon
shade-reach : [drop pitch | drop / ((radians summer-sun tan) + (radians pitch tan))]

-- the model lights itself with the midsummer noon sun, from the south: look under the roof and the balcony and the
-- glass is in shade. Put winter-sun here instead and the sun reaches right across it.
sun : light [height : summer-sun, around : 0]

-- ---- the block
length : home-width * 2
eave-height : storey * 2
roof-rise : home-depth * (radians roof-pitch tan)
ridge-height : eave-height + roof-rise
-- the underside of the roof, at a place this far south
roof-line : [south | eave-height + ((home-depth - south) * (radians roof-pitch tan))]
eave-reach : shade-reach [eave-height - (storey + window-sill), roof-pitch]          -- the roof shades the upper windows
balcony-depth : (shade-reach [storey - floor-thickness - window-sill, 0]) max 1400   -- the balcony shades the lower ones, and is wide enough to walk on

-- ---- how it scores (areas in square metres)
floor-area : home-width - wall-thickness - 150 * (home-depth - (2 * wall-thickness)) / 1000000     -- inside each home
slope-length : home-depth / (radians roof-pitch cos)
envelope : 2 * (length + home-depth) * (eave-height + (roof-rise / 2)) + (length * slope-length) + (length * home-depth) / 1000000
form-factor : envelope / (floor-area * 4)          -- outside surface for each square metre of home; under 3 is what a passive house asks
south-glass : 4 * window-width * (window-head - window-sill) / 1000000
north-glass : 8 * 900 * 1000 / 1000000
sunny-share : south-glass / (south-glass + north-glass)      -- how much of the glass faces the sun
-- at midwinter noon the roof's shadow only just touches the top of the upper windows
winter-shade : storey + window-head - (eave-height - (eave-reach * ((radians winter-sun tan) + (radians roof-pitch tan)))) max 0
winter-sun-share : 1 - (winter-shade / (window-head - window-sill))

-- an opening through the south wall, and through the north wall
south-opening : [west east low high | cut [rect [east - west, high - low, at : [west + east / 2, low + high / 2]], wall-thickness + 20, on : front + home-depth]]
north-opening : [west east low high | cut [rect [east - west, high - low, at : [west + east / 2, low + high / 2]], wall-thickness + 20, on : front, reverse : true]]

-- ---- where the openings go: big windows towards the ends, front doors meeting at the middle wall
window-places : [900, length - 900 - window-width]
door-places : [home-width - 600 - door-width, home-width + 600]
small-window-places : [1200, 4600, length - 5500, length - 2100]

-- ---- what things cost (the Estimate button, or C). The rates are illustrative, not quotes: Canadian prices for
-- 2027, in dollars, each thing supplied and installed, before the allowances and markups at the end. Put in your own.
money : currency "$"
wall-cost : 520          -- a square metre of outside wall, insulated, with siding outside and drywall inside
floor-cost : 320         -- a square metre of floor: the insulated slab on grade and the wood-framed upper floors
roof-cost : 450          -- a square metre of roof: insulated, with a standing-seam metal top
window-cost : 1300       -- a square metre of triple-glazed window, frame and all
pane-thickness : 40      -- how thick the glass is drawn
door-cost : 4200         -- an insulated front door with its frame and lock
shutter-cost : 1900      -- a sliding wood shutter with its track
timber-cost : 5500       -- a cubic metre of glulam in the balcony and stair, made, treated and installed
panel-cost : 900         -- a solar panel, with its share of the inverters, racking and wiring
heat-pump-cost : 16000   -- a cold-climate air-source heat pump with its hot-water tank
tank-cost : 4800         -- a rain tank with its pump and filter
lawn-cost : 30           -- a square metre of topsoil and sod
paving-cost : 210        -- a square metre of pavers on a gravel bed
tree-cost : 1100         -- a young tree, 60 mm caliper, planted and staked

-- ===== the walls: thick, with most of the glass on the sunny side
shell : part "Walls"
  colour : #efe9df
  -- its face: the volume over the wall's thickness (the 300 middle wall counts three quarters of
  -- its face, near enough what it costs beside an outside wall, with nothing to render)
  price : per-square-metre [wall-cost, thickness : wall-thickness]
  kind : "wall"
  spec : [thickness : wall-thickness, insulation : wall-thickness - 100]
  outside-walls : walls [[0, 0, 0], [length, ridge-height, home-depth], wall-thickness]
  middle-wall : block [[home-width - 150, 0, wall-thickness], [home-width + 150, ridge-height, home-depth - wall-thickness]]
  -- everything above the roof's slope comes off
  slope : cut [poly [[0 - (home-depth + 500), roof-line (home-depth + 500)], [500, roof-line -500], [500, ridge-height + 2000], [0 - (home-depth + 500), ridge-height + 2000]], length + 200, on : side + (length + 100)]
  ground-windows : window-places collect [west | south-opening [west, west + window-width, window-sill, window-head]]
  upper-windows : window-places collect [west | south-opening [west, west + window-width, storey + window-sill, storey + window-head]]
  ground-doors : door-places collect [west | south-opening [west, west + door-width, 0, door-height]]
  upper-doors : door-places collect [west | south-opening [west, west + door-width, storey, storey + door-height]]
  -- small windows on the cold side
  ground-north-windows : small-window-places collect [west | north-opening [west, west + 900, 1100, 2100]]
  upper-north-windows : small-window-places collect [west | north-opening [west, west + 900, storey + 1100, storey + 2100]]
  -- where each front door hangs: on the warm inside face of the wall, so it swings in clear of it
  ground-west-hinge : connector [[door-places @ 1, 0, home-depth - wall-thickness], y]
  ground-east-hinge : connector [[door-places @ 2, 0, home-depth - wall-thickness], y]
  upper-west-hinge : connector [[door-places @ 1, storey, home-depth - wall-thickness], y]
  upper-east-hinge : connector [[door-places @ 2, storey, home-depth - wall-thickness], y]
  -- the rail each shutter runs along, just outside its window
  ground-west-rail : connector [[window-places @ 1, window-sill - 50, home-depth + 40], x]
  ground-east-rail : connector [[window-places @ 2, window-sill - 50, home-depth + 40], x]
  upper-west-rail : connector [[window-places @ 1, storey + window-sill - 50, home-depth + 40], x]
  upper-east-rail : connector [[window-places @ 2, storey + window-sill - 50, home-depth + 40], x]
  origin : connector [[0, 0, 0], y]

-- ===== the floors
floors : part "Floors"
  colour : #cfc8bb
  price : per-square-metre [floor-cost, thickness : floor-thickness]   -- the floor area: the volume over the thickness
  ground-floor : block [[0, 0 - floor-thickness, 0], [length, 0, home-depth]]
  -- one upper floor each side of the middle wall
  upper-floors : [[wall-thickness, home-width - 150], [home-width + 150, length - wall-thickness]] collect [[west, east] | block [[west, storey - floor-thickness, wall-thickness], [east, storey, home-depth - wall-thickness]]]
  origin : connector [[0, 0, 0], y]

-- ===== the roof: one slope to the south, reaching out as far as the summer sun needs
roof : part "Roof"
  colour : #3a3f45
  price : per-square-metre [roof-cost, thickness : roof-thickness]     -- the sloping area: the volume over the thickness
  slab : extrude [poly [[0 - (home-depth + eave-reach), roof-line (home-depth + eave-reach)], [300, roof-line -300], [300, (roof-line -300) + roof-thickness], [0 - (home-depth + eave-reach), (roof-line (home-depth + eave-reach)) + roof-thickness]], length + 600, on : side + (length / 2), centred : true]
  origin : connector [[0, 0, 0], y]

-- ===== the balcony: the way in to the upper homes, and the shade for the lower ones
balcony-edge : home-depth + balcony-depth
step-count : storey / 180 round                 -- comfortable steps, about 180 high
step-rise : storey / step-count
step-run : 270
stair-run : step-count - 1 * step-run
balcony : part "Balcony"
  colour : #b07a4a
  price : per-cubic-metre timber-cost
  deck : block [[0, storey - 200, home-depth], [length, storey, balcony-edge]]
  -- three posts carry it, and run on up to hold the rail
  posts : [0, home-width - 60, length - 120] collect [west | block [[west, 0, balcony-edge - 120], [west + 120, storey + 1000, balcony-edge]]]
  top-rail : block [[0, storey + 950, balcony-edge - 100], [length, storey + 1000, balcony-edge - 20]]
  middle-rail : block [[0, storey + 480, balcony-edge - 80], [length, storey + 520, balcony-edge - 40]]
  -- one outside stair at the east end serves both upper homes, so no floor inside is spent on stairs
  treads : range (step-count - 1) collect [step | block [[length + (step - 1 * step-run), storey - (step * step-rise) - 50, home-depth + 150], [length + (step * step-run), storey - (step * step-rise), balcony-edge]]]
  stringers : [home-depth + 150, balcony-edge - 60] collect [north | extrude [poly [[length, storey - step-rise - 50], [length + stair-run, 0], [length + stair-run - 320, 0], [length, storey - step-rise - 300]], 60, on : front + north]]
  origin : connector [[0, 0, 0], y]

-- ===== glass in every window
glazing : part "Glazing"
  colour : #9cc8da
  price : per-square-metre [window-cost, thickness : pane-thickness]   -- the window area: the volume over the glass's thickness
  kind : "window"
  spec : [panes : 3]
  ground-panes : window-places collect [west | block [[west, window-sill, home-depth - 220], [west + window-width, window-head, home-depth - 180]]]
  upper-panes : window-places collect [west | block [[west, storey + window-sill, home-depth - 220], [west + window-width, storey + window-head, home-depth - 180]]]
  ground-north-panes : small-window-places collect [west | block [[west, 1100, 180], [west + 900, 2100, 220]]]
  upper-north-panes : small-window-places collect [west | block [[west, storey + 1100, 180], [west + 900, storey + 2100, 220]]]
  origin : connector [[0, 0, 0], y]

-- ===== four front doors, each home its own colour; the same door, painted four ways
front-door : [name paint | part name
  colour : paint
  price : per-piece door-cost
  leaf : block [[10, 0, 0], [door-width - 10, door-height - 10, 60]]       -- the leaf sits outside its hinge line, so it opens inwards
  handle : block [[door-width - 150, 950, 60], [door-width - 110, 1150, 120]]
  hinge-side : connector [[0, 0, 0], y]
]
ground-west-door : front-door ["Ground West Door", #c8553d]
ground-east-door : front-door ["Ground East Door", #e0a43a]
upper-west-door : front-door ["Upper West Door", #3d7a8c]
upper-east-door : front-door ["Upper East Door", #5d8a4a]

-- ===== the solar roof: as many panels as the slope will take, and what they give at their peak
panel-length : 1700            -- up the slope
panel-width : 1000             -- along the roof
panel-power : 0.4              -- kilowatts each, at peak
panel-rows : slope-length - 800 / (panel-length + 40) floor
panel-columns : length - 400 / (panel-width + 40) floor
solar-peak : panel-rows * panel-columns * panel-power      -- kilowatts
-- a point on the roof: this far up the slope from the south wall, this far above the surface
on-roof : [along above | [(along * (radians roof-pitch cos)) - (above * (radians roof-pitch sin)) - home-depth, eave-height + roof-thickness + (along * (radians roof-pitch sin)) + (above * (radians roof-pitch cos))]]
-- one panel, counted along the rows: its outline seen from the side, pulled along the roof
panel : [number |
  row : number - 1 / panel-columns floor + 1
  column : number - (row - 1 * panel-columns)
  foot : 400 + ((row - 1) * (panel-length + 40))
  middle : 200 + (panel-width / 2) + ((column - 1) * (panel-width + 40))
  extrude [poly [on-roof [foot, 60], on-roof [foot + panel-length, 60], on-roof [foot + panel-length, 100], on-roof [foot, 100]], panel-width, on : side + middle, centred : true]
]
solar-panels : part "Solar Panels"
  colour : #1c2b4a
  price : per-piece [panel-cost, count : panel-rows * panel-columns]
  kind : "solar array"
  spec : [panels : panel-rows * panel-columns, peak-kilowatts : solar-peak]
  panels : range (panel-rows * panel-columns) collect [number | panel number]
  origin : connector [[0, 0, 0], y]

-- ===== timber shutters: slide one across on a hot afternoon and the glass is in shade
shutter-width : window-width / 2
shutter-height : window-head - window-sill + 100
shutter : part "Shutter"
  colour : #b07a4a
  price : per-piece shutter-cost
  top-rail : block [[0, shutter-height - 80, 0], [shutter-width, shutter-height, 50]]
  bottom-rail : block [[0, 0, 0], [shutter-width, 80, 50]]
  plank : block [[20, 80, 10], [420, shutter-height - 80, 40]]
  planks : pattern [plank, x, shutter-width / 440 floor, 440]
  rail : connector [[0, 0, 0], x]

-- ===== the yard: a leafy tree to the south-west takes the low afternoon sun that no roof can stop, and lets it through in winter
yard : part "Yard"
  colour : #9db682
  price : per-square-metre lawn-cost
  lawn : extrude [(rect [length + 14000, home-depth + 13000, at : [length / 2 + 1500, 0 - (home-depth / 2 + 1500)]]) - (rect [length, home-depth, at : [length / 2, 0 - (home-depth / 2)]]), 250, on : top - 400]
  west-tree : connector [[-2600, -150, home-depth + 5200], y]
  east-tree : connector [[length + 6400, -150, home-depth - 2800], y]
  north-tree : connector [[length + 2600, -150, -3200], y]
  origin : connector [[0, 0, 0], y]

terrace : part "Terrace"
  colour : #d8d2c6
  price : per-square-metre paving-cost
  paving : block [[-600, -150, home-depth], [length + stair-run + 600, 0, balcony-edge + 1200]]
  origin : connector [[0, 0, 0], y]

trunk : part "Trunk"
  colour : #6b5440
  price : per-piece tree-cost       -- the whole tree: the crown is not priced, as it comes with its trunk
  stem : extrude [circle 150, 2500]
  base : connector [[0, 0, 0], y]
-- half the crown's outline, from the trunk round to the top, to turn about the trunk
crown-outline : range 19 collect [step |
  angle : step - 1 * 10 - 90
  [1700 * (radians angle cos), 2000 * (radians angle sin) + 4500]
]
crown : part "Crown"
  colour : #6f9a55
  leaves : revolve [poly ([[0, 2500]] .. crown-outline .. [[0, 6500]])]
  base : connector [[0, 0, 0], y]

-- ===== a small heat pump for each home, on the cold side, and a tank that keeps the roof's rain for the yard
heat-pumps : part "Heat Pumps"
  colour : #d9dcdf
  price : per-piece [heat-pump-cost, count : 4]   -- one unit for each home
  kind : "heat pump"
  spec : [units : 4, kilowatts-each : 4]
  units : small-window-places collect [west | block [[west, -150, -450], [west + 900, 650, -80]]]
  origin : connector [[0, 0, 0], y]

rain-tank : part "Rain Tank"
  colour : #7d8a86
  price : per-piece tank-cost
  kind : "tank"
  spec : [litres : 700 * 700 * pi * 2300 / 1000000 round]
  tank : extrude [circle [700, at : [-950, -900]], 2300, on : top - 150]
  origin : connector [[0, 0, 0], y]

-- ===== checks: each says where it stands. One that has not been run has not passed.
compact : check ["form factor under 3", form-factor < 3]
roomy : check ["each home at least 50 square metres", floor-area >= 50]
winter-light : check ["nine tenths of the upper glass in sun at midwinter noon", winter-sun-share >= 0.9]
easy-stair : check ["steps no higher than 190", step-rise <= 190]
summer-heat : check ["rooms stay cool through a heat wave", analysis-needed]
post-strength : check ["the posts carry the balcony"]

-- ===== what the drawing does not show, then the markups on all of it, in this order (the Estimate button, or C).
-- Illustrative sums, as for the rates above. At these sizes it comes to about $1,340,000: about $6,100 for each square
-- metre of floor inside the homes (floor-area, four times over), or $5,200 for each square metre of the two storeys
-- measured to the outside of the walls. GST/HST is not included; new homes may get part of it back as a rebate.
design : allowance ["design, engineering, permits and inspections", 80000]
general-conditions : allowance ["general conditions: scaffolding, site trailer, superintendent, bins and insurance", 78000]
mechanical-and-electrical : allowance ["mechanical and electrical: ventilation with heat recovery, plumbing, heating and wiring", 125000]
interior : allowance ["interior: partitions, interior doors, drywall, flooring and painting", 130000]
kitchens-and-bathrooms : allowance ["four kitchens and four bathrooms", 110000]
services : allowance ["water, sewer, storm and power connections", 48000]
contingency : markup ["contingency", 7.5]
overheads-and-profit : markup ["the builder's overheads and profit", 10]

-- ===== put it together
fourplex : assembly "Efficient Fourplex"
  building : add shell
  grounded : fixed building
  slabs : add floors
  top-cover : add roof
  walkway : add balcony
  glass : add glazing
  solar : add solar-panels
  lawn : add yard
  paving : add terrace
  pumps : add heat-pumps
  tank : add rain-tank
  placed : [slabs, top-cover, walkway, glass, solar, lawn, paving, pumps, tank] collect [piece | coincident [building origin, piece origin]]
  -- the doors swing inwards on their hinges; drag a door, or change its angle
  ground-west : add ground-west-door
  ground-east : add ground-east-door
  upper-west : add upper-west-door
  upper-east : add upper-east-door
  ground-west-swing : hinge [building ground-west-hinge, ground-west hinge-side, angle : 0, min : 0, max : 100]
  ground-east-swing : hinge [building ground-east-hinge, ground-east hinge-side, angle : 0, min : 0, max : 100]
  upper-west-swing : hinge [building upper-west-hinge, upper-west hinge-side, angle : 0, min : 0, max : 100]
  upper-east-swing : hinge [building upper-east-hinge, upper-east hinge-side, angle : 60, min : 0, max : 100]

  -- a shutter for each big window; each slides across half of it
  ground-west-shutter : add shutter
  ground-east-shutter : add shutter
  upper-west-shutter : add shutter
  upper-east-shutter : add shutter
  ground-west-slide : slider [building ground-west-rail, ground-west-shutter rail, at : 0, min : 0, max : shutter-width]
  ground-east-slide : slider [building ground-east-rail, ground-east-shutter rail, at : shutter-width, min : 0, max : shutter-width]
  upper-west-slide : slider [building upper-west-rail, upper-west-shutter rail, at : 900, min : 0, max : shutter-width]
  upper-east-slide : slider [building upper-east-rail, upper-east-shutter rail, at : 0, min : 0, max : shutter-width]
  -- three trees, each a trunk and a crown
  trunks : [add trunk, add trunk, add trunk]
  crowns : [add crown, add crown, add crown]
  tree-places : [lawn west-tree, lawn east-tree, lawn north-tree]
  planted : range 3 collect [number | [coincident [tree-places @ number, trunks @ number base], coincident [tree-places @ number, crowns @ number base]]]
  -- a day in ten seconds: press play under the view. Someone comes home, and the shutters follow the sun across.
  coming-home : animate [upper-east-swing, keyframes [[0, 0], [2, 85], [4, 85], [6, 0], [10, 0]]]
  morning-shade : animate [ground-west-slide, keyframes [[0, 0], [5, shutter-width], [10, 0]]]
  evening-shade : animate [upper-west-slide, keyframes [[0, shutter-width], [5, 0], [10, shutter-width]]]
  -- play (the Play button, or P): click a front door to open or shut it and a shutter to slide it. Every door worked
  -- is counted, and when four have been the bell rings.
  visits : counter 0
  door-clicks : [[ground-west, ground-west-swing], [ground-east, ground-east-swing], [upper-west, upper-west-swing], [upper-east, upper-east-swing]] collect [[door, swing] | on-click [door, [toggle [swing, 0, 85, over : 0.7], sound "click", increase visits]]]
  shutter-clicks : [[ground-west-shutter, ground-west-slide], [ground-east-shutter, ground-east-slide], [upper-west-shutter, upper-west-slide], [upper-east-shutter, upper-east-slide]] collect [[shutter, slide] | on-click [shutter, toggle [slide, 0, shutter-width, over : 1.2]]]
  full-house : when [[now | now visits >= 4], sound "bell"]
  -- how it comes apart for an exploded view (Inspect, or the Studio's Explode): the roof lifts off with its panels
  -- higher still, and the balcony and the glass come forward
  apart : [explode [top-cover, [0, 4000, 0]], explode [solar, [0, 7000, 0]], explode [walkway, [0, 0, 5000]], explode [glass, [0, 0, 2500]]]
  -- ===== the schedule: who builds what, where and when. Open Schedule in the view's toolbar and drag the day.
  -- A package is one crew's work: its area, its planned start and finish, what it installs, and what it waits for.
  -- started and finished are filled in as the work really goes; a gate is something that must be true first.
  building-permit : permit ["building permit granted", 2027-02-26, passed : true]
  panels-delivered : procurement-package ["solar panels on site", 2027-04-16]
  groundworks : package ["CWA-1 ground", 2027-03-01, 2027-03-12, installs : [slabs], after : [building-permit], started : 2027-03-01, finished : 2027-03-11, construction-package : "CWP-1.1 concrete", crew : "concrete", crew-size : 5]
  shell-up : package ["CWA-2 shell", 2027-03-15, 2027-04-02, installs : [building], after : [groundworks], started : 2027-03-15, construction-package : "CWP-2.1 structure", crew : "framers", crew-size : 6]
  roofing : package ["CWA-2 shell", 2027-04-05, 2027-04-16, installs : [top-cover], after : [shell-up], construction-package : "CWP-2.2 roofing", crew : "roofers", crew-size : 4]
  windows : package ["CWA-3 south face", 2027-04-12, 2027-04-23, installs : [glass, ground-west, ground-east, upper-west, upper-east], after : [shell-up], construction-package : "CWP-3.1 glazing", crew : "glaziers", crew-size : 3]
  balcony-and-stair : package ["CWA-3 south face", 2027-04-19, 2027-04-30, installs : [walkway, paving], after : [roofing], construction-package : "CWP-3.2 balcony and stair", crew : "carpenters", crew-size : 3]
  solar-and-heat : package ["CWA-4 services", 2027-04-19, 2027-04-28, installs : [solar, pumps, tank], after : [roofing, panels-delivered], construction-package : "CWP-4.1 solar and heat pumps", crew : "electricians", crew-size : 3]
  shutters-on : package ["CWA-3 south face", 2027-05-03, 2027-05-07, installs : [ground-west-shutter, ground-east-shutter, upper-west-shutter, upper-east-shutter], after : [windows, balcony-and-stair], construction-package : "CWP-3.1 glazing", crew : "carpenters", crew-size : 2]
  planting : package ["CWA-5 yard", 2027-05-10, 2027-05-21, installs : [lawn] .. trunks .. crowns, after : [shutters-on], construction-package : "CWP-5.1 landscaping", crew : "landscapers", crew-size : 4]
`;

const RACK = `-- A pipe-rack module: a steel rack carrying a steam line with a gate valve, V-102,
-- a utility line and a cable tray. It is more than shapes: each thing says what
-- it is and what it is rated for, the flanges that are bolted together are
-- compared, the checks say where they stand, and the schedule shows who is
-- building what on each day. X runs along the rack, Y up, Z across; sizes in mm.
bay : 6000                 -- column spacing along the rack
bays : 2
rack-width : 4000
lower-level : 4000         -- top of steel, where the steam line runs
upper-level : 6000         -- top of steel, where the utility line and the tray run
design-pressure : 250      -- psi, the steam line
valve-rating : 300         -- psi, what V-102 is rated for
flange-class : 300

length : bay * bays
frame-places : range (bays + 1) collect [number | number - 1 * bay]
steam-across : 1200        -- where the steam line lies across the rack
steam-height : lower-level + 184
valve-place : bay * 1.5    -- V-102 stands in the middle of the second bay
utility-across : 1000
tray-across : 1900

-- a pipe along the rack, seen end on: its outside size, from one place to another
pipe-run : [start end height across outside | extrude [circle [outside / 2, at : [0 - across, height]] - (circle [outside / 2 - 7, at : [0 - across, height]]), end - start, on : side + (start + end / 2), centred : true]]
-- a flange at one place along a pipe
flange-at : [where height across | extrude [circle [160, at : [0 - across, height]] - (circle [77, at : [0 - across, height]]), 38, on : side + where, centred : true]]
-- what a 6 inch class 300 raised-face flange offers the one it is bolted to
steam-flange : [size : 6, class : flange-class, facing : "raised"]

-- ---- what things cost (the Estimate button, or C). The rates are illustrative, not quotes: US prices for 2027, in
-- dollars, each thing supplied and installed, before the allowances and markups at the end. Put in your own.
money : currency "$"
concrete-cost : 1100       -- a cubic metre of footing: dug, formed, reinforced and poured, with its anchor bolts
steel-cost : 6             -- a kilogram of steel: fabricated, primed, painted and erected, connections included
steam-pipe-cost : 700      -- a metre of 6 inch steam spool: pipe, flange, shoes and welds, made in the shop and set
utility-pipe-cost : 450    -- a metre of 4 inch cooling-water line
tray-cost : 260            -- a metre of 600 wide galvanised ladder tray
valve-cost : 7500          -- V-102: a 6 inch class 300 cast-steel gate valve, inspected and bolted in
-- the steel is drawn as a solid box round each member, but a member is an I-section that fills only part of its box
-- (a 250 x 250 column box holds a 254 x 254 x 73 column of 9310 square mm). So the steel is weighed at what the
-- I-sections weigh for each cubic metre of box: about a tenth of solid steel, about 4.7 tonnes in all.
column-run : bays + 1 * 2 * upper-level      -- mm of columns, of cross beams and of ties
beam-run : bays + 1 * 2 * rack-width
tie-run : 4 * length
section-area : (9310 * column-run) + (5130 * beam-run) + (3200 * tie-run)      -- 254 x 254 x 73 columns, 305 x 165 x 40 beams, 203 x 133 x 25 ties
box-area : (250 * 250 * column-run) + (200 * 300 * beam-run) + (200 * 230 * tie-run)
steel-density : 7850 * section-area / box-area      -- kg in each cubic metre of box

-- ===== the footings
pads : part "Footings"
  colour : #c9c4ba
  price : per-cubic-metre concrete-cost
  kind : "foundation"
  near-blocks : frame-places collect [along | block [[along - 500, -600, -500], [along + 500, 0, 500]]]
  far-blocks : frame-places collect [along | block [[along - 500, -600, rack-width - 500], [along + 500, 0, rack-width + 500]]]
  origin : connector [[0, 0, 0], y]

-- ===== the steel: three frames, tied along both sides at each level
frame : part "Steel Frame"
  colour : #5f6b76
  price : per-kilogram [steel-cost, density : steel-density]
  kind : "structure"
  spec : [grade : "S355", bays : bays]
  near-columns : frame-places collect [along | block [[along - 125, 0, -125], [along + 125, upper-level, 125]]]
  far-columns : frame-places collect [along | block [[along - 125, 0, rack-width - 125], [along + 125, upper-level, rack-width + 125]]]
  lower-beams : frame-places collect [along | block [[along - 100, lower-level - 300, 0], [along + 100, lower-level, rack-width]]]
  upper-beams : frame-places collect [along | block [[along - 100, upper-level - 300, 0], [along + 100, upper-level, rack-width]]]
  near-ties : [lower-level, upper-level] collect [level | block [[0, level - 550, -100], [length, level - 320, 100]]]
  far-ties : [lower-level, upper-level] collect [level | block [[0, level - 550, rack-width - 100], [length, level - 320, rack-width + 100]]]
  origin : connector [[0, 0, 0], y]

-- ===== the steam line, in two spools with V-102 between their flanges
upstream : part "Steam Spool A"
  colour : #d9a441
  price : per-metre steam-pipe-cost         -- its length along the rack
  kind : "pipe"
  tag : "L-101-A"
  spec : [size : 6, rating : 300, service : "steam"]
  run : pipe-run [-600, valve-place - 220, steam-height, steam-across, 168]
  flange : flange-at [valve-place - 220, steam-height, steam-across]
  shoes : [0, bay] collect [along | block [[along - 150, lower-level, steam-across - 60], [along + 150, lower-level + 100, steam-across + 60]]]
  to-valve : connector [[valve-place - 201, steam-height, steam-across], x, spec : steam-flange]
  origin : connector [[0, 0, 0], y]

downstream : part "Steam Spool B"
  colour : #d9a441
  price : per-metre steam-pipe-cost
  kind : "pipe"
  tag : "L-101-B"
  spec : [size : 6, rating : 300, service : "steam"]
  run : pipe-run [valve-place + 220, length + 600, steam-height, steam-across, 168]
  flange : flange-at [valve-place + 220, steam-height, steam-across]
  shoes : [length] collect [along | block [[along - 150, lower-level, steam-across - 60], [along + 150, lower-level + 100, steam-across + 60]]]
  from-valve : connector [[valve-place + 201, steam-height, steam-across], x, spec : steam-flange]

-- ===== V-102: a gate valve. It knows what it is and what it is rated for, and its
-- flanges say what they need of the pipe they are bolted to.
valve : part "Gate Valve"
  colour : #7d8791
  price : per-piece valve-cost
  kind : "valve"
  tag : "V-102"
  spec : [rating : valve-rating, size : 6, body : "cast steel"]
  inlet-flange : flange-at [valve-place - 182, steam-height, steam-across]
  outlet-flange : flange-at [valve-place + 182, steam-height, steam-across]
  body : extrude [circle [105, at : [0 - steam-across, steam-height]], 330, on : side + valve-place, centred : true]
  bonnet : extrude [circle [95, at : [valve-place, 0 - steam-across]], 330, on : top + steam-height]
  bonnet-flange : extrude [circle [140, at : [valve-place, 0 - steam-across]], 30, on : top + (steam-height + 180)]
  yoke : extrude [rect [60, 40, at : [valve-place - 80, 0 - steam-across]] + (rect [60, 40, at : [valve-place + 80, 0 - steam-across]]), 330, on : top + (steam-height + 330)]
  stem-bore : cut [circle [18, at : [valve-place, 0 - steam-across]], 450, on : top + (steam-height + 680)]   -- the stem slides in this
  inlet : connector [[valve-place - 201, steam-height, steam-across], x, spec : steam-flange]
  outlet : connector [[valve-place + 201, steam-height, steam-across], x, spec : steam-flange]
  stem-guide : connector [[valve-place, steam-height + 660, steam-across], y]

stem : part "Stem"
  colour : #c9ced6
  -- not priced: the stem and the handwheel come with the valve
  rod : extrude [circle 16, 420, reverse : true]
  top-end : connector [[0, 0, 0], y]

wheel : part "Handwheel"
  colour : #b8402f
  rim : extrude [circle 180 - (circle 152), 24]
  spokes : extrude [rect [320, 26] + (rect [26, 320]), 14, on : top + 5]
  hub : extrude [circle 34, 40]
  centre : connector [[0, 0, 0], y]

-- ===== the utility line and the cable tray, side by side on the upper level
utility : part "Utility Line"
  colour : #4f8fb0
  price : per-metre utility-pipe-cost
  kind : "pipe"
  tag : "L-205"
  spec : [size : 4, rating : 150, service : "cooling water"]
  run : pipe-run [-600, length + 600, upper-level + 157, utility-across, 114]
  shoes : frame-places collect [along | block [[along - 120, upper-level, utility-across - 50], [along + 120, upper-level + 100, utility-across + 50]]]
  origin : connector [[0, 0, 0], y]

cables : part "Cable Tray"
  colour : #a9b0b7
  price : per-metre tray-cost
  kind : "cable tray"
  spec : [width : 600]
  floor : block [[-300, upper-level, tray-across - 300], [length + 300, upper-level + 12, tray-across + 300]]
  sides : [tray-across - 300, tray-across + 288] collect [across | block [[-300, upper-level, across], [length + 300, upper-level + 100, across + 12]]]
  origin : connector [[0, 0, 0], y]

-- the module lights itself: a mid-morning sun from the south-east
sun : light [height : 48, around : 40]

-- ===== checks: each says where it stands. One that has not been run has not passed.
rated : check ["V-102 is rated for the line's design pressure", valve-rating >= design-pressure]
supported : check ["no more than 6 m between pipe supports", bay <= 6000]
growth : check ["pipe stress at V-102 when the line heats up", analysis-needed]
reach : check ["the handwheel can be reached from a platform"]

-- ===== what the drawing does not show, then the markups on all of it, in this order (the Estimate button, or C).
-- Illustrative sums, as for the rates above. At these sizes it comes to about $104,000.
engineering : allowance ["engineering and shop drawings", 12000]
insulation : allowance ["insulation and cladding on the steam line", 2500]
bolting : allowance ["studs, nuts and gaskets for V-102's two flanged joints", 600]
testing : allowance ["weld x-rays and the pressure test", 6000]
crane : allowance ["crane and rigging", 6000]
contingency : markup ["contingency", 10]
overheads-and-profit : markup ["the contractor's overheads and profit", 12]

-- ===== put it together
module : assembly "Pipe-Rack Module"
  footings : add pads
  held : fixed footings
  steel : add frame
  spool-a : add upstream
  utility-line : add utility
  tray : add cables
  placed : [steel, spool-a, utility-line, tray] collect [piece | coincident [footings origin, piece origin]]
  v-102 : add valve
  spool-b : add downstream
  -- the two bolted joints: each side's flange says its size, class and facing, and the mate compares them
  inlet-joint : coincident [spool-a to-valve, v-102 inlet]
  outlet-joint : coincident [v-102 outlet, spool-b from-valve]
  valve-stem : add stem
  handwheel : add wheel
  stem-rise : slider [v-102 stem-guide, valve-stem top-end, at : 0, min : 0, max : 160]
  wheel-turn : hinge [valve-stem top-end, handwheel centre, angle : 0, min : 0, max : 1440]
  -- play: click the handwheel and the valve opens, four turns and the stem rising; click again to close it
  times-worked : counter 0
  work-valve : on-click [handwheel, [toggle [wheel-turn, 0, 1440, over : 3], toggle [stem-rise, 0, 160, over : 3], increase times-worked]]
  -- how it comes apart: the lines lift off the steel
  apart : [explode [spool-a, [0, 1800, 0]], explode [spool-b, [0, 1800, 0]], explode [v-102, [0, 2600, 0]], explode [valve-stem, [0, 2600, 0]], explode [handwheel, [0, 2600, 0]], explode [utility-line, [0, 1500, 0]], explode [tray, [0, 1500, 2500]]]
  -- ===== the schedule: one work area, six crews. Open Schedule in the view's toolbar and drag the day.
  steel-drawings : engineering-package ["EWP-10.2 rack steel issued for construction", 2027-05-21, passed : true]
  steel-delivered : procurement-package ["steel on site", 2027-06-04, passed : true]
  valve-delivered : procurement-package ["V-102 delivered and inspected", 2027-07-02]
  footings-poured : package ["CWA-10 rack", 2027-06-01, 2027-06-11, installs : [footings], started : 2027-06-01, finished : 2027-06-10, construction-package : "CWP-10.1 civil", crew : "concrete", crew-size : 5]
  steel-up : package ["CWA-10 rack", 2027-06-14, 2027-06-25, installs : [steel], after : [footings-poured, steel-delivered, steel-drawings], started : 2027-06-14, construction-package : "CWP-10.2 structural steel", crew : "ironworkers", crew-size : 6]
  steam-spools : package ["CWA-10 rack", 2027-06-28, 2027-07-07, installs : [spool-a, spool-b], after : [steel-up], construction-package : "CWP-10.3 piping", crew : "pipefitters", crew-size : 4]
  valve-in : package ["CWA-10 rack", 2027-07-08, 2027-07-09, installs : [v-102, valve-stem, handwheel], after : [steam-spools, valve-delivered], room : 800, construction-package : "CWP-10.3 piping", crew : "pipefitters", crew-size : 3]
  utility-in : package ["CWA-10 rack", 2027-07-01, 2027-07-07, installs : [utility-line], after : [steel-up], construction-package : "CWP-10.3 piping", crew : "pipefitters", crew-size : 2]
  tray-in : package ["CWA-10 rack", 2027-07-05, 2027-07-09, installs : [tray], after : [steel-up], construction-package : "CWP-10.4 electrical", crew : "electricians", crew-size : 3]
  pressure-test : package ["CWA-10 rack", 2027-07-12, 2027-07-13, after : [valve-in, utility-in], construction-package : "CWP-10.3 piping", crew : "pipefitters", crew-size : 2]
-- ---- the views worth keeping
view-valve : viewpoint ["V-102 and its flanges", [6000, 4200, 1200], [9000, 6500, 5500], size : 4000, note : "the valve's access from the walkway side"]
view-end : viewpoint ["Down the rack", [6000, 3000, 0], [-9000, 4500, 0], size : 9000]
`;

const ARM = `-- A robot arm: a turntable, a shoulder, an elbow, a wrist and a two-finger grip.
-- It runs a pick-and-place program written below as a list of steps (press play
-- under the view): it takes a box from one pad to the other and back again. In
-- Play it is yours: the arrow keys turn and lift it, A and Z bend the elbow,
-- Q and W nod the wrist, and Space opens and shuts the grip.
-- X runs forward, Y up, Z across; sizes in mm.
upper-length : 600         -- shoulder to elbow
fore-length : 480          -- elbow to wrist
reach : upper-length + fore-length + 260      -- as far as the fingertips go
turntable-height : 250     -- the top of the pedestal, where the shoulder turns
pin-height : 300           -- the shoulder pin, above the turntable
box-size : 60              -- the box it carries, a cube

-- ===== the pedestal it stands on
pedestal : part "Pedestal"
  colour : #3d444d
  foot : extrude [round-rect [420, 420, 36], 30]
  column : extrude [circle 115, turntable-height - 30, on : top + 30]
  bolt-holes : hole [grid [2, 2, 320, 320], 18, on : top + 30]
  turntable : connector [[0, turntable-height, 0], y]

-- ===== the shoulder turns on the pedestal and carries the arm between two cheeks
shoulder : part "Shoulder"
  colour : #e8743b
  kind : "joint"
  spec : [payload-kilograms : 5]
  disc : extrude [circle 135, 70]
  near-cheek : extrude [rect [150, 250, at : [0, 190]] + (circle [75, at : [0, pin-height]]), 36, on : front + 82]
  far-cheek : extrude [rect [150, 250, at : [0, 190]] + (circle [75, at : [0, pin-height]]), 36, on : front - 82, reverse : true]
  bore : cut [circle [22, at : [0, pin-height]], on : front]
  seat : connector [[0, 0, 0], y]
  pin : connector [[0, pin-height, 0], z]

-- ===== the upper arm, shoulder to elbow
upper-arm : part "Upper Arm"
  colour : #f2f0ea
  beam : bar [[0, 0], [0, upper-length], 130, 120]
  window : cut [slot [upper-length - 260, 46, at : [0, upper-length / 2], turn : 90], on : front]
  fork : cut [rect [150, 170, at : [0, upper-length]], 66, on : front, centred : true]     -- the forearm sits in this
  lower-pin : connector [[0, 0, 0], z]
  elbow-pin : connector [[0, upper-length, 0], z]

-- ===== the forearm, elbow to wrist
forearm : part "Forearm"
  colour : #f2f0ea
  beam : bar [[0, 0], [fore-length, 0], 100, 60]
  window : cut [slot [fore-length - 220, 34, at : [fore-length / 2, 0]], on : front]
  elbow : connector [[0, 0, 0], z]
  wrist-pin : connector [[fore-length, 0, 0], z]

-- ===== the hand: a wrist, a palm, and a rail both fingers slide along
grip-middle : 140 + 93     -- wrist to the middle of the finger pads: out to the rail, then halfway along the pads
hand : part "Hand"
  colour : #3d444d
  wrist-block : bar [[0, 0], [68, 0], 84, 96]
  wrist-slot : cut [rect [130, 100, at : [0, 0]], 62, on : front, centred : true]      -- it straddles the forearm
  palm : block [[110, -55, -80], [140, 55, 80]]
  wrist : connector [[0, 0, 0], z]
  rail : connector [[140, 0, 0], z]
  holds : connector [[grip-middle, 0, 0], x]      -- where a box sits in the grip; it slides out along the fingers

finger : part "Finger"
  colour : #e8743b
  blade : block [[0, -42, -7], [120, 42, 7]]
  pads : block [[70, -30, -12], [116, 30, 12]]
  root : connector [[0, 0, 0], z]

-- ===== the box it moves
box : part "Box"
  colour : #d9a520
  body : block [[0 - (box-size / 2), 0 - (box-size / 2), 0 - (box-size / 2)], [box-size / 2, box-size / 2, box-size / 2]]
  middle : connector [[0, 0, 0], x]

-- ===== checks
carries : check ["the arm reaches at least a metre", reach >= 1000]
stiffness : check ["the arm droops less than 1 mm at full reach with 5 kg", analysis-needed]

-- ===== the program: pick a box up, carry it over, set it down, and bring it back
-- the joints that point the grip straight down, its middle this far out from the turning axis and this high above
-- the floor, with the elbow up. Shoulder pin, elbow and wrist make a triangle whose three sides are known.
shoulder-height : turntable-height + pin-height
hand-at : [out high |
  drop : high + grip-middle - shoulder-height        -- the wrist, up from the shoulder pin (below it is less than 0)
  apart : out * out + (drop * drop) sqrt             -- shoulder pin to wrist
  cosine : upper-length * upper-length + (apart * apart) - (fore-length * fore-length) / (2 * upper-length * apart)
  opening : degrees (1 - (cosine * cosine) sqrt atan2 cosine)     -- the triangle's corner at the shoulder
  upper : angle [[0, 0], [out, drop]] + opening       -- which way the upper arm points, round from forward
  elbow : along [[0, 0], direction upper, upper-length]
  fore : angle [elbow, [out, drop]]                  -- and the forearm
  [lift : upper - 90, bend : fore - upper + 90, nod : -90 - fore, high : high]
]
pick-up : 60          -- the turntable's angle over the pad the box starts on
drop-off : -60        -- and over the other pad
pads-out : 700        -- both pads, out from the turning axis
raised : hand-at [pads-out, box-size / 2 + 250]     -- the grip 250 mm above where the box stands
lowered : hand-at [pads-out, box-size / 2]          -- the grip round the box as it stands on a pad
open : 50                       -- each finger, out from the middle of the grip
shut : box-size / 2 + 12 + 1     -- the pads, which stand 12 proud of each finger, 1 mm off the box's sides

-- a step: where the arm goes, where the turntable turns to, how far each finger stands from the middle of the grip,
-- and how many seconds it takes to get there. It also works out where the box is along the fingers: in the grip
-- while the grip is shut, and otherwise left standing on its pad, as far below the grip as the grip is above it.
step : [arm turn grip seconds |
  arm with [turn : turn, grip : grip, seconds : seconds, box : (grip = shut) [0] else [arm high - (box-size / 2)]]
]
-- the program, one step to a line. It starts with the grip open just above the box on the pick-up pad, and when
-- the last step is done it is back there and starts again.
program : [
  step [lowered, pick-up, open, 0.5]       -- go down round the box
  step [lowered, pick-up, shut, 0.3]       -- close on it
  step [raised, pick-up, shut, 0.5]        -- lift it
  step [raised, drop-off, shut, 1.4]       -- swing over to the drop-off
  step [lowered, drop-off, shut, 0.5]      -- go down
  step [lowered, drop-off, open, 0.3]      -- let go
  step [raised, drop-off, open, 0.5]       -- lift clear
  step [lowered, drop-off, open, 0.5]      -- and back: go down round it again
  step [lowered, drop-off, shut, 0.3]      -- close on it
  step [raised, drop-off, shut, 0.5]       -- lift it
  step [raised, pick-up, shut, 1.4]        -- swing back
  step [lowered, pick-up, shut, 0.5]       -- go down
  step [lowered, pick-up, open, 0.3]       -- let go
  step [raised, pick-up, open, 0.5]        -- lift clear, and round again
]
-- a program as keyframes for one joint, named as the steps name it ("turn", "lift", "grip"...): where each step
-- leaves the joint, at the time the step ends. The first frame is where the last step leaves it, so the round goes
-- on without a jump.
frames : [steps joint |
  -- when each step ends, to the thousandth of a second (so that tenths add up to a round number)
  ends : steps fold [[0], [reached, next | reached .. [reached last + (next seconds) * 1000 round / 1000]]]
  [[0, steps last joint]] .. (range (steps length) collect [number | [ends @ (number + 1), steps @ number joint]])
]

-- ===== put it together
robot : assembly "Robot Arm"
  pedestal : add pedestal
  bolted-down : fixed pedestal
  shoulder : add shoulder
  upper-arm : add upper-arm
  forearm : add forearm
  hand : add hand
  near-finger : add finger
  far-finger : add finger
  box : add box
  turn : hinge [pedestal turntable, shoulder seat, angle : 25, min : -170, max : 170]
  lift : hinge [shoulder pin, upper-arm lower-pin, angle : -25, min : -75, max : 75]
  bend : hinge [upper-arm elbow-pin, forearm elbow, angle : 35, min : -20, max : 120]
  nod : hinge [forearm wrist-pin, hand wrist, angle : -10, min : -90, max : 90]
  near-grip : slider [hand rail, near-finger root, at : 50, min : 14, max : 64]
  far-grip : slider [hand rail, far-finger root, at : -50, min : -64, max : -14]
  carried : slider [hand holds, box middle, at : 0, min : 0, max : 300]
  -- the program drives every joint: each one's keyframes come from the steps
  swing-round : animate [turn, keyframes (frames [program, "turn"])]
  reach-down : animate [lift, keyframes (frames [program, "lift"])]
  fold : animate [bend, keyframes (frames [program, "bend"])]
  level : animate [nod, keyframes (frames [program, "nod"])]
  near-close : animate [near-grip, keyframes (frames [program, "grip"])]
  far-close : animate [far-grip, keyframes (frames [program, "grip"] collect [[moment, place] | [moment, 0 - place]])]
  box-follows : animate [carried, keyframes (frames [program, "box"])]
  -- each time the grip lifts clear of a box it has set down, one more box is moved
  boxes-moved : counter 0
  placed : when [[now | (now time > 1) and (now carried > 200)], [increase boxes-moved, sound "thud"]]
  -- play: the keys drive it. Each press nudges a joint on from where it is, as far as its limits.
  picks : counter 0
  turn-left : on-key ["ArrowLeft", nudge [turn, 15]]
  turn-right : on-key ["ArrowRight", nudge [turn, -15]]
  lift-up : on-key ["ArrowUp", nudge [lift, -10]]
  lift-down : on-key ["ArrowDown", nudge [lift, 10]]
  bend-in : on-key ["a", nudge [bend, 12]]
  bend-out : on-key ["z", nudge [bend, -12]]
  nod-up : on-key ["q", nudge [nod, -12]]
  nod-down : on-key ["w", nudge [nod, 12]]
  squeeze : on-key ["Space", [toggle [near-grip, 50, 16, over : 0.3], toggle [far-grip, -50, -16, over : 0.3], sound "click", increase picks]]
  home : on-click [pedestal, [move [turn, 0, over : 1], move [lift, 0, over : 1], move [bend, 0, over : 1], move [nod, 0, over : 1], sound "beep"]]
`;

const TURBINE = `-- A wind turbine that turns in the wind. Set the wind and the model works out how
-- fast the rotor turns and what it gives; press play under the view to watch it.
-- In Play the arrow keys turn it to face the wind, Space puts the brake on and
-- R lets it go again. X runs across, Y up, Z towards the wind; sizes in mm.
wind-speed : 8              -- metres a second; try 4 or 12
blade-length : 19000
hub-height : 42000
tip-speed-ratio : 6.5       -- how much faster the blade tips go than the wind
efficiency : 0.42           -- the share of the wind's power the rotor takes (0.59 is the most there can be)

-- ---- what the wind makes of it
rotor-radius : blade-length + 1200 / 1000                    -- metres
swept-area : rotor-radius * rotor-radius * pi                -- square metres
tip-speed : wind-speed * tip-speed-ratio                     -- metres a second
turns-a-minute : tip-speed * 60 / (2 * pi * rotor-radius)
power-kilowatts : 0.5 * 1.225 * swept-area * (wind-speed pow 3) * efficiency / 1000
ground-clearance : hub-height / 1000 - rotor-radius          -- metres under the lowest tip

-- ===== the tower: a steel tube that tapers, on a flange
tower : part "Tower"
  colour : #e9ecef
  shaft : loft [section [circle 1500, top], section [circle 1000, top + (hub-height - 1200)]]
  flange : extrude [circle 2000, 400]
  pad : extrude [circle 4500, 600, reverse : true]
  top-ring : connector [[0, hub-height - 1200, 0], y]

-- ===== the nacelle: the housing at the top, which turns to face the wind
nacelle : part "Nacelle"
  colour : #dfe3e8
  housing : extrude [round-rect [2600, 2400, 600, at : [0, 1200]], 6200, on : front - 3600]
  vents : cut [rect [900, 500, at : [0, 1500]], 60, on : front - 3600, reverse : true]
  yaw-seat : connector [[0, 0, 0], y]
  shaft : connector [[0, 1200, 3100], z]

-- ===== the rotor: a hub and three blades, each lofted through four sections that
-- thin and untwist towards the tip
-- one section of a blade: an oval this wide and this thick, turned by its twist in degrees
blade-section : [chord thickness twist | poly (range 24 collect [step |
  around : step - 1 * 15
  along : chord / 2 * (radians around cos)
  across : thickness / 2 * (radians around sin)
  [along * (radians twist cos) - (across * (radians twist sin)), along * (radians twist sin) + (across * (radians twist cos)) - 800]   -- 800 forward of the hub's back, clear of the nacelle
])]
rotor : part "Rotor"
  colour : #f4f5f7
  kind : "rotor"
  spec : [diameter-metres : rotor-radius * 2, turns-a-minute : turns-a-minute round, kilowatts : power-kilowatts round]
  hub : revolve [poly [[0, 500], [1150, 500], [1150, -800], [750, -1700], [0, -2100]], on : top]
  blade : loft [section [blade-section [1300, 1300, 0], top + 900], section [blade-section [2700, 640, 16], top + 4200], section [blade-section [1700, 360, 7], top + (blade-length * 0.6)], section [blade-section [620, 130, 2], top + (blade-length + 1200)]]
  blades : circular [blade, z, 3]
  axle : connector [[0, 0, 0], z]

-- ===== checks
clear-of-ground : check ["the blade tips pass at least 20 m above the ground", ground-clearance >= 20]
quiet-tips : check ["the blade tips stay under 80 m a second", tip-speed < 80]
blade-fatigue : check ["the blade roots last twenty years of turning", analysis-needed]
footing : check ["the foundation holds in a fifty-year gust"]

-- the model's own light: a low afternoon sun
sun : light [height : 32, around : 135]

-- ===== put it together
turbine : assembly "Wind Turbine"
  tower : add tower
  planted : fixed tower
  nacelle : add nacelle
  rotor : add rotor
  yaw : hinge [tower top-ring, nacelle yaw-seat, angle : 0, min : -180, max : 180]
  spin : hinge [nacelle shaft, rotor axle, angle : 0, min : -180, max : 180]
  -- the rotor turns as fast as the wind makes it: turns a minute, six degrees a second for each
  turning : animate [spin, [time | time * turns-a-minute * 6]]
  -- play: turn it to the wind with the arrow keys; Space puts the brake on and R lets it go
  stops : counter 0
  face-left : on-key ["ArrowLeft", nudge [yaw, 10, over : 0.6]]
  face-right : on-key ["ArrowRight", nudge [yaw, -10, over : 0.6]]
  brake : on-key ["Space", [move [spin, 0, over : 2.5], sound "thud", increase stops]]
  let-go : on-key ["r", [release spin, sound "click"]]
`;

const GEARBOX = `-- A gearbox: a pinion driving a wheel three times its size, in a housing bolted
-- down with four M8 bolts. Change the tooth counts and both gears, the distance
-- between their shafts and the speed of the wheel all follow. Press play under
-- the view to run it. X runs from one shaft to the other, Y up, Z along the shafts.
tooth-size : 4             -- the module: millimetres of pitch diameter for each tooth
small-teeth : 15           -- the pinion
large-teeth : 45           -- the wheel (an odd number, so a tooth of one meets a gap of the other)
face-width : 30            -- how wide the teeth are
shaft-size : 24
input-speed : 120          -- degrees a second at the pinion

ratio : large-teeth / small-teeth
shaft-distance : tooth-size * (small-teeth + large-teeth) / 2     -- between the two shafts
output-speed : input-speed / ratio

-- the outline of a gear: four corners to a tooth, root, tip, tip, root, round the wheel
gear-outline : [teeth | poly (range (teeth * 4) collect [corner |
  tooth : corner - 1 / 4 floor
  place : corner - 1 % 4 + 1
  middle-radius : tooth-size * teeth / 2
  reach : [middle-radius - (tooth-size * 1.25), middle-radius + tooth-size, middle-radius + tooth-size, middle-radius - (tooth-size * 1.25)] @ place
  turn : [-0.28, -0.12, 0.12, 0.28] @ place + tooth * 360 / teeth
  [reach * (radians turn cos), reach * (radians turn sin)]
])]
-- a gear on its shaft, as one part
gear : [name teeth paint | part name
  colour : paint
  kind : "gear"
  spec : [teeth : teeth, tooth-size : tooth-size]
  wheel : extrude [gear-outline teeth, face-width, on : front, centred : true]
  shaft : extrude [circle (shaft-size / 2), 150, on : front, centred : true]
  key : extrude [rect [8, 7, at : [0, shaft-size / 2 + 1]], 28, on : front + 45]
  axis : connector [[0, 0, 0], z]
]
pinion : gear ["Pinion", small-teeth, #d9a441]
wheel : gear ["Wheel", large-teeth, #8fa3b5]

-- ===== the housing: a base and two side plates that carry the shafts and leave the teeth in view above them
train-middle : shaft-distance / 2 + (tooth-size * (large-teeth - small-teeth) / 4)     -- halfway along both gears together
train-length : shaft-distance + (tooth-size * large-teeth) + 80
base-low : 0 - (tooth-size * large-teeth / 2) - 35
base-west : train-middle - (train-length / 2)
base-east : train-middle + (train-length / 2)
-- one side plate: from the base up to just over the shafts, with a bore for each
side-plate : [where back | extrude [round-rect [train-length, 40 - base-low, 20, at : [train-middle, 40 + base-low / 2]] - (circle (shaft-size / 2 + 0.5)) - (circle [shaft-size / 2 + 0.5, at : [shaft-distance, 0]]), 12, on : front + where, reverse : back]]
housing : part "Housing"
  colour : #4b545e
  kind : "housing"
  near-plate : side-plate [face-width / 2 + 14, false]
  far-plate : side-plate [0 - (face-width / 2 + 14), true]
  base : block [[base-west - 40, base-low - 14, -70], [base-east + 40, base-low, 70]]
  bolt-holes : hole [grid [2, 2, base-east - base-west + 30, 100, at : [base-west + base-east / 2, 0]], 9, on : top + base-low]
  input-bearing : connector [[0, 0, 0], z]
  output-bearing : connector [[shaft-distance, 0, 0], z]
  near-west-hole : connector [[base-west - 15, base-low, 50], y]
  near-east-hole : connector [[base-east + 15, base-low, 50], y]
  far-west-hole : connector [[base-west - 15, base-low, -50], y]
  far-east-hole : connector [[base-east + 15, base-low, -50], y]
m8 : bolt [8, 25]

-- ===== checks
three-to-one : check ["the wheel turns once for three turns of the pinion", ratio = 3]
no-undercut : check ["the pinion has at least 12 teeth, so its roots are not cut away", small-teeth >= 12]
meets-a-gap : check ["the wheel has an odd number of teeth, so tooth meets gap as drawn", large-teeth % 2 = 1]
tooth-strength : check ["the teeth carry the load without bending too far", analysis-needed]

-- ===== put it together
gearbox : assembly "Gearbox"
  housing : add housing
  bolted-down : fixed housing
  pinion : add pinion
  wheel : add wheel
  input-spin : hinge [housing input-bearing, pinion axis, angle : 0, min : -180, max : 180]
  output-spin : hinge [housing output-bearing, wheel axis, angle : 0, min : -180, max : 180]
  -- the wheel is geared to the pinion: it turns the other way, slower by the ratio, however the pinion is turned
  meshed : geared [input-spin, output-spin, 0 - (1 / ratio)]
  -- and the pinion turns at the input speed (press play under the view, or drag its angle in the tree)
  drive : animate [input-spin, [time | time * input-speed]]
  -- four bolts through the base
  bolts : [add m8, add m8, add m8, add m8]
  holes : [housing near-west-hole, housing near-east-hole, housing far-west-hole, housing far-east-hole]
  bolted : range 4 collect [number | coincident [holes @ number, bolts @ number under-head]]
  -- how it comes apart: the gears lift out along their shafts, the bolts lift clear
  apart : [explode [pinion, [0, 0, 160]], explode [wheel, [0, 0, 160]]]
`;

// The best model we have: the walkthrough builds this one, section by section. Change this line when a better one comes.
const COMPOUND = `-- Site offices for a tower job: the whole of Xtrůd in one model, held to the codes that govern it.
-- Two office trailers stacked, a washroom trailer and portable toilets, a stair, a barrier-free ramp, a fence, propane,
-- and a crane setting the top office beside a live power line. It is a model, an estimate and a set of requirements
-- at once. Its schedule is TaskIAP's: each activity below installs components, Xtrůd draws TaskIAP's dates over them
-- on the Gantt (J), and a day on it shows the compound as it stands that day. The status bar says when it finishes.
-- The acts, codes and standards that govern it are written in as requirements, each with its clause: the
-- Requirements panel (R) weighs every one against the design and flags the ones it doesn't meet. It never adds a
-- washroom to make a number come out right. A person decides.
-- Try: drag tower-peak-crew, the stair's design-rise or the ramp's length, and watch the requirements move.
tower-peak-crew : 140        -- the most workers the tower job puts on site in a shift, from its own plan
job-months : 18              -- how long the compound stays
office-x : 6000              -- where the office stack stands on the pad, west to east
office-z : 4000              -- and north to south
office-length : 12200        -- a 40-foot office trailer
office-width : 3660
office-height : 3050
blocking : 900               -- the office stack stands on cribbing this high
washroom-trailers : 1
toilets-each : 4             -- in each washroom trailer
portable-toilets : 4
first-aiders : 1             -- workers trained in first aid on each shift
upper-exits : 1
design-rise : 200            -- the most each step of the stair may rise, as drawn: try 180
going : 280                  -- each tread's run
guard-height : 1000          -- the landing's guard: the top of the rail above the deck
ramp-length : 12000          -- the barrier-free ramp up to the lower office
door-width : 914             -- a 36-inch door
fence-height : 1830          -- 6-foot hoarding round the compound

-- ---- the rules as code: the acts' and codes' own tables, written once in Sprout, so what leans on them moves with the design
-- Clauses are quoted as a planner would; check each against the edition in force before relying on it.
-- O. Reg. 213/91 s.29.1 (as amended by O. Reg. 61/23, in force 01JUL2023): one toilet for each 15 workers or fewer
toilets-for : [workers | workers / 15 ceil]
-- Reg. 1101: a worker trained in first aid on each shift once there are more than five
first-aiders-for : [workers | workers > 5 [1] else [0]]
-- OBC Table 3.1.17.1: an office's occupant load, one person for each 9.3 m² of floor
occupants-of : [area | area / 9.3 floor]
-- OBC 3.4.2.1: one exit will do for a small office floor (200 m² or less, with a short travel distance); more takes two
exits-for : [area | area > 200 [2] else [1]]

-- ---- what follows: the sizes worked out from the numbers above, so changing one moves the rest
upper-base : blocking + office-height                  -- where the upper office sits, on the lower one's roof
upper-floor : upper-base + 200                         -- its floor, above the pad
steps : upper-floor / design-rise ceil
rise : upper-floor / steps
stair-run : steps - 1 * going
landing : 1500
ramp-rise : blocking + 200                             -- up to the lower office's floor
ramp-slope : ramp-length / ramp-rise                   -- one in this
door-clear : door-width - 64                           -- the clear opening, less the stops and the leaf
door-x : office-x + office-length - 1000 - door-width  -- both office doors, one above the other
office-area : office-length * office-width / 1000000

-- ---- what things cost: rentals by the month for as long as the compound stays, the rest supplied and installed
money : currency "$"
rent-office : 1150 * job-months
rent-washroom : 2400 * job-months
rent-portable : 220 * job-months
site-calendar : calendar [[2027-04-02, 2027-05-24]]
site-crew : crew-rate ["site crew", 78, low : 72, high : 88, source : "local agreement 2027", limit : 10]
riggers : crew-rate ["riggers", 115, low : 105, high : 130, source : "local agreement 2027", limit : 6]
carpenters : crew-rate ["carpenters", 92, low : 85, high : 102, source : "local agreement 2027", limit : 6]
electricians : crew-rate ["electricians", 118, low : 110, high : 128, source : "local agreement 2027", limit : 4]

-- ===== the pad: 300 mm of compacted gravel, the ground everything stands on
pad : part "Gravel Pad"
  colour : #b9b2a4
  kind : "gravel slab on grade"
  price : per-square-metre [28, thickness : 300, low : 22, high : 40, source : "historical"]
  bed : block [[0, -300, 1000], [31000, 0, 27000]]
  origin : connector [[0, 0, 0], y]

-- ===== a site trailer: one recipe, three trailers. Walls, a floor and a roof; windows in a row, a door, a hitch
site-trailer : [name paint long wide high panes what rent | part name
  colour : paint
  kind : what
  price : per-piece [rent, source : "rental quote, for the job's months"]
  spec : [length : long, width : wide, occupants : occupants-of (long * wide / 1000000)]
  sides : walls [[0, 0, 0], [long, high, wide], 100]
  deck : block [[0, 0, 0], [long, 200, wide]]
  lid : block [[-60, high - 150, -60], [long + 60, high, wide + 60]]
  pane : cut [rect [1400, 900, at : [1300, 1650]], 140, on : front + wide]
  panes-all : pattern [pane, x, panes, long - 4200 / (panes - 1 max 1)]
  doorway : cut [rect [door-width, 2100, at : [long - 1000 - (door-width / 2), 1250]], 140, on : front + wide]
  corners : fillet ["|Y", 40]
  hitch : extrude [poly [[0, 0 - (wide / 2 - 700)], [-1500, 0 - (wide / 2)], [0, 0 - (wide / 2 + 700)]], 120, on : top + 200]
  door-hinge : connector [[long - 1000 - door-width, 200, wide], y]
  base : connector [[0, 0, 0], y]
]
lower-office : site-trailer ["Lower Office", #e9e5db, office-length, office-width, office-height, 4, "site office", rent-office]
upper-office : site-trailer ["Upper Office", #dfe6ea, office-length, office-width, office-height, 4, "site office", rent-office]
washroom-trailer : site-trailer ["Washroom Trailer", #cfe3e8, 6100, 2440, 2900, 2, "washroom trailer", rent-washroom]

-- a door for each trailer: lever handles and a closer, so anyone can open it
door : part "Trailer Door"
  colour : #2f4f6f
  kind : "door"
  price : per-piece [1150, source : "barrier-free hardware upgrade"]
  leaf : block [[0, 0, 0], [door-width, 2090, 45]]
  handle : block [[door-width - 120, 950, 45], [door-width - 80, 1100, 95]]
  hinge-side : connector [[0, 0, 0], y]

-- the cribbing under the office stack: a grid of timber cribs
cribbing : part "Cribbing"
  colour : #8a6b4a
  kind : "foundation pad"
  price : per-piece [65, count : 12, source : "historical"]
  crib : block [[office-x + 300, 0, office-z + 300], [office-x + 900, blocking, office-z + 900]]
  cribs : pattern [crib, x, 6, office-length - 1200 / 5, second-direction : z, second-count : 2, second-spacing : office-width - 1200]
  origin : connector [[0, 0, 0], y]

-- ===== washrooms: portable toilets in a row beside the washroom trailer
portable : part "Portable Toilet"
  colour : #3d8b5a
  kind : "toilet"
  price : per-piece [rent-portable, source : "rental quote, serviced weekly"]
  body : extrude [rect [1150, 1150, at : [575, -575]], 2250]
  taper : draft [2]
  vent : extrude [circle [50, at : [900, -900]], 400, on : top + 2250]
  base : connector [[0, 0, 0], y]

-- ===== the stair up to the upper office: as many steps as the design rise allows, a landing at the door, and its guard
stair-x : office-x + office-length + 200               -- where the flight leaves the landing, going east
landing-south : office-z + office-width + landing
stairs : part "Stair and Landing"
  colour : #8d97a1
  kind : "stair"
  price : per-piece [14500, low : 12000, high : 18000, source : "fabricator budget"]
  deck : block [[door-x - 400, upper-floor - 150, office-z + office-width], [stair-x, upper-floor, landing-south]]
  treads : range (steps - 1) collect [k | block [[stair-x + (k - 1 * going), upper-floor - (k * rise) - 40, office-z + office-width + 100], [stair-x + (k * going), upper-floor - (k * rise), landing-south - 100]]]
  stringers : [office-z + office-width + 160, landing-south - 40] collect [z | extrude [poly [[stair-x, upper-floor - rise - 40], [stair-x + stair-run, 0], [stair-x + stair-run - 300, 0], [stair-x, upper-floor - rise - 300]], 60, on : front + z]]
  -- the guard on the landing's open side: posts, a top rail at guard-height, a middle rail
  post : block [[door-x - 400, upper-floor, landing-south - 60], [door-x - 340, upper-floor + guard-height, landing-south]]
  posts : pattern [post, x, 4, stair-x - door-x + 340 / 3]
  top-rail : block [[door-x - 400, upper-floor + guard-height - 50, landing-south - 60], [stair-x, upper-floor + guard-height, landing-south]]
  mid-rail : block [[door-x - 400, upper-floor + (guard-height / 2) - 25, landing-south - 60], [stair-x, upper-floor + (guard-height / 2) + 25, landing-south]]
  -- the handrail down the flight, swept along its slope
  handrail : sweep [circle 20, [[stair-x, upper-floor + 900, landing-south - 80], [stair-x + stair-run, rise + 900, landing-south - 80]]]
  legs : [door-x - 400, stair-x - 120] collect [x | block [[x, 0, landing-south - 120], [x + 120, upper-floor - 150, landing-south]]]
  origin : connector [[0, 0, 0], y]

-- ===== the barrier-free ramp up to the lower office: its slope is what its length makes it
ramp-top : door-x - 400
ramp : part "Ramp"
  colour : #a9a397
  kind : "ramp slab"
  price : per-piece [16800, low : 14000, high : 21000, source : "fabricator budget"]
  platform : block [[ramp-top, 0, office-z + office-width], [door-x + door-width + 600, ramp-rise, office-z + office-width + 1700]]
  slope : extrude [poly [[ramp-top - ramp-length, 0], [ramp-top, ramp-rise], [ramp-top, 0]], 1500, on : front + (office-z + office-width + 850), centred : true]
  rails : [office-z + office-width + 60, office-z + office-width + 1640] collect [z | sweep [circle 20, [[ramp-top - ramp-length, 900, z], [ramp-top, ramp-rise + 900, z], [door-x + door-width + 600, ramp-rise + 900, z]]]]
  origin : connector [[0, 0, 0], y]

-- ===== the hoarding: round the compound, with a gate wide enough for a float
fence-west : 500
fence-east : 30500
fence-north : 1500
fence-south : 26500
gate-x : 20000
gate-width : 6000
fence : part "Hoarding"
  colour : #d7c9a3
  kind : "fence"
  price : per-piece [165, count : (fence-east - fence-west * 2) + (fence-south - fence-north * 2) / 2400 ceil, source : "historical"]
  north-run : block [[fence-west, 0, fence-north], [fence-east, fence-height, fence-north + 40]]
  west-run : block [[fence-west, 0, fence-north], [fence-west + 40, fence-height, fence-south]]
  east-run : block [[fence-east - 40, 0, fence-north], [fence-east, fence-height, fence-south]]
  south-runs : [[fence-west, gate-x], [gate-x + gate-width, fence-east]] collect [[a, b] | block [[a, 0, fence-south - 40], [b, fence-height, fence-south]]]
  gate-hinge : connector [[gate-x, 0, fence-south - 20], y]
  origin : connector [[0, 0, 0], y]
gate : part "Gate"
  colour : #c0ad7e
  kind : "gate"
  price : per-piece [2400, source : "supplier"]
  frame : block [[0, 0, -20], [gate-width, fence-height, 20]]
  brace : sweep [circle 30, [[100, 100, 0], [gate-width - 100, fence-height - 100, 0]]]
  hinge-side : connector [[0, 0, 0], y]

-- ===== propane and extinguishers: a tank for the heaters, and an extinguisher at each trailer
tank : part "Propane Tank"
  colour : #e4e6e8
  kind : "tank"
  tag : "PT-1"
  price : per-piece [95 * job-months, source : "supplier, by the month"]
  body : revolve [poly [[0, 0], [380, 0], [380, 1100], [300, 1260], [0, 1310]]]
  lug : block [[300, 1150, -25], [420, 1300, 25]]
  lugs : circular [lug, y, 3]
  base : connector [[0, 0, 0], y]
extinguisher : part "Fire Extinguisher"
  colour : #d0302c
  kind : "fire extinguisher"
  price : per-piece [140, source : "supplier"]
  body : revolve [poly [[0, 0], [90, 0], [90, 480], [60, 540], [0, 560]]]
  base : connector [[0, 0, 0], y]

-- ===== the live overhead line along the north edge: the utility's, drawn so the crane can be kept clear of it
line-z : -3000
line-height : 9000
power-line : part "Overhead Power Line"
  colour : #4a4f55
  kind : "overhead power line"
  price : per-piece [0, source : "the utility's line: shown for the clearance, not bought"]
  pole : extrude [circle [180, at : [-2000, 0 - line-z]], line-height + 1500]
  poles : pattern [pole, x, 2, 34000]
  arm : block [[-2600, line-height + 1000, line-z - 1000], [-1400, line-height + 1150, line-z + 1000]]
  arms : pattern [arm, x, 2, 34000]
  phase : extrude [circle [45, at : [0 - line-z + 700, line-height + 1150]], 34000, on : side + 15000, centred : true]
  phases : pattern [phase, z, 3, 700]
  origin : connector [[0, 0, 0], y]

-- ===== the crane that sets the upper office: a carrier on outriggers, a turntable, and a boom that luffs on a hinge
boom-length : 24000
crane-x : office-x + (office-length / 2)
crane-z : 22000
luff : 48                    -- the boom's angle above level, in degrees
limit-luff : 32              -- the limiter's setting: no lower than this
crane : part "Mobile Crane"
  colour : #e0a526
  kind : "mobile crane"
  price : per-piece [7400, low : 6200, high : 9800, source : "two days, 60 t, with operator"]
  carrier : block [[-6000, 600, -1300], [6000, 2100, 1300]]
  cab : block [[4200, 2100, -1300], [6000, 3400, -200]]
  wheel : extrude [circle [550, at : [-4500, 550]], 500, on : front + 1300]
  wheels : pattern [wheel, x, 4, 2800]
  far-wheels : mirror [wheels, across : front]
  outrigger : block [[-5300, 0, 1300], [-4900, 900, 3400]]
  outriggers : pattern [outrigger, x, 2, 10000]
  other-side : mirror [outriggers, across : front]
  turntable : extrude [circle 1400, 600, on : top + 2100]
  pivot : connector [[0, 2700, 0], x]
  base : connector [[0, 0, 0], y]
boom : part "Crane Boom"
  colour : #f0b43a
  kind : "crane boom"
  price : per-piece [0, source : "in the crane's price"]
  body : loft [section [rect [1400, 1100], top], section [rect [700, 600], top + boom-length]]
  tip : block [[-250, boom-length, -250], [250, boom-length + 500, 250]]
  foot : connector [[0, 0, 0], x]

-- ===== put it together: the pad grounded, the trailers set out on it, the doors and the gate hinged, the boom on its pivot
compound : assembly "Site Offices"
  ground-pad : add pad
  grounded : fixed ground-pad
  cribs : add cribbing
  lower : add lower-office
  upper : add upper-office
  washrooms : range washroom-trailers collect [i | add washroom-trailer]
  portables : range portable-toilets collect [i | add portable]
  stair : add stairs
  ramps : add ramp
  fencing : add fence
  line : add power-line
  propane : add tank
  extinguishers : range 3 collect [i | add extinguisher]
  in-place : [cribs, stair, ramps, fencing, line] collect [piece | coincident [ground-pad origin, piece origin]]
  lower-set : set-out [lower, [office-x, blocking, office-z]]
  upper-set : set-out [upper, [office-x, upper-base, office-z]]
  washrooms-set : range washroom-trailers collect [i | set-out [washrooms @ i, [office-x + 2000 + (i - 1 * 7600), 0, landing-south + 4000]]]
  portables-set : range portable-toilets collect [i | set-out [portables @ i, [office-x + 2000 + (washroom-trailers * 7600) + (i - 1 * 1400), 0, landing-south + 4000]]]
  propane-set : set-out [propane, [office-x - 5000, 0, office-z + 1200]]
  extinguisher-places : [[ramp-top - 400, office-z + office-width + 2200], [stair-x + stair-run + 600, office-z + office-width + 400], [office-x + 8400, landing-south + 4000]]
  extinguishers-set : range 3 collect [i | set-out [extinguishers @ i, [(extinguisher-places @ i) @ 1, 0, (extinguisher-places @ i) @ 2]]]
  -- the doors on their hinges, and the gate on its post
  lower-door : add door
  upper-door : add door
  washroom-doors : range washroom-trailers collect [i | add door]
  lower-swing : hinge [lower door-hinge, lower-door hinge-side, angle : 0, min : -100, max : 0]
  upper-swing : hinge [upper door-hinge, upper-door hinge-side, angle : 0, min : -100, max : 0]
  washroom-swings : range washroom-trailers collect [i | hinge [(washrooms @ i) door-hinge, (washroom-doors @ i) hinge-side, angle : 0, min : -100, max : 0]]
  gates : add gate
  gate-swing : hinge [fencing gate-hinge, gates hinge-side, angle : 0, min : -95, max : 0]
  -- the crane where the lift plan puts it, its boom luffing on the turntable's pivot
  cranes : add crane
  crane-set : set-out [cranes, [crane-x, 0, crane-z]]
  booms : add boom
  boom-luff : hinge [cranes pivot, booms foot, angle : luff - 90, min : -85, max : 0]

  -- ---- play it: press P, click a door or the gate, drive the boom with the arrow keys, and watch its clearance (R)
  -- Space lets the lift run on by itself. Every door opened is counted, and three ring the bell.
  opened : counter 0
  door-clicks : [[lower-door, lower-swing], [upper-door, upper-swing], [gates, gate-swing]] collect [[d, swing] | on-click [d, [toggle [swing, 0, -90, over : 0.8], sound "click", increase opened]]]
  boom-down : on-key ["ArrowDown", nudge [boom-luff, -3]]
  boom-up : on-key ["ArrowUp", nudge [boom-luff, 3]]
  boom-free : on-key [" ", release boom-luff]
  welcome : when [[now | now opened >= 3], sound "bell"]
  -- the crane's own limiter: below this much luff the boom is near the line, and it beeps (requirement-105 says by how much)
  limiter : when [[now | now boom-luff < (limit-luff - 90)], sound "beep"]
  -- the lift, in fourteen seconds: the boom comes down over the office, too far towards the line, and back up
  the-lift : animate [boom-luff, keyframes [[0, luff - 90], [4, luff - 90], [8, -70], [10, -70], [14, luff - 90]]]
  -- how it comes apart: the upper office lifts off, the stair steps out, the boom swings clear
  apart : [explode [upper, [0, 5000, 0]], explode [upper-door, [0, 5000, 0]], explode [stair, [5000, 0, 0]], explode [booms, [0, 4000, 0]]]

  -- ===== the plan: the permit, locates and deliveries first, then the work, each activity's place set by what it
  -- waits for (CPM, here; TaskIAP's dates are drawn over it), done by crews paid by the hour for the days they take, ending when the compound opens.
  -- This is the work's logic; TaskIAP keeps the dates and Xtrůd draws them over it. What the crews cost, the people on
  -- site that first aid is counted against, and who owns each piece of work all come from it.
  site-permit : permit ["temporary building permit for the stacked offices", 2027-03-26, passed : true]
  locates : access ["utility locates, and the hydro line marked", 2027-03-31, passed : true]
  trailers-here : procurement-package ["the three trailers delivered", 2027-04-16]
  crane-booked : procurement-package ["a 60-tonne crane, its lift plan signed", 2027-04-20]
  survey : activity ["Compound", 2, after : [site-permit, locates], crew : "site crew", crew-size : 3, owner : "site super"]
  pad-works : activity ["Compound", 6, after : [survey], installs : [ground-pad], crew : "site crew", crew-size : 6, fastest : 4, slowest : 10, owner : "site super"]
  cribs-set : activity ["Offices", 2, after : [pad-works], installs : [cribs], crew : "site crew", crew-size : 4, owner : "site super"]
  fence-up : activity ["Compound", 4, after : [pad-works], installs : [fencing, gates], crew : "site crew", crew-size : 4, owner : "site super"]
  set-lower : activity ["Offices", 1, after : [cribs-set, trailers-here, crane-booked], installs : [lower, lower-door, cranes, booms], crew : "riggers", crew-size : 5, owner : "lift supervisor"]
  set-upper : activity ["Offices", 1, after : [set-lower], installs : [upper, upper-door], crew : "riggers", crew-size : 5, fastest : 1, slowest : 3, owner : "lift supervisor"]
  washrooms-in : activity ["Washrooms", 2, after : [pad-works, trailers-here], installs : washrooms .. washroom-doors .. portables, crew : "site crew", crew-size : 3, owner : "site super"]
  stair-and-ramp : activity ["Offices", 5, after : [set-upper], installs : [stair, ramps], crew : "carpenters", crew-size : 4, fastest : 4, slowest : 8, owner : "carpentry foreman"]
  power-up : activity ["Services", 4, after : [set-upper, washrooms-in], installs : [line, propane] .. extinguishers, crew : "electricians", crew-size : 2, owner : "electrical foreman"]
  inspected : milestone ["Compound", after : [stair-and-ramp, power-up, fence-up], due : 2027-05-21, owner : "site super"]
  compound-open : milestone ["Compound", after : [inspected], due : 2027-05-28, owner : "project manager"]
  spring-rain : driver ["spring rain on the earthworks", stretch : [1, 1.1, 1.4], on : [pad-works, fence-up]]
  late-trailers : risk ["the trailers come late", chance : 0.3, cost : [4000, 12000], days : [3, 10], on : set-lower, owner : "procurement lead", cause : "one rental yard, a busy spring", effect : "the crane waits, and the job opens without offices", mitigation : mitigate ["a second yard on standby", 0.1, cost : [2000, 6000], days : [1, 4], spend : 1500]]
  wind-hold : risk ["wind stops the lift", chance : 0.25, cost : [3000, 7400], days : [1, 3], on : set-upper, owner : "lift supervisor", status : "watch"]
  ok-landing : approve-clash [stair, upper, "the landing bears on the trailer's frame, by design"]

  -- ===== requirements: what the compound must meet and where each comes from, starting with the four needs they serve
  -- Every requirement after traces to one of them (from), and a need is met only when all beneath it are.
  need-safe : requirement ["need-1", "everyone on site goes home safe", source : "project charter", verify : "review"]
  need-reach : requirement ["need-2", "anyone can reach and use the offices", source : "project charter", verify : "review"]
  need-stand : requirement ["need-3", "the offices stand up, and people can get out", source : "project charter", verify : "review"]
  need-apart : requirement ["need-4", "a secure compound that keeps its hazards apart", source : "project charter", verify : "review"]

  -- ---- the Occupational Health and Safety Act: toilets and first aid. The toilets follow the tower's crew, not this plan's.
  r-toilets : requirement ["requirement-101", "toilets for the tower's peak crew", source : "OHSA, O. Reg. 213/91 s.29.1", need : toilets-for tower-peak-crew, have : washroom-trailers * toilets-each + portable-toilets, unit : "toilets", applies : washrooms .. portables, from : "need-1", note : "one for each 15 workers or fewer; where five or more are needed, at least one for women only (s.29.1)"]
  r-first-aid : requirement ["requirement-102", "a worker trained in first aid on each shift", source : "WSIA, Reg. 1101 s.9", need : first-aiders-for, basis : peak-workers, have : first-aiders, unit : "trained", from : "need-1", note : "its basis is the busiest day of this plan's crews"]
  -- the 2023 washroom amendments: a women-only facility once five or more toilets are needed, a clean-up facility with
  -- each single toilet, menstrual products on a job of 20 or more for three months or more
  r-women : requirement ["requirement-107", "a women-only washroom facility", source : "OHSA, O. Reg. 213/91 s.29.1 (O. Reg. 61/23)", verify : "inspection", passed : analysis-needed, applies : washrooms, from : "need-1", note : "needed where five or more toilets are; designate one, with its own lock and sign"]
  r-hand-wash : requirement ["requirement-108", "a clean-up facility with each portable toilet", source : "OHSA, O. Reg. 213/91 s.29.2", verify : "inspection", passed : true, applies : portables, from : "need-1", note : "the portables come with hand-wash"]
  r-products : requirement ["requirement-109", "menstrual products in the washrooms", source : "OHSA, O. Reg. 213/91 s.28.1", verify : "inspection", passed : true, applies : washrooms, from : "need-1", note : "stocked under the servicing standing offer"]
  r-guard-low : requirement ["requirement-103", "guardrail on the landing at least 0.9 m high", source : "OHSA, O. Reg. 213/91 s.26.3", need : 900, have : guard-height, unit : "mm", applies : [stair], from : "need-1"]
  r-guard-high : requirement ["requirement-104", "and no higher than 1.1 m", source : "OHSA, O. Reg. 213/91 s.26.3", need : 1100, have : guard-height, at-most : true, unit : "mm", applies : [stair], from : "need-1"]
  r-line : requirement ["requirement-105", "the crane 3 m clear of the live line (750 V to 150 kV)", source : "OHSA, O. Reg. 213/91 s.188", need : 3000, have : gap-between [booms, line], unit : "mm", applies : [booms], from : "need-1", note : "measured as the joints stand: play the lift, or drive the boom down with the arrow keys"]

  -- ---- the Building Code: the stair, the guard, the exits, the wind and the ground
  r-rise : requirement ["requirement-201", "stair risers no higher than 180 mm", source : "OBC 3.4.6.8", need : 180, have : rise, at-most : true, unit : "mm", applies : [stair], from : "need-3"]
  r-going : requirement ["requirement-202", "treads at least 280 mm deep", source : "OBC 3.4.6.8", need : 280, have : going, unit : "mm", applies : [stair], from : "need-3"]
  r-guard : requirement ["requirement-203", "an exterior guard at least 1070 mm high over a drop of 1.8 m", source : "OBC 3.3.1.18", need : (upper-floor > 1800 [1070] else [900]), have : guard-height, unit : "mm", applies : [stair], from : "need-3", note : "stricter than the 0.9 to 1.1 m of O. Reg. 213/91: met by one, not the other, so the stricter governs"]
  r-exits : requirement ["requirement-204", "exits from the upper office", source : "OBC 3.4.2.1", need : exits-for, basis : plan-area [upper], have : upper-exits, unit : "exits", applies : [upper], from : "need-3"]
  r-wind : requirement ["requirement-205", "the stacked offices tied down for the site's wind", source : "OBC 4.1.7", verify : "analysis", passed : analysis-needed, applies : [upper, lower], from : "need-3"]
  r-bearing : requirement ["requirement-206", "the pad carries the cribs: 75 kPa allowable bearing", source : "geotechnical report GR-02", verify : "test", applies : [ground-pad], from : "need-3"]

  -- ---- accessibility: the ramp, the doors, and the stall
  r-ramp : requirement ["requirement-301", "the ramp no steeper than 1 in 15", source : "AODA, O. Reg. 191/11 s.80.24", need : 15, have : ramp-slope, unit : "(1 in)", applies : [ramps], from : "need-2"]
  r-door : requirement ["requirement-302", "doors at least 850 mm clear", source : "OBC 3.8.3.3", need : 850, have : door-clear, unit : "mm", applies : [lower-door, upper-door], from : "need-2"]
  r-stall : requirement ["requirement-303", "a barrier-free stall in the washroom trailer", source : "OBC 3.8.2.3", verify : "inspection", passed : true, applies : washrooms, from : "need-2"]

  -- ---- fire and the owner's standard: extinguishers, spacing, propane, hoarding, the fire plan and the panel
  r-extinguish : requirement ["requirement-401", "a fire extinguisher at each trailer", source : "Ontario Fire Code 5.6", need : count-of ([lower, upper] .. washrooms), have : count-of extinguishers, unit : "extinguishers", applies : extinguishers, from : "need-4"]
  r-apart : requirement ["requirement-402", "3 m between trailers not joined by a fire separation", source : "owner's site standard SS-04", need : 3000, have : gap-between [washrooms, [lower, upper]], unit : "mm", applies : washrooms, from : "need-4"]
  r-propane : requirement ["requirement-403", "propane 3 m from any trailer", source : "owner's site standard SS-04, after CSA B149.1", need : 3000, have : gap-between [propane, [lower, upper] .. washrooms], unit : "mm", applies : [propane], from : "need-4"]
  r-fence : requirement ["requirement-404", "hoarding 1.8 m high round the compound", source : "owner's site standard SS-04", need : 1800, have : fence-height, unit : "mm", applies : [fencing], from : "need-4"]
  r-fire-plan : requirement ["requirement-405", "a fire safety plan posted, with the muster point", source : "Ontario Fire Code 5.6", verify : "inspection", passed : true, from : "need-4"]
  r-panel : requirement ["requirement-406", "1 m of working space in front of the electrical panel", source : "OESC Rule 2-308", verify : "inspection", applies : [lower], from : "need-4"]

-- ===== where it is: on the Earth, on its lot with a 3 m setback, its storeys, and the sun over it
location : anchor [43.6455, -79.3950]
lot : site-boundary [[[43.645572, -79.395075], [43.645572, -79.394552], [43.645212, -79.394552], [43.645212, -79.395075]], setback : 3000]
ground : storey ["Ground", 0]
upper-storey : storey ["Upper office", upper-base]
sun : light [height : 55, around : 35]
view-lift : viewpoint ["The lift beside the line", [12000, 9000, 4000], [-14000, 16000, 38000], size : 40000, note : "the boom's clearance to the line is requirement-105"]
view-stair : viewpoint ["The stair, the guard and the ramp", [office-x + office-length, 2500, office-z + office-width], [office-x + office-length + 16000, 9000, office-z + 22000], size : 16000, note : "requirement-201, requirement-203 and requirement-301 are about what you see here"]

-- ===== what is not drawn: allowances for delivery, services and furnishing, then the markups
delivery : allowance ["delivery, set-up, levelling and tie-downs for three trailers", 9500, low : 8000, high : 13000, source : "rental quote"]
services : allowance ["temporary power, water, and holding-tank pump-outs", 2400 * job-months, low : 2000 * job-months, high : 3000 * job-months, source : "historical"]
furnishing : allowance ["desks, the first-aid station, signage and the PPE board", 11000, source : "judgment"]
contingency : markup ["contingency", 10, low : 5, high : 15]
fee : markup ["contractor's fee", 8]

-- ===== who decides: approval limits, the decision on the layout, and an action for every requirement not met
super : authority ["site super", 25000, above : "project manager"]
lift : authority ["lift supervisor", 40000, above : "project manager"]
carpentry : authority ["carpentry foreman", 25000, above : "site super"]
electrical : authority ["electrical foreman", 15000, above : "site super"]
procurement : authority ["procurement lead", 50000, above : "project manager"]
pm : authority ["project manager", 250000, above : "sponsor"]
sponsor : authority ["sponsor", 2000000]
concept-ok : decision ["Concept", "go", by : "sponsor", on : 2027-02-15, why : "offices on site from the first pour"]
layout-ok : decision ["Design", "go", by : "project manager", on : 2027-03-12, why : "the stack keeps the north half of the pad free for laydown"]
fix-rise : action-item ["requirement-201: redesign the stair for a 180 mm rise, or explain why not", owner : "carpentry foreman", due : 2027-04-09]
fix-guard : action-item ["requirement-203: raise the landing's guard to 1070 mm", owner : "carpentry foreman", due : 2027-04-09]
fix-ramp : action-item ["requirement-301: lengthen the ramp or add a lift: it needs 16.5 m at 1 in 15", owner : "project manager", due : 2027-04-16]
fix-toilets : action-item ["requirement-101: two more toilets for the peak, or confirm the tower's crew", owner : "site super", due : 2027-04-23]
`;

export const FEATURED = "compound";

// A construction worker, the person Walk shows from behind (walk.js builds it once and swings its limbs at the joints)
const WORKER = `-- A construction worker: a CSA-style hard hat with a brim, a high-visibility vest with reflective stripes, a work
-- shirt and pants, safety boots, work gloves and safety glasses. Walk uses this model for the person you see from
-- behind, so the legs and arms are parts of their own that swing at the hips and shoulders. Press play under the
-- view and the worker walks on the spot.
-- The worker faces the front: X runs across (the worker's left is +X), Y up, Z forward; sizes in mm. Every size
-- comes from height, so drag it and the whole person follows.
height : 1750
hip-height : height * 0.52             -- the hip joints, where the legs swing
knee-height : height * 0.28
ankle-height : height * 0.085          -- the tops of the boots
waist-height : height * 0.6
shoulder-height : height * 0.81        -- the shoulder joints, where the arms swing
neck-height : height * 0.83            -- the tops of the shoulders
wrist-height : height * 0.475
torso-width : height * 0.21
torso-depth : height * 0.13
hip-apart : height * 0.055             -- each hip joint, out from the middle
arm-radius : height * 0.026
shoulder-apart : torso-width / 2 + arm-radius + 2     -- each shoulder joint
head-radius : height * 0.046           -- half the head's width
head-tall : height * 0.066             -- half the head's height, chin to crown
head-middle : height - head-tall
eye-height : head-middle + (height * 0.004)
vest-thickness : height * 0.008
stripe-width : height * 0.028

-- a rounded end: an upright ellipsoid this wide and this tall either side of a height, or with top-only just its upper
-- half (a dome), lofted through seven twenty-sided rings so that it stays light to draw as the person in Walk
rounded-end : [wide tall at top-only : false |
  start : top-only [0] else [-80]
  loft (range 7 collect [step |
    turn : step - 1 * (80 - start / 6) + start
    section [polygon [20, wide * (radians turn cos)], top + (tall * (radians turn sin) + at)]
  ])
]
-- the body's outline seen from above, grown outward by so much: the shirt, and the vest and stripes over it
body-outline : [grow | round-rect [torso-width + (2 * grow), torso-depth + (2 * grow), torso-depth * 0.4 + grow]]

-- ===== the body: a work shirt over the chest and shoulders, work pants at the hips, and the head
torso : part "Work Shirt"
  colour : #34506f
  chest : extrude [body-outline 0, neck-height - waist-height + 40, on : top + (waist-height - 40)]
  left-shoulder : connector [[shoulder-apart, shoulder-height, 0], x]
  right-shoulder : connector [[0 - shoulder-apart, shoulder-height, 0], x]

pants : part "Work Pants"
  colour : #3e4248
  seat : extrude [body-outline -5, waist-height - hip-height + 90, on : top + (hip-height - 90)]
  left-hip : connector [[hip-apart, hip-height, 0], x]
  right-hip : connector [[0 - hip-apart, hip-height, 0], x]

head : part "Head"
  colour : #b98563
  neck : extrude [polygon [20, height * 0.03], head-middle - neck-height + 20, on : top + (neck-height - 20)]
  skull : rounded-end [head-radius, head-tall, head-middle]
  nose : block [[-12, eye-height - 45, head-radius - 12], [12, eye-height - 5, head-radius + 14]]
  ears : extrude [polygon [12, height * 0.014, at : [0, eye-height - 10]], 2 * head-radius + 14, on : side - (head-radius + 7)]

-- ===== what keeps the worker safe: the hard hat (a shell clear of the head on its suspension, a brim all round
-- that is deeper at the front, and a ridge over the top), safety glasses, and a vest that is seen
hat-radius : head-radius + (height * 0.012)
hat-base : eye-height + (height * 0.028)
hat-rise : height * 0.06
hard-hat : part "Hard Hat"
  colour : #f3c316
  shell : rounded-end [hat-radius, hat-rise, hat-base, top-only : true]
  brim : extrude [polygon [24, hat-radius + (height * 0.01)] + (polygon [24, hat-radius, at : [0, 0 - (height * 0.035)]]), height * 0.006, on : top + hat-base]
  ridge : extrude [slot [hat-radius * 1.2, height * 0.018, at : [0, hat-base + hat-rise - 8]], height * 0.014, on : side, centred : true]

safety-glasses : part "Safety Glasses"
  colour : #2b3138
  lenses : block [[6 - head-radius, eye-height - 20, head-radius - 22], [head-radius - 6, eye-height + 16, head-radius + 8]]
  arms : block [[-4 - head-radius, eye-height - 2, -10], [head-radius + 4, eye-height + 8, head-radius - 10]]

vest-bottom : height * 0.55
vest-top : neck-height + vest-thickness
vest-front : torso-depth / 2 + vest-thickness
hi-vis-vest : part "High-Visibility Vest"
  colour : #ff6b1a
  body : extrude [body-outline vest-thickness, vest-top - vest-bottom, on : top + vest-bottom]
  hollow : cut [body-outline 0, neck-height - vest-bottom, on : top + neck-height]
  neck-hole : cut [polygon [20, height * 0.05], on : top + vest-top]
  v-neck : cut [poly [[0 - (height * 0.045), vest-top + 1], [height * 0.045, vest-top + 1], [0, vest-top - (height * 0.12)]], torso-depth / 2, on : front + torso-depth]

-- two bands round the vest, and two straps up the front, over the shoulders and down the back
band : [low | extrude [body-outline (vest-thickness + 3) - (body-outline (vest-thickness - 1)), stripe-width, on : top + low]]
strap-x : height * 0.06
reflective-stripes : part "Reflective Stripes"
  colour : #dfe4ea
  low-band : band (height * 0.6)
  high-band : band (height * 0.69)
  front-strap : block [[strap-x - (stripe-width / 2), height * 0.6, vest-front - 1], [strap-x + (stripe-width / 2), vest-top, vest-front + 3]]
  over-strap : block [[strap-x - (stripe-width / 2), vest-top - 1, -3 - vest-front], [strap-x + (stripe-width / 2), vest-top + 3, vest-front + 3]]
  back-strap : block [[strap-x - (stripe-width / 2), height * 0.6, -3 - vest-front], [strap-x + (stripe-width / 2), vest-top, 1 - vest-front]]
  straps : mirror [[front-strap, over-strap, back-strap], across : side]

-- ===== the limbs, each made at one side (1 is the worker's left, -1 the right) and swinging on its joint
leg : [name side |
  part name
    colour : #3e4248
    thigh : extrude [polygon [16, height * 0.05], hip-height - knee-height, on : top + knee-height]
    shin : extrude [polygon [16, height * 0.04], knee-height - ankle-height + 20, on : top + (ankle-height - 20)]
    to-side : move-body [side * hip-apart, 0, 0]
    hip : connector [[side * hip-apart, hip-height, 0], x]
    ankle : connector [[side * hip-apart, ankle-height, 0], y]
]
left-leg : leg ["Left Leg", 1]
right-leg : leg ["Right Leg", -1]

-- safety boots: a shaft to above the ankle and a foot with a long toe
boot : [name side |
  part name
    colour : #6b4426
    shaft : extrude [polygon [16, height * 0.043], ankle-height + 10]
    foot : extrude [round-rect [height * 0.068, height * 0.165, height * 0.03, at : [0, 0 - (height * 0.035)]], height * 0.05]
    to-side : move-body [side * hip-apart, 0, 0]
    ankle : connector [[side * hip-apart, ankle-height, 0], y]
]
left-boot : boot ["Left Boot", 1]
right-boot : boot ["Right Boot", -1]

arm : [name side |
  part name
    colour : #34506f
    shoulder-ball : rounded-end [arm-radius + 6, arm-radius + 6, shoulder-height]
    sleeve : extrude [polygon [20, arm-radius], shoulder-height - wrist-height, on : top + wrist-height]
    cuff : extrude [polygon [20, arm-radius + 3], 30, on : top + wrist-height]
    to-side : move-body [side * shoulder-apart, 0, 0]
    shoulder : connector [[side * shoulder-apart, shoulder-height, 0], x]
    wrist : connector [[side * shoulder-apart, wrist-height, 0], x]
]
left-arm : arm ["Left Arm", 1]
right-arm : arm ["Right Arm", -1]

-- work gloves: a hand, and a thumb toward the front
glove : [name side |
  part name
    colour : #c9a86a
    hand : extrude [round-rect [height * 0.03, height * 0.055, height * 0.012], height * 0.1, on : top + (wrist-height - (height * 0.1))]
    thumb : extrude [round-rect [height * 0.014, height * 0.02, 6, at : [0, 0 - (height * 0.03)]], height * 0.04, on : top + (wrist-height - (height * 0.06))]
    to-side : move-body [side * shoulder-apart, 0, 0]
    wrist : connector [[side * shoulder-apart, wrist-height, 0], x]
]
left-glove : glove ["Left Glove", 1]
right-glove : glove ["Right Glove", -1]

-- ===== put it together: the body stands still, and each leg and arm swings on a hinge at its hip or shoulder
worker : assembly "Construction Worker"
  shirt : add torso
  trousers : add pants
  face : add head
  hat : add hard-hat
  glasses : add safety-glasses
  vest : add hi-vis-vest
  stripes : add reflective-stripes
  standing : [shirt, trousers, face, hat, glasses, vest, stripes] collect [worn | fixed worn]
  left-leg : add left-leg
  right-leg : add right-leg
  left-boot : add left-boot
  right-boot : add right-boot
  left-arm : add left-arm
  right-arm : add right-arm
  left-glove : add left-glove
  right-glove : add right-glove
  left-hip : hinge [trousers left-hip, left-leg hip, min : -60, max : 60]
  right-hip : hinge [trousers right-hip, right-leg hip, min : -60, max : 60]
  left-shoulder : hinge [shirt left-shoulder, left-arm shoulder, min : -170, max : 60]
  right-shoulder : hinge [shirt right-shoulder, right-arm shoulder, min : -170, max : 60]
  left-foot : coincident [left-leg ankle, left-boot ankle]
  right-foot : coincident [right-leg ankle, right-boot ankle]
  left-hand : coincident [left-arm wrist, left-glove wrist]
  right-hand : coincident [right-arm wrist, right-glove wrist]
  -- play: a step a second, each leg swinging with the arm on the other side
  stride : 25
  left-step : animate [left-hip, [time | time * 2 * pi sin * stride]]
  right-step : animate [right-hip, [time | time * 2 * pi sin * (0 - stride)]]
  left-swing : animate [left-shoulder, [time | time * 2 * pi sin * (0 - stride)]]
  right-swing : animate [right-shoulder, [time | time * 2 * pi sin * stride]]
view-front : viewpoint ["Front", [0, height / 2, 0], [0, height / 2, 4000], size : height * 1.2]
`;

// An experiment: a 3D chart built as a model. CORE writes code like this from its data (chart3d.js) and
// Xtrůd builds and renders it; each bar is a part, its height a number you can drag. This one is a small example.
const CHART = `-- Experimental: a 3D chart made in Xtrůd. Each bar is a part; its height is its value times unit.
-- Rows run back to front, columns left to right. Drag any value or unit and the chart follows.
unit : 40                  -- millimetres of bar for each person on site
bar-size : 900
pitch : 1500               -- from one bar to the next
v-1-1 : 12
v-1-2 : 44
v-1-3 : 75
v-2-1 : 9
v-2-2 : 16
v-2-3 : 22
plate : part "Base"
  colour : #e3e6ea
  body : block [[-700, -120, -700], [3 * pitch, 0, 2 * pitch]]
bar-1-1 : part "Riverside Tower, Apr"
  colour : #5b6cff
  body : block [[0, 0, 0], [bar-size, v-1-1 * unit, bar-size]]
bar-1-2 : part "Riverside Tower, Aug"
  colour : #5b6cff
  body : block [[0, 0, 0], [bar-size, v-1-2 * unit, bar-size]]
bar-1-3 : part "Riverside Tower, Dec"
  colour : #5b6cff
  body : block [[0, 0, 0], [bar-size, v-1-3 * unit, bar-size]]
bar-2-1 : part "Northshore office campus, Apr"
  colour : #0891b2
  body : block [[0, 0, 0], [bar-size, v-2-1 * unit, bar-size]]
bar-2-2 : part "Northshore office campus, Aug"
  colour : #0891b2
  body : block [[0, 0, 0], [bar-size, v-2-2 * unit, bar-size]]
bar-2-3 : part "Northshore office campus, Dec"
  colour : #0891b2
  body : block [[0, 0, 0], [bar-size, v-2-3 * unit, bar-size]]

chart : assembly "People on site (example)"
  base : add plate
  grounded : fixed base
  b-1-1 : add bar-1-1
  b-1-1-at : set-out [b-1-1, [0, 0, 0]]
  b-1-2 : add bar-1-2
  b-1-2-at : set-out [b-1-2, [pitch, 0, 0]]
  b-1-3 : add bar-1-3
  b-1-3-at : set-out [b-1-3, [2 * pitch, 0, 0]]
  b-2-1 : add bar-2-1
  b-2-1-at : set-out [b-2-1, [0, 0, pitch]]
  b-2-2 : add bar-2-2
  b-2-2-at : set-out [b-2-2, [pitch, 0, pitch]]
  b-2-3 : add bar-2-3
  b-2-3-at : set-out [b-2-3, [2 * pitch, 0, pitch]]
  -- words in the view, always turned to face you: [what it says, where it stands in mm], the height of its letters,
  -- and which part of it sits on that point. The title floats over the middle; each month hangs under the front edge
  -- of the base, and each project stands at the right-hand end of its row.
  title : label ["People on site", [pitch + (bar-size / 2), 3900, 1200], size : 480, colour : #1c1f24, anchor : "bottom"]
  april : label ["Apr", [bar-size / 2, 0, 2 * pitch], size : 300, anchor : "top"]
  august : label ["Aug", [pitch + (bar-size / 2), 0, 2 * pitch], size : 300, anchor : "top"]
  december : label ["Dec", [2 * pitch + (bar-size / 2), 0, 2 * pitch], size : 300, anchor : "top"]
  tower : label ["Riverside Tower", [3 * pitch, 0, bar-size / 2], size : 260, colour : #4553e0, anchor : "left"]
  campus : label ["Northshore campus", [3 * pitch, 0, pitch + (bar-size / 2)], size : 260, colour : #0891b2, anchor : "left"]
`;

export const EXAMPLES = [
  { id: "walkthrough", get title() { return "Walkthrough: " + EXAMPLES.find(d => d.id === FEATURED).title.replace(/^An? /, "the "); }, tour: true },
  { id: "workbench", title: "Demo: build it yourself (click a face, then a command)", code: WORKBENCH },
  { id: "compound", title: "Demo: site offices for a tower job, held to the codes", code: COMPOUND },
  { id: "warehouse", title: "Demo: a warehouse, the whole of Xtrůd in one model", code: WAREHOUSE },
  { id: "gallery", title: "Demo: feature gallery, the top 20 SolidWorks and Inventor features", code: GALLERY },
  { id: "northshore", title: "Demo: Northshore 1, a 300 MW reactor (big)", code: null, lazy: () => import("./stress/northshore-model.js").then(m => m.NORTHSHORE + "-- ===== file site/anchor.sp\n-- a fictional plant, placed on a lake shore for the map and the sun: its origin's latitude and longitude, and the\n-- bearing its plan's north points to\nlocation : anchor [48.7905, -87.0950, turn : 20]\n") },   // 109 kB of reactor, fetched only when it is opened
  { id: "tysbyke", title: "Tysbyke: an electric bike", code: TYSBYKE },
  { id: "house", title: "A modern house", code: HOUSE },
  { id: "fourplex", title: "An efficient fourplex", code: FOURPLEX },
  { id: "rack", title: "A pipe-rack module with valve V-102", code: RACK },
  { id: "arm", title: "A robot arm, to watch and to drive", code: ARM },
  { id: "turbine", title: "A wind turbine in the wind", code: TURBINE },
  { id: "gearbox", title: "A gearbox, three to one", code: GEARBOX },
  { id: "worker", title: "A construction worker, the person Walk shows", code: WORKER },
  { id: "hinge", title: "Hinged bracket (finished)", code: bracketAt(13) },
  { id: "bracket", title: "Constrained L-bracket", code: BRACKET },
  { id: "pulley", title: "Flanged pulley", code: PULLEY },
  { id: "piston", title: "Piston and cylinder", code: PISTON },
  { id: "blank", title: "A blank part", code: BLANK },
  { id: "chart", title: "Experimental: a 3D chart from TaskIAP data", code: CHART },
];
export const WALKTHROUGH = tourOf(EXAMPLES.find(d => d.id === FEATURED).code);
